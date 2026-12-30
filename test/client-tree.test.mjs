import assert from "node:assert/strict";
import test from "node:test";

import { buildGraphNodes, computeTreeLayout } from "../src/client/tree-canvas.js";
import { countTree, findTreeNode, flattenTree, layoutTree } from "../src/client/tree.js";

function graphNode(id, children = [], extra = {}) {
  return { id, node: { id, title: id, summary: "" }, children, type: "skeleton", ...extra };
}

test("forest graph ignores a root listing itself as a child", () => {
  const nodes = new Map([
    ["root", { id: "root", title: "根", type: "skeleton", children: ["root", "child"], links: [] }],
    ["child", { id: "child", title: "子", type: "skeleton", children: [], links: [] }],
  ]);
  const { graph, relEdges } = buildGraphNodes(nodes, "root");
  assert.equal(graph.size, 2);
  assert.deepEqual(graph.get("root").children, ["child"]);
  assert.equal(relEdges.some((edge) => edge.from === edge.to), false);
});

test("forest graph still mounts multi-parent concepts as separate instances", () => {
  const nodes = new Map([
    ["root", { id: "root", title: "根", type: "skeleton", children: ["a", "b"], links: [] }],
    ["a", { id: "a", title: "A", type: "skeleton", children: ["c"], links: [] }],
    ["b", { id: "b", title: "B", type: "skeleton", children: ["c"], links: [] }],
    ["c", { id: "c", title: "概念", type: "concept", tag: "概念", children: [], links: [] }],
  ]);
  const { graph } = buildGraphNodes(nodes, "root");
  assert.equal(graph.size, 5);
  assert.deepEqual(graph.get("a").children, ["c"]);
  assert.deepEqual(graph.get("b").children, ["c#1"]);
  assert.equal(graph.get("c#1").nodeId, "c");
});

test("iterative tree layout tolerates cycles and deduplicates edges", () => {
  const graph = new Map([
    ["root", graphNode("root", ["a", "root", "b"])],
    ["a", graphNode("a", ["root", "b"])],
    ["b", graphNode("b", ["a"])],
  ]);
  const { nodeLayouts, edges } = computeTreeLayout(graph, "root", [
    { from: "root", to: "root", rel: "self" },
    { from: "root", to: "a", rel: "dup" },
    { from: "root", to: "a", rel: "dup" },
  ]);
  assert.equal(nodeLayouts.size, 3);
  assert.equal([...nodeLayouts.values()].every((layout) => Number.isFinite(layout.x) && Number.isFinite(layout.y)), true);
  assert.equal(edges.some((edge) => edge.from === edge.to), false);
  assert.equal(edges.filter((edge) => edge.type === "rel").length, 1);
});

test("raw tree helpers stop on object and id cycles", () => {
  const root = { id: "root", name: "根", children: [] };
  const child = { id: "child", name: "子", children: [root] };
  root.children = [child, root];

  assert.equal(countTree(root), 2);
  assert.equal(flattenTree(root).length, 2);
  const layout = layoutTree(root);
  assert.equal(layout.nodes.length, 2);
  assert.equal(layout.edges.length, 1);
  assert.equal(findTreeNode(root, "child"), child);
  assert.equal(findTreeNode(root, "missing"), null);
});
