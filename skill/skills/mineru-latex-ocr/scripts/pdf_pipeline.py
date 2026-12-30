#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""PDF -> Markdown + LaTeX（MinerU + LaTeX_OCR）—— skill 侧唯一入口。

所有模型调用都经 venv python 执行（subprocess），主进程不直接 import 模型。
路径全部从运行时配置（<DSH_HOME>/paper-forest/mineru-env.json，由 setup.py 首次安装/登记时写入）解析。

跨会话：提交到全局解析队列（parse_queue.py），由单 worker 一次处理一个 PDF，按会话轮转；
每个 PDF 完成即写结果记录，会话用 wait 逐个取走，不必等整批结束。旧用法（--pdf/--input）仍然可用：
提交后在本地按提交顺序阻塞等待，但每个 PDF 的输出独立存放在 <output>\\<task_id>\\attempt-<n>\\。

用法：
    python pdf_pipeline.py --pdf paper.pdf                # 兼容旧用法：提交并阻塞等待
    python pdf_pipeline.py submit --pdf paper.pdf         # 提交（不等待）
    python pdf_pipeline.py submit --input ./papers        # 提交目录内全部 PDF
    python pdf_pipeline.py wait --session <会话> --timeout 60 --json   # 取走一个已完成结果
    python pdf_pipeline.py wait --task <任务号> --timeout 60 --json
    python pdf_pipeline.py status --session <会话> --json
    python pdf_pipeline.py --pdf paper.pdf --device cpu
    python pdf_pipeline.py --pdf paper.pdf --skip-mineru

wait 退出码：done=0, partial=4, failed=1, 超时（仍在排队/处理）=3, 任务不存在或结果已被取走=2。
submit 退出码：installing（另一个会话正在安装模型）=3, 模型环境缺失/失败=4。
"""
import argparse
import json
import os
import re
import shutil
import sys
import time
from pathlib import Path

sys.dont_write_bytecode = True  # 不在插件技能目录写 __pycache__

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from env_config import (output_dir, mineru_config, run_in_venv)  # noqa: E402
import env_config  # noqa: E402
import parse_queue  # noqa: E402
from filelock import is_locked, read_json  # noqa: E402


def filename_is_meaningful(stem):
    """判断原 PDF 文件名是否有实际含义。
    纯数字/编号/arxiv ID（如 2412.13437v1、12345）视为无意义。
    """
    if not stem:
        return False
    letters = sum(1 for c in stem if c.isalpha())
    return letters >= 3 and not re.fullmatch(r"[\d._\-v]+", stem)


def sanitize_filename(name, max_len=80):
    name = re.sub(r'[\\/:*?"<>|\r\n\t]', '', name).strip()
    name = re.sub(r'\s+', ' ', name)
    name = name.rstrip('.')
    if len(name) > max_len:
        name = name[:max_len].rstrip()
    return name


def extract_title_from_md(md_file):
    """从 md 首行标题（# ...）或首个非空文本行抽文件名候选。"""
    try:
        text = Path(md_file).read_text(encoding="utf-8")
    except Exception:
        return ""
    for line in text.splitlines():
        s = line.strip()
        if not s or s.startswith("![") or s.startswith("|") or s.startswith("- "):
            continue
        if s.startswith("#"):
            s = s.lstrip("#").strip()
        if s:
            return sanitize_filename(s)
    return ""


def resolve_md_filename(pdf, md_file, out_dir):
    """文件名规则：原 PDF 名有意义直接用；否则用 md 标题，无标题则用首个文本行。"""
    name = pdf.stem
    if filename_is_meaningful(name):
        return md_file
    candidate = extract_title_from_md(md_file)
    if not candidate:
        candidate = sanitize_filename(name) or "document"
    target = out_dir / f"{candidate}.md"
    if target != md_file:
        if target.exists():
            target.unlink()
        md_file.rename(target)
        print(f"[pipeline] 文件名无实际含义（{name}），改用: {target.name}")
    return target


