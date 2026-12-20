#!/usr/bin/env node
/**
 * 把 @kittensleepwalk/dsh-paper-forest 以 `link:<目录>` 的形式装进某个 DSH profile。
 *
 * 为什么必须用 link:<目录> 而不是 file:<xxx.tgz>：
 * 桌面端（dsh-tauri）每次启动都会跑内置插件自愈，其中
 * `collect_dangling_local_link_deps` 会把 profile 依赖里
 * `link:` / `file:` 前缀、且**目标不是目录**（`local_link_target_exists` 里是
 * `resolved.is_dir()`）的项当成「孤儿内部预设插件」删掉，同时打印
 *   Uninstalling orphaned internal preset plugins: ["dsh-paper-forest"]
 * 于是「安装完 → 重启 → 插件消失」。
 *
 * 为什么 link 的是「中转站」而不是开发仓库：
 * profile 一旦指向 `<插件目录>`，仓库被移动/改名/清理时
 * 目标就不再是目录，孤儿清理会再次把插件删掉——等于把上面那个坑换了个触发条件。
 * 所以默认把仓库**同步一份**到应用旁的稳定目录（与 <DSH 根>\@kittensleepwalk\* 同款），
 * 再让 profile link 那份副本：仓库随便动，profile 不受影响。
 *   <DSH_HOME 的上一级>\@<scope>\<名字>
 *   例如 <DSH 根>\@kittensleepwalk\dsh-paper-forest
 * 开发循环想省掉同步，用 `--no-stage` 直接 link 仓库（自己承担仓库被移动的风险）。
 *
 * 用法：
 *   node scripts/link-install.mjs                  # 同步中转站 + 装进活跃 profile（$env:DSH_PROFILE）
 *   node scripts/link-install.mjs --profile master
 *   node scripts/link-install.mjs --dry-run        # 只检查、不写文件
 *   node scripts/link-install.mjs --no-stage       # 不复制：profile 直接 link 本仓库（开发模式）
 *   node scripts/link-install.mjs --staging D:\x\y # 自定义中转站位置
 *
 * 幂等：已经装好时只做「仓库 → 中转站」增量同步，profile 文件不动。
 * 改动 profile 前会备份 package.json / pnpm-lock.yaml。
 */

