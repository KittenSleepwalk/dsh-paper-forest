const NODE_WIDTH = 180;
const NODE_HEIGHT = 44;

function childrenOf(node) {
  return Array.isArray(node?.children) ? node.children : [];
}

export function countTree(node) {
  let total = 0;
  const visit = (item) => {
    total += 1;
    for (const child of childrenOf(item)) visit(child);
  };
  visit(node);
  return total;
}

export function flattenTree(node, depth = 0, output = []) {
  if (!node) return output;
  output.push({ node, depth });
  for (const child of childrenOf(node)) flattenTree(child, depth + 1, output);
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

  const measure = (node, depth, parentKey) => {
    const key = `n${nextKey++}`;
    const children = childrenOf(node);
    const record = {
      key,
      id: String(node.id ?? ""),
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
        record.children.push(childRecord.key);
        edges.push({ from: key, to: childRecord.key });
      }
      const first = nodes.find((item) => item.key === record.children[0]);
      const last = nodes.find((item) => item.key === record.children[record.children.length - 1]);
      record.y = ((first?.y ?? 0) + (last?.y ?? 0)) / 2;
    }
    record.x = padding + depth * gapX;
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
  if (!root) return null;
  if (String(root.id) === String(id)) return root;
  for (const child of childrenOf(root)) {
    const found = findTreeNode(child, id);
    if (found) return found;
  }
  return null;
}
