import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import {
  lookupConceptLibrary,
  lookupWebSearch,
  lookupWikipedia,
  lookupTerminology,
  reviewConceptLibrary,
} from "../skill/scripts/terminology-lookup.mjs";

function tempRoot() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "pf-lookup-"));
  fs.mkdirSync(path.join(root, "concepts"), { recursive: true });
  return root;
}

function writeConcept(root, id, title, extra = "") {
  fs.writeFileSync(
    path.join(root, "concepts", `${id}.md`),
    [
      "---",
      `id: ${id}`,
      "type: concept",
      `title: "${title}"`,
      ...(extra ? [extra] : []),
      "---",
      `# ${title}`,
      "",
      "正文。",
      "",
    ].join("\n"),
  );
}

test("概念库：复合查询 LLM token 从多个词元概念聚合出「词元」", () => {
  const root = tempRoot();
  writeConcept(root, "concept-token-cost", "词元成本（Token Cost）");
  writeConcept(root, "concept-token-sampling", "词元采样（Token Sampling）");
  const result = lookupConceptLibrary(root, { english: "LLM token", term: "LLM token", context: "LLM token" });
  assert.equal(result.status, "hit");
  assert.equal(result.chosen, "词元");
  assert.ok(result.candidates.some((item) => item.text === "词元"));
  assert.match(result.note, /LLM token/);
});

test("概念库：安全语境保留「令牌」", () => {
  const root = tempRoot();
  const result = lookupConceptLibrary(
    root,
    { english: "access token", term: "访问令牌", zhHint: "令牌", context: "访问令牌 认证 安全" },
    { glossary: [{ english: "token", chinese: "令牌", note: "security" }] },
  );
  assert.equal(result.chosen, "令牌");
  assert.equal(result.securityContext, true);
});

test("Wikipedia：仅有中文搜索命中、无跨语言核验时不认作命中", async () => {
  const mock = async (lang, params) => {
    if (params.list === "search") {
      return lang === "zh"
        ? { query: { search: [{ title: "令牌" }, { title: "安全令牌" }] } }
        : { query: { search: [{ title: "Token" }] } };
    }
    if (params.prop === "langlinks" && params.lllang === "zh") {
      return { query: { pages: { "1": { title: "Token" } } } };
    }
    return { query: { pages: { "1": { title: "令牌", langlinks: [] } } } };
  };
  const result = await lookupWikipedia(
    { english: "LLM token", term: "LLM token", zhHint: "令牌", candidates: ["令牌"] },
    { wikiJson: mock },
  );
  assert.equal(result.reachable, true);
  assert.equal(result.chosen, null);
  assert.equal(result.matched, false);
});

test("Wikipedia：中文页面的英文 langlink 命中后才采纳候选译名", async () => {
  const mock = async (lang, params) => {
    if (params.list === "search") {
      return lang === "zh"
        ? { query: { search: [{ title: "词元" }] } }
        : { query: { search: [{ title: "Lexical token" }] } };
    }
    if (params.prop === "langlinks" && params.lllang === "zh") {
      return { query: { pages: { "1": { title: "Lexical token", langlinks: [{ "*": "词元" }] } } } };
    }
    return { query: { pages: { "1": { title: "词元", langlinks: [{ "*": "Lexical token" }] } } } };
  };
  const result = await lookupWikipedia(
    { english: "token", term: "token", zhHint: "词元", candidates: ["词元"] },
    { wikiJson: mock },
  );
  assert.equal(result.chosen, "词元");
  assert.equal(result.matched, true);
});

test("web_search：海量结果词频多数表决，词元胜过令牌", async () => {
  const webResults = [
    { title: "LLM token 译名词元", snippet: "大模型上下文中的 token 常译为词元，词元开销", url: "https://example.com/1" },
    { title: "词元（token）是什么", snippet: "词元是模型处理文本的单位，词元数量影响上下文", url: "https://example.com/2" },
    { title: "访问令牌与认证令牌", snippet: "这里的令牌指安全令牌", url: "https://example.com/3" },
  ];
  const result = await lookupWebSearch(
    { english: "LLM token", term: "LLM token", context: "LLM token", candidates: ["词元", "令牌"], webResults },
    { noNetwork: true },
  );
  assert.equal(result.method, "majority_vote");
  assert.equal(result.chosen, "词元");
  assert.ok(result.votes["词元"] > result.votes["令牌"]);
  assert.equal(result.resultCount, 3);
});

