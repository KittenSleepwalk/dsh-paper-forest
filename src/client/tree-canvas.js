/**
 * tree-canvas.js —— 从 paper2forest 原网站（common.js）移植的 SVG 森林树渲染器。
 *
 * 保持原站观感：横向 tidy 布局、概念索引框、虚线关联、平移缩放、点击详情。
 * 与原站差异：
 *  - 不依赖 KaTeX / 全局 document 工具，全部函数导出、容器由调用方提供；
 *  - 悬停摘要改为原生 <title> 气泡，避免挂到 document.body；
 *  - 事件监听统一用 AbortController，随组件卸载自动解绑。
 */

export const NODE_W = 176;
export const NODE_H = 46;
export const H_GAP = 70;
export const V_GAP = 14;

export function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

export function childrenOf(nodes, id) {
  const n = nodes.get(id);
  if (!n) return [];
  return (n.children || []).filter((cid) => nodes.has(cid));
}

/** 与站点一致的图结构：概念多父挂 id#n 实例；skeleton links 生成树内关联边。 */
export function buildGraphNodes(nodes, rootId) {
  const graph = new Map();
  const instSeq = new Map();
  const relEdges = [];

  const mountKey = (realId) => {
    const n = instSeq.get(realId) || 0;
    instSeq.set(realId, n + 1);
    return n === 0 ? realId : realId + "#" + n;
  };

  const isConceptNode = (id) => {
    const n = nodes.get(id);
    return !!n && (n.type === "concept" || n.tag === "概念");
  };

  const walk = (realId, key, chain) => {
    if (graph.has(key)) return;
    const n = nodes.get(realId);
    if (!n) return;
    const g = {
      id: key,
      nodeId: realId,
      node: n,
      type: n.tag === "概念" || n.tag === "文献" ? n.tag : n.type,
      children: [],
    };
    graph.set(key, g);
    const kids = [];
    const seenKid = new Set();
    for (const c of childrenOf(nodes, realId)) {
      if (seenKid.has(c) || chain.has(c)) continue;
      seenKid.add(c);
      kids.push(isConceptNode(c) ? [c, mountKey(c)] : [c, c]);
    }
    const nextChain = new Set(chain);
    nextChain.add(realId);
    for (const [rid, ck] of kids) {
      walk(rid, ck, nextChain);
      if (graph.has(ck)) g.children.push(ck);
    }
  };

  walk(rootId, rootId, new Set());

  for (const n of nodes.values()) {
    if (n.type !== "skeleton" || !n.links) continue;
    for (const l of n.links) {
      const t = l.target;
      if (!t || t.startsWith("concept-")) continue;
      if (t === n.id) continue;
      if (graph.has(t) && nodes.get(t)?.type === "skeleton") {
        const dup = relEdges.find((x) => (x.from === t && x.to === n.id) || (x.from === n.id && x.to === t));
        if (!dup) relEdges.push({ from: n.id, to: t, rel: l.rel || "related" });
      }
    }
  }
  return { graph, relEdges };
}

function calcNodeHeight(g) {
  const label = g.node.title || g.node.summary || g.id;
  // 12px 字号下每行约 14 个字；CSS 只显示两行，高度也必须按两行封顶。
  const perLine = 14;
  const lines = label.length > perLine * 1.6 ? 2 : 1;
  return lines === 2 ? NODE_H + 16 : NODE_H;
}

