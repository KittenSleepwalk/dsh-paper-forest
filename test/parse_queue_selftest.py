#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""parse_queue / env_config 就绪标记 / setup 锁 / 缓存合并 的自测（仅标准库 + 插件脚本）。
由 test/parse-queue.test.mjs 调用；也可单独运行：python test/parse_queue_selftest.py
"""
import json
import os
import shutil
import subprocess
import sys
import tempfile
import threading
import time
import types
import unittest
from unittest import mock
from pathlib import Path

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SCRIPTS = os.path.join(ROOT, "skill", "skills", "mineru-latex-ocr", "scripts")
sys.path.insert(0, SCRIPTS)
os.environ["PYTHONDONTWRITEBYTECODE"] = "1"
sys.dont_write_bytecode = True

import cache_util  # noqa: E402
import describe_images  # noqa: E402
import env_config  # noqa: E402
import mineru_worker  # noqa: E402
import parse_queue  # noqa: E402
import parse_worker  # noqa: E402
import pdf_pipeline  # noqa: E402
from filelock import FileLock, is_locked  # noqa: E402

ENV_CONFIG = os.path.join(SCRIPTS, "env_config.py")
SETUP = os.path.join(SCRIPTS, "setup.py")
WORKER = os.path.join(SCRIPTS, "parse_worker.py")


def make_root(base):
    root = os.path.join(base, "MinerU")
    os.makedirs(os.path.join(root, "cache", "modelscope"), exist_ok=True)
    with open(os.path.join(root, "cache", "modelscope", "dummy.bin"), "wb") as f:
        f.write(b"x")
    with open(os.path.join(root, "mineru.json"), "w", encoding="utf-8") as f:
        json.dump({"model-source": "modelscope"}, f)
    if os.name == "nt":
        py = os.path.join(root, "venv", "Scripts", "python.exe")
    else:
        py = os.path.join(root, "venv", "bin", "python")
    os.makedirs(os.path.dirname(py), exist_ok=True)
    with open(py, "wb") as f:
        f.write(b"")
    return root, py


def write_cfg(cfg_path, root, py):
    cfg = {
        "schema": 1,
        "environments": {
            "mineru_root": root,
            "venv_python": py,
            "models_dir": os.path.join(root, "models"),
            "output_dir": os.path.join(root, "output"),
            "mineru_config": os.path.join(root, "mineru.json"),
            "cache_dir": os.path.join(root, "cache"),
            "model_source": "modelscope",
        },
        "models": {"mineru": {"dir": "mineru"}, "latex_ocr": {"dir": "latex_ocr"}},
    }
    os.makedirs(os.path.dirname(cfg_path), exist_ok=True)
    with open(cfg_path, "w", encoding="utf-8") as f:
        json.dump(cfg, f)
    return cfg


def run_env_check(cfg_path):
    env = os.environ.copy()
    env["MINERU_CONFIG"] = cfg_path
    env["PYTHONDONTWRITEBYTECODE"] = "1"
    r = subprocess.run([sys.executable, ENV_CONFIG, "--json"], capture_output=True,
                       text=True, encoding="utf-8", env=env)
    return r.returncode, json.loads(r.stdout)


class QueueTest(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.mkdtemp(prefix="pf-queue-")
        self.root = os.path.join(self.tmp, "queue")
        self.out = os.path.join(self.tmp, "out")
        os.makedirs(self.out, exist_ok=True)

    def tearDown(self):
        shutil.rmtree(self.tmp, ignore_errors=True)

    def make_pdf(self, name):
        p = os.path.join(self.tmp, name)
        with open(p, "wb") as f:
            f.write(b"%PDF-1.4")
        return p

    def options(self, **kw):
        opts = {"output_root": self.out, "workers": 2, "device": "auto",
                "skip_mineru": False, "no_describe": False,
                "no_table_convert": False, "cache": None}
        opts.update(kw)
        return opts

    def test_task_id_deterministic_and_idempotent(self):
        pdf = self.make_pdf("a.pdf")
        rec1 = parse_queue.submit_task(self.root, pdf, "sessA", self.options())
        rec2 = parse_queue.submit_task(self.root, pdf, "sessA", self.options())
        self.assertEqual(rec1["task_id"], rec2["task_id"])
        self.assertFalse(rec1["deduped"])
        self.assertTrue(rec2["deduped"])
        self.assertEqual(rec2["state"], "pending")
        rec3 = parse_queue.submit_task(self.root, pdf, "sessA", self.options(workers=8))
        self.assertNotEqual(rec1["task_id"], rec3["task_id"])
        # 同 PDF 不同会话也必须是不同任务
        rec4 = parse_queue.submit_task(self.root, pdf, "sessB", self.options())
        self.assertNotEqual(rec1["task_id"], rec4["task_id"])
        self.assertIn("sessA", rec1["task_id"])
        self.assertIn("a", rec1["task_id"])

    def test_round_robin_by_session(self):
        pdfs = [self.make_pdf("%s.pdf" % n) for n in ("a1", "a2", "a3", "b1", "b2")]
        ids = {}
        for name, sid in (("a1", "sessA"), ("a2", "sessA"), ("a3", "sessA"),
                          ("b1", "sessB"), ("b2", "sessB")):
            rec = parse_queue.submit_task(self.root, pdfs[["a1", "a2", "a3", "b1", "b2"].index(name)],
                                          sid, self.options())
            ids[name] = rec["task_id"]
        order = []
        while True:
            task = parse_queue.claim_next(self.root)
            if task is None:
                break
            order.append(task["pdf_name"].replace(".pdf", ""))
            parse_queue.publish_result(
                self.root,
                {"task_id": task["task_id"], "session_id": task["session_id"],
                 "pdf_name": task["pdf_name"], "status": "done", "md_path": None,
                 "finished_at": "2026-01-01T00:00:%02d" % len(order)})
        self.assertEqual(order, ["a1", "b1", "a2", "b2", "a3"])
        self.assertEqual(len(ids), 5)

    def test_single_session_contiguous(self):
        pdfs = [self.make_pdf("%s.pdf" % n) for n in ("a1", "a2", "a3")]
        for p in pdfs:
            parse_queue.submit_task(self.root, p, "sessA", self.options())
        names = []
        while True:
            task = parse_queue.claim_next(self.root)
            if task is None:
                break
            names.append(task["pdf_name"].replace(".pdf", ""))
            parse_queue.publish_result(self.root, parse_queue.make_failure_result(task, "x", status="failed"))
        self.assertEqual(names, ["a1", "a2", "a3"])

    def test_publish_and_consume_once(self):
        pdf = self.make_pdf("c.pdf")
        rec = parse_queue.submit_task(self.root, pdf, "sessC", self.options())
        task = parse_queue.claim_next(self.root)
        self.assertEqual(task["task_id"], rec["task_id"])
        self.assertEqual(task["attempt"], 1)
        self.assertEqual(parse_queue.task_state(self.root, rec["task_id"]), "running")
        parse_queue.mark_running_stage(self.root, rec["task_id"], "mineru", "running")
        summary = parse_queue.describe_task(self.root, rec["task_id"])
        self.assertEqual(summary["stage"], "mineru")
        result = {
            "schema": 1, "task_id": rec["task_id"], "session_id": "sessC",
            "pdf_name": "c.pdf", "pdf_path": pdf, "status": "done",
            "md_path": os.path.join(self.out, "c.md"),
            "out_dir": os.path.join(self.out, "x"), "stages": [], "warnings": [],
            "error": None, "started_at": "2026-01-01T00:00:00",
            "finished_at": "2026-01-01T00:00:05", "attempts": 1, "worker_pid": 1,
        }
        parse_queue.publish_result(self.root, result)
        self.assertEqual(parse_queue.task_state(self.root, rec["task_id"]), "done")
        got = parse_queue.try_claim_done(self.root, task_id=rec["task_id"])
        self.assertEqual(got["task_id"], rec["task_id"])
        self.assertIsNone(parse_queue.try_claim_done(self.root, task_id=rec["task_id"]))
        self.assertFalse(parse_queue.task_exists(self.root, task_id=rec["task_id"]))

    def test_session_claim_earliest_result(self):
        pdf1 = self.make_pdf("d1.pdf")
        pdf2 = self.make_pdf("d2.pdf")
        r1 = parse_queue.submit_task(self.root, pdf1, "sessD", self.options())
        r2 = parse_queue.submit_task(self.root, pdf2, "sessD", self.options())
        for rec, finished in ((r1, "2026-01-01T00:00:10"), (r2, "2026-01-01T00:00:05")):
            parse_queue.publish_result(self.root, {
                "task_id": rec["task_id"], "session_id": "sessD",
                "pdf_name": rec["pdf_name"], "status": "done",
                "md_path": None, "finished_at": finished})
        got = parse_queue.try_claim_done(self.root, session_id="sessD")
        self.assertEqual(got["task_id"], r2["task_id"])
        got2 = parse_queue.try_claim_done(self.root, session_id="sessD")
        self.assertEqual(got2["task_id"], r1["task_id"])
        self.assertIsNone(parse_queue.try_claim_done(self.root, session_id="sessD"))

    def test_requeue_and_max_attempts(self):
        pdf = self.make_pdf("e.pdf")
        rec = parse_queue.submit_task(self.root, pdf, "sessE", self.options())
        for expected in (1, 2, 3):
            task = parse_queue.claim_next(self.root)
            self.assertEqual(task["attempt"], expected)
            out = parse_queue.requeue_running(self.root)
            if expected < 3:
                self.assertEqual(out["requeued"], 1)
                self.assertEqual(out["failed"], 0)
                self.assertEqual(parse_queue.task_state(self.root, rec["task_id"]), "pending")
            else:
                self.assertEqual(out["requeued"], 0)
                self.assertEqual(out["failed"], 1)
                self.assertEqual(parse_queue.task_state(self.root, rec["task_id"]), "done")
        got = parse_queue.try_claim_done(self.root, task_id=rec["task_id"])
        self.assertEqual(got["status"], "failed")
        self.assertIn("中断", got["error"])

    def test_prune_done(self):
        pdf = self.make_pdf("f.pdf")
        rec = parse_queue.submit_task(self.root, pdf, "sessF", self.options())
        parse_queue.publish_result(self.root, {
            "task_id": rec["task_id"], "session_id": "sessF", "pdf_name": "f.pdf",
            "status": "done", "md_path": None, "finished_at": "x"})
        path = os.path.join(self.root, "done", rec["task_id"] + ".json")
        old = time.time() - 8 * 86400
        os.utime(path, (old, old))
        removed = parse_queue.prune_done(self.root)
        self.assertGreaterEqual(removed, 1)
        self.assertIsNone(parse_queue.try_claim_done(self.root, task_id=rec["task_id"]))
        self.assertFalse(os.path.exists(path))

    def test_lock_exclusive(self):
        lock_path = os.path.join(self.root, "locks", "x.lock")
        a = FileLock(lock_path)
        b = FileLock(lock_path)
        self.assertTrue(a.acquire())
        self.assertTrue(is_locked(lock_path))
        self.assertFalse(b.acquire())
        a.release()
        self.assertFalse(is_locked(lock_path))
        self.assertTrue(b.acquire())
        b.release()

    def test_concurrent_submit_single_pending(self):
        pdf = self.make_pdf("h.pdf")
        parse_queue.init_queue(self.root)
        barrier = threading.Barrier(4)
        results = []
        errors = []

        def worker():
            try:
                barrier.wait(timeout=10)
                results.append(parse_queue.submit_task(self.root, pdf, "sessH", self.options()))
            except Exception as exc:  # noqa: BLE001
                errors.append(exc)

        threads = [threading.Thread(target=worker) for _ in range(4)]
        for t in threads:
            t.start()
        for t in threads:
            t.join(timeout=30)
        self.assertEqual(errors, [])
        self.assertEqual(len(results), 4)
        self.assertEqual(sum(1 for r in results if not r["deduped"]), 1)
        self.assertEqual(len(os.listdir(os.path.join(self.root, "pending"))), 1)

    def test_submit_after_claim_does_not_duplicate(self):
        pdf = self.make_pdf("i.pdf")
        first = parse_queue.submit_task(self.root, pdf, "sessI", self.options())
        task = parse_queue.claim_next(self.root)
        self.assertEqual(task["task_id"], first["task_id"])
        again = parse_queue.submit_task(self.root, pdf, "sessI", self.options())
        self.assertEqual(again["task_id"], first["task_id"])
        self.assertTrue(again["deduped"])
        self.assertEqual(again["state"], "running")
        self.assertEqual(os.listdir(os.path.join(self.root, "pending")), [])

    def test_requeue_skips_task_with_existing_result(self):
        pdf = self.make_pdf("j.pdf")
        rec = parse_queue.submit_task(self.root, pdf, "sessJ", self.options())
        task = parse_queue.claim_next(self.root)
        self.assertIsNotNone(task)
        # 模拟写完 done、还未来得及删 running 时 worker 崩溃
        with open(os.path.join(self.root, "done", rec["task_id"] + ".json"), "w",
                  encoding="utf-8") as f:
            json.dump({"task_id": rec["task_id"], "session_id": "sessJ",
                       "pdf_name": "j.pdf", "status": "done",
                       "md_path": None, "finished_at": "x"}, f)
        out = parse_queue.requeue_running(self.root)
        self.assertEqual(out, {"requeued": 0, "failed": 0})
        self.assertFalse(os.path.exists(
            os.path.join(self.root, "running", rec["task_id"] + ".json")))
        self.assertFalse(os.path.exists(
            os.path.join(self.root, "pending", rec["task_id"] + ".json")))
        got = parse_queue.try_claim_done(self.root, task_id=rec["task_id"])
        self.assertEqual(got["status"], "done")

    def test_worker_idle_exit(self):
        parse_queue.init_queue(self.root)
        r = subprocess.run([sys.executable, WORKER, "run", "--queue-root", self.root,
                            "--idle-exit", "1"],
                           capture_output=True, text=True, encoding="utf-8", timeout=20,
                           env=dict(os.environ, PYTHONDONTWRITEBYTECODE="1"))
        self.assertEqual(r.returncode, 0, r.stderr)
        self.assertFalse(os.path.exists(os.path.join(self.root, "worker.json")))

    def test_process_task_stages(self):
        pdf_path = self.make_pdf("g.pdf")
        task = {
            "task_id": "g-sess-abc", "session_id": "sessG", "pdf_name": "g.pdf",
            "pdf_path": pdf_path, "attempt": 1, "created_at": "2026-01-01T00:00:00",
            "claimed_at": "2026-01-01T00:00:01",
            "options": self.options(),
        }
        queue_root = self.root
        parse_queue.init_queue(queue_root)

        def fake_run(cmd, **kw):
            if any(str(c).endswith("mineru_worker.py") for c in cmd):
                out = Path(cmd[cmd.index("--out") + 1])
                out.mkdir(parents=True, exist_ok=True)
                (out / "g.md").write_text("# Title\n\n![](images/formula_0.png)\n",
                                          encoding="utf-8")
                (out / "images").mkdir(exist_ok=True)
                return types.SimpleNamespace(returncode=0, stdout=b"ok", stderr=b"")
            if any(str(c).endswith("latex_worker.py") for c in cmd):
                return types.SimpleNamespace(returncode=0, stdout=b"latex ok", stderr=b"")
            return types.SimpleNamespace(returncode=0, stdout=b"stage ok", stderr=b"")

        original = pdf_pipeline.run_in_venv
        pdf_pipeline.run_in_venv = fake_run
        try:
            res = pdf_pipeline.process_task(task, queue_root=queue_root)
        finally:
            pdf_pipeline.run_in_venv = original
        self.assertEqual(res["status"], "done")
        self.assertEqual(res["task_id"], task["task_id"])
        self.assertEqual(res["session_id"], "sessG")
        self.assertTrue(res["md_path"].endswith(".md"))
        self.assertTrue(os.path.isfile(res["md_path"]))
        self.assertEqual(os.path.basename(res["out_dir"]), "attempt-1")
        self.assertIn(task["task_id"], res["out_dir"])
        self.assertEqual([s["name"] for s in res["stages"]],
                         ["mineru", "latex", "table_convert", "describe"])
        self.assertTrue(all(s["status"] == "done" for s in res["stages"]))
        # 阶段失败 → partial（md 仍在）
        def failing_latex(cmd, **kw):
            r = fake_run(cmd, **kw) if not any(str(c).endswith("latex_worker.py") for c in cmd) else \
                types.SimpleNamespace(returncode=1, stdout=b"", stderr=b"boom")
            return r
        task2 = dict(task, task_id="g-sess-def", attempt=1,
                     options=self.options(no_table_convert=True, no_describe=True))
        pdf_pipeline.run_in_venv = failing_latex
        try:
            res2 = pdf_pipeline.process_task(task2, queue_root=queue_root)
        finally:
            pdf_pipeline.run_in_venv = original
        self.assertEqual(res2["status"], "partial")
        self.assertEqual(res2["stages"][1]["status"], "failed")
        self.assertEqual(res2["stages"][2]["status"], "skipped")
        self.assertIsNotNone(res2["md_path"])
        # 缺 md → failed
        def no_md(cmd, **kw):
            return types.SimpleNamespace(returncode=0, stdout=b"", stderr=b"")
        task3 = dict(task, task_id="g-sess-ghi", attempt=1)
        pdf_pipeline.run_in_venv = no_md
        try:
            res3 = pdf_pipeline.process_task(task3, queue_root=queue_root)
        finally:
            pdf_pipeline.run_in_venv = original
        self.assertEqual(res3["status"], "failed")
        # PDF 不存在 → failed
        task4 = dict(task, task_id="g-sess-jkl", attempt=1, pdf_path=os.path.join(self.tmp, "nope.pdf"))
        res4 = pdf_pipeline.process_task(task4, queue_root=queue_root)
        self.assertEqual(res4["status"], "failed")
        self.assertIn("不存在", res4["error"])

    def test_cache_merge(self):
        cache_path = os.path.join(self.out, ".formula_cache.json")
        cache_util.merge_cache(cache_path, {"a": "A"})
        cache_util.merge_cache(cache_path, {"b": "B"})
        cache_util.merge_cache(cache_path, {"a": "A2"})
        self.assertEqual(cache_util.read_cache(cache_path), {"a": "A2", "b": "B"})


class ReadyStateTest(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.mkdtemp(prefix="pf-ready-")
        self.root, self.py = make_root(self.tmp)
        self.cfg = os.path.join(self.tmp, "mineru-env.json")
        write_cfg(self.cfg, self.root, self.py)

    def tearDown(self):
        shutil.rmtree(self.tmp, ignore_errors=True)

    def test_legacy_ready_without_marker(self):
        code, data = run_env_check(self.cfg)
        self.assertEqual(data["state"], "legacy_ready")
        self.assertTrue(data["ok"])
        self.assertEqual(code, 0)

    def test_missing_and_failed(self):
        os.remove(os.path.join(self.root, "mineru.json"))
        code, data = run_env_check(self.cfg)
        self.assertEqual(data["state"], "missing")
        self.assertFalse(data["ok"])
        with open(os.path.join(self.root, "mineru.json"), "w", encoding="utf-8") as f:
            json.dump({"model-source": "modelscope"}, f)
        env_config.write_ready_marker("ready", root=self.root)
        os.remove(self.py)
        code, data = run_env_check(self.cfg)
        self.assertEqual(data["state"], "failed")
        self.assertFalse(data["ok"])
        self.assertIn("ready", data["state_message"])
        with open(self.py, "wb") as f:
            f.write(b"")
        env_config.write_ready_marker("failed", root=self.root, error="disk full")
        code, data = run_env_check(self.cfg)
        self.assertEqual(data["state"], "failed")
        self.assertIn("disk full", data["state_message"])

    def test_installing_live_vs_stale(self):
        env_config.write_ready_marker("installing", root=self.root)
        code, data = run_env_check(self.cfg)
        self.assertEqual(data["state"], "failed")  # 没有进程持有安装锁 → 上次安装中断
        lock = FileLock(env_config.setup_lock_path(self.root))
        self.assertTrue(lock.acquire())
        try:
            code, data = run_env_check(self.cfg)
            self.assertEqual(data["state"], "installing")
            self.assertFalse(data["ok"])
            self.assertIn("正在安装中", data["state_message"])
        finally:
            lock.release()

    def test_register_only_writes_ready_and_setup_lock_blocks(self):
        env = os.environ.copy()
        env["MINERU_CONFIG"] = self.cfg
        env["PYTHONDONTWRITEBYTECODE"] = "1"
        lock = FileLock(env_config.setup_lock_path(self.root))
        self.assertTrue(lock.acquire())
        try:
            r = subprocess.run([sys.executable, SETUP, "--register-only", "--root", self.root],
                               capture_output=True, text=True, encoding="utf-8", env=env)
            self.assertEqual(r.returncode, 3, r.stdout + r.stderr)
            self.assertFalse(os.path.exists(env_config.ready_marker_path(self.root)))
        finally:
            lock.release()
        r = subprocess.run([sys.executable, SETUP, "--register-only", "--root", self.root],
                           capture_output=True, text=True, encoding="utf-8", env=env)
        self.assertEqual(r.returncode, 0, r.stdout + r.stderr)
        marker = env_config.read_ready_marker(self.root)
        self.assertEqual(marker["status"], "ready")
        code, data = run_env_check(self.cfg)
        self.assertEqual(data["state"], "ready")
        self.assertTrue(data["ok"])


class MineruOutputTest(unittest.TestCase):
    def test_normalize_flat_and_nested_output(self):
        with tempfile.TemporaryDirectory() as td:
            out = Path(td)
            (out / "flat.md").write_text("# flat", encoding="utf-8")
            self.assertEqual(
                [p.name for p in pdf_pipeline._normalize_mineru_output(out)], ["flat.md"])

        with tempfile.TemporaryDirectory() as td:
            out = Path(td)
            nested = out / "论文A" / "auto"
            (nested / "images").mkdir(parents=True)
            (nested / "论文A.md").write_text("# t", encoding="utf-8")
            (nested / "images" / "a.jpg").write_text("x", encoding="utf-8")
            mds = pdf_pipeline._normalize_mineru_output(out)
            self.assertEqual([p.name for p in mds], ["论文A.md"])
            self.assertTrue((out / "images" / "a.jpg").is_file())
            self.assertFalse((out / "论文A").exists())


class HiddenWindowTest(unittest.TestCase):
    """从无控制台的解析 worker 启动子进程时，Windows 必须带 CREATE_NO_WINDOW。"""

    def test_creationflags_helper(self):
        expected = getattr(subprocess, "CREATE_NO_WINDOW", 0x08000000) if os.name == "nt" else 0
        self.assertEqual(env_config.hidden_console_creationflags(), expected)

    def test_run_in_venv_hides_console(self):
        with mock.patch.object(env_config, "venv_python", return_value="/venv/python"), \
                mock.patch.object(env_config.subprocess, "run", return_value="ok") as run:
            env_config.run_in_venv(["worker.py", "--flag"], check=False, capture_output=True)
        args, kwargs = run.call_args
        self.assertEqual(args[0], ["/venv/python", "worker.py", "--flag"])
        self.assertFalse(kwargs["check"])
        self.assertTrue(kwargs["capture_output"])
        self.assertEqual(kwargs["creationflags"], env_config.hidden_console_creationflags())

    def test_mineru_worker_uses_module_and_hides_console(self):
        cmd = mineru_worker.build_mineru_cmd("paper.pdf", "out")
        safe = ["-P"] if sys.version_info >= (3, 11) else []
        self.assertEqual(cmd[:3 + len(safe)], [sys.executable] + safe + ["-m", "mineru.cli.client"])
        self.assertEqual(cmd[3 + len(safe):7 + len(safe)], ["-p", "paper.pdf", "-o", "out"])
        self.assertNotIn("mineru.exe", " ".join(cmd))

        with mock.patch.dict(os.environ, {}, clear=False), \
                mock.patch.object(mineru_worker.env_config, "mineru_root", return_value="test-root"), \
                mock.patch.object(mineru_worker, "detect_device", return_value="cpu"), \
                mock.patch.object(mineru_worker.subprocess, "run") as run, \
                mock.patch.object(sys, "argv", ["mineru_worker.py", "--pdf", "a.pdf", "--out", "o"]):
            self.assertEqual(mineru_worker.main(), 0)
        args, kwargs = run.call_args
        self.assertEqual(args[0][:3 + len(safe)], [sys.executable] + safe + ["-m", "mineru.cli.client"])
        self.assertEqual(kwargs.get("creationflags"), env_config.hidden_console_creationflags())

    def test_describe_images_hides_console(self):
        with tempfile.TemporaryDirectory() as td:
            vision = os.path.join(td, "vision.py")
            with open(vision, "w", encoding="utf-8") as f:
                f.write("# stub\n")
            out_txt = os.path.join(td, "fig_1.txt")
            fake = mock.Mock(stdout='{"ok": true, "content": "[类别] 图"}'.encode("utf-8"))
            with mock.patch.object(describe_images.subprocess, "run", return_value=fake) as run:
                ok = describe_images.describe_with_vision(vision, "img.png", out_txt, "fig_1.png")
            self.assertTrue(ok)
            args, kwargs = run.call_args
            self.assertEqual(args[0][0], sys.executable)
            self.assertEqual(kwargs.get("creationflags"), env_config.hidden_console_creationflags())
            with open(out_txt, encoding="utf-8") as f:
                self.assertIn("[类别] 图", f.read())


if __name__ == "__main__":
    unittest.main(verbosity=2)
