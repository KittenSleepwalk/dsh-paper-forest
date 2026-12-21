#!/usr/bin/env node
// terminology-lookup.mjs — 术语来源链查询、网络多数表决与论文配置标记
//
// 查询途径（默认按顺序）：
//   1. concept_library  概念库（本地已收录概念 / terminology.json glossary）
//   2. wikipedia        Wiki百科（可信源）
//   3. web_search       多引擎网页检索：海量罗列结果 → 候选译名词频统计 → 少数服从多数
//
// 每查询一个途径，论文的 .forest.json 里 terminology.sources.<id> 会按结果写 true/false：
//   true  = 该途径查询成功（连得上 / 本地成功执行）并得到响应
//   false = 该途径未命中、无法连接或未查询
// 每次查询的完整尝试记录保存在 terminology.queries[]。
//
// 若可信源都不可达、最终采用 web_search 多数表决，会生成准可信翻译声明：
//   「Wiki百科等途径联网失败，采用 web_search 方式检索大数据比对、筛选和统计，选取了「X」作为「Y」的准可信翻译。」
//
// 审阅模式（关键词触发，例如「审阅概念库」）：
//   第一步不再查概念库，而是从 Wiki百科等可信源查起；重点审查没有 wikipedia
//   字段 / draft / confidence: low / 无来源的概念，供大模型逐条复核。

import fs from "node:fs";
import path from "node:path";
import http from "node:http";
import https from "node:https";
import tls from "node:tls";
import { execFileSync } from "node:child_process";

const CJK_RE = /[\u4e00-\u9fff]/;

export const SOURCES = [
  { id: "concept_library", label: "概念库", trusted: true },
  { id: "wikipedia", label: "Wiki百科", trusted: true },
  { id: "web_search", label: "web_search", trusted: false },
];

export const DEFAULT_SOURCE_ORDER = ["concept_library", "wikipedia", "web_search"];
export const REVIEW_SOURCE_ORDER = ["wikipedia", "web_search"];
export const REVIEW_KEYWORDS = [
  "审阅概念库",
  "概念库审阅",
  "概念库审查",
  "概念库体检",
  "术语审查",
  "术语审阅",
  "术语核验",
  "术语体检",
  "检查术语来源",
  "概念来源审查",
  "concept review",
  "terminology review",
];

export function isReviewKeyword(text) {
  const value = String(text ?? "").toLowerCase();
  return REVIEW_KEYWORDS.some((keyword) => value.includes(keyword.toLowerCase()));
}

export function sourceLabel(id) {
  return SOURCES.find((source) => source.id === id)?.label || id;
}

function asString(value) {
  return typeof value === "string" ? value : "";
}

function unique(list) {
  return [...new Set(list.filter((item) => typeof item === "string" && item.trim()).map((item) => item.trim()))];
}

