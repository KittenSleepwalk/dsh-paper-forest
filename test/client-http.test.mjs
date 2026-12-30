import { test } from "node:test";
import assert from "node:assert/strict";

// http.js 使用全局 fetch / AbortController；这里替换 fetch 检查最终 URL 拼接。
const calls = [];
globalThis.fetch = async (url) => {
  calls.push(String(url));
  return { ok: true, status: 200, text: async () => JSON.stringify({ ok: true }) };
};
const { api, fileUrl } = await import("../src/client/http.js");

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

test("api 论文写作区通过 area=writing 访问同一接口", async () => {
  await api("overview", { area: "writing" });
  assert.equal(calls.at(-1), "/paper-forest/api/overview?area=writing");
  await api("search?q=abc&limit=10", { area: "writing" });
  assert.equal(calls.at(-1), "/paper-forest/api/search?q=abc&limit=10&area=writing");
  await api("overview");
  assert.equal(calls.at(-1), "/paper-forest/api/overview");
});

test("fileUrl 携带 area，只有写作区才加参数", () => {
  assert.equal(fileUrl("references/x/assets/a.png"), "/paper-forest/api/file?path=references%2Fx%2Fassets%2Fa.png");
  assert.equal(
    fileUrl("references/surveys/MS01-X/assets/a.png", false, "writing"),
    "/paper-forest/api/file?path=references%2Fsurveys%2FMS01-X%2Fassets%2Fa.png&area=writing",
  );
  assert.match(fileUrl("concepts/concept-a.md", true, "writing"), /download=1&area=writing/);
});
