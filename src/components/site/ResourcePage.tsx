import Link from "next/link";
import { APP_NAME, REPO_URL } from "@/lib/config";
import { routes } from "@/lib/routes";
import { SkyBackdrop } from "@/components/ui/Sky";
import { RESOURCE_LINKS } from "./resources";
import { SiteNav } from "./SiteNav";
import styles from "./ResourcePage.module.css";

/** The frame shared by the help pages: nav, a white headline on the sky, content and footer. */
export function ResourcePage({
  eyebrow,
  title,
  lead,
  children,
}: {
  eyebrow: string;
  title: string;
  lead: string;
  children: React.ReactNode;
}) {
  return (
    <div className={styles.page}>
      <SkyBackdrop />
      <SiteNav />
      <header className={styles.header}>
        <p className={styles.eyebrow}>{eyebrow}</p>
        <h1>{title}</h1>
        <p className={styles.lead}>{lead}</p>
      </header>
      <main className={styles.content}>{children}</main>
      <footer className={styles.footer}>
        <nav className={styles.footerLinks} aria-label="Resources">
          {RESOURCE_LINKS.map((link) => (
            <Link key={link.href} href={link.href}>
              {link.title}
            </Link>
          ))}
          <a href={REPO_URL} target="_blank" rel="noreferrer">
            GitHub
          </a>
        </nav>
        <span>
          {APP_NAME} · Free and open source ·{" "}
          <Link href={routes.app} className={styles.footerCta}>
            Open the canvas
          </Link>
        </span>
      </footer>
    </div>
  );
}