def model_problems():
    """列出本地模型环境缺失项（配置 / venv / mineru.json / 模型权重）。"""
    return env_config.check()["problems"]


def gate():
    """模型环境闸门：ok=0, 正在安装=3, 缺失/失败=4（不静默跳过或降级）。"""
    result = env_config.check()
    if result["ok"]:
        return 0
    state = result.get("state")
    if state == "installing":
        print("[pipeline] 本地模型环境正在安装中（另一个会话正在执行 setup.py）：", flush=True)
        print(f"  - {result.get('state_message') or '请稍后重试'}", flush=True)
        print("[pipeline] 请稍后重试本命令；不要重复发起安装。", flush=True)
        return 3
    print("[pipeline] 本地模型环境不可用：", flush=True)
    print(f"  - 配置来源: {result['config_path']} (source={result['config_source']})", flush=True)
    for p in result["problems"]:
        print(f"  - {p}", flush=True)
    if state == "failed":
        print("[pipeline] 本地模型安装状态为 failed：请修复后重新运行 setup.py（或 --register-only 校验已有安装）。",
              flush=True)
    setup = os.path.join(env_config.SCRIPT_DIR, "setup.py")
    print("[pipeline] 禁止静默跳过或降级。请把以下两条路线呈现给用户并等待选择：", flush=True)
    print(f"  A) 安装本地模型并调用模型：python {setup} --root <MinerU 安装目录>"
          f"（首次安装请先询问用户目录；已有安装用 --register-only --root <目录> 登记；完成后重跑本脚本）",
          flush=True)
    print("  B) 直接走大模型：由主模型的多模态/视觉能力逐页读取 PDF 渲染图重建 Markdown，且仍须完整执行 skill 的「大模型路线等效约束与审查」。",
          flush=True)
    print("[pipeline] 用户选定路线前，不得产出最终 Markdown。", flush=True)
    return 4


def ensure_setup():
    """兼容旧调用：布尔版闸门。"""
    return gate() == 0


# ---------------- 单任务处理（worker 调用；也可被测试直接调用） ----------------

def _decode(data):
    if data is None:
        return ""
    if isinstance(data, bytes):
        return data.decode(errors="replace")
    return str(data)


def _mark(queue_root, task, stage, status):
    task_id = task.get("task_id")
    if queue_root and task_id:
        try:
            parse_queue.mark_running_stage(queue_root, task_id, stage, status)
        except OSError:
            pass


def _skip_stage(queue_root, task, stages, name):
    stages.append({"name": name, "status": "skipped", "exit_code": None,
                   "error": None, "duration_s": 0.0})
    _mark(queue_root, task, name, "skipped")


def _run_stage(queue_root, task, stages, warnings, name, cmd):
    """在 venv 里跑一个阶段；失败记 warning，不抛异常。返回是否成功。"""
    _mark(queue_root, task, name, "running")
    start = time.time()
    entry = {"name": name, "status": "done", "exit_code": 0, "error": None}
    try:
        r = run_in_venv(cmd, check=False, capture_output=True)
        out = _decode(r.stdout)
        err = _decode(r.stderr)
        entry["exit_code"] = int(r.returncode)
        if r.returncode != 0:
            entry["status"] = "failed"
            detail = err.strip() or out.strip() or ("exit %d" % r.returncode)
            entry["error"] = detail[-1500:]
            warnings.append(f"{name} 阶段失败（exit {r.returncode}）: {detail[-500:]}")
            print(f"[stage] {name} 失败（exit {r.returncode}）", flush=True)
            print(detail[-2000:], flush=True)
        elif out.strip():
            print(out.strip()[-2000:], flush=True)
    except Exception as exc:  # noqa: BLE001 - 阶段失败转成结果，不拖垮 worker
        entry["status"] = "failed"
        entry["exit_code"] = None
        entry["error"] = f"{type(exc).__name__}: {exc}"
        warnings.append(f"{name} 阶段异常: {type(exc).__name__}: {exc}")
        print(f"[stage] {name} 异常: {exc}", flush=True)
    entry["duration_s"] = round(time.time() - start, 2)
    stages.append(entry)
    _mark(queue_root, task, name, entry["status"])
    return entry["status"] == "done"


