#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""LaTeX_OCR 公式精修 worker —— 由 pdf_pipeline.py 经 venv python 调用。

把 MinerU 输出的 ![](images/formula_*.png) 替换为 $$latex$$。
模型权重缓存位置由运行时配置（mineru-env.json 的 environments）决定。
"""
import argparse
import hashlib
import json
import os
import shutil
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

sys.dont_write_bytecode = True  # 不在插件技能目录写 __pycache__

# 必须先 import（在 import 任何模型库前把缓存重定向到 D 盘）
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import env_config  # noqa: F401

if not env_config.mineru_root():
    print(env_config.config_problem() or "未配置本地模型位置", file=sys.stderr)
    sys.exit(1)


def image_hash(raw: bytes) -> str:
    return hashlib.md5(raw).hexdigest()


def load_model(checkpoint=None):
    from pix2tex.cli import LatexOCR
    if checkpoint and os.path.exists(checkpoint):
        return LatexOCR(checkpoint=checkpoint)
    return LatexOCR()


def process_one(img_path, model):
    import cv2
    img = cv2.imread(str(img_path))
    if img is None:
        return None
    return model(img)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--images", required=True)
    parser.add_argument("--md", required=True)
    parser.add_argument("--workers", type=int, default=4)
    parser.add_argument("--cache", default="")
    args = parser.parse_args()

    cache = {}
    if args.cache and os.path.exists(args.cache):
        try:
            cache = json.loads(Path(args.cache).read_text(encoding="utf-8"))
        except Exception:
            cache = {}

    images_dir = args.images
    if not os.path.isdir(images_dir):
        print(f"[skip] images 目录不存在: {images_dir}")
        return 0
    md_file = args.md
    if not os.path.isfile(md_file):
        print(f"[skip] md 不存在: {md_file}")
        return 0

    formulas = sorted(f for f in os.listdir(images_dir)
                      if f.startswith("formula") and f.lower().endswith(".png"))
    if not formulas:
        print("[skip] 无公式图")
        return 0

    model = load_model()
    replacements = {}
    todo = []
    for name in formulas:
        raw = open(os.path.join(images_dir, name), "rb").read()
        h = image_hash(raw)
        if h in cache:
            replacements[f"![](images/{name})"] = f"$${cache[h]}$$"
        else:
            todo.append((name, h, os.path.join(images_dir, name)))

    with ThreadPoolExecutor(max_workers=args.workers) as ex:
        futures = [ex.submit(process_one, p, model) for _, _, p in todo]
        for (name, h, _), fut in zip(todo, futures):
            latex = fut.result()
            if latex is None:
                print(f"[warn] 加载失败 {name}")
                continue
            cache[h] = latex
            replacements[f"![](images/{name})"] = f"$${latex}$$"
            print(f"{name} -> $${latex}$$")

    if not replacements:
        return 0

    bak = md_file + ".bak"
    if not os.path.exists(bak):
        shutil.copy2(md_file, bak)
    content = Path(md_file).read_text(encoding="utf-8")
    for old, new in replacements.items():
        content = content.replace(old, new)
    Path(md_file).write_text(content, encoding="utf-8")

    if args.cache:
        Path(args.cache).parent.mkdir(parents=True, exist_ok=True)
        Path(args.cache).write_text(json.dumps(cache, ensure_ascii=False),
                                    encoding="utf-8")
    print(f"[done] 替换 {len(replacements)} 个公式: {md_file}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
