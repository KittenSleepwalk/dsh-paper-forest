import React from "react";
import { Button, EmptyState, IconButton, Markdown, Segmented, Spinner, cx, formatNumber, useResource } from "./components.js";
import { IconBook, IconChevronDown, IconDownload, IconTree } from "./icons.js";
import { api, fileUrl } from "./http.js";
import { extractHeadings, splitLeadingTitle } from "./markdown.js";

const h = React.createElement;
const { useEffect, useMemo, useRef, useState } = React;

export function ReaderPage({ papers, paperId, lang, area = "library", onSelectPaper, onLang, onOpenForest }) {
  const paper = papers.find((item) => item.id === paperId);
  const resource = useResource(() => api(`/reader?forest=${encodeURIComponent(paperId)}&lang=${lang}`, { area }), [paperId, lang, area]);
  const data = resource.data;
  const content = data?.ok ? data.content || "" : "";
  const split = useMemo(() => splitLeadingTitle(content), [content]);
  const displayContent = split.content;
  const displayTitle = split.title || data?.paper?.title || paper?.title;
  const headings = useMemo(() => extractHeadings(displayContent).filter((heading) => heading.level <= 3), [displayContent]);
  const [progress, setProgress] = useState(0);
  const [activeId, setActiveId] = useState("");
  const [fontScale, setFontScale] = useState(1);
  const scrollRef = useRef(null);
  const articleRef = useRef(null);

  useEffect(() => {
    setProgress(0);
    setActiveId("");
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
  }, [paperId, lang, content]);

  useEffect(() => {
    const element = scrollRef.current;
    if (!element) return undefined;
    const onScroll = () => {
      const max = element.scrollHeight - element.clientHeight;
      setProgress(max > 0 ? Math.min(1, element.scrollTop / max) : 0);
      const article = articleRef.current;
      if (!article) return;
      const offset = element.scrollTop + 140;
      let current = headings[0]?.id ?? "";
      for (const heading of headings) {
        const target = article.querySelector(`[id="${CSS.escape(heading.id)}"]`);
        if (!target) continue;
        if (target.offsetTop <= offset) current = heading.id;
      }
      setActiveId(current);
    };
    element.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => element.removeEventListener("scroll", onScroll);
  }, [headings, content]);

  const jumpTo = (id) => {
    const element = articleRef.current?.querySelector(`[id="${CSS.escape(id)}"]`);
    if (!element || !scrollRef.current) return;
    scrollRef.current.scrollTo({ top: element.offsetTop - 24, behavior: "smooth" });
  };

  const availableLangs = [];
  if (paper?.sources?.en) availableLangs.push({ value: "en", label: "English" });
  if (paper?.sources?.zh) availableLangs.push({ value: "zh", label: "中文" });

  return h(
    "div",
    { className: "pf-page pf-reader-page" },
    h(
      "header",
      { className: "pf-reader-toolbar" },
      h(
        "div",
        { className: "pf-reader-picker" },
        h(IconBook, { size: 16 }),
        h(
          "select",
          { value: paperId, onChange: (event) => onSelectPaper(event.target.value), "aria-label": "选择论文" },
          papers.map((item) => h("option", { key: item.id, value: item.id }, item.title)),
        ),
        h(IconChevronDown, { size: 14, className: "pf-select-caret" }),
      ),
      h(
        "div",
        { className: "pf-reader-controls" },
        availableLangs.length > 1 ? h(Segmented, { size: "sm", value: lang, onChange: onLang, options: availableLangs }) : null,
        h(
          "div",
          { className: "pf-font-controls" },
          h(IconButton, {
            label: "缩小字号",
            icon: h("span", { className: "pf-fs" }, "A-"),
            size: "sm",
            onClick: () => setFontScale((value) => Math.max(0.85, value - 0.08)),
          }),
          h(IconButton, {
            label: "放大字号",
            icon: h("span", { className: "pf-fs is-large" }, "A+"),
            size: "sm",
            onClick: () => setFontScale((value) => Math.min(1.35, value + 0.08)),
          }),
        ),
        h(Button, { size: "sm", icon: h(IconTree, { size: 14 }), onClick: () => onOpenForest(paperId) }, "结构"),
        data?.file
          ? h(
              "a",
              { className: "pf-btn pf-btn-ghost pf-btn-sm", href: fileUrl(data.file, true, area), target: "_blank", rel: "noreferrer" },
              h(IconDownload, { size: 14 }),
              h("span", { className: "pf-btn-label" }, "下载"),
            )
          : null,
      ),
      h("div", { className: "pf-reader-progress", style: { "--progress": `${Math.round(progress * 100)}%` } }),
    ),
    resource.loading
      ? h("div", { className: "pf-loading-page" }, h(Spinner, { size: 20 }), h("p", null, "打开论文…"))
      : resource.error || !data?.ok
        ? h(
            "div",
            { className: "pf-reader-empty" },
            h(EmptyState, {
              title: resource.error || "这个语言版本还不存在",
              description: data?.reason || "可以切换到另一种语言，或回到结构树阅读节点摘要。",
              action: h(Button, { icon: h(IconTree, { size: 15 }), onClick: () => onOpenForest(paperId) }, "打开结构树"),
            }),
          )
        : h(
            "div",
            { className: "pf-reader-layout" },
            h(
              "aside",
              { className: "pf-reader-toc" },
              h("span", { className: "pf-eyebrow" }, "Contents"),
              headings.length
                ? h(
                    "nav",
                    null,
                    headings.map((heading) =>
                      h(
                        "button",
                        {
                          key: heading.id,
                          type: "button",
                          className: cx("pf-toc-item", `is-h${heading.level}`, activeId === heading.id && "is-active"),
                          onClick: () => jumpTo(heading.id),
                        },
                        heading.text,
                      ),
                    ),
                  )
                : h("p", { className: "pf-muted" }, "没有可用的标题"),
            ),
            h(
              "div",
              { className: "pf-reader-scroll", ref: scrollRef },
              h(
                "article",
                { className: "pf-reader-article", ref: articleRef, style: { "--font-scale": fontScale } },
                h(
                  "header",
                  { className: "pf-reader-article-head" },
                  h("span", { className: "pf-eyebrow" }, paper?.kind === "survey" ? "Survey" : "Paper"),
                  h("h1", null, displayTitle),
                  h(
                    "p",
                    null,
                    `${lang === "zh" ? "中文译本" : "原文"} · ${formatNumber(content.length)} 字 · 约 ${Math.max(1, Math.round(content.length / 450))} 分钟`,
                    data.truncated ? " · 已截断" : "",
                  ),
                ),
                h(Markdown, { content: displayContent, baseDir: data.dir, className: "pf-reader-md", area }),
              ),
            ),
          ),
  );
}
