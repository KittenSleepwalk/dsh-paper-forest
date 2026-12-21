import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { scanLibrary, loadConfig, shortTitle, normalizeTitle } from "../skill/scripts/terminology.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const script = path.join(here, "..", "skill", "scripts", "terminology.mjs");

function fixture() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "pf-term-"));
  fs.mkdirSync(path.join(root, "concepts"), { recursive: true });
  fs.mkdirSync(path.join(root, "trees", "R01", "trees"), { recursive: true });
  fs.mkdirSync(path.join(root, "trees", "R01", "skeleton"), { recursive: true });
  fs.writeFileSync(path.join(root, "concepts", "concept-position-bias.md"), [
    "---",
    "id: concept-position-bias",
    "type: concept",
    "title: 'Position Bias（顺序偏置）'",
    "status: verified",
    "---",
    "# Position Bias（顺序偏置）",
    "",
    "顺序偏置让模型更偏好前文。多Agent 系统与赌博机都受影响。",
    "",
    "```",
    "顺序偏置 在代码块里不应替换",
    "```",
    "",
    "source: https://example.com/顺序偏置",
    "",
  ].join("\n"));
  fs.writeFileSync(path.join(root, "trees", "R01", "trees", "R01.pmeta"), JSON.stringify({
    id: "R01",
    type: "paper",
    title: "测试论文",
    children: [{
      id: "n1",
      name: "位置偏置",
      tag: "concept",
      children: [{ id: "concept-position-bias", name: "Position Bias（顺序偏置）", tag: "concept" }],
    }],
  }, null, 2));
  fs.writeFileSync(path.join(root, "trees", "R01", "skeleton", "n1.md"), "# n1\n\n顺序偏置 与分类学体系。\n");
  fs.writeFileSync(path.join(root, "trees", "R01", "skeleton", "R01_zh.md"), "# 译文\n\n多Agent 系统依赖顺序偏置。\n");
  fs.writeFileSync(path.join(root, "trees", "R01", "skeleton", "R01.md"), "# Source\n\nPosition Bias in multi-agent systems.\n");
  return root;
}

