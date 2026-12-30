import React from "react";
import {
  Button,
  EmptyState,
  ErrorState,
  IconButton,
  KindBadge,
  SearchField,
  Segmented,
  Spinner,
  basename,
  cx,
  formatNumber,
  timeAgo,
} from "./components.js";
import {
  IconBook,
  IconCards,
  IconCheck,
  IconChevronDown,
  IconChevronRight,
  IconColumns,
  IconFolder,
  IconGraph,
  IconList,
  IconReader,
  IconRefresh,
  IconSettings,
  IconSpark,
  IconTree,
  IconUpload,
} from "./icons.js";

const h = React.createElement;
const { useEffect, useMemo, useRef, useState } = React;

export function authorsOf(paper) {
  const authors = paper?.details?.authors;
  if (Array.isArray(authors)) return authors.filter(Boolean).join("、");
  if (typeof authors === "string") return authors;
  return "";
}

export function venueOf(paper) {
  const details = paper?.details ?? {};
  return [details.year, details.venue].filter(Boolean).join(" · ");
}

export function statusLabel(status) {
  const map = {
    verified: "已核验",
    complete: "已完整解析",
    partial: "部分解析",
    pending: "等待解析",
    unknown: "状态未知",
  };
  return map[status] || (status ? String(status) : "状态未知");
}

const KIND_LABELS = { research: "研究论文", survey: "综述论文" };
const KIND_SHORT = { research: "研究", survey: "综述" };

export function kindLabel(paper) {
  return KIND_LABELS[paper?.kind] || "其他论文";
}

export function kindShort(paper) {
  return KIND_SHORT[paper?.kind] || "其他";
}

function haystackOf(paper) {
  return [
    paper?.id,
    paper?.title,
    paper?.tag,
    paper?.summary,
    authorsOf(paper),
    paper?.details?.venue,
    paper?.details?.year,
    paper?.details?.lang,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
}

function viewOptions() {
  return [
    { value: "cards", label: "便签", icon: h(IconCards, { size: 14 }), title: "便签视图" },
    { value: "list", label: "列表", icon: h(IconList, { size: 14 }), title: "列表视图" },
    { value: "board", label: "看板", icon: h(IconColumns, { size: 14 }), title: "看板视图" },
  ];
}

const SORT_OPTIONS = [
  { value: "updated", label: "最近更新" },
  { value: "title", label: "标题" },
  { value: "year", label: "年份" },
  { value: "nodes", label: "节点数" },
];

function SortMenu({ value, onChange }) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);
  const current = SORT_OPTIONS.find((option) => option.value === value) || SORT_OPTIONS[0];

  useEffect(() => {
    if (!open) return () => {};
    const onPointerDown = (event) => {
      if (rootRef.current && !rootRef.current.contains(event.target)) setOpen(false);
    };
    const onKeyDown = (event) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return h(
    "div",
    { className: cx("pf-sort", open && "is-open"), ref: rootRef },
    h(
      "button",
      {
        type: "button",
        className: "pf-sort-btn",
        "aria-haspopup": "listbox",
        "aria-expanded": open,
        onClick: () => setOpen((visible) => !visible),
      },
      h("span", { className: "pf-sort-label" }, "排序"),
      h("strong", null, current.label),
      h(IconChevronDown, { size: 13, className: "pf-sort-caret" }),
    ),
    open
      ? h(
          "div",
          { className: "pf-sort-menu", role: "listbox", "aria-label": "论文排序方式" },
          SORT_OPTIONS.map((option) =>
            h(
              "button",
              {
                key: option.value,
                type: "button",
                role: "option",
                "aria-selected": option.value === value,
                className: cx("pf-sort-option", option.value === value && "is-active"),
                onClick: () => {
                  onChange(option.value);
                  setOpen(false);
                },
              },
              h("span", null, option.label),
              option.value === value ? h(IconCheck, { size: 13 }) : null,
            ),
          ),
        )
      : null,
  );
}

function Metrics({ paper, size = 13 }) {
  return h(
    "span",
    { className: "pf-lib-metrics" },
    h("span", { className: "pf-metric", title: "结构树" }, h(IconTree, { size }), paper.treeCount),
    h("span", { className: "pf-metric", title: "结构节点" }, h(IconGraph, { size }), paper.nodeCount),
    h("span", { className: "pf-metric", title: "概念" }, h(IconSpark, { size }), paper.conceptCount),
  );
}

function LibraryCard({ paper, onOpen, onReader }) {
  const authors = authorsOf(paper);
  return h(
    "article",
    {
      className: cx("pf-lib-card", `is-${paper.kind}`),
      role: "button",
      tabIndex: 0,
      "aria-label": `打开论文 ${paper.title}`,
      onClick: onOpen,
      onKeyDown: (event) => {
        if (event.target !== event.currentTarget) return;
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onOpen();
        }
      },
    },
    h(
      "div",
      { className: "pf-lib-card-top" },
      h(KindBadge, { kind: paper.kind }),
      h("span", { className: "pf-lib-card-status" }, `${statusLabel(paper.status)} · ${timeAgo(paper.updatedAt)}`),
    ),
    h("h3", { className: "pf-lib-card-title" }, paper.title),
    h("p", { className: "pf-lib-card-summary" }, paper.summary || "这篇论文还没有摘要。"),
    authors ? h("p", { className: "pf-lib-card-authors", title: authors }, authors) : null,
    h(
      "footer",
      { className: "pf-lib-card-foot" },
      h(Metrics, { paper }),
      h("span", { className: "pf-lib-card-open" }, "进入森林", h(IconChevronRight, { size: 14 })),
    ),
    onReader
      ? h(IconButton, {
          label: "精读全文",
          icon: h(IconReader, { size: 15 }),
          size: "sm",
          className: "pf-lib-card-reader",
          onClick: (event) => {
            event.stopPropagation();
            onReader();
          },
        })
      : null,
  );
}

