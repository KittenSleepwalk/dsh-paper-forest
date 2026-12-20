import React from "react";
import {
  Button,
  ErrorState,
  Spinner,
  StatCard,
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
  IconFolder,
  IconGraph,
  IconReader,
  IconRefresh,
  IconSettings,
  IconSpark,
  IconTree,
  IconUpload,
  IconCheck,
} from "./icons.js";
import { authorsOf, kindShort, statusLabel, venueOf } from "./library.js";

const h = React.createElement;

function MiniPaper({ paper, onOpen, onReader }) {
  return h(
    "div",
    { className: "pf-mini-paper" },
    h("span", { className: "pf-mini-paper-status" }, statusLabel(paper.status)),
    h("strong", { className: "pf-mini-paper-title", title: paper.title }, paper.title),
    h("span", { className: "pf-mini-paper-meta" }, [venueOf(paper), authorsOf(paper)].filter(Boolean).join(" · ") || paper.id),
    h(
      "div",
      { className: "pf-mini-paper-actions" },
      h(Button, { size: "sm", variant: "primary", icon: h(IconTree, { size: 14 }), onClick: onOpen }, "进入森林"),
      onReader ? h(Button, { size: "sm", icon: h(IconReader, { size: 14 }), onClick: onReader }, "精读") : null,
    ),
  );
}

function RecentList({ papers, onOpen, onOpenLibrary }) {
  if (!papers.length) {
    return h("p", { className: "pf-muted pf-dash-empty" }, "还没有论文。上传后用 paper2forest 解析，它们会出现在这里。");
  }
  return h(
    "div",
    { className: "pf-dash-list" },
    papers.map((paper, index) =>
      h(
        "button",
        {
          key: paper.id,
          type: "button",
          className: "pf-dash-row",
          onClick: () => onOpen(paper.id),
          title: paper.title,
        },
        h("span", { className: "pf-dash-row-index" }, String(index + 1).padStart(2, "0")),
        h(
          "span",
          { className: "pf-dash-row-main" },
          h("span", { className: "pf-dash-row-title" }, paper.title),
          h(
            "span",
            { className: "pf-dash-row-sub" },
            [kindShort(paper), venueOf(paper), authorsOf(paper)].filter(Boolean).join(" · "),
          ),
        ),
        h(
          "span",
          { className: "pf-dash-row-metrics" },
          h("span", null, h(IconTree, { size: 12 }), paper.treeCount),
          h("span", null, h(IconGraph, { size: 12 }), paper.nodeCount),
          h("span", null, h(IconSpark, { size: 12 }), paper.conceptCount),
        ),
        h("span", { className: "pf-dash-row-updated" }, timeAgo(paper.updatedAt)),
        h(IconChevronRight, { size: 15, className: "pf-dash-row-arrow" }),
      ),
    ),
    h(
      "button",
      { type: "button", className: "pf-dash-more", onClick: onOpenLibrary },
      "查看全部论文",
      h(IconArrowRight, { size: 14 }),
    ),
  );
}

