#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""PDF ground-truth facts for paper2forest audit.

Prints one JSON object on stdout:
  { ok, pages, figures, tables, equations, detected_tables, has_references, error? }
Figures/tables/equations are the caption/equation numbers found in the PDF text layer.
Used by audit.mjs to cross-check the markdown produced by the big-model route.
"""
import json
import re
import sys


def main():
    if len(sys.argv) < 2:
        print(json.dumps({"ok": False, "error": "missing pdf path"}, ensure_ascii=False))
        return
    pdf = sys.argv[1]
    try:
        import pymupdf  # type: ignore
    except Exception:
        try:
            import fitz as pymupdf  # type: ignore
        except Exception as exc:
            print(json.dumps({"ok": False, "error": "pymupdf not available: %s" % exc}, ensure_ascii=False))
            return
    try:
        doc = pymupdf.open(pdf)
        text = "\n".join(page.get_text() for page in doc)
        figs = sorted({int(x) for x in re.findall(r"Figure\s+(\d+)[.:：．]", text)})
        tabs = sorted({int(x) for x in re.findall(r"Table\s+(\d+)[.:：．]", text)})
        eqs = sorted({int(x) for x in re.findall(r"\((\d{1,2})\)\s*$", text, re.M)})
        detected_tables = 0
        for page in doc:
            try:
                detected_tables += len(page.find_tables().tables)
            except Exception:
                pass
        out = {
            "ok": True,
            "pages": doc.page_count,
            "figures": figs,
            "tables": tabs,
            "equations": eqs,
            "detected_tables": detected_tables,
            "has_references": bool(re.search(r"\bReferences\b", text)),
        }
        print(json.dumps(out, ensure_ascii=False))
    except Exception as exc:
        print(json.dumps({"ok": False, "error": "pdf read failed: %s" % exc}, ensure_ascii=False))


if __name__ == "__main__":
    main()
