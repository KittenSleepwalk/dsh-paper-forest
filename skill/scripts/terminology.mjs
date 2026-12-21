#!/usr/bin/env node
// terminology.mjs — 翻译黑话体检与净化（概念名规范化 + 错误用词映射替换）
// 用法:
//   node scripts/terminology.mjs [--root <论文库根目录>]          只检查，有问题则退出码 1
//   node scripts/terminology.mjs [--root <论文库根目录>] --fix    检查并修复
//   node scripts/terminology.mjs [--root <论文库根目录>] --json   以 JSON 输出结果
//   node scripts/terminology.mjs [--root ...] --lookup "LLM token" --english "LLM token" --zh 词元 \
//        --candidates "词元,令牌" --forest R05-FISSION-GRPO --json
//        来源链查询：概念库 → Wiki百科 → web_search 多数表决；每查询一个途径写入论文配置
//   node scripts/terminology.mjs [--root ...] --review [--limit 5] [--no-network] --json
//        关键词触发审阅：从 Wiki百科等可信源查起，重点审查无 wikipedia 来源的概念
//
// 规则:
//   1. 概念节点的规范中文名（CANONICAL_TITLES）：保证 title / H1 / 树 pmeta 中的概念节点 name 一致；
//      节点名用「短名」（去掉末尾括号内的英文/别名）。
//   2. 错误用词映射（REPLACEMENTS）：把 AI 翻译黑话统一替换为标准中文术语，
//      覆盖 concepts、树骨架、pmeta、forest.json 与 source/*_zh.md；不修改英文原文。
//   3. 可选论文库根目录下的 terminology.json 覆盖规则：
//      { "concepts": { "concept-x": { "title": "...", "short": "..." } },
//        "replacements": [ { "from": "...", "to": "..." } ],
//        "glossary": [ { "english": "token", "chinese": "词元", "note": "LLM token；安全语义保留令牌" } ] }

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  collectConceptReview,
  formatLookupResult,
  isReviewKeyword,
  lookupTerminology,
  REVIEW_KEYWORDS,
  reviewConceptLibrary,
} from "./terminology-lookup.mjs";

export {
  collectConceptReview,
  isReviewKeyword,
  lookupTerminology,
  REVIEW_KEYWORDS,
  reviewConceptLibrary,
} from "./terminology-lookup.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SELF = fileURLToPath(import.meta.url);

/** 翻译黑话 → 标准中文术语（顺序敏感：长词、特例在前） */
export const REPLACEMENTS = [
  // taxonomy：分类学 → 分类体系（先长后短）
  ["分类学体系", "分类体系"],
  ["分类学", "分类体系"],
  // kappa 系数
  ["Cohen卡appa系数", "科恩卡帕系数"],
  ["Fleiss卡appa系数", "弗莱斯卡帕系数"],
  // holarchy 被误译为「整体论」（holism）
  ["整体论", "层级整体结构"],
  // context 相关
  ["上下文化的", "结合具体语境的"],
  // agent 相关
  ["无gold选择器", "无金标准选择器"],
  ["无gold", "无金标准"],
  ["残差流steering向量", "引导向量"],
  ["steering向量", "引导向量"],
  ["智能体名片", "智能体卡片"],
  ["代理可靠性", "智能体可靠性"],
  ["代理网络协议", "智能体网络协议"],
  ["多Agent", "多智能体"],
  // bandit
  ["赌博机", "多臂老虎机"],
  // physics-informed
  ["物理知情", "物理信息"],
  // logit bias
  ["注意力logit偏置", "注意力 Logit 偏置"],
  // on-policy
  ["在策略学习", "同策略学习"],
  ["在策略算法", "同策略算法"],
  ["在策略分布", "同策略分布"],
  ["在策略训练", "同策略训练"],
  ["在策略（on-policy）", "同策略（on-policy）"],
  ["在策略上重采样", "同策略重采样"],
  ["在策略重采样", "同策略重采样"],
  ["在策略错误分布", "同策略错误分布"],
  ["在策略近似", "同策略近似"],
  ["在策略的纠正经验", "同策略的纠正经验"],
  ['"在策略"指', '"同策略"指'],
  ["在策略监督", "同策略监督"],
  ["离策略", "异策略"],
  // reward hacking
  ["奖励黑客", "奖励作弊"],
  // Agent Card 的「名片」隐喻
  ["名片", "卡片"],
  // condition on / conditioned
  ["进行条件化", "设定条件"],
  ["查询条件化的子架构", "以查询为条件的子架构"],
  ["查询条件化子架构采样", "以查询为条件的子架构采样"],
  ["条件化的子架构", "条件子架构"],
  ["条件化对象", "条件对象"],
  ["二阶马尔可夫条件化转移", "二阶马尔可夫条件转移"],
  ["按扰动模式条件化的细化", "按扰动模式的细化"],
  ["对池能力的显式条件化", "以池能力为显式条件"],
  // contextual bandit 的口语化表述
  ["一边赌一边学选择", "一边尝试一边学习选择"],
  // safety washing
  ["安全洗白", "安全粉饰"],
  // position bias
  ["顺序偏置", "位置偏置"],
  // token 术语统一（保留英文 Token 作为对照，不出现「令牌」）
  ["工具调用令牌", "工具调用词元"],
  ["调用令牌", "调用词元"],
  ["拒绝令牌", "拒绝词元"],
  ["Token 成本", "词元成本"],
  ["Token成本", "词元成本"],
  ["Token级损失", "词元级损失"],
  ["Token树验证", "词元树验证"],
  ["峰值 token 数", "峰值词元数"],
  // 规范拼写
  ["flashattention", "FlashAttention"],
  ["pagedattention", "PagedAttention"],
];