function tidyLayout(graph, rootId, relEdges) {
  const heightOf = new Map();
  for (const g of graph.values()) heightOf.set(g.id, calcNodeHeight(g));

  const layouts = new Map();
  const edges = [];
  let cursorY = 0;

  const layout = (id) => {
    const g = graph.get(id);
    if (!g || g.children.length === 0) {
      const y = cursorY;
      cursorY += (heightOf.get(id) || NODE_H) + V_GAP;
      layouts.set(id, { y, h: heightOf.get(id) || NODE_H });
      return;
    }
    let sumY = 0;
    for (const c of g.children) {
      layout(c);
      const childType = graph.get(c)?.type;
      edges.push({ from: id, to: c, type: childType === "概念" || childType === "文献" ? "concept" : "skeleton" });
      sumY += layouts.get(c)?.y || 0;
    }
    layouts.set(id, { y: sumY / g.children.length, h: heightOf.get(id) || NODE_H });
  };
  layout(rootId);

  const depthOf = new Map();
  const assignX = (id, d) => {
    depthOf.set(id, d);
    const g = graph.get(id);
    if (!g) return;
    for (const c of g.children) assignX(c, d + 1);
  };
  assignX(rootId, 0);

  const nodeLayouts = new Map();
  for (const [id, l] of layouts) {
    const depth = depthOf.get(id) || 0;
    nodeLayouts.set(id, { x: depth * (NODE_W + H_GAP), y: l.y, depth, height: l.h });
  }
  for (const e of relEdges || []) {
    if (layouts.has(e.from) && layouts.has(e.to)) edges.push({ from: e.from, to: e.to, type: "rel", rel: e.rel });
  }
  return { nodeLayouts, edges };
}

/**
 * 渲染 SVG 树到 opts.canvas。
 * opts: { canvas, wrap, nodes:Map, rootId, activeNodeId, currentType, treeTitle, onNodeClick, signal }
 * 返回 { graph, nodeLayouts } 或 null。
 */
