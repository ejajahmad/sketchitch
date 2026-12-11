"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useId, useRef, useState } from "react";
import { useCloseOnOutsideOrEscape } from "@/components/ui/useCloseOnOutsideOrEscape";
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
