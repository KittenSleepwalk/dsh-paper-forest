import assert from "node:assert/strict";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

import { PaperForestStore } from "../src/store.js";
import { createPaperForestTool } from "../src/tool.js";
import { isValidWritingId, writingRootFor } from "../src/shared.js";

function makeTool(referenceForests = []) {
  const libraryRoot = mkdtempSync(join(tmpdir(), "paper-forest-writing-lib-"));
  const writingRoot = writingRootFor(libraryRoot);
  const writingStore = new PaperForestStore({
    getRoot: () => writingRoot,
    scope: "writing",
    getReferenceForests: () => referenceForests,
    getCatalogRoot: () => libraryRoot,
  });
  const tool = createPaperForestTool({ library: null, writing: writingStore }, {});
  return { libraryRoot, writingRoot, writingStore, tool };
}

test("writingRootFor / isValidWritingId 规则", () => {
  assert.equal(writingRootFor(""), "");
  assert.match(writingRootFor("D:/lib"), /writing$/);
  assert.equal(isValidWritingId("research", "MR01-TestPaper"), true);
  assert.equal(isValidWritingId("survey", "MS07-MASOrchestration"), true);
  assert.equal(isValidWritingId("research", "MS01-Bad"), false);
  assert.equal(isValidWritingId("survey", "S05-Old"), false);
  assert.equal(isValidWritingId("other", "MR01-X"), false);
  assert.equal(isValidWritingId("research", "MR1-NoPad"), false);
  assert.equal(isValidWritingId("research", "MR01-../bad"), false);
});

test("写作区目录尚未创建时 overview 为空库而不是报错", async () => {
  const { libraryRoot, writingRoot, writingStore } = makeTool();
  try {
    assert.equal(existsSync(writingRoot), false);
    const overview = writingStore.overview();
    assert.equal(overview.ok, true);
    assert.equal(overview.empty, true);
    assert.equal(overview.counts.papers, 0);
    assert.equal(overview.counts.nodes, 0);
    assert.deepEqual(overview.forests, []);
    const status = writingStore.status();
    assert.equal(status.valid, true);
    assert.equal(status.root, writingRoot);
    assert.equal(status.counts.papers, 0);
    const auditResult = await writingStore.audit("anything");
    assert.equal(auditResult.ok, false);
    assert.match(auditResult.reason, /audit/);
  } finally {
    rmSync(libraryRoot, { recursive: true, force: true });
  }
});

test("论文写作区工具创建研究论文树（MR）、写概念并可读回", async () => {
  const { libraryRoot, writingRoot, writingStore, tool } = makeTool();
  try {
    let result = await tool.execute({ action: "write_init", kind: "research", title: "测试论文", slug: "Test Paper" });
    assert.equal(result.ok, true);
    assert.equal(result.forestId, "MR01-Test-Paper");
    assert.equal(result.scope, "writing");
    const forestId = result.forestId;

    result = await tool.execute({
      action: "write_tree",
      forestId,
      treeId: "master",
      title: "测试论文总览",
      nodes: [
        { id: "root", name: "根", tag: "研究论文", summary: "测试论文总览", body: "# 根\n研究问题与目标。" },
        {
          id: "problem",
          parentId: "root",
          name: "研究问题",
          tag: "引言",
          summary: "论文研究的问题",
          body: "# 研究问题\n问题描述。",
        },
        { id: "concept-foo", parentId: "root", name: "概念 Foo", tag: "概念", summary: "一个概念" },
      ],
    });
    assert.equal(result.ok, true);
    assert.equal(result.nodeCount, 3);
    assert.equal(result.skeletonCount, 2);
    assert.equal(result.conceptCount, 1);
    assert.equal(result.scope, "writing");

    result = await tool.execute({
      action: "write_concept",
      conceptId: "concept-foo",
      title: "概念 Foo",
      summary: "测试概念",
      body: "# 概念 Foo\n这是正文。",
      sources: [{ paper: "R01-TEST", content: "出处" }],
      links: [{ with: "concept-bar", relation: "related" }],
    });
    assert.equal(result.ok, true);
    assert.equal(result.file, "concepts/concept-foo.md");
    const conceptText = readFileSync(join(writingRoot, "concepts", "concept-foo.md"), "utf8");
    assert.match(conceptText, /^---\nid: concept-foo\n/);
    assert.match(conceptText, /sources:\n  - \{ paper: "R01-TEST", content: "出处" \}\n/);
    assert.match(conceptText, /links:\n  - \{ with: "concept-bar", relation: "related" \}\n---\n/);

    result = await tool.execute({
      action: "write_node",
      forestId,
      treeId: "master",
      nodeId: "problem",
      body: "# 研究问题\n更新后的内容。",
      summary: "更新摘要",
    });
    assert.equal(result.ok, true);

    result = await tool.execute({ action: "list", scope: "writing" });
    assert.equal(result.ok, true);
    assert.equal(result.papers.length, 1);
    assert.equal(result.papers[0].id, forestId);
    assert.equal(result.papers[0].trees, 1);
    assert.equal(result.papers[0].concepts, 1);

    result = await tool.execute({ action: "outline", scope: "writing", forestId });
    assert.equal(result.ok, true);
    assert.equal(result.trees?.[0]?.id, "master");

    result = await tool.execute({ action: "read", scope: "writing", forestId, treeId: "master", nodeId: "problem" });
    assert.equal(result.ok, true, JSON.stringify(result));
    assert.match(result.content, /更新后的内容/);

    result = await tool.execute({ action: "read", scope: "writing", forestId, treeId: "master", nodeId: "concept-foo" });
    assert.equal(result.ok, true);
    assert.match(result.content, /这是正文/);

    result = await tool.execute({ action: "search", scope: "writing", query: "更新摘要" });
    assert.equal(result.ok, true);
    assert.ok((result.results ?? []).length >= 1);

    result = await tool.execute({ action: "validate", scope: "writing", fix: false });
    assert.equal(result.ok, true, result.reason || JSON.stringify(result.results ?? []));

    // 写作区读取不出现在论文库（library 未配置时 library scope 仍不可用）。
    result = await tool.execute({ action: "write_init", scope: "library", kind: "research", title: "x" });
    assert.equal(result.ok, false);
    result = await tool.execute({ action: "write_tree", scope: "library", forestId, treeId: "x", nodes: [{ id: "a" }] });
    assert.equal(result.ok, false);
    result = await tool.execute({ action: "status", scope: "library" });
    assert.equal(result.ok, false);
  } finally {
    rmSync(libraryRoot, { recursive: true, force: true });
  }
});