def _result(task, out_dir, status, md_path, stages, warnings, error, started_at):
    return {
        "schema": 1,
        "task_id": task.get("task_id"),
        "session_id": task.get("session_id"),
        "pdf_name": task.get("pdf_name"),
        "pdf_path": task.get("pdf_path"),
        "status": status,
        "md_path": md_path,
        "out_dir": str(out_dir),
        "stages": stages,
        "warnings": warnings,
        "error": error,
        "started_at": started_at,
        "finished_at": parse_queue.now_iso(),
        "attempts": int(task.get("attempt", 0) or 0),
        "worker_pid": os.getpid(),
    }


def _normalize_mineru_output(out_dir):
    """把 MinerU 2.x 的嵌套输出 <out>/<pdf库名>/<解析方式>/ 拍平到 <out>/。

    旧版 MinerU 直接写 <out>/*.md，这里两种布局都接受；返回 <out> 根目录下的 md 列表。
    """
    md_candidates = sorted(out_dir.glob("*.md"))
    if md_candidates:
        return md_candidates
    for md in sorted(out_dir.rglob("*.md")):
        src_dir = md.parent
        if src_dir == out_dir:
            continue
        for child in sorted(src_dir.iterdir()):
            dest = out_dir / child.name
            if dest.is_dir() and child.is_dir():
                shutil.copytree(child, dest, dirs_exist_ok=True)
                shutil.rmtree(child, ignore_errors=True)
                continue
            if dest.exists():
                if dest.is_dir():
                    shutil.rmtree(dest, ignore_errors=True)
                else:
                    dest.unlink()
            shutil.move(str(child), str(dest))
        d = src_dir
        while d != out_dir:
            try:
                d.rmdir()
            except OSError:
                break
            d = d.parent
        break
    return sorted(out_dir.glob("*.md"))