function escapeRegExp(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function normalizeEnglish(value) {
  return asString(value)
    .toLowerCase()
    .replace(/[’']/g, "'")
    .replace(/[^a-z0-9+.#\-\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function shortZhTitle(title) {
  const text = asString(title).trim();
  if (!text) return "";
  const short = text.replace(/\s*[（(][^（）()]*[）)]\s*$/, "").trim();
  if (short && short !== text && CJK_RE.test(short)) return short;
  if (CJK_RE.test(text) && !/[（(]/.test(text)) return text;
  return short && short !== text ? short : "";
}

/** 从「中文（English）」类标题提取英文术语；纯英文标题原样返回。 */
export function extractEnglishFromTitle(title) {
  const text = asString(title).trim();
  if (!text) return "";
  const groups = [...text.matchAll(/[（(]([^（）()]*)[）)]/g)].map((match) => match[1].trim()).filter((group) => /[A-Za-z]/.test(group));
  if (groups.length) {
    const raw = groups[groups.length - 1].replace(/[\u4e00-\u9fff]/g, " ").replace(/[，、]/g, ",");
    const parts = raw.split(",").map((part) => part.trim()).filter((part) => /[A-Za-z]/.test(part));
    return parts.sort((a, b) => b.length - a.length)[0] || raw.trim();
  }
  if (/[A-Za-z]/.test(text) && !CJK_RE.test(text)) return text;
  return "";
}

function unquote(value) {
  let v = asString(value).trim();
  if (v.length >= 2 && ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'")))) {
    v = v.slice(1, -1);
  }
  return v;
}

function splitFrontmatter(raw) {
  const lines = String(raw ?? "").split(/\r?\n/);
  if (!lines.length || lines[0].trim() !== "---") return null;
  let end = -1;
  for (let i = 1; i < lines.length; i += 1) {
    if (lines[i].trim() === "---") {
      end = i;
      break;
    }
  }
  if (end < 0) return null;
  return { lines, front: lines.slice(1, end), body: lines.slice(end + 1).join("\n") };
}

function fmScalar(front, key) {
  const re = new RegExp(`^${escapeRegExp(key)}\\s*:\\s*(.*)$`);
  for (const line of front) {
    const match = line.match(re);
    if (match) return unquote(match[1]);
  }
  return "";
}

function fmList(front, key) {
  const index = front.findIndex((line) => new RegExp(`^${escapeRegExp(key)}\\s*:`).test(line));
  if (index < 0) return [];
  const first = front[index].replace(new RegExp(`^${escapeRegExp(key)}\\s*:\\s*`), "").trim();
  const out = [];
  if (first && first !== "|" && first !== ">") out.push(unquote(first));
  for (let i = index + 1; i < front.length; i += 1) {
    const line = front[i];
    if (!line.trim()) continue;
    if (/^\s+/.test(line)) {
      const item = line.match(/^\s*-\s*(.+)$/);
      if (item) out.push(unquote(item[1]));
      else if (!/^\s*-\s*$/.test(line)) {
        const nested = line.match(/^\s+([^:\s][^:]*)$/);
        if (nested) out.push(unquote(nested[1]));
      }
    } else if (/^[A-Za-z_][\w-]*\s*:/.test(line)) {
      break;
    }
  }
  return out;
}

export function readGlossary(root) {
  const overlay = path.join(root, "terminology.json");
  if (!fs.existsSync(overlay)) return [];
  try {
    const data = JSON.parse(fs.readFileSync(overlay, "utf8"));
    if (!Array.isArray(data.glossary)) return [];
    return data.glossary
      .map((item) => ({
        english: asString(item?.english || item?.en || "").trim(),
        chinese: asString(item?.chinese || item?.zh || "").trim(),
        note: asString(item?.note || "").trim(),
        source: asString(item?.source || "").trim(),
      }))
      .filter((item) => item.english && item.chinese);
  } catch {
    return [];
  }
}

/* ------------------------------------------------------------------ */
/* 网络请求：优先走系统代理（Windows 注册表 / 环境变量），否则直连        */
/* ------------------------------------------------------------------ */

const USER_AGENT = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) dsh-paper-forest-terminology/1.0";

function proxyFromEnv() {
  const raw = process.env.HTTPS_PROXY || process.env.https_proxy || process.env.HTTP_PROXY || process.env.http_proxy || process.env.ALL_PROXY || process.env.all_proxy || "";
  if (!raw) return "";
  return /^[a-z]+:\/\//i.test(raw) ? raw : `http://${raw}`;
}

function proxyFromWindowsRegistry() {
  if (process.platform !== "win32") return "";
  try {
    const key = "HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Internet Settings";
    const enableOut = execFileSync("reg", ["query", key, "/v", "ProxyEnable"], { encoding: "utf8", timeout: 1500, windowsHide: true });
    const enable = /ProxyEnable\s+REG_DWORD\s+0x([0-9a-f]+)/i.exec(enableOut);
    if (!enable || parseInt(enable[1], 16) !== 1) return "";
    const serverOut = execFileSync("reg", ["query", key, "/v", "ProxyServer"], { encoding: "utf8", timeout: 1500, windowsHide: true });
    const server = /ProxyServer\s+REG_SZ\s+([^\r\n]+)/i.exec(serverOut);
    if (!server) return "";
    let raw = server[1].trim();
    if (raw.includes("=")) {
      const parts = Object.fromEntries(raw.split(";").map((part) => part.split("=").map((s) => s.trim())));
      raw = parts.https || parts.http || Object.values(parts)[0] || "";
    }
    if (!raw) return "";
    return /^[a-z]+:\/\//i.test(raw) ? raw : `http://${raw}`;
  } catch {
    return "";
  }
}

let cachedProxy;

export function detectProxy() {
  if (cachedProxy !== undefined) return cachedProxy;
  cachedProxy = proxyFromEnv() || proxyFromWindowsRegistry();
  return cachedProxy;
}

function httpsViaProxy(url, proxyUrl, timeoutMs, headers) {
  return new Promise((resolve, reject) => {
    const target = new URL(url);
    const proxy = new URL(proxyUrl);
    const proxyPort = Number(proxy.port || (proxy.protocol === "https:" ? 443 : 80));
    let settled = false;
    const sockets = [];
    let timer = null;
    const cleanup = () => {
      if (timer) clearTimeout(timer);
      for (const socket of sockets) {
        try {
          socket.destroy();
        } catch {
          /* ignore */
        }
      }
    };
    const fail = (error) => {
      if (settled) return;
      settled = true;
      cleanup();
      reject(error);
    };
    const done = (value) => {
      if (settled) return;
      settled = true;
      cleanup();
      resolve(value);
    };
    timer = setTimeout(() => fail(new Error(`timeout after ${timeoutMs}ms`)), timeoutMs);

    const connectReq = http.request({
      host: proxy.hostname,
      port: proxyPort,
      method: "CONNECT",
      path: `${target.hostname}:${target.port || 443}`,
      headers: { Host: `${target.hostname}:${target.port || 443}`, "User-Agent": USER_AGENT },
    });
    connectReq.on("error", fail);
    connectReq.on("connect", (response, socket) => {
      sockets.push(socket);
      if (response.statusCode !== 200) {
        fail(new Error(`proxy CONNECT ${response.statusCode}`));
        return;
      }
      const tlsSocket = tls.connect({ socket, servername: target.hostname });
      sockets.push(tlsSocket);
      tlsSocket.on("error", fail);
      // 通过 CONNECT 隧道建立的 TLS 套接字必须交给自定义 Agent 使用；
      // 若只在 request options 里传 createConnection，Node 会忽略它并直连目标。
      const agent = new https.Agent({ keepAlive: false, maxCachedSessions: 0 });
      agent.createConnection = () => tlsSocket;
      const request = https.request(
        {
          host: target.hostname,
          port: Number(target.port || 443),
          path: `${target.pathname}${target.search}`,
          method: "GET",
          headers: {
            Host: target.host,
            "User-Agent": USER_AGENT,
            "Accept-Language": "zh-CN,zh;q=0.9,en;q=0.6",
            ...headers,
          },
          agent,
        },
        (response2) => {
          const chunks = [];
          response2.on("data", (chunk) => chunks.push(chunk));
          response2.on("end", () => {
            const text = Buffer.concat(chunks).toString("utf8");
            if ((response2.statusCode || 0) >= 400) fail(new Error(`HTTP ${response2.statusCode}`));
            else done({ status: response2.statusCode || 200, text, url });
          });
          response2.on("error", fail);
        },
      );
      request.on("error", fail);
      request.end();
    });
    connectReq.end();
  });
}

export async function fetchText(url, options = {}) {
  const timeoutMs = Number(options.timeoutMs) || 8000;
  const headers = { "User-Agent": USER_AGENT, "Accept-Language": "zh-CN,zh;q=0.9,en;q=0.6", ...(options.headers || {}) };
  const proxy = options.proxy === undefined ? detectProxy() : options.proxy;
  let proxyError = null;
  if (proxy) {
    try {
      return await httpsViaProxy(url, proxy, timeoutMs, headers);
    } catch (error) {
      proxyError = error;
    }
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, { headers, signal: controller.signal, redirect: "follow" });
    const text = await response.text();
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return { status: response.status, text, url };
  } catch (error) {
    const directError = error?.cause?.code || error?.message || String(error);
    throw new Error(proxyError ? `proxy: ${proxyError.message}; direct: ${directError}` : directError);
  } finally {
    clearTimeout(timer);
  }
}

async function getJson(url, options = {}) {
  const response = await fetchText(url, options);
  return JSON.parse(response.text);
}

/* ------------------------------------------------------------------ */
/* 1) 概念库查询（本地可信缓存）                                         */
/* ------------------------------------------------------------------ */

function dominantCjkSubstring(strings) {
  const values = unique(strings.map(asString).filter(Boolean));
  if (values.length < 2) return "";
  // 概念库中同一英文术语常以不同复合词出现（如 词元成本 / 词元级损失 / 特殊标记）。
  // 对每个概念的中文短名枚举 2-4 字 CJK 子串，按「出现在多少个概念里」做多数统计，
  // 取覆盖概念最多的子串作为中心词译名（少数服从多数，容忍「特殊标记」这类异译）。
  const stats = new Map();
  for (const value of values) {
    const seen = new Set();
    for (let start = 0; start < value.length; start += 1) {
      for (let length = 2; length <= 4 && start + length <= value.length; length += 1) {
        const sub = value.slice(start, start + length);
        if (!CJK_RE.test(sub) || seen.has(sub)) continue;
        seen.add(sub);
        const entry = stats.get(sub) || { docs: 0, total: 0 };
        entry.docs += 1;
        entry.total += 1;
        stats.set(sub, entry);
      }
    }
  }
  const ranked = [...stats.entries()]
    .filter(([, entry]) => entry.docs >= 2)
    .sort((a, b) => b[1].docs - a[1].docs || b[0].length - a[0].length || b[1].total - a[1].total);
  return ranked.length ? ranked[0][0] : "";
}

export function lookupConceptLibrary(root, query, config = {}) {
  const english = normalizeEnglish(query.english || query.term || "");
  const zhHint = asString(query.zhHint).trim();
  const context = asString(query.context || "").trim();
  const securityContext = /(访问令牌|认证令牌|会话令牌|签发|安全令牌|授权|身份|凭证|api token|access token|auth token|session token|bearer|oauth|security)/i.test(context || query.term || "");
  const candidates = new Map();
  const add = (text, source, url = "") => {
    const value = asString(text).trim();
    if (!value || !CJK_RE.test(value)) return;
    if (!candidates.has(value)) candidates.set(value, { text: value, count: 0, sources: [], urls: [] });
    const entry = candidates.get(value);
    entry.count += 1;
    if (source && !entry.sources.includes(source)) entry.sources.push(source);
    if (url && !entry.urls.includes(url)) entry.urls.push(url);
  };

  const glossary = Array.isArray(config.glossary) ? config.glossary : readGlossary(root);
  for (const item of glossary) {
    const en = normalizeEnglish(item.english);
    if (!en || !english) continue;
    if (en === english || en.includes(english) || english.includes(en)) {
      add(item.chinese, `terminology.json glossary${item.note ? `（${item.note}）` : ""}`);
    }
  }

  const conceptsDir = path.join(root, "concepts");
  let names = [];
  try {
    names = fs.readdirSync(conceptsDir).filter((name) => name.endsWith(".md")).sort();
  } catch {
    names = [];
  }
  const exactFound = [];
  const partials = [];
  const englishWords = english ? english.split(/\s+/).filter(Boolean) : [];
  const headWord = englishWords[englishWords.length - 1] || "";
  for (const name of names) {
    let raw = "";
    try {
      raw = fs.readFileSync(path.join(conceptsDir, name), "utf8");
    } catch {
      continue;
    }
    const fm = splitFrontmatter(raw);
    if (!fm) continue;
    const title = fmScalar(fm.front, "title");
    const id = fmScalar(fm.front, "id") || name.replace(/\.md$/, "");
    const en = normalizeEnglish(extractEnglishFromTitle(title));
    const enWords = en.split(/\s+/).filter(Boolean);
    const slug = normalizeEnglish(id.replace(/^concept-/, "").replace(/-/g, " "));
    const slugWords = slug.split(/\s+/).filter(Boolean);
    const exact = english && (en === english || slug === english);
    const containsAll = englishWords.length > 1 && englishWords.every((word) => enWords.includes(word));
    const containsEn = en.length >= 4 && english.includes(en);
    const matched = Boolean(english && (exact || containsAll || containsEn));
    const zh = shortZhTitle(title);
    if (matched) {
      exactFound.push({ text: zh, source: `concepts/${name}`, url: `concepts/${name}` });
    } else if (headWord && (enWords.includes(headWord) || slugWords.includes(headWord))) {
      partials.push({ text: zh, source: `concepts/${name}`, url: `concepts/${name}` });
    }
  }
  for (const item of exactFound) add(item.text, item.source, item.url);

  // 复合词条（如 LLM token）在概念库中往往只以「词元成本 / 词元级损失…」等概念出现。
  // 对共享中心词的多个概念取中文公共子串，作为该中心词在概念库中的译名候选。
  if (!candidates.size && partials.length >= 2) {
    const common = dominantCjkSubstring(partials.map((item) => item.text));
    if (common.length >= 2) {
      add(
        common,
        `concepts 聚合（${partials.length} 个含「${headWord}」的概念）`,
        partials.map((item) => item.url).join(" ; "),
      );
    }
  }

  const list = [...candidates.values()]
    .map((entry) => ({ text: entry.text, count: entry.count, sources: entry.sources, urls: entry.urls }))
    .sort((a, b) => b.count - a.count || a.text.localeCompare(b.text));
  const securityWanted = securityContext && list.some((item) => /令牌/.test(item.text));
  let chosen = null;
  if (zhHint && list.some((item) => item.text === zhHint)) chosen = zhHint;
  else if (securityWanted) chosen = list.find((item) => /令牌/.test(item.text)).text;
  else if (list.length) chosen = list[0].text;
  const securityNote = securityWanted
    ? "；语境含安全语义（访问/认证/会话/签发等令牌），保留「令牌」"
    : context && /(llm|大模型|语言模型|模型上下文|生成|采样)/i.test(context)
      ? "；语境为 LLM token，采用「词元」以区别于访问令牌/认证令牌/会话令牌"
      : "";
  return {
    source: "concept_library",
    ok: true,
    reachable: true,
    status: chosen ? "hit" : "miss",
    matched: Boolean(chosen),
    chosen,
    candidates: list,
    method: "local_lookup",
    note: chosen ? `命中概念库（本地可信缓存）；审查模式应跳过该步，直接查可信源${securityNote}` : "概念库未匹配，转下一途径",
    ...(securityContext ? { securityContext: true } : {}),
    ...(context ? { context } : {}),
  };
}

/* ------------------------------------------------------------------ */
/* 2) Wiki百科（可信源）                                                */
/* ------------------------------------------------------------------ */

async function wikiJson(lang, params, timeoutMs) {
  const query = new URLSearchParams({ format: "json", utf8: "1", ...params });
  return getJson(`https://${lang}.wikipedia.org/w/api.php?${query.toString()}`, { timeoutMs });
}

export async function lookupWikipedia(query, options = {}) {
  const english = asString(query.english || query.term).trim();
  const zhHint = asString(query.zhHint).trim();
  const supplied = unique((query.candidates || []).map(asString));
  const timeoutMs = Number(options.timeoutMs) || 8000;
  const wiki = options.wikiJson || ((lang, params, ms) => wikiJson(lang, params, ms));
  const errors = [];
  let reachable = false;
  const found = new Map();
  const add = (text, url, reason, score) => {
    const value = asString(text).trim();
    if (!value || !CJK_RE.test(value)) return;
    if (!found.has(value)) found.set(value, { text: value, score: 0, evidence: [] });
    const entry = found.get(value);
    entry.score += score;
    if (url && !entry.evidence.some((item) => item.url === url && item.reason === reason)) {
      entry.evidence.push({ reason, url });
    }
  };

  const hints = unique([zhHint, ...supplied]);

  // 2.1 中文维基搜索（英文词 / 候选译名）
  for (const term of unique([english, ...hints]).slice(0, 3)) {
    if (!term) continue;
    try {
      const data = await wiki("zh", { action: "query", list: "search", srsearch: term, srlimit: "5" }, timeoutMs);
      reachable = true;
      for (const item of data.query?.search || []) {
        const title = asString(item.title);
        add(title, `https://zh.wikipedia.org/wiki/${encodeURIComponent(title.replace(/ /g, "_"))}`, `zh-search:${term}`, 1);
      }
    } catch (error) {
      errors.push(`zh.wikipedia search: ${error.message}`);
    }
  }

  // 2.2 英文维基搜索 + 跨语言链接
  for (const term of unique([english, ...supplied]).slice(0, 2)) {
    if (!term) continue;
    try {
      const data = await wiki("en", { action: "query", list: "search", srsearch: term, srlimit: "4" }, timeoutMs);
      reachable = true;
      const titles = (data.query?.search || []).map((item) => asString(item.title)).filter(Boolean);
      if (titles.length) {
        const links = await wiki(
          "en",
          { action: "query", titles: titles.join("|"), prop: "langlinks", lllang: "zh", redirects: "1" },
          timeoutMs,
        );
        for (const page of Object.values(links.query?.pages || {})) {
          for (const langlink of page.langlinks || []) {
            const title = asString(langlink["*"] || langlink.title);
            add(title, `https://zh.wikipedia.org/wiki/${encodeURIComponent(title.replace(/ /g, "_"))}`, `en:${page.title}`, 3);
          }
        }
      }
    } catch (error) {
      errors.push(`en.wikipedia search: ${error.message}`);
    }
  }

  // 2.3 核验候选中文标题：存在该页且跨语言链接与英文术语相关
  for (const candidate of hints.slice(0, 6)) {
    try {
      const data = await wiki(
        "zh",
        { action: "query", titles: candidate, prop: "langlinks", lllang: "en", redirects: "1" },
        timeoutMs,
      );
      reachable = true;
      for (const page of Object.values(data.query?.pages || {})) {
        if (page.missing !== undefined) continue;
        const links = (page.langlinks || [])
          .map((langlink) => asString(langlink["*"] || langlink.title))
          .join(" ")
          .toLowerCase();
        const words = normalizeEnglish(english).split(/\s+/).filter((word) => word.length >= 3);
        const full = normalizeEnglish(english);
        const related = !english || links.includes(full) || words.some((word) => links.includes(word));
        if (related) {
          const title = asString(page.title || candidate);
          add(title, `https://zh.wikipedia.org/wiki/${encodeURIComponent(title.replace(/ /g, "_"))}`, `zh-page-langlink:${links}`, 2);
        }
      }
    } catch (error) {
      errors.push(`zh.wikipedia title check: ${error.message}`);
    }
  }

  if (!reachable) {
    return { source: "wikipedia", ok: false, reachable: false, status: "unreachable", matched: false, chosen: null, candidates: [], errors };
  }
  const list = [...found.values()].sort((a, b) => b.score - a.score || a.text.localeCompare(b.text));
  if (!list.length) {
    return { source: "wikipedia", ok: true, reachable: true, status: "miss", matched: false, chosen: null, candidates: [], errors };
  }
  // 候选中文名必须至少有一条"核验级"证据（英文维基跨语言链接或中文页面的英文
  // langlink 命中），仅有中文维基搜索命中的标题可能只是关键词碰巧相同，不足以
  // 作为翻译依据（避免把错误译名/无关词条当成 Wikipedia 命中）。
  // 注意不能只看累计分数：同一中文标题会被多个搜索词反复命中而重复加分，
  // 但那些都只是「搜索命中」，不等于已验证。只认跨语言链接证据。
  const verified = (item) =>
    item.evidence.some((e) => e.reason.startsWith("en:") || e.reason.startsWith("zh-page-langlink:"));
  const hintMatch =
    hints.find((hint) => list.some((item) => item.text === hint && verified(item))) || "";
  let chosen = null;
  let ambiguous = false;
  if (hintMatch) chosen = hintMatch;
  else if (list.length === 1 && verified(list[0])) chosen = list[0].text;
  else ambiguous = list.length > 1;
  return {
    source: "wikipedia",
    ok: true,
    reachable: true,
    status: chosen ? "hit" : ambiguous ? "ambiguous" : "miss",
    matched: Boolean(chosen),
    ambiguous,
    chosen,
    candidates: list,
    method: "wikipedia_langlink_search",
    errors,
  };
}

/* ------------------------------------------------------------------ */
/* 3) web_search：多引擎海量罗列 + 少数服从多数                          */
/* ------------------------------------------------------------------ */

function decodeHtml(value) {
  return asString(value)
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&#x27;/g, "'")
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)));
}

function stripTags(html) {
  return decodeHtml(
    asString(html)
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<[^>]+>/g, " "),
  )
    .replace(/\s+/g, " ")
    .trim();
}

