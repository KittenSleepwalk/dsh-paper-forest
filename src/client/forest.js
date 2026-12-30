import React, { useEffect, useMemo, useRef, useState } from "react";
import { api } from "./http.js";
import { Button, EmptyState, Spinner, IconButton, Markdown } from "./components.js";
import { IconBack, IconGraph, IconReader } from "./icons.js";
import { renderTreeGraph, setupCanvasPanZoom } from "./tree-canvas.js";

const h = React.createElement;
const MAX_NODE_DEPTH = 256;

/** 把 pmeta 树摊平成节点 Map；祖先重复、自环与超深结构在这里直接止步。 */
function buildNodeMap(root) {
  const map = new Map();
  if (!root || typeof root !== "object") return map;
  const stack = [{ item: root, ancestors: new Set(), depth: 0 }];
  while (stack.length > 0) {
    const { item, ancestors, depth } = stack.pop();
    if (!item || typeof item !== "object" || depth > MAX_NODE_DEPTH) continue;
    const id = String(item.id ?? "").trim();
    if (!id || ancestors.has(id) || map.has(id)) continue;
    const nextAncestors = new Set(ancestors);
    nextAncestors.add(id);
    const childItems = logicalChildren(item, id, nextAncestors);
    const childIds = [];
    for (const child of childItems) {
      if (!child || typeof child !== "object") continue;
      const childId = String(child.id ?? "").trim();
      if (!childId || nextAncestors.has(childId) || childIds.includes(childId)) continue;
      childIds.push(childId);
    }
    map.set(id, {
      id,
      title: item.name || id,
      tag: item.tag || "",
      summary: item.summary || "",
      address: item.address || "",
      type: /概念/.test(item.tag || "") ? "concept" : "skeleton",
      children: childIds,
      links: [],
    });
    for (let index = childItems.length - 1; index >= 0; index -= 1) {
      const child = childItems[index];
      if (!child || typeof child !== "object") continue;
      stack.push({ item: child, ancestors: nextAncestors, depth: depth + 1 });
    }
  }
  return map;
}

// 综述数据可能把整棵树包在“与当前节点同 id”的外壳节点里。
// 外壳不单独建节点，而是把它的 children 递进到当前节点这一层。
function logicalChildren(item, ownId, ancestors) {
  const result = [];
  const pending = [];
  const children = Array.isArray(item.children) ? item.children : [];
  for (let index = children.length - 1; index >= 0; index -= 1) {
    pending.push({ child: children[index], wrapperDepth: 0 });
  }
  while (pending.length > 0) {
    const { child, wrapperDepth } = pending.pop();
    if (!child || typeof child !== "object") continue;
    const childId = String(child.id ?? "").trim();
    if (!childId) continue;
    if (ownId && childId === ownId) {
      if (wrapperDepth >= MAX_NODE_DEPTH) continue;
      const grandchildren = Array.isArray(child.children) ? child.children : [];
      for (let index = grandchildren.length - 1; index >= 0; index -= 1) {
        pending.push({ child: grandchildren[index], wrapperDepth: wrapperDepth + 1 });
      }
      continue;
    }
    if (ancestors.has(childId)) continue;
    result.push(child);
  }
  return result;
}

/**
 * 森林页：移植自原网站的可视化树。
 * 布局/交互与 web 版保持一致：顶部论文头 + 树标签页，中间 SVG 画布（平移/缩放），
 * 右侧节点详情；点节点走 /paper-forest/api/node。
 */
