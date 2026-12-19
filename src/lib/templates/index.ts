import { COLORS, arrow, box, line, shape, sticky, text, type Skeleton } from "./shapes";
import { buildChildren, layoutMindMap, MIND_MAP_NODE } from "../diagram/mindmap";
import type { Box } from "../diagram/geometry";

export type Template = {
  id: string;
  name: string;
  description: string;
  build: () => Skeleton[];
};

export const TEMPLATES: readonly Template[] = [
  { id: "flowchart", name: "Flowchart", description: "Steps, a decision and a loop back.", build: flowchart },
  { id: "mind-map", name: "Mind map", description: "A central idea with branches. Press Tab to grow it.", build: mindMap },
  { id: "kanban", name: "Kanban board", description: "To do, in progress and done.", build: kanban },
  { id: "user-journey", name: "User journey", description: "Stages against what people do, think and feel.", build: userJourney },
  { id: "retro", name: "Retro board", description: "Went well, to improve, ideas and actions.", build: retro },
  { id: "swot", name: "SWOT", description: "Strengths, weaknesses, opportunities, threats.", build: swot },
  { id: "wireframe", name: "Wireframe kit", description: "Browser and phone frames with common UI parts.", build: wireframe },
  { id: "architecture", name: "Architecture diagram", description: "Clients, services, data stores and queues.", build: architecture },
  { id: "org-chart", name: "Org chart", description: "A leader, three teams and their people.", build: orgChart },
  { id: "venn", name: "Venn diagram", description: "Three overlapping circles to compare ideas.", build: venn },
  { id: "fishbone", name: "Fishbone diagram", description: "Causes of a problem, grouped into six categories.", build: fishbone },
  { id: "concept-map", name: "Concept map", description: "Ideas joined by labelled arrows.", build: conceptMap },
  { id: "gantt", name: "Gantt chart", description: "Tasks as bars across six weeks.", build: gantt },
];

export function getTemplate(id: string): Template | undefined {
  return TEMPLATES.find((template) => template.id === id);
}

function flowchart(): Skeleton[] {
  return [
    shape("ellipse", "start", 160, 0, 180, 70, "Start", { fill: COLORS.green }),
    box("step", 150, 140, 200, 80, "Do the first step", { fill: COLORS.blue }),
    shape("diamond", "check", 140, 290, 220, 140, "Did it work?", { fill: COLORS.yellow }),
    box("fix", 470, 315, 180, 90, "Fix the problem", { fill: COLORS.red }),
    box("next", 150, 500, 200, 80, "Move on", { fill: COLORS.blue }),
    shape("ellipse", "end", 160, 650, 180, 70, "End", { fill: COLORS.green }),
    arrow("a1", "start", "step"),
    arrow("a2", "step", "check"),
    arrow("a3", "check", "next", "Yes"),
    arrow("a4", "check", "fix", "No"),
    arrow("a5", "fix", "step"),
    arrow("a6", "next", "end"),
  ];
}

const MIND_MAP_IDEAS: Record<string, string[]> = {
  "Goals": ["Launch in spring", "1,000 users"],
  "People": ["Design", "Engineering"],
  "Risks": ["Budget", "Timeline"],
  "Ideas": ["Templates", "Sharing"],
};

function mindMap(): Skeleton[] {
  const nodes: { id: string; parentId: string | null; label: string }[] = [
    { id: "central", parentId: null, label: "Project plan" },
  ];
  Object.entries(MIND_MAP_IDEAS).forEach(([branch, leaves], b) => {
    nodes.push({ id: `branch${b}`, parentId: "central", label: branch });
    leaves.forEach((leaf, l) => nodes.push({ id: `leaf${b}-${l}`, parentId: `branch${b}`, label: leaf }));
  });

  const fontSize = (node: (typeof nodes)[number]) => (node.parentId === null ? 22 : 18);
  const boxes = new Map<string, Box>(
    nodes.map((n) => [n.id, { x: 0, y: 0, width: labelWidth(n.label, fontSize(n)), height: MIND_MAP_NODE.height }]),
  );
  const children = buildChildren(nodes.map((n, index) => ({ ...n, y: index })));
  const positions = layoutMindMap("central", boxes, children);

  const fills = [COLORS.blue, COLORS.green, COLORS.orange, COLORS.violet];
  const shapes = nodes.map((node) => {
    const { x, y } = positions.get(node.id)!;
    const { width, height } = boxes.get(node.id)!;
    const branchIndex = Number(node.id.match(/\d+/)?.[0] ?? 0);
    const fill = node.parentId === null ? COLORS.yellow : fills[branchIndex % fills.length];
    return box(node.id, x, y, width, height, node.label, {
      fill,
      fontSize: fontSize(node),
      customData: { mindMap: { parentId: node.parentId } },
    });
  });
  const arrows = nodes
    .filter((node) => node.parentId)
    .map((node) => ({ ...arrow(`to-${node.id}`, node.parentId!, node.id), customData: { mindMapEdge: true } }) as Skeleton);
  return [...shapes, ...arrows];
}

