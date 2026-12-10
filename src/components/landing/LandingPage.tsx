import Link from "next/link";
import { APP_NAME, REPO_URL } from "@/lib/config";
import { routes } from "@/lib/routes";
import { GitHubIcon, GitHubLink } from "@/components/ui/GitHubLink";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { HeroSketch } from "./HeroSketch";
import { Cloud, CloudBand, PaperPlane } from "@/components/ui/Sky";
import styles from "./LandingPage.module.css";

const FEATURES = [
  {
    title: "Draw anything",
    text: "Boxes, arrows, freehand lines, text, images and sticky notes on a canvas that never runs out of room.",
  },
  {
    title: "Diagrams in minutes",
    text: "Start from templates, grow mind maps with Tab and Enter, and let Tidy up arrange messy diagrams for you.",
  },
  {
    title: "Present from the canvas",
    text: "Frames become slides. Present with notes, a timer and a laser pointer, or export PDF, PowerPoint, GIF and video.",
  },
  {
    title: "Keep things tidy",
    text: "Every drawing saves automatically. Sort them into folders, search by name and see a preview of each.",
  },
  {
    title: "Private by default",
    text: "No account and no server. Share a link that carries the drawing itself, and install the app to use it offline.",
  },
  {
    title: "Your files, your format",
    text: "Save drawings as open .excalidraw files, or export PNG and SVG images for docs and slides.",
  },
];

const STEPS = [
  { title: "Open the canvas", text: "No sign-up. It opens straight onto a blank page." },
  { title: "Sketch your idea", text: "Use the toolbar or shortcuts: R for rectangles, A for arrows, F for frames." },
  { title: "Share it your way", text: "Send a link, embed it in your docs, download a viewer file or present it as slides." },
];

/** Lets CSS start each item's animation slightly after the previous one. */
function staggerDelay(index: number): React.CSSProperties {
  return { "--stagger": index } as React.CSSProperties;
}

export function LandingPage() {
  return (
    <div className={styles.page}>
      <div className={styles.sky}>
        <Cloud className={`${styles.cloud} ${styles.cloudLeft}`} />
        <Cloud className={`${styles.cloud} ${styles.cloudRight}`} />
        <Cloud variant="small" className={`${styles.cloud} ${styles.cloudTop}`} />
        <Cloud variant="small" className={`${styles.cloud} ${styles.cloudSmall}`} />
        <PaperPlane className={`${styles.plane} ${styles.planeOne}`} />
        <PaperPlane className={`${styles.plane} ${styles.planeTwo}`} />

        <header className={styles.nav}>
          <Link href={routes.home} className={styles.logo}>
            <Cloud variant="small" className={styles.logoMark} />
            {APP_NAME}
          </Link>
          <nav className={styles.navLinks}>
            <a href="#features">Features</a>
            <Link href={routes.drawings}>Your drawings</Link>
            <GitHubLink />
            <ThemeToggle />
            <Link href={routes.app} className={styles.navCta}>
              Open canvas
            </Link>
          </nav>
        </header>

        <section className={styles.hero}>
          <h1>
            Sketch ideas the way
            <br />
            you&apos;d draw them on paper.
          </h1>
          <p className={styles.lead}>
            A hand-drawn whiteboard for diagrams, mind maps and quick slides. No account needed, and your drawings
            never leave your device.
          </p>
          <div className={styles.ctaRow}>
            <Link href={routes.app} className={styles.primaryCta}>
              Start drawing
            </Link>
            <Link href={routes.drawings} className={styles.secondaryCta}>
              See your drawings
            </Link>
          </div>
          <p className={styles.smallPrint}>Free · Works offline · No sign-up</p>
          <div className={styles.heroArt}>
            <HeroSketch />
          </div>
        </section>
        <CloudBand className={styles.cloudBand} />
      </div>

      <main>
        <section id="features" className={styles.section}>
          <h2>Everything you need to think visually</h2>
          <div className={styles.featureGrid}>
            {FEATURES.map((feature, index) => (
              <article key={feature.title} className={styles.feature} style={staggerDelay(index)}>
                <h3>{feature.title}</h3>
                <p>{feature.text}</p>
              </article>
            ))}
          </div>
        </section>

        <section className={styles.section}>
          <h2>How it works</h2>
          <ol className={styles.steps}>
            {STEPS.map((step, index) => (
              <li key={step.title} className={styles.step} style={staggerDelay(index)}>
                <span className={styles.stepNumber}>{index + 1}</span>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className={styles.privacy}>
          <h2>Your drawings stay on this device</h2>
          <p>
            Everything is saved in your browser, not on a server. That also means clearing your
            browser data deletes them, so save important drawings as a file from the editor&apos;s menu.
          </p>
        </section>

        <section className={styles.openSource}>
          <div>
            <h2>Free and open source</h2>
            <p>
              {APP_NAME} is MIT licensed. Read the code, report a bug, suggest a feature or
              send a pull request. Contributions of every size are welcome.
            </p>
          </div>
          <a href={REPO_URL} target="_blank" rel="noreferrer" className={styles.githubCta}>
            <GitHubIcon className={styles.githubCtaIcon} />
            View on GitHub
          </a>
        </section>

        <section className={styles.finalCta}>
          <h2>Ready to sketch?</h2>
          <Link href={routes.app} className={styles.primaryCta}>
            Open the canvas
          </Link>
        </section>
      </main>

      <footer className={styles.footer}>
        <span>
          {APP_NAME} ·{" "}
          <a href={REPO_URL} target="_blank" rel="noreferrer">
            Source code on GitHub
          </a>
        </span>
        <span>
          Built on the open-source{" "}
          <a href="https://github.com/excalidraw/excalidraw" target="_blank" rel="noreferrer">
            Excalidraw
          </a>{" "}
          editor (MIT license).
        </span>
      </footer>
    </div>
  );
}
