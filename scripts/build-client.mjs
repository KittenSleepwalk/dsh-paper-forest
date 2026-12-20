#!/usr/bin/env node
// Bundles the native React client into the single file DSH loads through
// window.__ModuleLoader__. The app has no third-party UI dependencies, so a
// small deterministic CommonJS-style bundler keeps the package buildable
// without pulling a toolchain into the plugin.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(fileURLToPath(new URL("..", import.meta.url)));
const ENTRY = "src/client/app.js";
const OUT = "dist/client.js";
// bundle 的模块 id 必须是**完整包名**（scoped 也带 scope）：DSH 客户端按包名索引 bundle，
// 参见已安装的 @kittensleepwalk/dsh-local-llm、@copylee/dsh-free-search 的 client 产物。
const PKG_NAME = JSON.parse(readFileSync(path.join(ROOT, "package.json"), "utf8")).name;
const EXTERNALS = new Set(["react", "react-dom", "react-dom/client", "react/jsx-runtime"]);

const toId = (absolute) => path.relative(ROOT, absolute).split(path.sep).join("/");

function resolveModule(spec, importer) {
  if (!spec.startsWith(".")) {
    if (EXTERNALS.has(spec)) return spec;
    throw new Error(`Unsupported external import "${spec}" in ${toId(importer)}`);
  }
  const base = path.resolve(path.dirname(importer), spec);
  const candidates = [base, `${base}.js`, `${base}.mjs`, path.join(base, "index.js")];
  const found = candidates.find((candidate) => existsSync(candidate) && !candidate.endsWith(".css"));
  if (!found) throw new Error(`Cannot resolve "${spec}" from ${toId(importer)}`);
  return toId(found);
}

function namedBindings(clause) {
  const inner = clause.slice(1, -1).trim();
  if (!inner) return [];
  return inner.split(",").map((part) => {
    const piece = part.trim();
    if (!piece) return null;
    const [imported, local] = piece.split(/\s+as\s+/);
    return { imported: imported.trim(), local: (local || imported).trim() };
  }).filter(Boolean);
}

function transform(file, source, cssParts) {
  const id = toId(file);
  const isEntry = id === ENTRY;
  let code = source;
  const append = [];

  const importPattern = /^import\b[\s\S]*?;/gm;
  const statements = [];
  let match;
  while ((match = importPattern.exec(code))) statements.push({ start: match.index, end: match.index + match[0].length, text: match[0] });

  for (const statement of statements.reverse()) {
    const text = statement.text;
    const specMatch = /from\s+"([^"]+)"/.exec(text) || /^import\s+"([^"]+)"/.exec(text);
    if (!specMatch) throw new Error(`Cannot parse import in ${id}: ${text.slice(0, 120)}`);
    const spec = specMatch[1];
    if (spec.endsWith(".css")) {
      if (!cssParts.has(spec)) cssParts.set(spec, readFileSync(path.resolve(path.dirname(file), spec), "utf8"));
      code = `${code.slice(0, statement.start)}${code.slice(statement.end)}`;
      continue;
    }
    const target = resolveModule(spec, file);
    const clause = text.replace(/^import\s+/, "").replace(/\s+from\s+"[^"]+";?\s*$/s, "").trim();
    let replacement;
    if (!clause) {
      replacement = `__require(${JSON.stringify(target)});`;
    } else if (clause.startsWith("* as ")) {
      const local = clause.slice(5).trim();
      replacement = `const ${local} = __require(${JSON.stringify(target)});`;
    } else if (clause.startsWith("{")) {
      const bindings = namedBindings(clause)
        .map(({ imported, local }) => (imported === local ? imported : `${imported}: ${local}`))
        .join(", ");
      replacement = `const { ${bindings} } = __require(${JSON.stringify(target)});`;
    } else {
      const comma = clause.indexOf(",");
      const local = (comma >= 0 ? clause.slice(0, comma) : clause).trim();
      const rest = comma >= 0 ? clause.slice(comma + 1).trim() : "";
      const parts = [
        `const __default_${local} = __interop(__require(${JSON.stringify(target)}));`,
        `const ${local} = __default_${local}.default ?? __default_${local};`,
      ];
      if (rest.startsWith("{")) {
        const bindings = namedBindings(rest)
          .map(({ imported, local: name }) => (imported === name ? imported : `${imported}: ${name}`))
          .join(", ");
        parts.push(`const { ${bindings} } = __require(${JSON.stringify(target)});`);
      }
      replacement = parts.join("\n");
    }
    code = `${code.slice(0, statement.start)}${replacement}${code.slice(statement.end)}`;
  }

  code = code.replace(/^export\s+(async\s+)?function\s+([\w$]+)/gm, (_, asyncWord, name) => {
    append.push(`exports.${name} = ${name};`);
    return `${asyncWord || ""}function ${name}`;
  });
  code = code.replace(/^export\s+(const|let|var)\s+([\w$]+)/gm, (_, kind, name) => {
    append.push(`exports.${name} = ${name};`);
    return `${kind} ${name}`;
  });
  code = code.replace(/^export\s+class\s+([\w$]+)/gm, (_, name) => {
    append.push(`exports.${name} = ${name};`);
    return `class ${name}`;
  });
  code = code.replace(/^export\s+default\s+/gm, "exports.default = ");
  code = code.replace(/^export\s*\{([^}]*)\};?/gm, (_, inner) => {
    inner
      .split(",")
      .map((part) => part.trim())
      .filter(Boolean)
      .forEach((part) => {
        const [local, exported] = part.split(/\s+as\s+/);
        append.push(`exports.${(exported || local).trim()} = ${local.trim()};`);
      });
    return "";
  });

  if (isEntry) {
    const css = [...cssParts.values()].join("\n");
    code = `const __CSS__ = ${JSON.stringify(css)};\n${code}`;
  }
  return `${code}\n${append.length ? `${append.join("\n")}\n` : ""}`;
}

