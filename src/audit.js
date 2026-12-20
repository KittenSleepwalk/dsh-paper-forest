import { execFile } from "node:child_process";
import { existsSync, readdirSync } from "node:fs";
import { basename, join } from "node:path";
import { fileURLToPath } from "node:url";
import { asString, truncate } from "./shared.js";

const SCRIPT = fileURLToPath(new URL("../skill/scripts/audit.mjs", import.meta.url));

function listDirs(dir) {
  try {
    return readdirSync(dir, { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .map((entry) => entry.name);
  } catch {
    return [];
  }
}

function listFiles(dir) {
  try {
    return readdirSync(dir, { withFileTypes: true })
      .filter((entry) => entry.isFile())
      .map((entry) => entry.name);
  } catch {
    return [];
  }
}

export function locateForestSource(root, forestId) {
  const id = String(forestId ?? "").trim();
  if (!id) return { ok: false, reason: "缺少 forestId（例如 R14-MemEvolve）" };
  for (const group of ["researches", "surveys"]) {
    const dir = join(root, "references", group, id, "source");
    if (existsSync(dir)) return { ok: true, group, dir };
  }
  for (const group of ["researches", "surveys"]) {
    const base = join(root, "references", group);
    for (const name of listDirs(base)) {
      if (name.toLowerCase() === id.toLowerCase()) {
        const dir = join(base, name, "source");
        if (existsSync(dir)) return { ok: true, group, dir };
      }
    }
  }
  return { ok: false, reason: `未找到森林 ${id} 的 source 目录（references/researches|surveys/<id>/source）` };
}

function pickSources(sourceDir, options) {
  const files = listFiles(sourceDir);
  const pdfs = files.filter((name) => /\.pdf$/i.test(name));
  const mds = files.filter((name) => /\.md$/i.test(name) && !/\.audit/i.test(name));
  const pdf = options.pdf || pdfs[0] || "";
  const stem = pdf ? basename(pdf).replace(/\.pdf$/i, "") : "";
  const zh = options.zh || (mds.find((name) => /_zh\.md$/i.test(name)) ?? "");
  const en =
    options.en ||
    (stem ? mds.find((name) => name.toLowerCase() === `${stem}.md`.toLowerCase()) : "") ||
    mds.find((name) => !/_zh\.md$/i.test(name)) ||
    "";
  return {
    en: en ? join(sourceDir, en) : "",
    zh: zh ? join(sourceDir, zh) : "",
    pdf: pdf ? join(sourceDir, pdf) : "",
  };
}

function runNode(script, args, cwd, timeout) {
  return new Promise((resolve) => {
    if (!existsSync(script)) {
      resolve({ code: 127, stdout: "", stderr: `脚本不存在：${script}` });
      return;
    }
    execFile(
      process.execPath,
      [script, ...args],
      { cwd, timeout, maxBuffer: 16 * 1024 * 1024, windowsHide: true, encoding: "utf8" },
      (error, stdout, stderr) => {
        const code = error ? (typeof error.code === "number" ? error.code : 1) : 0;
        resolve({
          code,
          stdout: asString(stdout),
          stderr: asString(stderr) || (error && !stdout ? error.message : ""),
        });
      },
    );
  });
}

function parseReport(stdout) {
  const text = String(stdout ?? "").trim();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    const start = text.indexOf("{");
    const end = text.lastIndexOf("}");
    if (start >= 0 && end > start) {
      try {
        return JSON.parse(text.slice(start, end + 1));
      } catch {
        return null;
      }
    }
    return null;
  }
}

export async function runAudit(root, options = {}) {
  const located = locateForestSource(root, options.forestId);
  if (!located.ok) return { ok: false, reason: located.reason, root };
  const picked = pickSources(located.dir, options);
  if (!picked.en) {
    return { ok: false, reason: `未找到森林 ${options.forestId} 的英文源 Markdown（${located.dir}）`, root };
  }
  const args = ["--en", picked.en, "--json"];
  if (picked.zh) args.push("--zh", picked.zh);
  if (options.allowMissingZh) args.push("--allow-missing-zh");
  if (picked.pdf) args.push("--pdf", picked.pdf);
  if (options.noPdf) args.push("--no-pdf");
  const pages = Number(options.pagesRead);
  if (Number.isFinite(pages) && pages >= 1) args.push("--pages-read", String(Math.trunc(pages)));
  if (options.resetBaseline) args.push("--reset-baseline");

  const run = await runNode(SCRIPT, args, located.dir, 300000);
  const report = parseReport(run.stdout);
  if (!report) {
    return {
      ok: false,
      reason: truncate(run.stderr || run.stdout || `audit.mjs 退出码 ${run.code}，无 JSON 输出`, 4000),
      root,
      sourceDir: located.dir,
    };
  }
  const issues = (report.checks ?? []).filter((check) => !check.ok).map((check) => ({
    id: check.id,
    level: check.level,
    detail: check.detail,
  }));
  const succeeded = Boolean(report.ok) && run.code === 0;
  return {
    ok: succeeded,
    root,
    forestId: String(options.forestId ?? ""),
    sourceDir: located.dir,
    inputs: report.inputs,
    metrics: report.metrics,
    summary: report.summary,
    issues,
    reportFile: report.written || null,
    reason: succeeded
      ? ""
      : truncate(
          issues.length
            ? issues.map((issue) => `[${issue.level}] ${issue.id}: ${issue.detail}`).join("\n")
            : run.stderr || "审查未通过",
          6000,
        ),
  };
}
