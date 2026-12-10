// "Tidy up": a layered (top-to-bottom) layout for connected shapes, with
// unconnected shapes in a neat grid underneath. Pure, so it's easy to test.
import { boundsOf, type Box, type Point } from "./geometry";

export type TidyNode = Box & { id: string };
export type TidyEdge = { from: string; to: string };

export const TIDY_GAP = { layer: 90, node: 50, group: 140, grid: 40 };
const ORDERING_SWEEPS = 4;
const GRID_COLUMNS = 5;

/** New top-left positions for each node. The drawing keeps its top-left corner. */
export function tidyLayout(
  nodes: readonly TidyNode[],
  edges: readonly TidyEdge[],
  gap = TIDY_GAP,
): Map<string, Point> {
  const before = boundsOf(nodes);
  if (!before) return new Map();
  const byId = new Map(nodes.map((node) => [node.id, node]));
  const links = cleanEdges(edges, byId);

  const groups = connectedGroups(nodes, links).sort((a, b) => minX(a) - minX(b));
  const connected = groups.filter((group) => group.length > 1);
  const loose = groups.filter((group) => group.length === 1).flat();

  const positions = new Map<string, Point>();
  let cursorX = 0;
  let groupsBottom = 0;
  for (const group of connected) {
    const placed = layoutGroup(group, links, gap);
    const box = boundsOf([...placed].map(([id, p]) => ({ ...p, width: byId.get(id)!.width, height: byId.get(id)!.height })))!;
    for (const [id, p] of placed) positions.set(id, { x: p.x - box.x + cursorX, y: p.y - box.y });
    cursorX += box.width + gap.group;
    groupsBottom = Math.max(groupsBottom, box.height);
  }
  placeGrid(loose, connected.length ? groupsBottom + gap.group : 0, gap.grid, positions);

  return anchorTo(positions, byId, before);
}

