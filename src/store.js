import { createWriteStream, existsSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { basename, extname, join, relative } from "node:path";
import { pipeline } from "node:stream/promises";
import { Worker } from "node:worker_threads";
import {
  buildLibraryIndex,
  findForest,
  findTree,
  libraryShape,
  loadConcept,
  loadForestDetail,
  loadGraph,
  loadNodeDetail,
  loadReader,
  overviewPayload,
  searchLibrary,
  surveyReferenceStatuses,
  safeFileContentType,
} from "./data.js";
import { LIMITS, PLUGIN_NAME, resolveInside, shortError, truncate } from "./shared.js";
import { runAudit } from "./audit.js";
import { runTerminology, runValidation } from "./validate.js";

export class PaperForestStore {
  constructor(options = {}) {
    this.getRoot = options.getRoot ?? (() => "");
    this.scope = options.scope === "writing" ? "writing" : "library";
    this.getReferenceForests = typeof options.getReferenceForests === "function" ? options.getReferenceForests : () => [];
    this.getCatalogRoot = typeof options.getCatalogRoot === "function" ? options.getCatalogRoot : () => "";
    this.log = options.log ?? (() => {});
    this.index = null;
    this.indexRoot = null;
    this.indexedAt = 0;
    this.building = null;
  }

  root() {
    return this.getRoot() || "";
  }

  /** 写作区综述引用匹配时使用的论文库研究森林候选（论文库自身不需要外部候选）。 */
  referenceForests() {
    if (this.scope !== "writing") return undefined;
    try {
      const forests = this.getReferenceForests();
      return Array.isArray(forests) ? forests : [];
    } catch {
      return [];
    }
  }

  invalidate() {
    this.index = null;
    this.indexRoot = null;
    this.indexedAt = 0;
  }

  emptyIndex(root, reason) {
    return {
      ok: false,
      reason: reason ?? "已配置的论文库目录不可用",
      root,
      generatedAt: new Date().toISOString(),
      counts: { papers: 0, researches: 0, surveys: 0, trees: 0, nodes: 0, concepts: 0 },
      forests: [],
      conceptCatalog: new Map(),
      warnings: [],
    };
  }

  /** 写作区（模型自己生成）允许目录尚未创建：视作空库而不是报错。 */
  writingEmptyRoot() {
    const root = this.root();
    return this.scope === "writing" && Boolean(root) && !existsSync(root);
  }

  emptyWritingIndex(root) {
    return {
      ok: true,
      root,
      generatedAt: new Date().toISOString(),
      counts: { papers: 0, researches: 0, surveys: 0, trees: 0, nodes: 0, concepts: 0 },
      forests: [],
      conceptCatalog: new Map(),
      warnings: [],
      empty: true,
    };
  }

  /**
   * 索引构件（在 worker 线程里跑，主线程只等结果）。
   * 只在首次/失效时真正重建；30 秒的软过期只触发后台刷新，请求照样拿旧索引，
   * 避免把 DSH 主线程的时间片耗在文件扫描上。
   */
  buildAsync(root) {
    return this.runWorker({ action: "index", root }).then((payload) => {
      if (payload?.ok && payload.index) {
        const index = payload.index;
        index.conceptCatalog = new Map(payload.index.conceptCatalog ?? []);
        // worker 结构化克隆会丢掉不可枚举的内部字段，这里补回来（节点正文/综述被引读取要用）。
        for (const forest of index.forests ?? []) {
          if (!forest._root) {
            Object.defineProperty(forest, "_root", { value: root, enumerable: false, configurable: true });
          }
          if (!forest._dirAbs) {
            Object.defineProperty(forest, "_dirAbs", {
              value: join(root, forest.dir ?? ""),
              enumerable: false,
              configurable: true,
            });
          }
        }
        return index;
      }
      return this.buildSync(root);
    });
  }

  /** 在 worker 里跑一个任务；失败/超时由调用方决定是否同步兜底。 */
  runWorker(payload, timeoutMs = 30000) {
    const workerUrl = new URL("./index-worker.js", import.meta.url);
    return new Promise((resolve) => {
      let settled = false;
      const finish = (value) => {
        if (settled) return;
        settled = true;
        resolve(value);
      };
      let worker;
      try {
        worker = new Worker(workerUrl, { workerData: payload, type: "module" });
      } catch {
        finish({ ok: false, error: "worker unavailable" });
        return;
      }
      const timer = setTimeout(() => {
        try {
          worker.terminate();
        } catch {
          // ignore
        }
        finish({ ok: false, error: "worker timeout" });
      }, timeoutMs);
      worker.once("message", (message) => {
        clearTimeout(timer);
        try {
          worker.terminate();
        } catch {
          // ignore
        }
        finish(message);
      });
      worker.once("error", () => {
        clearTimeout(timer);
        finish({ ok: false, error: "worker error" });
      });
    });
  }

  buildSync(root) {
    if (this.writingEmptyRoot()) return this.emptyWritingIndex(root);
    const started = Date.now();
    const index = buildLibraryIndex(root);
    this.log(`indexed ${root} in ${Date.now() - started}ms (${index.forests?.length ?? 0} papers)`);
    return index;
  }

  kickRebuild(root) {
    if (this.building) return;
    this.building = this.buildAsync(root)
      .then((index) => {
        if (this.root() === root) {
          this.index = index;
          this.indexRoot = root;
          this.indexedAt = Date.now();
        }
      })
      .catch((error) => {
        this.log(`background reindex failed: ${shortError(error)}`);
      })
      .finally(() => {
        this.building = null;
      });
  }

  /**
   * 请求路径唯一入口：保证索引可用，但绝不在主线程做重活。
   * 有旧索引时立即返回（后台刷新），没有时等 worker。
   */
  async ready() {
    const root = this.root();
    if (!root) {
      this.index = this.emptyIndex("", "未配置论文库根目录");
      this.indexRoot = "";
      this.indexedAt = Date.now();
      return this.index;
    }
    if (this.index && this.indexRoot === root) {
      if (Date.now() - this.indexedAt > 30000) this.kickRebuild(root);
      return this.index;
    }
    if (this.building) return this.building;
    const building = this.buildAsync(root).then((index) => {
      if (this.root() === root) {
        this.index = index;
        this.indexRoot = root;
        this.indexedAt = Date.now();
      }
      return this.index;
    });
    this.building = building.finally(() => {
      this.building = null;
    });
    return this.building;
  }

  async rebuild() {
    this.invalidate();
    return this.ready();
  }

  ensureIndex(force = false) {
    const root = this.root();
    const stale = Date.now() - this.indexedAt > 30000;
    if (!force && this.index && this.indexRoot === root) {
      // 软过期只在后台刷新，请求先拿旧索引，别占主线程。
      if (stale) this.kickRebuild(root);
      return this.index;
    }
    if (!root) {
      this.index = this.emptyIndex("", "未配置论文库根目录");
      this.indexRoot = root;
      this.indexedAt = Date.now();
      return this.index;
    }
    this.index = this.buildSync(root);
    this.indexRoot = root;
    this.indexedAt = Date.now();
    return this.index;
  }

  status() {
    const root = this.root();
    const shape = libraryShape(root);
    const emptyWriting = this.writingEmptyRoot();
    const index = this.ensureIndex();
    return {
      ok: true,
      configured: Boolean(root),
      root,
      valid: shape.ok || emptyWriting,
      reason: shape.ok || emptyWriting ? "" : shape.reason,
      counts: index.counts,
      warnings: index.warnings ?? [],
      indexedAt: index.generatedAt,
      plugin: PLUGIN_NAME,
    };
  }

  overview() {
    const index = this.ensureIndex();
    if (!index.ok) {
      return {
        ok: false,
        configured: Boolean(this.root()),
        root: this.root(),
        reason: index.reason,
        counts: index.counts,
        forests: [],
        topConcepts: [],
        warnings: [],
      };
    }
    const payload = { ...overviewPayload(index), configured: true };
    if (this.writingEmptyRoot() || index.empty) payload.empty = true;
    return payload;
  }

  forest(id) {
    const index = this.ensureIndex();
    if (!index.ok) return { ok: false, reason: index.reason };
    const referenceForests = this.referenceForests();
    return loadForestDetail(this.root(), index, id, {
      referenceForests,
      referenceRoot: referenceForests ? this.getCatalogRoot() : undefined,
    });
  }

  node(forestId, treeId, nodeId) {
    const index = this.ensureIndex();
    if (!index.ok) return { ok: false, reason: index.reason };
    return loadNodeDetail(this.root(), index, forestId, treeId, nodeId);
  }

  concept(id) {
    const index = this.ensureIndex();
    if (!index.ok) return { ok: false, reason: index.reason };
    return loadConcept(this.root(), index, id);
  }

  reader(forestId, lang) {
    const index = this.ensureIndex();
    if (!index.ok) return { ok: false, reason: index.reason };
    return loadReader(this.root(), index, forestId, lang);
  }

  graph(options = {}) {
    const index = this.ensureIndex();
    if (!index.ok) return { ok: false, reason: index.reason };
    return loadGraph(this.root(), index, options);
  }

  search(query, limit) {
    const index = this.ensureIndex();
    if (!index.ok) return { ok: false, reason: index.reason, results: [] };
    return searchLibrary(this.root(), index, query, limit);
  }

  // 综述被引论文落实状态：agents.json 登记了哪些被引论文，哪些已在库内匹配到研究论文森林（复用），哪些待解析。
  refs(forestId) {
    const id = String(forestId ?? "").trim();
    if (!id) return { ok: false, reason: "refs 需要 forestId（综述 id，如 S10-SLLM）" };
    const index = this.ensureIndex();
    if (!index.ok) return { ok: false, reason: index.reason };
    const forest = findForest(index, id);
    if (!forest) return { ok: false, reason: `找不到论文：${id}` };
    if (forest.kind !== "survey") {
      return {
        ok: false,
        reason: `「${forest.title || forest.id}」是${forest.kind === "research" ? "研究论文" : "论文"}，不是综述；只有综述触发被引论文解析（研究论文不建引用树）`,
      };
    }
    const references = surveyReferenceStatuses(index, forest, this.referenceForests());
    const parsed = references.filter((item) => item.status === "parsed").length;
    const pending = references.length - parsed;
    return {
      ok: true,
      forestId: forest.id,
      title: forest.title || forest.id,
      references,
      parsed,
      pending,
      note:
        references.length === 0
          ? "该综述未在 agents.json 登记任何被引论文（role:\"reference\"）：按 survey-reader 登记，并至少落实 1 篇被引论文研究树（新解析或复用）。"
          : parsed === 0
            ? "该综述还没有任何被引论文在库内匹配到研究论文森林：按重要性至少落实 1 篇——已在库→复用；不在库→lead 开子智能体按 research-reader 解析为新研究论文。"
            : "parsed 的条目已在库内匹配到研究论文森林（综述页自动挂标签，无需再解析）；pending 的条目如需落实，由 lead 查库后决定是否开子智能体解析。",
    };
  }

  outline(forestId) {
    const detail = this.forest(forestId);
    if (!detail.ok) return detail;
    const outlineTree = (node) => ({
      id: node.id,
      title: node.name,
      tag: node.tag,
      summary: node.summary,
      children: (node.children ?? []).map(outlineTree),
    });
    return {
      ok: true,
      paper: detail.paper,
      trees: detail.trees.map((tree) => ({
        id: tree.id,
        title: tree.title,
        nodeCount: tree.nodeCount,
        root: tree.root ? outlineTree(tree.root) : null,
      })),
    };
  }

  async validate(options = {}) {
    const root = this.root();
    const shape = libraryShape(root);
    if (!shape.ok) return { ok: false, reason: shape.reason, root, results: [] };
    const effective = { ...options };
    if (!effective.area && this.scope === "writing") effective.area = "writing";
    if (!effective.catalogRoot && this.scope === "writing") effective.catalogRoot = this.getCatalogRoot();
    const payload = await this.runWorker({ action: "validate", root, options: effective });
    if (payload?.ok && payload.result) return payload.result;
    return runValidation(root, effective);
  }

  async terminology(options = {}) {
    const root = this.root();
    const shape = libraryShape(root);
    if (!shape.ok) return { ok: false, reason: shape.reason, root };
    return runTerminology(root, options);
  }

  async audit(options = {}) {
    const root = this.root();
    if (this.scope === "writing") {
      return { ok: false, reason: "论文写作区没有原始 PDF，不支持 audit；请使用 validate 校验写作森林。", root };
    }
    const shape = libraryShape(root);
    if (!shape.ok) return { ok: false, reason: shape.reason, root };
    return runAudit(root, options);
  }

  filePath(rel) {
    const root = this.root();
    if (!root) return null;
    const absolute = resolveInside(root, rel);
    if (!absolute) return null;
    if (rel.split(/[\\/]/).some((part) => part === ".git" || part === "node_modules")) return null;
    try {
      if (!statSync(absolute).isFile()) return null;
    } catch {
      return null;
    }
    return absolute;
  }

  fileInfo(rel) {
    const absolute = this.filePath(rel);
    if (!absolute) return null;
    const stat = statSync(absolute);
    return {
      absolute,
      size: stat.size,
      mtime: stat.mtimeMs,
      type: safeFileContentType(absolute),
      name: basename(absolute),
    };
  }

  async saveUpload(name, stream, contentLength) {
    const root = this.root();
    const shape = libraryShape(root);
    if (!shape.ok) throw new Error(shape.reason);
    const clean = sanitizeUploadName(name);
    if (!/\.(pdf|md)$/i.test(clean)) throw new Error("只支持上传 .pdf 或 .md 文件");
    if (contentLength > LIMITS.uploadBytes) {
      throw new Error(`文件超过上限（${Math.round(LIMITS.uploadBytes / 1024 / 1024)} MB）`);
    }
    const incoming = join(root, "incoming");
    mkdirSync(incoming, { recursive: true });
    let target = join(incoming, clean);
    if (existsSync(target)) {
      const ext = extname(clean);
      const stem = clean.slice(0, -ext.length);
      target = join(incoming, `${stem}-${Date.now()}${ext}`);
    }
    await pipeline(stream, createWriteStream(target, { flags: "wx" }));
    return {
      ok: true,
      name: basename(target),
      path: target,
      relative: toPosixPath(relative(root, target)),
      size: statSync(target).size,
      hint: "已放入 incoming/。在会话里让 paper2forest 技能解析这篇论文。",
    };
  }

  readText(rel) {
    const absolute = this.filePath(rel);
    if (!absolute) return null;
    return truncate(readFileSync(absolute, "utf8"), LIMITS.nodeChars);
  }
}

function toPosixPath(value) {
  return String(value).replace(/\\/g, "/");
}

function sanitizeUploadName(name) {
  const base = basename(String(name || "upload.pdf"));
  return base
    .replace(/[<>:"/\\|?*\u0000-\u001f]/g, "_")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 140) || `upload-${Date.now()}.pdf`;
}

export { shortError };