def process_task(task, queue_root=None):
    """处理一个解析任务并返回结果记录（不发布；发布由 parse_worker 负责）。"""
    opts = task.get("options") or {}
    pdf_path = task.get("pdf_path") or ""
    pdf = Path(pdf_path)
    name = task.get("pdf_name") or pdf.name
    out_root = opts.get("output_root") or output_dir()
    task_id = task.get("task_id") or "task"
    attempt = int(task.get("attempt", 0) or 0) or 1
    if opts.get("output_root"):
        out_dir = Path(parse_queue.task_out_dir(task))
    else:
        out_dir = Path(out_root) / task_id / ("attempt-%d" % attempt)
    out_dir.mkdir(parents=True, exist_ok=True)
    started_at = task.get("claimed_at") or parse_queue.now_iso()
    stages = []
    warnings = []

    print(f"\n===== {name}（任务 {task_id}，第 {attempt} 次尝试）=====", flush=True)
    if not pdf.is_file():
        err = f"PDF 不存在: {pdf_path}"
        print(f"[error] {err}", flush=True)
        return _result(task, out_dir, "failed", None, stages, warnings, err, started_at)

    if opts.get("skip_mineru"):
        _skip_stage(queue_root, task, stages, "mineru")
    else:
        ok = _run_stage(queue_root, task, stages, warnings, "mineru", [
            os.path.join(env_config.SCRIPT_DIR, "mineru_worker.py"),
            "--pdf", str(pdf),
            "--out", str(out_dir),
            "--device", opts.get("device") or "auto",
            "--mineru-config", mineru_config(),
        ])
        if not ok:
            err = "MinerU 提取失败: %s" % (stages[-1].get("error") or name)
            return _result(task, out_dir, "failed", None, stages, warnings, err, started_at)

    md_candidates = _normalize_mineru_output(out_dir)
    if not md_candidates and opts.get("skip_mineru"):
        legacy_dir = Path(out_root) / pdf.stem
        try:
            if (legacy_dir.is_dir() and legacy_dir.resolve() != out_dir.resolve()
                    and any(legacy_dir.glob("*.md"))):
                shutil.copytree(legacy_dir, out_dir, dirs_exist_ok=True)
                print(f"[pipeline] skip-mineru：复用已有输出 {legacy_dir} -> {out_dir}", flush=True)
                md_candidates = _normalize_mineru_output(out_dir)
        except OSError as exc:
            warnings.append(f"复用已有输出失败: {exc}")
    if not md_candidates:
        err = f"未找到 MinerU 输出的 Markdown（{out_dir}）"
        print(f"[error] {err}", flush=True)
        return _result(task, out_dir, "failed", None, stages, warnings, err, started_at)

    md_file = md_candidates[0]
    cache = opts.get("cache") or os.path.join(out_root, ".formula_cache.json")

    _run_stage(queue_root, task, stages, warnings, "latex", [
        os.path.join(env_config.SCRIPT_DIR, "latex_worker.py"),
        "--images", str(out_dir / "images"),
        "--md", str(md_file),
        "--workers", str(int(opts.get("workers") or 4)),
        "--cache", cache,
    ])
    try:
        md_file = resolve_md_filename(pdf, md_file, out_dir)
    except OSError as exc:
        warnings.append(f"重命名 Markdown 失败: {exc}")

    if opts.get("no_table_convert"):
        _skip_stage(queue_root, task, stages, "table_convert")
    else:
        _run_stage(queue_root, task, stages, warnings, "table_convert", [
            os.path.join(env_config.SCRIPT_DIR, "table_convert.py"),
            "--md", str(md_file),
        ])

    if opts.get("no_describe"):
        _skip_stage(queue_root, task, stages, "describe")
    else:
        _run_stage(queue_root, task, stages, warnings, "describe", [
            os.path.join(env_config.SCRIPT_DIR, "describe_images.py"),
            "--images", str(out_dir / "images"),
        ])

    status = "partial" if warnings else "done"
    error = warnings[0] if warnings else None
    print(f"[stage] 任务 {task_id} 结束: {status}", flush=True)
    return _result(task, out_dir, status, str(md_file), stages, warnings, error, started_at)


# ---------------- CLI 辅助 ----------------

def _print_json(obj):
    print(json.dumps(obj, ensure_ascii=False, indent=2))


def _print_log_tail(path, lines=20):
    try:
        with open(path, encoding="utf-8", errors="replace") as f:
            content = f.readlines()
        print(f"[pipeline] worker.log 最后 {lines} 行：")
        for line in content[-lines:]:
            print("  " + line.rstrip("\n"))
    except OSError:
        pass


def _result_exit_code(result):
    status = result.get("status")
    if status == "done":
        return 0
    if status == "partial":
        return 4
    return 1


def _print_result_human(result):
    print(f"[pipeline] 任务 {result.get('task_id')} 状态: {result.get('status')}")
    if result.get("pdf_name"):
        print(f"  PDF: {result['pdf_name']}")
    if result.get("md_path"):
        print(f"  Markdown: {result['md_path']}")
    if result.get("out_dir"):
        print(f"  输出目录: {result['out_dir']}")
    for st in result.get("stages") or []:
        if st.get("status") not in ("done", "skipped"):
            tail = (st.get("error") or "").strip().splitlines()
            print(f"  阶段 {st.get('name')}: {st.get('status')} {tail[-1] if tail else ''}")
    if result.get("error"):
        print(f"  错误: {str(result['error'])[-800:]}")


def _collect_pdfs(args):
    if getattr(args, "pdf", None):
        pdfs = [Path(args.pdf)]
    else:
        folder = getattr(args, "input", None) or "."
        pdfs = sorted(Path(folder).glob("*.pdf"))
    return [p for p in pdfs if p.suffix.lower() == ".pdf"]