/** Wide enough for a one-line label in the hand-drawn font (which runs wide). */
export function labelWidth(label: string, fontSize: number): number {
  return Math.max(MIND_MAP_NODE.width, Math.ceil(label.length * fontSize * 0.68 + 48));
}

function columns(titles: readonly string[], fills: readonly string[], cards: readonly string[][]): Skeleton[] {
  const width = 240;
  const gap = 30;
  const elements: Skeleton[] = [];
  titles.forEach((title, i) => {
    const x = i * (width + gap);
    elements.push(box(`col${i}`, x, 0, width, 560, "", { fill: COLORS.grey }));
    elements.push(box(`head${i}`, x + 15, 15, width - 30, 50, title, { fill: fills[i], fontSize: 20 }));
    cards[i]?.forEach((card, c) => elements.push(sticky(`card${i}-${c}`, x + 35, 90 + c * 110, card)));
  });
  return elements;
}

function kanban(): Skeleton[] {
  return columns(
    ["To do", "In progress", "Done"],
    [COLORS.red, COLORS.yellow, COLORS.green],
    [["Write the brief", "Plan the launch"], ["Design the home page"], ["Set up the project"]],
  );
}

function retro(): Skeleton[] {
  return columns(
    ["Went well", "To improve", "Ideas", "Actions"],
    [COLORS.green, COLORS.red, COLORS.blue, COLORS.violet],
    [["Shipped on time"], ["Too many meetings"], ["Demo every Friday"], ["Owner: Sam"]],
  );
}

function userJourney(): Skeleton[] {
  const stages = ["Discover", "Sign up", "First use", "Come back"];
  const rows = [
    { name: "Doing", fill: COLORS.blue },
    { name: "Thinking", fill: COLORS.violet },
    { name: "Feeling", fill: COLORS.yellow },
    { name: "Opportunities", fill: COLORS.green },
  ];
  const labelWidth = 150;
  const cell = { width: 200, height: 100 };
  const elements: Skeleton[] = [text("title", 0, -70, "User journey", 32)];
  stages.forEach((stage, s) =>
    elements.push(box(`stage${s}`, labelWidth + 20 + s * (cell.width + 10), 0, cell.width, 50, stage, { fill: COLORS.grey })),
  );
  rows.forEach((row, r) => {
    const y = 70 + r * (cell.height + 10);
    elements.push(text(`row${r}`, 0, y + 35, row.name, 20));
    stages.forEach((_, s) =>
      elements.push(box(`cell${r}-${s}`, labelWidth + 20 + s * (cell.width + 10), y, cell.width, cell.height, "", { fill: row.fill })),
    );
  });
  return elements;
}

function swot(): Skeleton[] {
  const size = { width: 320, height: 240 };
  const quadrants = [
    { id: "s", title: "Strengths", fill: COLORS.green },
    { id: "w", title: "Weaknesses", fill: COLORS.red },
    { id: "o", title: "Opportunities", fill: COLORS.blue },
    { id: "t", title: "Threats", fill: COLORS.yellow },
  ];
  return quadrants.map((q, i) =>
    box(q.id, (i % 2) * (size.width + 16), Math.floor(i / 2) * (size.height + 16), size.width, size.height, `${q.title}\n\n• `, {
      fill: q.fill,
      fontSize: 22,
      align: "left",
    }),
  );
}

