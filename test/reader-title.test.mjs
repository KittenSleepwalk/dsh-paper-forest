import assert from "node:assert/strict";
import test from "node:test";

import { extractHeadings, splitLeadingTitle } from "../src/client/markdown.js";

test("leading English H1 is split from the body", () => {
  const source = "# Assemble Your Crew: Automatic Topology\n\nShiyuan Li^1\n\n## Introduction\n\nBody.\n";
  const { title, content } = splitLeadingTitle(source);
  assert.equal(title, "Assemble Your Crew: Automatic Topology");
  assert.equal(content.startsWith("Shiyuan Li^1"), true);
  assert.equal(content.includes("# Assemble Your Crew"), false);
  assert.equal(extractHeadings(content).some((h) => h.text.includes("Assemble Your Crew")), false);
});

test("leading Chinese H1 is returned as title and stripped", () => {
  const source = "# 组建你的团队：基于自回归图生成的拓扑设计\n\n作者\n";
  const { title, content } = splitLeadingTitle(source);
  assert.equal(title, "组建你的团队：基于自回归图生成的拓扑设计");
  assert.equal(content, "作者\n");
});

test("copyright notice before H1 is preserved (R01 shape)", () => {
  const source = "Provided proper attribution is provided, Google hereby grants permission.\n\n# Attention Is All You Need\n\nAshish Vaswani\n";
  const { title, content } = splitLeadingTitle(source);
  assert.equal(title, "Attention Is All You Need");
  assert.equal(content.startsWith("Provided proper attribution"), true);
  assert.equal(content.includes("# Attention Is All You Need"), false);
});

test("H1 on the 4th non-empty line is not treated as the title", () => {
  const source = "line one\nline two\nline three\n# Not A Title\n";
  const { title, content } = splitLeadingTitle(source);
  assert.equal(title, "");
  assert.equal(content, source);
});

test("H1 after a subheading is not treated as the title", () => {
  const source = "## Abstract\n\n# Section One\n";
  const { title, content } = splitLeadingTitle(source);
  assert.equal(title, "");
  assert.equal(content, source);
});

test("later H1 headings are preserved after stripping the leading title", () => {
  const source = "# Document Title\n\nIntro.\n\n# Section A\n\nA body.\n\n# Section B\n";
  const { title, content } = splitLeadingTitle(source);
  assert.equal(title, "Document Title");
  assert.equal(content.includes("# Section A"), true);
  assert.equal(content.includes("# Section B"), true);
  const headings = extractHeadings(content).map((h) => h.text);
  assert.deepEqual(headings, ["Section A", "Section B"]);
});

test("content starting with a code fence is not scanned for a title", () => {
  const source = "```\n# comment in code\n```\n";
  const { title, content } = splitLeadingTitle(source);
  assert.equal(title, "");
  assert.equal(content, source);
});

test("no leading H1 or empty input returns the original content", () => {
  const source = "Just body text.\n\n## Heading\n";
  assert.deepEqual(splitLeadingTitle(source), { title: "", content: source });
  assert.deepEqual(splitLeadingTitle(""), { title: "", content: "" });
});

test("closing hashes on the H1 are trimmed from the title", () => {
  const { title, content } = splitLeadingTitle("# Title With Hash ##\n\nBody\n");
  assert.equal(title, "Title With Hash");
  assert.equal(content, "Body\n");
});
