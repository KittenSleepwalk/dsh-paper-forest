import assert from "node:assert/strict";
import test from "node:test";

import { RAIL_ITEMS, resolveRailTarget } from "../src/client/nav.js";

test("rail menu order and labels match the approved six items", () => {
  assert.deepEqual(
    RAIL_ITEMS.map((item) => item.id),
    ["overview", "library", "writing", "papers", "forest", "reader", "graph"],
  );
  assert.deepEqual(
    RAIL_ITEMS.map((item) => item.label),
    ["概览", "论文库", "论文写作", "论文面板", "森林", "精读", "概念网络"],
  );
});

test("rail hints format overview counts", () => {
  const overview = { counts: { papers: 1234, concepts: 56 } };
  const writing = { counts: { papers: 7, concepts: 9 } };
  const hints = Object.fromEntries(RAIL_ITEMS.map((item) => [item.id, item.hint(overview, writing)]));
  assert.equal(hints.overview, "Overview");
  assert.equal(hints.library, "1,234 篇");
  assert.equal(hints.writing, "7 篇");
  assert.equal(hints.papers, "Current");
  assert.equal(hints.forest, "Forest");
  assert.equal(hints.reader, "Reader");
  assert.equal(hints.graph, "56 概念");
});

test("rail hints follow the active writing area", () => {
  const overview = { counts: { papers: 1234, concepts: 56 } };
  const writing = { counts: { papers: 7, concepts: 9 } };
  const graph = RAIL_ITEMS.find((item) => item.id === "graph");
  assert.equal(graph.hint(overview, writing, "writing"), "9 概念");
  assert.equal(graph.hint(overview, writing, "library"), "56 概念");
});

test("writing area falls back to the writing page with its own notice", () => {
  assert.deepEqual(resolveRailTarget("writing", { papers: [] }), { view: "writing" });
  for (const id of ["forest", "reader"]) {
    assert.deepEqual(resolveRailTarget(id, { papers: [], forestId: "", area: "writing" }), {
      view: "writing",
      notice: "论文写作区还没有论文",
    });
  }
  assert.deepEqual(resolveRailTarget("forest", { papers: [{ id: "MR01-A" }], area: "writing" }), {
    view: "forest",
    paperId: "MR01-A",
  });
});

test("forest opens the current paper, falling back to the first paper", () => {
  const papers = [{ id: "a" }, { id: "b" }];
  assert.deepEqual(resolveRailTarget("forest", { papers, forestId: "b" }), { view: "forest", paperId: "b" });
  assert.deepEqual(resolveRailTarget("forest", { papers, forestId: "" }), { view: "forest", paperId: "a" });
  assert.deepEqual(resolveRailTarget("forest", { papers, forestId: "removed" }), { view: "forest", paperId: "a" });
});

test("forest and reader without papers fall back to the library with a notice", () => {
  for (const id of ["forest", "reader"]) {
    assert.deepEqual(resolveRailTarget(id, { papers: [], forestId: "" }), {
      view: "library",
      notice: "论文库里还没有论文",
    });
  }
});

test("reader picks the current paper like forest", () => {
  const papers = [{ id: "a" }, { id: "b" }];
  assert.deepEqual(resolveRailTarget("reader", { papers, forestId: "a" }), { view: "reader", paperId: "a" });
  assert.deepEqual(resolveRailTarget("reader", { papers, forestId: "gone" }), { view: "reader", paperId: "a" });
});

test("library, papers, graph and overview keep their own views", () => {
  assert.deepEqual(resolveRailTarget("library", { papers: [{ id: "a" }] }), { view: "library" });
  assert.deepEqual(resolveRailTarget("papers", { papers: [{ id: "a" }] }), { view: "papers" });
  assert.deepEqual(resolveRailTarget("graph", { papers: [] }), { view: "graph" });
  assert.deepEqual(resolveRailTarget("overview", { papers: [] }), { view: "overview" });
  assert.deepEqual(resolveRailTarget("unknown", { papers: [] }), { view: "overview" });
});
