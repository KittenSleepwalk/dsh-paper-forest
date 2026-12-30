const NODE_WIDTH = 180;
const NODE_HEIGHT = 44;
const MAX_TREE_DEPTH = 512;

function childrenOf(node) {
  return Array.isArray(node?.children) ? node.children : [];
}

function nodeIdOf(node) {
  return node?.id == null ? "" : String(node.id);
}

export function countTree(node) {
  let total = 0;
  const ids = new Set();
  const objects = new Set();
  const visit = (item, depth) => {
    if (!item || typeof item !== "object" || depth > MAX_TREE_DEPTH) return;
    const id = nodeIdOf(item);
    if (objects.has(item) || (id && ids.has(id))) return;
    if (id) ids.add(id);
    objects.add(item);
    total += 1;
    for (const child of childrenOf(item)) visit(child, depth + 1);
    if (id) ids.delete(id);
    objects.delete(item);
  };
  visit(node, 0);
  return total;
}

export function flattenTree(node, depth = 0, output = [], ids = new Set(), objects = new Set()) {
  if (!node || typeof node !== "object" || depth > MAX_TREE_DEPTH) return output;
  const id = nodeIdOf(node);
  if (objects.has(node) || (id && ids.has(id))) return output;
  if (id) ids.add(id);
  objects.add(node);
  output.push({ node, depth });
  for (const child of childrenOf(node)) flattenTree(child, depth + 1, output, ids, objects);
  if (id) ids.delete(id);
  objects.delete(node);
  return output;
}

export function layoutTree(root, options = {}) {
  const gapX = options.gapX ?? 236;
  const gapY = options.gapY ?? 58;
  const padding = options.padding ?? 72;
  if (!root) return { nodes: [], edges: [], width: 0, height: 0 };

  const nodes = [];
  const edges = [];
  let leafIndex = 0;
  let maxDepth = 0;
  let nextKey = 0;
  const ids = new Set();
  const objects = new Set();

  const measure = (node, depth, parentKey) => {
    if (!node || typeof node !== "object" || depth > MAX_TREE_DEPTH) return null;
    const id = nodeIdOf(node);
    if (objects.has(node) || (id && ids.has(id))) return null;
    if (id) ids.add(id);
    objects.add(node);
    const key = `n${nextKey++}`;
    const children = childrenOf(node).filter(
      (child) => child && typeof child === "object" && !objects.has(child) && !(nodeIdOf(child) && ids.has(nodeIdOf(child))),
    );
    const record = {
      key,
      id,
      name: String(node.name ?? node.id ?? "未命名"),
      tag: String(node.tag ?? ""),
      summary: String(node.summary ?? ""),
      address: String(node.address ?? ""),
      depth,
      parentKey,
      children: [],
      x: 0,
      y: 0,
      width: NODE_WIDTH,
      height: NODE_HEIGHT,
    };
    nodes.push(record);
    maxDepth = Math.max(maxDepth, depth);
    if (children.length === 0) {
      record.y = padding + leafIndex * gapY;
      leafIndex += 1;
      record.leaf = true;
    } else {
      for (const child of children) {
        const childRecord = measure(child, depth + 1, key);
        if (!childRecord) continue;
        record.children.push(childRecord.key);
        edges.push({ from: key, to: childRecord.key });
      }
      if (record.children.length === 0) {
        record.y = padding + leafIndex * gapY;
        leafIndex += 1;
        record.leaf = true;
      } else {
        const first = nodes.find((item) => item.key === record.children[0]);
        const last = nodes.find((item) => item.key === record.children[record.children.length - 1]);
        record.y = ((first?.y ?? 0) + (last?.y ?? 0)) / 2;
      }
    }
    record.x = padding + depth * gapX;
    if (id) ids.delete(id);
    objects.delete(node);
    return record;
  };

  measure(root, 0, null);
  const height = padding * 2 + Math.max(1, leafIndex) * gapY;
  const width = padding * 2 + (maxDepth + 1) * gapX;
  const byKey = new Map(nodes.map((node) => [node.key, node]));

  return {
    nodes,
    edges: edges.map((edge) => {
      const from = byKey.get(edge.from);
      const to = byKey.get(edge.to);
      return {
        ...edge,
        fromX: (from?.x ?? 0) + NODE_WIDTH,
        fromY: (from?.y ?? 0) + NODE_HEIGHT / 2,
        toX: to?.x ?? 0,
        toY: (to?.y ?? 0) + NODE_HEIGHT / 2,
      };
    }),
    width,
    height,
    leafCount: leafIndex,
    maxDepth,
  };
}

export function edgePath(edge) {
  const midX = edge.fromX + Math.max(18, (edge.toX - edge.fromX) * 0.5);
  return `M ${edge.fromX} ${edge.fromY} L ${midX} ${edge.fromY} L ${midX} ${edge.toY} L ${edge.toX} ${edge.toY}`;
}

export function findTreeNode(root, id) {
  const target = String(id);
  const stack = [{ node: root, depth: 0 }];
  const objects = new Set();
  const ids = new Set();
  while (stack.length > 0) {
    const { node, depth } = stack.pop();
    if (!node || typeof node !== "object" || depth > MAX_TREE_DEPTH) continue;
    const nodeId = nodeIdOf(node);
    if (objects.has(node) || (nodeId && ids.has(nodeId))) continue;
    if (nodeId === target) return node;
    objects.add(node);
    if (nodeId) ids.add(nodeId);
    const children = childrenOf(node);
    for (let index = children.length - 1; index >= 0; index -= 1) {
      stack.push({ node: children[index], depth: depth + 1 });
    }
  }
  return null;
}
