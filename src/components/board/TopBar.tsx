"use client";

import { useState } from "react";
import { AccountButton } from "@/components/account/AccountButton";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import styles from "./Board.module.css";

type Props = {
  name: string;
  onRename: (name: string) => void;
  onTidy: () => void;
  onSlides: () => void;
  onShare: () => void;
  onPresent: () => void;
};

export function TopBar({ name, onRename, onTidy, onSlides, onShare, onPresent }: Props) {
  const [draft, setDraft] = useState(name);

  const commit = () => {
    if (draft.trim() && draft !== name) onRename(draft);
    else setDraft(name);
  };

  return (
    <div className={styles.topBar}>
      <input
        className={styles.nameInput}
        aria-label="Drawing name"
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        onBlur={commit}
        onKeyDown={(event) => {
          if (event.key === "Enter") event.currentTarget.blur();
          if (event.key === "Escape") {
            setDraft(name);
            event.currentTarget.blur();
          }
        }}
      />
      <ThemeToggle />
      <AccountButton className={styles.toolButton} signInLabel="Sign in" />
      <ToolButton icon={TIDY_ICON} label="Tidy up" title="Tidy up: neatly re-arrange the diagram (or the selection)" onClick={onTidy} />
      <ToolButton icon={SLIDES_ICON} label="Slides" title="Slide order and speaker notes" onClick={onSlides} />
      <ToolButton icon={SHARE_ICON} label="Share" title="Draw together live, or share a link, embed code or a .html file" onClick={onShare} />
      <button className={styles.presentButton} onClick={onPresent} title="Present frames as slides" aria-label="Present">
        <svg {...iconProps} fill="currentColor" stroke="none">
          <path d="M7 4.5v15l13-7.5z" />
        </svg>
        <span className={styles.presentLabel}>Present</span>
      </button>
    </div>
  );
}

/** Icon plus label; the label hides on narrow windows so the bar never overflows. */
function ToolButton(props: { icon: React.ReactNode; label: string; title: string; onClick: () => void }) {
  return (
    <button className={styles.toolButton} onClick={props.onClick} title={props.title} aria-label={props.label}>
      {props.icon}
      <span className={styles.toolLabel}>{props.label}</span>
    </button>
  );
}

const iconProps = {
  width: 16,
  height: 16,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
} as const;

const TIDY_ICON = (
  <svg {...iconProps}>
    <rect x="3" y="3" width="7" height="7" rx="1.5" />
    <rect x="14" y="3" width="7" height="7" rx="1.5" />
    <rect x="8.5" y="14" width="7" height="7" rx="1.5" />
  </svg>
);

const SLIDES_ICON = (
  <svg {...iconProps}>
    <rect x="3" y="4" width="18" height="12" rx="2" />
    <path d="M8 20h8M12 16v4" />
  </svg>
);

const SHARE_ICON = (
  <svg {...iconProps}>
    <path d="M10 14a4 4 0 0 0 5.66 0l3-3a4 4 0 0 0-5.66-5.66l-1 1" />
    <path d="M14 10a4 4 0 0 0-5.66 0l-3 3a4 4 0 0 0 5.66 5.66l1-1" />
  </svg>
);
