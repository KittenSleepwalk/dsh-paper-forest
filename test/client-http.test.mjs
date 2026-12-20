import { test } from "node:test";
import assert from "node:assert/strict";

// http.js 使用全局 fetch / AbortController；这里替换 fetch 检查最终 URL 拼接。
const calls = [];
globalThis.fetch = async (url) => {
  calls.push(String(url));
  return { ok: true, status: 200, text: async () => JSON.stringify({ ok: true }) };
};
const { api } = await import("../src/client/http.js");

test("api 给不带斜杠的路径补斜杠", async () => {
  await api("forest/R13");
  assert.equal(calls.at(-1), "/paper-forest/api/forest/R13");
});

test("api 保留已有斜杠的路径", async () => {
  await api("/overview");
  assert.equal(calls.at(-1), "/paper-forest/api/overview");
});

test("api 查询串按原样拼接", async () => {
  await api("node?forest=A&tree=master");
  assert.equal(calls.at(-1), "/paper-forest/api/node?forest=A&tree=master");
});
