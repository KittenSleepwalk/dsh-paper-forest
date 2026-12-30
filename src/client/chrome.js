import React from "react";
import {
  Button,
  Drawer,
  IconButton,
  Markdown,
  Modal,
  SearchField,
  Spinner,
  basename,
  cx,
  formatNumber,
  timeAgo,
  useResource,
} from "./components.js";
import {
  ForestMark,
  IconAlert,
  IconBook,
  IconCards,
  IconCheck,
  IconChevronRight,
  IconClose,
  IconDownload,
  IconFolder,
  IconGraph,
  IconInfo,
  IconPen,
  IconReader,
  IconRefresh,
  IconSearch,
  IconSettings,
  IconSpark,
  IconTree,
  IconUpload,
} from "./icons.js";
import { api, fileUrl, uploadUrl } from "./http.js";
import { RAIL_ITEMS } from "./nav.js";

const h = React.createElement;
const { useEffect, useMemo, useRef, useState } = React;

export function Splash() {
  return h(
    "div",
    { className: "pf-splash" },
    h(ForestMark, { size: 42, className: "pf-splash-mark" }),
    h("h1", null, "论文森林"),
    h("p", null, "正在读取论文库…"),
    h(Spinner, { size: 18 }),
  );
}

export function SetupView({ settings, busy, error, onConnect, onRetry }) {
  const candidates = settings?.candidates ?? [];
  const preferred =
    candidates.find((item) => item.valid)?.path ||
    candidates.find((item) => item.exists)?.path ||
    settings?.libraryRoot ||
    "";
  const [path, setPath] = useState(preferred);
  useEffect(() => {
    setPath(preferred);
  }, [preferred]);
  return h(
    "div",
    { className: "pf-setup" },
    h(
      "div",
      { className: "pf-setup-card" },
      h("div", { className: "pf-setup-brand" }, h(ForestMark, { size: 34 }), h("span", null, "Paper Forest")),
      h("h1", null, "连接你的论文库"),
      h("p", null, "论文森林读取 paper2forest 生成的结构树与概念文件。选择一个已有的论文库目录，或先运行技能生成第一篇论文。"),
      error ? h("div", { className: "pf-inline-error" }, h(IconAlert, { size: 15 }), error) : null,
      h(
        "div",
        { className: "pf-setup-field" },
        h("label", { htmlFor: "pf-root-input" }, "论文库根目录"),
        h("input", {
          id: "pf-root-input",
          value: path,
          onChange: (event) => setPath(event.target.value),
              placeholder: "例如 D:\\paper-library\\paper2forest",
          spellCheck: false,
          onKeyDown: (event) => event.key === "Enter" && path.trim() && onConnect(path.trim()),
        }),
      ),
      candidates.length
        ? h(
            "div",
            { className: "pf-setup-candidates" },
            h("span", { className: "pf-muted" }, "检测到的目录"),
            candidates.map((item) =>
              h(
                "button",
                {
                  key: item.path,
                  type: "button",
                  className: cx("pf-candidate", item.path === path && "is-active", !item.exists && "is-missing"),
                  onClick: () => setPath(item.path),
                  title: item.path,
                },
                h(IconFolder, { size: 14 }),
                h("span", null, item.path),
                item.valid
                  ? h("em", null, "可用")
                  : item.exists
                    ? h("em", { className: "is-warn" }, "结构不完整")
                    : h("em", { className: "is-missing" }, "不存在"),
              ),
            ),
          )
        : null,
      h(
        "div",
        { className: "pf-setup-actions" },
        h(
          Button,
          {
            variant: "primary",
            size: "lg",
            loading: busy,
            disabled: !path.trim(),
            onClick: () => onConnect(path.trim()),
            trailing: h(IconChevronRight, { size: 16 }),
          },
          "进入森林",
        ),
        h(Button, { variant: "ghost", icon: h(IconRefresh, { size: 15 }), onClick: onRetry }, "重新检测"),
      ),
      h(
        "div",
        { className: "pf-setup-hint" },
        h(IconInfo, { size: 15 }),
        h(
          "div",
          null,
          h("strong", null, "目录结构"),
          h("code", null, "references/researches/<论文id>/<论文id>.forest.json"),
          h("code", null, "references/researches/<论文id>/trees/<树>/<树>.pmeta"),
          h("code", null, "concepts/concept-*.md"),
        ),
      ),
    ),
  );
}

