import { createReadStream, existsSync, readFileSync } from "node:fs";
import { libraryShape } from "./data.js";
import { PLUGIN_NAME, asString, shortError } from "./shared.js";

function sendJson(res, status, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store",
    "content-length": Buffer.byteLength(body),
  });
  res.end(body);
}

async function readJsonBody(req, limit) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > limit) throw new Error("请求体过大");
    chunks.push(chunk);
  }
  if (chunks.length === 0) return {};
  const text = Buffer.concat(chunks).toString("utf8");
  try {
    return JSON.parse(text);
  } catch {
    throw new Error("请求体不是合法 JSON");
  }
}

function methodNotAllowed(res, allowed) {
  res.setHeader("allow", allowed.join(", "));
  sendJson(res, 405, { ok: false, reason: "方法不允许" });
}

function parseBool(value) {
  return value === "1" || value === "true" || value === "yes";
}

export function createApiHandler(options) {
  const { store, writingStore, getConfig, saveConfig, candidates, bodyLimit } = options;
  const limit = bodyLimit ?? 64 * 1024;
  const writingConfigured = () => Boolean(writingStore && writingStore.root());
  const storeFor = (scope) => (scope === "writing" && writingConfigured() ? writingStore : store);
  const requestScope = (url, path) => {
    const explicit = asString(url.searchParams.get("area") || (path === "api/graph" ? "" : url.searchParams.get("scope"))).trim();
    return explicit === "writing" && writingConfigured() ? "writing" : "library";
  };

  const sendFile = (req, res, rel, download, activeStore = store) => {
    const info = activeStore.fileInfo(rel);
    if (!info) {
      sendJson(res, 404, { ok: false, reason: "文件不存在或路径不合法" });
      return;
    }
    const headers = {
      "content-type": info.type,
      "cache-control": "private, max-age=3600",
      "etag": `"${info.mtime.toString(36)}-${info.size.toString(36)}"`,
      "last-modified": new Date(info.mtime).toUTCString(),
      "x-content-type-options": "nosniff",
      "content-security-policy": "default-src 'none'; img-src 'self' data:; style-src 'unsafe-inline'",
    };
    if (download || info.type.includes("pdf")) {
      headers["content-disposition"] = `${download ? "attachment" : "inline"}; filename*=UTF-8''${encodeURIComponent(info.name)}`;
    }
    const range = req.headers.range;
    if (range && /^bytes=\d*-\d*$/.test(range)) {
      const [startText, endText] = range.replace("bytes=", "").split("-");
      let start = startText ? Number(startText) : 0;
      let end = endText ? Number(endText) : info.size - 1;
      if (!Number.isFinite(start) || start < 0) start = 0;
      if (!Number.isFinite(end) || end >= info.size) end = info.size - 1;
      if (start > end) {
        res.writeHead(416, { "content-range": `bytes */${info.size}` });
        res.end();
        return;
      }
      headers["content-range"] = `bytes ${start}-${end}/${info.size}`;
      headers["content-length"] = end - start + 1;
      headers["accept-ranges"] = "bytes";
      res.writeHead(206, headers);
      createReadStream(info.absolute, { start, end }).pipe(res);
      return;
    }
    headers["content-length"] = info.size;
    headers["accept-ranges"] = "bytes";
    res.writeHead(200, headers);
    createReadStream(info.absolute).pipe(res);
  };

  return async function handler(req, res) {
    try {
      const url = new URL(req.url || "/", "http://paper-forest.local");
      const path = url.pathname.replace(/^\/paper-forest\/?/, "");
      const method = (req.method || "GET").toUpperCase();
      const activeStore = storeFor(requestScope(url, path));

      if (path === "api/asset/emblem") {
        if (method !== "GET") return methodNotAllowed(res, ["GET"]);
        let data;
        try {
          data = readFileSync(new URL("../assets/emblem.png", import.meta.url));
        } catch {
          sendJson(res, 404, { ok: false, reason: "资源不存在" });
          return;
        }
        res.writeHead(200, {
          "content-type": "image/png",
          "cache-control": "public, max-age=86400",
          "content-length": data.length,
        });
        res.end(data);
        return;
      }

      // 索引重建在 worker 里做；这里只等待结果，不阻塞主线程。
      await store.ready();
      if (writingStore && writingStore !== store) await writingStore.ready();

      if (path === "api/health") {
        if (method !== "GET") return methodNotAllowed(res, ["GET"]);
        sendJson(res, 200, { ok: true, name: PLUGIN_NAME, panel: "paper-forest" });
        return;
      }

      if (path === "api/settings") {
        if (method === "GET") {
          const config = getConfig();
          const status = store.status();
          sendJson(res, 200, {
            ok: true,
            configured: Boolean(config.libraryRoot),
            libraryRoot: config.libraryRoot,
            writingRoot: writingStore ? writingStore.root() : "",
            writingStatus: writingStore ? writingStore.status() : undefined,
            candidates: candidates.map((path) => ({
              path,
              exists: existsSync(path),
              valid: libraryShape(path).ok,
            })),
            status,
            configError: config.error ?? "",
          });
          return;
        }
        if (method === "POST") {
          const body = await readJsonBody(req, limit);
          const nextRoot = asString(body.libraryRoot).trim();
          if (!nextRoot) {
            sendJson(res, 400, { ok: false, reason: "请填写论文库根目录" });
            return;
          }
          const saved = saveConfig({ libraryRoot: nextRoot });
          store.invalidate();
          writingStore?.invalidate();
          await store.ready();
          if (writingStore) await writingStore.ready();
          sendJson(res, 200, {
            ok: true,
            libraryRoot: saved.libraryRoot,
            writingRoot: writingStore ? writingStore.root() : "",
            status: store.status(),
            writingStatus: writingStore ? writingStore.status() : undefined,
          });
          return;
        }
        return methodNotAllowed(res, ["GET", "POST"]);
      }

      if (path === "api/overview") {
        if (method !== "GET") return methodNotAllowed(res, ["GET"]);
        sendJson(res, 200, activeStore.overview());
        return;
      }

      if (path === "api/refresh") {
        if (method !== "POST") return methodNotAllowed(res, ["POST"]);
        store.invalidate();
        writingStore?.invalidate();
        await store.ready();
        if (writingStore) await writingStore.ready();
        sendJson(res, 200, activeStore.overview());
        return;
      }

      if (path.startsWith("api/forest/")) {
        if (method !== "GET") return methodNotAllowed(res, ["GET"]);
        const id = decodeURIComponent(path.slice("api/forest/".length));
        sendJson(res, 200, activeStore.forest(id));
        return;
      }

      if (path === "api/node") {
        if (method !== "GET") return methodNotAllowed(res, ["GET"]);
        sendJson(
          res,
          200,
          activeStore.node(
            url.searchParams.get("forest") ?? "",
            url.searchParams.get("tree") ?? "",
            url.searchParams.get("id") ?? "",
          ),
        );
        return;
      }

      if (path.startsWith("api/concept/")) {
        if (method !== "GET") return methodNotAllowed(res, ["GET"]);
        const id = decodeURIComponent(path.slice("api/concept/".length));
        sendJson(res, 200, activeStore.concept(id));
        return;
      }

      if (path === "api/reader") {
        if (method !== "GET") return methodNotAllowed(res, ["GET"]);
        sendJson(
          res,
          200,
          activeStore.reader(url.searchParams.get("forest") ?? "", url.searchParams.get("lang") === "zh" ? "zh" : "en"),
        );
        return;
      }

      if (path === "api/graph") {
        if (method !== "GET") return methodNotAllowed(res, ["GET"]);
        const scope = url.searchParams.get("scope") === "paper" ? "paper" : "all";
        sendJson(
          res,
          200,
          activeStore.graph({
            forestId: scope === "paper" ? url.searchParams.get("forest") ?? "" : "",
          }),
        );
        return;
      }

      if (path === "api/search") {
        if (method !== "GET") return methodNotAllowed(res, ["GET"]);
        const limitValue = Number(url.searchParams.get("limit") ?? 20);
        sendJson(
          res,
          200,
          activeStore.search(url.searchParams.get("q") ?? "", Number.isFinite(limitValue) ? limitValue : 20),
        );
        return;
      }

      if (path === "api/file") {
        if (method !== "GET") return methodNotAllowed(res, ["GET"]);
        sendFile(req, res, url.searchParams.get("path") ?? "", parseBool(url.searchParams.get("download")), activeStore);
        return;
      }

      if (path === "api/upload") {
        if (method !== "POST") return methodNotAllowed(res, ["POST"]);
        const name = url.searchParams.get("name") ?? "upload.pdf";
        const length = Number(req.headers["content-length"] ?? 0);
        const saved = await activeStore.saveUpload(name, req, length);
        sendJson(res, 200, saved);
        return;
      }

      if (path === "api/validate") {
        if (method !== "POST") return methodNotAllowed(res, ["POST"]);
        const body = await readJsonBody(req, limit);
        const scope = asString(body.area || body.scope).trim() === "writing" ? "writing" : "library";
        sendJson(res, 200, await storeFor(scope).validate({ fix: Boolean(body.fix) }));
        return;
      }

      sendJson(res, 404, { ok: false, reason: `未知接口：/${path}` });
    } catch (error) {
      const message = shortError(error);
      const status = /超过上限|只支持|请求体/.test(message) ? 400 : 500;
      if (status === 500) options.log?.(`api error: ${message}`);
      sendJson(res, status, { ok: false, reason: message });
    }
  };
}
