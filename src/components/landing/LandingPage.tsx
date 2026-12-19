import Link from "next/link";
import { APP_NAME, AUTHOR_NAME, AUTHOR_URL, REPO_URL } from "@/lib/config";
import { HOME_FAQ } from "@/lib/faq";
import { routes } from "@/lib/routes";
import { GitHubIcon } from "@/components/ui/GitHubLink";
import { COMPARE_LINKS } from "@/components/site/resources";
import { SiteNav } from "@/components/site/SiteNav";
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
    text: "Start from templates, paste Mermaid code, grow mind maps with Tab and Enter, and let Tidy up arrange messy diagrams.",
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
    text: "No account needed: drawings stay on your device. Share a link that carries the drawing itself, and install the app to use it offline.",
  },
  {
    title: "Draw together, live",
    text: "Sign in to see each other's edits and cursors as they happen, and to keep your drawings in step on every device.",
  },
  {
    title: "Your files, your format",
    text: "Save drawings as open .excalidraw files, or export PNG and SVG images for docs and slides.",
  },
];

/** What people make here, phrased the way they search for it. */
const DRAWINGS = [
  {
    title: "Flowcharts",
    href: routes.useCase("flowchart-maker"),
    text: "Map a sign-up flow or an approval process step by step. Arrows stay attached to shapes, and Tidy up lines everything up in one click.",
  },
  {
    title: "Mind maps",
    href: routes.useCase("mind-map-maker"),
    text: "Brainstorm from a central idea. Press Tab for a child idea and Enter for a sibling, and the map lays itself out with a colour per branch.",
  },
  {
    title: "Architecture diagrams",
    href: routes.useCase("architecture-diagram-tool"),
    text: "Sketch services, databases and queues for a design doc or a pull request, starting from a ready-made architecture template.",
  },
  {
    title: "Diagrams from Mermaid code",
    href: routes.mermaidToExcalidraw,
    text: "Paste Mermaid code, even a fenced block from a README, and get flowcharts, sequence and class diagrams you can keep editing by hand.",
  },
  {
    title: "Wireframes",
    href: routes.useCase("wireframe-tool"),
    text: "Rough out browser and phone screens with the wireframe kit. The hand-drawn look keeps feedback on the idea, not the pixels.",
  },
  {
    title: "Retros, kanban and SWOT",
    href: routes.useCase("retrospective-board"),
    text: "Run a retro, plan work in columns or weigh a decision with templates made of sticky notes the whole team can read.",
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

        <SiteNav />

        <section className={styles.hero}>
          <h1>Free online whiteboard for hand-drawn diagrams</h1>
          <p className={styles.lead}>
            Sketch ideas the way you&apos;d draw them on paper: flowcharts, mind maps, architecture diagrams and quick
            slides. No account needed: your drawings stay on your device unless you sign in to sync them or draw
            together.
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
          <h2>What you can draw</h2>
          <p className={styles.sectionLead}>
            Start from a blank canvas or one of eight templates. Each one is a normal drawing, so change anything you
            like.
          </p>
          <div className={styles.featureGrid}>
            {DRAWINGS.map((drawing, index) => (
              <article key={drawing.title} className={styles.feature} style={staggerDelay(index)}>
                <h3>
                  <Link href={drawing.href}>{drawing.title}</Link>
                </h3>
                <p>{drawing.text}</p>
              </article>
            ))}
          </div>
          <p className={styles.sectionLink}>
            <Link href={routes.useCases}>See every use case and how to start it</Link>
          </p>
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
            Without an account, everything is saved in your browser, not on a server. That also means clearing your
            browser data deletes them, so save important drawings as a file from the editor&apos;s menu. Sign in
            only if you want them synced to every device.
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

        <section className={styles.section}>
          <h2>Questions people ask</h2>
          <div className={styles.faq}>
            {HOME_FAQ.map((item) => (
              <details key={item.question} className={styles.faqItem}>
                <summary>{item.question}</summary>
                <p>{item.answer}</p>
              </details>
            ))}
          </div>
          <p className={styles.sectionLink}>
            <Link href={routes.start}>New here? Make your first drawing in five minutes</Link> ·{" "}
            <Link href={routes.docs}>Read the documentation</Link>
          </p>
        </section>

        <section className={styles.finalCta}>
          <h2>Ready to sketch?</h2>
          <Link href={routes.app} className={styles.primaryCta}>
            Open the canvas
          </Link>
        </section>
      </main>

      <footer className={styles.footer}>
        <nav className={styles.footerLinks} aria-label="Guides">
          {COMPARE_LINKS.map((link) => (
            <Link key={link.href} href={link.href}>
              {link.title}
            </Link>
          ))}
        </nav>
        <span>
          {APP_NAME} · Made by{" "}
          <a href={AUTHOR_URL} target="_blank" rel="author noreferrer">
            {AUTHOR_NAME}
          </a>{" "}
          ·{" "}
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