def _options_from_args(args):
    out_root = args.output or output_dir()
    return out_root, {
        "output_root": os.path.abspath(out_root),
        "workers": int(args.workers),
        "device": args.device,
        "skip_mineru": bool(args.skip_mineru),
        "no_describe": bool(args.no_describe),
        "no_table_convert": bool(args.no_table_convert),
        "cache": os.path.abspath(args.cache) if args.cache else None,
    }


def _queue_root():
    try:
        root = parse_queue.default_queue_root()
    except RuntimeError as exc:
        print(f"[error] {exc}")
        return None
    parse_queue.init_queue(root)
    return root


def _validate_pdfs(pdfs):
    if not pdfs:
        return False
    missing = [str(p) for p in pdfs if not p.is_file()]
    if missing:
        print("[error] PDF 不存在: " + ", ".join(missing))
        return False
    return True


def _submit_records(queue_root, pdfs, session_id, options):
    records = []
    for p in pdfs:
        records.append(parse_queue.submit_task(queue_root, str(p), session_id, options))
    return records


def _wait_loop(queue_root, task_id=None, session_id=None, timeout=60.0, poll=0.5):
    deadline = None if timeout is None or float(timeout) < 0 else time.time() + float(timeout)
    while True:
        result = parse_queue.try_claim_done(queue_root, task_id=task_id, session_id=session_id)
        if result:
            return {"kind": "result", "result": result}
        if task_id:
            exists = parse_queue.task_exists(queue_root, task_id=task_id)
        else:
            exists = parse_queue.task_exists(queue_root, session_id=session_id)
        if not exists:
            return {"kind": "unknown"}
        if deadline is not None and time.time() >= deadline:
            return {"kind": "timeout"}
        time.sleep(poll)


# ---------------- 子命令 ----------------

def cmd_submit(args):
    pdfs = _collect_pdfs(args)
    if not _validate_pdfs(pdfs):
        if not pdfs:
            print(f"[error] 未找到 PDF: {getattr(args, 'pdf', None) or getattr(args, 'input', None) or '.'}")
        return 2
    code = gate()
    if code:
        return code
    queue_root = _queue_root()
    if not queue_root:
        return 2
    meta = parse_queue.ensure_worker(queue_root)
    out_root, options = _options_from_args(args)
    os.makedirs(out_root, exist_ok=True)
    session_id = parse_queue.resolve_session_id(getattr(args, "session", None))
    records = _submit_records(queue_root, pdfs, session_id, options)
    running = is_locked(parse_queue.worker_lock_path(queue_root))
    payload = {
        "session_id": session_id,
        "queue_root": queue_root,
        "worker": {"spawned": bool(meta.get("spawned")), "running": bool(running),
                   "pid": meta.get("pid")},
        "tasks": records,
    }
    if args.json:
        _print_json(payload)
    else:
        print(f"[pipeline] 已提交 {len(records)} 个任务（会话 {session_id}）")
        for rec in records:
            suffix = "（已存在，幂等）" if rec.get("deduped") else ""
            print(f"  - {rec['task_id']}  {rec['pdf_name']}  {rec['state']}{suffix}")
        print("[pipeline] 用 `pdf_pipeline.py wait --session <会话> --timeout 60 --json` 轮询，"
              "每次只取走一个已完成结果。")
    if not running:
        print(f"[error] 解析 worker 未运行，任务已留在队列；请查看 "
              f"{os.path.join(queue_root, 'worker.log')}")
        _print_log_tail(os.path.join(queue_root, "worker.log"))
        return 1
    return 0