export function Rail({ view, forestId, overview, writingOverview, area = "library", onNavigate, onSearch, onSettings, onOpenPapers }) {
  const activeOverview = area === "writing" ? writingOverview : overview;
  const papers = activeOverview?.forests ?? [];
  const paper = papers.find((item) => item.id === forestId);
  const icons = {
    overview: IconSpark,
    library: IconBook,
    writing: IconPen,
    papers: IconCards,
    forest: IconTree,
    reader: IconReader,
    graph: IconGraph,
  };
  const items = RAIL_ITEMS.map((item) => ({ ...item, hint: item.hint(overview, writingOverview, area), icon: icons[item.id] }));
  return h(
    "aside",
    { className: "pf-rail" },
    h(
      "div",
      { className: "pf-rail-brand" },
      h("span", { className: "pf-brand-mark" }, h(ForestMark, { size: 30 })),
      h("div", null, h("strong", null, "论文森林"), h("span", null, "PAPER FOREST")),
    ),
    h(
      "button",
      { type: "button", className: "pf-rail-search", onClick: onSearch },
      h(IconSearch, { size: 16 }),
      h("span", null, "搜索论文、节点、概念"),
      h("kbd", null, "Ctrl K"),
    ),
    h(
      "nav",
      { className: "pf-rail-nav", "aria-label": "论文森林导航" },
      items.map((item) => {
        const Icon = item.icon;
        return h(
          "button",
          {
            key: item.id,
            type: "button",
            className: cx("pf-rail-item", view === item.id && "is-active"),
            "aria-current": view === item.id ? "page" : undefined,
            onClick: () => onNavigate(item.id),
          },
          h(Icon, { size: 18 }),
          h("span", { className: "pf-rail-label" }, item.label),
          h("span", { className: "pf-rail-hint" }, item.hint),
        );
      }),
    ),
    paper
      ? h(
          "button",
          { type: "button", className: "pf-rail-current", onClick: () => (area === "writing" ? onNavigate("forest") : onOpenPapers?.()), title: area === "writing" ? "打开当前森林" : "查看论文面板" },
          h(
            "span",
            { className: "pf-rail-current-head" },
            h("span", { className: "pf-eyebrow" }, "Current"),
            h(IconChevronRight, { size: 13 }),
          ),
          h("strong", { title: paper.title }, paper.title),
          h("span", { className: "pf-rail-current-meta" }, `${paper.treeCount} 棵树 · ${paper.conceptCount} 概念`),
          h("span", { className: "pf-rail-current-link" }, area === "writing" ? "打开森林" : "论文面板"),
        )
      : h(
          "button",
          { type: "button", className: "pf-rail-current is-empty", onClick: () => (area === "writing" ? onNavigate("writing") : onOpenPapers?.()), title: area === "writing" ? "前往论文写作" : "查看论文面板" },
          h(IconTree, { size: 18 }),
          h("span", null, papers.length ? "选择一篇论文开始" : "还没有论文"),
        ),
    h(
      "div",
      { className: "pf-rail-foot" },
      h(
        "div",
        { className: "pf-rail-root", title: activeOverview?.root || overview?.root },
        h("span", { className: cx("pf-status-dot", activeOverview?.warnings?.length ? "is-warn" : "is-ok") }),
        h("span", null, basename(activeOverview?.root) || "未连接"),
      ),
      h(IconButton, { label: "设置", icon: h(IconSettings, { size: 17 }), onClick: onSettings }),
    ),
  );
}

export function Topbar({ view, paper, onHome, onPaper, onSearch, onRefresh, onSettings, busy }) {
  const labels = { overview: "概览", papers: "论文面板", library: "论文库", writing: "论文写作", forest: "森林", graph: "概念网络", reader: "精读" };
  const showPaper = Boolean(paper) && (view === "forest" || view === "reader");
  return h(
    "header",
    { className: "pf-topbar" },
    h(
      "div",
      { className: "pf-crumbs" },
      h("button", { type: "button", className: "pf-crumb-link", onClick: onHome }, "论文森林"),
      h(IconChevronRight, { size: 13, className: "pf-crumb-sep" }),
      showPaper ? h("button", { type: "button", className: "pf-crumb-link", onClick: onPaper, title: paper.title }, paper.title) : null,
      showPaper ? h(IconChevronRight, { size: 13, className: "pf-crumb-sep" }) : null,
      h("span", { className: "pf-crumb-current" }, labels[view] || "概览"),
    ),
    h(
      "div",
      { className: "pf-topbar-actions" },
      h(IconButton, { label: "搜索（Ctrl K）", icon: h(IconSearch, { size: 17 }), onClick: onSearch }),
      h(IconButton, { label: "重新索引", icon: h(IconRefresh, { size: 17 }), onClick: onRefresh, disabled: busy }),
      h(IconButton, { label: "设置", icon: h(IconSettings, { size: 17 }), onClick: onSettings }),
    ),
  );
}