import { execFileSync } from "node:child_process";
import { copyFileSync, existsSync, lstatSync, mkdirSync, readdirSync, readFileSync, readlinkSync, realpathSync, rmdirSync, rmSync, writeFileSync } from "node:fs";
import { basename, dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const PLUGIN_NAME = "@kittensleepwalk/dsh-paper-forest";
/** 改名前用过的名字：装的时候顺手清掉遗留条目，免得一个插件在 profile 里占两条。 */
const LEGACY_NAMES = ["dsh-paper-forest"];
const PLUGIN_DIR = resolve(dirname(fileURLToPath(import.meta.url)), "..");

const argv = process.argv.slice(2);
const flag = (name) => argv.includes(`--${name}`);
const option = (name, fallback) => {
  const index = argv.indexOf(`--${name}`);
  return index >= 0 && argv[index + 1] ? argv[index + 1] : fallback;
};

const dryRun = flag("dry-run");
const force = flag("force");
const stage = !flag("no-stage");
const profileName = option("profile", process.env.DSH_PROFILE || "master");
const profileDir =
  process.env.DSH_PROFILE === profileName && process.env.DSH_PROFILE_DIR
    ? process.env.DSH_PROFILE_DIR
    : join(process.env.DSH_HOME || "", "profiles", profileName);

const posix = (value) => value.replace(/\\/g, "/");
const stamp = () => new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
/** 容忍 Windows 工具写出的 UTF-8 BOM（只读时剥掉，写回永远不带）。 */
const stripBom = (text) => (text.charCodeAt(0) === 0xfeff ? text.slice(1) : text);

function fail(message) {
  console.error(`✗ ${message}`);
  process.exit(1);
}

function note(message) {
  console.log(`${dryRun ? "[dry-run] " : ""}${message}`);
}

function realpathSafe(value) {
  try {
    return realpathSync.native(value);
  } catch {
    return resolve(value);
  }
}

/** path 是否等于 parent 或在其内部（两者都先 realpath）。 */
function isInside(child, parent) {
  const norm = (value) => posix(realpathSafe(value)).replace(/\/+$/, "").toLowerCase();
  const c = norm(child);
  const p = norm(parent);
  return c === p || c.startsWith(`${p}/`);
}

/** 中转站默认位置：<DSH_HOME 的上一级>\<包名>，与 @kittensleepwalk\* 同款布局。 */
function defaultStagingDir() {
  const home = process.env.DSH_HOME;
  if (!home) return null;
  const root = dirname(home);
  const slash = PLUGIN_NAME.indexOf("/");
  return slash > 0
    ? join(root, PLUGIN_NAME.slice(0, slash), PLUGIN_NAME.slice(slash + 1))
    : join(root, PLUGIN_NAME);
}

const stagingDir = option("staging") || defaultStagingDir();
const targetDir = stage ? stagingDir : PLUGIN_DIR;
if (stage && !targetDir) fail("需要 $env:DSH_HOME 才能确定中转站位置；或用 --staging <目录> 指定，或加 --no-stage 直接 link 仓库");
if (stage && isInside(stagingDir, PLUGIN_DIR)) fail(`中转站不能放在仓库内部: ${stagingDir}`);

const depSpec = `link:${posix(targetDir)}`;

/** 同步时忽略的目录/文件名（开发态产物、备份、版本库）。 */
const IGNORED = new Set(["node_modules", ".git", ".svn", ".hg", ".pnpm-store", "coverage", ".nyc_output", ".cache"]);
const isIgnored = (name) => IGNORED.has(name) || name.startsWith(".tmp") || /\.bak-\d{8}/.test(name);

/**
 * 把 src 递归镜像到 dest：同名文件覆盖、src 里没有的条目删掉。
 * 不做整目录删除再复制——DSH 正在运行时删目录容易撞文件锁。
 */
function syncTree(src, dest, stats = { copied: 0, pruned: 0, failed: [] }) {
  mkdirSync(dest, { recursive: true });
  const keep = new Set();
  for (const entry of readdirSync(src, { withFileTypes: true })) {
    if (isIgnored(entry.name)) continue;
    keep.add(entry.name);
    const from = join(src, entry.name);
    const to = join(dest, entry.name);
    if (entry.isDirectory()) {
      syncTree(from, to, stats);
    } else if (entry.isFile()) {
      copyFileSync(from, to);
      stats.copied += 1;
    }
    // 符号链接/junction 不复制：插件包本身不应带链接
  }
  for (const entry of readdirSync(dest, { withFileTypes: true })) {
    if (keep.has(entry.name)) continue;
    try {
      rmSync(join(dest, entry.name), { recursive: true, force: true });
      stats.pruned += 1;
    } catch (error) {
      stats.failed.push(`${entry.name}: ${error.message}`);
    }
  }
  return stats;
}

/** 把 node_modules 里的入口指向 targetDir（Windows 用 junction，其它平台 symlink）。 */
function linkEntry(entry) {
  const kind = entryKind(entry);
  if (kind === "missing") {
    if (dryRun) return "would-create";
  } else if (kind === "real") {
    // 真目录（不是我们建的链接）：不动它，除非显式 --force
    if (!force) return "real-directory";
    if (!dryRun) rmSync(entry, { recursive: true, force: true });
    if (dryRun) return "would-create";
  } else {
    if (samePath(currentTarget(entry) || "", targetDir)) return "ok";
    if (dryRun) return "would-retarget";
    rmSync(entry, { recursive: true, force: true });
  }
  if (process.platform === "win32") {
    mkdirSync(dirname(entry), { recursive: true });
    execFileSync("cmd", ["/c", "mklink", "/J", entry, targetDir], { stdio: "pipe" });
  } else {
    mkdirSync(dirname(entry), { recursive: true });
    execFileSync("ln", ["-s", targetDir, entry], { stdio: "pipe" });
  }
  return "created";
}

/** 入口的形态：missing / link / junction / real（真目录）。 */
function entryKind(entry) {
  try {
    const stat = lstatSync(entry);
    if (stat.isSymbolicLink()) return "link";
    const real = realpathSync.native(entry);
    return samePath(real, resolve(entry)) ? "real" : "junction";
  } catch {
    return "missing";
  }
}

function isLink(path) {
  try {
    return lstatSync(path).isSymbolicLink();
  } catch {
    return false;
  }
}

function currentTarget(path) {
  try {
    const stat = lstatSync(path);
    if (stat.isSymbolicLink()) return readlinkSync(path);
    // Windows junction 在 Node 里不是 symbolic link，用 realpath 看真实指向
    return realpathSync.native(path);
  } catch {
    return null;
  }
}

function samePath(a, b) {
  const norm = (value) => posix(realpathSafe(value)).replace(/\/+$/, "").toLowerCase();
  return norm(a) === norm(b);
}

/** 从 lockfile 行数组里删掉某个 importer 依赖条目（键行 + specifier/version 两行）。 */
function removeLockEntry(lines, name) {
  for (let index = 0; index < lines.length; index += 1) {
    const trimmed = lines[index].trim();
    if (trimmed !== `${name}:`) continue;
    let end = index + 1;
    while (end < lines.length && /^ {8}(specifier|version):/.test(lines[end])) end += 1;
    lines.splice(index, end - index);
    return true;
  }
  return false;
}

if (!existsSync(join(profileDir, "package.json"))) {
  fail(`profile 不存在或没有 package.json: ${profileDir}\n  用 --profile <名字> 指定，或检查 $env:DSH_HOME`);
}

const manifestPath = join(profileDir, "package.json");
const lockPath = join(profileDir, "pnpm-lock.yaml");
const entryPath = join(profileDir, "node_modules", PLUGIN_NAME);

console.log(`profile : ${profileDir}`);
console.log(`plugin  : ${PLUGIN_DIR}`);
console.log(stage ? `中转站  : ${targetDir}` : "中转站  : (--no-stage：直接 link 仓库)");
console.log(`spec    : ${depSpec}`);

// 1) 仓库 → 中转站：先同步，profile 状态才代表「副本里的内容」
if (stage && !dryRun) {
  const stats = syncTree(PLUGIN_DIR, targetDir);
  const detail = `copied=${stats.copied} pruned=${stats.pruned}`;
  if (stats.failed.length > 0) {
    console.warn(`! 中转站同步有 ${stats.failed.length} 项清理失败（DSH 运行时可能占用）：${stats.failed.join("; ")}`);
  }
  console.log(`✓ 已同步中转站（${detail}）`);
  if (!existsSync(join(targetDir, "dist", "client.js"))) {
    console.warn("! 中转站里缺少 dist/client.js：客户端界面不会加载，先跑 npm run build");
  }
}

const manifest = JSON.parse(stripBom(readFileSync(manifestPath, "utf8")));
const dependencies = manifest.dependencies ?? (manifest.dependencies = {});
const bundles = manifest.dsh?.profile?.bundles ?? [];

const depState = dependencies[PLUGIN_NAME] === depSpec ? "ok" : dependencies[PLUGIN_NAME] ?? "(missing)";
const bundleState = bundles.includes(PLUGIN_NAME) ? "ok" : "(missing)";
note(`dependency: ${depState}`);
note(`bundle    : ${bundleState}`);

// lockfile：link: 依赖在 importer 里只有 specifier + version，没有 packages 条目
let lockText = existsSync(lockPath) ? stripBom(readFileSync(lockPath, "utf8")) : "";
const lockVersion = `link:${posix(relative(profileDir, targetDir))}`;
const lockOurs = lockText.includes(`'${PLUGIN_NAME}':`) || lockText.includes(`      ${PLUGIN_NAME}:`);
const lockState = !lockOurs
  ? "(missing)"
  : lockText.includes(`specifier: ${depSpec}`) && lockText.includes(`version: ${lockVersion}`)
    ? "ok"
    : "(points elsewhere)";
note(`lockfile  : ${lockState}`);

const entryState =
  existsSync(entryPath) || isLink(entryPath)
    ? samePath(currentTarget(entryPath) || "", targetDir)
      ? "ok"
      : "(points elsewhere)"
    : "(missing)";
note(`node_modules entry: ${entryState}`);

/** 旧包名（改名前）在 profile 里留下的条目。 */
const legacyKeys = LEGACY_NAMES.filter(
  (name) =>
    name in dependencies ||
    bundles.includes(name) ||
    lockText.includes(`      ${name}:`) ||
    lockText.includes(`      '${name}':`) ||
    existsSync(join(profileDir, "node_modules", name)),
);
note(`legacy    : ${legacyKeys.length ? legacyKeys.join(", ") : "none"}`);

const allOk =
  depState === "ok" && bundleState === "ok" && lockState === "ok" && entryState === "ok" && legacyKeys.length === 0;
if (allOk) {
  console.log(stage
    ? "✓ 已经是持久安装状态（link:<中转站>），重启 DSH 不会把插件清掉。"
    : "✓ 已经是持久安装状态（link:<仓库>，开发模式：仓库被移动/删除就会重新被判孤儿）。");
  process.exit(0);
}

if (dryRun) {
  console.log("（dry-run：未改动任何文件）");
  process.exit(0);
}

const tag = stamp();
copyFileSync(manifestPath, `${manifestPath}.bak-${tag}`);
if (existsSync(lockPath)) copyFileSync(lockPath, `${lockPath}.bak-${tag}`);

dependencies[PLUGIN_NAME] = depSpec;
if (!bundles.includes(PLUGIN_NAME)) {
  manifest.dsh ??= {};
  manifest.dsh.profile ??= {};
  manifest.dsh.profile.bundles ??= [];
  manifest.dsh.profile.bundles.push(PLUGIN_NAME);
}

// 清掉旧包名的遗留：依赖、bundles、lockfile importer、node_modules 入口
for (const name of legacyKeys) {
  delete dependencies[name];
  if (Array.isArray(manifest.dsh?.profile?.bundles)) {
    manifest.dsh.profile.bundles = manifest.dsh.profile.bundles.filter((entry) => entry !== name);
  }
  const legacyEntry = join(profileDir, "node_modules", name);
  const legacyKind = entryKind(legacyEntry);
  if (legacyKind === "link" || legacyKind === "junction") {
    rmdirSync(legacyEntry); // 只删链接本身，绝不递归到目标
    console.log(`✓ 已移除旧包名的 node_modules 入口（${name}，${legacyKind}）`);
  } else if (legacyKind === "real") {
    rmSync(legacyEntry, { recursive: true, force: true });
    console.log(`✓ 已移除旧包名的 node_modules 实体目录（${name}）`);
  }
  if (lockText) {
    const legacyLines = lockText.split(/\r?\n/);
    if (removeLockEntry(legacyLines, name)) {
      lockText = legacyLines.join("\n");
      console.log(`✓ 已移除旧包名的 lockfile 条目（${name}）`);
    }
  }
  console.log(`✓ 已从依赖与 bundles 移除旧包名（${name}）`);
}

writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`, "utf8");
console.log(`✓ 写入 ${basename(manifestPath)}（依赖 + dsh.profile.bundles）`);

if (lockText) {
  const lines = lockText.split(/\r?\n/);
  const start = lines.findIndex((line) => line === `      '${PLUGIN_NAME}':` || line === `      ${PLUGIN_NAME}:`);
  if (start >= 0) {
    // 已有该 importer 条目：替换 specifier / version 两行
    lines[start + 1] = `        specifier: ${depSpec}`;
    lines[start + 2] = `        version: ${lockVersion}`;
  } else {
    const dependenciesAt = lines.findIndex((line) => line === "importers:");
    const dotAt = lines.findIndex((line, index) => index > dependenciesAt && /^ {2}\.\s*:?\s*$/.test(line));
    let insertAt = -1;
    for (let index = dotAt + 1; dotAt >= 0 && index < lines.length; index += 1) {
      if (lines[index] === "    dependencies:") {
        insertAt = index + 1;
        break;
      }
      if (/^ {2}\S/.test(lines[index]) || /^\S/.test(lines[index])) break;
    }
    if (insertAt < 0) {
      console.warn("! pnpm-lock.yaml 里找不到 importers 的 dependencies 段，已跳过 lockfile（插件仍可用；pnpm install 会自行补上）");
      lockText = "";
    } else {
      lines.splice(insertAt, 0, `      '${PLUGIN_NAME}':`, `        specifier: ${depSpec}`, `        version: ${lockVersion}`);
    }
  }
  if (lockText) {
    writeFileSync(lockPath, lines.join("\n"), "utf8");
    console.log(`✓ 写入 ${basename(lockPath)}（importer 条目，link: 不进 packages 段）`);
  }
}

const linkResult = linkEntry(entryPath);
if (linkResult === "ok") {
  console.log("✓ node_modules 入口已指向目标目录");
} else if (linkResult === "created") {
  console.log(`✓ 已创建 node_modules 入口（junction → ${targetDir}）`);
} else if (linkResult === "would-create" || linkResult === "would-retarget") {
  console.log("[dry-run] 会（重）建 node_modules 入口");
} else if (linkResult === "real-directory") {
  fail(`node_modules/${PLUGIN_NAME} 是真实目录（不是链接），确认后加 --force 替换`);
} else {
  fail(`node_modules 入口状态异常（${linkResult}）`);
}

// 复检：孤儿清理只认「目标是目录」，这里必须为 true
const targetIsDir = existsSync(targetDir) && lstatSync(targetDir).isDirectory();
console.log(targetIsDir ? "✓ 目标目录存在，桌面端孤儿清理不会动它" : "✗ 目标目录不存在");
if (stage) console.log("→ 改了代码后重跑本脚本同步中转站，再重启 DSH 生效。");
else console.log("→ 重启 DSH 生效（插件在启动时挂载）。");
