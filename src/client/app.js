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

const h = React.createElement;
const { useCallback, useEffect, useRef, useState } = React;
const PANEL_ID = "paper-forest";
// 本地偏好键保留旧名：改名不该让用户已保存的界面偏好丢失。
const PREFS_KEY = "dsh-paper-forest:prefs";
const RECENT_KEY = "dsh-paper-forest:recent";
const RECENT_LIMIT = 12;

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

export function PaperForestPanel() {
  const prefs = useRef(readPrefs());
  const [boot, setBoot] = useState({ loading: true, settings: null, overview: null, error: "" });
  const [bootError, setBootError] = useState("");
  const [busy, setBusy] = useState(false);
  const [view, setView] = useState("overview");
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
        setBoot({ loading: false, settings, overview: null, error: "" });
        setBootError("");
        return;
      }
      const overview = await api("/overview", { allowNotOk: true });
      if (overview?.ok === false) {
        setBoot({ loading: false, settings, overview: null, error: overview.reason || "论文库索引失败" });
        setBootError(overview.reason || "");
        return;
      }
      setBoot({ loading: false, settings, overview, error: "" });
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
  const papers = overview?.forests ?? [];
  const currentPaper = papers.find((paper) => paper.id === forestId);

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
      const next = await api("/refresh", { method: "POST", timeout: 120000 });
      setBoot((current) => ({ ...current, overview: next, error: "" }));
      const forests = next?.forests ?? [];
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
      const [nextSettings, nextOverview] = await Promise.all([api("/settings"), api("/overview")]);
      setBoot({ loading: false, settings: nextSettings, overview: nextOverview, error: "" });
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
      const result = await api("/validate", { json: { fix } });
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

  const openLibrary = () => setView("library");
  const openPapers = () => setView("papers");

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
    if (id === "papers") openPapers();
    else if (id === "library" || id === "forest") openLibrary();
    else if (id === "graph") openGraph("");
    else if (id === "reader") {
      if (papers.length) openReader(forestId || papers[0]?.id);
      else {
        push("论文库里还没有论文", "info");
        openLibrary();
      }
    }
    else setView("overview");
  };

  const navigateSearch = (result) => {
    if (result.type === "paper") openForest(result.forestId || result.id);
    else if (result.type === "tree") openForest(result.forestId, result.treeId);
    else if (result.type === "node") openForest(result.forestId, result.treeId, result.nodeId);
    else if (result.type === "concept") setConceptId(result.conceptId || result.id);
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
  let page = null;
  if (view === "forest" && forestId) {
    page = h(ForestPage, {
      key: forestId,
      forestId,
      papers,
      onOpenLibrary: () => setView("library"),
      initialTreeId: treeId,
      initialNodeId: nodeId,
      onSwitchPaper: (id) => openForest(id),
      onOpenReader: openReader,
      onOpenGraph: openGraph,
      onConcept: setConceptId,
      onBack: openLibrary,
    });
  } else if (view === "library") {
    page = h(LibraryPage, {
      overview,
      papers,
      loading: boot.loading,
      error: boot.error,
      busy,
      viewMode: libraryView,
      onViewMode: changeLibraryView,
      filters: libraryFilters,
      onFilters: changeLibraryFilters,
      onOpenForest: (id) => openForest(id),
      onOpenReader: openReader,
      onOpenSettings: () => setSettingsOpen(true),
      onRefresh: refresh,
      onUpload: () => {
        setSettingsFocus("upload");
        setSettingsOpen(true);
      },
    });
  } else if (view === "papers") {
    page = h(PapersPage, {
      papers,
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
  } else if (view === "graph") {
    page = h(GraphPage, {
      key: `${graphForest}:${graphScope}`,
      forestId: graphForest,
      forests: papers,
      initialScope: graphScope,
      onOpenForest: (id) => openForest(id),
      onOpenConcept: setConceptId,
      onOpenNode: openForest,
    });
  } else if (view === "reader" && readerPaper) {
    page = h(ReaderPage, {
      papers,
      paperId: readerPaper.id,
      lang,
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
      papers,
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
      onOpenConcept: setConceptId,
      onOpenSettings: () => setSettingsOpen(true),
      onValidate: () => validate(false),
      onUpload: () => {
        setSettingsFocus("upload");
        setSettingsOpen(true);
      },
      onRefresh: refresh,
    });
  }

  const railView = view === "forest" ? "library" : view;
  const topbarPaper = view === "forest" || view === "reader" ? currentPaper || readerPaper : null;
  return h(
    "div",
    { className: "pf-root", ref: attachRoot },
    h(
      "div",
      { className: "pf-shell" },
      h(Rail, {
        view: railView,
        forestId,
        overview,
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
          view,
          paper: topbarPaper,
          busy,
          onHome: () => setView("overview"),
          onPaper: topbarPaper ? () => openForest(topbarPaper.id) : null,
          onSearch: () => setSearchOpen(true),
          onRefresh: refresh,
          onSettings: () => {
          setSettingsFocus("");
          setSettingsOpen(true);
        },
        }),
        h("div", { className: ["pf-content", view === "reader" ? "is-reader" : "", view === "forest" ? "is-forest" : ""].filter(Boolean).join(" "), ref: contentRef }, page),
      ),
    ),
    h(SearchOverlay, { open: searchOpen, onClose: () => setSearchOpen(false), papers, onNavigate: navigateSearch }),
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
      onClose: () => setConceptId(""),
      onOpenForest: (id) => {
        setConceptId("");
        openForest(id);
      },
      onOpenNode: (fid, tid, nid) => {
        setConceptId("");
        openForest(fid, tid, nid);
      },
      onConcept: setConceptId,
    }),
    h(ToastStack, { toasts, onDismiss: dismiss }),
  );
}

export const inject = ["slots"];

export function apply(ctx) {
  if (typeof document !== "undefined" && !document.querySelector("style[data-dsh-paper-forest]")) {
    const style = document.createElement("style");
    style.dataset.dshPaperForest = "true";
    style.textContent = __CSS__;
    document.head.appendChild(style);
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
}
