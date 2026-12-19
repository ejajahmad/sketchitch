// Mermaid text: spotting it (e.g. in pasted text), examples to start from,
// and error messages people can act on. The conversion itself runs in the
// browser (see components/mermaid/mermaidToElements.ts).

export interface MermaidExample {
  id: string;
  name: string;
  code: string;
}

export const MERMAID_EXAMPLES: readonly MermaidExample[] = [
  {
    id: "flowchart",
    name: "Flowchart",
    code: `flowchart TD
  A[Sign up] --> B{Confirmed?}
  B -->|Yes| C[Pick a plan]
  B -->|No| D[Resend email]
  D --> B
  C --> E([Start drawing])`,
  },
  {
    id: "sequence",
    name: "Sequence",
    code: `sequenceDiagram
  participant User
  participant App
  participant API
  User->>App: Clicks "Pay"
  App->>API: Create payment
  API-->>App: Payment link
  App-->>User: Opens checkout`,
  },
  {
    id: "class",
    name: "Class",
    code: `classDiagram
  class Drawing {
    +String name
    +save()
  }
  class Folder {
    +String name
  }
  Folder "1" --> "*" Drawing : holds`,
  },
];

/** The editor page also shows types that are added as a picture rather than shapes. */
export const EDITOR_EXAMPLES: readonly MermaidExample[] = [
  ...MERMAID_EXAMPLES,
  {
    id: "er",
    name: "ER",
    code: `erDiagram
  CUSTOMER ||--o{ ORDER : places
  ORDER ||--|{ LINE_ITEM : contains
  PRODUCT ||--o{ LINE_ITEM : "is in"
  CUSTOMER {
    int id PK
    string name
    string email
  }
  ORDER {
    int id PK
    int customer_id FK
    date placed_on
  }`,
  },
  {
    id: "gantt",
    name: "Gantt",
    code: `gantt
  title Website launch
  dateFormat YYYY-MM-DD
  section Plan
  Research      :a1, 2026-01-05, 7d
  Design        :a2, after a1, 10d
  section Build
  Build pages   :a3, after a2, 14d
  Test          :a4, after a3, 5d
  Launch        :milestone, after a4, 0d`,
  },
];

// Every diagram type Mermaid knows. Flowcharts, sequence and class diagrams
// become editable shapes; the rest are added as a picture.
const DIAGRAM_KEYWORDS = [
  "flowchart",
  "graph",
  "sequenceDiagram",
  "classDiagram",
  "stateDiagram",
  "stateDiagram-v2",
  "erDiagram",
  "gantt",
  "pie",
  "journey",
  "mindmap",
  "gitGraph",
  "timeline",
  "quadrantChart",
  "requirementDiagram",
  "C4Context",
  "sankey-beta",
  "xychart-beta",
  "block-beta",
];

const EDITABLE_KEYWORDS = new Set(["flowchart", "graph", "sequenceDiagram", "classDiagram"]);

const FENCE = /^\s*```(?:mermaid)?\s*\n([\s\S]*?)\n\s*```\s*$/;

/**
 * Returns the Mermaid code in `text`, or null if it isn't Mermaid. Accepts a
 * Markdown code fence (```mermaid … ```) around it, as copied from a README.
 */
export function extractMermaid(text: string): string | null {
  const fenced = text.match(FENCE);
  const code = (fenced ? fenced[1] : text).trim();
  const keyword = diagramKeyword(code);
  return keyword ? code : null;
}

/** The diagram type the code starts with (e.g. "flowchart"), skipping comments and front matter. */
export function diagramKeyword(code: string): string | null {
  const firstLine = meaningfulLines(code)[0];
  if (!firstLine) return null;
  const word = firstLine.split(/[\s:;{]/)[0];
  return DIAGRAM_KEYWORDS.includes(word) ? word : null;
}

/** Whether the diagram becomes shapes you can edit (rather than a picture). */
export function isEditableDiagram(code: string): boolean {
  const keyword = diagramKeyword(code);
  return keyword !== null && EDITABLE_KEYWORDS.has(keyword);
}

function meaningfulLines(code: string): string[] {
  const lines = code.split("\n").map((line) => line.trim());
  // Front matter (--- … ---) holds settings, not the diagram.
  if (lines[0] === "---") {
    const end = lines.indexOf("---", 1);
    if (end > 0) lines.splice(0, end + 1);
  }
  return lines.filter((line) => line !== "" && !line.startsWith("%%"));
}

/** Turns a parser error into one short sentence, keeping the line number when there is one. */
export function friendlyMermaidError(error: unknown): string {
  const message = error instanceof Error ? error.message : String(error ?? "");
  if (/no diagram type detected/i.test(message)) {
    return "Start with a diagram type, like flowchart TD, sequenceDiagram or classDiagram.";
  }
  const line = message.match(/line (\d+)/i);
  if (line) return `There's a mistake on line ${line[1]}. Check the brackets and arrows there.`;
  return "This isn't valid Mermaid yet. Check the brackets and arrows.";
}
