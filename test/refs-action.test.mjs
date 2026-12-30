import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { buildLibraryIndex, findForest, surveyReferenceStatuses } from "../src/data.js";
import { PaperForestStore } from "../src/store.js";
import { createPaperForestTool } from "../src/tool.js";

function write(root, rel, content = "") {
  const file = join(root, rel);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, content, "utf8");
}

function json(root, rel, value) {
  write(root, rel, `${JSON.stringify(value, null, 2)}\n`);
}

function makeResearch(root, id, title, source) {
  json(root, `references/researches/${id}/${id}.forest.json`, {
    formatVersion: 1,
    id,
    title,
    tag: "研究论文",
    summary: "被引研究论文",
    details: { authors: ["A"], year: 2025, venue: "TestConf", lang: "zh", type: "research", source },
    trees: ["master"],
  });
  json(root, `references/researches/${id}/trees/master/master.pmeta`, {
    formatVersion: 1,
    id: "master",
    name: title,
    tag: "研究论文",
    summary: "根",
    meta: { status: "verified" },
    address: `references/researches/${id}/trees/master/skeleton/_root.md`,
    children: [],
  });
  write(root, `references/researches/${id}/trees/master/skeleton/_root.md`, `# ${title}\n\n根。\n`);
}

function makeLibrary() {
  const root = mkdtempSync(join(tmpdir(), "paper-forest-refs-"));
  json(root, "dirs.json", {
    version: 1,
    roots: [
      { path: "references/researches", origin: "default" },
      { path: "references/surveys", origin: "default" },
    ],
  });
  makeResearch(root, "R01-AAA", "Alpha Paper", "arXiv:2501.00001");
  makeResearch(root, "R02-ATTN", "Attention Paper", "doi:10.1000/xyz");
  json(root, "references/surveys/S01-SUR/S01-SUR.forest.json", {
    formatVersion: 1,
    id: "S01-SUR",
    title: "测试综述",
    tag: "综述论文",
    summary: "综述摘要",
    details: { authors: ["B"], year: 2025, venue: "TestConf", lang: "zh", type: "survey" },
    trees: ["master"],
  });
  json(root, "references/surveys/S01-SUR/trees/master/master.pmeta", {
    formatVersion: 1,
    id: "master",
    name: "测试综述",
    tag: "综述论文",
    summary: "根",
    meta: { status: "verified" },
    address: "references/surveys/S01-SUR/trees/master/skeleton/_root.md",
    children: [],
  });
  write(root, "references/surveys/S01-SUR/trees/master/skeleton/_root.md", "# 测试综述\n\n根。\n");
  json(root, "references/surveys/S01-SUR/agents.json", {
    root: { name: "S01-SUR", role: "survey", state: "down" },
    children: [
      { name: "ref-alpha", role: "reference", state: "down", subagent: "research-reader", depth: 1, confidence: 90, source: "https://arxiv.org/abs/2501.00001" },
      { name: "ref-attn", role: "reference", state: "down", subagent: "research-reader", depth: 1, confidence: 90, source: "doi:10.1000/other" },
      { name: "ref-missing", role: "reference", state: "down", subagent: "research-reader", depth: 1, confidence: 90, source: "arXiv:2401.99999" },
    ],
  });
  return root;
}

test("surveyReferenceStatuses reports parsed and pending references", () => {
  const root = makeLibrary();
  try {
    const index = buildLibraryIndex(root);
    const survey = findForest(index, "S01-SUR");
    const rows = surveyReferenceStatuses(index, survey);
    assert.equal(rows.length, 3);
    const byName = Object.fromEntries(rows.map((row) => [row.name, row]));
    assert.equal(byName["ref-alpha"].status, "parsed");
    assert.equal(byName["ref-alpha"].matchedForestId, "R01-AAA");
    assert.equal(byName["ref-attn"].status, "parsed");
    assert.equal(byName["ref-attn"].matchedForestId, "R02-ATTN");
    assert.equal(byName["ref-missing"].status, "pending");
    assert.equal(byName["ref-missing"].matchedForestId, "");
    // 研究论文不是综述：不返回被引状态
    const research = findForest(index, "R01-AAA");
    assert.deepEqual(surveyReferenceStatuses(index, research), []);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("paper_forest refs action returns parsed/pending summary for a survey", async () => {
  const root = makeLibrary();
  try {
    const store = new PaperForestStore({ getRoot: () => root });
    store.index = buildLibraryIndex(root);
    store.indexRoot = root;
    store.indexedAt = Date.now();
    const tool = createPaperForestTool(store, { skillDir: "", scriptsDir: "", skillFile: "", configFile: "" });

    const surveyResult = await tool.execute({ action: "refs", forestId: "S01-SUR" });
    assert.equal(surveyResult.ok, true);
    assert.equal(surveyResult.parsed, 2);
    assert.equal(surveyResult.pending, 1);
    assert.equal(surveyResult.references.length, 3);
    assert.equal(surveyResult.references.find((row) => row.name === "ref-missing").status, "pending");

    const researchResult = await tool.execute({ action: "refs", forestId: "R01-AAA" });
    assert.equal(researchResult.ok, false);
    assert.match(researchResult.reason, /不是综述/);

    const missingId = await tool.execute({ action: "refs" });
    assert.equal(missingId.ok, false);
    assert.match(missingId.reason, /需要 forestId/);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
