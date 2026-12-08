// A small hand-drawn style flowchart for the landing page hero.
// Paths are deliberately a little wobbly so they look sketched, not ruled.
export function HeroSketch() {
  return (
    <svg
      viewBox="0 0 520 360"
      role="img"
      aria-label="A sketched flowchart: Idea leads to Sketch, which leads to Share"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {/* "Idea" box */}
      <path d="M42 58c38-3 84-2 122 1 3 18 2 40-1 58-40 3-82 2-120-1-2-19-3-39-1-58z" fill="var(--sketch-yellow)" />
      <text x="103" y="94" textAnchor="middle" className="sketchLabel">Idea</text>

      {/* arrow to "Sketch" */}
      <path d="M168 88c40-2 78 6 112 30" />
      <path d="M266 104l15 15-20 3" />

      {/* "Sketch" ellipse */}
      <path d="M296 150c4-30 48-48 92-44 44 3 72 26 68 54-4 28-46 46-92 43-46-3-72-25-68-53z" fill="var(--sketch-blue)" />
      <text x="376" y="162" textAnchor="middle" className="sketchLabel">Sketch</text>

      {/* arrow to "Share" */}
      <path d="M352 210c-10 34-40 62-88 74" />
      <path d="M276 274l-14 11 17 6" />

      {/* "Share" diamond */}
      <path d="M150 232l66 36-64 38-66-37z" fill="var(--sketch-green)" />
      <text x="152" y="276" textAnchor="middle" className="sketchLabel">Share</text>

      {/* freehand scribble and sticky note */}
      <path d="M404 266c12-8 22 6 34-2s20 6 32-2" stroke="var(--accent)" />
      <path d="M408 290c40-2 50 0 60 1" stroke="var(--accent)" />
      <path d="M40 166c26 4 40 22 36 44" strokeDasharray="5 7" />
    </svg>
  );
}