function wireframe(): Skeleton[] {
  const w = 720;
  const elements: Skeleton[] = [
    // Browser window
    box("browser", 0, 0, w, 480, "", { fill: COLORS.white }),
    line("browser-bar", [[0, 0], [w, 0]], { x: 0, y: 40, color: COLORS.muted }),
    shape("ellipse", "dot1", 16, 14, 12, 12, "", { fill: COLORS.red }),
    shape("ellipse", "dot2", 36, 14, 12, 12, "", { fill: COLORS.yellow }),
    shape("ellipse", "dot3", 56, 14, 12, 12, "", { fill: COLORS.green }),
    box("url", 90, 8, 400, 24, "", { fill: COLORS.grey }),
    // Page
    text("logo", 24, 60, "Logo", 22),
    text("nav", 470, 64, "Home    Pricing    About", 16, COLORS.muted),
    box("image", 24, 110, 330, 220, "", { fill: COLORS.grey }),
    line("image-x1", [[0, 0], [330, 220]], { x: 24, y: 110, color: COLORS.muted }),
    line("image-x2", [[0, 220], [330, 0]], { x: 24, y: 110, color: COLORS.muted }),
    text("headline", 380, 120, "A clear headline", 28),
    text("body", 380, 170, "One or two lines that explain\nwhat this page is about.", 16, COLORS.muted),
    box("button", 380, 240, 140, 44, "Get started", { fill: COLORS.blue, fontSize: 16 }),
    box("input", 24, 360, 330, 40, "Email address", { fontSize: 16, align: "left" }),
    box("submit", 370, 360, 110, 40, "Sign up", { fill: COLORS.green, fontSize: 16 }),
    box("card1", 24, 420, 210, 40, "Card", { dashed: true, fontSize: 16 }),
    // Phone
    box("phone", w + 60, 0, 240, 480, "", { fill: COLORS.white }),
    box("phone-bar", w + 75, 20, 210, 36, "☰   App name", { fill: COLORS.grey, fontSize: 16, align: "left" }),
    box("phone-image", w + 75, 72, 210, 140, "", { fill: COLORS.grey }),
    text("phone-title", w + 75, 228, "Title", 22),
    box("phone-row1", w + 75, 272, 210, 44, "List item", { fontSize: 16, align: "left" }),
    box("phone-row2", w + 75, 324, 210, 44, "List item", { fontSize: 16, align: "left" }),
    box("phone-button", w + 75, 400, 210, 48, "Continue", { fill: COLORS.blue, fontSize: 16 }),
  ];
  return elements;
}

function architecture(): Skeleton[] {
  return [
    box("cloud", 230, -40, 700, 520, "", { dashed: true }),
    text("cloud-label", 250, -30, "Cloud", 18, COLORS.muted),
    shape("ellipse", "users", 0, 160, 160, 80, "Users", { fill: COLORS.yellow }),
    box("cdn", 270, 160, 160, 80, "CDN", { fill: COLORS.grey }),
    box("web", 500, 40, 170, 80, "Web app", { fill: COLORS.blue }),
    box("api", 500, 280, 170, 80, "API", { fill: COLORS.blue }),
    box("db", 740, 200, 160, 80, "Database", { fill: COLORS.green }),
    box("cache", 740, 340, 160, 70, "Cache", { fill: COLORS.orange }),
    box("queue", 740, 60, 160, 70, "Queue", { fill: COLORS.violet }),
    box("worker", 990, 60, 160, 70, "Worker", { fill: COLORS.blue }),
    arrow("e1", "users", "cdn"),
    arrow("e2", "cdn", "web"),
    arrow("e3", "web", "api"),
    arrow("e4", "api", "db"),
    arrow("e5", "api", "cache"),
    arrow("e6", "api", "queue"),
    arrow("e7", "queue", "worker"),
  ];
}

function orgChart(): Skeleton[] {
  const report = { width: 160, height: 70, gap: 20 };
  const groupWidth = report.width * 2 + report.gap;
  const groupGap = 60;
  const teams = [
    { name: "Sam\nHead of product", fill: COLORS.blue, people: ["Ana\nDesigner", "Leo\nResearcher"] },
    { name: "Priya\nHead of engineering", fill: COLORS.green, people: ["Tom\nEngineer", "Mia\nEngineer"] },
    { name: "Jordan\nHead of sales", fill: COLORS.orange, people: ["Kai\nAccount lead", "Zoe\nPartnerships"] },
  ];
  const totalWidth = teams.length * groupWidth + (teams.length - 1) * groupGap;
  const elements: Skeleton[] = [
    box("lead", (totalWidth - 220) / 2, 0, 220, 80, "Alex\nChief executive", { fill: COLORS.yellow }),
  ];
  teams.forEach((team, t) => {
    const x0 = t * (groupWidth + groupGap);
    elements.push(box(`head${t}`, x0 + (groupWidth - 200) / 2, 170, 200, 80, team.name, { fill: team.fill, fontSize: 16 }));
    elements.push(arrow(`to-head${t}`, "lead", `head${t}`));
    team.people.forEach((person, p) => {
      const id = `person${t}-${p}`;
      elements.push(box(id, x0 + p * (report.width + report.gap), 340, report.width, report.height, person, { fontSize: 16 }));
      elements.push(arrow(`to-${id}`, `head${t}`, id));
    });
  });
  return elements;
}

