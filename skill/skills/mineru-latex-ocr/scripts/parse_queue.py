#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""本地解析任务的跨会话文件队列（仅标准库，不加载模型）。

状态目录：<mineru_root>/.paper-forest/queue/
  pending/<task>.json    待处理
  running/<task>.json    处理中（含 stage 进度）
  done/<task>.json       已完成的结果记录（会话消费时取走）
  consumed/              消费中的临时改名位置
  state.json             每会话最后服务序号（轮转调度）
  worker.json            单 worker 元数据与心跳
  locks/worker.lock      全局单 worker 锁
  worker.log             worker 日志

约定：
- 同一时刻只有一个 worker（靠 worker.lock 保证），所以同一时刻只有一个 PDF 在占用本地模型。
- 调度按会话轮转：优先服务最久没被服务过的会话，单会话时连续处理。
- 任务号由 session_id + PDF 绝对路径 + 输出根 + 选项确定性生成：同一会话重复提交同一 PDF 幂等。
- 结果记录只被消费一次（done/<id>.json 原子改名到 consumed/ 后读取删除）。
"""
import hashlib
import json
import os
import re
import subprocess
import sys
import time
from datetime import datetime

from filelock import FileLock, atomic_write_json, is_locked, read_json

MAX_ATTEMPTS = 3
RESULT_TTL_DAYS = 7


def now_iso():
    return datetime.now().astimezone().isoformat(timespec="seconds")


def state_root():
    import env_config
    root = env_config.mineru_root()
    return os.path.join(root, ".paper-forest") if root else ""


def default_queue_root():
    root = state_root()
    if not root:
        raise RuntimeError("未配置 MinerU 安装目录，无法定位解析队列（先运行 setup.py）")
    return os.path.join(root, "queue")


def init_queue(root):
    for sub in ("pending", "running", "done", "consumed", "locks"):
        os.makedirs(os.path.join(root, sub), exist_ok=True)
    return root


# ---------------- 任务标识 ----------------

def sanitize_token(text, max_len=40):
    text = re.sub(r'[\\/:*?"<>|\r\n\t]+', "", str(text or "")).strip()
    text = re.sub(r"\s+", "_", text)
    return text.strip(".")[:max_len] or "task"


def resolve_session_id(cli_value=None):
    if cli_value:
        return str(cli_value)
    env = os.environ.get("DSH_SESSION_ID")
    if env:
        return str(env)
    return "manual-%d" % os.getpid()


def _options_key(options):
    o = options or {}
    clean = {
        "output_root": os.path.abspath(o["output_root"]) if o.get("output_root") else "",
        "workers": int(o.get("workers", 4) or 4),
        "device": o.get("device") or "auto",
        "skip_mineru": bool(o.get("skip_mineru")),
        "no_describe": bool(o.get("no_describe")),
        "no_table_convert": bool(o.get("no_table_convert")),
        "cache": os.path.abspath(o["cache"]) if o.get("cache") else "",
    }
    return json.dumps(clean, ensure_ascii=False, sort_keys=True, separators=(",", ":"))


def make_task_id(session_id, pdf_path, options):
    pdf_path = os.path.abspath(pdf_path)
    stem = sanitize_token(os.path.splitext(os.path.basename(pdf_path))[0], 40)
    sess_tail = re.sub(r"[^A-Za-z0-9]", "", str(session_id or ""))[-8:] or "session"
    raw = "\0".join([str(session_id or ""), pdf_path, _options_key(options)])
    digest = hashlib.sha1(raw.encode("utf-8")).hexdigest()[:8]
    return "%s-%s-%s" % (stem, sess_tail, digest)


def task_out_dir(task):
    options = task.get("options") or {}
    out_root = options.get("output_root") or ""
    attempt = int(task.get("attempt", 1) or 1)
    return os.path.join(out_root, task.get("task_id", "task"), "attempt-%d" % attempt)


def _paths(root):
    return {
        "pending": os.path.join(root, "pending"),
        "running": os.path.join(root, "running"),
        "done": os.path.join(root, "done"),
        "consumed": os.path.join(root, "consumed"),
        "locks": os.path.join(root, "locks"),
    }


def worker_lock_path(root):
    return os.path.join(root, "locks", "worker.lock")


def queue_lock_path(root):
    """队列结构锁：保护 入队判重 / 认领 / 结果发布与消费 的原子性。"""
    return os.path.join(root, "locks", "queue.lock")


def _task_path(root, state, task_id):
    return os.path.join(_paths(root)[state], "%s.json" % task_id)


# ---------------- 入队 / 查询 ----------------

def task_state(root, task_id):
    """返回 pending / running / done / None（不会消费结果）。"""
    for state in ("done", "running", "pending"):
        if os.path.isfile(_task_path(root, state, task_id)):
            return state
    return None


def submit_task(root, pdf_path, session_id, options):
    """幂等入队；返回 {task_id, session_id, pdf_name, state, deduped}。"""
    init_queue(root)
    pdf_abs = os.path.abspath(pdf_path)
    if not os.path.isfile(pdf_abs):
        raise FileNotFoundError("PDF 不存在: %s" % pdf_abs)
    task_id = make_task_id(session_id, pdf_abs, options)
    pdf_name = os.path.basename(pdf_abs)
    # 判重与写入必须在同一把队列锁内：否则 worker 在两步之间把 pending 认领成
    # running 后，重复提交会再写回一个同名 pending，导致同一任务被执行两次。
    lock = FileLock(queue_lock_path(root))
    lock.acquire_blocking(30.0)
    try:
        existing = task_state(root, task_id)
        if existing:
            return {
                "task_id": task_id,
                "session_id": session_id,
                "pdf_name": pdf_name,
                "state": existing,
                "deduped": True,
            }
        payload = {
            "schema": 1,
            "task_id": task_id,
            "session_id": session_id,
            "pdf_name": pdf_name,
            "pdf_path": pdf_abs,
            "created_at": now_iso(),
            "attempt": 0,
            "options": {
                "output_root": os.path.abspath(options.get("output_root") or ""),
                "workers": int(options.get("workers", 4) or 4),
                "device": options.get("device") or "auto",
                "skip_mineru": bool(options.get("skip_mineru")),
                "no_describe": bool(options.get("no_describe")),
                "no_table_convert": bool(options.get("no_table_convert")),
                "cache": os.path.abspath(options["cache"]) if options.get("cache") else None,
            },
        }
        atomic_write_json(_task_path(root, "pending", task_id), payload)
        return {
            "task_id": task_id,
            "session_id": session_id,
            "pdf_name": pdf_name,
            "state": "pending",
            "deduped": False,
        }
    finally:
        lock.release()


def _read_task_files(root, state):
    folder = _paths(root)[state]
    rows = []
    try:
        names = sorted(os.listdir(folder))
    except OSError:
        return rows
    for name in names:
        if not name.endswith(".json"):
            continue
        path = os.path.join(folder, name)
        data = read_json(path)
        if isinstance(data, dict) and data.get("task_id"):
            rows.append((name, path, data))
    return rows


def describe_task(root, task_id):
    for state in ("done", "running", "pending"):
        path = _task_path(root, state, task_id)
        if not os.path.isfile(path):
            continue
        data = read_json(path)
        if not isinstance(data, dict):
            return None
        summary = {
            "task_id": data.get("task_id", task_id),
            "session_id": data.get("session_id"),
            "pdf_name": data.get("pdf_name"),
            "pdf_path": data.get("pdf_path"),
            "state": state,
            "attempt": data.get("attempt"),
            "created_at": data.get("created_at"),
        }
        if state == "running":
            summary.update({
                "stage": data.get("stage"),
                "stage_status": data.get("stage_status"),
                "claimed_at": data.get("claimed_at"),
                "worker_pid": data.get("worker_pid"),
            })
        elif state == "done":
            summary.update({
                "status": data.get("status"),
                "md_path": data.get("md_path"),
                "out_dir": data.get("out_dir"),
                "error": data.get("error"),
                "finished_at": data.get("finished_at"),
            })
        return summary
    return None


def session_tasks(root, session_id):
    rows = []
    for state in ("pending", "running", "done"):
        for name, path, data in _read_task_files(root, state):
            if data.get("session_id") != session_id:
                continue
            summary = {
                "task_id": data.get("task_id"),
                "session_id": session_id,
                "pdf_name": data.get("pdf_name"),
                "state": state,
                "attempt": data.get("attempt"),
                "created_at": data.get("created_at"),
            }
            if state == "running":
                summary["stage"] = data.get("stage")
                summary["stage_status"] = data.get("stage_status")
            elif state == "done":
                summary["status"] = data.get("status")
                summary["md_path"] = data.get("md_path")
                summary["error"] = data.get("error")
            rows.append(summary)
    rows.sort(key=lambda r: (r.get("created_at") or "", r.get("task_id") or ""))
    return rows


def task_exists(root, task_id=None, session_id=None):
    """pending/running/done 中是否存在该任务（或该会话的任务）。"""
    if task_id:
        return task_state(root, task_id) is not None
    if session_id:
        for state in ("pending", "running", "done"):
            for _, _, data in _read_task_files(root, state):
                if data.get("session_id") == session_id:
                    return True
    return False


# ---------------- 单 worker 锁与拉起 ----------------

def worker_script_path():
    return os.path.join(os.path.dirname(os.path.abspath(__file__)), "parse_worker.py")


def ensure_worker(root, idle_exit=None, wait_seconds=3.0):
    """worker 不在运行时以脱离会话的后台进程拉起；已在运行则什么都不做。"""
    init_queue(root)
    probe = FileLock(worker_lock_path(root))
    if not probe.acquire():
        return {"spawned": False, "running": True}
    probe.release()

    cmd = [sys.executable, worker_script_path(), "run", "--queue-root", root]
    if idle_exit is not None:
        cmd += ["--idle-exit", str(int(idle_exit))]
    log_path = os.path.join(root, "worker.log")
    logf = open(log_path, "ab")
    kwargs = dict(
        stdin=subprocess.DEVNULL,
        stdout=logf,
        stderr=subprocess.STDOUT,
        close_fds=True,
        cwd=os.path.dirname(worker_script_path()),
    )
    if os.name == "nt":
        kwargs["creationflags"] = (
            getattr(subprocess, "DETACHED_PROCESS", 0x00000008)
            | getattr(subprocess, "CREATE_NEW_PROCESS_GROUP", 0x00000200)
        )
    else:
        kwargs["start_new_session"] = True
    try:
        proc = subprocess.Popen(cmd, **kwargs)
    finally:
        logf.close()

    deadline = time.time() + max(0.0, float(wait_seconds))
    while time.time() < deadline:
        if is_locked(worker_lock_path(root)):
            break
        if proc.poll() is not None:
            break
        time.sleep(0.05)
    return {"spawned": True, "running": True, "pid": proc.pid}


# ---------------- 调度与认领 ----------------

def _load_state(root):
    data = read_json(os.path.join(root, "state.json"))
    if not isinstance(data, dict):
        data = {}
    if not isinstance(data.get("sessions"), dict):
        data["sessions"] = {}
    data.setdefault("schema", 1)
    data.setdefault("seq", 0)
    return data


def _save_state(root, state):
    atomic_write_json(os.path.join(root, "state.json"), state)


def _pending_groups(root):
    groups = {}
    for name, path, data in _read_task_files(root, "pending"):
        sid = str(data.get("session_id") or "unknown")
        groups.setdefault(sid, []).append((data.get("created_at") or "", name, path, data))
    for sid in groups:
        groups[sid].sort(key=lambda item: (item[0], item[1]))
    return groups


def claim_next(root):
    """按会话轮转认领下一个任务；没有任务返回 None。"""
    init_queue(root)
    lock = FileLock(queue_lock_path(root))
    lock.acquire_blocking(30.0)
    try:
        state = _load_state(root)
        groups = _pending_groups(root)
        if not groups:
            return None
        best_sid = None
        best_key = None
        for sid, tasks in groups.items():
            info = state["sessions"].get(sid) if isinstance(state["sessions"].get(sid), dict) else {}
            last_seq = int(info.get("last_seq", 0) or 0)
            key = (last_seq, tasks[0][0], sid)
            if best_key is None or key < best_key:
                best_key = key
                best_sid = sid
        tasks = groups.get(best_sid) or []
        for _, name, path, data in tasks:
            running_path = _task_path(root, "running", data["task_id"])
            try:
                os.replace(path, running_path)
            except FileNotFoundError:
                continue
            task = dict(data)
            task["attempt"] = int(task.get("attempt", 0) or 0) + 1
            task["claimed_at"] = now_iso()
            task["worker_pid"] = os.getpid()
            task["stage"] = None
            task["stage_status"] = None
            task["stage_started_at"] = None
            task["stage_finished_at"] = None
            atomic_write_json(running_path, task)
            state["seq"] = int(state.get("seq", 0) or 0) + 1
            state["sessions"][best_sid] = {
                "last_seq": state["seq"],
                "last_served_at": now_iso(),
            }
            _save_state(root, state)
            return task
        return None
    finally:
        lock.release()


def mark_running_stage(root, task_id, stage, status):
    path = _task_path(root, "running", task_id)
    data = read_json(path)
    if not isinstance(data, dict):
        return
    data["stage"] = stage
    data["stage_status"] = status
    if status == "running":
        data["stage_started_at"] = now_iso()
    else:
        data["stage_finished_at"] = now_iso()
    atomic_write_json(path, data)


# ---------------- 结果发布、消费、回收 ----------------

def make_failure_result(task, error, stage="task", status="failed"):
    return {
        "schema": 1,
        "task_id": task.get("task_id"),
        "session_id": task.get("session_id"),
        "pdf_name": task.get("pdf_name"),
        "pdf_path": task.get("pdf_path"),
        "status": status,
        "md_path": None,
        "out_dir": task_out_dir(task),
        "stages": [{"name": stage, "status": "failed", "error": error}],
        "warnings": [],
        "error": error,
        "started_at": task.get("claimed_at"),
        "finished_at": now_iso(),
        "attempts": int(task.get("attempt", 0) or 0),
        "worker_pid": os.getpid(),
    }


def _publish_result_locked(root, result):
    task_id = result.get("task_id")
    if not task_id:
        raise ValueError("结果缺少 task_id")
    atomic_write_json(_task_path(root, "done", task_id), result)
    try:
        os.remove(_task_path(root, "running", task_id))
    except OSError:
        pass
    return result


def publish_result(root, result):
    init_queue(root)
    lock = FileLock(queue_lock_path(root))
    lock.acquire_blocking(30.0)
    try:
        return _publish_result_locked(root, result)
    finally:
        lock.release()


def requeue_running(root):
    """worker 启动时调用：把上次异常中断留下的 running 任务重排或判失败。"""
    init_queue(root)
    lock = FileLock(queue_lock_path(root))
    lock.acquire_blocking(30.0)
    try:
        requeued = 0
        failed = 0
        for _, path, data in _read_task_files(root, "running"):
            task_id = data.get("task_id")
            if not task_id:
                continue
            # 上次可能在写完 done 后、删 running 前崩溃：结果已存在就不要重跑
            if os.path.isfile(_task_path(root, "done", task_id)):
                try:
                    os.remove(path)
                except OSError:
                    pass
                continue
            attempt = int(data.get("attempt", 0) or 0)
            if attempt >= MAX_ATTEMPTS:
                _publish_result_locked(root, make_failure_result(
                    data, "任务被中断 %d 次，已放弃（worker 连续异常退出）" % attempt, stage="worker"))
                failed += 1
                continue
            try:
                os.replace(path, _task_path(root, "pending", task_id))
            except FileNotFoundError:
                continue
            requeued += 1
        return {"requeued": requeued, "failed": failed}
    finally:
        lock.release()


def _consume_one(root, src):
    target = os.path.join(_paths(root)["consumed"],
                          "%s.%d.%d" % (os.path.basename(src), os.getpid(), time.time_ns()))
    try:
        os.replace(src, target)
    except FileNotFoundError:
        return None
    data = read_json(target)
    try:
        os.remove(target)
    except OSError:
        pass
    return data if isinstance(data, dict) else None


def try_claim_done(root, task_id=None, session_id=None):
    """取走一个结果记录；优先按任务号，否则取该会话最早完成的结果。"""
    init_queue(root)
    lock = FileLock(queue_lock_path(root))
    lock.acquire_blocking(30.0)
    try:
        if task_id:
            path = _task_path(root, "done", task_id)
            if not os.path.isfile(path):
                return None
            return _consume_one(root, path)
        if not session_id:
            return None
        candidates = []
        for name, path, data in _read_task_files(root, "done"):
            if data.get("session_id") != session_id:
                continue
            candidates.append((data.get("finished_at") or "", data.get("task_id") or name, path, data))
        candidates.sort(key=lambda item: (item[0], item[1]))
        for _, _, path, data in candidates:
            # 重新确认仍属于该会话，防止目录变化
            result = _consume_one(root, path)
            if result is not None:
                if result.get("session_id") == session_id:
                    return result
                # 理论上不会发生；放回 done 以便原会话可取
                atomic_write_json(_task_path(root, "done", result.get("task_id", "")), result)
        return None
    finally:
        lock.release()


def prune_done(root, ttl_days=RESULT_TTL_DAYS, now=None):
    """清理超过保留期的未消费结果与临时消费残留。"""
    init_queue(root)
    lock = FileLock(queue_lock_path(root))
    lock.acquire_blocking(30.0)
    try:
        now = time.time() if now is None else now
        removed = 0
        done_dir = _paths(root)["done"]
        consumed_dir = _paths(root)["consumed"]
        for folder, max_age in ((done_dir, ttl_days * 86400), (consumed_dir, 3600)):
            for name in os.listdir(folder):
                path = os.path.join(folder, name)
                try:
                    if now - os.path.getmtime(path) > max_age:
                        os.remove(path)
                        removed += 1
                except OSError:
                    pass
        return removed
    finally:
        lock.release()


def session_id_from_env():
    return resolve_session_id(None)
