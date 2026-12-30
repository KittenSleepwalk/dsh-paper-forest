import React from "react";
import { Button, ErrorState, IconButton, SearchField, Segmented, Spinner, cx, formatNumber, useResource } from "./components.js";
import { IconBack, IconFit, IconMinus, IconPlus, IconSpark, IconTree } from "./icons.js";
import { api } from "./http.js";
import { plainText } from "./markdown.js";
import { layoutGraph, nodeRadius } from "./graph.js";

const h = React.createElement;
const { useCallback, useEffect, useMemo, useRef, useState } = React;

function GraphCanvas({ layout, filter, selectedId, onSelect, onHover }) {
  const containerRef = useRef(null);
  const [box, setBox] = useState({ width: 1000, height: 680 });
  const [view, setView] = useState({ k: 1, x: 0, y: 0 });
  const [hoverId, setHoverId] = useState(null);
  const dragRef = useRef(null);
  const suppressClickRef = useRef(false);

  useEffect(() => {
    const element = containerRef.current;
    if (!element) return undefined;
    const measure = () => setBox({ width: element.clientWidth || 1000, height: element.clientHeight || 680 });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const fit = useCallback(() => {
    const k = Math.min((box.width - 40) / layout.width, (box.height - 40) / layout.height, 1.2);
    setView({ k, x: (box.width - layout.width * k) / 2, y: (box.height - layout.height * k) / 2 });
  }, [box.width, box.height, layout.width, layout.height]);

  useEffect(() => {
    fit();
  }, [fit]);

  useEffect(() => {
    const element = containerRef.current;
    if (!element) return undefined;
    const onWheel = (event) => {
      event.preventDefault();
      const rect = element.getBoundingClientRect();
      const px = event.clientX - rect.left;
      const py = event.clientY - rect.top;
      setView((current) => {
        const nextK = Math.min(3, Math.max(0.15, current.k * (event.deltaY > 0 ? 0.9 : 1.1)));
        const ratio = nextK / current.k;
        return { k: nextK, x: px - (px - current.x) * ratio, y: py - (py - current.y) * ratio };
      });
    };
    element.addEventListener("wheel", onWheel, { passive: false });
    return () => element.removeEventListener("wheel", onWheel);
  }, []);

  const selected = layout.nodes.find((node) => node.id === selectedId);
  const neighbors = useMemo(() => {
    const set = new Set();
    if (!selected) return set;
    for (const edge of layout.edges) {
      if (edge.source === selected.id) set.add(edge.target);
      if (edge.target === selected.id) set.add(edge.source);
    }
    return set;
  }, [layout.edges, selected]);
  const query = filter.trim().toLowerCase();
  const matched = useMemo(() => {
    if (!query) return new Set();
    return new Set(
      layout.nodes
        .filter((node) => `${node.label} ${node.summary ?? ""} ${node.tag ?? ""}`.toLowerCase().includes(query))
        .map((node) => node.id),
    );
  }, [layout.nodes, query]);

  // 默认只给关键节点标注：概念标签要避开节点与标签；论文标签优先保证，允许压过圆点但会画在最上层。
  const labelLayout = useMemo(() => {
    const rank = (node) => (node.kind === "paper" ? 100000 : 0) + (node.degree ?? 0) * 8 + (node.count ?? 0);
    const sorted = [...layout.nodes].sort((a, b) => rank(b) - rank(a));
    const nodeBoxes = layout.nodes.map((node) => {
      const r = (node.radius ?? 6) + 3;
      const halfY = node.kind === "paper" ? r * 0.72 : r;
      return { x1: node.x - r, x2: node.x + r, y1: node.y - halfY, y2: node.y + halfY };
    });
    const placed = [];
    const map = new Map();
    const overlap = (a, b) => !(a.x2 <= b.x1 || b.x2 <= a.x1 || a.y2 <= b.y1 || b.y2 <= a.y1);
    for (const node of sorted) {
      if (node.kind === "skeleton") continue;
      const text = node.label.length > 18 ? `${node.label.slice(0, 18)}…` : node.label;
      const w = Math.max(26, Math.min(158, text.length * 6.4));
      const r = node.radius ?? nodeRadius(node, layout.degreeMax);
      let place;
      if (node.kind === "paper") {
        place = {
          anchor: "middle",
          x: 0,
          y: r * 0.72 + 14,
          box: { x1: node.x - w / 2, x2: node.x + w / 2, y1: node.y + r * 0.72 + 3, y2: node.y + r * 0.72 + 15 },
        };
      } else if (node.x < layout.width * 0.34) {
        place = {
          anchor: "end",
          x: -r - 6,
          y: 4,
          box: { x1: node.x - r - 6 - w, x2: node.x - r - 6, y1: node.y - 8, y2: node.y + 4 },
        };
      } else {
        place = {
          anchor: "start",
          x: r + 6,
          y: 4,
          box: { x1: node.x + r + 6, x2: node.x + r + 6 + w, y1: node.y - 8, y2: node.y + 4 },
        };
      }
      if (node.kind !== "paper" && nodeBoxes.some((box) => overlap(box, place.box))) continue;
      if (placed.some((box) => overlap(box, place.box))) continue;
      placed.push(place.box);
      map.set(node.id, place);
      if (map.size >= 22) break;
    }
    return map;
  }, [layout]);

  const onPointerDown = (event) => {
    if (event.button !== 0) return;
    suppressClickRef.current = false;
    dragRef.current = { startX: event.clientX, startY: event.clientY, x: view.x, y: view.y, moved: false };
    event.currentTarget.setPointerCapture?.(event.pointerId);
  };
  const onPointerMove = (event) => {
    const drag = dragRef.current;
    if (!drag) return;
    const dx = event.clientX - drag.startX;
    const dy = event.clientY - drag.startY;
    if (Math.abs(dx) + Math.abs(dy) > 3) drag.moved = true;
    setView((current) => ({ ...current, x: drag.x + dx, y: drag.y + dy }));
  };
  const onPointerUp = () => {
    if (dragRef.current?.moved) suppressClickRef.current = true;
    dragRef.current = null;
  };

  const activeId = hoverId || selectedId;

  return h(
    "div",
    { className: "pf-graph-canvas", ref: containerRef },
    h(
      "svg",
      {
        width: "100%",
        height: "100%",
        onPointerDown,
        onPointerMove,
        onPointerUp,
        onPointerLeave: onPointerUp,
      },
      h(
        "g",
        { transform: `translate(${view.x} ${view.y}) scale(${view.k})` },
        layout.edges.map((edge) => {
          const active = activeId && (edge.source === activeId || edge.target === activeId);
          const dim = (activeId && !active) || (query && !matched.has(edge.source) && !matched.has(edge.target));
          return h("line", {
            key: edge.id,
            x1: edge.sourceNode.x,
            y1: edge.sourceNode.y,
            x2: edge.targetNode.x,
            y2: edge.targetNode.y,
            className: cx("pf-graph-edge", `is-${edge.kind}`, active && "is-active", dim && "is-dim"),
          });
        }),
        layout.nodes.map((node) => {
          const isSelected = node.id === selectedId;
          const isNeighbor = neighbors.has(node.id);
          const isMatch = matched.has(node.id);
          const isHover = node.id === hoverId;
          const dim = (selected && !isSelected && !isNeighbor) || (query && !isMatch);
          const radius = nodeRadius(node, layout.degreeMax);
          return h(
            "g",
            {
              key: node.id,
              transform: `translate(${node.x} ${node.y})`,
              className: cx("pf-graph-node", `is-${node.kind}`, isSelected && "is-selected", isHover && "is-hover", dim && "is-dim"),
              role: "button",
              tabIndex: isMatch || isSelected ? 0 : -1,
              "aria-label": `${node.label}${node.count ? ` · ${node.count}` : ""}`,
              onKeyDown: (event) => {
                if (event.key !== "Enter" && event.key !== " ") return;
                event.preventDefault();
                onSelect(node);
              },
              onClick: (event) => {
                if (suppressClickRef.current) {
                  suppressClickRef.current = false;
                  return;
                }
                event.stopPropagation();
                onSelect(node);
              },
              onMouseEnter: () => {
                setHoverId(node.id);
                onHover(node);
              },
              onMouseLeave: () => {
                setHoverId(null);
                onHover(null);
              },
            },
            node.kind === "paper"
              ? h("rect", {
                  x: -radius,
                  y: -radius * 0.72,
                  width: radius * 2,
                  height: radius * 1.44,
                  rx: radius * 0.5,
                })
              : h("circle", { r: radius }),
            h("title", null, `${node.label}${node.count ? ` · ${node.count}` : ""}`),
          );
        }),
        h(
          "g",
          { className: "pf-graph-labels", "aria-hidden": "true" },
          layout.nodes
            .filter(
              (node) =>
                labelLayout.has(node.id) ||
                node.id === selectedId ||
                node.id === hoverId ||
                matched.has(node.id) ||
                neighbors.has(node.id),
            )
            .map((node) => {
              const radius = nodeRadius(node, layout.degreeMax);
              const place = labelLayout.get(node.id) ?? {
                anchor: node.kind === "paper" ? "middle" : "start",
                x: node.kind === "paper" ? 0 : radius + 6,
                y: node.kind === "paper" ? radius * 0.72 + 14 : 4,
              };
              return h(
                "text",
                {
                  key: node.id,
                  x: node.x + place.x,
                  y: node.y + place.y,
                  textAnchor: place.anchor,
                  className: cx("pf-graph-label", node.id === hoverId && "is-hover"),
                },
                node.label.length > 18 ? `${node.label.slice(0, 18)}…` : node.label,
              );
            }),
        ),
      ),
    ),
    h(
      "div",
      { className: "pf-map-controls" },
      h(IconButton, { label: "放大", icon: h(IconPlus, { size: 15 }), size: "sm", onClick: () => setView((v) => ({ ...v, k: Math.min(3, v.k * 1.18) })) }),
      h(IconButton, { label: "缩小", icon: h(IconMinus, { size: 15 }), size: "sm", onClick: () => setView((v) => ({ ...v, k: Math.max(0.15, v.k / 1.18) })) }),
      h(IconButton, { label: "适应画布", icon: h(IconFit, { size: 15 }), size: "sm", onClick: fit }),
    ),
  );
}

export function GraphPage({ forestId, forests, initialScope = "all", area = "library", onOpenForest, onOpenConcept, onOpenNode }) {
  const hasForest = Boolean(forestId);
  const [scope, setScope] = useState(hasForest ? initialScope : "all");
  const [filter, setFilter] = useState("");
  const [selected, setSelected] = useState(null);
  const [hover, setHover] = useState(null);

  useEffect(() => {
    if (!hasForest) setScope("all");
  }, [hasForest]);

  useEffect(() => {
    setSelected(null);
  }, [scope, forestId]);

  const resource = useResource(
    () =>
      api(`/graph?scope=${scope === "paper" ? "paper" : "all"}${scope === "paper" ? `&forest=${encodeURIComponent(forestId)}` : ""}`, { area }),
    [scope, forestId, area],
  );
  const data = resource.data;
  const layout = useMemo(() => (data?.ok ? layoutGraph(data.nodes ?? [], data.edges ?? []) : null), [data]);
  const selectedNode = selected ? data?.nodes?.find((node) => node.id === selected.id) ?? selected : null;
  const currentForest = forests.find((forest) => forest.id === forestId);

  return h(
    "div",
    { className: "pf-page pf-graph-page" },
    h(
      "header",
      { className: "pf-graph-head" },
      h(
        "div",
        null,
        h("span", { className: "pf-eyebrow" }, "Concept Network"),
        h("h1", null, "概念网络"),
        h("p", null, "节点是论文、结构节点与概念；连线表示从属、引用或概念关联。拖动与缩放来观察知识的形状。"),
      ),
      h(
        "div",
        { className: "pf-graph-head-actions" },
        hasForest
          ? h(Segmented, {
              value: scope,
              onChange: setScope,
              options: [
                { value: "paper", label: currentForest ? "当前论文" : "当前" },
                { value: "all", label: "全部论文" },
              ],
            })
          : null,
        h(SearchField, { size: "sm", value: filter, onChange: setFilter, placeholder: "高亮节点…" }),
      ),
    ),
    h(
      "div",
      { className: cx("pf-graph-layout", selectedNode && "has-panel") },
      h(
        "div",
        { className: "pf-graph-stage" },
        resource.loading
          ? h("div", { className: "pf-loading-page" }, h(Spinner, { size: 20 }), h("p", null, "计算概念网络…"))
          : resource.error || !data?.ok
            ? h(ErrorState, { description: resource.error || data?.reason })
            : layout
              ? h(GraphCanvas, {
                  layout,
                  filter,
                  selectedId: selectedNode?.id,
                  onSelect: setSelected,
                  onHover: setHover,
                })
              : null,
        data?.ok
          ? h(
              "div",
              { className: "pf-graph-legend" },
              h("span", null, h("i", { className: "is-paper" }), "论文"),
              h("span", null, h("i", { className: "is-concept" }), "概念"),
              data.nodes?.some((node) => node.kind === "skeleton")
                ? h("span", null, h("i", { className: "is-skeleton" }), "结构节点")
                : null,
              h("span", { className: "pf-graph-count" }, `${formatNumber(data.counts?.nodes)} 节点 · ${formatNumber(data.counts?.edges)} 连线`),
            )
          : null,
        hover
          ? h(
              "div",
              { className: "pf-graph-tooltip" },
              h("strong", null, hover.label),
              h("span", null, hover.kind === "concept" ? "概念" : hover.kind === "paper" ? "论文" : "结构节点"),
              hover.summary ? h("p", null, plainText(hover.summary, 110)) : null,
            )
          : null,
      ),
      selectedNode
        ? h(
            "aside",
            { className: "pf-graph-panel" },
            h(
              "header",
              null,
              h(
                "span",
                { className: cx("pf-node-kind", `is-${selectedNode.kind}`) },
                selectedNode.kind === "concept" ? "概念" : selectedNode.kind === "paper" ? "论文" : "结构节点",
              ),
              h(IconButton, { label: "关闭", icon: h(IconBack, { size: 16 }), onClick: () => setSelected(null) }),
            ),
            h("h2", null, selectedNode.label),
            selectedNode.summary ? h("p", { className: "pf-graph-panel-summary" }, selectedNode.summary) : null,
            h(
              "dl",
              { className: "pf-health-list" },
              selectedNode.count ? h("div", null, h("dt", null, "关联度"), h("dd", null, selectedNode.count)) : null,
              selectedNode.tag ? h("div", null, h("dt", null, "标签"), h("dd", null, selectedNode.tag)) : null,
              selectedNode.forestId ? h("div", null, h("dt", null, "论文"), h("dd", null, selectedNode.forestId)) : null,
            ),
            h(
              "div",
              { className: "pf-graph-panel-actions" },
              selectedNode.kind === "concept"
                ? h(Button, { variant: "primary", size: "sm", icon: h(IconSpark, { size: 14 }), onClick: () => onOpenConcept(selectedNode.conceptId) }, "打开概念档案")
                : null,
              selectedNode.kind === "paper" || (selectedNode.kind === "skeleton" && selectedNode.forestId)
                ? h(
                    Button,
                    {
                      size: "sm",
                      icon: h(IconTree, { size: 14 }),
                      onClick: () =>
                        selectedNode.kind === "paper"
                          ? onOpenForest(selectedNode.forestId)
                          : onOpenNode(selectedNode.forestId, selectedNode.treeId, selectedNode.nodeId),
                    },
                    "在结构树中打开",
                  )
                : null,
            ),
          )
        : null,
    ),
  );
}
