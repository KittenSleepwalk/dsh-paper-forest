import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "node:test";
import {
  buildLibraryIndex,
  loadConcept,
  loadForestDetail,
  loadGraph,
  loadNodeDetail,
  loadReader,
  overviewPayload,
  searchLibrary,
} from "../src/data.js";

function write(root, rel, content = "") {
  const file = join(root, rel);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, content, "utf8");
}

function json(root, rel, value) {
  write(root, rel, `${JSON.stringify(value, null, 2)}\n`);
}

function makeLibrary() {
  const root = mkdtempSync(join(tmpdir(), "paper-forest-"));
  json(root, "dirs.json", {
    version: 1,
    defaultRoot: "researches",
    roots: [
      { path: "references/researches", origin: "default" },
      { path: "references/surveys", origin: "default" },
    ],
  });

  json(root, "references/researches/R01-TEST/R01-TEST.forest.json", {
    formatVersion: 1,
    id: "R01-TEST",
    title: "测试研究论文",
    tag: "研究论文",
    summary: "测试摘要",
    details: { authors: ["A"], year: 2025, venue: "TestConf", lang: "en", type: "research" },
    trees: ["master"],
  });
  json(root, "references/researches/R01-TEST/trees/master/master.pmeta", {
    formatVersion: 1,
    id: "master",
    name: "测试研究论文",
    tag: "研究论文",
    summary: "根",
    address: "references/researches/R01-TEST/trees/master/skeleton/_root.md",
    children: [
      {
        id: "main-problem",
        name: "研究问题",
        tag: "引言",
        summary: "问题",
        address: "references/researches/R01-TEST/trees/master/skeleton/main-problem.md",
        "node-links": { byref: [], ref: ["concept-test"] },
        children: [
          {
            id: "concept-test",
            name: "测试概念",
            tag: "概念",
            summary: "概念",
            address: "concepts/concept-test.md",
            "node-links": { byref: ["main-problem"], ref: [] },
            children: [],
          },
        ],
      },
    ],
  });
  write(root, "references/researches/R01-TEST/trees/master/skeleton/_root.md", "# 根\n\n一句话总结。\n");
  write(
    root,
    "references/researches/R01-TEST/trees/master/skeleton/main-problem.md",
    "# 研究问题\n\n## 通俗解释\n\n这是一个测试问题的通俗解释，用来验证读取。\n\n## 学术表述\n\n$E=mc^2$\n\n## 原文摘录\n\n原文 (Sec 1, Para 1)\n",
  );
  write(root, "references/researches/R01-TEST/source/test.md", "# Test Paper\n\nBody about Transformer.\n");
  write(root, "references/researches/R01-TEST/source/test_zh.md", "# 测试论文\n\n正文。\n");

  json(root, "references/surveys/S01-TEST/S01-TEST.forest.json", {
    formatVersion: 1,
    id: "S01-TEST",
    title: "测试综述",
    tag: "综述论文",
    summary: "综述摘要",
    details: { authors: ["B"], year: 2024, venue: "SurveyConf", lang: "zh", type: "survey" },
    trees: {
      master: { id: "master", title: "综述总览", address: "trees/master/master.pmeta" },
      slave: [{ id: "c01-topic", title: "主题一", address: "trees/c01-topic/c01-topic.pmeta" }],
      reference: [],
    },
  });
  for (const tree of ["master", "c01-topic"]) {
    json(root, `references/surveys/S01-TEST/trees/${tree}/${tree}.pmeta`, {
      formatVersion: 1,
      id: tree,
      name: tree === "master" ? "综述总览" : "主题一",
      tag: tree === "master" ? "综述论文" : "分类",
      summary: tree,
      address: `references/surveys/S01-TEST/trees/${tree}/skeleton/_root.md`,
      children: [
        {
          id: "main-background",
          name: "背景",
          tag: "背景",
          summary: "背景",
          address: `references/surveys/S01-TEST/trees/${tree}/skeleton/main-background.md`,
          children: [],
        },
      ],
    });
    write(root, `references/surveys/S01-TEST/trees/${tree}/skeleton/_root.md`, `# ${tree}\n`);
    write(root, `references/surveys/S01-TEST/trees/${tree}/skeleton/main-background.md`, `# 背景\n\n内容。\n`);
  }

  write(
    root,
    "concepts/concept-test.md",
    `---\nid: concept-test\ntype: concept\ntitle: 测试概念\ntag: 概念\nsummary: "一个测试概念"\nstatus: verified\nconfidence: high\nsources:\n  - { paper: "测试研究论文", content: "原文", path: "references/researches/R01-TEST/source/test.md" }\nlinks:\n  - { with: concept-other, relation: "相关", detail: "另一个概念" }\n---\n\n# 测试概念\n\n## 通俗解释\n\n通俗解释内容。\n\n## 学术表述\n\n定义。\n`,
  );
  write(
    root,
    "concepts/concept-other.md",
    `---\nid: concept-other\ntype: concept\ntitle: 另一个概念\ntag: 概念\nsummary: "另一个概念"\nstatus: verified\nlinks: []\n---\n\n# 另一个概念\n`,
  );
  return root;
}