test("scan + fix canonicalizes concept title, H1, pmeta node names and jargon", () => {
  const root = fixture();
  const config = loadConfig(root);
  const before = scanLibrary(root, config, false);
  assert.ok(before.findings.some((f) => f.code === "CONCEPT_TITLE"));
  assert.ok(before.findings.some((f) => f.code === "CONCEPT_HEADING"));
  assert.ok(before.findings.some((f) => f.code === "NODE_NAME"));
  assert.ok(before.findings.some((f) => f.code === "TERM_JARGON"));
  assert.equal(before.filesChanged, 0);

  const fixed = scanLibrary(root, config, true);
  assert.ok(fixed.filesChanged >= 4);
  assert.ok(fixed.findings.length > 0);

  const concept = fs.readFileSync(path.join(root, "concepts", "concept-position-bias.md"), "utf8");
  assert.match(concept, /title: "位置偏置（Position Bias）"/);
  assert.match(concept, /# 位置偏置（Position Bias）/);
  assert.match(concept, /位置偏置让模型更偏好前文。多智能体 系统与多臂老虎机都受影响。/);
  assert.match(concept, /顺序偏置 在代码块里不应替换/);
  assert.match(concept, /source: https:\/\/example.com\/顺序偏置/);

  const pmeta = JSON.parse(fs.readFileSync(path.join(root, "trees", "R01", "trees", "R01.pmeta"), "utf8"));
  const node = pmeta.children[0].children[0];
  assert.equal(node.name, "位置偏置");
  assert.equal(node.id, "concept-position-bias");

  const skeleton = fs.readFileSync(path.join(root, "trees", "R01", "skeleton", "n1.md"), "utf8");
  assert.match(skeleton, /位置偏置 与分类体系/);
  const zh = fs.readFileSync(path.join(root, "trees", "R01", "skeleton", "R01_zh.md"), "utf8");
  assert.match(zh, /多智能体 系统依赖位置偏置/);
  const en = fs.readFileSync(path.join(root, "trees", "R01", "skeleton", "R01.md"), "utf8");
  assert.match(en, /Position Bias in multi-agent systems/);

  const again = scanLibrary(root, config, false);
  assert.equal(again.findings.length, 0, JSON.stringify(again.findings));
});

test("CLI --fix exits 0 when clean and --json contract", () => {
  const root = fixture();
  const out = execFileSync(process.execPath, [script, "--root", root, "--fix", "--json"], { encoding: "utf8" });
  const parsed = JSON.parse(out);
  assert.equal(parsed.fixed, true);
  assert.equal(parsed.ok, true);
  assert.ok(parsed.fixedCount > 0);
  assert.equal(parsed.remainingCounts.TERM_JARGON ?? 0, 0);
});

test("shortTitle strips only trailing parenthetical", () => {
  assert.equal(shortTitle("位置偏置（Position Bias）"), "位置偏置");
  assert.equal(shortTitle("PagedAttention（分页注意力）"), "PagedAttention");
  assert.equal(shortTitle("位置偏置 (Position Bias)"), "位置偏置");
  assert.equal(shortTitle("直接偏好优化（DPO, Direct Preference Optimization）"), "直接偏好优化");
});

test("normalizeTitle puts Chinese first, uses full-width parentheses and adds CJK/Latin spacing", () => {
  assert.equal(normalizeTitle("Activation Rate（激活率）"), "激活率（Activation Rate）");
  assert.equal(normalizeTitle("Actor-Critic(演员-评论家架构)"), "演员-评论家架构（Actor-Critic）");
  assert.equal(normalizeTitle("抽象语法树(Abstract Syntax Tree, AST)"), "抽象语法树（Abstract Syntax Tree, AST）");
  assert.equal(normalizeTitle("自动MAS编排"), "自动 MAS 编排");
  assert.equal(normalizeTitle("KV缓存量化（KV Cache Quantization）"), "KV 缓存量化（KV Cache Quantization）");
  assert.equal(normalizeTitle("L-光滑性 (L-Smoothness)"), "L-光滑性（L-Smoothness）");
  // 纯英文标题与连字符写法保持原样
  assert.equal(normalizeTitle("xBench-DeepSearch (xBench-DS)"), "xBench-DeepSearch (xBench-DS)");
  assert.equal(normalizeTitle("RNN"), "RNN");
  // 幂等
  const once = normalizeTitle("BFCL live-multiple（BFCL多候选实况）");
  assert.equal(once, "BFCL 多候选实况（BFCL live-multiple）");
  assert.equal(normalizeTitle(once), once);
});

test("auto-normalizes concepts without canonical entries and keeps node short names stable", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "pf-term-auto-"));
  fs.mkdirSync(path.join(root, "concepts"), { recursive: true });
  fs.mkdirSync(path.join(root, "trees", "R01", "trees"), { recursive: true });
  fs.writeFileSync(path.join(root, "concepts", "concept-activation-rate.md"), [
    "---",
    "id: concept-activation-rate",
    "type: concept",
    'title: "Activation Rate（激活率）"',
    "---",
    "# Activation Rate（激活率）",
    "",
    "正文。",
    "",
  ].join("\n"));
  fs.writeFileSync(path.join(root, "concepts", "concept-rnn.md"), [
    "---",
    "id: concept-rnn",
    "type: concept",
    'title: "RNN"',
    "---",
    "# RNN",
    "",
    "正文。",
    "",
  ].join("\n"));
  fs.writeFileSync(path.join(root, "trees", "R01", "trees", "R01.pmeta"), JSON.stringify({
    id: "R01",
    type: "paper",
    title: "测试论文",
    children: [
      { id: "concept-activation-rate", name: "Activation Rate（激活率）", tag: "concept" },
      { id: "concept-rnn", name: "循环神经网络", tag: "concept" },
    ],
  }, null, 2));

  const config = loadConfig(root);
  const before = scanLibrary(root, config, false);
  assert.ok(before.findings.some((f) => f.code === "CONCEPT_TITLE" && f.file.includes("activation-rate")));
  assert.ok(!before.findings.some((f) => f.code === "CONCEPT_TITLE" && f.file.includes("concept-rnn")));

  scanLibrary(root, config, true);
  const concept = fs.readFileSync(path.join(root, "concepts", "concept-activation-rate.md"), "utf8");
  assert.match(concept, /title: "激活率（Activation Rate）"/);
  assert.match(concept, /# 激活率（Activation Rate）/);
  const pmeta = JSON.parse(fs.readFileSync(path.join(root, "trees", "R01", "trees", "R01.pmeta"), "utf8"));
  assert.equal(pmeta.children[0].name, "激活率");
  // 纯英文缩写概念不篡改作者已有的中文节点短名
  assert.equal(pmeta.children[1].name, "循环神经网络");
  assert.equal(scanLibrary(root, config, false).findings.length, 0);
});

test("smart token rule keeps security tokens and maps new jargon families", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "pf-term-token-"));
  fs.mkdirSync(path.join(root, "concepts"), { recursive: true });
  fs.writeFileSync(path.join(root, "concepts", "concept-token.md"), [
    "---",
    "id: concept-token",
    "type: concept",
    "title: 词元",
    "---",
    "# 词元",
    "",
    "长上下文会消耗大量令牌，每行代码的令牌成本翻倍。",
    "认证依赖中心机构签发的令牌，应用使用访问令牌，登录后手动设置令牌。",
    "智能体互换名片；在策略（on-policy）纠正监督与在策略上重采样，离策略目标。",
    "奖励黑客、安全洗白、按扰动模式条件化的细化、一边赌一边学选择。",
    "控制流（$B_s$ 在策略内）不受影响。",
    "",
  ].join("\n"));
  const config = loadConfig(root);
  assert.ok(scanLibrary(root, config, false).findings.length > 0);
  scanLibrary(root, config, true);
  const text = fs.readFileSync(path.join(root, "concepts", "concept-token.md"), "utf8");
  assert.match(text, /消耗大量词元，每行代码的词元成本翻倍/);
  assert.match(text, /中心机构签发的令牌/);
  assert.match(text, /访问令牌/);
  assert.match(text, /手动设置令牌/);
  assert.match(text, /互换卡片/);
  assert.match(text, /同策略（on-policy）纠正监督与同策略重采样，异策略目标/);
  assert.match(text, /奖励作弊、安全粉饰、按扰动模式的细化、一边尝试一边学习选择/);
  assert.match(text, /在策略内/);
  assert.equal(scanLibrary(root, config, false).findings.length, 0);
});