function venn(): Skeleton[] {
  const size = 320;
  return [
    shape("ellipse", "a", 0, 0, size, size, "", { fill: COLORS.red, opacity: 60 }),
    shape("ellipse", "b", 200, 0, size, size, "", { fill: COLORS.blue, opacity: 60 }),
    shape("ellipse", "c", 100, 170, size, size, "", { fill: COLORS.green, opacity: 60 }),
    text("a-label", 50, 100, "Option A", 22),
    text("b-label", 370, 100, "Option B", 22),
    text("c-label", 210, 390, "Option C", 22),
    text("ab", 238, 78, "A + B", 16, COLORS.muted),
    text("all", 215, 215, "All three", 16),
  ];
}

function fishbone(): Skeleton[] {
  const spineY = 250;
  const categories = [
    { name: "People", causes: ["Not enough training", "Unclear owner"] },
    { name: "Process", causes: ["Too many hand-offs", "No checklist"] },
    { name: "Tools", causes: ["Slow software", "Missing reports"] },
    { name: "Materials", causes: ["Late supplies", "Wrong parts"] },
    { name: "Environment", causes: ["Busy season", "Remote team"] },
    { name: "Measurement", causes: ["No targets", "Data too late"] },
  ];
  const elements: Skeleton[] = [
    line("spine", [[0, 0], [880, 0]], { x: 0, y: spineY }),
    box("problem", 880, spineY - 50, 230, 100, "Problem:\nlate deliveries", { fill: COLORS.red }),
  ];
  categories.forEach((category, i) => {
    const top = i < 3;
    const x = 60 + (i % 3) * 280;
    const boxY = top ? 30 : 420;
    elements.push(box(`cat${i}`, x, boxY, 160, 50, category.name, { fill: top ? COLORS.blue : COLORS.yellow, fontSize: 18 }));
    // The bone runs from the category down (or up) to the spine.
    const boneStartY = top ? boxY + 50 : boxY;
    elements.push(line(`bone${i}`, [[0, 0], [120, spineY - boneStartY]], { x: x + 80, y: boneStartY }));
    category.causes.forEach((cause, c) => {
      const along = (c + 1) / 3;
      const causeY = boneStartY + (spineY - boneStartY) * along;
      elements.push(text(`cause${i}-${c}`, x + 80 + 120 * along + 12, causeY - 10, cause, 14, COLORS.muted));
    });
  });
  return elements;
}

function conceptMap(): Skeleton[] {
  return [
    box("plants", 330, 0, 180, 70, "Plants", { fill: COLORS.green, fontSize: 22 }),
    shape("ellipse", "sunlight", 0, 220, 180, 80, "Sunlight", { fill: COLORS.yellow }),
    shape("ellipse", "water", 240, 220, 170, 80, "Water", { fill: COLORS.blue }),
    box("photosynthesis", 480, 220, 230, 80, "Photosynthesis", { fill: COLORS.violet }),
    box("food", 500, 430, 190, 70, "Food (sugar)", { fill: COLORS.orange }),
    box("animals", 160, 430, 190, 70, "Animals", { fill: COLORS.red }),
    arrow("e1", "plants", "sunlight", "need"),
    arrow("e2", "plants", "water", "need"),
    arrow("e3", "plants", "photosynthesis", "carry out"),
    arrow("e4", "photosynthesis", "food", "makes"),
    arrow("e5", "food", "animals", "feeds"),
  ];
}

function gantt(): Skeleton[] {
  const labelWidth = 170;
  const week = { width: 110, gap: 6 };
  const weeks = 6;
  const tasks = [
    { name: "Research", start: 0, end: 2, fill: COLORS.blue },
    { name: "Design", start: 1, end: 3, fill: COLORS.violet },
    { name: "Build", start: 2, end: 5, fill: COLORS.green },
    { name: "Test", start: 4, end: 6, fill: COLORS.yellow },
    { name: "Launch", start: 5, end: 6, fill: COLORS.red },
  ];
  const columnX = (index: number) => labelWidth + index * (week.width + week.gap);
  const elements: Skeleton[] = [text("title", 0, -60, "Project plan", 28)];
  for (let w = 0; w < weeks; w++) {
    elements.push(box(`week${w}`, columnX(w), 0, week.width, 40, `Week ${w + 1}`, { fill: COLORS.grey, fontSize: 16 }));
  }
  tasks.forEach((task, t) => {
    const y = 60 + t * 60;
    elements.push(text(`task${t}`, 0, y + 10, task.name, 18));
    const x = columnX(task.start);
    const width = columnX(task.end) - week.gap - x;
    elements.push(box(`bar${t}`, x, y, width, 40, "", { fill: task.fill }));
  });
  return elements;
}
