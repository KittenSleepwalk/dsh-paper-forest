import "./styles.css";
import React from "react";
import { Button, ToastStack } from "./components.js";
import { ForestMark } from "./icons.js";
import { api } from "./http.js";
import { OverviewPage } from "./overview.js";
import { LibraryPage } from "./library.js";
import { PapersPage } from "./papers.js";
import { ForestPage } from "./forest.js";
import { GraphPage } from "./graph-page.js";
import { ReaderPage } from "./reader.js";
import { ConceptDrawer, Rail, SearchOverlay, SettingsDrawer, SetupView, Splash, Topbar } from "./chrome.js";
import { resolveRailTarget } from "./nav.js";
import { ErrorBoundary } from "./error-boundary.js";

const h = React.createElement;
const { useCallback, useEffect, useRef, useState } = React;
const PANEL_ID = "paper-forest";
// 本地偏好键保留旧名：改名不该让用户已保存的界面偏好丢失。
const PREFS_KEY = "dsh-paper-forest:prefs";
const RECENT_KEY = "dsh-paper-forest:recent";
const RECENT_LIMIT = 12;
const EMBLEM_URL = "/paper-forest/api/asset/emblem";

function readPrefs() {
  try {
    const parsed = JSON.parse(localStorage.getItem(PREFS_KEY) || "{}");
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

function writePrefs(patch) {
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify({ ...readPrefs(), ...patch }));
  } catch {
    // Preferences are best-effort.
  }
}

function readRecent() {
  try {
    const parsed = JSON.parse(localStorage.getItem(RECENT_KEY) || "[]");
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((entry) => entry && typeof entry.id === "string" && entry.id);
  } catch {
    return [];
  }
}

function writeRecent(list) {
  try {
    localStorage.setItem(RECENT_KEY, JSON.stringify(list.slice(0, RECENT_LIMIT)));
  } catch {
    // Recent history is best-effort.
  }
}

function useToasts() {
  const [toasts, setToasts] = useState([]);
  const dismiss = useCallback((id) => setToasts((current) => current.filter((toast) => toast.id !== id)), []);
  const push = useCallback(
    (message, tone = "info") => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((current) => [...current.slice(-3), { id, message, tone }]);
      window.setTimeout(() => dismiss(id), 5200);
    },
    [dismiss],
  );
  return { toasts, push, dismiss };
}

function ForestNavIcon({ size = 22 }) {
  return h(ForestMark, { size });
}

const LIBRARY_VIEWS = ["cards", "list", "board"];
const LIBRARY_KINDS = ["all", "research", "survey", "other"];
const LIBRARY_SORTS = ["updated", "title", "year", "nodes"];

function sanitizeLibraryFilters(value) {
  const input = value && typeof value === "object" ? value : {};
  return {
    query: typeof input.query === "string" ? input.query : "",
    kind: LIBRARY_KINDS.includes(input.kind) ? input.kind : "all",
    sort: LIBRARY_SORTS.includes(input.sort) ? input.sort : "updated",
  };
}

