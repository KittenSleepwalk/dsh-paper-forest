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


def build_mineru_cmd(pdf_path, out_dir):
    """构造 MinerU 命令：直接用 venv python -m 运行入口模块。

    不走 venv 里的 mineru.exe：它是 uv trampoline，会再 CreateProcess 一个 Python
    子进程；父进程没有控制台时，这个孙进程可能再弹出可见控制台窗口。用 -m 启动
    自己由本脚本直接控制，可统一带上 CREATE_NO_WINDOW。

    加 -P（Python 3.11+）不把当前工作目录放进 sys.path：解析 worker 的工作目录是
    插件 scripts/，其中自带 filelock.py，会遮蔽 huggingface_hub 依赖的第三方
    filelock，导致 MinerU 以 ImportError 退出。
    """
    cmd = [sys.executable]
    if sys.version_info >= (3, 11):
        cmd.append("-P")
    cmd += ["-m", "mineru.cli.client", "-p", pdf_path, "-o", out_dir,
            "--backend", "pipeline", "-f", "true", "-t", "true"]
    return cmd


def main():
    if not env_config.mineru_root():
        print(env_config.config_problem() or "未配置本地模型位置", file=sys.stderr)
        return 1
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

    # MinerU CLI 默认模型源是 huggingface，即使 mineru.json 写了 modelscope 也会
    # 在加载 layoutreader 时尝试访问 HF（离线/被墙时卡住）。这里按安装配置显式
    # 注入模型源；用户已在环境里指定时以用户为准。
    model_source = env_config.get("model_source", "modelscope")
    if model_source in ("modelscope", "huggingface", "local"):
        os.environ.setdefault("MINERU_MODEL_SOURCE", model_source)

    cmd = build_mineru_cmd(args.pdf, args.out)
    print(f"[mineru-worker] {' '.join(cmd)}")
    subprocess.run(cmd, check=True, creationflags=env_config.hidden_console_creationflags())
    return 0


if __name__ == "__main__":
    sys.exit(main())