test("论文写作区创建综述森林（MS）：master + 切片树 + agents 分类登记", async () => {
  const { libraryRoot, writingRoot, tool } = makeTool();
  try {
    let result = await tool.execute({ action: "write_init", kind: "survey", title: "测试综述", slug: "TestSurvey" });
    assert.equal(result.ok, true);
    assert.equal(result.forestId, "MS01-TestSurvey");
    const forestId = result.forestId;

    result = await tool.execute({
      action: "write_tree",
      forestId,
      treeId: "master",
      title: "综述总览",
      tag: "综述论文",
      nodes: [
        { id: "root", name: "综述总览", tag: "综述论文", summary: "测试综述总览", body: "# 综述总览\n总体。" },
        { id: "c01", parentId: "root", name: "第一章", tag: "章节", summary: "第一章主题", body: "# 第一章\n内容。" },
      ],
    });
    assert.equal(result.ok, true);

    result = await tool.execute({
      action: "write_tree",
      forestId,
      treeId: "c01-topic",
      title: "主题一",
      nodes: [
        { id: "root", name: "主题一", tag: "章节树", summary: "主题一总览", body: "# 主题一\n内容。" },
        { id: "sub", parentId: "root", name: "子主题", tag: "小节", summary: "子主题要点", body: "# 子主题\n内容。" },
      ],
    });
    assert.equal(result.ok, true);

    const forest = JSON.parse(readFileSync(join(writingRoot, "references", "surveys", forestId, `${forestId}.forest.json`), "utf8"));
    assert.equal(forest.id, forestId);
    assert.equal(forest.details.type, "survey");
    assert.equal(forest.trees.master.id, "master");
    assert.equal(forest.trees.slave[0].id, "c01-topic");
    const agents = JSON.parse(readFileSync(join(writingRoot, "references", "surveys", forestId, "agents.json"), "utf8"));
    assert.equal(agents.root.name, forestId);
    assert.equal(agents.children[0].role, "classification");
    assert.equal(agents.children[0].treeId, "c01-topic");

    result = await tool.execute({ action: "list", scope: "writing" });
    assert.equal(result.papers.length, 1);
    assert.equal(result.papers[0].kind, "survey");
    assert.equal(result.papers[0].trees, 2);

    // 第二个综述接着编号，不会与 MS01 冲突。
    result = await tool.execute({ action: "write_init", kind: "survey", title: "第二篇", slug: "Second" });
    assert.equal(result.ok, true);
    assert.equal(result.forestId, "MS02-Second");
  } finally {
    rmSync(libraryRoot, { recursive: true, force: true });
  }
});

