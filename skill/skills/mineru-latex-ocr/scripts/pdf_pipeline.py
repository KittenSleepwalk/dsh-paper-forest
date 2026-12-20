#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""PDF -> Markdown + LaTeX（MinerU + LaTeX_OCR）—— skill 侧唯一入口。

所有模型调用都经 venv python 执行（subprocess），主进程不直接 import 模型。
路径全部从 skill 根 config.json 解析，不向外部申请额外读写权限。

用法：
    python pdf_pipeline.py --pdf paper.pdf
    python pdf_pipeline.py --input ./papers --workers 4
    python pdf_pipeline.py --pdf paper.pdf --device cpu
    python pdf_pipeline.py --pdf paper.pdf --skip-mineru
"""
import argparse
import os
import re
import subprocess
import sys
from pathlib import Path

from env_config import (venv_exists, output_dir, mineru_config,
                        run_in_venv)
import env_config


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


def _nonempty_dir(path):
    try:
        return os.path.isdir(path) and any(os.scandir(path))
    except OSError:
        return False


def model_problems():
    """列出本地模型环境缺失项（venv / mineru.json / 模型权重）。"""
    problems = []
    if not venv_exists():
        problems.append(f"未检测到 venv（{env_config.venv_python()}）")
    if not os.path.isfile(mineru_config()):
        problems.append(f"未检测到 mineru.json（{mineru_config()}）")
    cdir = env_config.cache_dir()
    has_models = (
        _nonempty_dir(env_config.model_dir("mineru"))
        or _nonempty_dir(os.path.join(cdir, "modelscope"))
        or _nonempty_dir(os.path.join(cdir, "hf"))
    )
    if not has_models:
        problems.append(f"未检测到已下载的模型权重（{env_config.models_dir()} / {cdir}）")
    return problems


def ensure_setup():
    """模型环境缺失时的闸门：不静默跳过，提示由用户决定安装或走大模型路线。"""
    problems = model_problems()
    if not problems:
        return True
    print("[pipeline] 本地模型环境不可用：")
    for p in problems:
        print(f"  - {p}")
    setup = os.path.join(env_config.SCRIPT_DIR, "setup.py")
    print("[pipeline] 禁止静默跳过或降级。请把以下两条路线呈现给用户并等待选择：")
    print(f"  A) 安装本地模型并调用模型：python {setup}（装完后重跑本脚本）")
    print("  B) 直接走大模型：由主模型的多模态/视觉能力逐页读取 PDF 渲染图重建 Markdown，且仍须完整执行 skill 的「大模型路线等效约束与审查」。")
    print("[pipeline] 用户选定路线前，不得产出最终 Markdown。")
    return False


def main():
    parser = argparse.ArgumentParser(description='PDF -> Markdown + LaTeX')
    parser.add_argument('--pdf', help='单个 PDF')
    parser.add_argument('--input', default='.', help='PDF 目录')
    parser.add_argument('--output', default=None, help='输出根目录（默认取 config.json）')
    parser.add_argument('--workers', type=int, default=4)
    parser.add_argument('--device', choices=['auto', 'cuda', 'cpu'], default='auto')
    parser.add_argument('--skip-mineru', action='store_true')
    parser.add_argument('--no-describe', action='store_true',
                        help='跳过图片描述 txt 生成')
    parser.add_argument('--no-table-convert', action='store_true',
                        help='跳过 HTML 表格转 markdown 表格')
    parser.add_argument('--cache', default=None, help='公式缓存 json 路径')
    args = parser.parse_args()

    if not ensure_setup():
        return 1

    out_root = args.output or output_dir()
    os.makedirs(out_root, exist_ok=True)
    cache = args.cache or os.path.join(out_root, ".formula_cache.json")

    pdfs = [Path(args.pdf)] if args.pdf else sorted(Path(args.input).glob('*.pdf'))
    pdfs = [p for p in pdfs if p.suffix.lower() == '.pdf']
    if not pdfs:
        print(f"[error] 未找到 PDF: {args.input}")
        return 1

    for pdf in pdfs:
        name = pdf.stem
        out_dir = Path(out_root) / name
        out_dir.mkdir(parents=True, exist_ok=True)
        print(f"\n===== {pdf.name} =====")

        if not args.skip_mineru:
            r = run_in_venv([
                os.path.join(env_config.SCRIPT_DIR, "mineru_worker.py"),
                "--pdf", str(pdf),
                "--out", str(out_dir),
                "--device", args.device,
                "--mineru-config", mineru_config(),
            ], check=False)
            if r.returncode != 0:
                print(f"[error] MinerU 提取失败: {pdf.name}")
                print((r.stdout or b"").decode(errors="replace")[-2000:])
                print((r.stderr or b"").decode(errors="replace")[-3000:])
                continue

        md_candidates = sorted(out_dir.glob('*.md'))
        md_file = md_candidates[0] if md_candidates else out_dir / f"{name}.md"
        if not md_file.exists():
            print(f"[warn] 未找到 md，跳过精修: {out_dir}")
            continue

        r = run_in_venv([
            os.path.join(env_config.SCRIPT_DIR, "latex_worker.py"),
            "--images", str(out_dir / "images"),
            "--md", str(md_file),
            "--workers", str(args.workers),
            "--cache", cache,
        ], check=False)
        if r.returncode != 0:
            print(f"[warn] 公式精修失败: {md_file}")
            print((r.stderr or b"").decode(errors="replace")[-2000:])
        else:
            print((r.stdout or b"").decode(errors="replace"))
        md_file = resolve_md_filename(pdf, md_file, out_dir)

        if not args.no_table_convert:
            r = run_in_venv([
                os.path.join(env_config.SCRIPT_DIR, "table_convert.py"),
                "--md", str(md_file),
            ], check=False)
            if r.returncode != 0:
                print((r.stderr or b"").decode(errors="replace")[-1500:])
            else:
                print((r.stdout or b"").decode(errors="replace"))

        if not args.no_describe:
            r = run_in_venv([
                os.path.join(env_config.SCRIPT_DIR, "describe_images.py"),
                "--images", str(out_dir / "images"),
            ], check=False)
            if r.returncode != 0:
                print((r.stderr or b"").decode(errors="replace")[-1500:])
            else:
                print((r.stdout or b"").decode(errors="replace"))

    print("\n[summary] 完成")
    return 0


if __name__ == '__main__':
    sys.exit(main())