export function ForestPage({
  forestId,
  papers = [],
  area = "library",
  initialTreeId = "",
  initialNodeId = "",
  onOpenGraph,
  onOpenReader,
  onConcept,
  onBack,
}) {
  const [detail, setDetail] = useState(null);
  const [error, setError] = useState("");
  const [activeTreeId, setActiveTreeId] = useState("");
  const [activeId, setActiveId] = useState("");
  const [nodeDetail, setNodeDetail] = useState(null);
  const [loadingNode, setLoadingNode] = useState(false);
  const [treeError, setTreeError] = useState("");
  const [retryTick, setRetryTick] = useState(0);
  const canvasRef = useRef(null);
  const wrapRef = useRef(null);
  const panRef = useRef(null);
  const initialSelectionRef = useRef("");

  useEffect(() => {
    let alive = true;
    setDetail(null);
    setError("");
    setActiveId("");
    setNodeDetail(null);
    setLoadingNode(false);
    setTreeError("");
    initialSelectionRef.current = initialNodeId || "";
    api(`forest/${encodeURIComponent(forestId)}`, { area })
      .then((res) => {
        if (!alive) return;
        if (!res?.ok) {
          setError(res?.reason || "读取论文森林失败");
          return;
        }
        const trees = Array.isArray(res.trees) ? res.trees : [];
        const wantedTree = initialTreeId && trees.some((item) => item.id === initialTreeId)
          ? initialTreeId
          : trees[0]?.id ?? "";
        setDetail(res);
        setActiveTreeId(wantedTree);
      })
      .catch((err) => alive && setError(err?.message || String(err)));
    return () => {
      alive = false;
    };
  }, [forestId, area, initialTreeId, initialNodeId]);

  const selectTree = (treeId) => {
    if (treeId === activeTreeId) return;
    setActiveTreeId(treeId);
    setActiveId("");
    setNodeDetail(null);
    setLoadingNode(false);
    setTreeError("");
  };
  const retryTreeGraph = () => {
    setTreeError("");
    setRetryTick((tick) => tick + 1);
  };

  const tree = useMemo(
    () => detail?.trees?.find((item) => item.id === activeTreeId) ?? detail?.trees?.[0] ?? null,
    [detail, activeTreeId],
  );
  const treeForestId = tree?.forestId || forestId;
  const treeKeyId = tree?.treeId || tree?.id || activeTreeId;

  const nodes = useMemo(() => {
    if (!tree?.root) return new Map();
    return buildNodeMap(tree.root);
  }, [tree]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap || !tree?.root) return undefined;
    const controller = new AbortController();
    panRef.current = null;
    canvas.innerHTML = "";
    try {
      const result = renderTreeGraph({
        canvas,
        wrap,
        nodes,
        rootId: tree.root.id,
        activeNodeId: activeId,
        currentType: detail?.paper?.kind,
        treeTitle: tree.title,
        onNodeClick: (id) => setActiveId(id),
        signal: controller.signal,
      });
      if (result) setupCanvasPanZoom({ canvas, wrap, panRef, signal: controller.signal });
      setTreeError("");
    } catch (err) {
      panRef.current = null;
      canvas.innerHTML = "";
      setTreeError(err?.message || String(err));
    }
    return () => controller.abort();
    // 只在切换树时重建画布；选中态由单独 effect 处理。
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tree, nodes, detail?.paper?.kind, retryTick]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.querySelectorAll(".tree-svg-node").forEach((node) => {
      node.classList.toggle("active", node.dataset.id === activeId);
    });
  }, [activeId]);

  useEffect(() => {
    setActiveId("");
    setNodeDetail(null);
    setLoadingNode(false);
  }, [activeTreeId]);

  useEffect(() => {
    if (!activeTreeId) return;
    const pending = initialSelectionRef.current;
    if (!pending) return;
    initialSelectionRef.current = "";
    if (nodes.has(pending)) setActiveId(pending);
  }, [activeTreeId, nodes]);

  useEffect(() => {
    if (!activeId || !nodes.has(activeId)) {
      setNodeDetail(null);
      setLoadingNode(false);
      return undefined;
    }
    let alive = true;
    setLoadingNode(true);
    api(`node?forest=${encodeURIComponent(treeForestId)}&tree=${encodeURIComponent(treeKeyId)}&id=${encodeURIComponent(activeId)}`, { area })
      .then((res) => {
        if (!alive) return;
        setNodeDetail(res?.ok ? res : null);
      })
      .catch(() => alive && setNodeDetail(null))
      .finally(() => alive && setLoadingNode(false));
    return () => {
      alive = false;
    };
  }, [activeId, treeForestId, treeKeyId, nodes, area]);

  if (error) {
    return h(
      "div",
      { className: "pf-fshell" },
      h(EmptyState, { title: "读不到这篇论文", description: error, action: h(Button, { variant: "ghost", onClick: () => onBack?.() }, "返回") }),
    );
  }
  if (!detail) {
    return h("div", { className: "pf-fshell" }, h("div", { className: "pf-floading" }, h(Spinner, { size: 18 }), "正在读取森林…"));
  }

  const paper = detail.paper ?? {};
  const hasReader = Boolean(paper.sources?.zh || paper.sources?.en);
  return h(
    "div",
    { className: "pf-fshell" },
    h(
      "div",
      { className: "pf-fbar" },
      h(IconButton, { label: "返回", icon: h(IconBack, { size: 16 }), onClick: () => onBack?.() }),
      h(
        "div",
        { className: "pf-ftitle" },
        h("div", { className: "pf-fkicker" }, paper.kind === "survey" ? "综述" : "研究论文"),
        h("div", { className: "pf-fname", title: paper.title }, paper.title || forestId),
      ),
      h(
        "div",
        { className: "pf-factions" },
        h(Button, { variant: "ghost", size: "sm", icon: h(IconGraph, { size: 15 }), onClick: () => onOpenGraph?.(treeForestId) }, "概念网络"),
        hasReader && onOpenReader
          ? h(Button, { variant: "ghost", size: "sm", icon: h(IconReader, { size: 15 }), onClick: () => onOpenReader?.(treeForestId) }, "精读原文")
          : null,
      ),
    ),
    h(
      "div",
      { className: "pf-ftabs" },
      (detail.trees ?? []).map((item) =>
        h(
          "button",
          {
            key: item.id,
            type: "button",
            className: `pf-ftab${item.id === activeTreeId ? " is-active" : ""}`,
            onClick: () => selectTree(item.id),
          },
          h("span", null, item.title || item.id),
          h("em", { className: "pf-ftab-count" }, item.nodeCount ?? "—"),
        ),
      ),

    ),
    h(
      "div",
      { className: "pf-fbody" },
      h(
        "div",
        { className: "pf-fstage", ref: wrapRef, tabIndex: 0, role: "region", "aria-label": "森林结构图，可拖动平移" },
        treeError
          ? h(
              "div",
              { className: "pf-fstage-fallback", role: "alert" },
              h(EmptyState, {
                icon: h(IconGraph, { size: 26 }),
                title: "这棵树暂时画不出来",
                description: `结构图绘制失败：${treeError}。页面其余内容不受影响，可以重试或换一棵树查看。`,
                action: h(Button, { variant: "secondary", size: "sm", onClick: retryTreeGraph }, "重试绘制"),
              }),
            )
          : h(
              React.Fragment,
              null,
              nodes.size === 0
                ? h("div", { className: "pf-fempty" }, "这棵树没有节点内容")
                : null,
              h("div", { className: "pf-fcanvas", ref: canvasRef }),
              h("span", { className: "pf-fhint" }, "拖动平移 · Shift+滚轮左右 · Ctrl+滚轮缩放 · 方向键移动"),
              h(
                "div",
                { className: "pf-fzoom" },
                h("button", { type: "button", className: "pf-fzoom-btn pf-zoom-fit", title: "全览整棵树" }, "⤢"),
                h("button", { type: "button", className: "pf-fzoom-btn pf-zoom-out", title: "缩小" }, "−"),
                h("span", { className: "pf-fzoom-val" }, "100%"),
                h("button", { type: "button", className: "pf-fzoom-btn pf-zoom-in", title: "放大" }, "+"),
              ),
            ),
      ),
      nodeDetail || loadingNode
        ? h(
            "aside",
            { className: "pf-fdetail is-open" },
            h("button", { type: "button", className: "pf-fdetail-close", "aria-label": "收起详情", onClick: () => setActiveId("") }, "×"),
            loadingNode
              ? h("div", { className: "pf-fdetail-loading" }, h(Spinner, { size: 16 }))
              : h(NodeDetailPanel, { detail: nodeDetail, tree, area, onConcept, onSelectNode: (id) => setActiveId(id) }),
          )
        : null,
    ),
  );
}

