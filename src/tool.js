import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { dirname, join, relative } from "node:path";
import { PANEL_ID, SKILL_NAME, TOOL_NAME, asString, isObject, resolveInside, truncate } from "./shared.js";
import { isReviewKeyword } from "../skill/scripts/terminology-lookup.mjs";
import { parseFrontmatter } from "./data.js";

const ACTIONS = [
  "status",
  "list",
  "outline",
  "read",
  "search",
  "refs",
  "validate",
  "audit",
  "terminology",
  "where",
  "open",
  "write_init",
  "write_tree",
  "write_node",
  "write_concept",
  "write_refs",
];
const WRITE_ACTIONS = new Set(["write_init", "write_tree", "write_node", "write_concept", "write_refs"]);

function text(value) {
  return [{ type: "text", text: truncate(typeof value === "string" ? value : JSON.stringify(value, null, 2), 14000) }];
}

function panelHash(args) {
  const scope = String(args.scope ?? "") === "writing" ? "writing/" : "";
  const forestId = String(args.forestId ?? "").trim();
  const treeId = String(args.treeId ?? "").trim();
  const nodeId = String(args.nodeId ?? "").trim();
  if (!forestId) return `#/${scope}`;
  if (nodeId && treeId)
    return `#/${scope}paper/${encodeURIComponent(forestId)}/tree/${encodeURIComponent(treeId)}/node/${encodeURIComponent(nodeId)}`;
  if (treeId) return `#/${scope}paper/${encodeURIComponent(forestId)}/tree/${encodeURIComponent(treeId)}`;
  return `#/${scope}paper/${encodeURIComponent(forestId)}`;
}

function normalizeStores(stores) {
  if (stores && typeof stores.ready === "function") return { library: stores, writing: null };
  return { library: stores?.library ?? null, writing: stores?.writing ?? null };
}

function safeSegment(value) {
  const text = asString(value).trim();
  if (!text || text.includes("/") || text.includes("\\") || text.includes("..") || text.startsWith(".")) return "";
  return text;
}

function sanitizeSlug(value) {
  return asString(value)
    .trim()
    .replace(/[^A-Za-z0-9._-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^[-._]+|[-._]+$/g, "");
}

function writeTextFile(file, content) {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, String(content).replace(/\r\n/g, "\n"), "utf8");
}

function writeJsonFile(file, data) {
  writeTextFile(file, `${JSON.stringify(data, null, 2)}\n`);
}

