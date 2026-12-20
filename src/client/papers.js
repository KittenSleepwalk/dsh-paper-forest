import React from "react";
import {
  Button,
  EmptyState,
  IconButton,
  KindBadge,
  SectionTitle,
  basename,
  cx,
  formatNumber,
  timeAgo,
} from "./components.js";
import {
  IconArrowRight,
  IconBook,
  IconChevronRight,
  IconClock,
  IconGraph,
  IconReader,
  IconSpark,
  IconTrash,
  IconTree,
  IconUpload,
} from "./icons.js";
import { authorsOf, kindLabel, statusLabel, venueOf } from "./library.js";

const h = React.createElement;
const { useMemo } = React;

function PaperIdentity({ paper }) {
  return h(
    "span",
    { className: "pf-paper-identity" },
    h(KindBadge, { kind: paper.kind }),
    h("span", null, statusLabel(paper.status)),
  );
}

function CurrentCard({ paper, onOpenForest, onOpenReader, onOpenGraph }) {
  return h(
    "article",
    { className: cx("pf-current-card", `is-${paper.kind}`) },
    h(
      "div",
      { className: "pf-current-main" },
      h(
        "div",
        { className: "pf-current-kicker" },
        h("span", { className: "pf-live-dot" }),
        h("span", { className: "pf-eyebrow" }, "Current"),
        h(PaperIdentity, { paper }),
      ),
      h("h2", { className: "pf-current-title" }, paper.title),
      paper.summary ? h("p", { className: "pf-current-summary" }, paper.summary) : null,
      h(
        "div",
        { className: "pf-current-meta" },
        authorsOf(paper) ? h("span", null, h(IconBook, { size: 13 }), authorsOf(paper)) : null,
        venueOf(paper) ? h("span", null, h(IconClock, { size: 13 }), venueOf(paper)) : null,
        h("span", null, h(IconTree, { size: 13 }), `${paper.treeCount} 棵树`),
        h("span", null, h(IconGraph, { size: 13 }), `${paper.nodeCount} 个节点`),
        h("span", null, h(IconSpark, { size: 13 }), `${paper.conceptCount} 个概念`),
      ),
      h(
        "div",
        { className: "pf-current-actions" },
        h(Button, { variant: "primary", icon: h(IconTree, { size: 15 }), onClick: onOpenForest }, "继续进入森林"),
        h(Button, { icon: h(IconReader, { size: 15 }), onClick: onOpenReader }, "精读全文"),
        onOpenGraph ? h(Button, { variant: "ghost", icon: h(IconGraph, { size: 15 }), onClick: onOpenGraph }, "概念网络") : null,
      ),
    ),
    h(
      "aside",
      { className: "pf-current-side" },
      h("span", { className: "pf-current-side-mark" }, h(IconBook, { size: 30 })),
      h("strong", null, kindLabel(paper)),
      h("span", null, paper.details?.year ? `${paper.details.year} 年` : "年份未记录"),
      h("span", { className: "pf-current-side-updated" }, `更新于 ${timeAgo(paper.updatedAt)}`),
    ),
  );
}

function RecentRow({ entry, index, onOpen, onReader, onRemove }) {
  const { paper } = entry;
  return h(
    "div",
    { className: "pf-recent-row" },
    h("span", { className: "pf-recent-index" }, String(index + 1).padStart(2, "0")),
    h(
      "button",
      {
        type: "button",
        className: "pf-recent-main",
        onClick: onOpen,
        title: paper.title,
      },
      h("span", { className: "pf-recent-title" }, paper.title),
      h(
        "span",
        { className: "pf-recent-meta" },
        h(KindBadge, { kind: paper.kind }),
        h("span", null, venueOf(paper) || paper.id),
        h("span", null, `${paper.treeCount} 树 · ${paper.nodeCount} 节点`),
      ),
    ),
    h(
      "span",
      { className: "pf-recent-time" },
      h(IconClock, { size: 13 }),
      entry.at ? timeAgo(entry.at) : "刚刚",
    ),
    h(
      "div",
      { className: "pf-recent-actions" },
      h(IconButton, { label: "精读全文", icon: h(IconReader, { size: 15 }), size: "sm", onClick: onReader }),
      h(IconButton, { label: "移出记录", icon: h(IconTrash, { size: 15 }), size: "sm", onClick: onRemove }),
      h(IconChevronRight, { size: 15, className: "pf-recent-arrow" }),
    ),
  );
}

