#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""一次性自举安装：把 MinerU + LaTeX_OCR 装进默认 ~/.agents/skills/mineru-latex-ocr/tools/MinerU（可用配置覆盖）。

做的事（幂等，可重复跑）：
  1. 建目录 mineru_root / models / output
  2. 用 uv 建 venv（<MinerU 安装目录>/venv）
  3. pip 安装 torch(cu128) + mineru + pix2tex + opencv
  4. 写 mineru.json（model-source + models-dir）
  5. 触发模型权重下载到 <MinerU 安装目录>/models
  6. 清洗：删 __pycache__、.pyc、临时文件

用法：
  python setup.py             # 全自动（缺依赖自动装）
  python setup.py --venv-only # 只建环境装依赖，不下载模型
  python setup.py --source huggingface   # 换下载源
"""
import argparse
import os
import shutil
import subprocess
import sys

from env_config import (mineru_root, models_dir, output_dir, mineru_config,
                        get, cache_dir)

TORCH_INDEX = "https://download.pytorch.org/whl/cu128"


def sh(cmd, **kw):
    print(f"$ {' '.join(cmd)}")
    subprocess.run(cmd, check=kw.get("check", True))


def ensure_uv():
    if shutil.which("uv"):
        return
    print("[setup] 未找到 uv，尝试 pip 安装 uv ...")
    sh([sys.executable, "-m", "pip", "install", "uv"])


def create_venv():
    venv = os.path.join(mineru_root(), "venv")
    if os.path.isfile(os.path.join(venv, "Scripts", "python.exe")):
        print(f"[setup] venv 已存在: {venv}")
        return os.path.join(venv, "Scripts", "python.exe")
    ensure_uv()
    os.makedirs(mineru_root(), exist_ok=True)
    sh(["uv", "venv", venv])
    return os.path.join(venv, "Scripts", "python.exe")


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
        import json
        json.dump(cfg, f, ensure_ascii=False, indent=2)
    print(f"[setup] 已写 mineru.json: {cfg_path}")
    os.makedirs(models, exist_ok=True)
    os.makedirs(vlm, exist_ok=True)


def download_models(python, source):
    """首次触发模型权重下载（modelscope 国内源，落 D 盘 cache）。"""
    os.environ["MINERU_TOOLS_CONFIG_JSON"] = mineru_config()
    cdir = cache_dir()
    os.makedirs(os.path.join(cdir, "modelscope"), exist_ok=True)
    os.makedirs(os.path.join(cdir, "hf"), exist_ok=True)
    os.makedirs(os.path.join(cdir, "torch"), exist_ok=True)
    print("[setup] 下载 MinerU 模型权重（首次，约 1~3GB，落 D 盘）...")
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


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--venv-only", action="store_true", help="只装依赖不下载模型")
    parser.add_argument("--source", default=get("model_source", "modelscope"),
                        choices=["modelscope", "huggingface"])
    args = parser.parse_args()

    print(f"[setup] MinerU 根目录: {mineru_root()}")
    os.makedirs(models_dir(), exist_ok=True)
    os.makedirs(output_dir(), exist_ok=True)

    python = create_venv()
    install_deps(python)
    write_mineru_config(python, args.source)
    if not args.venv_only:
        download_models(python, args.source)
    clean()
    print(f"[setup] 完成。venv: {python}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
