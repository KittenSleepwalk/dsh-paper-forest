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
import unicodedata


FIG_CAPTION = re.compile(r"^\s*(?:Figure|Fig\.?)\s*(\d+)(?![0-9A-Za-z])", re.I)
TAB_CAPTION = re.compile(r"^\s*Table\s*(\d+)(?![0-9A-Za-z])", re.I)
YEAR_VOLUME_ISSUE = re.compile(r"(?:19|20)\d{2}\s*[,;]\s*\d+\s*\(\d{1,2}\)")
MATH_HINT = re.compile(
    r"[=<>≤≥≈≠→←↔+−*/×·÷∑∏∫∂∇√∞^_]"
    r"|\\[A-Za-z]+"
    r"|\b(?:sin|cos|tan|log|ln|exp|max|min|lim|det)\b"
)
EQUATION_LABEL = re.compile(r"^(?:Eq\.?|Equation)$", re.I)
MATH_DELIMITERS = "⟨⟩〈〉‖⟪⟫"
HYPHEN_OPERATOR = re.compile(r"(?<![0-9A-Za-z])-|-(?![0-9A-Za-z])")
SENTENCE_END = re.compile(r"[.?!。！？:：;；][\"'”’）)\]]*\s*$")
CAPTION_SEPARATOR = re.compile(
    r"^\s*(?:(?:Figure|Fig\.?)|Table)\s*\d+\s*[:：.．]\s*\S",
    re.I,
)


def has_math_evidence(text):
    """Return True when text contains a real math signal, not prose punctuation."""
    if MATH_HINT.search(text) or HYPHEN_OPERATOR.search(text):
        return True
    return any(ch in MATH_DELIMITERS or unicodedata.category(ch) == "Sm" for ch in text)


def caption_options(doc):
    """Return caption-like lines from PDF text blocks.

    Text lines are grouped into blocks by PyMuPDF. Captions usually start a
    block, while references such as "see Fig. 3" sit inside body text.
    The first non-empty line is always a candidate. A later line is a
    candidate only when it looks like a caption ("Figure 3: Title") and the
    previous line ends a sentence, which keeps wrapped body references out.
    """
    for page in doc:
        try:
            blocks = page.get_text("blocks")
        except Exception:
            blocks = []
        for block in blocks:
            if len(block) > 6 and block[6] != 0:
                continue
            text = block[4] if len(block) > 4 else ""
            lines = [line.strip() for line in str(text).splitlines() if line.strip()]
            for index, line in enumerate(lines):
                if index == 0:
                    yield line
                    continue
                if CAPTION_SEPARATOR.match(line) and SENTENCE_END.search(lines[index - 1]):
                    yield line


def equation_number(line):
    """Return the equation number on a line, ignoring issue/citation numbers."""
    m = re.search(r"\((\d{1,2})\)\s*$", line)
    if not m:
        return None
    if YEAR_VOLUME_ISSUE.search(line):
        return None
    prefix = line[:m.start()].strip()
    if prefix and not has_math_evidence(prefix) and not EQUATION_LABEL.match(prefix):
        return None
    return int(m.group(1))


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
        figs = set()
        tabs = set()
        for line in caption_options(doc):
            fig = FIG_CAPTION.match(line)
            if fig:
                figs.add(int(fig.group(1)))
                continue
            tab = TAB_CAPTION.match(line)
            if tab:
                tabs.add(int(tab.group(1)))
        eqs = {
            n for n in (equation_number(line) for line in text.splitlines()) if n is not None
        }
        detected_tables = 0
        for page in doc:
            try:
                detected_tables += len(page.find_tables().tables)
            except Exception:
                pass
        out = {
            "ok": True,
            "pages": doc.page_count,
            "figures": sorted(figs),
            "tables": sorted(tabs),
            "equations": sorted(eqs),
            "detected_tables": detected_tables,
            "has_references": bool(re.search(r"\bReferences\b", text)),
        }
        print(json.dumps(out, ensure_ascii=False))
    except Exception as exc:
        print(json.dumps({"ok": False, "error": "pdf read failed: %s" % exc}, ensure_ascii=False))


if __name__ == "__main__":
    main()