function cleanEdges(edges: readonly TidyEdge[], byId: ReadonlyMap<string, TidyNode>): TidyEdge[] {
  const seen = new Set<string>();
  return edges.filter(({ from, to }) => {
    const key = `${from}>${to}`;
    if (from === to || !byId.has(from) || !byId.has(to) || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function connectedGroups(nodes: readonly TidyNode[], edges: readonly TidyEdge[]): TidyNode[][] {
  const neighbours = new Map<string, string[]>(nodes.map((node) => [node.id, []]));
  for (const { from, to } of edges) {
    neighbours.get(from)!.push(to);
    neighbours.get(to)!.push(from);
  }
  const byId = new Map(nodes.map((node) => [node.id, node]));
  const seen = new Set<string>();
  const groups: TidyNode[][] = [];
  for (const node of nodes) {
    if (seen.has(node.id)) continue;
    const group: TidyNode[] = [];
    const stack = [node.id];
    seen.add(node.id);
    while (stack.length) {
      const id = stack.pop()!;
      group.push(byId.get(id)!);
      for (const next of neighbours.get(id)!) {
        if (!seen.has(next)) {
          seen.add(next);
          stack.push(next);
        }
      }
    }
    groups.push(group);
  }
  return groups;
}

/** Lays out one connected group in layers; returns positions relative to an arbitrary origin. */
function layoutGroup(group: readonly TidyNode[], allEdges: readonly TidyEdge[], gap: typeof TIDY_GAP): Map<string, Point> {
  const ids = new Set(group.map((node) => node.id));
  const edges = withoutCycles(group, allEdges.filter((e) => ids.has(e.from) && ids.has(e.to)));
  const layers = orderLayers(assignLayers(group, edges), group, edges);
  return placeLayers(layers, new Map(group.map((node) => [node.id, node])), gap);
}

/** Drops edges that close a loop, so layering has a clear top and bottom. */
function withoutCycles(group: readonly TidyNode[], edges: readonly TidyEdge[]): TidyEdge[] {
  const outgoing = new Map<string, TidyEdge[]>(group.map((node) => [node.id, []]));
  const incoming = new Map<string, number>(group.map((node) => [node.id, 0]));
  for (const edge of edges) {
    outgoing.get(edge.from)!.push(edge);
    incoming.set(edge.to, incoming.get(edge.to)! + 1);
  }
  // Start from shapes nothing points to, then from the top-most remaining ones.
  const starts = [...group].sort(
    (a, b) => Number(incoming.get(a.id)! > 0) - Number(incoming.get(b.id)! > 0) || a.y - b.y || a.x - b.x,
  );
  const state = new Map<string, "visiting" | "done">();
  const kept: TidyEdge[] = [];
  const visit = (id: string) => {
    state.set(id, "visiting");
    for (const edge of outgoing.get(id)!) {
      const next = state.get(edge.to);
      if (next === "visiting") continue; // back edge: part of a loop
      kept.push(edge);
      if (!next) visit(edge.to);
    }
    state.set(id, "done");
  };
  for (const node of starts) if (!state.has(node.id)) visit(node.id);
  return kept;
}

/** Each shape goes one layer below the deepest shape pointing at it. */
function assignLayers(group: readonly TidyNode[], edges: readonly TidyEdge[]): Map<string, number> {
  const layer = new Map<string, number>(group.map((node) => [node.id, 0]));
  // Edges are acyclic, so relaxing them group.length times settles every layer.
  for (let pass = 0; pass < group.length; pass++) {
    let changed = false;
    for (const { from, to } of edges) {
      if (layer.get(to)! < layer.get(from)! + 1) {
        layer.set(to, layer.get(from)! + 1);
        changed = true;
      }
    }
    if (!changed) break;
  }
  return layer;
}

/** Orders shapes within each layer to reduce crossing arrows (barycentre method). */
function orderLayers(layerOf: ReadonlyMap<string, number>, group: readonly TidyNode[], edges: readonly TidyEdge[]): string[][] {
  const layers: string[][] = [];
  for (const node of [...group].sort((a, b) => a.x - b.x || a.y - b.y)) {
    const index = layerOf.get(node.id)!;
    (layers[index] ??= []).push(node.id);
  }
  const filled = layers.filter(Boolean);
  const neighbours = (id: string, direction: "up" | "down") =>
    edges.filter((e) => (direction === "up" ? e.to === id : e.from === id)).map((e) => (direction === "up" ? e.from : e.to));

  for (let sweep = 0; sweep < ORDERING_SWEEPS; sweep++) {
    const down = sweep % 2 === 0;
    const range = down ? filled.map((_, i) => i).slice(1) : filled.map((_, i) => i).reverse().slice(1);
    for (const i of range) {
      const reference = filled[down ? i - 1 : i + 1];
      const indexOf = new Map(reference.map((id, position) => [id, position]));
      const score = new Map(
        filled[i].map((id, position) => {
          const linked = neighbours(id, down ? "up" : "down").filter((n) => indexOf.has(n));
          const average = linked.length ? linked.reduce((sum, n) => sum + indexOf.get(n)!, 0) / linked.length : position;
          return [id, average];
        }),
      );
      filled[i] = [...filled[i]].sort((a, b) => score.get(a)! - score.get(b)!);
    }
  }
  return filled;
}

function placeLayers(layers: readonly string[][], byId: ReadonlyMap<string, TidyNode>, gap: typeof TIDY_GAP): Map<string, Point> {
  const positions = new Map<string, Point>();
  let top = 0;
  for (const layer of layers) {
    const nodes = layer.map((id) => byId.get(id)!);
    const height = Math.max(...nodes.map((n) => n.height));
    const width = nodes.reduce((sum, n) => sum + n.width, 0) + gap.node * (nodes.length - 1);
    let x = -width / 2; // every layer centred on the same line
    for (const node of nodes) {
      positions.set(node.id, { x, y: top + (height - node.height) / 2 });
      x += node.width + gap.node;
    }
    top += height + gap.layer;
  }
  return positions;
}

/** Unconnected shapes, in reading order, in rows below the connected ones. */
function placeGrid(nodes: readonly TidyNode[], top: number, gap: number, positions: Map<string, Point>): void {
  const sorted = [...nodes].sort((a, b) => a.y - b.y || a.x - b.x);
  let y = top;
  for (let start = 0; start < sorted.length; start += GRID_COLUMNS) {
    const row = sorted.slice(start, start + GRID_COLUMNS);
    let x = 0;
    for (const node of row) {
      positions.set(node.id, { x, y });
      x += node.width + gap;
    }
    y += Math.max(...row.map((n) => n.height)) + gap;
  }
}

function anchorTo(positions: Map<string, Point>, byId: ReadonlyMap<string, TidyNode>, before: Box): Map<string, Point> {
  const after = boundsOf([...positions].map(([id, p]) => ({ ...p, width: byId.get(id)!.width, height: byId.get(id)!.height })))!;
  const dx = before.x - after.x;
  const dy = before.y - after.y;
  return new Map([...positions].map(([id, p]) => [id, { x: p.x + dx, y: p.y + dy }]));
}

function minX(group: readonly TidyNode[]): number {
  return Math.min(...group.map((node) => node.x));
}
