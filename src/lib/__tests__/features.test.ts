import { describe, expect, it } from "vitest";
import { cloudBandPath, cloudBankPath } from "../../components/ui/Sky";
import { formatElapsed, isPresenterMessage, liveTrail, loadTransition, saveTransition, trailOpacity } from "../presentation";
import { buildShareUrl, decodeDrawing, embedCode, encodeDrawing, readShareHash, type SharedDrawing } from "../shareLink";
import { frameAt, gifFrames, movieDuration } from "../slideTimeline";
import { getSlideNotes, getSlides, moveSlide } from "../slides";
import { TEMPLATES, getTemplate, labelWidth } from "../templates";
import { splitArrowLinks, withUniqueIds } from "../templates/uniqueIds";
import { buildViewerHtml } from "../viewerHtml";
import { element } from "./fixtures";
import type { ExcalidrawFrameElement } from "@excalidraw/excalidraw/element/types";

describe("templates", () => {
  it.each(TEMPLATES.map((t) => [t.id, t] as const))("%s builds shapes with unique ids and valid arrows", (_, template) => {
    const skeletons = template.build() as { id?: string; type: string; start?: { id: string }; end?: { id: string } }[];
    expect(skeletons.length).toBeGreaterThan(3);
    const ids = skeletons.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const arrow of skeletons.filter((s) => s.type === "arrow")) {
      expect(ids).toContain(arrow.start?.id);
      expect(ids).toContain(arrow.end?.id);
    }
  });

  it("finds templates by id", () => {
    expect(getTemplate("swot")?.name).toBe("SWOT");
    expect(getTemplate("nope")).toBeUndefined();
  });

  it("widens boxes for long labels", () => {
    expect(labelWidth("Hi", 18)).toBe(180);
    expect(labelWidth("A much longer idea here", 18)).toBeGreaterThan(180);
  });

  it("prefixes ids and every reference to them", () => {
    const [mindMap] = TEMPLATES.filter((t) => t.id === "mind-map");
    const renamed = withUniqueIds(mindMap.build(), "x") as { id: string; customData?: { mindMap?: { parentId: string | null } } }[];
    const ids = new Set(renamed.map((s) => s.id));
    expect([...ids].every((id) => id.startsWith("x-"))).toBe(true);
    for (const s of renamed) {
      const parent = s.customData?.mindMap?.parentId;
      if (parent) expect(ids.has(parent)).toBe(true);
    }
  });

  it("splits arrow ends out into links", () => {
    const { skeletons, links } = splitArrowLinks(getTemplate("flowchart")!.build());
    expect(links).toContainEqual({ arrowId: "a1", from: "start", to: "step" });
    expect(skeletons.some((s) => "start" in s)).toBe(false);
  });
});

describe("slides", () => {
  const frame = (id: string, customData?: object) => element({ id, type: "frame", customData }) as ExcalidrawFrameElement;

  it("follows the saved order, then puts new frames last in creation order", () => {
    const slides = getSlides([frame("new1"), frame("b", { slideOrder: 1 }), frame("a", { slideOrder: 0 }), frame("new2")]);
    expect(slides.map((s) => s.id)).toEqual(["a", "b", "new1", "new2"]);
  });

  it("moves a slide", () => {
    expect(moveSlide(["a", "b", "c"], 0, 2)).toEqual(["b", "c", "a"]);
    expect(moveSlide(["a", "b", "c"], 2, -5)).toEqual(["c", "a", "b"]);
    expect(moveSlide(["a", "b"], 5, 0)).toEqual(["a", "b"]);
  });

  it("reads notes", () => {
    expect(getSlideNotes(frame("a", { notes: "Hello" }))).toBe("Hello");
    expect(getSlideNotes(frame("b"))).toBe("");
  });
});

describe("presenting", () => {
  it("formats the timer", () => {
    expect(formatElapsed(0)).toBe("0:00");
    expect(formatElapsed(65_400)).toBe("1:05");
    expect(formatElapsed(3_729_000)).toBe("1:02:09");
    expect(formatElapsed(-5)).toBe("0:00");
  });

  it("remembers the transition and ignores junk", () => {
    const store = new Map<string, string>();
    const storage = { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v) };
    expect(loadTransition(storage)).toBe("fade");
    saveTransition("zoom", storage);
    expect(loadTransition(storage)).toBe("zoom");
    store.set("sketchitch-slide-transition", "spin");
    expect(loadTransition(storage)).toBe("fade");
  });

  it("fades the laser trail", () => {
    const points = [{ x: 0, y: 0, time: 0 }, { x: 1, y: 1, time: 500 }];
    expect(liveTrail(points, 700)).toEqual([points[1]]);
    expect(trailOpacity(points[1], 500)).toBe(1);
    expect(trailOpacity(points[1], 2000)).toBe(0);
  });

  it("recognises presenter messages", () => {
    expect(isPresenterMessage({ type: "hello" })).toBe(true);
    expect(isPresenterMessage("hello")).toBe(false);
    expect(isPresenterMessage(null)).toBe(false);
  });
});