export function renderTreeGraph(opts) {
  const { canvas, nodes, rootId, activeNodeId, currentType, treeTitle, onNodeClick, signal } = opts;
  if (!canvas) return null;
  canvas.innerHTML = "";
  const { graph, relEdges } = buildGraphNodes(nodes, rootId);
  if (!graph.has(rootId)) return null;

  const { nodeLayouts, edges } = tidyLayout(graph, rootId, relEdges);

  let maxX = 0;
  let maxY = 0;
  let minY = Infinity;
  for (const l of nodeLayouts.values()) {
    maxX = Math.max(maxX, l.x + NODE_W);
    maxY = Math.max(maxY, l.y + (l.height || NODE_H));
    minY = Math.min(minY, l.y);
  }
  if (!isFinite(minY)) minY = 0;

  const BOX_GAP = 120;
  const BOX_PAD = 16;
  const NODE_PAD = 8;
  const isConceptGraph = (g) => !!g && (g.type === "概念" || g.type === "concept" || (g.node && (g.node.tag === "概念" || g.node.type === "concept")));
  const conceptGroups = new Map();
  for (const [key, l] of nodeLayouts) {
    const g = graph.get(key);
    if (!isConceptGraph(g)) continue;
    const realId = g.nodeId || key;
    if (!conceptGroups.has(realId)) conceptGroups.set(realId, { realId, node: g.node, instances: [] });
    conceptGroups.get(realId).instances.push({ x: l.x, y: l.y, h: l.height || NODE_H });
  }
  const firstYOf = (grp) => Math.min(...grp.instances.map((i) => i.y));
  const groups = [...conceptGroups.values()].sort((a, b) => firstYOf(a) - firstYOf(b));
  let boxCursor = -Infinity;
  for (const grp of groups) {
    const h = calcNodeHeight({ node: grp.node });
    const y = Math.max(firstYOf(grp), boxCursor);
    grp.entry = { y, h };
    boxCursor = y + h + V_GAP;
  }
  const boxX = maxX + BOX_GAP;
  const boxTop = groups.length ? Math.min(minY, groups[0].entry.y) : minY;
  const lastGrp = groups[groups.length - 1];
  const boxBottom = groups.length ? Math.max(maxY, lastGrp.entry.y + lastGrp.entry.h) : maxY;

  const contentW = groups.length ? boxX + NODE_W + BOX_PAD : maxX;
  const contentH = Math.max(maxY, boxBottom);
  const svgW = Math.max(contentW * 2.2, 3000);
  const svgH = Math.max(contentH * 2, 1500);
  const offsetX = (svgW - contentW) / 2;
  const offsetY = (svgH - contentH) / 2;

  const nodeSvg = (x, y, h, cls, id, label, tag, tagColor, isRootNode, summary) => `
      <g class="${cls}" data-id="${esc(id)}" role="button" tabindex="0" aria-label="${esc(label)}" transform="translate(${x} ${y})">
        <title>${esc(summary || label)}</title>
        <rect class="node-bg" width="${NODE_W}" height="${h}" rx="10"/>
        <foreignObject x="0" y="0" width="${NODE_W}" height="${h}">
          <div xmlns="http://www.w3.org/1999/xhtml" class="node-html">
            <div class="node-label-text ${isRootNode ? "root" : ""}">${esc(label)}</div>
            <div class="node-type-tag" style="color:${tagColor}">${esc(tag)}</div>
          </div>
        </foreignObject>
      </g>`;

  let svg = `<svg width="${svgW}" height="${svgH}" xmlns="http://www.w3.org/2000/svg">`;

  if (groups.length) {
    svg += `<rect class="concept-index-box" x="${boxX - BOX_PAD + offsetX}" y="${boxTop - BOX_PAD + offsetY}" width="${NODE_W + BOX_PAD * 2}" height="${boxBottom - boxTop + BOX_PAD * 2}" rx="12"/>`;
  }

  for (const grp of groups) {
    const ex = boxX + offsetX;
    const ey = grp.entry.y + NODE_PAD + grp.entry.h / 2 + offsetY;
    for (const inst of grp.instances) {
      const ix = inst.x + NODE_W + offsetX;
      const iy = inst.y + NODE_PAD + inst.h / 2 + offsetY;
      const cx = (ex + ix) / 2;
      svg += `<path class="concept-index-link" d="M ${ex} ${ey} C ${cx} ${ey}, ${cx} ${iy}, ${ix} ${iy}"/>`;
    }
  }

  for (const e of edges) {
    const a = nodeLayouts.get(e.from);
    const b = nodeLayouts.get(e.to);
    if (!a || !b) continue;
    const ah = a.height || NODE_H;
    const bh = b.height || NODE_H;
    const x1 = a.x + NODE_W + offsetX;
    const y1 = a.y + ah / 2 + offsetY;
    const x2 = b.x + offsetX;
    const y2 = b.y + bh / 2 + offsetY;
    const mx = (x1 + x2) / 2;
    const cls = e.type === "concept" ? "tree-svg-edge concept" : e.type === "rel" ? "tree-svg-edge rel" : "tree-svg-edge skeleton";
    svg += `<path class="${cls}" d="M ${x1} ${y1} C ${mx} ${y1}, ${mx} ${y2}, ${x2} ${y2}"/>`;
  }

  for (const [id, l] of nodeLayouts) {
    const g = graph.get(id);
    const realId = g.nodeId || id;
    const isRoot = realId === rootId;
    const isActive = realId === activeNodeId;
    const label = g.node.title || g.node.summary || realId;
    const nodeTag = g.node.tag || "结构";
    const isConceptTag = nodeTag === "概念";
    const cls = ["tree-svg-node", isConceptTag ? "concept" : "", isActive ? "active" : "", isRoot ? "root" : ""].filter(Boolean).join(" ");
    const tag = isRoot ? (currentType === "survey" ? "综述论文" : "研究论文") : nodeTag;
    const tagColor = isConceptTag ? "#2f7a4a" : "#55657a";
    svg += nodeSvg(l.x + NODE_PAD + offsetX, l.y + NODE_PAD + offsetY, l.height || NODE_H, cls, realId, label, tag, tagColor, isRoot, g.node.summary);
  }

  for (const grp of groups) {
    const label = grp.node.title || grp.node.summary || grp.realId;
    svg += nodeSvg(boxX + offsetX, grp.entry.y + NODE_PAD + offsetY, grp.entry.h, "tree-svg-node concept concept-index", grp.realId, label, grp.node.tag || "概念", "#8a6524", false, grp.node.summary);
  }
  svg += "</svg>";

  canvas.innerHTML = svg;

  const rootLayout = nodeLayouts.get(rootId);
  canvas.dataset.rootX = String(rootLayout ? rootLayout.x + NODE_PAD + offsetX : 0);
  canvas.dataset.rootY = String(rootLayout ? rootLayout.y + NODE_PAD + offsetY : 0);

  let bx = Infinity, by = Infinity, br = 0, bb = 0;
  for (const l of nodeLayouts.values()) {
    bx = Math.min(bx, l.x + NODE_PAD + offsetX);
    by = Math.min(by, l.y + NODE_PAD + offsetY);
    br = Math.max(br, l.x + NODE_PAD + offsetX + NODE_W);
    bb = Math.max(bb, l.y + NODE_PAD + offsetY + (l.height || NODE_H));
  }
  if (groups.length) {
    br = Math.max(br, boxX + offsetX + NODE_W + BOX_PAD);
    bb = Math.max(bb, boxBottom + BOX_PAD + offsetY);
  }
  canvas.dataset.bx = String(isFinite(bx) ? bx : 0);
  canvas.dataset.by = String(isFinite(by) ? by : 0);
  canvas.dataset.bw = String(Math.max(1, isFinite(bx) ? br - bx : NODE_W));
  canvas.dataset.bh = String(Math.max(1, isFinite(by) ? bb - by : NODE_H));

  canvas.querySelectorAll(".tree-svg-node").forEach((g) => {
    g.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        g.dispatchEvent(new MouseEvent("click", { bubbles: true }));
      }
    });
    g.addEventListener("click", (e) => {
      e.stopPropagation();
      const id = g.dataset.id;
      canvas.querySelectorAll(".tree-svg-node").forEach((n) => n.classList.toggle("active", n.dataset.id === id));
      if (typeof onNodeClick === "function") onNodeClick(id);
    });
  });

  return { graph, nodeLayouts };
}

