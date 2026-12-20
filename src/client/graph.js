function mulberry32(seed) {
  let value = seed >>> 0;
  return () => {
    value = (value + 0x6d2b79f5) >>> 0;
    let t = value;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function layoutGraph(nodes, edges, options = {}) {
  const width = options.width ?? 1200;
  const height = options.height ?? 760;
  const iterations = options.iterations ?? 300;
  const padding = options.padding ?? 40;
  const random = mulberry32(options.seed ?? 20260418);
  const items = nodes.map((node, index) => {
    const angle = index * 2.399963229728653;
    const radius = 34 * Math.sqrt(index + 1);
    return {
      ...node,
      x: width / 2 + Math.cos(angle) * radius,
      y: height / 2 + Math.sin(angle) * radius,
      vx: 0,
      vy: 0,
      degree: 0,
    };
  });
  const byId = new Map(items.map((item) => [item.id, item]));
  const links = [];
  for (const edge of edges) {
    const source = byId.get(edge.source);
    const target = byId.get(edge.target);
    if (!source || !target || source === target) continue;
    source.degree += 1;
    target.degree += 1;
    links.push({ ...edge, source, target });
  }

  const degreeMax = items.reduce((max, item) => Math.max(max, item.degree), 0);
  for (const item of items) item.radius = nodeRadius(item, degreeMax);

  // 论文均匀排在椭圆上，概念按“主要归属论文”聚成簇，避免所有节点塌成一个圆饼。
  const paperItems = items.filter((item) => item.kind === "paper");
  const conceptCounts = new Map();
  for (const link of links) {
    const paper = link.source.kind === "paper" ? link.source : link.target.kind === "paper" ? link.target : null;
    const concept = paper === link.source ? link.target : link.source;
    if (!paper || concept.kind === "paper") continue;
    const bucket = conceptCounts.get(concept.id) ?? new Map();
    bucket.set(paper.id, (bucket.get(paper.id) ?? 0) + 1);
    conceptCounts.set(concept.id, bucket);
  }
  const ellipseR = Math.min(width, height) * 0.36;
  paperItems.forEach((paper, index) => {
    const angle = (index / Math.max(1, paperItems.length)) * Math.PI * 2 - Math.PI / 2;
    paper.x = width / 2 + Math.cos(angle) * ellipseR * 1.2;
    paper.y = height / 2 + Math.sin(angle) * ellipseR;
    paper.anchorX = paper.x;
    paper.anchorY = paper.y;
  });
  const perPaper = new Map(paperItems.map((paper) => [paper.id, 0]));
  let fallback = 0;
  for (const item of items) {
    if (item.kind === "paper") continue;
    const bucket = conceptCounts.get(item.id);
    let owner = null;
    if (bucket) {
      let best = -1;
      for (const [paperId, count] of bucket) {
        if (count > best) {
          best = count;
          owner = byId.get(paperId) ?? null;
        }
      }
    }
    if (!owner && paperItems.length) {
      owner = paperItems[fallback % paperItems.length];
      fallback += 1;
    }
    if (!owner) continue;
    const index = perPaper.get(owner.id) ?? 0;
    perPaper.set(owner.id, index + 1);
    const angle = index * 2.399963229728653;
    const radius = 46 + 30 * Math.sqrt(index + 1);
    item.x = owner.x + Math.cos(angle) * radius;
    item.y = owner.y + Math.sin(angle) * radius;
    item.anchorX = owner.x;
    item.anchorY = owner.y;
  }

  const repulsion = options.repulsion ?? 17000;
  const springLength = options.springLength ?? 42;
  const springStrength = options.springStrength ?? 0.014;
  const gravity = options.gravity ?? 0.0022;
  const damping = options.damping ?? 0.8;
  const cellSize = options.cellSize ?? 110;

  for (let step = 0; step < iterations; step += 1) {
    const alpha = 1 - step / (iterations + 1);
    const grid = new Map();
    for (const item of items) {
      const key = `${Math.floor(item.x / cellSize)}:${Math.floor(item.y / cellSize)}`;
      const bucket = grid.get(key);
      if (bucket) bucket.push(item);
      else grid.set(key, [item]);
    }
    for (const item of items) {
      const cx = Math.floor(item.x / cellSize);
      const cy = Math.floor(item.y / cellSize);
      for (let gx = cx - 1; gx <= cx + 1; gx += 1) {
        for (let gy = cy - 1; gy <= cy + 1; gy += 1) {
          const bucket = grid.get(`${gx}:${gy}`);
          if (!bucket) continue;
          for (const other of bucket) {
            if (other === item) continue;
            let dx = item.x - other.x;
            let dy = item.y - other.y;
            let distSq = dx * dx + dy * dy;
            if (distSq < 1) {
              dx = (random() - 0.5) * 0.8;
              dy = (random() - 0.5) * 0.8;
              distSq = dx * dx + dy * dy + 0.01;
            }
            if (distSq > 430 * 430) continue;
            const dist = Math.sqrt(distSq);
            const size = Math.min(2.4, Math.max(0.7, (item.radius + other.radius) / 15));
            const boost = item.kind === "paper" || other.kind === "paper" ? 1.9 : 1;
            const force = (repulsion * alpha * size * boost) / distSq;
            item.vx += (dx / dist) * force;
            item.vy += (dy / dist) * force;
          }
        }
      }
      item.vx += (width / 2 - item.x) * gravity;
      item.vy += (height / 2 - item.y) * gravity;
      if (item.anchorX != null) {
        const pull = item.kind === "paper" ? 0.09 : 0.0085;
        item.vx += (item.anchorX - item.x) * pull;
        item.vy += (item.anchorY - item.y) * pull;
      }
      item.vx *= damping;
      item.vy *= damping;
    }
    for (const link of links) {
      const dx = link.target.x - link.source.x;
      const dy = link.target.y - link.source.y;
      const dist = Math.sqrt(dx * dx + dy * dy) || 1;
      const radiusSum = (link.source.radius ?? 8) + (link.target.radius ?? 8);
      const desired = springLength + radiusSum + (link.source.degree + link.target.degree) * 1.2;
      const force = (dist - desired) * springStrength * alpha;
      const fx = (dx / dist) * force;
      const fy = (dy / dist) * force;
      link.source.vx += fx;
      link.source.vy += fy;
      link.target.vx -= fx;
      link.target.vy -= fy;
    }
    for (const item of items) {
      const speed = Math.hypot(item.vx, item.vy);
      const cap = 24;
      if (speed > cap) {
        item.vx = (item.vx / speed) * cap;
        item.vy = (item.vy / speed) * cap;
      }
      item.x += item.vx;
      item.y += item.vy;
    }
  }

  // 交叉/重叠排开：让每个节点保留自己的半径外缘，避免挤成一团黑点。
  for (let pass = 0; pass < 500; pass += 1) {
    const grid = new Map();
    for (const item of items) {
      const key = `${Math.floor(item.x / 96)}:${Math.floor(item.y / 96)}`;
      const bucket = grid.get(key);
      if (bucket) bucket.push(item);
      else grid.set(key, [item]);
    }
    let moved = false;
    for (const item of items) {
      const cx = Math.floor(item.x / 96);
      const cy = Math.floor(item.y / 96);
      for (let gx = cx - 1; gx <= cx + 1; gx += 1) {
        for (let gy = cy - 1; gy <= cy + 1; gy += 1) {
          const bucket = grid.get(`${gx}:${gy}`);
          if (!bucket) continue;
          for (const other of bucket) {
            if (other === item) continue;
            let dx = other.x - item.x;
            let dy = other.y - item.y;
            let distSq = dx * dx + dy * dy;
            if (distSq < 1) {
              dx = (random() - 0.5) * 0.6;
              dy = (random() - 0.5) * 0.6;
              distSq = 0.36;
            }
            const min = (item.radius ?? 6) + (other.radius ?? 6) + 10;
            if (distSq >= min * min) continue;
            const dist = Math.sqrt(distSq);
            const push = ((min - dist) / dist) * 0.55;
            item.x -= dx * push;
            item.y -= dy * push;
            other.x += dx * push;
            other.y += dy * push;
            moved = true;
          }
        }
      }
    }
    if (!moved) break;
  }

  // 最后一轮硬性分离，保证圆点之间至少留出 6px 空隙。
  for (let pass = 0; pass < 120; pass += 1) {
    let moved = false;
    for (let i = 0; i < items.length; i += 1) {
      for (let j = i + 1; j < items.length; j += 1) {
        const a = items[i];
        const b = items[j];
        let dx = b.x - a.x;
        let dy = b.y - a.y;
        let distSq = dx * dx + dy * dy;
        const paperGap = a.kind === "paper" || b.kind === "paper" ? 12 : 6;
        const min = (a.radius ?? 6) + (b.radius ?? 6) + paperGap;
        if (distSq >= min * min) continue;
        if (distSq < 0.01) {
          dx = (random() - 0.5) * 0.4;
          dy = (random() - 0.5) * 0.4;
          distSq = 0.16;
        }
        const dist = Math.sqrt(distSq);
        const push = ((min - dist) / dist) * 0.5;
        a.x -= dx * push;
        a.y -= dy * push;
        b.x += dx * push;
        b.y += dy * push;
        moved = true;
      }
    }
    if (!moved) break;
  }

  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const item of items) {
    minX = Math.min(minX, item.x - (item.radius ?? 6));
    minY = Math.min(minY, item.y - (item.radius ?? 6));
    maxX = Math.max(maxX, item.x + (item.radius ?? 6));
    maxY = Math.max(maxY, item.y + (item.radius ?? 6));
  }
  if (!Number.isFinite(minX)) {
    minX = 0;
    minY = 0;
    maxX = width;
    maxY = height;
  }
  const spanX = Math.max(1, maxX - minX);
  const spanY = Math.max(1, maxY - minY);
  const scale = Math.min((width - padding * 2) / spanX, (height - padding * 2) / spanY, 1.35);
  const offsetX = (width - spanX * scale) / 2 - minX * scale;
  const offsetY = (height - spanY * scale) / 2 - minY * scale;
  for (const item of items) {
    item.x = item.x * scale + offsetX;
    item.y = item.y * scale + offsetY;
  }

  return {
    nodes: items,
    edges: links.map((link) => ({
      id: link.id,
      kind: link.kind,
      source: link.source.id,
      target: link.target.id,
      sourceNode: link.source,
      targetNode: link.target,
    })),
    width,
    height,
    degreeMax,
  };
}

export function nodeRadius(node, degreeMax) {
  if (node.kind === "paper") return 10 + Math.min(4, Math.sqrt(node.count ?? 1));
  if (node.kind === "concept") return 4 + Math.min(8, Math.sqrt((node.count ?? 1) * 3) + (node.degree ?? 0) * 0.3);
  return 3 + Math.min(3, (node.degree ?? 0) * 0.2);
}
