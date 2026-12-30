import React from "react";
import ReactDOM from "react-dom";
import { IconClose, IconSearch, IconSpark } from "./icons.js";
import { renderMarkdown } from "./markdown.js";

const h = React.createElement;

export function cx(...values) {
  return values.filter(Boolean).join(" ");
}

export function useResource(loader, deps) {
  const [state, setState] = React.useState({ loading: true, data: null, error: "" });
  const [tick, setTick] = React.useState(0);
  React.useEffect(() => {
    let alive = true;
    setState((prev) => ({ ...prev, loading: true, error: "" }));
    Promise.resolve()
      .then(loader)
      .then((data) => {
        if (alive) setState({ loading: false, data, error: "" });
      })
      .catch((error) => {
        if (alive) setState({ loading: false, data: null, error: error?.message || String(error) });
      });
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, tick]);
  const reload = React.useCallback(() => setTick((value) => value + 1), []);
  return { ...state, reload };
}

export function formatNumber(value) {
  return new Intl.NumberFormat("zh-CN").format(Number(value) || 0);
}

export function timeAgo(value) {
  if (!value) return "未记录";
  const time = typeof value === "number" ? value : Date.parse(value);
  if (!Number.isFinite(time)) return "未记录";
  const diff = Date.now() - time;
  if (diff < 60_000) return "刚刚";
  if (diff < 3_600_000) return `${Math.floor(diff / 60_000)} 分钟前`;
  if (diff < 86_400_000) return `${Math.floor(diff / 3_600_000)} 小时前`;
  if (diff < 2_592_000_000) return `${Math.floor(diff / 86_400_000)} 天前`;
  return new Date(time).toLocaleDateString("zh-CN", { year: "numeric", month: "short", day: "numeric" });
}

export function basename(path) {
  return String(path || "").split(/[\\/]/).filter(Boolean).pop() || "";
}

export function Spinner({ size = 16, label = "加载中" }) {
  return h(
    "span",
    { className: "pf-spinner", role: "status", "aria-label": label, style: { width: size, height: size } },
    h("span", { className: "pf-spinner-ring" }),
  );
}

export function Button({
  variant = "secondary",
  size = "md",
  icon = null,
  trailing = null,
  loading = false,
  className = "",
  children,
  ...rest
}) {
  return h(
    "button",
    {
      type: "button",
      ...rest,
      className: cx("pf-btn", `pf-btn-${variant}`, `pf-btn-${size}`, loading && "is-loading", className),
      disabled: rest.disabled || loading,
    },
    loading ? h(Spinner, { size: 14 }) : icon,
    children ? h("span", { className: "pf-btn-label" }, children) : null,
    trailing,
  );
}

export function IconButton({ label, icon, size = "md", className = "", ...rest }) {
  return h(
    "button",
    {
      type: "button",
      ...rest,
      className: cx("pf-icon-btn", `pf-icon-btn-${size}`, className),
      "aria-label": label,
      title: label,
    },
    icon,
  );
}

export function Pill({ tone = "neutral", icon = null, children, className = "", ...rest }) {
  return h(
    "span",
    { ...rest, className: cx("pf-pill", `pf-pill-${tone}`, rest.onClick && "pf-pill-is-clickable", className) },
    icon,
    children,
  );
}

export function EmptyState({ icon = h(IconSpark, { size: 26 }), title, description, action = null, compact = false }) {
  return h(
    "div",
    { className: cx("pf-empty", compact && "is-compact") },
    h("div", { className: "pf-empty-icon" }, icon),
    h("h3", null, title),
    description ? h("p", null, description) : null,
    action ? h("div", { className: "pf-empty-action" }, action) : null,
  );
}

export function ErrorState({ title = "出了点问题", description, action = null }) {
  return h(EmptyState, {
    title,
    description,
    icon: h("span", { className: "pf-empty-glyph" }, "!"),
    action,
  });
}

export function StatCard({ label, value, suffix = "", icon = null, tone = "green", hint = "" }) {
  return h(
    "div",
    { className: cx("pf-stat", `pf-stat-${tone}`) },
    h("div", { className: "pf-stat-top" }, h("span", { className: "pf-stat-label" }, label), icon),
    h(
      "div",
      { className: "pf-stat-value" },
      h("strong", null, value),
      suffix ? h("span", null, suffix) : null,
    ),
    hint ? h("p", { className: "pf-stat-hint" }, hint) : null,
  );
}

export function Segmented({ options, value, onChange, size = "md", ariaLabel = "" }) {
  return h(
    "div",
    { className: cx("pf-segmented", `pf-segmented-${size}`), role: "tablist", "aria-label": ariaLabel },
    options.map((option) =>
      h(
        "button",
        {
          key: option.value,
          type: "button",
          role: "tab",
          "aria-selected": value === option.value,
          className: value === option.value ? "is-active" : "",
          onClick: () => onChange(option.value),
          title: option.title || option.label,
        },
        option.icon,
        h("span", null, option.label),
      ),
    ),
  );
}