def cmd_wait(args):
    root = _queue_root()
    if not root:
        return 2
    task_id = args.task
    session_id = None
    if not task_id:
        if not args.session and not os.environ.get("DSH_SESSION_ID"):
            print("[error] 需要 --task 或 --session（或设置 DSH_SESSION_ID）")
            return 2
        session_id = parse_queue.resolve_session_id(args.session)
    outcome = _wait_loop(root, task_id=task_id, session_id=session_id,
                         timeout=args.timeout)
    kind = outcome["kind"]
    if kind == "result":
        result = outcome["result"]
        if args.json:
            _print_json(result)
        else:
            _print_result_human(result)
        return _result_exit_code(result)
    if kind == "unknown":
        if args.json:
            _print_json({"status": "unknown", "task_id": task_id, "session_id": session_id})
        else:
            print("[pipeline] 未找到可等待的任务（任务号不存在，或结果已被取走）")
        return 2
    progress = (parse_queue.describe_task(root, task_id) if task_id
                else parse_queue.session_tasks(root, session_id))
    tasks = [progress] if (task_id and progress) else (progress or [])
    if args.json:
        _print_json({"status": "timeout", "timeout_seconds": args.timeout,
                     "task_id": task_id, "session_id": session_id, "tasks": tasks})
    else:
        print(f"[pipeline] 等待超时（{args.timeout}s），任务尚未完成：")
        for t in tasks:
            line = f"  - {t.get('task_id')}  {t.get('pdf_name')}  {t.get('state')}"
            if t.get("stage"):
                line += f"  stage={t.get('stage')} ({t.get('stage_status')})"
            print(line)
    return 3


def cmd_status(args):
    root = _queue_root()
    if not root:
        return 2
    if args.task:
        info = parse_queue.describe_task(root, args.task)
        if not info:
            if args.json:
                _print_json({"status": "unknown", "task_id": args.task})
            else:
                print("[pipeline] 未找到任务（可能已被取走）")
            return 2
        tasks = [info]
        session_id = None
    else:
        if not args.session and not os.environ.get("DSH_SESSION_ID"):
            print("[error] 需要 --task 或 --session（或设置 DSH_SESSION_ID）")
            return 2
        session_id = parse_queue.resolve_session_id(args.session)
        tasks = parse_queue.session_tasks(root, session_id)
    worker_info = read_json(os.path.join(root, "worker.json")) or {}
    payload = {
        "worker_running": is_locked(parse_queue.worker_lock_path(root)),
        "worker": worker_info if isinstance(worker_info, dict) else {},
        "session_id": session_id,
        "tasks": tasks,
    }
    if args.json:
        _print_json(payload)
    else:
        print(f"[pipeline] worker: {'运行中' if payload['worker_running'] else '未运行'}"
              + (f" (pid={worker_info.get('pid')})" if isinstance(worker_info, dict) and worker_info.get('pid') else ""))
        if not tasks:
            print("[pipeline] 队列中没有该会话的任务")
        for t in tasks:
            line = f"  - {t.get('task_id')}  {t.get('pdf_name')}  {t.get('state')}"
            if t.get("stage"):
                line += f"  stage={t.get('stage')} ({t.get('stage_status')})"
            if t.get("status"):
                line += f"  result={t.get('status')}"
            print(line)
    return 0


def cmd_legacy(args):
    pdfs = _collect_pdfs(args)
    if not _validate_pdfs(pdfs):
        if not pdfs:
            print(f"[error] 未找到 PDF: {getattr(args, 'pdf', None) or args.input}")
        return 2
    code = gate()
    if code:
        return code
    queue_root = _queue_root()
    if not queue_root:
        return 2
    parse_queue.ensure_worker(queue_root)
    out_root, options = _options_from_args(args)
    os.makedirs(out_root, exist_ok=True)
    session_id = parse_queue.resolve_session_id(getattr(args, "session", None))
    records = _submit_records(queue_root, pdfs, session_id, options)
    if not is_locked(parse_queue.worker_lock_path(queue_root)):
        print("[error] 解析 worker 未运行，任务已留在队列；请查看 "
              f"{os.path.join(queue_root, 'worker.log')}")
        _print_log_tail(os.path.join(queue_root, "worker.log"))
        return 1
    print(f"[pipeline] 已提交 {len(records)} 个任务（会话 {session_id}）；按提交顺序等待结果 ...",
          flush=True)
    codes = []
    for rec in records:
        outcome = _wait_loop(queue_root, task_id=rec["task_id"], timeout=None)
        if outcome["kind"] == "result":
            result = outcome["result"]
            _print_result_human(result)
            codes.append(_result_exit_code(result))
        else:
            print(f"[pipeline] 任务 {rec['task_id']} 的结果不可用（可能已被取走）")
            codes.append(2)
    print("\n[summary] 完成")
    if 1 in codes:
        return 1
    if 2 in codes:
        return 2
    if 4 in codes:
        return 4
    return 0


