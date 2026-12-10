import Link from "next/link";
import { routes } from "@/lib/routes";
import styles from "./resources.module.css";

interface UseCase {
  icon: string;
  title: string;
  text: string;
  howTo: React.ReactNode;
}

const USE_CASES: UseCase[] = [
  {
    icon: "💡",
    title: "Brainstorming and mind maps",
    text: "Get ideas out of your head fast, then group and connect them while the thinking is fresh.",
    howTo: (
      <>
        Start from the <strong>Mind map</strong> template. Select an idea and press <kbd>Tab</kbd> for a child or{" "}
        <kbd>Enter</kbd> for a sibling; the map lays itself out.
      </>
    ),
  },
  {
    icon: "🔀",
    title: "Flowcharts and processes",
    text: "Map out how something works, from a sign-up flow to an approval process, step by step.",
    howTo: (
      <>
        Use the <strong>Flowchart</strong> template, connect steps with arrows, then click <strong>Tidy up</strong>{" "}
        to line everything up.
      </>
    ),
  },
  {
    icon: "🏗️",
    title: "System architecture",
    text: "Sketch services, databases and how data moves between them, at the level of detail the conversation needs.",
    howTo: (
      <>
        Start from the <strong>Architecture</strong> template and paste a share link into your design doc or pull
        request.
      </>
    ),
  },
  {
    icon: "📱",
    title: "Wireframes and UI sketches",
    text: "Rough out screens before anyone opens a design tool. The hand-drawn look keeps feedback on the idea, not the pixels.",
    howTo: (
      <>
        Copy pieces from the <strong>Wireframe kit</strong> template and put each screen in its own frame.
      </>
    ),
  },
  {
    icon: "🔁",
    title: "Team retros",
    text: "Collect what went well, what didn't and what to try next, on sticky notes everyone can see.",
    howTo: (
      <>
        Use the <strong>Retro board</strong> template and share your screen, or share a link to the result afterwards.
      </>
    ),
  },
  {
    icon: "🗺️",
    title: "Planning and roadmaps",
    text: "Lay out work in columns, or follow a customer through each step of their journey to find the gaps.",
    howTo: (
      <>
        Try the <strong>Kanban board</strong> and <strong>User journey</strong> templates.
      </>
    ),
  },
  {
    icon: "🧭",
    title: "Strategy",
    text: "Weigh strengths, weaknesses, opportunities and threats side by side before a big decision.",
    howTo: (
      <>
        Start from the <strong>SWOT</strong> template.
      </>
    ),
  },
  {
    icon: "🎓",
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
    icon: "📝",
    title: "Blogs and documentation",
    text: "Add diagrams to posts and docs that readers can pan and zoom, not just a flat screenshot.",
    howTo: (
      <>
        Under <strong>Share</strong>, copy the embed code or download a single .html viewer. SVG export works too.
      </>
    ),
  },
  {
    icon: "🔒",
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
              {useCase.icon}
            </span>
            <h2>{useCase.title}</h2>
            <p>{useCase.text}</p>
            <p className={styles.tip}>{useCase.howTo}</p>
          </article>
        ))}
      </div>
      <div className={styles.finish}>
        <h2>Have something else in mind?</h2>
        <Link href={routes.app} className={styles.button}>
          Start with a blank canvas
        </Link>
      </div>
    </>
  );
}