function yamlQuote(value) {
  const text = String(value ?? "").replace(/\r?\n/g, " ").replace(/"/g, '\\"');
  return `"${text}"`;
}

export function createPaperForestTool(stores, paths) {
  const { library: libraryStore, writing: writingStore } = normalizeStores(stores);
  const writingRoot = () => (writingStore ? writingStore.root() : "");

  const ensureWritingRoot = () => {
    const root = writingRoot();
    if (!root) throw new Error("论文写作区根目录不可用：请先在设置中配置论文库根目录");
    mkdirSync(join(root, "references", "researches"), { recursive: true });
    mkdirSync(join(root, "references", "surveys"), { recursive: true });
    mkdirSync(join(root, "concepts"), { recursive: true });
    const dirsFile = join(root, "dirs.json");
    if (!existsSync(dirsFile)) {
      writeJsonFile(dirsFile, {
        version: 1,
        roots: [
          { path: "references/researches", origin: "default" },
          { path: "references/surveys", origin: "default" },
        ],
      });
    }
    return root;
  };

  const locateForest = (forestId) => {
    const root = ensureWritingRoot();
    const id = asString(forestId).trim();
    if (!safeSegment(id)) throw new Error(`forestId 非法：${forestId}`);
    for (const group of ["researches", "surveys"]) {
      const relDir = `references/${group}/${id}`;
      const dir = resolveInside(root, relDir);
      if (!dir || !existsSync(dir) || !statSync(dir).isDirectory()) continue;
      const jsonName = `${id}.forest.json`;
      const forestFile = join(dir, jsonName);
      const fallback = existsSync(forestFile)
        ? forestFile
        : null;
      if (!fallback) continue;
      const data = JSON.parse(readFileSync(fallback, "utf8"));
      const kind = data?.details?.type === "survey" || group === "surveys" ? "survey" : "research";
      return { root, group, dir, forestFile, data, kind, id };
    }
    throw new Error(`写作区找不到森林：${id}`);
  };

  const nextWritingId = (kind, slug) => {
    const root = ensureWritingRoot();
    const prefix = kind === "survey" ? "MS" : "MR";
    const group = kind === "survey" ? "surveys" : "researches";
    const base = join(root, "references", group);
    let max = 0;
    for (const name of readdirSync(base)) {
      const match = name.match(new RegExp(`^${prefix}(\\d+)-`));
      if (match) max = Math.max(max, Number(match[1]) || 0);
    }
    const number = String(max + 1).padStart(2, "0");
    return `${prefix}${number}-${slug || "Draft"}`;
  };

  const formatSources = (sources) => {
    if (!Array.isArray(sources) || sources.length === 0) return "";
    const lines = ["sources:"];
    for (const source of sources) {
      if (isObject(source)) {
        const parts = [];
        for (const key of ["paper", "content", "path"]) {
          if (source[key] != null) parts.push(`${key}: ${yamlQuote(source[key])}`);
        }
        lines.push(`  - { ${parts.join(", ")} }`);
      } else {
        lines.push(`  - ${yamlQuote(source)}`);
      }
    }
    return `${lines.join("\n")}\n`;
  };

  const formatLinks = (links) => {
    if (!Array.isArray(links) || links.length === 0) return "";
    const lines = ["links:"];
    for (const link of links) {
      if (isObject(link)) {
        const parts = [];
        for (const key of ["with", "relation", "detail"]) {
          if (link[key] != null) parts.push(`${key}: ${yamlQuote(link[key])}`);
        }
        lines.push(`  - { ${parts.join(", ")} }`);
      } else {
        lines.push(`  - ${yamlQuote(link)}`);
      }
    }
    return `${lines.join("\n")}\n`;
  };

  const normalizeStatus = (value) => (asString(value).trim() === "verified" ? "verified" : "draft");

  const normalizeRefs = (value) => {
    const seen = new Set();
    const result = [];
    for (const item of Array.isArray(value) ? value : []) {
      const ref = asString(item).trim();
      if (!ref || seen.has(ref)) continue;
      seen.add(ref);
      result.push(ref);
    }
    return result;
  };

  const SKELETON_KNOWN_KEYS = new Set([
    "id",
    "type",
    "title",
    "tag",
    "summary",
    "status",
    "confidence",
    "anchor",
    "refs",
    "sources",
  ]);

  const formatSkeletonFrontmatter = (fields) => {
    const lines = ["---"];
    lines.push(`id: ${fields.id}`);
    lines.push("type: skeleton");
    lines.push(`title: ${yamlQuote(fields.title)}`);
    lines.push(`tag: ${yamlQuote(fields.tag)}`);
    lines.push(`summary: ${yamlQuote(fields.summary)}`);
    lines.push(`status: ${normalizeStatus(fields.status)}`);
    for (const key of ["confidence", "anchor"]) {
      const value = asString(fields[key]).trim();
      if (value) lines.push(`${key}: ${yamlQuote(value)}`);
    }
    const refs = normalizeRefs(fields.refs);
    if (refs.length) {
      lines.push("refs:");
      for (const ref of refs) lines.push(`  - ${yamlQuote(ref)}`);
    }
    for (const [key, value] of Object.entries(fields.extra ?? {})) {
      if (SKELETON_KNOWN_KEYS.has(key)) continue;
      if (value == null) continue;
      if (Array.isArray(value)) {
        const items = value.filter((item) => item != null && String(item).trim() !== "");
        if (!items.length) continue;
        lines.push(`${key}:`);
        for (const item of items) {
          if (isObject(item)) {
            const parts = [];
            for (const [itemKey, itemValue] of Object.entries(item)) {
              if (itemValue != null) parts.push(`${itemKey}: ${yamlQuote(itemValue)}`);
            }
            lines.push(`  - { ${parts.join(", ")} }`);
          } else {
            lines.push(`  - ${yamlQuote(item)}`);
          }
        }
      } else if (!isObject(value)) {
        const text = asString(value).trim();
        if (text) lines.push(`${key}: ${yamlQuote(text)}`);
      }
    }
    const sourcesYaml = formatSources(fields.sources).trimEnd();
    if (sourcesYaml) lines.push(sourcesYaml);
    lines.push("---");
    return `${lines.join("\n")}\n`;
  };

  const upsertTreeEntry = (forest, treeId, title, address) => {
    const entry = { id: treeId, title, address };
    if (forest.kind === "survey") {
      let trees = forest.data.trees;
      if (!isObject(trees) || Array.isArray(trees)) trees = { slave: [] };
      if (treeId === "master") {
        trees.master = entry;
      } else {
        const slaves = Array.isArray(trees.slave) ? trees.slave : [];
        const existing = slaves.find((item) => (typeof item === "string" ? item : item?.id) === treeId);
        if (existing !== undefined) {
          const index = slaves.indexOf(existing);
          slaves[index] = entry;
        } else {
          slaves.push(entry);
        }
        trees.slave = slaves;
      }
      forest.data.trees = trees;
    } else {
      let trees = Array.isArray(forest.data.trees) ? forest.data.trees : [];
      const existingIndex = trees.findIndex((item) => (typeof item === "string" ? item : item?.id) === treeId);
      if (existingIndex >= 0) trees[existingIndex] = entry;
      else trees.push(entry);
      forest.data.trees = trees;
    }
    writeJsonFile(forest.forestFile, forest.data);
  };

  const ensureSurveyAgents = (forest) => {
    const file = join(forest.dir, "agents.json");
    let reg = null;
    if (existsSync(file)) {
      try {
        reg = JSON.parse(readFileSync(file, "utf8"));
      } catch {
        reg = null;
      }
    }
    if (!isObject(reg)) reg = { version: 1, root: { name: forest.id, role: "survey", state: "writing" }, children: [] };
    if (!isObject(reg.root) || !reg.root.role) reg.root = { name: forest.id, role: "survey", state: "writing" };
    if (!Array.isArray(reg.children)) reg.children = [];
    return { file, reg };
  };

  const upsertClassification = (forest, treeId, title) => {
    const { file, reg } = ensureSurveyAgents(forest);
    const existing = reg.children.find(
      (item) => item?.role === "classification" && (item.treeId === treeId || item.name === title)
    );
    const taken = new Set(reg.children.filter((item) => item !== existing).map((item) => item?.name));
    let name = existing?.name || `${title}（${treeId}）`;
    if (taken.has(name)) name = `${name} · ${treeId}`;
    const entry = { ...(existing ?? {}), name, role: "classification", state: "writing", treeId, title };
    if (existing) Object.assign(existing, entry);
    else reg.children.push(entry);
    writeJsonFile(file, reg);
  };

  const writeConceptFile = (args) => {
    const root = ensureWritingRoot();
    const id = asString(args.conceptId ?? args.id).trim();
    if (!/^concept-[a-z0-9][a-z0-9._-]*$/i.test(id)) throw new Error(`概念 id 必须以 concept- 开头，仅含小写字母/数字/._-：${id}`);
    const file = resolveInside(root, `concepts/${id}.md`);
    if (!file) throw new Error("概念路径非法");
    const title = asString(args.title).trim() || id;
    const tag = asString(args.tag).trim() || "概念";
    const summary = truncate(asString(args.summary).trim() || title, 30);
    const status = args.status === "verified" ? "verified" : "draft";
    let body = args.body != null ? String(args.body) : null;
    if (body == null) {
      if (existsSync(file)) {
        const raw = readFileSync(file, "utf8").replace(/\r\n/g, "\n");
        const end = raw.indexOf("\n---\n", 4);
        body = end >= 0 ? raw.slice(end + 5).replace(/^\n/, "") : raw;
      } else {
        body = `# ${title}\n`;
      }
    }
    const frontmatter = [
      "---",
      `id: ${id}`,
      "type: concept",
      `title: ${yamlQuote(title)}`,
      `tag: ${yamlQuote(tag)}`,
      `summary: ${yamlQuote(summary)}`,
      `status: ${status}`,
    ];
    const sourcesYaml = formatSources(args.sources).trimEnd();
    if (sourcesYaml) frontmatter.push(sourcesYaml);
    const linksYaml = formatLinks(args.links).trimEnd();
    if (linksYaml) frontmatter.push(linksYaml);
    frontmatter.push("---", "", String(body).replace(/\r\n/g, "\n").trimEnd(), "");
    writeTextFile(file, frontmatter.join("\n"));
    return { conceptId: id, file: relative(root, file).replace(/\\/g, "/"), status };
  };

  return {
    name: TOOL_NAME,
    description:
      "论文森林（paper2forest）的论文库与论文写作区工具。scope=library（默认）面向他人论文库：查看状态、列出论文/综述、读结构树与节点/概念正文、搜索、校验、术语检查、refs、界面入口；scope=writing 面向模型生成的写作产物（研究论文树 MR*/综述森林 MS*），除读取/搜索/校验外，还可用 write_init / write_tree / write_node / write_concept / write_refs 在论文写作区创建与更新森林（只写 <论文库根>/writing/，不碰论文库）。写作树必须参考解析参考样本 R01-AAYN（研究论文）/ S01-FMAgent-Survey（综述）的结构与详细页格式：节点带 tag/summary，骨架正文为四层 ## 分节，frontmatter 由工具写入并在 read 中回传；write_refs 为写作区综述在 agents.json 登记被引论文（role:reference）。解析他人的 PDF 仍按 paper2forest 技能执行；写作区没有 PDF，audit 不支持。",
    parameters: {
      type: "object",
      additionalProperties: false,
      properties: {
        action: {
          type: "string",
          enum: ACTIONS,
          description: "要执行的动作；write_* 仅用于论文写作区",
        },
        scope: {
          type: "string",
          enum: ["library", "writing"],
          description: "数据范围：library=论文库（默认，他人论文）；writing=论文写作区（模型生成的 MR/MS 森林）。write_* 动作自动视为 writing",
        },
        forestId: { type: "string", description: "论文/综述 id，例如 R01-AAYN 或 S01-...；写作区为 MR01-... 或 MS01-..." },
        treeId: { type: "string", description: "结构树 id，缺省取第一棵" },
        nodeId: { type: "string", description: "节点 id；read 时省略则返回整篇大纲" },
        query: { type: "string", description: "search 的搜索词" },
        limit: { type: "number", description: "search 返回条数（1-40）" },
        fix: { type: "boolean", description: "validate 时是否自动修复 Markdown 的机械问题，并净化概念名称、节点名称与原文中的翻译黑话" },
        mode: {
          type: "string",
          enum: ["check", "fix", "lookup", "review"],
          description: "terminology 的模式：check 体检、fix 修复、lookup 来源链查询、review 关键词触发审阅概念库（可信源优先，重点看无 wikipedia 来源的概念）",
        },
        term: { type: "string", description: "terminology lookup 的查询词（中文或英文）" },
        english: { type: "string", description: "terminology lookup 的英文术语（如 LLM token）" },
        zh: { type: "string", description: "terminology lookup 的当前中文译名提示（用于消歧）" },
        context: { type: "string", description: "terminology lookup 的语境（如 LLM token；用于搜索与大语境消歧）" },
        conceptId: { type: "string", description: "terminology lookup 定位概念来源论文配置用的概念 id；write_concept 时为要写入的概念 id（concept-...）" },
        sourceOrder: {
          type: "array",
          items: { type: "string" },
          description: "来源查询顺序，如 [\"concept_library\",\"wikipedia\",\"web_search\"]；review 模式默认 [\"wikipedia\",\"web_search\"]",
        },
        candidates: {
          type: "array",
          items: { type: "string" },
          description: "候选中文译名列表（web_search 少数服从多数词频统计用）",
        },
        webResults: {
          type: "array",
          items: { type: "object" },
          description: "大模型自身 web_search 得到的海量结果（{title,snippet,url} 或字符串），交给工具做大数据比对、筛选与词频统计",
        },
        ids: {
          type: "array",
          items: { type: "string" },
          description: "review 模式只审阅指定概念 id",
        },
        reviewLimit: { type: "number", description: "review 模式本次审阅的概念数量（1-40，默认 5）" },
        noNetwork: { type: "boolean", description: "lookup/review 时跳过联网查询（仅用本地概念库或已传入的 webResults）" },
        timeoutMs: { type: "number", description: "terminology lookup/review 的单次网络请求超时毫秒数（默认 8000）" },
        pagesRead: { type: "number", description: "audit 时声明的逐页阅读源 PDF 页数（必须 ≥ PDF 实际页数）" },
        resetBaseline: { type: "boolean", description: "audit 时忽略已有基线重新建立（仅在已人工复核更准确的重建时使用）" },
        noPdf: { type: "boolean", description: "audit 时显式跳过 PDF 对账（来源确非 PDF 时）" },
        allowMissingZh: { type: "boolean", description: "audit 时显式豁免中文译文（仅英文交付时）" },
        kind: { type: "string", enum: ["research", "survey"], description: "write_init：创建研究论文树（MR）还是综述森林（MS）" },
        title: { type: "string", description: "write_init / write_tree / write_concept 的标题" },
        slug: { type: "string", description: "write_init 的英文短名（ASCII，用于 MR01-<slug> / MS01-<slug>）" },
        tag: { type: "string", description: "write_* 的标签（如 研究论文/综述论文/章节树/概念）" },
        summary: { type: "string", description: "write_* 的摘要" },
        details: { type: "object", description: "write_init 的附加元数据（作者、年份、venue 等）" },
        nodes: {
          type: "array",
          items: { type: "object" },
          description:
            "write_tree 的节点数组：{id, name?, tag, summary, parentId?, body?, status?, confidence?, anchor?, refs?, sources?}；tag 与 summary 必填（详情页徽标/摘要），body 建议用 ## 一句话 / ## 通俗解释 / ## 学术表述 / ## 原文摘录 四层分节；parentId 为父节点 id（根节点省略）；tag=\"概念\" 表示概念嵌入节点（不写 skeleton，地址为 concepts/<id>.md）",
        },
        links: { type: "array", items: {}, description: "write_tree 的 tree-links 或 write_concept 的概念 links（字符串或对象）" },
        body: { type: "string", description: "write_node 的节点正文 Markdown，或 write_concept 的概念正文" },
        status: {
          type: "string",
          enum: ["draft", "verified"],
          description: "write_concept / write_tree / write_node 的状态（draft 或 verified），默认 draft",
        },
        sources: {
          type: "array",
          items: {},
          description: "write_concept 的概念来源，或 write_tree/write_node 的骨架来源（字符串或对象 {paper, content, path}）",
        },
        confidence: { type: "string", description: "write_tree/write_node 的骨架置信度（high/medium/low，可选）" },
        anchor: { type: "string", description: "write_tree/write_node 的骨架锚点（如 Sec 3.1，可选）" },
        refs: {
          type: "array",
          items: { type: "string" },
          description: "write_tree/write_node 的骨架相关概念 id 列表（写入 frontmatter refs，详情页显示为相关概念）",
        },
        references: {
          type: "array",
          items: { type: "object" },
          description:
            "write_refs（写作区综述专用）的被引论文数组：{forestId?, name?, source?, subagent?, depth?, confidence?, note?, state?}；给 forestId（库内研究论文 R*）时自动带出 name 与 source，否则必须给 name",
        },
      },
      required: ["action"],
    },
    output: {
      schema: {
        type: "object",
        additionalProperties: true,
        properties: {
          ok: { type: "boolean" },
          reason: { type: "string" },
          action: { type: "string" },
        },
      },
      render(_args, value) {
        return text(value);
      },
    },
    async execute(args = {}) {
      const action = String(args.action ?? "");
      try {
        const isWrite = WRITE_ACTIONS.has(action);
        const rawScope = String(args.scope ?? "").trim();
        if (isWrite && rawScope && rawScope !== "writing") {
          return { ok: false, action, reason: "write_* 是论文写作区专用动作，scope 不能是 library" };
        }
        const scope = isWrite || rawScope === "writing" ? "writing" : "library";
        const active = scope === "writing" ? writingStore : libraryStore;
        if (!active) {
          return { ok: false, action, reason: scope === "writing" ? "当前环境没有论文写作区" : "论文库不可用" };
        }
        if (isWrite) {
          if (action === "write_init") {
            const kind = args.kind === "survey" ? "survey" : "research";
            const title = asString(args.title).trim();
            if (!title) return { ok: false, action, reason: "write_init 需要 title" };
            const root = ensureWritingRoot();
            const slug = sanitizeSlug(args.slug) || "Draft";
            const id = nextWritingId(kind, slug);
            const group = kind === "survey" ? "surveys" : "researches";
            const dir = join(root, "references", group, id);
            if (!resolveInside(root, relative(root, dir))) throw new Error("写作区路径非法");
            mkdirSync(dir, { recursive: true });
            const details = {
              authors: [],
              year: new Date().getFullYear(),
              venue: "",
              lang: "zh",
              source: "模型生成（论文写作区）",
              ...(isObject(args.details) ? args.details : {}),
              type: kind,
            };
            const forest = {
              formatVersion: 1,
              id,
              title,
              tag: asString(args.tag).trim() || (kind === "survey" ? "综述论文" : "研究论文"),
              summary: asString(args.summary).trim(),
              details,
              meta: { status: "writing" },
              trees: {},
            };
            const forestFile = join(dir, `${id}.forest.json`);
            writeJsonFile(forestFile, forest);
            if (kind === "survey") {
              writeJsonFile(join(dir, "agents.json"), {
                version: 1,
                root: { name: id, role: "survey", state: "writing" },
                children: [],
              });
            }
            writingStore.invalidate();
            return {
              ok: true,
              action,
              scope: "writing",
              forestId: id,
              kind,
              root,
              file: relative(root, forestFile).replace(/\\/g, "/"),
              next: "用 write_tree 创建树（研究论文通常建造 master；综述先建 master 再建各章节从树）",
            };
          }
          if (action === "write_tree") {
            const forest = locateForest(args.forestId);
            const treeId = safeSegment(args.treeId);
            if (!treeId) return { ok: false, action, reason: "write_tree 需要合法 treeId" };
            if (/^(refs|references)$/i.test(treeId) || /^ref-/i.test(treeId)) {
              return { ok: false, action, reason: "引用树已废弃，treeId 不能是 refs/ref-*" };
            }
            const nodes = Array.isArray(args.nodes) ? args.nodes : [];
            if (nodes.length === 0) return { ok: false, action, reason: "write_tree 需要非空 nodes 数组" };
            const title = asString(args.title).trim() || treeId;
            const treeDirRel = `references/${forest.group}/${forest.id}/trees/${treeId}`;
            const pmetaRel = `${treeDirRel}/${treeId}.pmeta`;
            const built = new Map();
            const order = [];
            for (const raw of nodes) {
              const id = safeSegment(raw?.id);
              if (!id) return { ok: false, action, reason: `节点 id 非法：${raw?.id}` };
              if (built.has(id)) return { ok: false, action, reason: `节点 id 重复：${id}` };
              const rawTag = asString(raw?.tag).trim();
              const isConcept = rawTag === "概念" || id.startsWith("concept-");
              const tag = rawTag || (isConcept ? "概念" : "");
              if (!tag) {
                return {
                  ok: false,
                  action,
                  reason: `节点 ${id} 缺少 tag：写作树节点必须标注 tag（如 研究论文/引言/方法/文献/概念），详情页用 tag 做徽标`,
                };
              }
              const rawSummary = asString(raw?.summary).trim();
              if (!rawSummary) {
                return {
                  ok: false,
                  action,
                  reason: `节点 ${id} 缺少 summary：写作树节点必须提供一句话摘要（≤40 字），详情页用 summary 做摘要`,
                };
              }
              const address = isConcept ? `concepts/${id}.md` : `${treeDirRel}/skeleton/${id}.md`;
              const node = {
                id,
                name: asString(raw.name).trim() || id,
                tag,
                summary: truncate(rawSummary, 40),
                address,
                children: [],
                _parentId: asString(raw.parentId).trim(),
                _body: raw.body != null ? String(raw.body) : null,
                _status: raw.status,
                _confidence: raw.confidence,
                _anchor: raw.anchor,
                _refs: raw.refs,
                _sources: raw.sources,
                _isConcept: isConcept,
              };
              built.set(id, node);
              order.push(node);
            }
            for (const node of order) {
              if (node._parentId && !built.has(node._parentId)) {
                return { ok: false, action, reason: `节点 ${node.id} 的 parentId 不存在：${node._parentId}` };
              }
            }
            for (const node of order) {
              let cursor = node;
              const seen = new Set();
              while (cursor?._parentId) {
                if (seen.has(cursor.id)) return { ok: false, action, reason: "nodes 中存在环" };
                seen.add(cursor.id);
                cursor = built.get(cursor._parentId);
              }
            }
            const roots = [];
            for (const node of order) {
              if (node._parentId) built.get(node._parentId).children.push(node);
              else roots.push(node);
            }
            const clean = (node) => ({
              id: node.id,
              name: node.name,
              tag: node.tag,
              summary: node.summary,
              address: node.address,
              children: node.children.map(clean),
            });
            const firstNode = order.find((node) => !node._isConcept) ?? order[0];
            const pmeta = {
              formatVersion: 1,
              id: treeId,
              name: title,
              tag: asString(args.tag).trim() || (forest.kind === "survey" ? "章节树" : "研究论文"),
              summary: truncate(asString(args.summary).trim() || title, 40),
              address: firstNode.address,
              details: { synthesized: true, ...(isObject(args.details) ? args.details : {}) },
              ...(Array.isArray(args.links) ? { "tree-links": args.links } : {}),
              meta: { status: normalizeStatus(args.status ?? "draft") },
              children: roots.map(clean),
            };
            let skeletonCount = 0;
            let conceptCount = 0;
            const warnings = [];
            for (const node of order) {
              if (node._isConcept) {
                conceptCount += 1;
                continue;
              }
              const file = resolveInside(forest.root, node.address);
              if (!file) throw new Error(`节点路径非法：${node.address}`);
              const body = `${String(node._body != null ? node._body : `# ${node.name}\n`).replace(/\r\n/g, "\n").trimEnd()}\n`;
              const frontmatter = formatSkeletonFrontmatter({
                id: node.id,
                title: node.name,
                tag: node.tag,
                summary: node.summary,
                status: node._status ?? args.status ?? "draft",
                confidence: node._confidence,
                anchor: node._anchor,
                refs: node._refs,
                sources: node._sources,
              });
              writeTextFile(file, `${frontmatter}${body}`);
              const sectionTitles = [...body.matchAll(/^##\s+(.+?)\s*$/gm)].map((match) => match[1]);
              if (!sectionTitles.length) {
                warnings.push(`节点 ${node.id} 正文没有「## 」分节：详情页只会显示整段「内容」`);
              } else {
                const missing = ["一句话", "通俗解释", "学术表述", "原文摘录"].filter(
                  (name) => !sectionTitles.some((sectionTitle) => sectionTitle.includes(name)),
                );
                if (missing.length) {
                  warnings.push(`节点 ${node.id} 正文缺少四层分节：${missing.join("、")}`);
                }
              }
              if (node.summary === node.name) {
                warnings.push(`节点 ${node.id} 的 summary 与标题相同：请改写成具体短语（详情页摘要）`);
              }
              skeletonCount += 1;
            }
            const pmetaFile = resolveInside(forest.root, pmetaRel);
            if (!pmetaFile) throw new Error("pmeta 路径非法");
            writeJsonFile(pmetaFile, pmeta);
            upsertTreeEntry(forest, treeId, title, pmetaRel);
            if (forest.kind === "survey" && treeId !== "master") upsertClassification(forest, treeId, title);
            writingStore.invalidate();
            return {
              ok: true,
              action,
              scope: "writing",
              forestId: forest.id,
              treeId,
              pmeta: pmetaRel,
              nodeCount: order.length,
              skeletonCount,
              conceptCount,
              ...(warnings.length ? { warnings } : {}),
            };
          }
          if (action === "write_node") {
            const forest = locateForest(args.forestId);
            const treeId = safeSegment(args.treeId);
            const nodeId = safeSegment(args.nodeId);
            if (!treeId || !nodeId) return { ok: false, action, reason: "write_node 需要合法 treeId 与 nodeId" };
            const pmetaRel = `references/${forest.group}/${forest.id}/trees/${treeId}/${treeId}.pmeta`;
            const pmetaFile = resolveInside(forest.root, pmetaRel);
            if (!pmetaFile || !existsSync(pmetaFile)) return { ok: false, action, reason: `找不到树：${treeId}` };
            const pmeta = JSON.parse(readFileSync(pmetaFile, "utf8"));
            let found = null;
            const walk = (node) => {
              if (!isObject(node)) return;
              if (node.id === nodeId) found = node;
              for (const child of Array.isArray(node.children) ? node.children : []) walk(child);
            };
            walk(pmeta);
            if (!found) return { ok: false, action, reason: `找不到节点：${nodeId}` };
            const isConceptNode = asString(found.tag).trim() === "概念" || nodeId.startsWith("concept-");
            if (isConceptNode) {
              const used = ["body", "status", "confidence", "anchor", "refs", "sources"].filter(
                (key) => args[key] != null,
              );
              if (used.length) {
                return {
                  ok: false,
                  action,
                  reason: `概念节点的 ${used.join("/")} 请在 paper_forest write_concept 中写入（scope=writing）`,
                };
              }
            }
            if (args.name != null && !asString(args.name).trim()) {
              return { ok: false, action, reason: "write_node 的 name 不能为空" };
            }
            if (args.tag != null && !asString(args.tag).trim()) {
              return { ok: false, action, reason: "write_node 的 tag 不能为空（详情页用 tag 做徽标）" };
            }
            if (args.summary != null && !asString(args.summary).trim()) {
              return { ok: false, action, reason: "write_node 的 summary 不能为空（详情页用 summary 做摘要）" };
            }
            if (args.name != null) found.name = asString(args.name).trim();
            if (args.tag != null) found.tag = asString(args.tag).trim();
            if (args.summary != null) found.summary = truncate(asString(args.summary).trim(), 40);
            if (!isConceptNode) {
              const address = asString(found.address).trim();
              const file = resolveInside(forest.root, address);
              if (!file) throw new Error("节点路径非法");
              let existingFm = {};
              let existingBody = null;
              if (existsSync(file)) {
                const raw = readFileSync(file, "utf8");
                const parsed = parseFrontmatter(raw);
                existingFm = isObject(parsed.frontmatter) ? parsed.frontmatter : {};
                existingBody = parsed.body;
              }
              const pick = (key) => (args[key] !== undefined ? args[key] : existingFm[key]);
              const frontmatter = formatSkeletonFrontmatter({
                id: asString(found.id).trim() || nodeId,
                title: asString(found.name).trim() || nodeId,
                tag: asString(found.tag).trim() || "节点",
                summary: asString(found.summary).trim() || asString(found.name).trim() || nodeId,
                status: pick("status"),
                confidence: pick("confidence"),
                anchor: pick("anchor"),
                refs: pick("refs"),
                sources: pick("sources"),
                extra: existingFm,
              });
              const bodyText =
                args.body != null
                  ? String(args.body)
                  : existingBody != null
                    ? String(existingBody)
                    : `# ${asString(found.name).trim() || nodeId}\n`;
              const body = `${bodyText.replace(/\r\n/g, "\n").trimEnd()}\n`;
              writeTextFile(file, `${frontmatter}${body}`);
            }
            writeJsonFile(pmetaFile, pmeta);
            writingStore.invalidate();
            return {
              ok: true,
              action,
              scope: "writing",
              forestId: forest.id,
              treeId,
              nodeId,
              file: asString(found.address),
            };
          }
          if (action === "write_concept") {
            const result = writeConceptFile(args);
            writingStore.invalidate();
            return { ok: true, action, scope: "writing", ...result };
          }
          if (action === "write_refs") {
            const forest = locateForest(args.forestId);
            if (forest.kind !== "survey") {
              return {
                ok: false,
                action,
                scope: "writing",
                reason:
                  'write_refs 仅用于写作区综述（MS）；研究论文的文献请在 write_tree 中建 tag:"文献" 的节点（id 以 ref- 开头）',
              };
            }
            const rawRefs = Array.isArray(args.references) ? args.references : [];
            if (rawRefs.length === 0) {
              return { ok: false, action, scope: "writing", reason: "write_refs 需要非空 references 数组" };
            }
            const libraryForests =
              writingStore && typeof writingStore.referenceForests === "function" ? writingStore.referenceForests() : [];
            const pool = Array.isArray(libraryForests) ? libraryForests : [];
            const prepared = [];
            for (const raw of rawRefs) {
              if (!isObject(raw)) {
                return { ok: false, action, scope: "writing", reason: "write_refs 的 references 每项必须是对象" };
              }
              const refForestId = asString(raw.forestId).trim();
              let forestHit = null;
              if (refForestId) {
                forestHit = pool.find((item) => item && item.id === refForestId) || null;
                if (!forestHit) {
                  return {
                    ok: false,
                    action,
                    scope: "writing",
                    reason: `库内找不到参考森林：${refForestId}（先解析该论文，或去掉 forestId 并显式给 name/source）`,
                  };
                }
                if (forestHit.kind !== "research") {
                  return {
                    ok: false,
                    action,
                    scope: "writing",
                    reason: `write_refs 的 forestId 必须是库内研究论文森林（R*），当前是 ${forestHit.kind || "未知"}：${refForestId}`,
                  };
                }
              }
              const name = asString(raw.name).trim() || (forestHit ? asString(forestHit.id).trim() : "");
              if (!name) {
                return {
                  ok: false,
                  action,
                  scope: "writing",
                  reason: "write_refs 的 references 每项需要 name，或提供库内研究论文 forestId（如 R01-AAYN）",
                };
              }
              const source =
                asString(raw.source).trim() ||
                (forestHit
                  ? asString(forestHit.details?.source).trim() || asString(forestHit.title).trim()
                  : "");
              const entry = {
                name,
                role: "reference",
                state: asString(raw.state).trim() || "down",
                subagent: asString(raw.subagent).trim() || "research-reader",
                depth: raw.depth != null && Number.isFinite(Number(raw.depth)) ? Number(raw.depth) : 1,
              };
              if (raw.confidence != null && Number.isFinite(Number(raw.confidence))) {
                entry.confidence = Number(raw.confidence);
              }
              if (source) entry.source = source;
              const note = asString(raw.note).trim();
              if (note) entry.note = note;
              if (refForestId) entry.forestId = refForestId;
              prepared.push(entry);
            }
            const { file, reg } = ensureSurveyAgents(forest);
            let added = 0;
            let updated = 0;
            for (const entry of prepared) {
              const existing = reg.children.find(
                (item) =>
                  item?.role === "reference" &&
                  ((entry.forestId && item.forestId === entry.forestId) ||
                    (item.name && item.name === entry.name) ||
                    (entry.source && item.source && item.source === entry.source)),
              );
              if (existing) {
                Object.assign(existing, entry);
                updated += 1;
              } else {
                reg.children.push(entry);
                added += 1;
              }
            }
            writeJsonFile(file, reg);
            writingStore.invalidate();
            const referenceCount = reg.children.filter((item) => item?.role === "reference").length;
            const statusResult = typeof writingStore.refs === "function" ? writingStore.refs(forest.id) : null;
            return {
              ok: true,
              action,
              scope: "writing",
              forestId: forest.id,
              added,
              updated,
              referenceCount,
              ...(statusResult?.ok
                ? { references: statusResult.references, parsed: statusResult.parsed, pending: statusResult.pending }
                : {}),
            };
          }
        }
        await active.ready();
        switch (action) {
          case "status": {
            return { ok: true, action, scope, ...active.status(), panel: PANEL_ID, skill: SKILL_NAME };
          }
          case "list": {
            const overview = active.overview();
            if (!overview.ok) {
              return { ok: false, action, scope, reason: overview.reason, configured: overview.configured };
            }
            return {
              ok: true,
              action,
              scope,
              root: overview.root,
              counts: overview.counts,
              papers: overview.forests.map((paper) => ({
                id: paper.id,
                title: paper.title,
                kind: paper.kind,
                year: paper.details?.year ?? null,
                venue: paper.details?.venue ?? "",
                trees: paper.treeCount,
                nodes: paper.nodeCount,
                concepts: paper.conceptCount,
              })),
            };
          }
          case "outline": {
            const result = active.outline(String(args.forestId ?? ""));
            return result.ok ? { ok: true, action, scope, ...result } : { ok: false, action, scope, reason: result.reason };
          }
          case "read": {
            const forestId = String(args.forestId ?? "");
            const nodeId = String(args.nodeId ?? "").trim();
            if (!nodeId) {
              const result = active.outline(forestId);
              return result.ok
                ? { ok: true, action, scope, mode: "outline", ...result }
                : { ok: false, action, scope, reason: result.reason };
            }
            const result = active.node(forestId, String(args.treeId ?? ""), nodeId);
            return result.ok
              ? {
                  ok: true,
                  action,
                  scope,
                  paper: result.paper,
                  tree: result.tree,
                  node: result.node,
                  related: result.related,
                  content: truncate(result.content, 30000),
                  file: result.file,
                  frontmatter: result.frontmatter ?? {},
                }
              : { ok: false, action, scope, reason: result.reason };
          }
          case "search": {
            const result = active.search(String(args.query ?? ""), Number(args.limit ?? 20));
            return result.ok
              ? { ok: true, action, scope, query: result.query, results: result.results.slice(0, 20) }
              : { ok: false, action, scope, reason: result.reason };
          }
          case "refs": {
            const result = active.refs(String(args.forestId ?? ""));
            return result.ok ? { action, scope, ...result } : { ok: false, action, scope, reason: result.reason };
          }
          case "validate": {
            const result = await active.validate({ fix: Boolean(args.fix) });
            return { ok: result.ok, action, scope, ...result };
          }
          case "terminology": {
            const keywordTriggered = isReviewKeyword(String(args.query ?? ""));
            const mode = String(args.mode || (keywordTriggered ? "review" : args.fix ? "fix" : "check"));
            const result = await active.terminology({
              mode,
              term: args.term ?? (mode === "lookup" ? args.query : undefined),
              english: args.english,
              zhHint: args.zh,
              context: args.context,
              forestId: args.forestId,
              conceptId: args.conceptId,
              sourceOrder: args.sourceOrder,
              candidates: args.candidates,
              webResults: args.webResults,
              ids: args.ids,
              limit: args.reviewLimit,
              noNetwork: Boolean(args.noNetwork),
              timeoutMs: args.timeoutMs,
            });
            return { action, scope, ...result };
          }
          case "audit": {
            const result = await active.audit({
              forestId: String(args.forestId ?? ""),
              pagesRead: args.pagesRead,
              resetBaseline: Boolean(args.resetBaseline),
              noPdf: Boolean(args.noPdf),
              allowMissingZh: Boolean(args.allowMissingZh),
            });
            return { action, scope, ...result };
          }
          case "where": {
            return {
              ok: true,
              action,
              scope,
              libraryRoot: libraryStore?.root() || null,
              writingRoot: writingRoot() || null,
              configured: Boolean(libraryStore?.root()),
              writingConfigured: Boolean(writingRoot()),
              skillDir: paths.skillDir,
              scriptsDir: paths.scriptsDir,
              skillFile: paths.skillFile,
              configFile: paths.configFile,
              panel: PANEL_ID,
            };
          }
          case "open": {
            return {
              ok: true,
              action,
              scope,
              panel: PANEL_ID,
              hash: panelHash({ ...args, scope }),
              hint: "界面入口在 DSH 左侧栏「论文森林」；论文写作区在其中的「论文写作」分区。下面的 hash 可直接交给客户端路由。",
            };
          }
          default:
            return { ok: false, action, reason: `未知动作：${action}`, actions: ACTIONS };
        }
      } catch (error) {
        return { ok: false, action, reason: error instanceof Error ? error.message : String(error) };
      }
    },
  };
}
