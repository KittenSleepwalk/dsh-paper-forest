import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { createApiHandler } from "../src/api.js";

function makeHandler() {
  return createApiHandler({
    store: {},
    writingStore: null,
    getConfig() { return {}; },
    saveConfig() {},
    candidates: [],
  });
}

test("emblem asset route serves the plugin emblem as a PNG", async () => {
  const handler = makeHandler();
  let status = 0;
  let headers = {};
  let body = null;
  const res = {
    writeHead(code, nextHeaders) {
      status = code;
      headers = nextHeaders || {};
    },
    end(chunk) {
      body = chunk;
    },
  };
  await handler({ url: "/paper-forest/api/asset/emblem", method: "GET" }, res);
  assert.equal(status, 200);
  assert.equal(headers["content-type"], "image/png");
  assert.ok(Buffer.from(body).equals(readFileSync(new URL("../assets/emblem.png", import.meta.url))));
});

test("emblem asset route rejects non-GET methods", async () => {
  const handler = makeHandler();
  let status = 0;
  let headers = {};
  let body = "";
  const res = {
    setHeader(name, value) {
      headers[name.toLowerCase()] = value;
    },
    writeHead(code, nextHeaders) {
      status = code;
      Object.assign(headers, nextHeaders || {});
    },
    end(chunk) {
      body = String(chunk ?? "");
    },
  };
  await handler({ url: "/paper-forest/api/asset/emblem", method: "POST" }, res);
  assert.equal(status, 405);
  assert.equal(headers.allow, "GET");
  assert.match(body, /方法不允许/);
});