function LibraryRow({ paper, onOpen, onReader }) {
  return h(
    "tr",
    {
      className: "pf-lib-row",
      tabIndex: 0,
      role: "button",
      "aria-label": `打开论文 ${paper.title}`,
      onClick: onOpen,
      onKeyDown: (event) => {
        if (event.target !== event.currentTarget) return;
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onOpen();
        }
      },
    },
    h(
      "td",
      { className: "pf-lib-cell-main" },
      h("span", { className: "pf-lib-row-title" }, paper.title),
      h("span", { className: "pf-lib-row-sub" }, [authorsOf(paper), venueOf(paper)].filter(Boolean).join(" · ") || paper.summary || paper.id),
    ),
    h("td", { className: "pf-lib-cell-kind" }, h(KindBadge, { kind: paper.kind })),
    h("td", { className: "pf-lib-cell-year" }, paper.details?.year || "—"),
    h("td", { className: "pf-lib-cell-metrics" }, h(Metrics, { paper, size: 12 })),
    h("td", { className: "pf-lib-cell-updated" }, timeAgo(paper.updatedAt)),
    h(
      "td",
      { className: "pf-lib-cell-actions" },
      onReader
        ? h(IconButton, {
            label: "精读全文",
            icon: h(IconReader, { size: 15 }),
            size: "sm",
            onClick: (event) => {
              event.stopPropagation();
              onReader();
            },
          })
        : null,
      h(IconChevronRight, { size: 15, className: "pf-lib-row-arrow" }),
    ),
  );
}

function BoardCard({ paper, onOpen, onReader }) {
  return h(
    "article",
    {
      className: cx("pf-board-card", `is-${paper.kind}`),
      role: "button",
      tabIndex: 0,
      "aria-label": `打开论文 ${paper.title}`,
      onClick: onOpen,
      onKeyDown: (event) => {
        if (event.target !== event.currentTarget) return;
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onOpen();
        }
      },
    },
    h(
      "div",
      { className: "pf-board-card-top" },
      h("span", { className: "pf-board-card-status" }, statusLabel(paper.status)),
      h("span", { className: "pf-board-card-time" }, timeAgo(paper.updatedAt)),
    ),
    h("h4", { className: "pf-board-card-title" }, paper.title),
    h("p", { className: "pf-board-card-meta" }, [venueOf(paper), paper.details?.authors?.[0]].filter(Boolean).join(" · ") || paper.id),
    h(
      "footer",
      { className: "pf-board-card-foot" },
      h(Metrics, { paper, size: 12 }),
      onReader
        ? h(IconButton, {
            label: "精读全文",
            icon: h(IconReader, { size: 14 }),
            size: "sm",
            onClick: (event) => {
              event.stopPropagation();
              onReader();
            },
          })
        : null,
    ),
  );
}

function EmptyFilter({ onReset }) {
  return h(
    "div",
    { className: "pf-lib-empty" },
    h(IconBook, { size: 26 }),
    h("strong", null, "没有匹配的论文"),
    h("p", null, "换个关键词，或清除类型筛选。"),
    h(Button, { size: "sm", onClick: onReset }, "清除筛选"),
  );
}

