import {
  Code,
  Compass,
  FileText,
  GraduationCap,
  Lightbulb,
  Lock,
  Map as MapIcon,
  Network,
  RefreshCw,
  Smartphone,
  Workflow,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { routes } from "@/lib/routes";
import styles from "./resources.module.css";

interface UseCase {
  icon: LucideIcon;
  title: string;
  text: string;
  howTo: React.ReactNode;
  /** Its own page with the full guide, if it has one. */
  href?: string;
  /** Opens a new drawing from this template. */
  templateId?: string;
}

const USE_CASES: UseCase[] = [
  {
    icon: Lightbulb,
    title: "Brainstorming and mind maps",
    href: routes.useCase("mind-map-maker"),
    templateId: "mind-map",
    text: "Get ideas out of your head fast, then group and connect them while the thinking is fresh.",
    howTo: (
      <>
        Start from the <strong>Mind map</strong> template. Select an idea and press <kbd>Tab</kbd> for a child or{" "}
        <kbd>Enter</kbd> for a sibling; the map lays itself out.
      </>
    ),
  },
  {
    icon: Workflow,
    title: "Flowcharts and processes",
    href: routes.useCase("flowchart-maker"),
    templateId: "flowchart",
    text: "Map out how something works, from a sign-up flow to an approval process, step by step.",
    howTo: (
      <>
        Use the <strong>Flowchart</strong> template, connect steps with arrows, then click <strong>Tidy up</strong>{" "}
        to line everything up.
      </>
    ),
  },
  {
    icon: Network,
    title: "System architecture",
    href: routes.useCase("architecture-diagram-tool"),
    templateId: "architecture",
    text: "Sketch services, databases and how data moves between them, at the level of detail the conversation needs.",
    howTo: (
      <>
        Start from the <strong>Architecture diagram</strong> template and paste a share link into your design doc or pull
        request.
      </>
    ),
  },
  {
    icon: Smartphone,
    title: "Wireframes and UI sketches",
    href: routes.useCase("wireframe-tool"),
    templateId: "wireframe",
    text: "Rough out screens before anyone opens a design tool. The hand-drawn look keeps feedback on the idea, not the pixels.",
    howTo: (
      <>
        Copy pieces from the <strong>Wireframe kit</strong> template and put each screen in its own frame.
      </>
    ),
  },
  {
    icon: RefreshCw,
    title: "Team retros",
    href: routes.useCase("retrospective-board"),
    templateId: "retro",
    text: "Collect what went well, what didn't and what to try next, on sticky notes everyone can see.",
    howTo: (
      <>
        Use the <strong>Retro board</strong> template and share your screen, or share a link to the result afterwards.
      </>
    ),
  },
  {
    icon: MapIcon,
    title: "Planning and roadmaps",
    templateId: "kanban",
    text: "Lay out work in columns, or follow a customer through each step of their journey to find the gaps.",
    howTo: (
      <>
        Try the <strong>Kanban board</strong> and <strong>User journey</strong> templates.
      </>
    ),
  },
  {
    icon: Compass,
    title: "Strategy",
    templateId: "swot",
    text: "Weigh strengths, weaknesses, opportunities and threats side by side before a big decision.",
    howTo: (
      <>
        Start from the <strong>SWOT</strong> template.
      </>
    ),
  },
  {
    icon: Code,
    title: "Diagrams from code",
    text: "Keep diagrams as Mermaid code in your docs, then turn them into hand-drawn shapes when you need to explain or rearrange them.",
    howTo: (
      <>
        Paste Mermaid code onto the canvas, or choose <strong>Diagram from Mermaid…</strong> from the menu.
      </>
    ),
    href: routes.mermaidToExcalidraw,
  },
  {
    icon: GraduationCap,
    title: "Teaching and explaining",
    text: "Build up an explanation frame by frame and present it from the same canvas you drew it on.",
    howTo: (
      <>
        Put each step in a frame and click <strong>Present</strong>. Use <kbd>L</kbd> for the laser pointer and the
        presenter view for your notes.
      </>
    ),
  },
  {
    icon: FileText,
    title: "Blogs and documentation",
    text: "Add diagrams to posts and docs that readers can pan and zoom, not just a flat screenshot.",
    howTo: (
      <>
        Under <strong>Share</strong>, copy the embed code or download a single .html viewer. SVG export works too.
      </>
    ),
  },
  {
    icon: Lock,
    title: "Private notes",
    text: "Sketch things you'd rather not upload anywhere. Drawings stay on your device and the app works offline.",
    howTo: <>Install the app from your browser&apos;s address bar to open it like a desktop app.</>,
  },
];

export function UseCases() {
  return (
    <>
      <div className={styles.useCases}>
        {USE_CASES.map((useCase) => (
          <article key={useCase.title} className={`${styles.card} ${styles.useCase}`}>
            <span className={styles.useCaseIcon} aria-hidden="true">
              <useCase.icon size={24} strokeWidth={1.8} />
            </span>
            <h2>{useCase.href ? <Link href={useCase.href}>{useCase.title}</Link> : useCase.title}</h2>
            <p>{useCase.text}</p>
            <p className={styles.tip}>{useCase.howTo}</p>
            {(useCase.href || useCase.templateId) && (
              <p className={styles.useCaseLinks}>
                {useCase.href && <Link href={useCase.href}>Read the guide</Link>}
                {useCase.href && useCase.templateId && " · "}
                {useCase.templateId && (
                  <Link href={routes.newFromTemplate(useCase.templateId)}>Open the template</Link>
                )}
              </p>
            )}
          </article>
        ))}
      </div>
      <section className={`${styles.card} ${styles.why}`}>
        <h2>Why sketch it by hand?</h2>
        <p>
          A rough, hand-drawn diagram tells everyone the idea is still open. People comment on the thinking instead of
          the fonts and colours, and it takes minutes to draw instead of an afternoon. When the idea settles, the same
          drawing exports cleanly as PNG, SVG, PDF or PowerPoint.
        </p>
        <p>
          Every template is a normal drawing, so change anything you like. The canvas never runs out of room, every
          drawing saves itself, and nothing leaves your device unless you share it, sign in to sync it or start live
          collaboration.
        </p>
      </section>
      <div className={styles.finish}>
        <h2>Have something else in mind?</h2>
        <Link href={routes.app} className={styles.button}>
          Start with a blank canvas
        </Link>
      </div>
    </>
  );
}
