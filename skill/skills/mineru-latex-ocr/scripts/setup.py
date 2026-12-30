#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""一次性自举安装/登记：把 MinerU + LaTeX_OCR 装进指定的 MinerU 安装目录。

首次安装或登记已有安装时，把安装目录写入运行时配置（<DSH_HOME>/paper-forest/mineru-env.json，
可用 MINERU_CONFIG 指定其它路径）；之后所有脚本都从该配置读取路径，不再依赖固定目录。
插件内 config.json 只是模型清单模板，setup.py 不会向插件目录写任何文件。

做的事（幂等，可重复跑）：
  1. 把安装目录写入运行时配置（首次写入/换目录更新）
  2. 建目录 mineru_root / models / output
  3. 用 uv 建 venv（<MinerU 安装目录>/venv）
  4. pip 安装 torch(cu128) + mineru + pix2tex + opencv
  5. 写 mineru.json（model-source + models-dir）
  6. 触发模型权重下载到 <MinerU 安装目录>/cache
  7. 清洗：删 __pycache__、.pyc、临时文件

用法：
  python setup.py --root D:/tools/MinerU              # 首次安装（安装目录即含 venv/models 的那一层）
  python setup.py --root D:/tools/MinerU --register-only  # 只登记已有安装，不装依赖不下模型
  python setup.py                                      # 沿用已配置目录重跑
  python setup.py --venv-only                          # 只建环境装依赖，不下载模型
  python setup.py --source huggingface                 # 换下载源