export function PapersPage({
  papers,
  root,
  currentId,
  recent,
  onOpenForest,
  onOpenReader,
  onOpenGraph,
  onRemoveRecent,
  onClearRecent,
  onBrowse,
  onUpload,
}) {
  const byId = useMemo(() => new Map(papers.map((paper) => [paper.id, paper])), [papers]);
  const current = byId.get(currentId) || null;
  const records = useMemo(
    () =>
      (recent ?? [])
        .map((entry) => ({ ...entry, paper: byId.get(entry.id) }))
        .filter((entry) => entry.paper)
        .sort((a, b) => (b.at || 0) - (a.at || 0)),
    [recent, byId],
  );
  const others = records.filter((entry) => entry.paper.id !== current?.id);

  return h(
    "div",
    { className: "pf-page pf-papers-page" },
    h(
      "header",
      { className: "pf-papers-head" },
      h(
        "div",
        null,
        h("span", { className: "pf-eyebrow" }, "Current"),
        h("h1", null, "论文记录"),
        h("p", null, "当前在看的论文与最近打开过的记录。从记录里可以直接回到森林或精读页面。"),
      ),
      h(
        "div",
        { className: "pf-papers-head-actions" },
        h(Button, { size: "sm", icon: h(IconBook, { size: 15 }), onClick: onBrowse }, "浏览全部论文"),
        onUpload ? h(Button, { size: "sm", variant: "ghost", icon: h(IconUpload, { size: 15 }), onClick: onUpload }, "上传") : null,
      ),
    ),
    !papers.length
      ? h(EmptyState, {
          title: "论文库还是空的",
          description: "先上传或解析一篇论文，这里会记录你的阅读轨迹。",
          action: h(Button, { variant: "primary", icon: h(IconUpload, { size: 15 }), onClick: onUpload }, "上传论文"),
        })
      : current
        ? h(CurrentCard, {
            paper: current,
            onOpenForest: () => onOpenForest(current.id),
            onOpenReader: () => onOpenReader(current.id),
            onOpenGraph: onOpenGraph ? () => onOpenGraph(current.id) : null,
          })
        : h(
            "div",
            { className: "pf-papers-hint" },
            h(IconBook, { size: 22 }),
            h("div", null, h("strong", null, "还没有当前论文"), h("p", null, "从论文库选择一篇，或从下面最近记录里继续。")),
            h(Button, { size: "sm", onClick: onBrowse, trailing: h(IconArrowRight, { size: 14 }) }, "去论文库"),
          ),
    h(
      "section",
      { className: "pf-recent-section" },
      h(SectionTitle, {
        eyebrow: "Recent",
        title: "最近打开",
        description: others.length ? "最多保留 12 条记录。" : "打开论文后会自动记录。",
        actions: others.length
          ? h(Button, { size: "sm", variant: "ghost", icon: h(IconTrash, { size: 14 }), onClick: onClearRecent }, "清空记录")
          : null,
      }),
      others.length
        ? h(
            "div",
            { className: "pf-recent-list" },
            others.map((entry, index) =>
              h(RecentRow, {
                key: entry.id,
                entry,
                index,
                onOpen: () => onOpenForest(entry.paper.id),
                onReader: () => onOpenReader(entry.paper.id),
                onRemove: () => onRemoveRecent(entry.paper.id),
              }),
            ),
          )
        : h(
            "div",
            { className: "pf-recent-empty" },
            h(IconClock, { size: 20 }),
            h(
              "p",
              null,
              current ? "还没有其他论文的记录。" : "打开论文后，最近记录会出现在这里。",
            ),
            h(Button, { size: "sm", variant: "ghost", icon: h(IconChevronRight, { size: 14 }), onClick: onBrowse }, "浏览论文库"),
          ),
    ),
    h(
      "footer",
      { className: "pf-papers-foot" },
      h("span", { className: "pf-muted" }, `论文库：${basename(root) || "插件数据目录"}`),
      h("span", { className: "pf-muted" }, `${formatNumber(papers.length)} 篇论文 · ${formatNumber(papers.reduce((sum, paper) => sum + (Number(paper.treeCount) || 0), 0))} 棵结构树`),
    ),
  );
}
