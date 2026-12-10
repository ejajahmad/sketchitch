// The app icon: a white cloud on a periwinkle sky. Drawn with plain shapes
// because it's rendered to PNG by next/og, which supports only simple CSS.
export const ICON_SKY = "#9db2ff";

export function AppIcon({ size }: { size: number }) {
  const unit = size / 100;
  const puff = (left: number, top: number, diameter: number) => (
    <div
      style={{
        position: "absolute",
        left: left * unit,
        top: top * unit,
        width: diameter * unit,
        height: diameter * unit,
        borderRadius: "50%",
        background: "#ffffff",
      }}
    />
  );
  return (
    <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", background: ICON_SKY }}>
      {puff(18, 42, 30)}
      {puff(34, 28, 38)}
      {puff(56, 38, 28)}
      <div
        style={{
          position: "absolute",
          left: 24 * unit,
          top: 52 * unit,
          width: 54 * unit,
          height: 18 * unit,
          borderRadius: 9 * unit,
          background: "#ffffff",
        }}
      />
    </div>
  );
}
