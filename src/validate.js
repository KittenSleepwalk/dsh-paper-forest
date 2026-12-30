import { execFile } from "node:child_process";
import fs, { existsSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { asString, truncate } from "./shared.js";

const SCRIPTS = {
  validate: fileURLToPath(new URL("../skill/scripts/validate.mjs", import.meta.url)),
  mdcheck: fileURLToPath(new URL("../skill/scripts/mdcheck.mjs", import.meta.url)),
  terminology: fileURLToPath(new URL("../skill/scripts/terminology.mjs", import.meta.url)),
};

function runNode(script, args, cwd, timeout) {
  return new Promise((resolve) => {
    if (!existsSync(script)) {
      resolve({ code: 127, stdout: "", stderr: `脚本不存在：${script}` });
      return;
    }
    execFile(
      process.execPath,
      [script, ...args],
      { cwd, timeout, maxBuffer: 12 * 1024 * 1024, windowsHide: true, encoding: "utf8" },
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

function summarize(run) {
  const text = `${run.stdout}\n${run.stderr}`.trim();
  const lines = text.split(/\r?\n/).filter(Boolean);
  const problems = lines.filter((line) => /ERROR|错误|FAIL|✗|×|missing|缺少|非法|重复/i.test(line));
  return {
    code: run.code,
    ok: run.code === 0,
    summary: truncate(problems.slice(0, 40).join("\n") || lines.slice(-12).join("\n"), 6000),
    output: truncate(text, 12000),
  };
}

function summarizeTerminology(run) {
  let data = null;
  try {
    data = JSON.parse(run.stdout);
  } catch {
    data = null;
  }
  if (!data || typeof data !== "object" || !Array.isArray(data.findings)) return summarize(run);
  const counts = Object.entries(data.counts ?? {})
    .map(([code, n]) => `${code} ${n}`)
    .join("、");
  const findings = data.findings.slice(0, 30).map((item) => `${item.file}:${item.line} ${item.message}`);
  const head = data.fixed
    ? `术语体检（已修复）：扫描 ${data.filesScanned} 个文件，修改 ${data.filesChanged} 个文件，修复 ${data.fixedCount} 处；剩余 ${data.findings.length} 处${
        counts ? `（${counts}）` : ""
      }`
    : `术语体检：扫描 ${data.filesScanned} 个文件，发现 ${data.findings.length} 处问题${counts ? `（${counts}）` : ""}`;
  const lines = [head, ...findings];
  if (data.findings.length > findings.length) lines.push(`… 其余 ${data.findings.length - findings.length} 处从略`);
  for (const warning of data.warnings ?? []) lines.push(`[warn] ${warning}`);
  return {
    code: run.code,
    ok: run.code === 0,
    summary: truncate(lines.join("\n"), 6000),
    output: truncate(`${run.stdout}\n${run.stderr}`.trim(), 12000),
  };
}

export async function runValidation(root, options = {}) {
  const results = [];
  const validateArgs = ["--root", root, "--json"];
  if (options.area) validateArgs.push("--area", String(options.area));
  if (options.catalogRoot) validateArgs.push("--catalog-root", String(options.catalogRoot));
  const validateRun = await runNode(SCRIPTS.validate, validateArgs, root, 120000);
  results.push({ name: "validate", ...summarize(validateRun) });
  const mdArgs = ["--root", root, "--json"];
  if (options.fix) mdArgs.push("--fix");
  const mdRun = await runNode(SCRIPTS.mdcheck, mdArgs, root, 120000);
  results.push({ name: "mdcheck", ...summarize(mdRun) });
  const termArgs = ["--root", root, "--json"];
  if (options.fix) termArgs.push("--fix");
  const termRun = await runNode(SCRIPTS.terminology, termArgs, root, 120000);
  results.push({ name: "terminology", ...summarizeTerminology(termRun) });
  return {
    ok: results.every((result) => result.ok),
    root,
    fixed: Boolean(options.fix),
    results,
  };
}

function terminologyArgs(root, options = {}) {
  const mode = String(options.mode || (options.fix ? "fix" : "check"));
  const args = ["--root", root, "--json"];
  if (mode === "fix") {
    args.push("--fix");
  } else if (mode === "lookup") {
    const term = String(options.term || options.english || "").trim();
    if (!term) return { mode, args: null, reason: "lookup 需要 term 或 english" };
    args.push("--lookup", term);
    if (options.english) args.push("--english", String(options.english));
    if (options.zhHint) args.push("--zh", String(options.zhHint));
    if (options.context) args.push("--context", String(options.context));
    if (Array.isArray(options.sourceOrder) && options.sourceOrder.length) args.push("--source-order", options.sourceOrder.join(","));
    if (Array.isArray(options.candidates) && options.candidates.length) args.push("--candidates", options.candidates.join(","));
    if (options.noNetwork) args.push("--no-network");
    if (options.timeoutMs) args.push("--timeout", String(options.timeoutMs));
    if (options.conceptId) args.push("--concept", String(options.conceptId));
  } else if (mode === "review") {
    args.push("--review");
    if (options.limit) args.push("--limit", String(options.limit));
    if (Array.isArray(options.ids) && options.ids.length) args.push("--ids", options.ids.join(","));
    if (Array.isArray(options.sourceOrder) && options.sourceOrder.length) args.push("--source-order", options.sourceOrder.join(","));
    if (Array.isArray(options.candidates) && options.candidates.length) args.push("--candidates", options.candidates.join(","));
    if (options.noNetwork) args.push("--no-network");
    if (options.timeoutMs) args.push("--timeout", String(options.timeoutMs));
  }
  if (options.forestId) args.push("--forest", String(options.forestId));
  return { mode, args };
}

function compactAttempt(attempt = {}, limits = {}) {
  const maxCandidates = limits.candidates ?? 8;
  const maxResults = limits.results ?? 6;
  const maxErrors = limits.errors ?? 5;
  const out = {
    source: attempt.source,
    ok: attempt.ok,
    reachable: attempt.reachable,
    status: attempt.status,
    matched: attempt.matched,
    chosen: attempt.chosen ?? null,
  };
  for (const key of ["note", "method", "description", "tieCandidate", "trusted", "ambiguous", "reviewHint", "error", "securityContext", "context"]) {
    if (attempt[key] !== undefined && attempt[key] !== "") out[key] = attempt[key];
  }
  if (attempt.candidates?.length) {
    out.candidates = attempt.candidates.slice(0, maxCandidates).map((item) => ({
      text: item.text,
      ...(item.count !== undefined ? { count: item.count } : {}),
      ...(item.score !== undefined ? { score: item.score } : {}),
      ...(item.votes !== undefined ? { votes: item.votes } : {}),
      ...(Array.isArray(item.sources) ? { sources: item.sources.slice(0, 3) } : {}),
      ...(Array.isArray(item.urls) ? { urls: item.urls.slice(0, 3).map((url) => truncate(url, 120)) } : {}),
      ...(Array.isArray(item.evidence)
        ? { evidence: item.evidence.slice(0, 4).map((e) => ({ reason: e.reason, url: truncate(e.url, 120) })) }
        : {}),
    }));
  }
  if (attempt.votes && Object.keys(attempt.votes).length) {
    out.votes = Object.fromEntries(
      Object.entries(attempt.votes)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 10),
    );
  }
  if (attempt.resultCount !== undefined) out.resultCount = attempt.resultCount;
  if (attempt.totalVotes !== undefined) out.totalVotes = attempt.totalVotes;
  if (Array.isArray(attempt.errors) && attempt.errors.length) out.errors = attempt.errors.slice(0, maxErrors);
  if (Array.isArray(attempt.results) && attempt.results.length) {
    out.results = attempt.results.slice(0, maxResults).map((item) => ({
      title: truncate(String(item.title || ""), 90),
      snippet: truncate(String(item.snippet || ""), 140),
      url: truncate(String(item.url || ""), 120),
      ...(item.engine ? { engine: item.engine } : {}),
      ...(item.query ? { query: item.query } : {}),
    }));
  }
  if (Array.isArray(attempt.evidence) && attempt.evidence.length) {
    out.evidence = attempt.evidence.slice(0, 4).map((e) => ({ reason: e.reason, url: truncate(e.url, 120) }));
  }
  return out;
}

function compactLookup(lookup = {}, limits = {}) {
  if (!lookup) return null;
  return {
    ok: lookup.ok,
    mode: lookup.mode,
    term: lookup.term,
    english: lookup.english,
    zhHint: lookup.zhHint,
    sourceOrder: lookup.sourceOrder,
    sources: lookup.sources,
    attempts: (lookup.attempts || []).map((attempt) => compactAttempt(attempt, limits)),
    chosen: lookup.chosen ?? null,
    chosenSource: lookup.chosenSource ?? null,
    trusted: lookup.trusted,
    uncertain: lookup.uncertain,
    disclaimer: lookup.disclaimer || "",
    needsLlmReview: lookup.needsLlmReview,
    reviewHint: lookup.reviewHint,
    config: lookup.config,
  };
}

function compactTerminologyResult(parsed) {
  if (!parsed || typeof parsed !== "object") return parsed;
  if (parsed.mode === "lookup") {
    const out = compactLookup(parsed, { results: 6, candidates: 8, errors: 5 });
    return { ...out, root: parsed.root, summary: parsed.summary, warnings: parsed.warnings };
  }
  if (parsed.mode === "review") {
    return {
      ok: parsed.ok,
      mode: parsed.mode,
      root: parsed.root,
      total: parsed.total,
      withWikipedia: parsed.withWikipedia,
      withoutWikipedia: parsed.withoutWikipedia,
      draftOrLow: parsed.draftOrLow,
      withoutSources: parsed.withoutSources,
      counts: parsed.counts,
      flaggedCount: parsed.flaggedCount,
      limit: parsed.limit,
      reviewedCount: parsed.reviewedCount,
      sourceOrder: parsed.sourceOrder,
      items: (parsed.items || []).map((item) => ({
        id: item.id,
        file: item.file,
        title: item.title,
        zh: item.zh,
        english: item.english,
        status: item.status,
        confidence: item.confidence,
        hasWikipedia: item.hasWikipedia,
        hasSources: item.hasSources,
        sourcePaths: (item.sourcePaths || []).slice(0, 3),
        reasons: item.reasons,
        untrusted: item.untrusted,
        priority: item.priority,
        verdictHint: item.verdictHint,
        ...(item.disclaimer ? { disclaimer: item.disclaimer } : {}),
        lookup: compactLookup(item.lookup, { results: 3, candidates: 6, errors: 3 }),
      })),
      llmReview: parsed.llmReview,
      config: parsed.config,
      summary: parsed.summary,
    };
  }
  return parsed;
}

/**
 * 来源链查询 / 关键词触发审阅 / 术语体检。
 * options.mode: "check" | "fix" | "lookup" | "review"
 */
export async function runTerminology(root, options = {}) {
  const { mode, args, reason } = terminologyArgs(root, options);
  if (!args) return { ok: false, mode, reason, root };
  let tempFile = null;
  if (Array.isArray(options.webResults) && options.webResults.length) {
    tempFile = path.join(os.tmpdir(), `pf-terminology-${Date.now()}-${Math.random().toString(36).slice(2)}.json`);
    fs.writeFileSync(tempFile, JSON.stringify(options.webResults), "utf8");
    args.push("--web-json", tempFile);
  }
  try {
    const run = await runNode(SCRIPTS.terminology, args, root, 240000);
    let parsed = null;
    try {
      parsed = JSON.parse(run.stdout);
    } catch {
      parsed = null;
    }
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      const summarized = summarizeTerminology(run);
      const hasFindings = Array.isArray(parsed.findings);
      return compactTerminologyResult({
        ...parsed,
        ok: Boolean(parsed.ok),
        mode: parsed.mode || mode,
        ...(hasFindings ? { summary: summarized.summary } : {}),
      });
    }
    return { ...summarize(run), mode };
  } finally {
    if (tempFile) {
      try {
        fs.unlinkSync(tempFile);
      } catch {
        /* ignore */
      }
    }
  }
}