/** 规范概念名：中文在前，英文/缩写放在全角括号里；节点短名自动去掉末尾括号 */
export const CANONICAL_TITLES = {
  "concept-attention": "注意力机制（Attention）",
  "concept-attention-logit-bias": "注意力 Logit 偏置（Attention-Logit Bias）",
  "concept-batching": "批处理（Batching）",
  "concept-beam-search": "束搜索（Beam Search）",
  "concept-blockchain": "区块链（Blockchain）",
  "concept-clustering": "聚类分析（Clustering）",
  "concept-consensus": "共识机制（Consensus）",
  "concept-data-parallelism": "数据并行（Data Parallelism）",
  "concept-edge-cloud": "云边协同（Edge-Cloud）",
  "concept-encoder-decoder": "编码器-解码器架构（Encoder-Decoder）",
  "concept-feed-forward-network": "前馈神经网络（Feed-Forward Network）",
  "concept-knowledge-distillation": "知识蒸馏（Knowledge Distillation）",
  "concept-label-smoothing": "标签平滑（Label Smoothing）",
  "concept-layer-normalization": "层归一化（Layer Normalization）",
  "concept-model-parallelism": "模型并行（Model Parallelism）",
  "concept-moe": "混合专家模型（Mixture of Experts, MoE）",
  "concept-multi-head-attention": "多头注意力（Multi-Head Attention）",
  "concept-positional-encoding": "位置编码（Positional Encoding）",
  "concept-positionwise-ffn": "逐位置前馈网络（Position-wise Feed-Forward Network）",
  "concept-pruning": "剪枝（Pruning）",
  "concept-quantization": "量化（Quantization）",
  "concept-reputation": "声誉（Reputation）",
  "concept-residual-connection": "残差连接（Residual Connection）",
  "concept-scaled-dot-product-attention": "缩放点积注意力（Scaled Dot-Product Attention）",
  "concept-self-attention": "自注意力（Self-Attention）",
  "concept-speculative-decoding": "推测解码（Speculative Decoding）",
  "concept-supply-chain": "供应链（Supply Chain）",
  "concept-tensor-parallelism": "张量并行（Tensor Parallelism）",
  "concept-token-reduction": "词元削减（Token Reduction）",
  "concept-transformer": "Transformer 模型（Transformer）",
  "concept-gold-free-selector": "无金标准选择器（Gold-Free Selector）",
  "concept-steering-vector": "引导向量（Steering Vector）",
  "concept-agent-card": "智能体卡片（Agent Card）",
  "concept-agent-reliability": "智能体可靠性（Agent Reliability）",
  "concept-anp": "智能体网络协议（ANP, Agent Network Protocol）",
  "concept-agent-communication-protocol": "智能体通信协议（ACP, Agent Communication Protocol）",
  "concept-agent-network-protocol": "智能体网络协议（ANP, Agent Network Protocol）",
  "concept-contextual-bandit": "上下文多臂老虎机（Contextual Bandit）",
  "concept-holarchy": "层级整体结构（Holarchy）",
  "concept-on-policy": "同策略学习（On-Policy）",
  "concept-physics-informed-neural-network": "物理信息神经网络（Physics-Informed Neural Network）",
  "concept-mast-failure-taxonomy": "MAST 失败分类体系（MAST Failure Taxonomy）",
  "concept-error-taxonomy": "错误分类体系（Error Taxonomy）",
  "concept-ai-agent": "AI 智能体（AI Agent）",
  "concept-foundation-model": "基础模型（Foundation Model）",
  "concept-business-process-automation": "业务流程自动化（Business Process Automation）",
  "concept-computer-use": "计算机操作（Computer Use）",
  "concept-agentic-coding-tool": "智能体编程工具（Agentic Coding Tool）",
  "concept-software-engineering-agent": "软件工程智能体（Software Engineering Agent）",
  "concept-maturity-level": "成熟度等级（Maturity Level）",
  "concept-model-compression": "模型压缩（Model Compression）",
  "concept-multi-agent": "多智能体系统（Multi-Agent System）",
  "concept-agent-roi-claim": "智能体投资回报主张（Agent ROI Claim）",
  "concept-kv-cache": "KV 缓存（KV Cache）",
  "concept-tool-call-token": "工具调用词元（Tool-call Token）",
  "concept-refusal-token": "拒绝词元（Refusal Token）",
  "concept-token-cost": "词元成本（Token Cost）",
  "concept-token-level-loss": "词元级损失（Token-Level Loss）",
  "concept-token-tree": "词元树验证（Token Tree）",
  "concept-peak-tokens": "峰值词元数（Peak Tokens）",
  "concept-system-prompt": "系统提示词（System Prompt）",
  "concept-server-sent-events": "服务器发送事件（Server-Sent Events, SSE）",
  "concept-position-bias": "位置偏置（Position Bias）",
  "concept-cohens-kappa": "科恩卡帕系数（Cohen's Kappa）",
  "concept-fleiss-kappa": "弗莱斯卡帕系数（Fleiss' Kappa）",
  "concept-pagedattention": "分页注意力（PagedAttention）",
  "concept-flashattention": "FlashAttention",
  "concept-bp-neural-network": "BP 神经网络（Backpropagation Neural Network）",
  "concept-dpo": "直接偏好优化（DPO, Direct Preference Optimization）",
  "concept-aaif": "智能体 AI 基金会（AAIF, Agentic AI Foundation）",
  "concept-agentic-ai-foundation": "智能体 AI 基金会（AAIF, Agentic AI Foundation）",
  "concept-tir": "工具集成推理（TIR, Tool-Integrated Reasoning）",
  "concept-reasoning-inception": "推理植入（REIN, Reasoning Inception）",
};