function Highlight({ text, query }) {
  const value = String(text ?? "");
  const q = query.trim();
  if (!q) return value;
  const index = value.toLowerCase().indexOf(q.toLowerCase());
  if (index < 0) return value;
  return [value.slice(0, index), h("mark", { key: "m" }, value.slice(index, index + q.length)), value.slice(index + q.length)];
}

export function SearchOverlay({ open, onClose, papers, onNavigate, area = "library" }) {
  const [input, setInput] = useState("");
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const resource = useResource(
    () => (query ? api(`/search?q=${encodeURIComponent(query)}&limit=30`, { area }) : Promise.resolve({ ok: true, results: [] })),
    [query, area],
  );

  useEffect(() => {
    if (!open) return undefined;
    const timer = window.setTimeout(() => setQuery(input.trim()), 220);
    return () => window.clearTimeout(timer);
  }, [input, open]);

  useEffect(() => {
    if (open) {
      setInput("");
      setQuery("");
      setActive(0);
    }
  }, [open]);

  const results = resource.data?.results ?? [];
  const groups = useMemo(() => {
    const order = ["paper", "tree", "concept", "node"];
    const labels = { paper: "论文", tree: "结构树", concept: "概念", node: "结构节点" };
    return order
      .map((type) => ({ type, label: labels[type], items: results.filter((item) => item.type === type) }))
      .filter((group) => group.items.length);
  }, [results]);
  const flat = groups.flatMap((group) => group.items);

  const bodyRef = useRef(null);
  useEffect(() => {
    if (!open) return;
    const target = bodyRef.current?.querySelector(".pf-search-result.is-active");
    target?.scrollIntoView({ block: "nearest" });
  }, [active, query, open]);

  useEffect(() => {
    setActive(0);
  }, [query]);

  const choose = (result) => {
    if (!result) return;
    onClose();
    onNavigate(result);
  };

  const onKeyDown = (event) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((value) => Math.min(flat.length - 1, value + 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((value) => Math.max(0, value - 1));
    } else if (event.key === "Enter") {
      event.preventDefault();
      // 输入还在防抖窗口内时，回车只触发搜索，避免打开上一个关键词的首条结果。
      if (input.trim() !== query) {
        setQuery(input.trim());
        return;
      }
      choose(flat[active]);
    }
  };

  let offset = 0;
  return h(
    Modal,
    { open, onClose, width: 760, bare: true, flush: true },
    h(
      "div",
      { className: "pf-search-modal" },
      h(
        "div",
        { className: "pf-search-head" },
        h(
          "div",
          { className: "pf-search-head-row" },
          h(SearchField, {
            value: input,
            onChange: setInput,
            autoFocus: true,
            placeholder: "搜索论文、结构树、节点、概念…",
            onKeyDown,
          }),
          h(IconButton, { label: "关闭搜索", icon: h(IconClose, { size: 18 }), onClick: onClose }),
        ),
        h(
          "p",
          { className: "pf-search-tip" },
          h(IconSearch, { size: 14 }),
          "输入关键词，支持论文标题、节点摘要与概念名。",
        ),
      ),
      h(
        "div",
        { className: "pf-search-body", ref: bodyRef },
        !query
          ? h(
              "div",
              { className: "pf-search-idle" },
              h("span", { className: "pf-eyebrow" }, "Quick jump"),
              h(
                "div",
                { className: "pf-search-quick" },
                papers.slice(0, 6).map((paper) =>
                  h(
                    "button",
                    {
                      key: paper.id,
                      type: "button",
                      onClick: () => {
                        onClose();
                        onNavigate({ type: "paper", id: paper.id, forestId: paper.id, title: paper.title });
                      },
                    },
                    h(IconTree, { size: 15 }),
                    h("span", null, paper.title),
                    h("em", null, `${paper.treeCount} 树`),
                  ),
                ),
              ),
            )
          : resource.loading
            ? h("div", { className: "pf-search-loading" }, h(Spinner, { size: 16 }), "搜索中…")
            : resource.error
              ? h(
                  "div",
                  { className: "pf-search-empty" },
                  h("strong", null, "搜索失败"),
                  h("p", null, resource.error),
                )
            : flat.length === 0
              ? h(
                  "div",
                  { className: "pf-search-empty" },
                  h("strong", null, "没有找到匹配项"),
                  h("p", null, "试试更短的关键词，或检查论文库是否已经索引。"),
                )
              : groups.map((group) => {
                  const start = offset;
                  offset += group.items.length;
                  return h(
                    "section",
                    { key: group.type, className: "pf-search-group" },
                    h("span", { className: "pf-search-group-title" }, `${group.label} · ${group.items.length}`),
                    group.items.map((item, index) =>
                      h(
                        "button",
                        {
                          key: `${item.type}-${item.id}`,
                          type: "button",
                          className: cx("pf-search-result", start + index === active && "is-active"),
                          onMouseEnter: () => setActive(start + index),
                          onClick: () => choose(item),
                        },
                        h(
                          "span",
                          { className: cx("pf-search-result-icon", `is-${item.type}`) },
                          item.type === "paper"
                            ? h(IconTree, { size: 15 })
                            : item.type === "concept"
                              ? h(IconSpark, { size: 15 })
                              : item.type === "tree"
                                ? h(IconTree, { size: 15 })
                                : h(IconGraph, { size: 15 }),
                        ),
                        h(
                          "span",
                          { className: "pf-search-result-text" },
                          h("strong", null, h(Highlight, { text: item.title, query })),
                          h("span", null, h(Highlight, { text: item.subtitle || item.snippet || "", query })),
                        ),
                        h(IconChevronRight, { size: 14, className: "pf-search-result-arrow" }),
                      ),
                    ),
                  );
                }),
      ),
      h(
        "footer",
        { className: "pf-search-foot" },
        h("span", null, h("kbd", null, "↑"), h("kbd", null, "↓"), "移动", h("kbd", null, "Enter"), "打开"),
        h("span", null, h("kbd", null, "Esc"), "关闭"),
        h("span", { className: "pf-search-count" }, query ? `${flat.length} 个结果` : `${papers.length} 篇论文`),
      ),
    ),
  );
}

