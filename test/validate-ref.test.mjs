import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { test } from "node:test";

const here = dirname(fileURLToPath(import.meta.url));
const SCRIPT = join(here, "..", "skill", "scripts", "validate.mjs");

function write(root, rel, content = "") {
  const file = join(root, rel);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, content, "utf8");
}

function json(root, rel, value) {
  write(root, rel, `${JSON.stringify(value, null, 2)}\n`);
}

function makeSurvey(root, trees, options = {}) {
  mkdirSync(join(root, "references/researches"), { recursive: true });
  json(root, "references/surveys/S01-SUR/S01-SUR.forest.json", {
    formatVersion: 1,
    id: "S01-SUR",
    title: "测试综述",
    tag: "综述论文",
    summary: "综述摘要",
    details: { authors: ["B"], year: 2025, venue: "TestConf", lang: "zh", source: "arXiv:2501.00001", type: "survey" },
    trees,
  });
  json(root, "references/surveys/S01-SUR/trees/master/master.pmeta", {
    formatVersion: 1,
    id: "master",
    name: "测试综述",
    tag: "综述论文",
    summary: "根",
    meta: { status: "verified" },
    address: "references/surveys/S01-SUR/trees/master/skeleton/_root.md",
    children: [
      {
        id: "main-background",
        name: "背景",
        tag: "背景",
        summary: "背景",
        address: "references/surveys/S01-SUR/trees/master/skeleton/main-background.md",
        children: [
          {
            id: "ref-flightllm",
            name: "FlightLLM",
            tag: "文献",
            summary: "内联文献节点",
            address: "references/surveys/S01-SUR/trees/master/skeleton/main-background.md",
            children: [],
          },
        ],
      },
    ],
  });
  write(root, "references/surveys/S01-SUR/trees/master/skeleton/_root.md", "# 测试综述\n\n根。\n");
  write(
    root,
    "references/surveys/S01-SUR/trees/master/skeleton/main-background.md",
    "# 背景\n\n## 通俗解释\n\n内联文献节点允许存在。\n\n## 学术表述\n\n背景。\n\n## 原文摘录\n\n原文 (Sec 1, Para 1)\n",
  );
  json(root, "references/surveys/S01-SUR/agents.json", {
    root: { role: "survey", state: "writing" },
    children: [
      { name: "ref-a", role: "reference", state: "down", subagent: "research-reader", depth: 1, confidence: 90, source: "arXiv:2501.00001" },
      { name: "ref-b", role: "reference", state: "down", subagent: "research-reader", depth: 1, confidence: 90, source: "arXiv:2501.00002" },
    ],
  });
  if (options.research !== false) {
    // 至少一篇被引论文已落实为研究论文森林（按 arXiv source 匹配 ref-a）
    json(root, "references/researches/R99-MATCH/R99-MATCH.forest.json", {
      formatVersion: 1,
      id: "R99-MATCH",
      title: "Matched Cited Paper",
      tag: "研究论文",
      summary: "被引研究论文",
      details: { authors: ["A"], year: 2025, venue: "TestConf", lang: "zh", source: "arXiv:2501.00001", type: "research" },
      trees: ["master"],
    });
    json(root, "references/researches/R99-MATCH/trees/master/master.pmeta", {
      formatVersion: 1,
      id: "master",
      name: "Matched Cited Paper",
      tag: "研究论文",
      summary: "根",
      meta: { status: "verified" },
      address: "references/researches/R99-MATCH/trees/master/skeleton/_root.md",
      children: [],
    });
    write(root, "references/researches/R99-MATCH/trees/master/skeleton/_root.md", "# Matched Cited Paper\n\n根。\n");
  }
}

function runValidate(root) {
  const result = spawnSync(process.execPath, [SCRIPT, "--root", root], { encoding: "utf8" });
  return `${result.stdout || ""}\n${result.stderr || ""}`;
}

