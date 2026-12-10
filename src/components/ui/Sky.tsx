// The sky look shared by every page: flat clouds with wavy edges and a thin
// blue rim, cloud bands, paper planes and a backdrop of drifting clouds.
// Everything here is decorative (aria-hidden).

import styles from "./Sky.module.css";

type Pill = [x: number, y: number, width: number, height: number];
type Puff = [cx: number, cy: number, r: number];

interface CloudShape {
  viewBox: string;
  pills: Pill[];
  puffs: Puff[];
}

// Overlapping rows of pills, each shifted a little, give the wavy, layered
// edge of a flat illustrated cloud. Puffs round off a few corners.
const CLOUD_SHAPES = {
  wide: {
    viewBox: "0 0 400 180",
    pills: [
      [70, 16, 150, 36],
      [30, 44, 230, 40],
      [110, 76, 270, 38],
      [20, 106, 240, 36],
      [140, 134, 190, 32],
    ],
    puffs: [
      [112, 28, 24],
      [190, 22, 18],
      [304, 90, 22],
      [72, 114, 20],
    ],
  },
  small: {
    viewBox: "0 0 200 90",
    pills: [
      [40, 10, 90, 28],
      [12, 32, 150, 30],
      [58, 56, 128, 26],
    ],
    puffs: [
      [72, 20, 16],
      [118, 16, 12],
    ],
  },
} satisfies Record<string, CloudShape>;

export type CloudVariant = keyof typeof CLOUD_SHAPES;

function CloudParts({ shape }: { shape: CloudShape }) {
  return (
    <>
      {shape.pills.map(([x, y, width, height], index) => (
        <rect key={`p${index}`} x={x} y={y} width={width} height={height} rx={height / 2} />
      ))}
      {shape.puffs.map(([cx, cy, r], index) => (
        <circle key={`c${index}`} cx={cx} cy={cy} r={r} />
      ))}
    </>
  );
}

export function Cloud({
  className,
  style,
  variant = "wide",
}: {
  className?: string;
  style?: React.CSSProperties;
  variant?: CloudVariant;
}) {
  const shape = CLOUD_SHAPES[variant];
  return (
    <svg className={className} style={style} viewBox={shape.viewBox} overflow="visible" aria-hidden="true">
      {/* A copy shifted down-right shows as a thin blue rim under the white cloud. */}
      <g fill="var(--cloud-edge)" transform="translate(3 4)">
        <CloudParts shape={shape} />
      </g>
      <g fill="var(--cloud)">
        <CloudParts shape={shape} />
      </g>
    </svg>
  );
}

const BAND_TOP = [46, 70, 30, 84, 40, 66, 26, 90, 48, 72, 34, 60, 50];
const BAND_BOTTOM = [70, 40, 90, 30, 64, 80, 44, 76, 36, 60];

/** A long white cloud band with bumps on both edges, for things to rise out of. */
export function CloudBand({ className }: { className?: string }) {
  const path = cloudBandPath(1200, 200, BAND_TOP, BAND_BOTTOM);
  return (
    <svg className={className} viewBox="0 0 1200 200" preserveAspectRatio="none" aria-hidden="true">
      <path
        d={path}
        fill="var(--cloud)"
        stroke="var(--cloud-edge)"
        strokeWidth="3"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

/** Builds a row of round bumps (one per radius) across the given width. */
export function cloudBankPath(width: number, height: number, radii: readonly number[]): string {
  const base = height * 0.7;
  return `M0 ${height} L0 ${base}${bumpRow(0, width, base, radii, 0.8)} L${width} ${height} Z`;
}

/**
 * A closed band: bumps along the top (left to right), then bumps along the
 * bottom (right to left), so both edges look like cloud.
 */
export function cloudBandPath(
  width: number,
  height: number,
  topRadii: readonly number[],
  bottomRadii: readonly number[],
): string {
  const top = height * 0.4;
  const bottom = height * 0.75;
  // Flatter bumps than the bank, so the tallest stays inside the band.
  return (
    `M0 ${top}${bumpRow(0, width, top, topRadii, 0.45)}` +
    ` L${width} ${bottom}${bumpRow(width, 0, bottom, bottomRadii, 0.3)} Z`
  );
}

/**
 * Arcs from `from` to `to` along y = `base`; each bump is `flatness` times
 * its radius tall. Arcs drawn clockwise bulge up
 * when going right and down when going left, so one sweep flag covers both.
 */
function bumpRow(from: number, to: number, base: number, radii: readonly number[], flatness: number): string {
  const total = radii.reduce((sum, r) => sum + 2 * r, 0);
  const span = to - from;
  let x = from;
  let path = "";
  for (const r of radii) {
    const step = (2 * r * span) / total;
    path += ` A${round(Math.abs(step) / 2)} ${round(r * flatness)} 0 0 1 ${round(x + step)} ${base}`;
    x += step;
  }
  return path;
}

function round(value: number): number {
  return Math.round(value * 10) / 10;
}

export function PaperPlane({ className, style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg
      className={className}
      style={style}
      viewBox="0 0 64 40"
      aria-hidden="true"
      fill="var(--cloud)"
      stroke="var(--cloud-edge)"
      strokeWidth="1.6"
      strokeLinejoin="round"
    >
      <path d="M2 18 L62 2 L36 38 L28 24 Z" />
      <path d="M62 2 L28 24" fill="none" />
    </svg>
  );
}

/** Clouds drifting at the edges of the screen, behind a page's content. */
export function SkyBackdrop() {
  return (
    <div className={styles.backdrop} aria-hidden="true">
      <Cloud className={`${styles.cloud} ${styles.bottomLeft}`} />
      <Cloud className={`${styles.cloud} ${styles.bottomRight}`} />
      <Cloud variant="small" className={`${styles.cloud} ${styles.topRight}`} />
      <PaperPlane className={styles.plane} />
    </div>
  );
}