const SKIP_DIRS = new Set([".git", "node_modules", ".build", "images", "dist", "incoming", "outputs", ".cache"]);
const SKIP_LINE = /^\s*("?(?:id|path|address|source|url|href|file|image)"?\s*:)/i;

function escapeRegExp(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function jsonInner(value) {
  return JSON.stringify(String(value)).slice(1, -1);
}

/** 概念短名：去掉标题末尾括号里的英文/别名 */
export function shortTitle(title) {
  const text = String(title ?? "").trim();
  const short = text.replace(/\s*[（(][^（）()]*[）)]\s*$/, "").trim();
  return short || text;
}

const CJK_RE = /[\u4e00-\u9fff]/;

/**
 * 概念标题卫生化（对所有概念生效，不依赖人工词表）：
 *  1. 含中文的标题统一使用全角括号；
 *  2. 英文在前、中文在后的「X（中文）」调整为「中文（X）」；
 *  3. 去掉括号前多余空格，并在中文与英文/数字相邻处补空格；
 *  4. 保留连字符写法（L-光滑性、GPT-4o）与纯英文标题原样。
 */
export function normalizeTitle(title) {
  let text = String(title ?? "").trim();
  if (!text) return text;
  if (CJK_RE.test(text)) {
    text = text.replace(/\(/g, "（").replace(/\)/g, "）");
  }
  const tail = text.match(/^([^（）]*?)（([^（）]*)）\s*$/);
  if (tail) {
    const prefix = tail[1].trim();
    const inside = tail[2].trim();
    if (prefix && !CJK_RE.test(prefix) && CJK_RE.test(inside)) {
      text = `${inside}（${prefix}）`;
    }
  }
  text = text.replace(/\s+（/g, "（");
  text = text.replace(/([A-Za-z0-9])([\u4e00-\u9fff])/g, "$1 $2");
  text = text.replace(/([\u4e00-\u9fff])([A-Za-z0-9])/g, "$1 $2");
  return text;
}

function unquoteValue(value) {
  let v = String(value ?? "").trim();
  if (v.length >= 2 && ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'")))) {
    const quote = v[0];
    v = v.slice(1, -1);
    v = quote === '"' ? v.replace(/\\"/g, '"') : v.replace(/''/g, "'");
  }
  return v;
}

function parseFrontmatter(lines) {
  if (!lines.length || lines[0].trim() !== "---") return null;
  let end = -1;
  for (let i = 1; i < lines.length; i += 1) {
    if (lines[i].trim() === "---") {
      end = i;
      break;
    }
  }
  if (end < 0) return null;
  const field = (key) => {
    const re = new RegExp(`^${key}\\s*:\\s*(.*)$`);
    for (let i = 1; i < end; i += 1) {
      const m = lines[i].replace(/\r$/, "").match(re);
      if (m) return { index: i, value: unquoteValue(m[1]) };
    }
    return null;
  };
  return { end, field };
}

function walkNodes(node, visit) {
  if (!node || typeof node !== "object") return;
  if (Array.isArray(node)) {
    for (const item of node) walkNodes(item, visit);
    return;
  }
  visit(node);
  if (Array.isArray(node.children)) for (const child of node.children) walkNodes(child, visit);
}

function lineOf(text, needle) {
  const index = text.indexOf(needle);
  if (index < 0) return 1;
  return text.slice(0, index).split("\n").length;
}

export function loadConfig(root) {
  const replacements = REPLACEMENTS.map(([from, to]) => ({ from, to }));
  const titles = {};
  const glossary = [];
  for (const [id, title] of Object.entries(CANONICAL_TITLES)) {
    titles[id] = { title, short: shortTitle(title) };
  }
  const warnings = [];
  const overlayPath = path.join(root, "terminology.json");
  if (fs.existsSync(overlayPath)) {
    try {
      const data = JSON.parse(fs.readFileSync(overlayPath, "utf8"));
      if (Array.isArray(data.replacements)) {
        const extra = [];
        for (const item of data.replacements) {
          if (item && typeof item.from === "string" && typeof item.to === "string" && item.from && item.from !== item.to) {
            extra.push({ from: item.from, to: item.to });
          }
        }
        replacements.unshift(...extra);
      }
      if (data.concepts && typeof data.concepts === "object") {
        for (const [id, value] of Object.entries(data.concepts)) {
          if (typeof value === "string" && value.trim()) {
            titles[id] = { title: value.trim(), short: shortTitle(value) };
          } else if (value && typeof value.title === "string" && value.title.trim()) {
            const title = value.title.trim();
            titles[id] = {
              title,
              short: typeof value.short === "string" && value.short.trim() ? value.short.trim() : shortTitle(title),
            };
          }
        }
      }
      if (Array.isArray(data.glossary)) {
        for (const item of data.glossary) {
          if (!item || typeof item !== "object") continue;
          const english = typeof item.english === "string" ? item.english.trim() : typeof item.en === "string" ? item.en.trim() : "";
          const chinese = typeof item.chinese === "string" ? item.chinese.trim() : typeof item.zh === "string" ? item.zh.trim() : "";
          if (english && chinese) {
            glossary.push({
              english,
              chinese,
              note: typeof item.note === "string" ? item.note.trim() : "",
              source: typeof item.source === "string" ? item.source.trim() : "",
            });
          }
        }
      }
    } catch (error) {
      warnings.push(`terminology.json 解析失败，已忽略：${error.message}`);
    }
  }
  return { replacements, titles, glossary, warnings };
}

function isScannedFile(rel, name) {
  if (name.endsWith(".pmeta")) return true;
  if (name.endsWith(".forest.json")) return true;
  if (!name.endsWith(".md") || name === "_index.md") return false;
  const posix = rel.split(path.sep).join("/");
  if (posix.startsWith("concepts/")) return true;
  if (posix.startsWith("trees/") || posix.includes("/trees/")) return true;
  if (name.endsWith("_zh.md")) return true;
  return false;
}

export function collectFiles(root) {
  const files = [];
  const walk = (dir, relDir) => {
    let entries = [];
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }
    entries.sort((a, b) => a.name.localeCompare(b.name));
    for (const entry of entries) {
      if (entry.name.startsWith(".") && entry.isDirectory()) continue;
      const full = path.join(dir, entry.name);
      const rel = relDir ? path.join(relDir, entry.name) : entry.name;
      if (entry.isDirectory()) {
        if (SKIP_DIRS.has(entry.name)) continue;
        walk(full, rel);
      } else if (isScannedFile(rel, entry.name)) {
        files.push({ file: full, rel: rel.split(path.sep).join("/") });
      }
    }
  };
  walk(root, "");
  return files;
}

function applyReplacements(text, isMd, replacements) {
  const lines = text.split("\n");
  const issues = [];
  let inFence = false;
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    const cr = line.endsWith("\r");
    const content = cr ? line.slice(0, -1) : line;
    if (isMd) {
      const trimmed = content.trim();
      if (trimmed.startsWith("```") || trimmed.startsWith("~~~")) {
        inFence = !inFence;
        continue;
      }
      if (inFence) continue;
    }
    if (!content || SKIP_LINE.test(content)) continue;
    let work = content;
    for (const pair of replacements) {
      if (!pair.from || pair.from === pair.to || !work.includes(pair.from)) continue;
      const count = work.split(pair.from).length - 1;
      work = work.split(pair.from).join(pair.to);
      issues.push({
        code: "TERM_JARGON",
        line: i + 1,
        message: `黑话替换：${pair.from} → ${pair.to}${count > 1 ? `（${count} 处）` : ""}`,
      });
    }
    // 通用「令牌」→「词元」：仅处理 LLM token 语义；访问令牌/认证令牌/会话令牌/签发的令牌等安全语义保留。
    if (work.includes("令牌")) {
      let count = 0;
      const beforeRule = work;
      work = work.replace(/令牌/g, (match, offset, whole) => {
        const before = whole.slice(Math.max(0, offset - 14), offset);
        if (/(访问|认证|会话|取消|安全|刷新|授权|签发|设置|登录|凭证|身份|Bearer|bearer|OAuth|oauth|API|api)(?:的)?\s*$/.test(before)) {
          return match;
        }
        count += 1;
        return "词元";
      });
      if (work !== beforeRule) {
        issues.push({
          code: "TERM_JARGON",
          line: i + 1,
          message: `黑话替换：令牌 → 词元${count > 1 ? `（${count} 处）` : ""}`,
        });
      }
    }
    if (work !== content) lines[i] = work + (cr ? "\r" : "");
  }
  return { text: lines.join("\n"), issues };
}

