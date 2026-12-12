// The descent map: a branching graph of flooded rooms ending at the boss.
// Deterministic from the run seed, so ?seed=123 always floods the same way.

export function makeRng(seed) {
  let state = (seed >>> 0) || 1;
  const next = () => {
    state ^= state << 13; state >>>= 0;
    state ^= state >> 17;
    state ^= state << 5; state >>>= 0;
    return state / 4294967296;
  };
  return {
    next,
    int: (lo, hi) => lo + Math.floor(next() * (hi - lo + 1)),
    pick: (arr) => arr[Math.floor(next() * arr.length)],
    shuffle(arr) {
      const copy = [...arr];
      for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(next() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy;
    },
    weighted(items, weightOf) {
      const total = items.reduce((sum, item) => sum + weightOf(item), 0);
      let roll = next() * total;
      for (const item of items) {
        roll -= weightOf(item);
        if (roll <= 0) return item;
      }
      return items[items.length - 1];
    },
  };
}

export const NODE_KINDS = {
  battle: { glyph: "⚔", label: "Battle", color: "#8a3b2a", blurb: "Drowned things guard this room." },
  elite: { glyph: "♞", label: "Elite", color: "#6d2a4a", blurb: "Something old and strong. Drops a relic." },
  rest: { glyph: "✚", label: "Lantern Rest", color: "#1d6b4d", blurb: "Heal, or upgrade a card by its light." },
  shop: { glyph: "◉", label: "Ferryman's Shop", color: "#8a6425", blurb: "Cards, a relic, and card removal for gold." },
  event: { glyph: "?", label: "Strange Room", color: "#3d4a8a", blurb: "The flood left something behind." },
  boss: { glyph: "♛", label: "Keeper of the Deep", color: "#5e1f08", blurb: "The first lantern-keeper. End the run — or be ended." },
};

const ROW_PLAN = [
  ["battle", "battle", "event"],
  ["battle", "event", "battle", "shop"],
  ["battle", "elite", "battle", "rest"],
  ["event", "battle", "shop", "battle"],
  ["elite", "battle", "rest", "battle"],
  ["battle", "shop", "elite", "event"],
  ["rest", "battle", "battle"],
  ["boss"],
];

export function generateMap(rng) {
  const rows = ROW_PLAN.map((kinds, row) => {
    const shuffled = row === ROW_PLAN.length - 1 ? kinds : rng.shuffle(kinds);
    return shuffled.map((kind, col) => ({
      id: `r${row}c${col}`,
      row, col, kind,
      x: 0, y: 0,
      next: [],
      done: false,
    }));
  });
  // Lay out: boss at the top, first rooms at the bottom of the shaft.
  const width = 980, height = 520;
  rows.forEach((rowNodes, row) => {
    const y = height - 52 - row * ((height - 110) / (rows.length - 1));
    rowNodes.forEach((node, col) => {
      const spread = rowNodes.length === 1 ? 0.5 : col / (rowNodes.length - 1);
      node.x = 110 + spread * (width - 220) + (row % 2 ? 18 : -18);
      node.y = y;
    });
  });
  // Connect each node to the one or two nearest nodes in the row above.
  for (let row = 0; row < rows.length - 1; row++) {
    for (const node of rows[row]) {
      const above = [...rows[row + 1]].sort(
        (a, b) => Math.abs(a.x - node.x) - Math.abs(b.x - node.x),
      );
      node.next = above.slice(0, rng.next() < 0.55 ? 2 : 1).map((n) => n.id);
    }
    // Guarantee every node above is reachable from somewhere below.
    for (const target of rows[row + 1]) {
      if (!rows[row].some((n) => n.next.includes(target.id))) {
        const nearest = [...rows[row]].sort(
          (a, b) => Math.abs(a.x - target.x) - Math.abs(b.x - target.x),
        )[0];
        nearest.next.push(target.id);
      }
    }
  }
  const byId = {};
  for (const rowNodes of rows) for (const node of rowNodes) byId[node.id] = node;
  return { rows, byId, currentId: null, visited: [] };
}

export function availableNodes(map) {
  if (!map.currentId) return map.rows[0];
  const current = map.byId[map.currentId];
  return current.next.map((id) => map.byId[id]);
}