describe("slide movies", () => {
  const timing = { holdMs: 1000, transitionMs: 500 };

  it("adds transition time between slides only", () => {
    expect(movieDuration(3, "fade", timing)).toBe(4000);
    expect(movieDuration(3, "none", timing)).toBe(3000);
    expect(movieDuration(0, "fade", timing)).toBe(0);
  });

  it("knows which slide shows when", () => {
    expect(frameAt(500, 3, "fade", timing)).toEqual({ index: 0, next: null, progress: 0 });
    expect(frameAt(1250, 3, "fade", timing)).toEqual({ index: 0, next: 1, progress: 0.5 });
    expect(frameAt(99_999, 3, "fade", timing)).toEqual({ index: 2, next: null, progress: 0 });
  });

  it("makes in-between GIF frames only when there's a transition", () => {
    expect(gifFrames(2, "none", timing)).toHaveLength(2);
    const frames = gifFrames(2, "slide", timing, 4);
    expect(frames).toHaveLength(6);
    expect(frames[1]).toMatchObject({ index: 0, next: 1, progress: 0.2 });
  });
});

describe("share links", () => {
  const drawing: SharedDrawing = {
    name: "Plan ✏️",
    elements: [element({ type: "rectangle", x: 1 }), element({ type: "ellipse", isDeleted: true })],
    background: "#fff",
    files: {},
  };

  it("round-trips a drawing, leaving out deleted shapes", () => {
    const decoded = decodeDrawing(encodeDrawing(drawing))!;
    expect(decoded.name).toBe("Plan ✏️");
    expect(decoded.elements).toHaveLength(1);
    expect(decoded.background).toBe("#fff");
  });

  it("puts the drawing after # so it never reaches a server", () => {
    const url = buildShareUrl("https://sketchitch.space", drawing);
    expect(url.startsWith("https://sketchitch.space/view#d=1.")).toBe(true);
    expect(readShareHash(new URL(url).hash)?.name).toBe("Plan ✏️");
    expect(buildShareUrl("https://x.test", drawing, { embed: true })).toContain("/view?embed=1#d=");
  });

  it("rejects broken or foreign links", () => {
    expect(readShareHash("#something")).toBeNull();
    expect(decodeDrawing("1.not-real-data")).toBeNull();
    expect(decodeDrawing("2.abc")).toBeNull();
  });

  it("escapes the title in embed code", () => {
    expect(embedCode("https://x.test/view", 'A "quote" <b>')).toContain('title="A &#34;quote&#34; &#60;b&#62;"');
  });

  it("credits the site with a link outside the iframe", () => {
    const code = embedCode("https://x.test/view", "Plan");
    const [iframe, credit] = code.split("</iframe>");
    expect(iframe).not.toContain("Made with");
    expect(credit).toContain('<a href="https://sketchitch.space">Made with sketchitch.space</a>');
  });
});

describe("single-file viewer", () => {
  it("embeds the drawing and escapes the title", () => {
    const html = buildViewerHtml({ title: "<script>alert(1)</script>", svg: "<svg></svg>", background: "#fafafa" });
    expect(html).toContain("<svg></svg>");
    expect(html).toContain('href="https://sketchitch.space"');
    expect(html).not.toContain("<title><script>");
    expect(html).toContain("background: #fafafa");
  });

  it("refuses odd background values", () => {
    const html = buildViewerHtml({ title: "x", svg: "", background: "red; } body { display:none" });
    expect(html).toContain("background: #ffffff");
  });
});

describe("cloud bank", () => {
  it("spans the full width and closes the shape", () => {
    const path = cloudBankPath(100, 50, [10, 15, 25]);
    expect(path.startsWith("M0 50")).toBe(true);
    expect(path).toContain("A");
    expect(path.endsWith("L100 50 Z")).toBe(true);
  });
});

describe("cloud band", () => {
  it("draws bumps along both edges and closes the shape", () => {
    const path = cloudBandPath(100, 50, [10, 15, 25], [20, 30]);
    expect(path.startsWith("M0 20")).toBe(true);
    // Three top bumps plus two bottom bumps.
    expect(path.match(/A/g)).toHaveLength(5);
    expect(path).toContain("L100 37.5");
    expect(path.endsWith("0 37.5 Z")).toBe(true);
  });

  it("keeps the tallest bump inside the band", () => {
    const path = cloudBandPath(1200, 200, [90], [90]);
    const radiiY = [...path.matchAll(/A[\d.]+ ([\d.]+)/g)].map((match) => Number(match[1]));
    expect(Math.max(...radiiY)).toBeLessThanOrEqual(200 * 0.25);
  });
});
