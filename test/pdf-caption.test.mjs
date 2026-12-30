import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, "..");
const AUDIT = join(ROOT, "skill", "scripts", "audit.mjs");
const PDF_FACTS = join(ROOT, "skill", "scripts", "pdf_facts.py");

function runAudit(args, env = {}) {
  const r = spawnSync(process.execPath, [AUDIT, ...args], {
    encoding: "utf8",
    env: { ...process.env, ...env },
    timeout: 120000,
  });
  let json = null;
  try {
    json = JSON.parse(r.stdout);
  } catch {
    json = null;
  }
  return { ...r, json };
}

function check(report, id) {
  return report?.checks?.find((c) => c.id === id);
}

function findPdfPython() {
  const candidates = process.platform === "win32" ? ["python", "python3", "py"] : ["python3", "python"];
  for (const cmd of candidates) {
    const r = spawnSync(cmd, ["-c", "import pymupdf"], { encoding: "utf8", timeout: 20000 });
    if (r.status === 0) return cmd;
  }
  return null;
}

test("Markdown 题注识别支持句点、冒号与全角标点", () => {
  const dir = mkdtempSync(join(tmpdir(), "paper-forest-caption-"));
  try {
    mkdirSync(join(dir, "images"), { recursive: true });
    for (const name of ["fig1.png", "fig2.png", "fig3.png"]) writeFileSync(join(dir, "images", name), "x");

    const en = join(dir, "en.md");
    writeFileSync(
      en,
      [
        "# Example",
        "",
        "![fig1](images/fig1.png)",
        "Figure 1. Period caption",
        "",
        "![fig2](images/fig2.png)",
        "Figure 2: Colon caption",
        "",
        "![fig3](images/fig3.png)",
        "Figure 3． Full-width period caption",
        "",
        "Table 1. Period table",
        "",
        "| A | B |",
        "| --- | --- |",
        "| 1 | 2 |",
        "",
        "Table 2: Colon table",
        "",
        "| A | B |",
        "| --- | --- |",
        "| 1 | 2 |",
        "",
        "Table 3． Full-width table",
        "",
        "| A | B |",
        "| --- | --- |",
        "| 1 | 2 |",
        "",
      ].join("\n"),
    );

    const zh = join(dir, "en_zh.md");
    writeFileSync(
      zh,
      [
        "# 示例",
        "",
        "![fig1](images/fig1.png)",
        "图 1：示例图",
        "",
        "表 1：示例表",
        "",
        "| 甲 | 乙 |",
        "| --- | --- |",
        "| 1 | 2 |",
        "",
      ].join("\n"),
    );

    const r = runAudit(["--en", en, "--zh", zh, "--no-pdf", "--json"]);
    assert.ok(r.json, r.stderr + r.stdout);
    assert.equal(check(r.json, "images_have_captions")?.ok, true, JSON.stringify(check(r.json, "images_have_captions")));
    assert.equal(check(r.json, "tables_have_captions")?.ok, true, JSON.stringify(check(r.json, "tables_have_captions")));
    assert.equal(check(r.json, "tables_zh_captions")?.ok, true, JSON.stringify(check(r.json, "tables_zh_captions")));
    assert.equal(r.json.metrics.figures, 3);
    assert.equal(r.json.metrics.tables, 3);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("Markdown 题注识别支持 Fig. 缩写、无标点和强调写法", () => {
  const dir = mkdtempSync(join(tmpdir(), "paper-forest-caption-variants-"));
  try {
    mkdirSync(join(dir, "images"), { recursive: true });
    for (const name of ["fig1.png", "fig2.png"]) writeFileSync(join(dir, "images", name), "x");

    const en = join(dir, "en.md");
    writeFileSync(
      en,
      [
        "# Example",
        "",
        "![fig1](images/fig1.png)",
        "**Fig. 1** Overview without punctuation",
        "",
        "![fig2](images/fig2.png)",
        "Fig 2: Second figure",
        "",
        "Table 1 Inventory without punctuation",
        "",
        "| A | B |",
        "| --- | --- |",
        "| 1 | 2 |",
        "",
      ].join("\n"),
    );

    const r = runAudit(["--en", en, "--no-pdf", "--allow-missing-zh", "--json"]);
    assert.ok(r.json, r.stderr + r.stdout);
    assert.equal(check(r.json, "images_have_captions")?.ok, true, JSON.stringify(check(r.json, "images_have_captions")));
    assert.equal(check(r.json, "tables_have_captions")?.ok, true, JSON.stringify(check(r.json, "tables_have_captions")));
    assert.equal(check(r.json, "math_display_line_balanced")?.ok, true);
    assert.equal(check(r.json, "math_tags_contiguous")?.ok, true);
    assert.equal(r.json.metrics.figures, 2);
    assert.equal(r.json.metrics.tables, 1);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("Markdown 图题不把 Table 标签误当图题", () => {
  const dir = mkdtempSync(join(tmpdir(), "paper-forest-caption-kinds-"));
  try {
    mkdirSync(join(dir, "images"), { recursive: true });
    writeFileSync(join(dir, "images", "fig1.png"), "x");
    const en = join(dir, "en.md");
    writeFileSync(en, ["# Example", "", "![fig1](images/fig1.png)", "Table 1 Not a figure caption", ""].join("\n"));
    const r = runAudit(["--en", en, "--no-pdf", "--allow-missing-zh", "--json"]);
    assert.ok(r.json, r.stderr + r.stdout);
    assert.equal(check(r.json, "images_have_captions")?.ok, false);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

const PDF_PY = findPdfPython();
const skipPdf = PDF_PY ? false : "系统没有可用的 python+pymupdf，跳过 PDF 题注测试";

test("PDF 题注提取与 audit PDF 对账支持冒号题注", { skip: skipPdf }, () => {
  const dir = mkdtempSync(join(tmpdir(), "paper-forest-pdf-caption-"));
  try {
    const pdf = join(dir, "paper.pdf");
    const makePdf = join(dir, "make_pdf.py");
    writeFileSync(
      makePdf,
      [
        "import sys",
        "import pymupdf",
        "doc = pymupdf.open()",
        "page = doc.new_page()",
        'page.insert_text((72, 72), "Figure 1: Example figure", fontsize=12)',
        'page.insert_text((72, 100), "Table 1: Example table", fontsize=12)',
        'page.insert_text((72, 128), "Equation (1)", fontsize=12)',
        'page.insert_text((72, 156), "References", fontsize=12)',
        "doc.save(sys.argv[1])",
        "",
      ].join("\n"),
    );
    const generated = spawnSync(PDF_PY, [makePdf, pdf], { encoding: "utf8", timeout: 60000 });
    assert.equal(generated.status, 0, generated.stderr + generated.stdout);

    const factsRun = spawnSync(PDF_PY, [PDF_FACTS, pdf], { encoding: "utf8", timeout: 60000 });
    assert.equal(factsRun.status, 0, factsRun.stderr + factsRun.stdout);
    const facts = JSON.parse(String(factsRun.stdout).trim().split(/\r?\n/).pop());
    assert.equal(facts.ok, true, factsRun.stdout);
    assert.equal(facts.pages, 1);
    assert.deepEqual(facts.figures, [1]);
    assert.deepEqual(facts.tables, [1]);
    assert.deepEqual(facts.equations, [1]);

    mkdirSync(join(dir, "images"), { recursive: true });
    writeFileSync(join(dir, "images", "fig1.png"), "x");
    const md = join(dir, "paper.md");
    writeFileSync(
      md,
      [
        "# Example",
        "",
        "![Figure 1](images/fig1.png)",
        "Figure 1: Example figure.",
        "",
        "Table 1: Example table.",
        "",
        "| A | B |",
        "| --- | --- |",
        "| 1 | 2 |",
        "",
        "$$x \\tag{1}$$",
        "",
        "## References",
        "",
        "- Example reference",
        "",
      ].join("\n"),
    );

    const r = runAudit(
      ["--en", md, "--pdf", pdf, "--pages-read", "1", "--allow-missing-zh", "--json"],
      { PDF_PYTHON: PDF_PY },
    );
    assert.ok(r.json, r.stderr + r.stdout);
    assert.equal(check(r.json, "pdf_readable")?.ok, true, JSON.stringify(check(r.json, "pdf_readable")));
    assert.equal(check(r.json, "figures_match_pdf")?.ok, true, JSON.stringify(check(r.json, "figures_match_pdf")));
    assert.equal(check(r.json, "tables_match_pdf")?.ok, true, JSON.stringify(check(r.json, "tables_match_pdf")));
    assert.equal(check(r.json, "equations_match_pdf")?.ok, true, JSON.stringify(check(r.json, "equations_match_pdf")));
    assert.equal(check(r.json, "images_have_captions")?.ok, true, JSON.stringify(check(r.json, "images_have_captions")));
    assert.equal(check(r.json, "tables_have_captions")?.ok, true, JSON.stringify(check(r.json, "tables_have_captions")));
    assert.deepEqual(r.json.summary.failIds, []);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("PDF 题注支持 Fig. 缩写与无标点写法，并忽略正文引用", { skip: skipPdf }, () => {
  const dir = mkdtempSync(join(tmpdir(), "paper-forest-pdf-caption-variants-"));
  try {
    const pdf = join(dir, "paper.pdf");
    const makePdf = join(dir, "make_pdf.py");
    writeFileSync(
      makePdf,
      [
        "import sys",
        "import pymupdf",
        "doc = pymupdf.open()",
        "page = doc.new_page()",
        'lines = ["Figure 1: Example figure", "Fig. 2 Overview without punctuation", "Fig 3. Abbreviation without dot", "Figure 4 Unpunctuated", "Table 1: Example table", "Table 2 Inventory without punctuation", "See Fig. 9 in body text"]',
        "for i, line in enumerate(lines):",
        '    page.insert_text((72, 72 + i * 24), line, fontsize=12)',
        "doc.save(sys.argv[1])",
        "",
      ].join("\n"),
    );
    const generated = spawnSync(PDF_PY, [makePdf, pdf], { encoding: "utf8", timeout: 60000 });
    assert.equal(generated.status, 0, generated.stderr + generated.stdout);

    const factsRun = spawnSync(PDF_PY, [PDF_FACTS, pdf], { encoding: "utf8", timeout: 60000 });
    assert.equal(factsRun.status, 0, factsRun.stderr + factsRun.stdout);
    const facts = JSON.parse(String(factsRun.stdout).trim().split(/\r?\n/).pop());
    assert.deepEqual(facts.figures, [1, 2, 3, 4]);
    assert.deepEqual(facts.tables, [1, 2]);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("PDF 公式编号不把年份卷期误判为公式", { skip: skipPdf }, () => {
  const dir = mkdtempSync(join(tmpdir(), "paper-forest-pdf-equation-"));
  try {
    const pdf = join(dir, "paper.pdf");
    const makePdf = join(dir, "make_pdf.py");
    writeFileSync(
      makePdf,
      [
        "import sys",
        "import pymupdf",
        "doc = pymupdf.open()",
        "page = doc.new_page()",
        'lines = ["Journal, 2025, 8(1)", "2025, 8(1)", "y = x + 1 (1)", "(2)", "This is prose (3)."]',
        "for i, line in enumerate(lines):",
        '    page.insert_text((72, 72 + i * 24), line, fontsize=12)',
        "doc.save(sys.argv[1])",
        "",
      ].join("\n"),
    );
    const generated = spawnSync(PDF_PY, [makePdf, pdf], { encoding: "utf8", timeout: 60000 });
    assert.equal(generated.status, 0, generated.stderr + generated.stdout);

    const factsRun = spawnSync(PDF_PY, [PDF_FACTS, pdf], { encoding: "utf8", timeout: 60000 });
    assert.equal(factsRun.status, 0, factsRun.stderr + factsRun.stdout);
    const facts = JSON.parse(String(factsRun.stdout).trim().split(/\r?\n/).pop());
    assert.deepEqual(facts.equations, [1, 2]);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("没有编号公式的 PDF 不强制 Markdown 提供 $$ 与 tag", { skip: skipPdf }, () => {
  const dir = mkdtempSync(join(tmpdir(), "paper-forest-pdf-no-eq-"));
  try {
    const pdf = join(dir, "paper.pdf");
    const makePdf = join(dir, "make_pdf.py");
    writeFileSync(
      makePdf,
      [
        "import sys",
        "import pymupdf",
        "doc = pymupdf.open()",
        "page = doc.new_page()",
        'lines = ["Figure 1: Example figure", "Table 1: Example table", "References"]',
        "for i, line in enumerate(lines):",
        '    page.insert_text((72, 72 + i * 24), line, fontsize=12)',
        "doc.save(sys.argv[1])",
        "",
      ].join("\n"),
    );
    const generated = spawnSync(PDF_PY, [makePdf, pdf], { encoding: "utf8", timeout: 60000 });
    assert.equal(generated.status, 0, generated.stderr + generated.stdout);

    mkdirSync(join(dir, "images"), { recursive: true });
    writeFileSync(join(dir, "images", "fig1.png"), "x");
    const md = join(dir, "paper.md");
    writeFileSync(
      md,
      [
        "# Example",
        "",
        "![Figure 1](images/fig1.png)",
        "Figure 1: Example figure.",
        "",
        "Table 1: Example table.",
        "",
        "| A | B |",
        "| --- | --- |",
        "| 1 | 2 |",
        "",
        "## References",
        "",
        "- Example reference",
        "",
      ].join("\n"),
    );

    const r = runAudit(
      ["--en", md, "--pdf", pdf, "--pages-read", "1", "--allow-missing-zh", "--json"],
      { PDF_PYTHON: PDF_PY },
    );
    assert.ok(r.json, r.stderr + r.stdout);
    assert.equal(check(r.json, "math_display_line_balanced")?.ok, true, JSON.stringify(check(r.json, "math_display_line_balanced")));
    assert.equal(check(r.json, "math_tags_contiguous")?.ok, true, JSON.stringify(check(r.json, "math_tags_contiguous")));
    assert.deepEqual(r.json.summary.failIds, []);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("PDF 确有编号公式而 Markdown 漏掉时仍然失败", { skip: skipPdf }, () => {
  const dir = mkdtempSync(join(tmpdir(), "paper-forest-pdf-missing-eq-"));
  try {
    const pdf = join(dir, "paper.pdf");
    const makePdf = join(dir, "make_pdf.py");
    writeFileSync(
      makePdf,
      [
        "import sys",
        "import pymupdf",
        "doc = pymupdf.open()",
        "page = doc.new_page()",
        'page.insert_text((72, 72), "y = x + 1 (1)", fontsize=12)',
        "doc.save(sys.argv[1])",
        "",
      ].join("\n"),
    );
    const generated = spawnSync(PDF_PY, [makePdf, pdf], { encoding: "utf8", timeout: 60000 });
    assert.equal(generated.status, 0, generated.stderr + generated.stdout);

    const md = join(dir, "paper.md");
    writeFileSync(md, ["# Example", "", "No formulas here.", "", "## References", "", "- Example reference", ""].join("\n"));
    const r = runAudit(
      ["--en", md, "--pdf", pdf, "--pages-read", "1", "--allow-missing-zh", "--json"],
      { PDF_PYTHON: PDF_PY },
    );
    assert.ok(r.json, r.stderr + r.stdout);
    assert.equal(check(r.json, "math_tags_contiguous")?.ok, false, JSON.stringify(check(r.json, "math_tags_contiguous")));
    assert.equal(check(r.json, "equations_match_pdf")?.ok, false, JSON.stringify(check(r.json, "equations_match_pdf")));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("PDF 公式证据覆盖 Unicode 符号且不把词内连字符当数学", { skip: skipPdf }, () => {
  const dir = mkdtempSync(join(tmpdir(), "paper-forest-pdf-math-evidence-"));
  try {
    const script = join(dir, "check.py");
    writeFileSync(
      script,
      [
        "import json, sys",
        `sys.path.insert(0, ${JSON.stringify(join(ROOT, "skill", "scripts"))})`,
        "import pdf_facts as pf",
        "cases = {",
        '    "subset": ", s.t. G ⊂A (5)",',
        '    "angle": "(Rk,j)⟩, (1)",',
        '    "hyphenated_prose": "represents a fully connected, non-hierarchical structure. (3)",',
        '    "subtraction": "x - y (1)",',
        "}",
        "print(json.dumps({k: pf.equation_number(v) for k, v in cases.items()}, ensure_ascii=False))",
        "",
      ].join("\n"),
    );
    const r = spawnSync(PDF_PY, [script], { encoding: "utf8", timeout: 60000 });
    assert.equal(r.status, 0, r.stderr + r.stdout);
    const got = JSON.parse(String(r.stdout).trim().split(/\r?\n/).pop());
    assert.equal(got.subset, 5);
    assert.equal(got.angle, 1);
    assert.equal(got.hyphenated_prose, null);
    assert.equal(got.subtraction, 1);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("PDF 文本块后置题注可识别，折行正文引用不计入", { skip: skipPdf }, () => {
  const dir = mkdtempSync(join(tmpdir(), "paper-forest-pdf-late-caption-"));
  try {
    const script = join(dir, "check.py");
    writeFileSync(
      script,
      [
        "import json, sys",
        `sys.path.insert(0, ${JSON.stringify(join(ROOT, "skill", "scripts"))})`,
        "import pdf_facts as pf",
        "class Page:",
        "    def get_text(self, mode):",
        "        return [",
        '            (0, 0, 0, 0, "Body ends here.\\nFigure 3: Dual-role agent architecture.", 0, 0),',
        '            (0, 0, 0, 0, "wrapped body that does not end\\nFig. 6, Cognitive Evolving Planning demonstrates", 0, 0),',
        '            (0, 0, 0, 0, "This is shown in\\nFig. 18.", 0, 0),',
        '            (0, 0, 0, 0, "Figure 1 Unpunctuated at block start", 0, 0),',
        "        ]",
        "print(json.dumps(list(pf.caption_options([Page()])), ensure_ascii=False))",
        "",
      ].join("\n"),
    );
    const r = spawnSync(PDF_PY, [script], { encoding: "utf8", timeout: 60000 });
    assert.equal(r.status, 0, r.stderr + r.stdout);
    const lines = JSON.parse(String(r.stdout).trim().split(/\r?\n/).pop());
    assert.deepEqual(lines, [
      "Body ends here.",
      "Figure 3: Dual-role agent architecture.",
      "wrapped body that does not end",
      "This is shown in",
      "Figure 1 Unpunctuated at block start",
    ]);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