export function OverviewPage({
  overview,
  papers,
  loading,
  error,
  busy,
  currentId,
  recent,
  onOpenForest,
  onOpenReader,
  onOpenLibrary,
  onOpenPapers,
  onOpenGraph,
  onOpenConcept,
  onOpenSettings,
  onValidate,
  onUpload,
  onRefresh,
}) {
  if (loading && !overview) {
    return h(
      "div",
      { className: "pf-page pf-loading-page" },
      h(Spinner, { size: 22 }),
      h("p", null, "正在生长论文森林…"),
    );
  }
  if (error) {
    return h(
      "div",
      { className: "pf-page" },
      h(ErrorState, {
        description: error,
        action: h(Button, { onClick: onRefresh, icon: h(IconRefresh, { size: 15 }) }, "重试"),
      }),
    );
  }
  if (!overview?.ok) {
    return h(
      "div",
      { className: "pf-page" },
      h(ErrorState, {
        title: "还没有连接论文库",
        description: overview?.reason || "配置论文库根目录后，这里会展示你的论文、结构树与概念网络。",
        action: h(Button, { variant: "primary", onClick: onOpenSettings, icon: h(IconFolder, { size: 15 }) }, "连接论文库"),
      }),
    );
  }

  const sorted = [...(papers ?? [])].sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
  const counts = overview.counts ?? {};
  const warnings = overview.warnings ?? [];
  const topConcepts = overview.topConcepts ?? [];
  const current = sorted.find((paper) => paper.id === currentId) || null;
  const recentPapers = (recent ?? [])
    .map((entry) => sorted.find((paper) => paper.id === entry.id))
    .filter(Boolean)
    .slice(0, 3);

  return h(
    "div",
    { className: "pf-page pf-overview" },
    h(
      "header",
      { className: "pf-dash-head" },
      h(
        "div",
        { className: "pf-dash-head-copy" },
        h("span", { className: "pf-eyebrow" }, "Your research map"),
        h("h1", null, "论文森林"),
        h(
          "p",
          null,
          `${formatNumber(counts.papers)} 篇论文，${formatNumber(counts.trees)} 棵结构树，${formatNumber(counts.concepts)} 个跨论文概念。选一篇，从它的结构树开始。`,
        ),
        h(
          "div",
          { className: "pf-dash-root", title: overview.root },
          h(IconFolder, { size: 13 }),
          h("span", null, basename(overview.root) || "未连接"),
          h("em", null, "插件数据目录"),
          overview.generatedAt ? h("span", { className: "pf-dash-root-time" }, `索引于 ${timeAgo(overview.generatedAt)}`) : null,
        ),
      ),
      h(
        "div",
        { className: "pf-dash-head-actions" },
        h(Button, { variant: "primary", icon: h(IconBook, { size: 16 }), onClick: onOpenLibrary }, "打开论文库"),
        h(Button, { icon: h(IconGraph, { size: 16 }), onClick: onOpenGraph, disabled: !sorted.length }, "概念网络"),
        h(Button, { size: "sm", variant: "ghost", icon: h(IconRefresh, { size: 14 }), onClick: onRefresh, loading: busy }, "刷新"),
      ),
    ),
    h(
      "div",
      { className: "pf-stats" },
      h(StatCard, {
        label: "论文",
        value: formatNumber(counts.papers),
        suffix: "篇",
        icon: h(IconBook, { size: 18 }),
        tone: "green",
        hint: `${formatNumber(counts.researches)} 研究 · ${formatNumber(counts.surveys)} 综述`,
      }),
      h(StatCard, {
        label: "结构树",
        value: formatNumber(counts.trees),
        suffix: "棵",
        icon: h(IconTree, { size: 18 }),
        tone: "moss",
        hint: "每篇论文的多套拆解视角",
      }),
      h(StatCard, {
        label: "结构节点",
        value: formatNumber(counts.nodes),
        suffix: "个",
        icon: h(IconGraph, { size: 18 }),
        tone: "sand",
        hint: "论证、证据与章节的最小单元",
      }),
      h(StatCard, {
        label: "概念",
        value: formatNumber(counts.concepts),
        suffix: "个",
        icon: h(IconSpark, { size: 18 }),
        tone: "amber",
        hint: "跨论文复用与连接的知识点",
      }),
    ),
    h(
      "div",
      { className: "pf-dash-grid" },
      h(
        "div",
        { className: "pf-dash-main" },
        h(
          "section",
          { className: "pf-dash-panel" },
          h(SectionTitle, {
            eyebrow: "Recently updated",
            title: "最近更新",
            description: "点击任意一行直接进入这篇论文的结构森林。",
            actions: h(Button, { size: "sm", variant: "ghost", onClick: onOpenLibrary, trailing: h(IconChevronRight, { size: 14 }) }, "论文库"),
          }),
          h(RecentList, { papers: sorted.slice(0, 6), onOpen: onOpenForest, onOpenLibrary }),
        ),
        recentPapers.length
          ? h(
              "section",
              { className: "pf-dash-panel" },
              h(SectionTitle, {
                eyebrow: "Pick up again",
                title: "继续阅读",
                actions: h(Button, { size: "sm", variant: "ghost", onClick: onOpenPapers }, "全部记录"),
              }),
              h(
                "div",
                { className: "pf-dash-recent" },
                recentPapers.map((paper) =>
                  h(
                    "button",
                    {
                      key: paper.id,
                      type: "button",
                      className: "pf-dash-recent-item",
                      onClick: () => onOpenForest(paper.id),
                    },
                    h("span", { className: "pf-dash-recent-title" }, paper.title),
                    h("span", { className: "pf-dash-recent-meta" }, `${paper.treeCount} 棵树 · ${paper.nodeCount} 节点`),
                  ),
                ),
              ),
            )
          : null,
      ),
      h(
        "aside",
        { className: "pf-dash-aside" },
        h(
          "section",
          { className: "pf-dash-panel pf-dash-current" },
          h(
            "header",
            { className: "pf-panel-head" },
            h("h3", null, "当前论文"),
            current ? h("span", { className: "pf-status-dot is-ok" }) : null,
          ),
          current
            ? h(MiniPaper, {
                paper: current,
                onOpen: () => onOpenForest(current.id),
                onReader: () => onOpenReader(current.id),
              })
            : h(
                "div",
                { className: "pf-dash-current-empty" },
                h("p", null, "还没有选择论文。"),
                sorted[0]
                  ? h(Button, { size: "sm", variant: "primary", onClick: () => onOpenForest(sorted[0].id) }, "从第一篇开始")
                  : h(Button, { size: "sm", icon: h(IconUpload, { size: 14 }), onClick: onUpload }, "上传论文"),
              ),
        ),
        h(
          "section",
          { className: "pf-panel pf-dash-panel" },
          h("header", { className: "pf-panel-head" }, h("h3", null, "概念密度"), h("span", { className: "pf-muted" }, "Top 20")),
          topConcepts.length
            ? h(
                "div",
                { className: "pf-concept-cloud" },
                topConcepts.slice(0, 20).map((concept) =>
                  h(
                    "button",
                    {
                      key: concept.id,
                      type: "button",
                      className: "pf-concept-chip",
                      style: { "--count": concept.count },
                      onClick: () => onOpenConcept(concept.id),
                      title: concept.summary || concept.title,
                    },
                    concept.title,
                    h("span", null, concept.count),
                  ),
                ),
              )
            : h("p", { className: "pf-muted pf-panel-empty" }, "解析论文后，跨论文概念会在这里聚合。"),
        ),
        h(
          "section",
          { className: "pf-panel pf-dash-panel" },
          h(
            "header",
            { className: "pf-panel-head" },
            h("h3", null, "库健康"),
            h("span", { className: cx("pf-status-text", warnings.length && "is-warn") }, warnings.length ? `${warnings.length} 条提示` : "状态正常"),
          ),
          h(
            "dl",
            { className: "pf-health-list" },
            h("div", null, h("dt", null, "根目录"), h("dd", { title: overview.root }, basename(overview.root) || "未配置")),
            h("div", null, h("dt", null, "索引时间"), h("dd", null, timeAgo(overview.generatedAt))),
            h("div", null, h("dt", null, "最近更新"), h("dd", null, sorted[0] ? timeAgo(sorted[0].updatedAt) : "—")),
          ),
          warnings.length ? h("ul", { className: "pf-warning-list" }, warnings.slice(0, 3).map((warning, index) => h("li", { key: index }, warning))) : null,
          h(
            "div",
            { className: "pf-panel-actions" },
            h(Button, { size: "sm", icon: h(IconCheck, { size: 14 }), onClick: onValidate }, "运行校验"),
            h(Button, { size: "sm", variant: "ghost", icon: h(IconSettings, { size: 14 }), onClick: onOpenSettings }, "设置"),
          ),
        ),
      ),
    ),
  );
}
