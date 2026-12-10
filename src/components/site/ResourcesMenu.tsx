"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { RESOURCE_LINKS } from "./resources";
import styles from "./SiteNav.module.css";

/** "Resources" button in the site nav that opens a small menu of help pages. */
export function ResourcesMenu() {
  const [open, setOpen] = useState(false);
  const menuId = useId();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  useCloseOnOutsideOrEscape(open, wrapperRef, setOpen);

  return (
    <div ref={wrapperRef} className={styles.resources}>
      <button
        type="button"
        className={styles.resourcesButton}
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen((isOpen) => !isOpen)}
      >
        Resources
        <svg className={styles.chevron} viewBox="0 0 12 12" aria-hidden="true">
          <path d="M3 4.5 6 7.5 9 4.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      </button>
      {open && (
        <ul id={menuId} className={styles.resourcesMenu}>
          {RESOURCE_LINKS.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className={styles.resourceLink}
                aria-current={pathname === link.href ? "page" : undefined}
                onClick={() => setOpen(false)}
              >
                <span className={styles.resourceTitle}>{link.title}</span>
                <span className={styles.resourceDescription}>{link.description}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** Closes the menu when the user clicks elsewhere or presses Escape. */
function useCloseOnOutsideOrEscape(
  open: boolean,
  wrapperRef: React.RefObject<HTMLDivElement | null>,
  setOpen: (open: boolean) => void,
) {
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!wrapperRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, wrapperRef, setOpen]);
}