function build() {
  const modules = new Map();
  const cssParts = new Map();
  const visit = (absolute) => {
    const id = toId(absolute);
    if (modules.has(id)) return;
    modules.set(id, "");
    const source = readFileSync(absolute, "utf8");
    const transformed = transform(absolute, source, cssParts);
    const deps = [];
    for (const match of transformed.matchAll(/__require\("([^"]+)"\)/g)) deps.push(match[1]);
    for (const dep of deps) {
      if (dep.startsWith("src/")) visit(path.resolve(ROOT, dep));
    }
    modules.set(id, transformed);
  };
  visit(path.resolve(ROOT, ENTRY));

  const moduleTable = [...modules.entries()]
    .map(([id, code]) => `${JSON.stringify(id)}: function (module, exports, __require) {\n${code}\n}`)
    .join(",\n");

  const bundle = `window.__ModuleLoader__.load({
  id: ${JSON.stringify(PKG_NAME)},
  factory: (require) => {
    const __modules = {
${moduleTable}
    };
    const __cache = new Map();
    const __interop = (value) => (value && value.default ? value : { default: value });
    const __require = (id) => {
      if (__cache.has(id)) return __cache.get(id);
      if (id === "react" || id === "react-dom" || id === "react-dom/client") return require(id);
      const factory = __modules[id];
      if (!factory) throw new Error(${JSON.stringify(`${PKG_NAME}: unknown module `)} + id);
      const module = { exports: {} };
      __cache.set(id, module.exports);
      factory(module, module.exports, __require);
      __cache.set(id, module.exports);
      return module.exports;
    };
    return __require(${JSON.stringify(ENTRY)});
  },
});
`;

  new Function("window", "require", bundle.replace(/^/, "").replace(/\n$/, ""));
  const outPath = path.resolve(ROOT, OUT);
  mkdirSync(path.dirname(outPath), { recursive: true });
  const check = process.argv.includes("--check");
  if (check) {
    const previous = existsSync(outPath) ? readFileSync(outPath, "utf8") : "";
    if (previous !== bundle) {
      console.error("dist/client.js is stale; run `npm run build`.");
      process.exit(1);
    }
    console.log(`dist/client.js is up to date (${modules.size} modules, ${(bundle.length / 1024).toFixed(1)} KiB).`);
    return;
  }
  writeFileSync(outPath, bundle);
  console.log(`built ${OUT}: ${modules.size} modules, ${(bundle.length / 1024).toFixed(1)} KiB`);
}

build();
