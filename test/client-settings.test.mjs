import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";

const SOURCE = readFileSync(new URL("../dist/client.js", import.meta.url), "utf8");
const MODULE_ID = "@kittensleepwalk/dsh-paper-forest";
const SLOT = "plugins.bundle.settings";
const SUBJECT = { kind: "bundle", pkg: { name: MODULE_ID } };

function createReact() {
  const hook = () => {};
  return {
    Component: class Component {},
    Fragment: Symbol("Fragment"),
    createElement(type, props, ...children) {
      return { type, props: props || {}, children };
    },
    useCallback: hook,
    useEffect: hook,
    useMemo: hook,
    useRef: hook,
    useState: hook,
  };
}

function flatten(node, output = []) {
  if (node === null || node === undefined || typeof node === "boolean") return output;
  if (Array.isArray(node)) {
    for (const child of node) flatten(child, output);
    return output;
  }
  if (typeof node === "string" || typeof node === "number") {
    output.push({ type: "#text", text: String(node) });
    return output;
  }
  output.push(node);
  for (const child of node.children || []) flatten(child, output);
  return output;
}

test("paper-forest registers a header-only plugin page settings entry", () => {
  let loaded = null;
  let styles = 0;
  const document = {
    head: {
      appendChild() {
        styles += 1;
      },
    },
    querySelector() {
      return null;
    },
    createElement() {
      return { dataset: {}, textContent: "" };
    },
  };
  const sandbox = {
    window: {
      __ModuleLoader__: {
        load(definition) {
          loaded = definition;
        },
      },
    },
    document,
    setTimeout() {
      return 1;
    },
    clearTimeout() {},
    console,
  };
  vm.runInNewContext(SOURCE, sandbox, { filename: "dist/client.js" });
  assert.ok(loaded);
  const mod = loaded.factory((id) => {
    if (id === "react") return createReact();
    if (id === "react-dom") return { createPortal: (children) => children };
    throw new Error("unexpected external " + id);
  });
  assert.equal(loaded.id, MODULE_ID);

  const registrations = [];
  const injections = [];
  const effects = [];
  const supported = new Set(["main", "sidebar.panellist", SLOT]);
  const slots = {
    inject(name, factory) {
      injections.push(name);
      if (!supported.has(name)) return () => {};
      return factory();
    },
    register(options, component) {
      registrations.push({ ...options, component, module: loaded.id });
      return () => {};
    },
  };
  mod.apply({
    slots,
    effect(fn) {
      effects.push(fn());
    },
  });

  try {
    assert.ok(injections.includes(SLOT));
    const section = registrations.find((entry) => entry.name === SLOT);
    assert.ok(section);
    assert.equal(section.id, "dsh-paper-forest-settings");
    assert.equal(section.order, 144);
    assert.equal(section.module, MODULE_ID);
    assert.equal(section.component, mod.PaperForestBundleSettings);
    assert.equal(section.component({}), null);
    assert.equal(section.component({ subject: { kind: "row", pkg: { name: MODULE_ID }, row: { id: "x" } } }), null);
    assert.equal(section.component({ subject: { kind: "bundle", pkg: { name: "@other/plugin" } } }), null);

    const nodes = flatten(section.component({ subject: SUBJECT }));
    const types = nodes.map((node) => node.type);
    const text = nodes.filter((node) => node.type === "#text").map((node) => node.text).join("");
    assert.ok(nodes.some((node) => node.type === "img" && node.props.src === "/paper-forest/api/asset/emblem"));
    assert.ok(nodes.some((node) => node.type === "section" && node.props.className === "pf-settings-card"));
    assert.ok(nodes.some((node) => node.type === "ol"));
    const emblem = nodes.find((node) => node.type === "span" && node.props["aria-label"] === "我的徽记");
    assert.ok(emblem);
    assert.equal(emblem.props.role, "img");
    assert.equal(nodes.some((node) => node.type === "svg"), false);
    assert.match(text, /^论文森林把一篇论文，长成一片可以漫游的森林。从这里开始/);
    for (const expected of [
      "打开论文森林界面里的「设置」，选择论文库根目录；目录应包含 dirs.json，或 references/researches、references/surveys。",
      "从左侧栏进入「论文森林」，在概览、论文面板、论文库、森林、概念网络和精读之间切换。",
      "按 Ctrl K 搜索论文、结构树、节点和概念；交付前运行一次校验，把报告里的问题修正。",
      "论文写作区位于 <libraryRoot>/writing/",
    ]) {
      assert.ok(text.includes(expected));
    }
    assert.equal(types.some((type) => ["button", "input", "select", "textarea", "form", "a"].includes(type)), false);
    assert.equal(styles, 1);
  } finally {
    for (const dispose of effects.reverse()) {
      if (typeof dispose === "function") dispose();
    }
  }
});

test("paper-forest refreshes a stale injected stylesheet", () => {
  let loaded = null;
  const style = { dataset: { dshPaperForest: "true" }, textContent: "/* stale */" };
  const document = {
    head: {
      appendChild() {
        throw new Error("an existing style element must be reused");
      },
    },
    querySelector(selector) {
      assert.equal(selector, "style[data-dsh-paper-forest]");
      return style;
    },
    createElement() {
      throw new Error("an existing style element must be reused");
    },
  };
  const sandbox = {
    window: {
      __ModuleLoader__: {
        load(definition) {
          loaded = definition;
        },
      },
    },
    document,
    setTimeout() {
      return 1;
    },
    clearTimeout() {},
    console,
  };
  vm.runInNewContext(SOURCE, sandbox, { filename: "dist/client.js" });
  const mod = loaded.factory((id) => {
    if (id === "react") return createReact();
    if (id === "react-dom") return { createPortal: (children) => children };
    throw new Error("unexpected external " + id);
  });
  mod.apply({ slots: null, effect() {} });
  assert.match(style.textContent, /\.pf-settings-page/);
  assert.match(style.textContent, /\.pf-settings-emblem/);
});