export function LibraryPage({
  mode = "library",
  overview,
  papers,
  loading,
  error,
  busy,
  viewMode,
  onViewMode,
  filters,
  onFilters,
  onOpenForest,
  onOpenReader,
  onOpenSettings,
  onRefresh,
  onUpload,
}) {
  const isWriting = mode === "writing";
  const query = filters?.query ?? "";
  const kind = filters?.kind ?? "all";
  const sort = filters?.sort ?? "updated";
  const update = (patch) => onFilters?.({ query, kind, sort, ...patch });
  const toolbarRef = useRef(null);
  const [stacked, setStacked] = useState(false);

  useEffect(() => {
    const element = toolbarRef.current;
    if (!element) return () => {};
    // 搜索框最小宽度 + 筛选组最小宽度 + 排序/篇数 + 间距，超过工具栏宽度就换行居中
    const needed = 240 + 318 + 120 + 36 + 48;
    const measure = () => setStacked(element.clientWidth < needed);
    measure();
    const observer = typeof ResizeObserver === "function" ? new ResizeObserver(measure) : null;
    if (observer) observer.observe(element);
    window.addEventListener("resize", measure);
    return () => {
      if (observer) observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  const counts = overview?.counts ?? {};
  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const list = papers.filter((paper) => {
      if (kind === "other") {
        if (paper.kind === "research" || paper.kind === "survey") return false;
      } else if (kind !== "all" && paper.kind !== kind) {
        return false;
      }
      if (!needle) return true;
      return haystackOf(paper).includes(needle);
    });
    const sorters = {
      updated: (a, b) => (b.updatedAt || 0) - (a.updatedAt || 0),
      title: (a, b) => String(a.title).localeCompare(String(b.title), "zh-Hans-CN"),
      year: (a, b) => (Number(b.details?.year) || 0) - (Number(a.details?.year) || 0),
      nodes: (a, b) => (b.nodeCount || 0) - (a.nodeCount || 0),
    };
    return list.sort(sorters[sort] || sorters.updated);
  }, [papers, kind, query, sort]);

  const research = papers.filter((paper) => paper.kind === "research");
  const surveys = papers.filter((paper) => paper.kind === "survey");
  const others = papers.filter((paper) => paper.kind !== "research" && paper.kind !== "survey");

  const filterChips = [
    { value: "all", label: "全部", count: papers.length },
    { value: "research", label: "研究论文", count: research.length },
    { value: "survey", label: "综述论文", count: surveys.length },
  ];
  if (others.length) filterChips.push({ value: "other", label: "其他", count: others.length });

  const reset = () => {
    update({ query: "", kind: "all" });
  };

  const renderCard = (paper) =>
    h(LibraryCard, {
      key: paper.id,
      paper,
      onOpen: () => onOpenForest(paper.id),
      onReader: onOpenReader ? () => onOpenReader(paper.id) : undefined,
    });

  const renderBoard = () => {
    const columns = [
      { key: "research", title: "研究论文", papers: research },
      { key: "survey", title: "综述论文", papers: surveys },
    ];
    if (others.length) columns.push({ key: "other", title: "其他", papers: others });
    const active = kind === "all" ? columns : columns.filter((column) => column.key === kind);
    const visible = active
      .map((column) => ({
        ...column,
        papers: column.papers.filter((paper) => filtered.some((item) => item.id === paper.id)),
      }))
      .filter((column) => column.papers.length);
    if (!visible.length) return h(EmptyFilter, { onReset: reset });
    return h(
      "div",
      { className: "pf-board" },
      visible.map((column) =>
        h(
          "section",
          { key: column.key, className: cx("pf-board-col", `is-${column.key}`) },
          h(
            "header",
            { className: "pf-board-col-head" },
            h("span", { className: "pf-board-col-title" }, column.title),
            h("span", { className: "pf-board-col-count" }, column.papers.length),
          ),
          h(
            "div",
            { className: "pf-board-col-body" },
            column.papers.map((paper) =>
              h(BoardCard, {
                key: paper.id,
                paper,
                onOpen: () => onOpenForest(paper.id),
                onReader: onOpenReader ? () => onOpenReader(paper.id) : undefined,
              }),
            ),
            column.papers.length === 0 ? h("p", { className: "pf-board-empty" }, "还没有论文") : null,
          ),
        ),
      ),
    );
  };

  const body = () => {
    if (loading && !overview) {
      return h("div", { className: "pf-loading-page" }, h(Spinner, { size: 22 }), h("p", null, isWriting ? "正在整理论文写作区…" : "正在整理论文库…"));
    }
    if (error) {
      return h(ErrorState, {
        description: error,
        action: h(Button, { onClick: onRefresh, icon: h(IconRefresh, { size: 15 }) }, "重试"),
      });
    }
    if (!papers.length) {
      return h(EmptyState, {
        title: isWriting ? "论文写作区还是空的" : "论文库还是空的",
        description: isWriting
          ? "用 paper_forest 工具的 write_init / write_tree / write_node / write_concept，把模型生成的论文树（MR）或综述森林（MS）写到这里。"
          : "把 PDF 或 Markdown 上传后，用 paper2forest 技能解析，论文会出现在这里。",
        action: isWriting
          ? h(
              "div",
              { className: "pf-inline-actions" },
              h(Button, { variant: "primary", icon: h(IconRefresh, { size: 15 }), onClick: onRefresh }, "刷新"),
              h(Button, { icon: h(IconFolder, { size: 15 }), onClick: onOpenSettings }, "打开设置"),
            )
          : h(
              "div",
              { className: "pf-inline-actions" },
              h(Button, { variant: "primary", icon: h(IconUpload, { size: 15 }), onClick: onUpload }, "上传论文"),
              h(Button, { icon: h(IconFolder, { size: 15 }), onClick: onOpenSettings }, "打开设置"),
            ),
      });
    }
    if (!filtered.length) return h(EmptyFilter, { onReset: reset });
    if (viewMode === "list") {
      return h(
        "div",
        { className: "pf-lib-table-wrap" },
        h(
          "table",
          { className: "pf-lib-table" },
          h(
            "thead",
            null,
            h(
              "tr",
              null,
              h("th", { className: "pf-lib-cell-main" }, "论文"),
              h("th", { className: "pf-lib-cell-kind" }, "类型"),
              h("th", { className: "pf-lib-cell-year" }, "年份"),
              h("th", { className: "pf-lib-cell-metrics" }, "结构"),
              h("th", { className: "pf-lib-cell-updated" }, "更新"),
              h("th", { className: "pf-lib-cell-actions" }, ""),
            ),
          ),
          h(
            "tbody",
            null,
            filtered.map((paper) =>
              h(LibraryRow, {
                key: paper.id,
                paper,
                onOpen: () => onOpenForest(paper.id),
                onReader: onOpenReader ? () => onOpenReader(paper.id) : undefined,
              }),
            ),
          ),
        ),
      );
    }
    if (viewMode === "board") return renderBoard();
    return h("div", { className: "pf-lib-grid" }, filtered.map(renderCard));
  };

  return h(
    "div",
    { className: "pf-page pf-library-page" },
    h(
      "header",
      { className: "pf-lib-head" },
      h(
        "div",
        { className: "pf-lib-head-copy" },
        h("span", { className: "pf-eyebrow" }, isWriting ? "Writing" : "Library"),
        h("h1", null, isWriting ? "论文写作" : "论文库"),
        h(
          "p",
          null,
          `${formatNumber(papers.length)} 篇论文 · ${formatNumber(counts.trees)} 棵结构树 · ${formatNumber(counts.nodes)} 个节点 · ${formatNumber(counts.concepts)} 个概念`,
        ),
        h(
          "div",
          { className: "pf-lib-root", title: overview?.root || "" },
          h(IconFolder, { size: 13 }),
          h("span", null, basename(overview?.root) || "未连接论文库"),
          h("em", null, isWriting ? "模型生成目录" : "插件数据目录"),
        ),
      ),
      h(
        "div",
        { className: "pf-lib-head-actions" },
        h(Segmented, { size: "sm", value: viewMode, onChange: onViewMode, options: viewOptions(), ariaLabel: isWriting ? "论文写作展示方式" : "论文库展示方式" }),
        h(IconButton, { label: "重新索引", icon: h(IconRefresh, { size: 17 }), onClick: onRefresh, disabled: busy }),
        isWriting ? null : h(IconButton, { label: "上传论文", icon: h(IconUpload, { size: 17 }), onClick: onUpload }),
        h(IconButton, { label: "设置", icon: h(IconSettings, { size: 17 }), onClick: onOpenSettings }),
      ),
    ),
    h(
      "div",
      { className: cx("pf-lib-toolbar", stacked && "is-stacked"), ref: toolbarRef },
      h(
        "div",
        { className: "pf-lib-search" },
        h(SearchField, { value: query, onChange: (value) => update({ query: value }), placeholder: "搜索标题、作者、摘要…", size: "sm" }),
      ),
      h(
        "div",
        { className: "pf-lib-filters" },
        filterChips.map((chip) =>
          h(
            "button",
            {
              key: chip.value,
              type: "button",
              className: cx("pf-filter-chip", kind === chip.value && "is-active"),
              onClick: () => update({ kind: chip.value }),
            },
            chip.label,
            h("em", null, chip.count),
          ),
        ),
      ),
      h(SortMenu, { value: sort, onChange: (value) => update({ sort: value }) }),
      h("span", { className: "pf-lib-count" }, query || kind !== "all" ? `${filtered.length} / ${papers.length}` : `${papers.length} 篇`),
    ),
    body(),
  );
}
