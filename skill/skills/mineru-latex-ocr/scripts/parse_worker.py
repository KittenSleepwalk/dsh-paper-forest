#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""本地解析队列的单 worker（不加载任何模型，只用标准库）。

- 全局只允许一个 worker（worker.lock）；它一次只处理一个 PDF，串行调用现有 venv worker。
- 任务按会话轮转由 parse_queue.claim_next 选出。
- 空闲 idle-exit 秒后退出；下次 submit 再拉起。
- 启动时回收上次异常中断留下的 running 任务。

用法：
  parse_worker.py run --queue-root <dir> [--idle-exit 600]
"""
import argparse
import os
import sys
import threading
import time
from datetime import datetime

import parse_queue
from filelock import FileLock, atomic_write_json, read_json


def now_iso():
    return datetime.now().astimezone().isoformat(timespec="seconds")


def write_worker_info(root, **fields):
    path = os.path.join(root, "worker.json")
    data = read_json(path)
    if not isinstance(data, dict):
        data = {}
    data.update(fields)
    data["pid"] = os.getpid()
    data["heartbeat_at"] = now_iso()
    try:
        atomic_write_json(path, data)
    except OSError:
        pass


def process_one(root, task):
    task_id = task.get("task_id")
    write_worker_info(root, current_task=task_id, status="busy")
    try:
        import pdf_pipeline
        result = pdf_pipeline.process_task(task, queue_root=root)
    except Exception as exc:  # worker 不能因单个任务崩溃
        import traceback
        traceback.print_exc()
        result = parse_queue.make_failure_result(task, "worker 执行异常: %s" % exc)
    if not isinstance(result, dict):
        result = parse_queue.make_failure_result(task, "process_task 未返回结果")
    # 补齐/校正 worker 级字段
    result.setdefault("task_id", task_id)
    result.setdefault("session_id", task.get("session_id"))
    result.setdefault("pdf_name", task.get("pdf_name"))
    result.setdefault("pdf_path", task.get("pdf_path"))
    result.setdefault("attempts", int(task.get("attempt", 0) or 0))
    result["worker_pid"] = os.getpid()
    parse_queue.mark_running_stage(root, task_id, "publish", "running")
    parse_queue.publish_result(root, result)
    write_worker_info(root, current_task=None, status="idle")


def run(root, idle_exit):
    parse_queue.init_queue(root)
    lock = FileLock(parse_queue.worker_lock_path(root))
    if not lock.acquire():
        print("[worker] 另一个 worker 正在运行，本进程退出", flush=True)
        return 0
    try:
        recovered = parse_queue.requeue_running(root)
        if recovered["requeued"] or recovered["failed"]:
            print("[worker] 启动回收：重排 %d 个，判失败 %d 个"
                  % (recovered["requeued"], recovered["failed"]), flush=True)
        parse_queue.prune_done(root)
        write_worker_info(root, status="idle", started_at=now_iso(), current_task=None,
                          queue_root=root, idle_exit=idle_exit)

        stop = threading.Event()

        def heartbeat():
            while not stop.wait(5.0):
                write_worker_info(root)

        hb = threading.Thread(target=heartbeat, name="worker-heartbeat", daemon=True)
        hb.start()

        idle_since = time.time()
        last_prune = time.time()
        try:
            while True:
                task = parse_queue.claim_next(root)
                if task is None:
                    if time.time() - last_prune > 3600:
                        parse_queue.prune_done(root)
                        last_prune = time.time()
                    if idle_exit is not None and idle_exit >= 0:
                        if time.time() - idle_since >= idle_exit:
                            print("[worker] 空闲 %ss，退出" % idle_exit, flush=True)
                            break
                    time.sleep(1.0)
                    continue
                idle_since = time.time()
                print("[worker] 领取任务 %s（会话 %s）" % (task.get("task_id"), task.get("session_id")),
                      flush=True)
                process_one(root, task)
                idle_since = time.time()  # 空闲从任务结束开始算，而不是从领取任务时算
                print("[worker] 任务结束 %s" % task.get("task_id"), flush=True)
        finally:
            stop.set()
            hb.join(timeout=1.0)
            path = os.path.join(root, "worker.json")
            data = read_json(path)
            if isinstance(data, dict) and data.get("pid") == os.getpid():
                try:
                    os.remove(path)
                except OSError:
                    pass
    finally:
        lock.release()
    return 0


def main(argv=None):
    for stream in (sys.stdout, sys.stderr):
        try:
            stream.reconfigure(encoding="utf-8")
        except Exception:  # noqa: BLE001 - 老式流可能没有 reconfigure
            pass
    parser = argparse.ArgumentParser(description="论文森林本地解析队列 worker")
    sub = parser.add_subparsers(dest="command", required=True)
    p_run = sub.add_parser("run", help="启动 worker 循环")
    p_run.add_argument("--queue-root", required=True)
    p_run.add_argument("--idle-exit", type=int, default=600, help="空闲多少秒退出（默认 600）")
    args = parser.parse_args(argv)
    if args.command == "run":
        return run(os.path.abspath(args.queue_root), args.idle_exit)
    return 2


if __name__ == "__main__":
    sys.exit(main())
