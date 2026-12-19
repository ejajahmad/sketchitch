import Link from "next/link";
import { APP_NAME, AUTHOR_NAME, AUTHOR_URL, REPO_URL } from "@/lib/config";
import { routes } from "@/lib/routes";
import { breadcrumbJsonLd } from "@/lib/seo";
import { SkyBackdrop } from "@/components/ui/Sky";
import { JsonLd } from "./JsonLd";
import { COMPARE_LINKS, RESOURCE_LINKS } from "./resources";
import { SiteNav } from "./SiteNav";
import styles from "./ResourcePage.module.css";

/** The frame shared by the help pages: nav, a white headline on the sky, content and footer. */
export function ResourcePage({
  path,
  eyebrow,
  title,
  lead,
  action,
  children,
}: {
  /** The page's route, for its breadcrumb in search results. */
  path: string;
  eyebrow: string;
  title: string;
  lead: string;
  /** Optional call to action under the lead, such as a button that opens a template. */
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className={styles.page}>
      <JsonLd data={breadcrumbJsonLd(path)} />
      <SkyBackdrop />
      <SiteNav />
      <header className={styles.header}>
        <p className={styles.eyebrow}>{eyebrow}</p>
        <h1>{title}</h1>
        <p className={styles.lead}>{lead}</p>
        {action && <div className={styles.action}>{action}</div>}
      </header>
      <main className={styles.content}>{children}</main>
      <footer className={styles.footer}>
        <nav className={styles.footerLinks} aria-label="Resources">
          {[...RESOURCE_LINKS, ...COMPARE_LINKS].map((link) => (
            <Link key={link.href} href={link.href}>
              {link.title}
            </Link>
          ))}
          <a href={REPO_URL} target="_blank" rel="noreferrer">
            GitHub
          </a>
        </nav>
        <span>
          {APP_NAME} · Made by{" "}
          <a href={AUTHOR_URL} target="_blank" rel="author noreferrer">
            {AUTHOR_NAME}
          </a>{" "}
          · Free and open source ·{" "}
          <Link href={routes.app} className={styles.footerCta}>
            Open the canvas
          </Link>
        </span>
      </footer>
    </div>
  );
}
