"use client";

import { useEffect, useRef } from "react";
import { liveTrail, trailOpacity, type TrailPoint } from "@/lib/presentation";
import styles from "./Presenter.module.css";

export type PresenterTool = "none" | "laser" | "pen";

type Point = { x: number; y: number };
type Stroke = Point[];

type Props = {
  tool: PresenterTool;
  /** Pen drawings are kept per slide and come back when you return to it. */
  slideIndex: number;
  /** Increase to wipe the current slide's drawings. */
  clearCount: number;
};

const LASER_COLOR = "255, 46, 46";
const PEN_COLOR = "#e8590c";

/** A transparent layer over the slide for the laser pointer and pen. */
export function DrawingOverlay({ tool, slideIndex, clearCount }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const strokes = useRef(new Map<number, Stroke[]>());
  const current = useRef<Stroke | null>(null);
  const trail = useRef<TrailPoint[]>([]);

  useEffect(() => {
    strokes.current.set(slideIndex, []);
    // Only clear when asked, not when the slide changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clearCount]);

  // One drawing loop: pen strokes plus the fading laser trail.
  useEffect(() => {
    let frame = 0;
    const draw = () => {
      const element = canvas.current;
      const context = element?.getContext("2d");
      if (element && context) {
        resizeToDisplay(element);
        context.clearRect(0, 0, element.width, element.height);
        drawStrokes(context, element, strokes.current.get(slideIndex) ?? []);
        if (current.current) drawStrokes(context, element, [current.current]);
        trail.current = liveTrail(trail.current, performance.now());
        drawTrail(context, element, trail.current);
      }
      frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [slideIndex]);

  const toPoint = (event: React.PointerEvent): Point => {
    const rect = canvas.current!.getBoundingClientRect();
    // Stored as fractions, so drawings survive window resizes.
    return { x: (event.clientX - rect.left) / rect.width, y: (event.clientY - rect.top) / rect.height };
  };

  return (
    <canvas
      ref={canvas}
      className={styles.overlay}
      data-tool={tool}
      onPointerDown={(event) => {
        if (tool !== "pen") return;
        event.currentTarget.setPointerCapture(event.pointerId);
        current.current = [toPoint(event)];
      }}
      onPointerMove={(event) => {
        if (tool === "laser") trail.current.push({ ...toPoint(event), time: performance.now() });
        if (tool === "pen" && current.current) current.current.push(toPoint(event));
      }}
      onPointerUp={() => {
        if (!current.current) return;
        strokes.current.set(slideIndex, [...(strokes.current.get(slideIndex) ?? []), current.current]);
        current.current = null;
      }}
    />
  );
}

function resizeToDisplay(canvas: HTMLCanvasElement) {
  const ratio = window.devicePixelRatio || 1;
  const width = Math.round(canvas.clientWidth * ratio);
  const height = Math.round(canvas.clientHeight * ratio);
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }
}

function drawStrokes(context: CanvasRenderingContext2D, canvas: HTMLCanvasElement, list: readonly Stroke[]) {
  context.strokeStyle = PEN_COLOR;
  context.lineWidth = 4 * (window.devicePixelRatio || 1);
  context.lineCap = "round";
  context.lineJoin = "round";
  for (const stroke of list) {
    context.beginPath();
    stroke.forEach((p, i) => {
      const x = p.x * canvas.width;
      const y = p.y * canvas.height;
      if (i === 0) context.moveTo(x, y);
      else context.lineTo(x, y);
    });
    if (stroke.length === 1) context.lineTo(stroke[0].x * canvas.width + 0.1, stroke[0].y * canvas.height);
    context.stroke();
  }
}

function drawTrail(context: CanvasRenderingContext2D, canvas: HTMLCanvasElement, points: readonly TrailPoint[]) {
  const now = performance.now();
  const ratio = window.devicePixelRatio || 1;
  context.lineCap = "round";
  for (let i = 1; i < points.length; i++) {
    const opacity = trailOpacity(points[i], now);
    context.strokeStyle = `rgba(${LASER_COLOR}, ${opacity})`;
    context.lineWidth = (2 + 5 * opacity) * ratio;
    context.shadowColor = `rgba(${LASER_COLOR}, ${opacity})`;
    context.shadowBlur = 12 * ratio;
    context.beginPath();
    context.moveTo(points[i - 1].x * canvas.width, points[i - 1].y * canvas.height);
    context.lineTo(points[i].x * canvas.width, points[i].y * canvas.height);
    context.stroke();
  }
  context.shadowBlur = 0;
}
