#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""MinerU 初提 worker —— 由 pdf_pipeline.py 经 venv python 调用。

不做任何预处理削弱；直接对原始 PDF 跑版面/公式/表格分析。
"""
import argparse
import os
import subprocess
import sys

sys.dont_write_bytecode = True  # 不在插件技能目录写 __pycache__

# 必须先 import（在 import 任何模型库前把缓存重定向到 D 盘）
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import env_config  # noqa: F401

if not env_config.mineru_root():
    print(env_config.config_problem() or "未配置本地模型位置", file=sys.stderr)
    sys.exit(1)


def detect_device():
    """显存 >=6GB 用 GPU，否则 CPU（与 skill 约束一致）。"""
    try:
        import torch
        if torch.cuda.is_available():
            free = torch.cuda.mem_get_info()[0] / 1024 ** 3
            if free >= 6.0:
                return "cuda"
            print(f"[mineru-worker] 显存仅 {free:.1f}GB(<6GB)，用 CPU 防 OOM")
            return "cpu"
    except ImportError:
        pass
    return "cpu"


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--pdf", required=True)
    parser.add_argument("--out", required=True)
    parser.add_argument("--device", choices=["auto", "cuda", "cpu"], default="auto")
    parser.add_argument("--mineru-config", default=None)
    args = parser.parse_args()

    if args.mineru_config and os.path.exists(args.mineru_config):
        os.environ["MINERU_TOOLS_CONFIG_JSON"] = args.mineru_config

    if args.device == "auto":
        device = detect_device()
        print(f"[mineru-worker] auto 检测到设备: {device}")
    else:
        device = args.device

    os.environ["MINERU_DEVICE_MODE"] = device

    # Windows 下 venv Scripts 未必在 PATH，用与 python.exe 同目录的 mineru.exe 绝对路径
    script_dir = os.path.dirname(sys.executable)
    mineru_cli = os.path.join(script_dir, "mineru.exe")
    if not os.path.isfile(mineru_cli):
        mineru_cli = "mineru"

    cmd = [mineru_cli, "-p", args.pdf, "-o", args.out, "--backend", "pipeline",
           "-f", "true", "-t", "true"]
    print(f"[mineru-worker] {' '.join(cmd)}")
    subprocess.run(cmd, check=True)
    return 0


if __name__ == "__main__":
    sys.exit(main())
