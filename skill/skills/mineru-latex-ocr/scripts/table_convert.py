#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""HTML 表格 -> Markdown 表格后处理（skill 侧）。

把 MinerU 输出的所有 HTML <table> 转换为 markdown |xxx| 格式，保证可读。
合并单元格（rowspan/colspan）无法用 markdown 原样表达，做如下处理：
  - colspan=n   -> 单元格文本后追加 " (跨n列)"，本行后续按实际列数补空
  - rowspan=n   -> 单元格文本后追加 " (跨n行)"，后续行该列留空
这样信息不丢、可读性优先。原文件自动备份 .bak。

用法：
  python table_convert.py --md <file.md>
"""
import argparse
import re
import sys

try:
    from bs4 import BeautifulSoup
except ImportError:
    print("[table] 缺少 beautifulsoup4，跳过转换", file=sys.stderr)
    sys.exit(1)

TABLE_RE = re.compile(
    r'<table\b[^>]*>.*?</table>', re.IGNORECASE | re.DOTALL)


def cell_text(td) -> str:
    text = td.get_text(" ", strip=True)
    text = re.sub(r"[ \t]+", " ", text)
    text = text.replace("|", "\\|")
    if td.get("colspan"):
        text += f" (跨{td['colspan']}列)"
    if td.get("rowspan"):
        text += f" (跨{td['rowspan']}行)"
    return text


def is_header_row(tr) -> bool:
    return any(c.name == "th" for c in tr.find_all(["td", "th"], recursive=False))


def table_to_markdown(table_tag) -> str:
    rows = table_tag.find_all("tr")
    if not rows:
        return ""
    markdown_rows = []
    header_written = False
    # 记录跨行单元格: 每一列在后续第几行仍需留空
    rowspan_remaining = {}  # col_index -> remaining rows
    max_cols = 0

    for row_idx, tr in enumerate(rows):
        cells = tr.find_all(["td", "th"], recursive=False)
        if not cells:
            continue
        line_cells = []
        col = 0
        for td in cells:
            # 先补齐上层 rowspan 遗留的空列
            while rowspan_remaining.get(col, 0) > 0:
                line_cells.append("")
                rowspan_remaining[col] -= 1
                col += 1
            text = cell_text(td)
            line_cells.append(text)
            n = int(td.get("colspan") or 1)
            for k in range(1, n):
                line_cells.append("")  # colspan 多占的列补空
            if td.get("rowspan"):
                r = int(td["rowspan"])
                for k in range(n):
                    rowspan_remaining[col + k] = max(
                        rowspan_remaining.get(col + k, 0), r - 1)
            col += n
        # 行尾补全当前最大列数
        if col > max_cols:
            max_cols = col
        while len(line_cells) < max_cols:
            line_cells.append("")
        line = "| " + " | ".join(line_cells) + " |"
        markdown_rows.append(line)
        if is_header_row(tr) and not header_written:
            header_written = True
            markdown_rows.append(
                "| " + " | ".join("---" for _ in range(len(line_cells))) + " |")

    if not header_written and len(markdown_rows) > 0:
        n = len(markdown_rows[0].split("|")) - 2
        markdown_rows.insert(1,
            "| " + " | ".join("---" for _ in range(n)) + " |")
    return "\n".join(markdown_rows)


def convert_md_table(md_text: str) -> tuple[str, int]:
    converted = 0

    def repl(m):
        nonlocal converted
        try:
            soup = BeautifulSoup(m.group(0), "lxml")
            table_tag = soup.find("table")
            if table_tag is None:
                return m.group(0)
            md = table_to_markdown(table_tag)
            if not md:
                return m.group(0)
            converted += 1
            return "\n\n" + md + "\n\n"
        except Exception:
            return m.group(0)

    new_text = TABLE_RE.sub(repl, md_text)
    return new_text, converted


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--md", required=True, help="markdown 文件路径")
    args = parser.parse_args()

    with open(args.md, encoding="utf-8") as f:
        content = f.read()

    new_content, converted = convert_md_table(content)
    if new_content != content:
        with open(args.md + ".bak", "w", encoding="utf-8") as f:
            f.write(content)
        with open(args.md, "w", encoding="utf-8") as f:
            f.write(new_content)
    print(f"[table] 转换 {converted} 个表格为 markdown 格式: {args.md}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
