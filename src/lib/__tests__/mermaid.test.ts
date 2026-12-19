import { describe, expect, it } from "vitest";
import {
  EDITOR_EXAMPLES,
  MERMAID_EXAMPLES,
  diagramKeyword,
  extractMermaid,
  friendlyMermaidError,
  isEditableDiagram,
} from "../mermaid";

describe("extractMermaid", () => {
  it("accepts plain Mermaid code", () => {
    expect(extractMermaid("flowchart LR\n  A --> B")).toBe("flowchart LR\n  A --> B");
  });

  it("unwraps a Markdown code fence, as copied from a README", () => {
    expect(extractMermaid("```mermaid\ngraph TD\n  A --> B\n```")).toBe("graph TD\n  A --> B");
    expect(extractMermaid("```\nsequenceDiagram\n  A->>B: Hi\n```")).toBe("sequenceDiagram\n  A->>B: Hi");
  });

  it("trims surrounding blank lines", () => {
    expect(extractMermaid("\n\n  pie\n  \"A\" : 1\n\n")).toBe('pie\n  "A" : 1');
  });

  it("ignores ordinary text, so normal pastes still work", () => {
    expect(extractMermaid("Hello world")).toBeNull();
    expect(extractMermaid("Our graph shows growth")).toBeNull();
    expect(extractMermaid("")).toBeNull();
    expect(extractMermaid("https://example.com")).toBeNull();
  });

  it("ignores a code fence holding something else", () => {
    expect(extractMermaid("```js\nconsole.log(1)\n```")).toBeNull();
  });
});

describe("diagramKeyword", () => {
  it("reads the type from the first line", () => {
    expect(diagramKeyword("classDiagram\n  class A")).toBe("classDiagram");
    expect(diagramKeyword("stateDiagram-v2\n  [*] --> A")).toBe("stateDiagram-v2");
  });

  it("skips comments and front matter", () => {
    expect(diagramKeyword("%% my chart\nflowchart TD\n  A --> B")).toBe("flowchart");
    expect(diagramKeyword("---\ntitle: Signup\n---\nflowchart TD\n  A --> B")).toBe("flowchart");
  });

  it("handles a type followed directly by punctuation", () => {
    expect(diagramKeyword("graph;A-->B")).toBe("graph");
  });

  it("returns null for unknown or empty code", () => {
    expect(diagramKeyword("diagram TD")).toBeNull();
    expect(diagramKeyword("   \n%% only a comment")).toBeNull();
  });
});

describe("isEditableDiagram", () => {
  it("is true for the types that become shapes", () => {
    for (const code of ["flowchart TD", "graph LR", "sequenceDiagram", "classDiagram"]) {
      expect(isEditableDiagram(code)).toBe(true);
    }
  });

  it("is false for types added as a picture, and for non-Mermaid", () => {
    expect(isEditableDiagram("erDiagram\n  A ||--o{ B : has")).toBe(false);
    expect(isEditableDiagram("hello")).toBe(false);
  });
});

describe("friendlyMermaidError", () => {
  it("asks for a diagram type when none is found", () => {
    expect(friendlyMermaidError(new Error("No diagram type detected matching given configuration"))).toMatch(
      /Start with a diagram type/,
    );
  });

  it("points to the line with the mistake", () => {
    expect(friendlyMermaidError(new Error("Parse error on line 3:\n...A -->\nExpecting 'NODE_STRING'"))).toBe(
      "There's a mistake on line 3. Check the brackets and arrows there.",
    );
  });

  it("falls back to a general hint for anything else, including non-errors", () => {
    expect(friendlyMermaidError(new Error("Lexical error"))).toMatch(/isn't valid Mermaid/);
    expect(friendlyMermaidError(undefined)).toMatch(/isn't valid Mermaid/);
  });
});

describe("examples", () => {
  it("gives the editor every example, each recognised as Mermaid", () => {
    const ids = EDITOR_EXAMPLES.map((example) => example.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids).toEqual(expect.arrayContaining(["flowchart", "sequence", "class", "er", "gantt"]));
    for (const example of EDITOR_EXAMPLES) expect(extractMermaid(example.code)).toBe(example.code);
  });

  it("are all editable Mermaid with unique ids", () => {
    const ids = MERMAID_EXAMPLES.map((example) => example.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const example of MERMAID_EXAMPLES) {
      expect(extractMermaid(example.code)).toBe(example.code);
      expect(isEditableDiagram(example.code)).toBe(true);
    }
  });
});
