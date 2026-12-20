import { PANEL_ID, SKILL_NAME, TOOL_NAME, truncate } from "./shared.js";

const ACTIONS = ["status", "list", "outline", "read", "search", "validate", "audit", "where", "open"];

function text(value) {
  return [{ type: "text", text: truncate(typeof value === "string" ? value : JSON.stringify(value, null, 2), 14000) }];
}

function panelHash(args) {
  const forestId = String(args.forestId ?? "").trim();
  const treeId = String(args.treeId ?? "").trim();
  const nodeId = String(args.nodeId ?? "").trim();
  if (!forestId) return "#/";
  if (nodeId && treeId) return `#/paper/${encodeURIComponent(forestId)}/tree/${encodeURIComponent(treeId)}/node/${encodeURIComponent(nodeId)}`;
  if (treeId) return `#/paper/${encodeURIComponent(forestId)}/tree/${encodeURIComponent(treeId)}`;
  return `#/paper/${encodeURIComponent(forestId)}`;
}

export function createPaperForestTool(store, paths) {
  return {
    name: TOOL_NAME,
    description:
      "论文森林（paper2forest）的论文库工具。可查看论文库状态、列出论文/综述、读取结构树与节点/概念正文、全文搜索、运行格式校验、审查源 Markdown 交付质量，或返回界面入口。数据只读；解析论文仍按 paper2forest 技能执行。",
    parameters: {
      type: "object",
      additionalProperties: false,
      properties: {
        action: {
          type: "string",
          enum: ACTIONS,
          description: "要执行的动作",
        },
        forestId: { type: "string", description: "论文/综述 id，例如 R01-AAYN 或 S01-..." },
        treeId: { type: "string", description: "结构树 id，缺省取第一棵" },
        nodeId: { type: "string", description: "节点 id；read 时省略则返回整篇大纲" },
        query: { type: "string", description: "search 的搜索词" },
        limit: { type: "number", description: "search 返回条数（1-40）" },
        fix: { type: "boolean", description: "validate 时是否自动修复 Markdown 的机械问题" },
        pagesRead: { type: "number", description: "audit 时声明的逐页阅读源 PDF 页数（必须 ≥ PDF 实际页数）" },
        resetBaseline: { type: "boolean", description: "audit 时忽略已有基线重新建立（仅在已人工复核更准确的重建时使用）" },
        noPdf: { type: "boolean", description: "audit 时显式跳过 PDF 对账（来源确非 PDF 时）" },
        allowMissingZh: { type: "boolean", description: "audit 时显式豁免中文译文（仅英文交付时）" },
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
        await store.ready();
        switch (action) {
          case "status": {
            return { ok: true, action, ...store.status(), panel: PANEL_ID, skill: SKILL_NAME };
          }
          case "list": {
            const overview = store.overview();
            if (!overview.ok) return { ok: false, action, reason: overview.reason, configured: false };
            return {
              ok: true,
              action,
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
            const result = store.outline(String(args.forestId ?? ""));
            return result.ok ? { ok: true, action, ...result } : { ok: false, action, reason: result.reason };
          }
          case "read": {
            const forestId = String(args.forestId ?? "");
            const nodeId = String(args.nodeId ?? "").trim();
            if (!nodeId) {
              const result = store.outline(forestId);
              return result.ok ? { ok: true, action, mode: "outline", ...result } : { ok: false, action, reason: result.reason };
            }
            const result = store.node(forestId, String(args.treeId ?? ""), nodeId);
            return result.ok
              ? {
                  ok: true,
                  action,
                  paper: result.paper,
                  tree: result.tree,
                  node: result.node,
                  related: result.related,
                  content: truncate(result.content, 30000),
                  file: result.file,
                }
              : { ok: false, action, reason: result.reason };
          }
          case "search": {
            const result = store.search(String(args.query ?? ""), Number(args.limit ?? 20));
            return result.ok
              ? { ok: true, action, query: result.query, results: result.results.slice(0, 20) }
              : { ok: false, action, reason: result.reason };
          }
          case "validate": {
            const result = await store.validate({ fix: Boolean(args.fix) });
            return { ok: result.ok, action, ...result };
          }
          case "audit": {
            const result = await store.audit({
              forestId: String(args.forestId ?? ""),
              pagesRead: args.pagesRead,
              resetBaseline: Boolean(args.resetBaseline),
              noPdf: Boolean(args.noPdf),
              allowMissingZh: Boolean(args.allowMissingZh),
            });
            return { action, ...result };
          }
          case "where": {
            return {
              ok: true,
              action,
              libraryRoot: store.root() || null,
              configured: Boolean(store.root()),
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
              panel: PANEL_ID,
              hash: panelHash(args),
              hint: "界面入口在 DSH 左侧栏「论文森林」；下面的 hash 可直接交给客户端路由。",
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