"""
import argparse
import datetime
import json
import os
import shutil
import subprocess
import sys
import tempfile

sys.dont_write_bytecode = True  # 不在插件技能目录写 __pycache__

import env_config
from env_config import (mineru_root, models_dir, output_dir, mineru_config,
                        venv_python, cache_dir, get)
from filelock import FileLock

TORCH_INDEX = "https://download.pytorch.org/whl/cu128"


def sh(cmd, **kw):
    print(f"$ {' '.join(cmd)}")
    subprocess.run(cmd, check=kw.get("check", True))


def ensure_uv():
    if shutil.which("uv"):
        return
    print("[setup] 未找到 uv，尝试 pip 安装 uv ...")
    sh([sys.executable, "-m", "pip", "install", "uv"])


def normalize_root(value):
    return os.path.abspath(os.path.expandvars(os.path.expanduser(value)))


def build_config(root, source=None):
    """由 MinerU 安装根目录生成完整运行时配置（路径一律写展开后的绝对路径）。"""
    tpl = env_config.template_config()
    source = source or tpl["model_source"]
    if os.name == "nt":
        python = os.path.join(root, "venv", "Scripts", "python.exe")
    else:
        python = os.path.join(root, "venv", "bin", "python")
    return {
        "schema": 1,
        "environments": {
            "mineru_root": root,
            "venv_python": python,
            "models_dir": os.path.join(root, "models"),
            "output_dir": os.path.join(root, "output"),
            "mineru_config": os.path.join(root, "mineru.json"),
            "cache_dir": os.path.join(root, "cache"),
            "model_source": source,
        },
        "models": tpl["models"],
    }


def write_runtime_config(cfg):
    """原子写入运行时配置，返回写入路径。"""
    target = env_config.target_config_path()
    folder = os.path.dirname(target)
    os.makedirs(folder, exist_ok=True)
    fd, tmp = tempfile.mkstemp(prefix=".mineru-env-", suffix=".tmp", dir=folder)
    try:
        with os.fdopen(fd, "w", encoding="utf-8") as f:
            json.dump(cfg, f, ensure_ascii=False, indent=2)
            f.write("\n")
        os.replace(tmp, target)
    except Exception:
        try:
            os.unlink(tmp)
        except OSError:
            pass
        raise
    return target


def create_venv():
    venv = os.path.join(mineru_root(), "venv")
    python = venv_python()
    if os.path.isfile(python):
        print(f"[setup] venv 已存在: {venv}")
        return python
    ensure_uv()
    os.makedirs(mineru_root(), exist_ok=True)
    sh(["uv", "venv", venv])
    if not os.path.isfile(python):
        raise SystemExit(f"[setup] uv venv 未生成预期的 python: {python}")
    return python


def install_deps(python):
    print("[setup] 安装 torch(cu128) ...")
    sh(["uv", "pip", "install", "--python", python,
        "torch", "torchvision", "--index-url", TORCH_INDEX])
    print("[setup] 安装 mineru + pix2tex + opencv ...")
    sh(["uv", "pip", "install", "--python", python,
        "mineru", "pix2tex", "opencv-python", "modelscope", "shapely", "ftfy"])


def write_mineru_config(python, source):
    cfg_path = mineru_config()
    models = os.path.join(models_dir(), "mineru")
    vlm = os.path.join(models_dir(), "mineru", "vlm")
    cfg = {
        "model-source": source,
        "models-dir": {
            "pipeline": models,
            "vlm": vlm,
        }
    }
    with open(cfg_path, "w", encoding="utf-8") as f:
        json.dump(cfg, f, ensure_ascii=False, indent=2)
    print(f"[setup] 已写 mineru.json: {cfg_path}")
    os.makedirs(models, exist_ok=True)
    os.makedirs(vlm, exist_ok=True)


def download_models(python, source):
    """首次触发模型权重下载（modelscope 国内源，落配置的 cache 目录）。"""
    os.environ["MINERU_TOOLS_CONFIG_JSON"] = mineru_config()
    cdir = cache_dir()
    os.makedirs(os.path.join(cdir, "modelscope"), exist_ok=True)
    os.makedirs(os.path.join(cdir, "hf"), exist_ok=True)
    os.makedirs(os.path.join(cdir, "torch"), exist_ok=True)
    print("[setup] 下载 MinerU 模型权重（首次，约 1~3GB）...")
    sh([python, "-c",
        "from mineru.utils.models_download_utils import auto_download_and_get_model_root_path; "
        "print('pipeline:', auto_download_and_get_model_root_path('models/README.md', 'pipeline'))"])
    print("[setup] 下载 LaTeX_OCR 权重（pix2tex，约 1GB）...")
    sh([python, "-c",
        "from pix2tex.cli import LatexOCR; m=LatexOCR(); print('latex_ocr ready')"])


def clean():
    root = mineru_root()
    for dirpath, dirnames, filenames in os.walk(root):
        for d in list(dirnames):
            if d == "__pycache__":
                shutil.rmtree(os.path.join(dirpath, d), ignore_errors=True)
        for f in filenames:
            if f.endswith(".pyc"):
                os.remove(os.path.join(dirpath, f))
    print("[setup] 清洗完成（__pycache__/.pyc 已删）")


def print_check(result):
    if result["ok"]:
        print(f"[setup] 本地模型环境就绪: {result['environments'].get('mineru_root', '')}")
        return 0
    print("[setup] 本地模型环境尚不可用：")
    for item in result["problems"]:
        print(f"  - {item}")
    return 1


def collect_artifacts():
    return {
        "mineru_root": mineru_root(),
        "venv": env_config.venv_exists(),
        "mineru_config": bool(mineru_config()) and os.path.isfile(mineru_config()),
        "mineru_models": env_config.has_models(),
        "model_source": get("model_source") or "",
    }


def acquire_setup_lock(root):
    """非阻塞获取安装锁；返回已持有的 FileLock 或 None（另一个会话正在安装）。"""
    os.makedirs(env_config.state_dir(root), exist_ok=True)
    lock = FileLock(env_config.setup_lock_path(root))
    return lock if lock.acquire() else None


def run_register_only(root, source):
    cfg = build_config(root, source)
    target = write_runtime_config(cfg)
    env_config.activate_config(cfg, path=target)
    print(f"[setup] 运行时配置已写入: {target}")
    print(f"[setup] MinerU 根目录: {mineru_root()}")
    problems = env_config.structural_problems()
    if problems:
        error = "登记校验未通过：" + "；".join(problems)
        env_config.write_ready_marker("failed", root=root, model_source=source,
                                      artifacts=collect_artifacts(), error=error)
        print("[setup] 本地模型环境尚未就绪（register-only 校验未通过）：")
        for item in problems:
            print(f"  - {item}")
        return 1
    env_config.write_ready_marker("ready", root=root, model_source=source,
                                  artifacts=collect_artifacts())
    return print_check(env_config.check())


def main():
    for stream in (sys.stdout, sys.stderr):
        try:
            stream.reconfigure(encoding="utf-8")
        except Exception:  # noqa: BLE001 - 老式流可能没有 reconfigure
            pass
    parser = argparse.ArgumentParser(description="安装/登记 MinerU + LaTeX_OCR 本地模型环境")
    parser.add_argument("--root", default=None,
                        help="MinerU 安装目录（含 venv/models/cache 的那一层）；首次安装必填")
    parser.add_argument("--register-only", action="store_true",
                        help="只校验并把已有安装目录写入运行时配置，不装依赖、不下模型")
    parser.add_argument("--venv-only", action="store_true", help="只装依赖不下载模型")
    parser.add_argument("--source", default=None, choices=["modelscope", "huggingface"],
                        help="模型下载源（默认沿用配置/模板）")
    args = parser.parse_args()

    if args.root:
        root = normalize_root(args.root)
    else:
        root = mineru_root()
        if not root:
            parser.error("缺少 --root：请指定 MinerU 安装目录（如 --root D:/tools/MinerU）；"
                         "已有安装在别处时用 --register-only --root <目录> 登记")
    source = args.source or get("model_source") or env_config.template_config()["model_source"]

    if args.register_only:
        lock = acquire_setup_lock(root)
        if lock is None:
            print("[setup] 另一个会话正在安装/登记本地模型环境，本进程退出（不做任何改动）。")
            return 3
        try:
            return run_register_only(root, source)
        finally:
            lock.release()

    lock = acquire_setup_lock(root)
    if lock is None:
        result = env_config.check()
        print("[setup] 另一个会话正在安装本地模型环境，本进程不重复安装。")
        if result.get("state_message"):
            print(f"  - {result['state_message']}")
        return 3
    started_at = datetime.datetime.now().astimezone().isoformat(timespec="seconds")
    try:
        cfg = build_config(root, source)
        target = write_runtime_config(cfg)
        env_config.activate_config(cfg, path=target)
        print(f"[setup] 运行时配置已写入: {target}")
        print(f"[setup] MinerU 根目录: {mineru_root()}")
        env_config.write_ready_marker("installing", root=root, model_source=source,
                                      started_at=started_at)
        try:
            os.makedirs(models_dir(), exist_ok=True)
            os.makedirs(output_dir(), exist_ok=True)
            python = create_venv()
            install_deps(python)
            write_mineru_config(python, source)
            if args.venv_only:
                clean()
                env_config.write_ready_marker(
                    "failed", root=root, model_source=source, started_at=started_at,
                    artifacts=collect_artifacts(),
                    error="仅安装了环境与依赖（--venv-only），未下载模型权重；"
                          "请重跑 setup.py --root <安装目录> 补齐")
                print(f"[setup] 完成（--venv-only：未下载模型，之后重跑 setup.py 可补齐）。venv: {python}")
                return 0
            download_models(python, source)
            clean()
            problems = env_config.structural_problems()
            if problems:
                error = "安装流程结束但环境检查未通过：" + "；".join(problems)
                env_config.write_ready_marker(
                    "failed", root=root, model_source=source, started_at=started_at,
                    artifacts=collect_artifacts(), error=error)
                print("[setup] 本地模型环境尚未就绪：")
                for item in problems:
                    print(f"  - {item}")
                return 1
            env_config.write_ready_marker(
                "ready", root=root, model_source=source, started_at=started_at,
                artifacts=collect_artifacts())
            print(f"[setup] 完成。venv: {python}")
            return print_check(env_config.check())
        except BaseException as exc:
            detail = f"{type(exc).__name__}: {exc}" if str(exc) else type(exc).__name__
            try:
                env_config.write_ready_marker(
                    "failed", root=root, model_source=source, started_at=started_at,
                    artifacts=collect_artifacts(), error=f"安装中断: {detail}")
            except Exception:  # noqa: BLE001 - 标记写入失败不掩盖原始异常
                pass
            raise
    finally:
        lock.release()


if __name__ == "__main__":
    sys.exit(main())