function PaperForestPanelInner() {
  const prefs = useRef(readPrefs());
  const [boot, setBoot] = useState({ loading: true, settings: null, overview: null, writingOverview: null, writingError: "", error: "" });
  const [bootError, setBootError] = useState("");
  const [busy, setBusy] = useState(false);
  const [view, setView] = useState("overview");
  const [area, setArea] = useState("library");
  const [conceptArea, setConceptArea] = useState("library");
  const [forestId, setForestId] = useState("");
  const [treeId, setTreeId] = useState("");
  const [nodeId, setNodeId] = useState("");
  const [graphForest, setGraphForest] = useState("");
  const [graphScope, setGraphScope] = useState("all");
  const [conceptId, setConceptId] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [settingsFocus, setSettingsFocus] = useState("");
  const [validation, setValidation] = useState(null);
  const [recent, setRecent] = useState(readRecent);
  const [libraryView, setLibraryView] = useState(() => {
    const saved = readPrefs().libraryView;
    return LIBRARY_VIEWS.includes(saved) ? saved : "cards";
  });
  const [libraryFilters, setLibraryFilters] = useState(() => sanitizeLibraryFilters(readPrefs().libraryFilters));
  const [lang, setLang] = useState(() => (readPrefs().lang === "zh" ? "zh" : "en"));
  const { toasts, push, dismiss } = useToasts();
  const contentRef = useRef(null);

  const load = useCallback(async () => {
    setBoot((current) => ({ ...current, loading: true, error: "" }));
    try {
      const settings = await api("/settings");
      if (!settings.configured) {
        setBoot({ loading: false, settings, overview: null, writingOverview: null, writingError: "", error: "" });
        setBootError("");
        return;
      }
      const [overview, writingOverview] = await Promise.all([
        api("/overview", { allowNotOk: true }),
        api("/overview", { area: "writing", allowNotOk: true }).catch(() => null),
      ]);
      if (overview?.ok === false) {
        setBoot({
          loading: false,
          settings,
          overview: null,
          writingOverview: writingOverview?.ok === false ? null : writingOverview ?? null,
          writingError: writingOverview?.ok === false ? writingOverview.reason || "" : "",
          error: overview.reason || "论文库索引失败",
        });
        setBootError(overview.reason || "");
        return;
      }
      setBoot({
        loading: false,
        settings,
        overview,
        writingOverview: writingOverview?.ok === false ? null : writingOverview ?? null,
        writingError: writingOverview?.ok === false ? writingOverview.reason || "" : "",
        error: "",
      });
      setBootError("");
      const forests = overview?.forests ?? [];
      const savedForest = prefs.current.forestId;
      setForestId((current) => {
        if (forests.some((paper) => paper.id === current)) return current;
        if (forests.some((paper) => paper.id === savedForest)) return savedForest;
        return forests[0]?.id || "";
      });
    } catch (error) {
      setBoot((current) => ({ ...current, loading: false, error: error.message || String(error) }));
      setBootError(error.message || String(error));
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    writeRecent(recent);
  }, [recent]);

  useEffect(() => {
    if (!boot.overview) return;
    const ids = new Set((boot.overview.forests ?? []).map((paper) => paper.id));
    setRecent((current) => {
      const next = current.filter((entry) => ids.has(entry.id));
      return next.length === current.length ? current : next;
    });
  }, [boot.overview]);

  useEffect(() => {
    contentRef.current?.scrollTo?.({ top: 0 });
  }, [view, forestId]);

  useEffect(() => {
    const onKey = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen((value) => !value);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const settings = boot.settings;
  const overview = boot.overview;
  const writingOverview = boot.writingOverview;
  const libraryPapers = overview?.forests ?? [];
  const writingPapers = writingOverview?.forests ?? [];
  const activeOverview = area === "writing" ? writingOverview : overview;
  const papers = area === "writing" ? writingPapers : libraryPapers;
  const currentPaper = papers.find((paper) => paper.id === forestId);

  const pickForestFor = (areaName, currentId) => {
    const list = areaName === "writing" ? writingPapers : libraryPapers;
    if (list.some((paper) => paper.id === currentId)) return currentId;
    return list[0]?.id || "";
  };

  const recordRecent = useCallback((id) => {
    if (!id) return;
    setRecent((current) => [{ id, at: Date.now() }, ...current.filter((entry) => entry.id !== id)].slice(0, RECENT_LIMIT));
  }, []);

  const connect = async (path) => {
    setBusy(true);
    try {
      await api("/settings", { json: { libraryRoot: path } });
      await load();
      push("论文库已连接", "success");
    } catch (error) {
      setBootError(error.message || String(error));
      push(error.message || String(error), "error");
    } finally {
      setBusy(false);
    }
  };

  const refresh = async () => {
    setBusy(true);
    try {
      const [next, nextWriting] = await Promise.all([
        api("/refresh", { method: "POST", timeout: 120000 }),
        api("/refresh", { method: "POST", timeout: 120000, area: "writing" }).catch(() => null),
      ]);
      setBoot((current) => ({
        ...current,
        overview: next,
        writingOverview: nextWriting?.ok === false ? null : nextWriting ?? current.writingOverview,
        writingError: nextWriting?.ok === false ? nextWriting.reason || "" : current.writingError,
        error: "",
      }));
      const forests = area === "writing" ? nextWriting?.forests ?? [] : next?.forests ?? [];
      setForestId((current) => (forests.some((paper) => paper.id === current) ? current : forests[0]?.id || ""));
      push("索引已刷新", "success");
    } catch (error) {
      push(error.message || String(error), "error");
    } finally {
      setBusy(false);
    }
  };

  const saveRoot = async (path) => {
    setBusy(true);
    try {
      await api("/settings", { json: { libraryRoot: path } });
      const [nextSettings, nextOverview, nextWriting] = await Promise.all([
        api("/settings"),
        api("/overview"),
        api("/overview", { area: "writing", allowNotOk: true }).catch(() => null),
      ]);
      setBoot({
        loading: false,
        settings: nextSettings,
        overview: nextOverview,
        writingOverview: nextWriting?.ok === false ? null : nextWriting ?? null,
        writingError: nextWriting?.ok === false ? nextWriting.reason || "" : "",
        error: "",
      });
      const forests = nextOverview?.forests ?? [];
      if (!forests.some((paper) => paper.id === forestId)) setForestId(forests[0]?.id || "");
      push("论文库已更新", "success");
    } catch (error) {
      push(error.message || String(error), "error");
    } finally {
      setBusy(false);
    }
  };

  const validate = async (fix) => {
    setBusy(true);
    try {
      const result = await api("/validate", { json: { fix, area: area === "writing" ? "writing" : "library" } });
      setValidation(result);
      setSettingsOpen(true);
      push(result.ok ? "校验通过" : "校验发现需要处理的问题", result.ok ? "success" : "error");
    } catch (error) {
      push(error.message || String(error), "error");
    } finally {
      setBusy(false);
    }
  };

  const openForest = (id, tree = "", node = "") => {
    if (!id) return;
    setForestId(id);
    setTreeId(tree || "");
    setNodeId(node || "");
    setView("forest");
    recordRecent(id);
    writePrefs({ forestId: id });
  };

  const openGraph = (id = "") => {
    setGraphForest(id || "");
    setGraphScope(id ? "paper" : "all");
    setView("graph");
  };

  const openReader = (id) => {
    if (!id) return;
    const paper = papers.find((item) => item.id === id);
    const sources = paper?.sources ?? {};
    if (!sources.zh && !sources.en) {
      push("这篇论文还没有可读的原文", "info");
      return;
    }
    const nextLang = sources[lang] ? lang : sources.zh ? "zh" : "en";
    if (nextLang !== lang) setLang(nextLang);
    writePrefs({ lang: nextLang, forestId: id });
    setForestId(id);
    recordRecent(id);
    setView("reader");
  };

  const openLibrary = () => {
    setArea("library");
    setForestId((current) => pickForestFor("library", current));
    setView("library");
  };
  const openWriting = () => {
    setArea("writing");
    setForestId((current) => pickForestFor("writing", current));
    setView("writing");
  };
  const openPapers = () => {
    setArea("library");
    setForestId((current) => pickForestFor("library", current));
    setView("papers");
  };
  const openHome = () => {
    setArea("library");
    setForestId((current) => pickForestFor("library", current));
    setView("overview");
  };
  const openConcept = (id, areaName = area) => {
    if (!id) return;
    setConceptId(id);
    setConceptArea(areaName === "writing" ? "writing" : "library");
  };

  const changeLibraryView = (next) => {
    if (!LIBRARY_VIEWS.includes(next)) return;
    setLibraryView(next);
    writePrefs({ libraryView: next });
  };

  const changeLibraryFilters = (next) => {
    const clean = sanitizeLibraryFilters(next);
    setLibraryFilters(clean);
    writePrefs({ libraryFilters: clean });
  };

  const navigate = (id) => {
    const target = resolveRailTarget(id, { papers, forestId, area });
    if (target.notice) push(target.notice, "info");
    if (target.view === "forest" && target.paperId) {
      if (view === "forest" && forestId === target.paperId) return;
      openForest(target.paperId);
    } else if (target.view === "reader" && target.paperId) {
      openReader(target.paperId);
    } else if (target.view === "library") openLibrary();
    else if (target.view === "writing") openWriting();
    else if (target.view === "papers") openPapers();
    else if (target.view === "graph") openGraph("");
    else openHome();
  };

  const navigateSearch = (result) => {
    if (result.type === "paper") openForest(result.forestId || result.id);
    else if (result.type === "tree") openForest(result.forestId, result.treeId);
    else if (result.type === "node") openForest(result.forestId, result.treeId, result.nodeId);
    else if (result.type === "concept") openConcept(result.conceptId || result.id);
  };

  const rootRef = useRef(null);
  const rootObserverRef = useRef(null);
  const fitRoot = useCallback(() => {
    const el = rootRef.current;
    if (!el) return;
    const parent = el.parentElement;
    const parentStyle = parent ? window.getComputedStyle(parent) : null;
    const parentFixed = Boolean(parent && parentStyle && parentStyle.height !== "auto" && parent.clientHeight > 0);
    if (parentFixed) {
      el.style.height = "";
      return;
    }
    const viewportH = window.visualViewport?.height || window.innerHeight;
    const top = el.getBoundingClientRect().top;
    el.style.height = `${Math.max(320, Math.round(viewportH - Math.max(0, top)))}px`;
  }, []);
  const attachRoot = useCallback((node) => {
    rootObserverRef.current?.disconnect();
    rootObserverRef.current = null;
    rootRef.current = node;
    if (!node) return;
    requestAnimationFrame(fitRoot);
    const parent = node.parentElement;
    if (parent && typeof ResizeObserver === "function") {
      const observer = new ResizeObserver(() => fitRoot());
      observer.observe(parent);
      rootObserverRef.current = observer;
    }
  }, [fitRoot]);
  useEffect(() => {
    const onResize = () => fitRoot();
    window.addEventListener("resize", onResize);
    window.visualViewport?.addEventListener("resize", onResize);
    const timer = setTimeout(onResize, 80);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("resize", onResize);
      window.visualViewport?.removeEventListener("resize", onResize);
      rootObserverRef.current?.disconnect();
    };
  }, [fitRoot]);

  if (boot.loading && !settings) return h(Splash);
  if (!settings) {
    return h(
      "div",
      { className: "pf-root", ref: attachRoot },
      h(
        "div",
        { className: "pf-setup" },
        h(
          "div",
          { className: "pf-setup-card" },
          h(ForestMark, { size: 40 }),
          h("h1", null, "论文森林暂时不可用"),
          h("p", null, boot.error || "无法读取插件设置。"),
          h(Button, { variant: "primary", onClick: load }, "重试"),
        ),
      ),
    );
  }
  if (!settings.configured) {
    return h("div", { className: "pf-root", ref: attachRoot }, h(SetupView, { settings, busy, error: bootError, onConnect: connect, onRetry: load }));
  }

  const readerPaper = papers.find((paper) => paper.id === forestId) || papers[0];
  const fallbackView = area === "writing" ? "writing" : "overview";
  const resolvedView = view === "forest" && !forestId ? fallbackView : view === "reader" && !readerPaper ? fallbackView : view;
  const backToArea = () => setView(area === "writing" ? "writing" : "library");
  let page = null;
  if (resolvedView === "forest") {
    page = h(ForestPage, {
      key: forestId,
      forestId,
      papers,
      area,
      onOpenLibrary: backToArea,
      initialTreeId: treeId,
      initialNodeId: nodeId,
      onSwitchPaper: (id) => openForest(id),
      onOpenReader: openReader,
      onOpenGraph: openGraph,
      onConcept: (id) => openConcept(id, area),
      onBack: backToArea,
    });
  } else if (resolvedView === "library" || resolvedView === "writing") {
    const isWriting = resolvedView === "writing";
    page = h(LibraryPage, {
      mode: resolvedView,
      overview: isWriting ? writingOverview : overview,
      papers: isWriting ? writingPapers : libraryPapers,
      loading: boot.loading,
      error: isWriting ? boot.writingError : boot.error,
      busy,
      viewMode: libraryView,
      onViewMode: changeLibraryView,
      filters: libraryFilters,
      onFilters: changeLibraryFilters,
      onOpenForest: (id) => openForest(id),
      onOpenReader: isWriting ? undefined : openReader,
      onOpenSettings: () => setSettingsOpen(true),
      onRefresh: refresh,
      onUpload: isWriting ? undefined : () => {
        setSettingsFocus("upload");
        setSettingsOpen(true);
      },
    });
  } else if (resolvedView === "papers") {
    page = h(PapersPage, {
      papers: libraryPapers,
      root: overview?.root || "",
      currentId: forestId,
      recent,
      onOpenForest: (id) => openForest(id),
      onOpenReader: openReader,
      onOpenGraph: (id) => openGraph(id),
      onRemoveRecent: (id) => setRecent((current) => current.filter((entry) => entry.id !== id)),
      onClearRecent: () => setRecent([]),
      onBrowse: openLibrary,
      onUpload: () => {
        setSettingsFocus("upload");
        setSettingsOpen(true);
      },
    });
  } else if (resolvedView === "graph") {
    page = h(GraphPage, {
      key: `${graphForest}:${graphScope}`,
      forestId: graphForest,
      forests: papers,
      initialScope: graphScope,
      area,
      onOpenForest: (id) => openForest(id),
      onOpenConcept: (id) => openConcept(id, area),
      onOpenNode: openForest,
    });
  } else if (resolvedView === "reader" && readerPaper) {
    page = h(ReaderPage, {
      papers,
      paperId: readerPaper.id,
      lang,
      area,
      onSelectPaper: (id) => {
        const nextPaper = papers.find((paper) => paper.id === id);
        const nextLang = nextPaper?.sources?.[lang] ? lang : nextPaper?.sources?.zh ? "zh" : nextPaper?.sources?.en ? "en" : lang;
        if (nextLang !== lang) setLang(nextLang);
        setForestId(id);
        recordRecent(id);
        writePrefs({ forestId: id, lang: nextLang });
      },
      onLang: (next) => {
        setLang(next);
        writePrefs({ lang: next });
      },
      onOpenForest: (id) => openForest(id),
    });
  } else {
    page = h(OverviewPage, {
      overview,
      papers: libraryPapers,
      loading: boot.loading,
      error: boot.error,
      busy,
      currentId: forestId,
      recent,
      onOpenForest: (id) => openForest(id),
      onOpenReader: (id) => openReader(id),
      onOpenLibrary: openLibrary,
      onOpenPapers: openPapers,
      onOpenGraph: () => openGraph(""),
      onOpenConcept: (id) => openConcept(id, "library"),
      onOpenSettings: () => setSettingsOpen(true),
      onValidate: () => validate(false),
      onUpload: () => {
        setSettingsFocus("upload");
        setSettingsOpen(true);
      },
      onRefresh: refresh,
    });
  }

  const topbarPaper = resolvedView === "forest" || resolvedView === "reader" ? currentPaper || readerPaper : null;
  const pageBoundaryKey = [resolvedView, area, forestId, graphForest, graphScope, conceptId].join(":");
  return h(
    "div",
    { className: "pf-root", ref: attachRoot },
    h(
      "div",
      { className: "pf-shell" },
      h(Rail, {
        view: resolvedView,
        forestId,
        overview,
        writingOverview,
        area,
        onNavigate: navigate,
        onSearch: () => setSearchOpen(true),
        onSettings: () => {
          setSettingsFocus("");
          setSettingsOpen(true);
        },
        onOpenPapers: openPapers,
      }),
      h(
        "main",
        { className: "pf-main" },
        h(Topbar, {
          view: resolvedView,
          paper: topbarPaper,
          busy,
          onHome: openHome,
          onPaper: topbarPaper ? () => openForest(topbarPaper.id) : null,
          onSearch: () => setSearchOpen(true),
          onRefresh: refresh,
          onSettings: () => {
          setSettingsFocus("");
          setSettingsOpen(true);
        },
        }),
        h(
          "div",
          { className: ["pf-content", resolvedView === "reader" ? "is-reader" : "", resolvedView === "forest" ? "is-forest" : ""].filter(Boolean).join(" "), ref: contentRef },
          h(
            ErrorBoundary,
            {
              key: pageBoundaryKey,
              title: "这个页面暂时无法显示",
              description: "页面渲染时遇到异常。可以重试，或从左侧切换到其他页面继续查看。",
            },
            page,
          ),
        ),
      ),
    ),
    h(SearchOverlay, { open: searchOpen, onClose: () => setSearchOpen(false), papers, area, onNavigate: navigateSearch }),
    h(SettingsDrawer, {
      open: settingsOpen,
      focus: settingsFocus,
      onClose: () => {
        setSettingsOpen(false);
        setSettingsFocus("");
      },
      settings,
      validation,
      busy,
      onSaveRoot: saveRoot,
      onRefresh: refresh,
      onValidate: validate,
      pushToast: push,
    }),
    h(ConceptDrawer, {
      conceptId,
      area: conceptArea,
      onClose: () => setConceptId(""),
      onOpenForest: (id) => {
        setConceptId("");
        if (conceptArea !== area) setArea(conceptArea);
        openForest(id);
      },
      onOpenNode: (fid, tid, nid) => {
        setConceptId("");
        if (conceptArea !== area) setArea(conceptArea);
        openForest(fid, tid, nid);
      },
      onConcept: (id) => openConcept(id, conceptArea),
    }),
    h(ToastStack, { toasts, onDismiss: dismiss }),
  );
}

export function PaperForestPanel() {
  return h(
    ErrorBoundary,
    {
      title: "论文森林界面遇到错误",
      description: "界面渲染被中断，其他功能不受影响。重新加载即可恢复。",
      resetLabel: "重新加载界面",
      onReset: () => {
        if (typeof window !== "undefined") window.location.reload();
      },
    },
    h(PaperForestPanelInner),
  );
}

export const inject = ["slots"];

function PaperForestSettingsEmblem() {
  return h(
    "span",
    { className: "pf-settings-emblem", role: "img", "aria-label": "我的徽记" },
    h("img", { src: EMBLEM_URL, alt: "", draggable: false }),
  );
}

function GuideStep(number, title, text) {
  return h(
    "li",
    { className: "pf-settings-step" },
    h("span", { className: "pf-settings-step-num" }, String(number)),
    h(
      "div",
      { className: "pf-settings-step-copy" },
      h("strong", { className: "pf-settings-step-title" }, title),
      h("p", { className: "pf-settings-step-text" }, text),
    ),
  );
}

export function PaperForestSettingsPage() {
  return h(
    "div",
    { className: "pf-settings-page" },
    h(
      "header",
      { className: "pf-settings-header" },
      h(
        "div",
        { className: "pf-settings-head-copy" },
        h("h2", { className: "pf-settings-title" }, "论文森林"),
        h("p", { className: "pf-settings-lede" }, "把一篇论文，长成一片可以漫游的森林。"),
      ),
      PaperForestSettingsEmblem(),
    ),
    h(
      "section",
      { className: "pf-settings-card" },
      h("h3", { className: "pf-settings-card-title" }, "从这里开始"),
      h(
        "p",
        { className: "pf-settings-card-intro" },
        "插件直接接管 paper2forest 的展示层，不需要单独启动服务。",
      ),
      h(
        "ol",
        { className: "pf-settings-steps" },
        GuideStep(
          1,
          "选择论文库根目录",
          "打开论文森林界面里的「设置」，选择论文库根目录；目录应包含 dirs.json，或 references/researches、references/surveys。",
        ),
        GuideStep(
          2,
          "在森林里浏览",
          "从左侧栏进入「论文森林」，在概览、论文面板、论文库、森林、概念网络和精读之间切换。",
        ),
        GuideStep(
          3,
          "搜索与校验",
          "按 Ctrl K 搜索论文、结构树、节点和概念；交付前运行一次校验，把报告里的问题修正。",
        ),
      ),
    ),
    h(
      "div",
      { className: "pf-settings-note" },
      h("span", { className: "pf-settings-note-mark", "aria-hidden": "true" }, "i"),
      h(
        "p",
        { className: "pf-settings-note-text" },
        "论文写作区位于 <libraryRoot>/writing/，与论文库在列表、森林、概念网络、搜索和校验中分区隔离，不会混在一起。",
      ),
    ),
  );
}

export function PaperForestBundleSettings(props) {
  const subject = props && props.subject;
  if (
    !subject ||
    subject.kind !== "bundle" ||
    !subject.pkg ||
    subject.pkg.name !== "@kittensleepwalk/dsh-paper-forest"
  ) {
    return null;
  }
  return PaperForestSettingsPage();
}

export function apply(ctx) {
  if (typeof document !== "undefined") {
    let style = document.querySelector("style[data-dsh-paper-forest]");
    if (!style) {
      style = document.createElement("style");
      style.dataset.dshPaperForest = "true";
      document.head.appendChild(style);
    }
    if (style.textContent !== __CSS__) style.textContent = __CSS__;
  }
  const slots = ctx.slots;
  if (!slots) return;
  ctx.effect(() => {
    const dispose = slots.inject("main", () => slots.register({ name: "main", key: PANEL_ID }, PaperForestPanel));
    return () => dispose?.();
  });
  ctx.effect(() => {
    const dispose = slots.inject("sidebar.panellist", () =>
      slots.register({ name: "sidebar.panellist", id: PANEL_ID, order: 3, label: () => "论文森林" }, ForestNavIcon),
    );
    return () => dispose?.();
  });
  ctx.effect(() => {
    const dispose = slots.inject("plugins.bundle.settings", () =>
      slots.register(
        { name: "plugins.bundle.settings", id: "dsh-paper-forest-settings", order: 144 },
        PaperForestBundleSettings,
      ),
    );
    return () => dispose?.();
  });
}