test("来源链：wiki 离线 skip、web_search 多数表决命中并写论文配置与说明", async () => {
  const root = tempRoot();
  fs.mkdirSync(path.join(root, "researches", "R01"), { recursive: true });
  const forestFile = path.join(root, "researches", "R01", "R01.forest.json");
  fs.writeFileSync(forestFile, JSON.stringify({ id: "R01", type: "research", title: "测试综述" }, null, 2));

  const result = await lookupTerminology(root, {
    term: "vacuous truth",
    english: "vacuous truth",
    forestId: "R01",
    candidates: ["真空真", "空真"],
    noNetwork: true,
    webResults: [
      { title: "真空真 vacuous truth", snippet: "真空真 逻辑", url: "https://example.com/a" },
      { title: "真空真与蕴涵", snippet: "真空真 命题恒真", url: "https://example.com/b" },
      { title: "空真 vacuous truth", snippet: "空真", url: "https://example.com/c" },
    ],
  });

  assert.equal(result.chosenSource, "web_search");
  assert.equal(result.chosen, "真空真");
  assert.equal(result.trusted, false);
  assert.equal(result.sources.concept_library, false);
  assert.equal(result.sources.wikipedia, false);
  assert.equal(result.sources.web_search, true);
  assert.match(result.disclaimer, /Wiki百科等途径联网失败/);
  assert.match(result.disclaimer, /web_search/);
  assert.match(result.disclaimer, /真空真/);

  const config = JSON.parse(fs.readFileSync(forestFile, "utf8"));
  assert.equal(config.terminology.sources.web_search, true);
  assert.equal(config.terminology.sources.wikipedia, false);
  assert.equal(config.terminology.queries.length, 1);
  assert.equal(config.terminology.queries[0].chosen, "真空真");
  assert.match(config.terminology.lastDisclaimer, /联网失败/);
  assert.equal(result.config.updated, true);
});

test("关键词审阅：可信源优先，重点关注无 wikipedia 来源的概念", async () => {
  const root = tempRoot();
  writeConcept(
    root,
    "concept-bad",
    "坏译名（Bad Concept）",
    'status: "draft"\nwikipedia: ""\nsources: [{ type: "paper", path: "researches/R01/source/main.md" }]',
  );
  writeConcept(
    root,
    "concept-trusted",
    "可信概念（Trusted Concept）",
    'wikipedia: "https://zh.wikipedia.org/wiki/Test"\nsources: [{ type: "paper", path: "researches/R01/source/main.md" }]',
  );
  fs.mkdirSync(path.join(root, "researches", "R01", "source"), { recursive: true });
  fs.writeFileSync(path.join(root, "researches", "R01", "R01.forest.json"), JSON.stringify({ id: "R01" }));
  fs.writeFileSync(path.join(root, "researches", "R01", "source", "main.md"), "# main\n");

  const result = await reviewConceptLibrary(root, { limit: 5, noNetwork: true });
  assert.equal(result.mode, "review");
  assert.equal(result.total, 2);
  assert.equal(result.withWikipedia, 1);
  assert.equal(result.withoutWikipedia, 1);
  assert.equal(result.flaggedCount, 1);
  assert.equal(result.items.length, 1);
  assert.equal(result.items[0].id, "concept-bad");
  assert.deepEqual(result.sourceOrder, ["wikipedia", "web_search"]);
  assert.equal(result.items[0].lookup.attempts[0].source, "wikipedia");
  assert.ok(!result.items[0].lookup.attempts.some((attempt) => attempt.source === "concept_library"));
  assert.match(result.items[0].reasons.join("；"), /缺少 wikipedia/);
});