test("写作树骨架写入 frontmatter 与四层分节，read 回传 frontmatter，write_node 合并更新", async () => {
  const { libraryRoot, writingRoot, tool } = makeTool();
  try {
    let result = await tool.execute({ action: "write_init", kind: "research", title: "格式测试", slug: "Format" });
    assert.equal(result.ok, true);
    const forestId = result.forestId;
    const treeBody = `# 格式测试
## 一句话
测试写作树
## 通俗解释
解释写作树
## 学术表述
形式化写作树
## 原文摘录
摘自论文`;
    result = await tool.execute({
      action: "write_tree",
      forestId,
      treeId: "master",
      title: "格式测试总览",
      tag: "研究论文",
      summary: "格式测试概述",
      nodes: [
        { id: "root", name: "格式测试", tag: "研究论文", summary: "总览根节点", body: treeBody },
        {
          id: "method",
          parentId: "root",
          name: "方法",
          tag: "方法",
          summary: "方法的核心步骤",
          body: "# 方法\n## 通俗解释\n解释",
          refs: ["concept-attn"],
          sources: [
            { paper: "R01-AAYN", content: "摘录", path: "references/researches/R01-AAYN/source/a.md" },
          ],
          confidence: "high",
          anchor: "Sec 3",
          status: "verified",
        },
        { id: "concept-attn", parentId: "method", name: "注意力", tag: "概念", summary: "关注输入的机制" },
      ],
    });
    assert.equal(result.ok, true, JSON.stringify(result));
    assert.ok(Array.isArray(result.warnings));
    assert.ok(result.warnings.some((w) => w.includes("method") && w.includes("四层分节")));
    const methodFile = join(
      writingRoot,
      "references",
      "researches",
      forestId,
      "trees",
      "master",
      "skeleton",
      "method.md",
    );
    const text = readFileSync(methodFile, "utf8");
    assert.match(text, /^---\nid: method\ntype: skeleton\ntitle: "方法"\n/);
    assert.match(text, /status: verified\n/);
    assert.match(text, /confidence: "high"\n/);
    assert.match(text, /anchor: "Sec 3"\n/);
    assert.match(text, /refs:\n  - "concept-attn"\n/);
    assert.match(text, /sources:\n  - \{ paper: "R01-AAYN", content: "摘录", path: "references\/researches\/R01-AAYN\/source\/a\.md" \}\n/);
    assert.match(text, /## 通俗解释/);

    let read = await tool.execute({
      action: "read",
      scope: "writing",
      forestId,
      treeId: "master",
      nodeId: "method",
    });
    assert.equal(read.ok, true);
    assert.equal(read.frontmatter.type, "skeleton");
    assert.equal(read.frontmatter.status, "verified");
    assert.deepEqual(read.frontmatter.refs, ["concept-attn"]);

    result = await tool.execute({
      action: "write_node",
      forestId,
      treeId: "master",
      nodeId: "method",
      body: "# 方法\n## 一句话\n新描述\n## 通俗解释\n新解释\n## 学术表述\n新表述\n## 原文摘录\n新摘录",
    });
    assert.equal(result.ok, true);
    const afterBody = readFileSync(methodFile, "utf8");
    assert.match(afterBody, /status: verified\n/);
    assert.match(afterBody, /refs:\n  - "concept-attn"\n/);
    assert.match(afterBody, /## 一句话\n新描述/);

    result = await tool.execute({
      action: "write_node",
      forestId,
      treeId: "master",
      nodeId: "method",
      status: "draft",
      refs: ["concept-attn", "concept-other"],
      confidence: "medium",
      sources: [{ paper: "R02-X", content: "新来源" }],
      summary: "更新后的方法摘要",
      tag: "方法",
    });
    assert.equal(result.ok, true);
    const afterFields = readFileSync(methodFile, "utf8");
    assert.match(afterFields, /status: draft\n/);
    assert.match(afterFields, /summary: "更新后的方法摘要"\n/);
    assert.match(afterFields, /refs:\n  - "concept-attn"\n  - "concept-other"\n/);
    assert.match(afterFields, /sources:\n  - \{ paper: "R02-X", content: "新来源" \}\n/);
    assert.match(afterFields, /## 一句话\n新描述/);

    result = await tool.execute({
      action: "write_node",
      forestId,
      treeId: "master",
      nodeId: "concept-attn",
      body: "x",
    });
    assert.equal(result.ok, false);
    assert.match(result.reason, /write_concept/);

    result = await tool.execute({ action: "validate", scope: "writing", fix: false });
    assert.equal(result.ok, true, result.reason || JSON.stringify(result.results ?? []));
  } finally {
    rmSync(libraryRoot, { recursive: true, force: true });
  }
});

test("write_tree 强制节点 tag/summary，缺四层分节时给出 warnings", async () => {
  const { libraryRoot, tool } = makeTool();
  try {
    const init = await tool.execute({ action: "write_init", kind: "research", title: "校验", slug: "Check" });
    const forestId = init.forestId;
    let result = await tool.execute({
      action: "write_tree",
      forestId,
      treeId: "master",
      nodes: [{ id: "a", name: "A" }],
    });
    assert.equal(result.ok, false);
    assert.match(result.reason, /tag/);
    result = await tool.execute({
      action: "write_tree",
      forestId,
      treeId: "master",
      nodes: [{ id: "a", name: "A", tag: "方法" }],
    });
    assert.equal(result.ok, false);
    assert.match(result.reason, /summary/);
    result = await tool.execute({
      action: "write_tree",
      forestId,
      treeId: "master",
      title: "校验",
      nodes: [{ id: "a", name: "A", tag: "方法", summary: "方法摘要", body: "# A\n只有一段。" }],
    });
    assert.equal(result.ok, true);
    assert.ok(result.warnings.some((w) => w.includes("## ")));
    result = await tool.execute({
      action: "write_tree",
      forestId,
      treeId: "other",
      title: "其他",
      nodes: [
        {
          id: "a",
          name: "A",
          tag: "方法",
          summary: "A",
          body: "## 一句话\nx\n## 通俗解释\ny\n## 学术表述\nz\n## 原文摘录\nw",
        },
      ],
    });
    assert.equal(result.ok, true);
    assert.ok(result.warnings.every((w) => !w.includes("四层分节")));
    assert.ok(result.warnings.some((w) => w.includes("summary 与标题相同")));
  } finally {
    rmSync(libraryRoot, { recursive: true, force: true });
  }
});

test("write_refs 为写作区综述登记被引论文并匹配库内研究森林", async () => {
  const refForests = [
    {
      id: "R01-AAYN",
      kind: "research",
      title: "Attention Is All You Need",
      details: { source: "arXiv:1706.03762" },
    },
  ];
  const { libraryRoot, writingRoot, tool } = makeTool(refForests);
  try {
    let result = await tool.execute({ action: "write_init", kind: "survey", title: "测试综述", slug: "Refs" });
    assert.equal(result.ok, true);
    const forestId = result.forestId;
    const research = await tool.execute({ action: "write_init", kind: "research", title: "论文", slug: "Paper" });
    assert.equal(research.ok, true);
    result = await tool.execute({
      action: "write_refs",
      forestId: research.forestId,
      references: [{ forestId: "R01-AAYN" }],
    });
    assert.equal(result.ok, false);
    result = await tool.execute({
      action: "write_refs",
      forestId,
      references: [{ name: "X", source: "Y" }, { forestId: "R99-NOPE" }],
    });
    assert.equal(result.ok, false);
    assert.match(result.reason, /R99-NOPE/);
    const agentsFile = join(writingRoot, "references", "surveys", forestId, "agents.json");
    let agents = JSON.parse(readFileSync(agentsFile, "utf8"));
    assert.equal(agents.children.filter((c) => c.role === "reference").length, 0);

    result = await tool.execute({
      action: "write_refs",
      forestId,
      references: [
        { forestId: "R01-AAYN", confidence: 95, note: "Transformer 原论文" },
        { name: "R02-Other", source: "Other Paper" },
      ],
    });
    assert.equal(result.ok, true, JSON.stringify(result));
    assert.equal(result.added, 2);
    assert.equal(result.referenceCount, 2);
    assert.ok(result.parsed >= 1);
    agents = JSON.parse(readFileSync(agentsFile, "utf8"));
    const refs = agents.children.filter((c) => c.role === "reference");
    assert.equal(refs.length, 2);
    assert.equal(refs[0].name, "R01-AAYN");
    assert.equal(refs[0].source, "arXiv:1706.03762");
    assert.equal(refs[0].confidence, 95);
    assert.equal(refs[0].forestId, "R01-AAYN");
    assert.equal(refs[0].subagent, "research-reader");

    result = await tool.execute({
      action: "write_refs",
      forestId,
      references: [{ forestId: "R01-AAYN", confidence: 90, note: "更新" }],
    });
    assert.equal(result.ok, true);
    assert.equal(result.updated, 1);
    assert.equal(result.referenceCount, 2);
    agents = JSON.parse(readFileSync(agentsFile, "utf8"));
    const merged = agents.children.filter((c) => c.role === "reference");
    assert.equal(merged.length, 2);
    assert.equal(merged[0].confidence, 90);
    assert.equal(merged[0].note, "更新");

    const status = await tool.execute({ action: "refs", scope: "writing", forestId });
    assert.equal(status.ok, true, JSON.stringify(status));
    const matched = status.references.find((item) => item.name === "R01-AAYN");
    assert.equal(matched.status, "parsed");
    assert.equal(matched.matchedForestId, "R01-AAYN");
  } finally {
    rmSync(libraryRoot, { recursive: true, force: true });
  }
});