test("overview indexes research, survey, trees and concepts", () => {
  const root = makeLibrary();
  try {
    const index = buildLibraryIndex(root);
    const overview = overviewPayload(index);
    assert.equal(overview.counts.papers, 2);
    assert.equal(overview.counts.researches, 1);
    assert.equal(overview.counts.surveys, 1);
    assert.equal(overview.counts.trees, 3);
    assert.equal(overview.topConcepts[0].id, "concept-test");
    assert.equal(overview.forests.find((paper) => paper.id === "S01-TEST").treeCount, 2);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("forest detail resolves research and survey trees", () => {
  const root = makeLibrary();
  try {
    const index = buildLibraryIndex(root);
    const research = loadForestDetail(root, index, "R01-TEST");
    assert.equal(research.ok, true);
    assert.equal(research.trees.length, 1);
    assert.equal(research.trees[0].root.children[0].id, "main-problem");

    const survey = loadForestDetail(root, index, "S01-TEST");
    assert.equal(survey.ok, true);
    assert.equal(survey.trees.length, 2);
    assert.equal(survey.trees[1].title, "主题一");
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("node detail returns markdown and related concepts", () => {
  const root = makeLibrary();
  try {
    const index = buildLibraryIndex(root);
    const result = loadNodeDetail(root, index, "R01-TEST", "master", "main-problem");
    assert.equal(result.ok, true);
    assert.match(result.content, /通俗解释/);
    assert.equal(result.related[0].id, "concept-test");
    assert.equal(result.file, "references/researches/R01-TEST/trees/master/skeleton/main-problem.md");
    assert.equal(loadNodeDetail(root, index, "R01-TEST", "master", "nope").ok, false);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("concept detail keeps frontmatter links and sources", () => {
  const root = makeLibrary();
  try {
    const index = buildLibraryIndex(root);
    const result = loadConcept(root, index, "concept-test");
    assert.equal(result.ok, true);
    assert.equal(result.concept.id, "concept-test");
    assert.equal(result.concept.links[0].id, "concept-other");
    assert.equal(result.concept.sources[0].paper, "测试研究论文");
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("reader picks language and reports missing translation", () => {
  const root = makeLibrary();
  try {
    const index = buildLibraryIndex(root);
    const en = loadReader(root, index, "R01-TEST", "en");
    assert.equal(en.ok, true);
    assert.match(en.content, /Test Paper/);
    const zh = loadReader(root, index, "R01-TEST", "zh");
    assert.equal(zh.ok, true);
    assert.match(zh.content, /测试论文/);
    const surveyZh = loadReader(root, index, "S01-TEST", "en");
    assert.equal(surveyZh.ok, false);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("search finds papers, trees and concepts", () => {
  const root = makeLibrary();
  try {
    const index = buildLibraryIndex(root);
    const result = searchLibrary(root, index, "测试", 20);
    assert.equal(result.ok, true);
    assert.ok(result.results.some((item) => item.type === "paper" && item.id === "R01-TEST"));
    assert.ok(result.results.some((item) => item.type === "concept" && item.conceptId === "concept-test"));
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("graph has paper, skeleton and concept nodes with edges", () => {
  const root = makeLibrary();
  try {
    const index = buildLibraryIndex(root);
    const graph = loadGraph(root, index, {});
    assert.equal(graph.ok, true);
    assert.ok(graph.nodes.some((node) => node.kind === "paper" && node.forestId === "R01-TEST"));
    assert.ok(graph.nodes.some((node) => node.kind === "concept" && node.conceptId === "concept-test"));
    assert.ok(!graph.nodes.some((node) => node.kind === "skeleton"));

    const scoped = loadGraph(root, index, { forestId: "R01-TEST" });
    assert.equal(scoped.scope.type, "paper");
    assert.ok(scoped.nodes.every((node) => !node.forestId || node.forestId === "R01-TEST"));
    assert.ok(scoped.nodes.some((node) => node.kind === "skeleton"));
    assert.ok(scoped.edges.some((edge) => edge.kind === "tree"));
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