export function SettingsDrawer({ open, onClose, focus, settings, validation, busy, onSaveRoot, onRefresh, onValidate, pushToast }) {
  const [root, setRoot] = useState(settings?.libraryRoot || "");
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef(null);
  const uploadRef = useRef(null);
  const [dragging, setDragging] = useState(false);
  const candidates = settings?.candidates ?? [];

  useEffect(() => {
    if (open) setRoot(settings?.libraryRoot || "");
  }, [open, settings?.libraryRoot]);

  useEffect(() => {
    if (!open || focus !== "upload") return undefined;
    const id = requestAnimationFrame(() => uploadRef.current?.scrollIntoView({ block: "center", behavior: "smooth" }));
    return () => cancelAnimationFrame(id);
  }, [open, focus]);

  const upload = async (file) => {
    if (!file) return;
    if (!/\.(pdf|md)$/i.test(file.name)) {
      pushToast("只支持 .pdf 或 .md 文件", "error");
      return;
    }
    if (file.size > 200 * 1024 * 1024) {
      pushToast("文件超过 200 MB 上限", "error");
      return;
    }
    setUploading(true);
    try {
      const response = await fetch(uploadUrl(file.name), { method: "POST", body: file });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok || payload.ok === false) throw new Error(payload.reason || `上传失败（HTTP ${response.status}）`);
      pushToast(`已上传到 incoming/${payload.name}，可以让 paper2forest 技能开始解析`, "success");
      await onRefresh();
    } catch (error) {
      pushToast(error.message || String(error), "error");
    } finally {
      setUploading(false);
    }
  };

  const status = settings?.status;
  return h(
    Drawer,
    {
      open,
      onClose,
      title: "论文森林设置",
      subtitle: "数据目录、校验与上传",
      width: 480,
      footer: h(Button, { onClick: onClose }, "完成"),
    },
    h(
      "section",
      { className: "pf-settings-section" },
      h("h3", null, "论文库位置"),
      h(
        "div",
        { className: "pf-setup-field" },
        h("input", {
          value: root,
          onChange: (event) => setRoot(event.target.value),
          placeholder: "论文库根目录",
          spellCheck: false,
        }),
      ),
      candidates.length
        ? h(
            "div",
            { className: "pf-candidate-list" },
            candidates.map((item) =>
              h(
                "button",
                {
                  key: item.path,
                  type: "button",
                  className: cx("pf-candidate", item.path === root && "is-active", !item.exists && "is-missing"),
                  onClick: () => setRoot(item.path),
                  title: item.path,
                },
                h(IconFolder, { size: 14 }),
                h("span", null, basename(item.path) || item.path),
                item.valid ? h("em", null, "可用") : h("em", { className: "is-warn" }, item.exists ? "不完整" : "不存在"),
              ),
            ),
          )
        : null,
      h(
        "div",
        { className: "pf-settings-actions" },
        h(Button, { variant: "primary", size: "sm", loading: busy, disabled: !root.trim(), onClick: () => onSaveRoot(root.trim()) }, "保存并重新索引"),
        h(Button, { size: "sm", variant: "ghost", icon: h(IconRefresh, { size: 14 }), onClick: onRefresh }, "刷新"),
      ),
      status
        ? h(
            "div",
            { className: "pf-settings-status" },
            h(
              "span",
              { className: cx("pf-status-line", status.valid ? "is-ok" : "is-warn") },
              status.valid ? h(IconCheck, { size: 14 }) : h(IconAlert, { size: 14 }),
              status.valid ? "目录结构有效" : status.reason || "目录结构不完整",
            ),
            h("p", null, `${formatNumber(status.counts?.papers)} 篇论文 · ${formatNumber(status.counts?.trees)} 棵树 · ${formatNumber(status.counts?.nodes)} 个节点`),
            h("p", { className: "pf-muted" }, `索引：${timeAgo(status.indexedAt)}`),
            settings?.writingRoot ? h("p", { className: "pf-muted" }, `论文写作区：${settings.writingRoot}`) : null,
            status.warnings?.length
              ? h("ul", { className: "pf-warning-list" }, status.warnings.slice(0, 5).map((warning, index) => h("li", { key: index }, warning)))
              : null,
          )
        : null,
    ),
    h(
      "section",
      { className: "pf-settings-section" },
      h("h3", null, "校验"),
      h("p", { className: "pf-muted" }, "检查 forest.json、pmeta、Markdown frontmatter 与概念文件的一致性。"),
      h(
        "div",
        { className: "pf-settings-actions" },
        h(Button, { size: "sm", icon: h(IconCheck, { size: 14 }), loading: busy, onClick: () => onValidate(false) }, "运行校验"),
              h(Button, { size: "sm", variant: "ghost", disabled: busy, onClick: () => onValidate(true) }, "检查并修复"),
      ),
      validation
        ? h(
            "div",
            { className: "pf-validation" },
            validation.results?.map((result) =>
              h(
                "div",
                { key: result.name, className: cx("pf-validation-item", result.ok ? "is-ok" : "is-warn") },
                h("strong", null, result.ok ? h(IconCheck, { size: 14 }) : h(IconAlert, { size: 14 }), result.name),
                h("pre", null, result.summary || "没有输出"),
              ),
            ),
          )
        : null,
    ),
    h(
      "section",
      { className: "pf-settings-section", ref: uploadRef },
      h("h3", null, "上传论文"),
      h(
        "div",
        {
          className: cx("pf-dropzone", dragging && "is-dragging"),
          onClick: () => fileRef.current?.click(),
          onDragOver: (event) => {
            event.preventDefault();
            setDragging(true);
          },
          onDragLeave: (event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) setDragging(false);
          },
          onDrop: (event) => {
            event.preventDefault();
            setDragging(false);
            upload(event.dataTransfer.files?.[0]);
          },
          role: "button",
          tabIndex: 0,
          onKeyDown: (event) => {
            if (event.key !== "Enter" && event.key !== " ") return;
            event.preventDefault();
            fileRef.current?.click();
          },
        },
        uploading ? h(Spinner, { size: 18 }) : h(IconUpload, { size: 20 }),
        h("strong", null, uploading ? "上传中…" : "拖入 PDF 或 Markdown"),
        h("span", null, "文件会放入 incoming/，随后由 paper2forest 技能解析"),
        h("input", {
          ref: fileRef,
          type: "file",
          accept: ".pdf,.md,text/markdown,application/pdf",
          hidden: true,
          onChange: (event) => {
            upload(event.target.files?.[0]);
            event.target.value = "";
          },
        }),
      ),
    ),
    h(
      "section",
      { className: "pf-settings-section pf-settings-about" },
      h("h3", null, "关于"),
      h("p", null, h("strong", null, "@kittensleepwalk/dsh-paper-forest"), " · 原生 DSH 页面，无外部 Web 服务。"),
      h("p", { className: "pf-muted" }, "结构树与概念文件来自 paper2forest 技能；插件负责呈现与检索。只有你主动触发的上传与「检查并修复」会写入论文库。"),
    ),
  );
}