function splitNodeSections(content) {
  const lines = String(content ?? "").split("\n");
  const sections = [];
  let current = null;
  for (const line of lines) {
    const match = line.match(/^##\s+(.+?)\s*$/);
    if (match) {
      current = { title: match[1], body: [] };
      sections.push(current);
      continue;
    }
    if (current) current.body.push(line);
  }
  return sections
    .map((section) => ({ title: section.title, body: section.body.join("\n").trim() }))
    .filter((section) => section.body && !/^一句话/.test(section.title));
}

function badgeList(detail) {
  const node = detail.node ?? {};
  const fm = detail.frontmatter ?? {};
  const tag = node.tag || "";
  const isConcept = /概念/.test(tag) || /^concept/i.test(node.id || "");
  const items = [{ label: isConcept ? "概念" : "结构", tone: isConcept ? "concept" : "skeleton" }];
  if (tag) items.push({ label: tag, tone: "tag" });
  const status = fm.status || "";
  if (status === "verified") items.push({ label: "已核验", tone: "ok" });
  else if (status === "draft") items.push({ label: "草稿", tone: "warn" });
  if (fm.confidence) items.push({ label: `置信度 ${fm.confidence}`, tone: "muted" });
  if (fm.anchor) items.push({ label: `§ ${fm.anchor}`, tone: "muted" });
  return items;
}

function NodeDetailPanel({ detail, tree, area = "library", onConcept, onSelectNode }) {
  const node = detail.node ?? {};
  const parsedSections = splitNodeSections(detail.content);
  const sections = parsedSections.length
    ? parsedSections
    : detail.content
      ? [{ title: "内容", body: detail.content }]
      : [];
  const related = detail.related ?? [];
  const children = node.children ?? [];
  const citations = Array.isArray(detail.frontmatter?.sources) ? detail.frontmatter.sources : [];
  return h(
    "div",
    { className: "pf-fdwrap" },
    h(
      "header",
      { className: "pf-fdhead" },
      h("div", { className: "pf-fdkicker" }, [tree?.title, node.tag].filter(Boolean).join(" · ") || "节点详情"),
      h("h2", { className: "pf-fdtitle" }, node.title || node.id),
      h(
        "div",
        { className: "pf-fdbadges" },
        badgeList(detail).map((badge, index) =>
          h("span", { key: index, className: `pf-fdbadge is-${badge.tone}` }, badge.label),
        ),
      ),
      node.summary ? h("p", { className: "pf-fdsummary" }, node.summary) : null,
    ),
    h(
      "div",
      { className: "pf-fdbody" },
      sections.map((section, index) =>
        h(
          "section",
          { key: index, className: "pf-fdsec" },
          h("h3", { className: "pf-fdsec-title" }, section.title),
          h("div", { className: "pf-fdsec-body" }, h(Markdown, { content: section.body, area })),
        ),
      ),
      related.length
        ? h(
            "div",
            { className: "pf-fdpanel" },
            h("h3", { className: "pf-fdpanel-title" }, "相关概念"),
            h(
              "div",
              { className: "pf-fdchips" },
              related.map((item) =>
                h(
                  "button",
                  { key: item.id, type: "button", className: "pf-fdchip", onClick: () => onConcept?.(item.id) },
                  h("span", { className: "pf-fdchip-dot" }),
                  item.title || item.id,
                ),
              ),
            ),
          )
        : null,
      children.length
        ? h(
            "div",
            { className: "pf-fdpanel" },
            h("h3", { className: "pf-fdpanel-title" }, "下挂节点"),
            h(
              "div",
              { className: "pf-fdchildren" },
              children.map((child) =>
                h(
                  "button",
                  { key: child.id, type: "button", className: "pf-fdchild", onClick: () => onSelectNode?.(child.id) },
                  h("span", { className: "pf-fdchild-main" }, child.title || child.id),
                  child.tag ? h("span", { className: "pf-fdchild-tag" }, child.tag) : null,
                  h("span", { className: "pf-fdchild-arrow" }, "›"),
                ),
              ),
            ),
          )
        : null,
      citations.length
        ? h(
            "div",
            { className: "pf-fdpanel" },
            h("h3", { className: "pf-fdpanel-title" }, "论文摘录"),
            citations.map((item, index) =>
              h(
                "div",
                { key: index, className: "pf-fdcite" },
                h("div", { className: "pf-fdcite-title" }, item.paper || item.title || "摘录"),
                h("blockquote", { className: "pf-fdcite-quote" }, item.content || ""),
              ),
            ),
          )
        : null,
      detail.file ? h("div", { className: "pf-fdmeta" }, "来源文件 ", h("code", null, detail.file)) : null,
    ),
  );
}