export function SectionTitle({ eyebrow, title, description, actions = null }) {
  return h(
    "div",
    { className: "pf-section-title" },
    h(
      "div",
      null,
      eyebrow ? h("span", { className: "pf-eyebrow" }, eyebrow) : null,
      h("h2", null, title),
      description ? h("p", null, description) : null,
    ),
    actions ? h("div", { className: "pf-section-actions" }, actions) : null,
  );
}

export function Markdown({ content, baseDir = "", className = "", area = "" }) {
  const html = React.useMemo(() => renderMarkdown(content || "", baseDir, area), [content, baseDir, area]);
  return h("div", { className: cx("pf-markdown", className), dangerouslySetInnerHTML: { __html: html } });
}

// 弹层必须挂进 .pf-root 才能继承 --pf-* 主题变量（portal 到 body 会让背景/边框变量失效）。
function portalTarget() {
  if (typeof document === "undefined") return null;
  return document.querySelector(".pf-root") || document.body;
}

export function Modal({ open, onClose, title, subtitle = "", width = 720, children, footer = null, flush = false, bare = false }) {
  React.useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => {
      if (event.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);
  if (!open || typeof document === "undefined") return null;
  return ReactDOM.createPortal(
    h(
      "div",
      { className: "pf-overlay", role: "presentation", onMouseDown: (event) => event.target === event.currentTarget && onClose?.() },
      h(
        "div",
        { className: cx("pf-modal", flush && "is-flush", bare && "is-bare"), role: "dialog", "aria-modal": "true", "aria-label": title, style: { maxWidth: width } },
        bare
          ? null
          : h(
              "header",
              { className: "pf-modal-head" },
              h(
                "div",
                null,
                h("h2", null, title),
                subtitle ? h("p", null, subtitle) : null,
              ),
              h(IconButton, { label: "关闭", icon: h(IconClose, { size: 18 }), onClick: onClose }),
            ),
        h("div", { className: "pf-modal-body" }, children),
        footer ? h("footer", { className: "pf-modal-foot" }, footer) : null,
      ),
    ),
    portalTarget(),
  );
}

export function Drawer({ open, onClose, title, subtitle = "", children, footer = null, width = 440 }) {
  React.useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => {
      if (event.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);
  if (!open || typeof document === "undefined") return null;
  return ReactDOM.createPortal(
    h(
      "div",
      { className: "pf-overlay pf-overlay-drawer", role: "presentation", onMouseDown: (event) => event.target === event.currentTarget && onClose?.() },
      h(
        "aside",
        { className: "pf-drawer", role: "dialog", "aria-modal": "true", "aria-label": title, style: { width } },
        h(
          "header",
          { className: "pf-drawer-head" },
          h("div", null, h("h2", null, title), subtitle ? h("p", null, subtitle) : null),
          h(IconButton, { label: "关闭", icon: h(IconClose, { size: 18 }), onClick: onClose }),
        ),
        h("div", { className: "pf-drawer-body" }, children),
        footer ? h("footer", { className: "pf-drawer-foot" }, footer) : null,
      ),
    ),
    portalTarget(),
  );
}

export function ToastStack({ toasts, onDismiss }) {
  if (!toasts.length) return null;
  return h(
    "div",
    { className: "pf-toasts", role: "status", "aria-live": "polite" },
    toasts.map((toast) =>
      h(
        "div",
        { key: toast.id, className: cx("pf-toast", `pf-toast-${toast.tone || "info"}`) },
        h("span", { className: "pf-toast-dot" }),
        h("div", { className: "pf-toast-text" }, toast.message),
        h(IconButton, { label: "关闭提示", icon: h(IconClose, { size: 14 }), size: "sm", onClick: () => onDismiss(toast.id) }),
      ),
    ),
  );
}

export function SearchField({ value, onChange, placeholder = "搜索论文、节点、概念…", autoFocus = false, onKeyDown = null, size = "md" }) {
  return h(
    "label",
    { className: cx("pf-search-field", `pf-search-field-${size}`) },
    h(IconSearch, { size: 17 }),
    h("input", {
      value,
      onChange: (event) => onChange(event.target.value),
      placeholder,
      autoFocus,
      onKeyDown,
      spellCheck: false,
      "aria-label": placeholder,
    }),
    value
      ? h(IconButton, {
          label: "清除",
          icon: h(IconClose, { size: 14 }),
          size: "sm",
          onClick: () => onChange(""),
        })
      : null,
  );
}

export function KindBadge({ kind }) {
  const label = kind === "survey" ? "综述" : kind === "concept" ? "概念" : kind === "tree" ? "结构树" : "研究";
  return h("span", { className: cx("pf-kind", `pf-kind-${kind}`) }, label);
}
