import Link from "next/link";
import { APP_NAME } from "@/lib/config";
import { routes } from "@/lib/routes";
import { GitHubLink } from "@/components/ui/GitHubLink";
import { Cloud } from "@/components/ui/Sky";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { ResourcesMenu } from "./ResourcesMenu";
import styles from "./SiteNav.module.css";

/** Top navigation for the home page and the resource pages, which all sit on the sky. */
export function SiteNav() {
  return (
    <header className={styles.nav}>
      <Link href={routes.home} className={styles.logo}>
        <Cloud variant="small" className={styles.logoMark} />
        {APP_NAME}
      </Link>
      <nav className={styles.navLinks}>
        <Link href={`${routes.home}#features`} className={styles.textLink}>
          Features
        </Link>
        <ResourcesMenu />
        <Link href={routes.drawings} className={styles.textLink}>
          Your drawings
        </Link>
        <GitHubLink />
        <ThemeToggle />
        <Link href={routes.app} className={styles.navCta}>
          Open canvas
        </Link>
      </nav>
    </header>
  );
}
