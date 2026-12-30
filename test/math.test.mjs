import assert from "node:assert/strict";
import test from "node:test";

import { renderTex } from "../src/client/tex.js";
import { renderMarkdown } from "../src/client/markdown.js";

test("display math renders a formula block instead of raw TeX", () => {
  const source = [
    "前文。",
    "",
    "$$",
    String.raw`\frac{\partial c}{\partial t}+\mathbf{u}\cdot\nabla c=\kappa\nabla^{2}c+S,`,
    "$$",
    "",
    "后文。",
  ].join("\n");
  const html = renderMarkdown(source);
  assert.match(html, /pf-math-block/);
  assert.match(html, /tex-frac/);
  assert.doesNotMatch(html, /\$\$/);
  assert.doesNotMatch(html, /\\frac/);
  assert.doesNotMatch(html, /\\mathbf/);
});

test("inline math renders without leaking dollar delimiters", () => {
  const html = renderMarkdown("误差 $\\epsilon_t$ 随 $t$ 衰减，学习率 $\\eta$。");
  assert.match(html, /pf-math-inline/);
  assert.equal((html.match(/\$/g) ?? []).length, 0);
  assert.doesNotMatch(html, /\\epsilon/);
});

test("array environment becomes a table with one cell per column", () => {
  const html = renderTex(String.raw`\begin{array}{r} a & b \\ c & d \end{array}`, { display: true });
  assert.equal((html.match(/<tr>/g) ?? []).length, 2);
  assert.equal((html.match(/<td/g) ?? []).length, 4);
});

test("cases environment wraps rows in a left brace", () => {
  const html = renderTex(String.raw`\begin{cases} 1, & x>0 \\ 0, & x\le 0 \end{cases}`, { display: true });
  assert.match(html, /tex-lbrace/);
  assert.equal((html.match(/<tr>/g) ?? []).length, 2);
});

test("scripts attach to the previous atom even with spaces before the marker", () => {
  const html = renderTex(String.raw`o _ { s }`, {});
  assert.match(html, /tex-scripts/);
  assert.match(html, /tex-sub/);
  assert.ok(!/tex-base"><span class="tex-space/.test(html));
});

test("unknown commands never inject raw markup", () => {
  const html = renderTex(String.raw`\notacommand{<script>alert(1)</script>}`, {});
  assert.doesNotMatch(html, /<script/i);
  assert.match(html, /&lt;/);
  assert.match(html, /&gt;/);
});

test("mathbb letters map to double-struck glyphs", () => {
  const html = renderTex(String.raw`\mathbb{E}\mathbb{R}`, {});
  assert.match(html, /𝔼/);
  assert.match(html, /ℝ/);
});

test("malformed environments never trap the parser in an infinite loop", { timeout: 2000 }, () => {
  assert.match(renderTex(String.raw`\begin{matrix} } \end{matrix}`, { display: true }), /tex-array|tex-fallback/);
  assert.match(renderTex(String.raw`\sqrt[}]{x}`, {}), /tex-sqrt|tex-fallback/);
  const cellScript = renderTex(String.raw`\begin{matrix} _x & y \\ a & b \end{matrix}`, { display: true });
  assert.match(cellScript, /tex-array/);
  assert.equal((cellScript.match(/<tr>/g) ?? []).length, 2);
});

test("excessively deep TeX falls back to escaped source", { timeout: 2000 }, () => {
  const deep = `${"{".repeat(120)}x${"}".repeat(120)}`;
  const html = renderTex(deep, {});
  assert.match(html, /tex-fallback/);
  assert.ok(!html.includes("<script"));
});

test("malformed markdown math degrades without breaking the page", { timeout: 2000 }, () => {
  const markdown = "前文\n\n$$\n\\begin{matrix} }\n$$\n\n后文";
  const html = renderMarkdown(markdown);
  assert.match(html, /pf-math-block/);
  assert.match(html, /后文/);
});