function parseBing(html) {
  const out = [];
  const blocks = html.match(/<li[^>]+class="[^"]*\bb_algo\b[^"]*"[\s\S]*?<\/li>/gi) || [];
  for (const block of blocks) {
    const link = block.match(/<h2[^>]*>[\s\S]*?<a[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/i);
    const snippetMatch = block.match(/<p[^>]*>([\s\S]*?)<\/p>/i);
    const title = link ? stripTags(link[2]) : "";
    const snippet = snippetMatch ? stripTags(snippetMatch[1]) : stripTags(block).slice(0, 300);
    const url = link ? decodeHtml(link[1]) : "";
    if (title || snippet) out.push({ title, snippet, url });
    if (out.length >= 20) break;
  }
  return out;
}

function parseBaidu(html) {
  const out = [];
  const containerRe = /<div[^>]+class="[^"]*\bresult\b[^"]*"[^>]*>[\s\S]*?(?=<div[^>]+class="[^"]*\bresult\b|$)/gi;
  let match;
  while ((match = containerRe.exec(html)) && out.length < 20) {
    const block = match[0];
    const heading = block.match(/<h3[^>]*>[\s\S]*?<a[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>[\s\S]*?<\/h3>/i);
    if (!heading) continue;
    const title = stripTags(heading[2]);
    const snippet = stripTags(block.slice(heading.index + heading[0].length)).slice(0, 400);
    out.push({ title, snippet, url: decodeHtml(heading[1]) });
  }
  return out;
}

function parseDuckDuckGo(html) {
  const out = [];
  const re = /<a[^>]+class="result__a"[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>[\s\S]*?(?:<a[^>]+class="result__snippet"[^>]*>([\s\S]*?)<\/a>)?/gi;
  let match;
  while ((match = re.exec(html)) && out.length < 20) {
    out.push({
      title: stripTags(match[2]),
      snippet: stripTags(match[3] || ""),
      url: decodeHtml(match[1]),
    });
  }
  return out;
}

const SEARCH_ENGINES = [
  {
    id: "bing",
    label: "Bing",
    build: (q) => `https://www.bing.com/search?q=${encodeURIComponent(q)}&setlang=zh-hans&count=20`,
    parse: parseBing,
  },
  {
    id: "baidu",
    label: "百度",
    build: (q) => `https://www.baidu.com/s?wd=${encodeURIComponent(q)}&rn=20`,
    parse: parseBaidu,
  },
  {
    id: "ddg",
    label: "DuckDuckGo",
    build: (q) => `https://html.duckduckgo.com/html/?q=${encodeURIComponent(q)}`,
    parse: parseDuckDuckGo,
  },
];

function buildWebQueries(query) {
  const english = asString(query.english || query.term).trim();
  const context = asString(query.context).trim();
  const candidates = unique((query.candidates || []).map(asString));
  const list = [];
  if (context && normalizeEnglish(context) !== normalizeEnglish(english)) list.push(`"${context}" 中文翻译`);
  list.push(`${english} 中文 翻译`);
  list.push(`${english} 术语 中文`);
  if (candidates.length) list.push(`"${english}" ${candidates.slice(0, 3).join(" ")}`);
  return unique(list).slice(0, 4);
}

async function runPool(tasks, limit) {
  const results = [];
  let cursor = 0;
  const workers = Array.from({ length: Math.min(limit, tasks.length) }, async () => {
    while (cursor < tasks.length) {
      const index = cursor;
      cursor += 1;
      results[index] = await tasks[index]();
    }
  });
  await Promise.all(workers);
  return results;
}

/**
 * 对一段文本统计候选译名出现次数：最长候选优先、匹配后跳过，避免
 * 「空真」把「真空真」里的子串也重复计票（短候选冒充长候选的票数）。
 */
function countCandidateHits(text, candidates) {
  const source = asString(text).toLowerCase();
  const ordered = candidates
    .map((candidate) => ({ candidate, needle: asString(candidate).toLowerCase() }))
    .filter((entry) => entry.needle)
    .sort((a, b) => b.needle.length - a.needle.length || a.needle.localeCompare(b.needle));
  const counts = Object.fromEntries(candidates.map((candidate) => [candidate, 0]));
  let position = 0;
  while (position < source.length) {
    const hit = ordered.find((entry) => source.startsWith(entry.needle, position));
    if (hit) {
      counts[hit.candidate] += 1;
      position += hit.needle.length;
    } else {
      position += 1;
    }
  }
  return counts;
}

function extractCandidatesFromResults(results, english) {
  const counts = new Map();
  const full = asString(english).trim();
  const headWord = full.split(/\s+/).filter(Boolean).pop() || "";
  // 多词术语（如 LLM token）在网页里常只以中心词 token 出现在括号对照里，
  // 因此除了完整短语，也用中心词做一轮抽取。
  const terms = unique([full, headWord]).filter((term) => term.length >= 2);
  if (!terms.length) return [];
  const genericPatterns = [
    /(?:译为|译作|翻译为|通常译作|通常译为|称为|叫做|简称|亦称)\s*[“"「]?([\u4e00-\u9fff]{2,8})/g,
  ];
  for (const result of results) {
    const text = `${result.title} ${result.snippet}`;
    for (const term of terms) {
      const eng = escapeRegExp(term);
      const patterns = [
        new RegExp(`([\\u4e00-\\u9fff]{2,6})\\s*[（(]\\s*(?:[^（）()]*\\b${eng}\\b[^（）()]*)\\s*[）)]`, "gi"),
        new RegExp(`(?:\\b${eng}\\b)[^\\n]{0,24}[（(]\\s*([\\u4e00-\\u9fff]{2,6})\\s*[）)]`, "gi"),
        new RegExp(`(?:\\b${eng}\\b)[^\\n]{0,20}[“"「]([\\u4e00-\\u9fff]{2,8})[”"」]`, "gi"),
      ];
      for (const pattern of patterns) {
        pattern.lastIndex = 0;
        let match;
        while ((match = pattern.exec(text))) {
          const value = match[1].trim();
          if (value.length < 2 || value.length > 8) continue;
          counts.set(value, (counts.get(value) || 0) + 1);
        }
      }
    }
    for (const pattern of genericPatterns) {
      pattern.lastIndex = 0;
      let match;
      while ((match = pattern.exec(text))) {
        const value = match[1].trim();
        if (value.length < 2 || value.length > 8) continue;
        counts.set(value, (counts.get(value) || 0) + 1);
      }
    }
  }
  return [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
}

function normalizeWebResults(input) {
  const list = Array.isArray(input) ? input : [];
  const out = [];
  for (const item of list) {
    if (typeof item === "string") {
      const snippet = item.trim();
      if (snippet) out.push({ title: "", snippet, url: "", engine: "provided", engineLabel: "LLM 提供", query: "" });
    } else if (item && typeof item === "object") {
      const title = asString(item.title || "").trim();
      const snippet = asString(item.snippet || item.content || item.text || "").trim();
      if (title || snippet) {
        out.push({
          title,
          snippet,
          url: asString(item.url || "").trim(),
          engine: asString(item.engine || "provided"),
          engineLabel: asString(item.engineLabel || item.engine || "LLM 提供"),
          query: asString(item.query || ""),
        });
      }
    }
  }
  return out;
}

export async function lookupWebSearch(query, options = {}) {
  const english = asString(query.english || query.term).trim();
  const context = asString(query.context).trim();
  const timeoutMs = Number(options.timeoutMs) || 7000;
  const errors = [];
  let reachable = false;
  let results = normalizeWebResults(options.webResults || query.webResults || []);
  const providedCount = results.length;
  if (providedCount) reachable = true;

  if (!options.noNetwork) {
    const queries = buildWebQueries({ ...query, english, context });
    const tasks = [];
    for (const q of queries) {
      for (const engine of SEARCH_ENGINES) {
        tasks.push(async () => {
          try {
            const response = await fetchText(engine.build(q), {
              timeoutMs,
              headers: { "Accept": "text/html,application/xhtml+xml", "Accept-Language": "zh-CN,zh;q=0.9,en;q=0.6" },
            });
            reachable = true;
            const items = engine.parse(response.text);
            if (!items.length) errors.push(`${engine.label}: 0 条结果（可能是验证码/反爬页面）`);
            for (const item of items.slice(0, 12)) {
              results.push({
                title: item.title,
                snippet: item.snippet,
                url: item.url,
                engine: engine.id,
                engineLabel: engine.label,
                query: q,
              });
            }
          } catch (error) {
            errors.push(`${engine.label}: ${error.message}`);
          }
        });
      }
    }
    await runPool(tasks, 6);
  }

  const seen = new Set();
  const deduped = [];
  for (const item of results) {
    const title = asString(item.title).trim();
    const snippet = asString(item.snippet).trim();
    const url = asString(item.url).trim();
    if (!title && !snippet) continue;
    const key = (url || `${title}|${snippet}`).toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    deduped.push({ ...item, title, snippet, url });
  }

  if (!deduped.length) {
    return {
      source: "web_search",
      ok: false,
      reachable,
      status: "unreachable",
      matched: false,
      chosen: null,
      candidates: [],
      votes: {},
      results: [],
      resultCount: 0,
      errors,
    };
  }

  let candidates = unique([
    ...(query.candidates || []).map(asString),
    ...(query.zhHint ? [asString(query.zhHint)] : []),
  ]).filter((candidate) => CJK_RE.test(candidate) && candidate.length <= 12);

  const extracted = extractCandidatesFromResults(deduped, english);
  for (const [text] of extracted) {
    if (!candidates.includes(text)) candidates.push(text);
  }
  const extractedTop = extracted.slice(0, 8).map(([text]) => text);
  if (!candidates.length) candidates = extractedTop;

  if (!candidates.length) {
    return {
      source: "web_search",
      ok: true,
      reachable: true,
      status: "insufficient_candidates",
      matched: false,
      chosen: null,
      candidates: [],
      votes: {},
      results: deduped.slice(0, 80),
      resultCount: deduped.length,
      errors,
      note: "未能从检索结果中抽取候选译名，请把 LLM web_search 得到的结果作为 webResults 传入并把候选词放入 candidates，再由本工具做词频统计",
    };
  }

  const votes = {};
  for (const candidate of candidates) votes[candidate] = 0;
  for (const item of deduped) {
    const titleHits = countCandidateHits(item.title, candidates);
    const snippetHits = countCandidateHits(item.snippet, candidates);
    for (const candidate of candidates) votes[candidate] += titleHits[candidate] * 2 + snippetHits[candidate];
  }
  const ranked = candidates
    .map((candidate, index) => ({ text: candidate, votes: votes[candidate], index }))
    .filter((item) => item.votes > 0)
    .sort((a, b) => b.votes - a.votes || a.index - b.index);
  const totalVotes = ranked.reduce((sum, item) => sum + item.votes, 0);
  const chosen = ranked.length ? ranked[0].text : null;
  const tie = ranked.length > 1 && ranked[0].votes === ranked[1].votes;
  const methodNote = `海量罗列 ${deduped.length} 条网络检索结果，对候选译名做词频统计（标题权重 2、摘要权重 1），取出现次数最多者（少数服从多数）`;
  return {
    source: "web_search",
    ok: true,
    reachable: true,
    status: !chosen ? "miss" : tie ? "tie" : "hit",
    matched: Boolean(chosen) && !tie,
    chosen: tie ? null : chosen,
    tieCandidate: tie ? chosen : null,
    ambiguous: tie,
    trusted: false,
    method: "majority_vote",
    description: methodNote,
    votes,
    totalVotes,
    candidates: ranked,
    results: deduped.slice(0, 100),
    resultCount: deduped.length,
    providedCount,
    errors,
  };
}

/* ------------------------------------------------------------------ */
/* 论文配置写入（.forest.json 的 terminology 字段）                     */
/* ------------------------------------------------------------------ */

export function findForestFile(root, forestId) {
  const files = [];
  const skip = new Set([".git", "node_modules", "concepts", "trees", "skeleton", "source", ".build", "dist", "src", "skill", "test", "scripts", "locale"]);
  const walk = (dir, depth) => {
    if (depth > 6) return;
    let entries = [];
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const entry of entries) {
      if (entry.isDirectory()) {
        if (skip.has(entry.name)) continue;
        walk(path.join(dir, entry.name), depth + 1);
      } else if (entry.name.endsWith(".forest.json")) {
        files.push(path.join(dir, entry.name));
      }
    }
  };
  walk(root, 0);
  if (!forestId) return files.length === 1 ? files[0] : null;
  for (const file of files) {
    try {
      const data = JSON.parse(fs.readFileSync(file, "utf8"));
      const id = data.id || data.details?.id || "";
      if (id === forestId || path.basename(path.dirname(file)) === forestId || path.basename(file).replace(/\.forest\.json$/i, "") === forestId) {
        return file;
      }
    } catch {
      /* ignore */
    }
  }
  return null;
}

function forestForSources(root, sourcePaths) {
  for (const rel of sourcePaths) {
    let dir = path.dirname(path.resolve(root, rel));
    while (dir && dir.length >= path.resolve(root).length) {
      try {
        const found = fs.readdirSync(dir).find((name) => name.endsWith(".forest.json"));
        if (found) return path.join(dir, found);
      } catch {
        /* ignore */
      }
      const parent = path.dirname(dir);
      if (parent === dir) break;
      dir = parent;
    }
  }
  return null;
}

function resolveForestFile(root, options = {}) {
  if (options.forestFile && fs.existsSync(options.forestFile)) return options.forestFile;
  if (options.conceptFile) {
    try {
      const raw = fs.readFileSync(options.conceptFile, "utf8");
      const fm = splitFrontmatter(raw);
      if (fm) {
        const paths = fmList(fm.front, "sources")
          .map((value) => (value.match(/path:\s*["']?([^"',}]+)/) || [])[1] || "")
          .filter(Boolean);
        const found = forestForSources(root, paths);
        if (found) return found;
      }
    } catch {
      /* ignore */
    }
  }
  if (options.conceptId) {
    const found = forestForSources(root, []);
    const conceptFile = path.join(root, "concepts", `${options.conceptId}.md`);
    if (fs.existsSync(conceptFile)) return resolveForestFile(root, { ...options, conceptFile });
    if (found) return found;
  }
  if (options.forestId) return findForestFile(root, options.forestId);
  return null;
}

export function updateForestConfig(forestFile, record) {
  const data = JSON.parse(fs.readFileSync(forestFile, "utf8"));
  const existing = data.terminology && typeof data.terminology === "object" ? data.terminology : {};
  const sources = { ...(existing.sources && typeof existing.sources === "object" ? existing.sources : {}) };
  for (const [id, value] of Object.entries(record.sources || {})) {
    sources[id] = Boolean(sources[id] || value);
  }
  const queries = Array.isArray(existing.queries) ? existing.queries.slice(-99) : [];
  queries.push({
    term: record.term || "",
    english: record.english || "",
    zhHint: record.zhHint || "",
    chosen: record.chosen || null,
    chosenSource: record.chosenSource || null,
    trusted: Boolean(record.trusted),
    uncertain: Boolean(record.uncertain),
    sources: { ...(record.sources || {}) },
    attempts: (record.attempts || []).map((attempt) => ({
      source: attempt.source,
      ok: Boolean(attempt.ok),
      status: attempt.status || "",
      chosen: attempt.chosen || null,
      ...(attempt.reachable !== undefined ? { reachable: Boolean(attempt.reachable) } : {}),
      ...(attempt.resultCount ? { resultCount: attempt.resultCount } : {}),
      ...(attempt.votes && Object.keys(attempt.votes).length ? { votes: attempt.votes } : {}),
    })),
    ...(record.disclaimer ? { disclaimer: record.disclaimer } : {}),
    checkedAt: new Date().toISOString(),
  });
  data.terminology = {
    ...existing,
    sources,
    queries,
    updatedAt: new Date().toISOString(),
    ...(record.disclaimer ? { lastDisclaimer: record.disclaimer } : {}),
  };
  fs.writeFileSync(forestFile, `${JSON.stringify(data, null, 2)}\n`, "utf8");
  return { updated: true, file: forestFile, sources };
}

/* ------------------------------------------------------------------ */
/* 来源链编排                                                          */
/* ------------------------------------------------------------------ */

export function normalizeSourceOrder(list) {
  if (!Array.isArray(list) || !list.length) return null;
  const aliases = {
    gloss: "concept_library",
    glossary: "concept_library",
    concept: "concept_library",
    "concept-library": "concept_library",
    wiki: "wikipedia",
    wikipedia: "wikipedia",
    web: "web_search",
    websearch: "web_search",
    "web-search": "web_search",
  };
  const ids = [];
  for (const raw of list) {
    const key = String(raw || "").trim().toLowerCase();
    const id = aliases[key] || key;
    if (SOURCES.some((source) => source.id === id) && !ids.includes(id)) ids.push(id);
  }
  return ids.length ? ids : null;
}

export async function lookupTerminology(root, options = {}) {
  const config = options.config || { glossary: readGlossary(root) };
  const rawTerm = asString(options.term || options.english || options.lookup).trim();
  const english = asString(options.english || extractEnglishFromTitle(rawTerm) || (/[A-Za-z]/.test(rawTerm) ? rawTerm : "")).trim();
  const term = rawTerm || english;
  const zhHint = asString(options.zhHint || options.zh || (!/[A-Za-z]/.test(rawTerm) && rawTerm ? shortZhTitle(rawTerm) : "")).trim();
  const context = asString(options.context || (term && english && term !== english ? term : "")).trim();
  const order = normalizeSourceOrder(options.sourceOrder) || DEFAULT_SOURCE_ORDER.slice();
  const timeoutMs = Number(options.timeoutMs) || 8000;
  const noNetwork = Boolean(options.noNetwork);
  const candidates = unique((Array.isArray(options.candidates) ? options.candidates : []).map(asString));

  const record = {
    term,
    english,
    zhHint,
    sourceOrder: order,
    sources: Object.fromEntries(order.map((id) => [id, false])),
    attempts: [],
    chosen: null,
    chosenSource: null,
    trusted: false,
    uncertain: false,
    disclaimer: "",
    startedAt: new Date().toISOString(),
  };

  for (const id of order) {
    let attempt;
    try {
      if (id === "concept_library") {
        attempt = lookupConceptLibrary(root, { english, zhHint, term, candidates, context }, config);
      } else if (id === "wikipedia") {
        attempt = noNetwork
          ? { source: id, ok: false, reachable: false, status: "skipped", matched: false, chosen: null, note: "已禁用联网查询（--no-network）" }
          : await lookupWikipedia({ english, zhHint, term, candidates, context }, { timeoutMs, noNetwork });
      } else if (id === "web_search") {
        const hasSupplied = Array.isArray(options.webResults) && options.webResults.length > 0;
        attempt = noNetwork && !hasSupplied
          ? { source: id, ok: false, reachable: false, status: "skipped", matched: false, chosen: null, note: "已禁用联网查询（--no-network）" }
          : await lookupWebSearch({ english, zhHint, term, candidates, context, webResults: options.webResults }, { timeoutMs, noNetwork });
      } else {
        attempt = { source: id, ok: false, status: "unsupported", matched: false, chosen: null };
      }
    } catch (error) {
      attempt = { source: id, ok: false, status: "error", matched: false, chosen: null, error: error?.message || String(error) };
    }
    attempt.source = id;
    record.attempts.push(attempt);
    // 配置里的 sources 记录「本途径是否真正给出可用命中」：可达但 miss/tie 仍为 false。
    record.sources[id] = Boolean(attempt.ok && attempt.matched);
    if (attempt.chosen) {
      record.chosen = attempt.chosen;
      record.chosenSource = id;
      record.trusted = Boolean(SOURCES.find((source) => source.id === id)?.trusted);
      break;
    }
  }

  if (record.chosen && !record.trusted) {
    record.uncertain = true;
    const trustedAttempts = record.attempts.filter((attempt) => SOURCES.find((source) => source.id === attempt.source)?.trusted);
    // 概念库是本地缓存，不参与「联网失败」判定；只有 Wiki百科等联网可信源全部
    // 跳过/不可达时，才写「联网失败」的说明。
    const networkTrusted = trustedAttempts.filter((attempt) => attempt.source !== "concept_library");
    const trustedUnreachable =
      networkTrusted.length > 0 &&
      networkTrusted.every((attempt) => attempt.reachable === false || attempt.status === "unreachable" || attempt.status === "skipped");
    const webAttempt = record.attempts.find((attempt) => attempt.source === "web_search");
    const voteText = webAttempt?.votes
      ? Object.entries(webAttempt.votes)
          .filter(([, count]) => count > 0)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 6)
          .map(([text, count]) => `${text} ${count} 票`)
          .join("、")
      : "";
    const detailParts = [];
    if (webAttempt?.resultCount) detailParts.push(`检索 ${webAttempt.resultCount} 条网络结果`);
    if (webAttempt?.method === "majority_vote") detailParts.push("大数据比对、筛选和词频统计（少数服从多数）");
    if (voteText) detailParts.push(`得票：${voteText}`);
    const detail = detailParts.length ? `（${detailParts.join("；")}）` : "";
    record.disclaimer = `${trustedUnreachable ? "Wiki百科等途径联网失败" : "Wiki百科等途径未获得可信词条"}，采用 web_search 方式检索大数据比对、筛选和统计，选取了「${record.chosen}」作为「${term || english}」的准可信翻译${detail}。`;
  }

  if (!record.chosen) {
    record.needsLlmReview = true;
    record.reviewHint = record.attempts.some((attempt) => attempt.status === "insufficient_candidates" || attempt.status === "tie")
      ? "网页结果已罗列，但候选存在歧义/不足；请大模型审阅 attempts/results 后裁决或补充候选译名再投票"
      : "未获得可用翻译；请大模型结合可信源记录审阅";
  }

  const forestFile = resolveForestFile(root, { ...options, conceptId: options.conceptId });
  if (forestFile) {
    try {
      record.config = updateForestConfig(forestFile, record);
    } catch (error) {
      record.config = { updated: false, file: forestFile, error: error?.message || String(error) };
    }
  } else {
    record.config = {
      updated: false,
      file: null,
      note: "未指定论文配置文件（--forest <forestId>）且未能从概念来源定位论文，terminology.sources 未写入",
    };
  }

  record.ok = Boolean(record.chosen);
  return { ok: record.ok, mode: "lookup", root, ...record };
}

/* ------------------------------------------------------------------ */
/* 审阅模式：概念库审查（可信源优先，重点看非可信来源概念）              */
/* ------------------------------------------------------------------ */

export function collectConceptReview(root) {
  const dir = path.join(root, "concepts");
  let names = [];
  try {
    names = fs.readdirSync(dir).filter((name) => name.endsWith(".md")).sort();
  } catch {
    names = [];
  }
  const items = [];
  for (const name of names) {
    let raw = "";
    try {
      raw = fs.readFileSync(path.join(dir, name), "utf8");
    } catch {
      continue;
    }
    const fm = splitFrontmatter(raw);
    if (!fm) continue;
    const id = fmScalar(fm.front, "id") || name.replace(/\.md$/, "");
    const title = fmScalar(fm.front, "title");
    const status = fmScalar(fm.front, "status");
    const confidence = fmScalar(fm.front, "confidence");
    const wikiItems = fmList(fm.front, "wikipedia");
    const hasWikipedia = wikiItems.some((value) => /https?:\/\//i.test(value));
    const sourceItems = fmList(fm.front, "sources");
    const sourcePaths = sourceItems
      .map((value) => (value.match(/path:\s*["']?([^"',}]+)/) || [])[1] || "")
      .filter(Boolean);
    const hasSources = sourceItems.length > 0;
    const zh = shortZhTitle(title);
    const english = extractEnglishFromTitle(title);
    const reasons = [];
    if (!hasWikipedia) reasons.push("缺少 wikipedia 可信来源字段");
    if (!hasSources) reasons.push("缺少 sources 来源");
    if (status === "draft") reasons.push("status: draft");
    if (confidence === "low") reasons.push("confidence: low");
    const untrusted = !hasWikipedia;
    const priority = (untrusted ? 100 : 0) + (status === "draft" ? 30 : 0) + (confidence === "low" ? 20 : 0) + (!hasSources ? 20 : 0);
    items.push({
      id,
      file: `concepts/${name}`,
      title,
      zh,
      english,
      status,
      confidence,
      hasWikipedia,
      hasSources,
      sourcePaths,
      reasons,
      untrusted,
      priority,
    });
  }
  return items;
}

export async function reviewConceptLibrary(root, options = {}) {
  const all = collectConceptReview(root);
  const counts = {
    total: all.length,
    withWikipedia: all.filter((item) => item.hasWikipedia).length,
    withoutWikipedia: all.filter((item) => !item.hasWikipedia).length,
    draftOrLow: all.filter((item) => item.status === "draft" || item.confidence === "low").length,
    withoutSources: all.filter((item) => !item.hasSources).length,
  };
  let focus = all.filter((item) => item.untrusted || item.status === "draft" || item.confidence === "low" || !item.hasSources);
  if (Array.isArray(options.ids) && options.ids.length) {
    const wanted = new Set(options.ids.map((id) => String(id).trim()).filter(Boolean));
    focus = all.filter((item) => wanted.has(item.id));
  }
  focus.sort((a, b) => b.priority - a.priority || a.id.localeCompare(b.id));
  const requestedLimit = Number(options.limit);
  const limit = Math.max(1, Math.min(Number.isFinite(requestedLimit) && requestedLimit > 0 ? Math.floor(requestedLimit) : 5, 40));
  const selected = focus.slice(0, limit);
  const sourceOrder = normalizeSourceOrder(options.sourceOrder) || REVIEW_SOURCE_ORDER.slice();
  const reviewed = [];

  for (const item of selected) {
    const entry = { ...item };
    if (item.english) {
      const forestFile = resolveForestFile(root, {
        forestId: options.forestId,
        conceptFile: path.join(root, item.file),
      });
      const lookup = await lookupTerminology(root, {
        term: item.zh || item.title,
        english: item.english,
        zhHint: item.zh,
        context: item.zh ? `${item.zh} ${item.english}` : item.title,
        sourceOrder,
        candidates: Array.isArray(options.candidates) && options.candidates.length ? options.candidates : [item.zh].filter(Boolean),
        webResults: options.webResults,
        conceptFile: path.join(root, item.file),
        forestFile,
        noNetwork: Boolean(options.noNetwork),
        timeoutMs: options.timeoutMs,
      });
      entry.lookup = lookup;
      entry.verdictHint = lookup.chosen
        ? lookup.chosen === item.zh
          ? "consistent"
          : "mismatch"
        : "needs_llm_review";
      if (lookup.disclaimer) entry.disclaimer = lookup.disclaimer;
    } else {
      entry.lookup = null;
      entry.verdictHint = "needs_llm_review";
    }
    reviewed.push(entry);
  }

  return {
    ok: true,
    mode: "review",
    root,
    ...counts,
    counts,
    flaggedCount: focus.length,
    limit,
    reviewedCount: reviewed.length,
    sourceOrder,
    items: reviewed,
    llmReview: {
      triggeredBy: REVIEW_KEYWORDS,
      focus: "未标注 wikipedia 可信来源（以及 draft / low confidence / 无来源）的概念优先",
      sourceOrder,
      instruction:
        "你是术语审阅专家。请只依据上面的 Wiki百科等可信源或 web_search 多数表决证据，逐条复核这些概念的当前中文名是否存在翻译黑话/错译；审查的第一步不是以概念库旧名为准，而是从可信源查起。给出『保留』或『改译』结论、理由与证据链接；若确需改译，再更新概念 title/H1/pmeta 并运行 terminology --fix。",
      keywordTriggers: REVIEW_KEYWORDS,
    },
    config: { updated: reviewed.some((item) => item.lookup?.config?.updated) },
  };
}

/* ------------------------------------------------------------------ */
/* 人类可读输出                                                         */
/* ------------------------------------------------------------------ */

export function formatLookupResult(payload) {
  const lines = [];
  if (payload.mode === "review") {
    lines.push(`概念库审阅（可信源优先）：共 ${payload.total} 个概念，含 wikipedia 来源 ${payload.withWikipedia} 个，无 wikipedia 来源 ${payload.withoutWikipedia} 个，draft/low ${payload.draftOrLow} 个，无 sources ${payload.withoutSources} 个`);
    lines.push(`重点审阅 ${payload.flaggedCount} 个（本次查询 ${payload.reviewedCount} 个，limit=${payload.limit}），来源顺序：${payload.sourceOrder.join(" → ")}`);
    for (const item of payload.items) {
      const lookup = item.lookup;
      const chosen = lookup?.chosen ? `→ ${lookup.chosen}（${lookup.chosenSource}${lookup.trusted ? "，可信" : "，多数表决"}）` : "→ 未得出可用译名，需大模型审阅";
      lines.push(`  - ${item.id}「${item.title}」${item.english ? `[${item.english}]` : ""} ${chosen}；${item.reasons.join("；")}`);
      if (lookup?.disclaimer) lines.push(`      ${lookup.disclaimer}`);
    }
    lines.push(`大模型审阅提示：${payload.llmReview.instruction}`);
    return lines.join("\n");
  }
  lines.push(`术语查询：term=「${payload.term || ""}」 english=「${payload.english || ""}」 来源顺序：${(payload.sourceOrder || []).join(" → ")}`);
  for (const attempt of payload.attempts || []) {
    const label = sourceLabel(attempt.source);
    const parts = [`[${label}] ${attempt.status || (attempt.ok ? "ok" : "fail")}`];
    if (attempt.chosen) parts.push(`选定「${attempt.chosen}」`);
    if (attempt.reachable === false) parts.push("无法连接");
    if (attempt.resultCount) parts.push(`${attempt.resultCount} 条结果`);
    if (attempt.votes && Object.keys(attempt.votes).length) parts.push(`票数 ${JSON.stringify(attempt.votes)}`);
    lines.push(`  ${parts.join("，")}`);
    if (attempt.description) lines.push(`      ${attempt.description}`);
    if (attempt.errors?.length) lines.push(`      错误：${attempt.errors.slice(0, 3).join("；")}`);
  }
  lines.push(`结论：${payload.chosen ? `「${payload.chosen}」来源 ${payload.chosenSource}（${payload.trusted ? "可信源" : "准可信"}）` : "未找到可用译名，需大模型审阅"}`);
  if (payload.disclaimer) lines.push(`说明：${payload.disclaimer}`);
  const sources = Object.entries(payload.sources || {}).map(([id, ok]) => `${sourceLabel(id)}=${ok ? "true" : "false"}`).join("，");
  lines.push(`论文配置 sources：${sources}`);
  if (payload.config?.updated) lines.push(`已写入论文配置：${payload.config.file}`);
  else if (payload.config?.note) lines.push(`配置未写入：${payload.config.note}`);
  return lines.join("\n");
}
