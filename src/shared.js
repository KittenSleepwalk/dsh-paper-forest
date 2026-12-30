import { isAbsolute, join, relative, resolve, sep } from "node:path";

export const PLUGIN_NAME = "@kittensleepwalk/dsh-paper-forest";
export const PANEL_ID = "paper-forest";
export const SKILL_NAME = "paper2forest";
export const TOOL_NAME = "paper_forest";
export const WRITING_DIR = "writing";

export const LIMITS = Object.freeze({
  papers: 240,
  treesPerPaper: 40,
  nodesPerTree: 1200,
  graphNodes: 420,
  graphEdges: 900,
  searchResults: 40,
  readerChars: 900000,
  nodeChars: 120000,
  uploadBytes: 200 * 1024 * 1024,
  apiBodyBytes: 64 * 1024,
});

export function isObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

export function asString(value) {
  return typeof value === "string" ? value : "";
}

export function asArray(value) {
  return Array.isArray(value) ? value : [];
}

export function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

export function truncate(value, max) {
  const text = asString(value);
  if (text.length <= max) return text;
  return `${text.slice(0, Math.max(0, max - 1))}…`;
}

export function toPosix(value) {
  return String(value).split(sep).join("/");
}

/**
 * Resolve a path below `root`, rejecting absolute paths, traversal and NUL bytes.
 * Returns null when the target escapes the root.
 */
export function resolveInside(root, target) {
  if (typeof target !== "string" || target.length === 0) return null;
  if (target.includes("\0")) return null;
  if (isAbsolute(target)) return null;
  const absoluteRoot = resolve(root);
  const absoluteTarget = resolve(absoluteRoot, target);
  const rel = relative(absoluteRoot, absoluteTarget);
  if (rel === "") return absoluteTarget;
  if (rel === ".." || rel.startsWith(`..${sep}`) || isAbsolute(rel)) return null;
  return absoluteTarget;
}

export function isPathInside(root, target) {
  const resolved = resolveInside(root, toPosix(relative(root, target)));
  return resolved !== null;
}

/** 写作分区的数据根：论文库根下的 writing/ 目录。 */
export function writingRootFor(libraryRoot) {
  const root = asString(libraryRoot).trim();
  if (!root) return "";
  return join(resolve(root), WRITING_DIR);
}

export function writingIdPrefix(kind) {
  if (kind === "survey") return "MS";
  if (kind === "research") return "MR";
  return "";
}

/** 写作区 id 规则：研究论文树 MR<数字>-<slug>；综述森林 MS<数字>-<slug>。 */
export function isValidWritingId(kind, id) {
  const prefix = writingIdPrefix(kind);
  if (!prefix) return false;
  return new RegExp(`^${prefix}\\d{2,}-[A-Za-z0-9][A-Za-z0-9._-]*$`).test(asString(id));
}

export function uniqueStrings(values) {
  const seen = new Set();
  const out = [];
  for (const value of values) {
    const text = asString(value).trim();
    if (!text || seen.has(text)) continue;
    seen.add(text);
    out.push(text);
  }
  return out;
}

export function countBy(values) {
  const map = new Map();
  for (const value of values) {
    if (!value) continue;
    map.set(value, (map.get(value) ?? 0) + 1);
  }
  return map;
}

export function isoNow() {
  return new Date().toISOString();
}

export function shortError(error) {
  if (error instanceof Error) return error.message;
  return String(error);
}