export function ConceptDrawer({ conceptId, area = "library", onClose, onOpenForest, onOpenNode, onConcept }) {
  const resource = useResource(
    () => (conceptId ? api(`/concept/${encodeURIComponent(conceptId)}`, { area }) : Promise.resolve(null)),
    [conceptId, area],
  );
  const data = resource.data;
  const concept = data?.ok ? data.concept : null;
  const grouped = useMemo(() => {
    const map = new Map();
    for (const appearance of concept?.appearances ?? []) {
      const key = appearance.forestId;
      if (!map.has(key)) map.set(key, { title: appearance.paperTitle || key, id: key, items: [] });
      map.get(key).items.push(appearance);
    }
    return [...map.values()];
  }, [concept]);
  return h(
    Drawer,
    { open: Boolean(conceptId), onClose, title: "概念档案", subtitle: conceptId || "", width: 500 },
    resource.loading
      ? h("div", { className: "pf-detail-loading" }, h(Spinner, { size: 18 }), "读取概念…")
      : resource.error || !concept
        ? h("p", { className: "pf-inline-error" }, h(IconAlert, { size: 15 }), resource.error || data?.reason)
        : h(
            "div",
            { className: "pf-concept-detail" },
            h(
              "div",
              { className: "pf-concept-detail-head" },
              h("span", { className: "pf-tag" }, concept.tag || "概念"),
              h("span", { className: "pf-muted" }, `${concept.count} 处出现`),
            ),
            h("h2", null, concept.title),
            concept.summary ? h("p", { className: "pf-concept-summary" }, concept.summary) : null,
            concept.file
              ? h(
                  "a",
                  { className: "pf-btn pf-btn-ghost pf-btn-sm pf-concept-file", href: fileUrl(concept.file, true, area), target: "_blank", rel: "noreferrer" },
                  h(IconDownload, { size: 14 }),
                  h("span", { className: "pf-btn-label" }, "下载概念文件"),
                )
              : null,
            concept.body
              ? h(Markdown, { content: concept.body, baseDir: concept.file ? concept.file.replace(/[^/]+$/, "") : "", area })
              : null,
            concept.links?.length
              ? h(
                  "section",
                  { className: "pf-concept-section" },
                  h("h3", null, "关联概念"),
                  h(
                    "div",
                    { className: "pf-concept-inline" },
                    concept.links.map((link) =>
                      h(
                        "button",
                        {
                          key: `${link.id}-${link.relation}`,
                          type: "button",
                          className: "pf-concept-chip is-small",
                          title: link.detail || link.relation,
                          onClick: () => onConcept(link.id),
                        },
                        link.id.replace(/^concept-/, ""),
                      ),
                    ),
                  ),
                )
              : null,
            grouped.length
              ? h(
                  "section",
                  { className: "pf-concept-section" },
                  h("h3", null, "出现在"),
                  grouped.map((group) =>
                    h(
                      "div",
                      { key: group.id, className: "pf-concept-appearance-group" },
                      h(
                        "button",
                        { type: "button", className: "pf-concept-appearance-paper", onClick: () => onOpenForest(group.id) },
                        h(IconTree, { size: 14 }),
                        group.title,
                      ),
                      group.items.map((item, index) =>
                        h(
                          "button",
                          {
                            key: `${item.treeId}-${index}`,
                            type: "button",
                            className: "pf-concept-appearance",
                            onClick: () =>
                              item.treeId && (item.nodeId || item.parentNodeId)
                                ? onOpenNode(item.forestId, item.treeId, item.nodeId || item.parentNodeId)
                                : onOpenForest(item.forestId),
                          },
                          h("span", null, item.nodeTitle || item.nodeId),
                          h("em", null, item.treeTitle || "结构树"),
                        ),
                      ),
                    ),
                  ),
                )
              : null,
            concept.sources?.length
              ? h(
                  "section",
                  { className: "pf-concept-section" },
                  h("h3", null, "原文出处"),
                  concept.sources.map((source, index) =>
                    h(
                      "blockquote",
                      { key: index, className: "pf-concept-source" },
                      h("p", null, source.content),
                      h("footer", null, source.paper || source.path || "未标注来源"),
                    ),
                  ),
                )
              : null,
          ),
  );
}