def _add_common_options(p):
    p.add_argument('--output', default=None, help='输出根目录（默认取运行时配置的 output_dir）')
    p.add_argument('--workers', type=int, default=4)
    p.add_argument('--device', choices=['auto', 'cuda', 'cpu'], default='auto')
    p.add_argument('--skip-mineru', action='store_true')
    p.add_argument('--no-describe', action='store_true', help='跳过图片描述 txt 生成')
    p.add_argument('--no-table-convert', action='store_true', help='跳过 HTML 表格转 markdown 表格')
    p.add_argument('--cache', default=None, help='公式缓存 json 路径')


def _build_subcommands():
    parser = argparse.ArgumentParser(
        prog="pdf_pipeline.py",
        description="PDF -> Markdown + LaTeX（队列模式）")
    sub = parser.add_subparsers(dest="command", required=True)

    p_submit = sub.add_parser("submit", help="提交一个/一批 PDF 到解析队列（不等待）")
    p_submit.add_argument('--pdf', help='单个 PDF')
    p_submit.add_argument('--input', default=None, help='PDF 目录')
    p_submit.add_argument('--session', default=None, help='会话标识（默认取 DSH_SESSION_ID）')
    _add_common_options(p_submit)
    p_submit.add_argument('--json', action='store_true')

    p_wait = sub.add_parser("wait", help="等待并取走一个已完成结果")
    p_wait.add_argument('--task', default=None, help='任务号（与 --session 二选一）')
    p_wait.add_argument('--session', default=None, help='会话标识（默认取 DSH_SESSION_ID）')
    p_wait.add_argument('--timeout', type=float, default=60.0,
                        help='等待秒数（默认 60；负数表示一直等）')
    p_wait.add_argument('--json', action='store_true')

    p_status = sub.add_parser("status", help="查看队列中的任务状态")
    p_status.add_argument('--task', default=None, help='任务号')
    p_status.add_argument('--session', default=None, help='会话标识（默认取 DSH_SESSION_ID）')
    p_status.add_argument('--json', action='store_true')
    return parser


def _build_legacy_parser():
    parser = argparse.ArgumentParser(description='PDF -> Markdown + LaTeX')
    parser.add_argument('--pdf', help='单个 PDF')
    parser.add_argument('--input', default='.', help='PDF 目录')
    parser.add_argument('--session', default=None, help='会话标识（默认取 DSH_SESSION_ID）')
    _add_common_options(parser)
    return parser


def main(argv=None):
    for stream in (sys.stdout, sys.stderr):
        try:
            stream.reconfigure(encoding="utf-8")
        except Exception:  # noqa: BLE001 - 老式流可能没有 reconfigure
            pass
    argv = list(sys.argv[1:] if argv is None else argv)
    if argv and argv[0] in ("submit", "wait", "status"):
        args = _build_subcommands().parse_args(argv)
        if args.command == "submit":
            return cmd_submit(args)
        if args.command == "wait":
            return cmd_wait(args)
        if args.command == "status":
            return cmd_status(args)
        return 2
    args = _build_legacy_parser().parse_args(argv)
    return cmd_legacy(args)


if __name__ == '__main__':
    sys.exit(main())