function renameConceptNode(text, id, to) {
  const eid = escapeRegExp(jsonInner(id));
  const eto = jsonInner(to);
  const name = '((?:\\\\.|[^"\\\\])*)';
  // 常见格式：id 在前、name 紧随其后
  let re = new RegExp(`("id"\\s*:\\s*"${eid}"\\s*,\\s*"name"\\s*:\\s*")${name}(")`);
  let out = text.replace(re, (_m, head, _old, tail) => head + eto + tail);
  if (out !== text) return out;
  // 兼容 name 在前、id 紧随其后
  re = new RegExp(`("name"\\s*:\\s*")${name}("\\s*,\\s*"id"\\s*:\\s*"${eid}")`);
  return text.replace(re, (_m, head, _old, tail) => head + eto + tail);
}

function countByCode(findings) {
  const counts = {};
  for (const item of findings) counts[item.code] = (counts[item.code] ?? 0) + 1;
  return counts;
}

export function scanLibrary(root, config, fix = false) {
  const files = collectFiles(root);
  const findings = [];
  let filesChanged = 0;

  // 预扫描概念文件：收集每个概念规范化后的标题与短名，供 H1/pmeta 节点名同步使用。
  const resolvedTitles = new Map();
  for (const { file, rel } of files) {
    if (!file.endsWith(".md") || !rel.startsWith("concepts/")) continue;
    const raw = fs.readFileSync(file, "utf8");
    const lines = raw.split("\n");
    const fm = parseFrontmatter(lines);
    if (!fm) continue;
    const idField = fm.field("id");
    const id = idField?.value || path.basename(file, ".md");
    const titleField = fm.field("title");
    if (!id) continue;
    const explicit = config.titles[id];
    const currentTitle = titleField?.value ?? "";
    const desiredTitle = explicit ? explicit.title : currentTitle ? normalizeTitle(currentTitle) : "";
    if (desiredTitle) {
      resolvedTitles.set(id, {
        title: desiredTitle,
        short: explicit?.short ?? shortTitle(desiredTitle),
        oldTitle: currentTitle,
        explicit: Boolean(explicit),
      });
    }
  }
  for (const [id, value] of Object.entries(config.titles)) {
    if (!resolvedTitles.has(id)) resolvedTitles.set(id, { ...value, oldTitle: "", explicit: true });
  }

  for (const { file, rel } of files) {
    const raw = fs.readFileSync(file, "utf8");
    const isMd = file.endsWith(".md");
    const replaced = applyReplacements(raw, isMd, config.replacements);
    const issues = replaced.issues.map((issue) => ({ ...issue, file: rel }));
    let out = replaced.text;

    // 概念文件：规范化 title 与首个 H1
    if (isMd && rel.startsWith("concepts/")) {
      const lines = out.split("\n");
      const fm = parseFrontmatter(lines);
      if (fm) {
        const idField = fm.field("id");
        const id = idField?.value || path.basename(file, ".md");
        const canonical = resolvedTitles.get(id);
        if (canonical) {
          const titleField = fm.field("title");
          if (titleField && titleField.value !== canonical.title) {
            issues.push({
              code: "CONCEPT_TITLE",
              file: rel,
              line: titleField.index + 1,
              message: `概念名规范化：${titleField.value} → ${canonical.title}（${id}）`,
            });
              if (fix) {
                const cr = lines[titleField.index].endsWith("\r") ? "\r" : "";
                lines[titleField.index] = `title: ${JSON.stringify(canonical.title)}${cr}`;
            }
          }
          let headingIndex = -1;
          for (let i = fm.end + 1; i < lines.length; i += 1) {
            if (/^#\s+/.test(lines[i])) {
              headingIndex = i;
              break;
            }
          }
          if (headingIndex >= 0) {
            const cr = lines[headingIndex].endsWith("\r") ? "\r" : "";
            const current = lines[headingIndex].replace(/\r$/, "").replace(/^#\s+/, "").trim();
            // 人工词表条目强制与 title 完全一致；自动规范化只做标题卫生化，
            // 不强行把英文别名塞进本来就简洁的中文 H1；纯英文 H1 则回落到中文短名。
            let desiredHeading = canonical.title;
            if (!canonical.explicit) {
              desiredHeading = normalizeTitle(current) || current;
              if (!CJK_RE.test(desiredHeading) && CJK_RE.test(canonical.title)) {
                desiredHeading = canonical.short || canonical.title;
              }
            }
            if (current !== desiredHeading) {
              issues.push({
                code: "CONCEPT_HEADING",
                file: rel,
                line: headingIndex + 1,
                message: `概念 H1 规范化：${current} → ${desiredHeading}（${id}）`,
              });
              if (fix) lines[headingIndex] = `# ${desiredHeading}${cr}`;
            }
          }
          if (fix) out = lines.join("\n");
        }
      }
    }

    // 树 pmeta：概念节点 name 同步为规范短名
    if (file.endsWith(".pmeta")) {
      let data = null;
      try {
        data = JSON.parse(out);
      } catch (error) {
        issues.push({ code: "JSON_PARSE", file: rel, line: 1, message: `pmeta JSON 解析失败：${error.message}` });
      }
      if (data) {
        const mismatches = [];
        walkNodes(data.root ?? data, (node) => {
          const canonical = node.id && resolvedTitles.get(node.id);
          if (!canonical) return;
          // 人工词表条目强制使用规范短名；自动规范化的概念只做名称卫生化，
          // 不把用户/作者已有的简洁中文节点名强制改成缩写或长标题。
          let desired = canonical.short;
          if (!canonical.explicit) {
            if (node.name === canonical.oldTitle || node.name === canonical.title) desired = canonical.short;
            else desired = normalizeTitle(node.name ?? "");
          }
          if (desired && node.name !== desired) {
            mismatches.push({ id: node.id, from: node.name, to: desired });
          }
        });
        if (mismatches.length) {
          for (const mm of mismatches) {
            issues.push({
              code: "NODE_NAME",
              file: rel,
              line: lineOf(out, `"${mm.id}"`),
              message: `节点名称规范化：${mm.from} → ${mm.to}（${mm.id}）`,
            });
          }
          if (fix) {
            for (const mm of mismatches) out = renameConceptNode(out, mm.id, mm.to);
            let ok = false;
            try {
              const check = JSON.parse(out);
              ok = true;
              walkNodes(check.root ?? check, (node) => {
                const canonical = node.id && resolvedTitles.get(node.id);
                if (!canonical) return;
                let desired = canonical.short;
                if (!canonical.explicit) {
                  if (node.name === canonical.oldTitle || node.name === canonical.title) desired = canonical.short;
                  else desired = normalizeTitle(node.name ?? "");
                }
                if (desired && node.name !== desired) ok = false;
              });
            } catch {
              ok = false;
            }
            if (!ok) {
              walkNodes(data.root ?? data, (node) => {
                const canonical = node.id && resolvedTitles.get(node.id);
                if (!canonical) return;
                if (canonical.explicit) node.name = canonical.short;
                else if (node.name === canonical.oldTitle || node.name === canonical.title) node.name = canonical.short;
                else node.name = normalizeTitle(node.name ?? "");
              });
              out = `${JSON.stringify(data, null, 2)}${raw.endsWith("\n") ? "\n" : ""}`;
            }
          }
        }
      }
    }

    if (issues.length) findings.push(...issues);
    if (fix && out !== raw) {
      fs.writeFileSync(file, out, "utf8");
      filesChanged += 1;
    }
  }

  return { filesScanned: files.length, filesChanged, findings, counts: countByCode(findings) };
}

function formatHuman(payload) {
  const lines = [];
  const counts = payload.counts ?? {};
  const countText = Object.entries(counts)
    .map(([code, n]) => `${code} ${n}`)
    .join("、");
  if (payload.fixed) {
    lines.push(
      `术语体检（已修复）：扫描 ${payload.filesScanned} 个文件，修改 ${payload.filesChanged} 个文件，修复 ${payload.fixedCount} 处${
        countText ? `（${countText}）` : ""
      }；剩余 ${payload.findings.length} 处`,
    );
  } else {
    lines.push(
      `术语体检：扫描 ${payload.filesScanned} 个文件，发现 ${payload.findings.length} 处问题${countText ? `（${countText}）` : ""}`,
    );
  }
  for (const warning of payload.warnings ?? []) lines.push(`  [warn] ${warning}`);
  const max = 150;
  for (const item of payload.findings.slice(0, max)) {
    lines.push(`  - ${item.file}:${item.line} ${item.message}`);
  }
  if (payload.findings.length > max) lines.push(`  … 其余 ${payload.findings.length - max} 处从略（用 --json 查看全部）`);
  return lines.join("\n");
}

async function main() {
  const args = process.argv.slice(2);
  const rootArg = (() => {
    const index = args.indexOf("--root");
    return index >= 0 ? args[index + 1] : "";
  })();
  const root = path.resolve(rootArg || process.env.PAPER_FOREST_ROOT || path.resolve(__dirname, ".."));
  const fix = args.includes("--fix");
  const json = args.includes("--json");
  const config = loadConfig(root);

  // 来源链查询 / 审阅模式（不执行全库体检）
  const lookupIndex = args.indexOf("--lookup");
  const review = args.includes("--review");
  if (lookupIndex >= 0 || review) {
    const value = (name) => {
      const index = args.indexOf(name);
      return index >= 0 ? args[index + 1] : undefined;
    };
    const splitList = (raw) =>
      String(raw ?? "")
        .split(/[,，]/)
        .map((item) => item.trim())
        .filter(Boolean);
    let webResults;
    const webJson = value("--web-json");
    if (webJson) {
      try {
        webResults = JSON.parse(fs.readFileSync(webJson, "utf8"));
      } catch (error) {
        process.stderr.write(`--web-json 解析失败：${error.message}\n`);
        process.exitCode = 1;
        return;
      }
    }
    const options = {
      term: lookupIndex >= 0 ? args[lookupIndex + 1] : undefined,
      english: value("--english"),
      zhHint: value("--zh"),
      context: value("--context"),
      forestId: value("--forest"),
      conceptId: value("--concept"),
      sourceOrder: value("--source-order") ? splitList(value("--source-order")) : undefined,
      candidates: value("--candidates") ? splitList(value("--candidates")) : undefined,
      webResults,
      noNetwork: args.includes("--no-network"),
      timeoutMs: value("--timeout") ? Number(value("--timeout")) : undefined,
      limit: value("--limit") ? Number(value("--limit")) : undefined,
      ids: value("--ids") ? splitList(value("--ids")) : undefined,
      config,
    };
    const result = review ? await reviewConceptLibrary(root, options) : await lookupTerminology(root, options);
    const payload = { ...result, warnings: config.warnings };
    if (json) process.stdout.write(`${JSON.stringify(payload, null, 2)}\n`);
    else process.stdout.write(`${formatLookupResult(payload)}\n`);
    process.exitCode = payload.ok ? 0 : 1;
    return;
  }

  const first = scanLibrary(root, config, fix);
  let result = first;
  if (fix) {
    const second = scanLibrary(root, config, false);
    result = {
      ...first,
      findings: second.findings,
      remainingCounts: second.counts,
      fixedCount: first.findings.length,
    };
  }
  const payload = {
    ok: result.findings.length === 0,
    root,
    fixed: fix,
    filesScanned: result.filesScanned,
    filesChanged: fix ? result.filesChanged : 0,
    fixedCount: fix ? result.fixedCount : 0,
    counts: result.counts,
    findings: result.findings,
    warnings: config.warnings,
  };
  if (fix) payload.remainingCounts = result.remainingCounts;
  if (json) {
    process.stdout.write(`${JSON.stringify(payload, null, 2)}\n`);
  } else {
    process.stdout.write(`${formatHuman(payload)}\n`);
  }
  process.exitCode = payload.ok ? 0 : 1;
}

if (process.argv[1] && path.resolve(process.argv[1]) === SELF) {
  main().catch((error) => {
    process.stderr.write(`terminology.mjs 运行失败：${error?.stack || error}\n`);
    process.exitCode = 1;
  });
}