test("validator rejects aggregate ref-* / refs reference trees and leftover ref dirs", () => {
  const root = mkdtempSync(join(tmpdir(), "paper-forest-ref-"));
  try {
    makeSurvey(root, {
      master: { id: "master", title: "测试综述", address: "trees/master/master.pmeta" },
      slave: [],
      reference: [
        { id: "ref-bahdanau2014", title: "被引论文", address: "trees/ref-bahdanau2014/ref-bahdanau2014.pmeta" },
      ],
    });
    json(root, "references/surveys/S01-SUR/trees/ref-bahdanau2014/ref-bahdanau2014.pmeta", {
      id: "ref-bahdanau2014",
      name: "被引论文",
      tag: "文献",
      address: "x",
      children: [],
    });
    json(root, "references/surveys/S01-SUR/trees/refs/refs.pmeta", { id: "refs", name: "引用文献", tag: "文献", address: "x", children: [] });
    // 数组格式里出现 ref-* 引用树同样拒绝
    json(root, "references/surveys/S02-ARR/S02-ARR.forest.json", {
      formatVersion: 1,
      id: "S02-ARR",
      title: "数组格式综述",
      tag: "综述论文",
      summary: "数组格式",
      details: { authors: ["C"], year: 2025, venue: "TestConf", lang: "zh", source: "arXiv:2501.00003", type: "survey" },
      trees: ["master", "ref-bahdanau2014"],
    });
    const out = runValidate(root);
    assert.match(out, /引用树已废弃：trees\.reference 必须为空数组或省略/);
    assert.match(out, /引用树已废弃：trees 中不允许出现引用树 id "ref-bahdanau2014"/);
    assert.match(out, /发现旧引用树目录 trees\/ref-bahdanau2014/);
    assert.match(out, /发现旧引用树目录 trees\/refs/);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("validator allows surveys without reference trees and inline 文献 nodes", () => {
  const root = mkdtempSync(join(tmpdir(), "paper-forest-ok-"));
  try {
    makeSurvey(root, {
      master: { id: "master", title: "测试综述", address: "trees/master/master.pmeta" },
      slave: [],
      reference: [],
    });
    const out = runValidate(root);
    assert.doesNotMatch(out, /引用树已废弃/);
    assert.doesNotMatch(out, /旧引用树目录/);
    assert.match(out, /综述被引论文已落实：1\/2 篇匹配到研究论文森林（R99-MATCH）/);
    assert.doesNotMatch(out, /\[FAIL\]/);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("validator FAILs survey without agents.json (cited papers not registered)", () => {
  const root = mkdtempSync(join(tmpdir(), "paper-forest-noagents-"));
  try {
    makeSurvey(root, {
      master: { id: "master", title: "测试综述", address: "trees/master/master.pmeta" },
      slave: [],
      reference: [],
    });
    rmSync(join(root, "references/surveys/S01-SUR/agents.json"), { force: true });
    const out = runValidate(root);
    assert.match(out, /综述未登记被引论文（agents\.json 缺失）/);
    assert.match(out, /至少落实 1 篇被引论文研究树/);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("validator FAILs survey when no registered reference matches any research forest", () => {
  const root = mkdtempSync(join(tmpdir(), "paper-forest-nocited-"));
  try {
    makeSurvey(
      root,
      {
        master: { id: "master", title: "测试综述", address: "trees/master/master.pmeta" },
        slave: [],
        reference: [],
      },
      { research: false }
    );
    const out = runValidate(root);
    assert.match(out, /综述未落实任何被引论文研究树：agents\.json 登记 2 篇被引论文/);
    assert.match(out, /待解析示例：ref-a\(arXiv:2501\.00001\)/);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("validator matches cited research by ref-<alias> (id suffix) even without arXiv source", () => {
  const root = mkdtempSync(join(tmpdir(), "paper-forest-alias-"));
  try {
    makeSurvey(
      root,
      {
        master: { id: "master", title: "测试综述", address: "trees/master/master.pmeta" },
        slave: [],
        reference: [],
      },
      { research: false }
    );
    rmSync(join(root, "references/surveys/S01-SUR"), { recursive: true, force: true });
    json(root, "references/researches/R42-ReAct/R42-ReAct.forest.json", {
      formatVersion: 1,
      id: "R42-ReAct",
      title: "ReAct: Synergizing Reasoning and Acting in Language Models",
      tag: "研究论文",
      summary: "被引研究论文",
      details: { authors: ["A"], year: 2023, venue: "ICLR", lang: "zh", source: "arXiv:2210.03629", type: "research" },
      trees: ["master"],
    });
    json(root, "references/researches/R42-ReAct/trees/master/master.pmeta", {
      formatVersion: 1,
      id: "master",
      name: "ReAct",
      tag: "研究论文",
      summary: "根",
      meta: { status: "verified" },
      address: "references/researches/R42-ReAct/trees/master/skeleton/_root.md",
      children: [],
    });
    write(root, "references/researches/R42-ReAct/trees/master/skeleton/_root.md", "# ReAct\n\n根。\n");
    // 综述只登记 ref-react（source 是无 arXiv 的网页），靠 ref-<别名> 与 R42-ReAct 的 id 后缀匹配
    json(root, "references/surveys/S03-ALIAS/S03-ALIAS.forest.json", {
      formatVersion: 1,
      id: "S03-ALIAS",
      title: "别名匹配综述",
      tag: "综述论文",
      summary: "别名匹配",
      details: { authors: ["B"], year: 2025, venue: "TestConf", lang: "zh", source: "arXiv:2502.00001", type: "survey" },
      trees: ["master"],
    });
    json(root, "references/surveys/S03-ALIAS/trees/master/master.pmeta", {
      formatVersion: 1,
      id: "master",
      name: "别名匹配综述",
      tag: "综述论文",
      summary: "根",
      meta: { status: "verified" },
      address: "references/surveys/S03-ALIAS/trees/master/skeleton/_root.md",
      children: [],
    });
    write(root, "references/surveys/S03-ALIAS/trees/master/skeleton/_root.md", "# 别名匹配综述\n\n根。\n");
    json(root, "references/surveys/S03-ALIAS/agents.json", {
      root: { role: "survey", state: "writing" },
      children: [
        { name: "ref-react", role: "reference", state: "down", subagent: "research-reader", depth: 1, confidence: 90, source: "https://react-lm.github.io/" },
        { name: "ref-unrelated", role: "reference", state: "down", subagent: "research-reader", depth: 1, confidence: 90, source: "arXiv:2502.99999" },
      ],
    });
    const out = runValidate(root);
    assert.match(out, /综述被引论文已落实：1\/2 篇匹配到研究论文森林（R42-ReAct）/);
    assert.doesNotMatch(out, /综述未落实任何被引论文研究树/);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
