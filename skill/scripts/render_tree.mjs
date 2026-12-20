// render_tree.mjs — 把一篇论文森林打印成缩进树（Router 交付用）
// 用法: node scripts/render_tree.mjs <forest-dir>
import fs from "node:fs";
import path from "node:path";

const dir = process.argv[2];
if (!dir) { console.error("usage: node render_tree.mjs <forest-dir>"); process.exit(1); }

function findForest(d) {
  for (const e of fs.readdirSync(d)) if (/.forest\.json$/.test(e)) return path.join(d, e);
  return null;
}
const ff = findForest(dir);
if (!ff) { console.error("no .forest.json in", dir); process.exit(1); }
const forest = JSON.parse(fs.readFileSync(ff, "utf8"));
console.log("# " + forest.title + "  [" + (forest.id ?? forest.details?.id) + "]");
console.log("tag:", forest.tag, "| summary:", forest.summary);

const treeIds = Array.isArray(forest.trees) ? forest.trees : [forest.trees.master, ...(forest.trees.slave || [])].map(t => typeof t === "string" ? t : t.id);
for (const tid of treeIds) {
  const pmetaPath = path.join(dir, "trees", tid, tid + ".pmeta");
  if (!fs.existsSync(pmetaPath)) { console.log("  (missing " + tid + ".pmeta)"); continue; }
  const root = JSON.parse(fs.readFileSync(pmetaPath, "utf8"));
  console.log("\n## 树:", tid, "—", root.name ?? root.details?.title);
  const render = (node, prefix) => {
    const name = node.name ?? node.details?.title ?? node.id;
    const tag = node.tag ?? "";
    const summary = node.summary ?? "";
    console.log(prefix + "├ " + name + (tag ? " [" + tag + "]" : "") + (summary ? " — " + summary : ""));
    const kids = node.children || [];
    kids.forEach((c, i) => render(c, prefix + (i === kids.length - 1 ? "   " : "│  ")));
  };
  (root.children || []).forEach((c, i) => render(c, "│  "));
  const count = (n) => 1 + (n.children || []).reduce((s, c) => s + count(c), 0);
  console.log("\n节点总数:", count(root));
}
