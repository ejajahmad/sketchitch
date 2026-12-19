// A single .html file that shows a drawing with pan and zoom, and works
// offline in any browser without installing anything.

import { APP_NAME, SITE_URL } from "./config";

type ViewerInput = { title: string; svg: string; background: string };

export function buildViewerHtml({ title, svg, background }: ViewerInput): string {
  const safeTitle = escapeHtml(title);
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="generator" content="sketchitch.space">
<title>${safeTitle}</title>
<style>
  html, body { margin: 0; height: 100%; overflow: hidden; background: ${safeColor(background)}; font-family: system-ui, sans-serif; }
  #stage { position: fixed; inset: 0; cursor: grab; touch-action: none; }
  #stage.dragging { cursor: grabbing; }
  #drawing { position: absolute; left: 0; top: 0; transform-origin: 0 0; }
  #drawing svg { display: block; }
  #bar { position: fixed; left: 12px; bottom: 12px; display: flex; gap: 6px; align-items: center; padding: 6px; border-radius: 10px; background: rgba(255,255,255,.92); box-shadow: 0 2px 10px rgba(0,0,0,.15); font-size: 13px; color: #333; }
  #bar button { border: 1px solid #ddd; background: #fff; border-radius: 6px; padding: 4px 10px; font: inherit; cursor: pointer; }
  #bar span { padding: 0 6px; min-width: 42px; text-align: center; }
  #bar a { padding: 0 6px; color: #4a5bd4; text-decoration: none; white-space: nowrap; }
  #bar a:hover { text-decoration: underline; }
</style>
</head>
<body>
<div id="stage"><div id="drawing">${svg}</div></div>
<div id="bar">
  <button id="out" aria-label="Zoom out">−</button><span id="level">100%</span><button id="in" aria-label="Zoom in">+</button>
  <button id="fit">Fit</button>
  <span>${safeTitle}</span>
  <a href="${SITE_URL}" target="_blank" rel="noopener">Made with ${APP_NAME}</a>
</div>
<script>
${VIEWER_SCRIPT}
</script>
</body>
</html>
`;
}

// Pan with drag, zoom with the wheel (towards the pointer), pinch, or the buttons.
const VIEWER_SCRIPT = `(() => {
  const stage = document.getElementById("stage");
  const drawing = document.getElementById("drawing");
  const svg = drawing.querySelector("svg");
  const level = document.getElementById("level");
  let scale = 1, x = 0, y = 0;
  const apply = () => {
    drawing.style.transform = "translate(" + x + "px," + y + "px) scale(" + scale + ")";
    level.textContent = Math.round(scale * 100) + "%";
  };
  const zoomAt = (factor, cx, cy) => {
    const next = Math.min(20, Math.max(0.05, scale * factor));
    x = cx - (cx - x) * (next / scale);
    y = cy - (cy - y) * (next / scale);
    scale = next;
    apply();
  };
  const fit = () => {
    const w = svg.width.baseVal.value || svg.getBoundingClientRect().width;
    const h = svg.height.baseVal.value || svg.getBoundingClientRect().height;
    scale = Math.min(innerWidth / w, (innerHeight - 60) / h, 2) * 0.95;
    x = (innerWidth - w * scale) / 2;
    y = (innerHeight - 60 - h * scale) / 2;
    apply();
  };
  stage.addEventListener("wheel", (e) => {
    e.preventDefault();
    zoomAt(Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0015)), e.clientX, e.clientY);
  }, { passive: false });
  const pointers = new Map();
  let pinch = 0;
  stage.addEventListener("pointerdown", (e) => {
    stage.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    stage.classList.add("dragging");
  });
  stage.addEventListener("pointermove", (e) => {
    const last = pointers.get(e.pointerId);
    if (!last) return;
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.size === 2) {
      const [a, b] = [...pointers.values()];
      const distance = Math.hypot(a.x - b.x, a.y - b.y);
      if (pinch) zoomAt(distance / pinch, (a.x + b.x) / 2, (a.y + b.y) / 2);
      pinch = distance;
      return;
    }
    x += e.clientX - last.x;
    y += e.clientY - last.y;
    apply();
  });
  const end = (e) => {
    pointers.delete(e.pointerId);
    pinch = 0;
    if (!pointers.size) stage.classList.remove("dragging");
  };
  stage.addEventListener("pointerup", end);
  stage.addEventListener("pointercancel", end);
  document.getElementById("in").onclick = () => zoomAt(1.25, innerWidth / 2, innerHeight / 2);
  document.getElementById("out").onclick = () => zoomAt(0.8, innerWidth / 2, innerHeight / 2);
  document.getElementById("fit").onclick = fit;
  addEventListener("keydown", (e) => {
    if (e.key === "+" || e.key === "=") zoomAt(1.25, innerWidth / 2, innerHeight / 2);
    if (e.key === "-") zoomAt(0.8, innerWidth / 2, innerHeight / 2);
    if (e.key === "0") fit();
  });
  fit();
})();`;

function escapeHtml(text: string): string {
  return text.replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`);
}

/** Only allow plain colour values into the stylesheet. */
function safeColor(color: string): string {
  return /^(#[0-9a-f]{3,8}|[a-z]+|rgba?\([\d\s.,%]+\))$/i.test(color.trim()) ? color.trim() : "#ffffff";
}