/** 平移 / 缩放：把容器传给 wrap（滚动与按钮）和 canvas（svg）。 */
export function setupCanvasPanZoom({ canvas, wrap, panRef, signal }) {
  const svg = canvas?.querySelector("svg");
  if (!svg || !wrap) return null;
  const zoomIn = wrap.querySelector(".pf-zoom-in");
  const zoomOut = wrap.querySelector(".pf-zoom-out");
  const zoomFit = wrap.querySelector(".pf-zoom-fit");
  const zoomVal = wrap.querySelector(".pf-fzoom-val");
  const anchorX = Number(canvas.dataset.rootX || "0");
  const anchorY = Number(canvas.dataset.rootY || "0");
  const bx = Number(canvas.dataset.bx || "0");
  const by = Number(canvas.dataset.by || "0");
  const bw = Number(canvas.dataset.bw || "1");
  const bh = Number(canvas.dataset.bh || "1");
  const MIN_SCALE = 0.15;
  const MAX_SCALE = 2.5;
  const clamp = (s) => Math.min(MAX_SCALE, Math.max(MIN_SCALE, s));

  const pan = panRef.current || (panRef.current = {
    scale: 1,
    tx: 36 - anchorX,
    ty: 0,
    isPanning: false,
    startX: 0,
    startY: 0,
    startTx: 0,
    startTy: 0,
    userMoved: false,
  });
  const p = pan;
  p.ty = (wrap.clientHeight || 600) / 2 - anchorY;

  const apply = () => {
    svg.style.transform = "translate(" + p.tx + "px, " + p.ty + "px) scale(" + p.scale + ")";
    if (zoomVal) zoomVal.textContent = Math.round(p.scale * 100) + "%";
  };
  const setScale = (next, cx, cy) => {
    const target = clamp(next);
    const ax = cx ?? wrap.clientWidth / 2;
    const ay = cy ?? wrap.clientHeight / 2;
    const k = target / p.scale;
    p.tx = ax - (ax - p.tx) * k;
    p.ty = ay - (ay - p.ty) * k;
    p.scale = target;
    p.userMoved = true;
    apply();
  };
  const fit = () => {
    const pad = 48;
    const w = wrap.clientWidth - pad * 2;
    const h = wrap.clientHeight - pad * 2;
    if (w <= 0 || h <= 0) return;
    const s = clamp(Math.min(w / bw, h / bh, 1));
    p.scale = s;
    p.tx = (wrap.clientWidth - bw * s) / 2 - bx * s;
    p.ty = (wrap.clientHeight - bh * s) / 2 - by * s;
    p.userMoved = true;
    apply();
  };
  const recenter = () => {
    if (p.userMoved) return;
    p.scale = 1;
    p.tx = 36 - anchorX;
    p.ty = (wrap.clientHeight || 600) / 2 - anchorY;
    apply();
  };
  const raf = typeof requestAnimationFrame === "function" ? requestAnimationFrame(recenter) : -1;
  let observer = null;
  if (typeof ResizeObserver === "function") {
    observer = new ResizeObserver(() => recenter());
    observer.observe(wrap);
  }
  if (signal) {
    signal.addEventListener("abort", () => {
      if (raf >= 0 && typeof cancelAnimationFrame === "function") cancelAnimationFrame(raf);
      observer?.disconnect();
    }, { once: true });
  }

  apply();

  if (zoomIn) zoomIn.addEventListener("click", () => setScale(p.scale * 1.2), { signal });
  if (zoomOut) zoomOut.addEventListener("click", () => setScale(p.scale / 1.2), { signal });
  if (zoomFit) zoomFit.addEventListener("click", fit, { signal });

  wrap.addEventListener(
    "wheel",
    (e) => {
      e.preventDefault();
      if (e.ctrlKey) {
        const rect = wrap.getBoundingClientRect();
        setScale(p.scale * (e.deltaY > 0 ? 0.9 : 1.1), e.clientX - rect.left, e.clientY - rect.top);
      } else if (e.shiftKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
        p.userMoved = true;
        p.tx -= e.shiftKey ? e.deltaY : e.deltaX;
        apply();
      } else {
        p.userMoved = true;
        p.ty -= e.deltaY;
        apply();
      }
    },
    { passive: false, signal },
  );

  wrap.addEventListener(
    "keydown",
    (e) => {
      const step = e.shiftKey ? 160 : 40;
      if (!["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.key)) return;
      e.preventDefault();
      if (e.key === "ArrowUp") p.ty += step;
      if (e.key === "ArrowDown") p.ty -= step;
      if (e.key === "ArrowLeft") p.tx += step;
      if (e.key === "ArrowRight") p.tx -= step;
      p.userMoved = true;
      apply();
    },
    { signal },
  );

  svg.addEventListener(
    "mousedown",
    (e) => {
      p.isPanning = true;
      p.userMoved = true;
      svg.classList.add("panning");
      p.startX = e.clientX;
      p.startY = e.clientY;
      p.startTx = p.tx;
      p.startTy = p.ty;
      e.preventDefault();
    },
    { signal },
  );
  window.addEventListener(
    "mousemove",
    (e) => {
      if (!p.isPanning) return;
      p.tx = p.startTx + (e.clientX - p.startX);
      p.ty = p.startTy + (e.clientY - p.startY);
      apply();
    },
    { signal },
  );
  window.addEventListener(
    "mouseup",
    () => {
      p.isPanning = false;
      svg.classList.remove("panning");
    },
    { signal },
  );

  return { apply, setScale, fit };
}
