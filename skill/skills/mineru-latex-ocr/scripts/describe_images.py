#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""图片描述生成 —— 为 MinerU 输出的非公式图片生成独立 .txt 描述文件。

每个图片（fig_*.png / table_*.png 等，排除 formula_*.png）生成同名 .txt：
  <图名>.txt
  [类别] 表格 / 框架图 / 流程图 / 示意图 / 柱状图 ...
  [内容] 图中文字、元素、数值等
  [关联] 元素间的关系（连线颜色/虚实/箭头指向等），纯描述不分析

描述来源（按可用性）：
  1. 复用 image-processing skill 的 zhipu_vision.py understand 任务
     （自动走用户在 opencode 启用的视觉模型 + 白名单/冷却机制）
  2. API 不可用 -> 写模板 .txt，并在 stdout 提示主模型用视觉能力补全

用法：
  python describe_images.py --images <dir> [--vision <zhipu_vision.py路径>] [--force]
"""
import argparse
import json
import os
import subprocess
import sys

sys.dont_write_bytecode = True  # 不在插件技能目录写 __pycache__

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, SCRIPT_DIR)
import env_config  # noqa: F401  (导入即重定向缓存，无需模型)

DEFAULT_VISION = os.path.normpath(
    os.path.join(SCRIPT_DIR, "..", "..", "image-processing", "scripts", "zhipu_vision.py"))

PROMPT = (
    "请描述这张图片，输出三段，每段一行，格式固定：\n"
    "[类别] 一句话给出图片类别（如：表格、框架图、流程图、示意图、柱状图、折线图、"
    "网络结构图、截屏、地图、照片等）\n"
    "[内容] 列举图中的文字与元素（表格就还原行列内容；框架图就列出各模块名称；"
    "图表就说明坐标轴/图例/数值趋势）\n"
    "[关联] 描述图中各元素之间的关系（如框架图中模块间的连线颜色、虚实线、箭头方向；"
    "流程图的先后顺序；表格的层级与合并关系）。只做客观描述，不要分析、不要评价、"
    "不要总结意义。\n"
    "严格只输出这三行，不要其他任何文字。"
)


def write_template(img_path, out_txt, img_name):
    template = (
        f"[类别] （待补：表格/框架图/流程图/示意图/图表/照片…）\n"
        f"[内容] （待补：图内文字与元素）\n"
        f"[关联] （待补：元素间连线/箭头/颜色/顺序等关系描述）\n"
    )
    with open(out_txt, "w", encoding="utf-8") as f:
        f.write(template)
    print(f"[describe] 已写模板（待主模型补全）: {out_txt}")


def describe_with_vision(vision_py, img_path, out_txt, img_name):
    if not vision_py or not os.path.isfile(vision_py):
        return False
    try:
        r = subprocess.run(
            [sys.executable, vision_py, "understand", img_path, PROMPT, "--out", out_txt + ".json"],
            capture_output=True, timeout=180,
            creationflags=env_config.hidden_console_creationflags(),
        )
        result = json.loads((r.stdout or b"").decode(errors="replace"))
        if not result.get("ok"):
            return False
        content = result.get("content", "").strip()
        if not content:
            return False
        with open(out_txt, "w", encoding="utf-8") as f:
            f.write(content + "\n")
        print(f"[describe] {img_name} -> {out_txt} (model={result.get('model')})")
        if os.path.exists(out_txt + ".json"):
            os.remove(out_txt + ".json")
        return True
    except Exception:
        return False


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--images", required=True, help="图片目录（MinerU 输出的 images/）")
    parser.add_argument("--vision", default=DEFAULT_VISION, help="zhipu_vision.py 路径")
    parser.add_argument("--force", action="store_true", help="已存在描述也重新生成")
    args = parser.parse_args()

    if not os.path.isdir(args.images):
        print(f"[describe] images 目录不存在: {args.images}")
        return 0

    images = sorted(
        f for f in os.listdir(args.images)
        if f.lower().endswith((".png", ".jpg", ".jpeg"))
        and not f.lower().startswith("formula"))
    if not images:
        print("[describe] 无非公式图片")
        return 0

    vision_available = args.vision and os.path.isfile(args.vision)
    if not vision_available:
        print(f"[describe] 未找到视觉 API 脚本，将生成模板: {args.vision}")

    done, templated, failed = 0, 0, 0
    for img in images:
        img_path = os.path.join(args.images, img)
        out_txt = os.path.join(args.images, img + ".txt")
        if os.path.exists(out_txt) and not args.force:
            continue
        if vision_available and describe_with_vision(args.vision, img_path, out_txt, img):
            done += 1
        else:
            write_template(img_path, out_txt, img)
            templated += 1

    print(f"[describe] 完成：自动描述 {done}，模板 {templated}（如需 API 描述，确保在 "
          f"opencode /models 启用了视觉模型；模板可用主模型视觉补全）")
    return 0


if __name__ == "__main__":
    sys.exit(main())
