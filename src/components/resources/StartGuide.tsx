import Link from "next/link";
import { routes } from "@/lib/routes";
import styles from "./resources.module.css";

interface Step {
  title: string;
  body: React.ReactNode;
  tip?: React.ReactNode;
}

const STEPS: Step[] = [
  {
    title: "Open the canvas",
    body: (
      <p>
        Click <strong>Open canvas</strong> at the top of any page. A blank drawing opens straight away. There is no
        account to make, and the drawing saves itself as you work.
      </p>
    ),
    tip: <>Your drawings are kept in this browser, on this device. Nothing is uploaded unless you sign in to sync.</>,
  },
  {
    title: "Draw your first shapes",
    body: (
      <>
        <p>
          Pick a tool from the toolbar at the top, or press its key: <kbd>R</kbd> for a rectangle, <kbd>O</kbd> for
          an ellipse, <kbd>A</kbd> for an arrow and <kbd>T</kbd> for text. Press <kbd>V</kbd> to go back to
          selecting.
        </p>
        <p>
          Draw an arrow from one shape to another and it stays attached when you move them. Double-click a shape to
          write a label inside it.
        </p>
      </>
    ),
    tip: (
      <>
        Press <kbd>?</kbd> in the editor to see every keyboard shortcut.
      </>
    ),
  },
  {
    title: "Or start from a template",
    body: (
      <p>
        Open the menu (top left) and choose <strong>Add a template…</strong>, or click <strong>Templates</strong> on
        the Your drawings page. There are templates for{" "}
        <Link href={routes.useCase("flowchart-maker")}>flowcharts</Link>,{" "}
        <Link href={routes.useCase("mind-map-maker")}>mind maps</Link>, kanban boards, user journeys,{" "}
        <Link href={routes.useCase("retrospective-board")}>retros</Link>, SWOT,{" "}
        <Link href={routes.useCase("wireframe-tool")}>wireframes</Link> and{" "}
        <Link href={routes.useCase("architecture-diagram-tool")}>architecture diagrams</Link>. Each one is a normal
        drawing, so change anything you like.
      </p>
    ),
  },
  {
    title: "Or paste diagram code",
    body: (
      <>
        <p>
          If you already write diagrams as Mermaid code, paste it onto the canvas. Flowcharts, sequence diagrams and
          class diagrams become hand-drawn shapes and arrows you can keep editing. A Markdown block starting with{" "}
          <code>```mermaid</code> works too, so you can copy one straight from a README.
        </p>
        <p>
          To write code with a live preview, choose <strong>Diagram from Mermaid…</strong> from the menu. See{" "}
          <Link href={routes.mermaidToExcalidraw}>Mermaid to Excalidraw</Link> for more.
        </p>
      </>
    ),
  },
  {
    title: "Grow a mind map",
    body: (
      <p>
        Turn on <strong>Mind-map mode</strong> from the menu, or start from the mind map template. Select an idea and
        press <kbd>Tab</kbd> for a child idea or <kbd>Enter</kbd> for a sibling. The map lays itself out as you type,
        and each branch gets its own colour.
      </p>
    ),
  },
  {
    title: "Style and tidy it",
    body: (
      <p>
        Select shapes to change their colour, fill and stroke in the panel on the left. If a diagram gets messy, click{" "}
        <strong>Tidy up</strong> in the top bar: it arranges the shapes into neat layers that follow the arrows, and{" "}
        <kbd>Ctrl</kbd> + <kbd>Z</kbd> puts everything back if you don&apos;t like the result.
      </p>
    ),
  },
  {
    title: "Name and organise it",
    body: (
      <p>
        Type a name in the box at the top of the editor. On the <Link href={routes.drawings}>Your drawings</Link>{" "}
        page you can search, sort drawings into folders, rename, duplicate and delete them.
      </p>
    ),
  },
  {
    title: "Present it",
    body: (
      <p>
        Press <kbd>F</kbd> and drag to draw a frame around each part you want as a slide, then click{" "}
        <strong>Present</strong>. Use <strong>Slides</strong> to change their order and write speaker notes.
      </p>
    ),
    tip: (
      <>
        While presenting, press <kbd>L</kbd> for a laser pointer and <kbd>D</kbd> to draw on the slide.
      </>
    ),
  },
  {
    title: "Share or export it",
    body: (
      <p>
        Click <strong>Share</strong> for a read-only link, embed code for a blog or doc, or a single .html file
        anyone can open. The menu also exports PNG and SVG images, PDF, PowerPoint, GIF and video.
      </p>
    ),
  },
  {
    title: "Draw together live",
    body: (
      <p>
        Want others to edit with you? Open <strong>Share</strong> and choose{" "}
        <strong>Start live collaboration</strong>. Invite people by email or let anyone with the link join. Everyone signs in, and you see each other&apos;s
        edits and cursors as they happen.
      </p>
    ),
  },
  {
    title: "Install it to work offline",
    body: (
      <p>
        Click the install icon in your browser&apos;s address bar, or choose <strong>Add to Home Screen</strong> on a
        phone. The app then opens in its own window and works without an internet connection, for any drawing
        you&apos;ve opened on this device before.
      </p>
    ),
  },
  {
    title: "Keep a copy somewhere safe",
    body: (
      <p>
        Because drawings live in your browser, clearing your browser data deletes them. On the Your drawings page,
        use <strong>Download backup</strong> now and then, or <strong>Sync to a folder</strong> in Chrome or Edge to
        keep a copy on your computer automatically.
      </p>
    ),
  },
];

export function StartGuide() {
  return (
    <>
      <ol className={styles.steps}>
        {STEPS.map((step, index) => (
          <li key={step.title} className={`${styles.card} ${styles.step}`}>
            <span className={styles.stepNumber} aria-hidden="true">
              {index + 1}
            </span>
            <div>
              <h2>{step.title}</h2>
              {step.body}
              {step.tip && <p className={styles.tip}>{step.tip}</p>}
            </div>
          </li>
        ))}
      </ol>
      <div className={styles.finish}>
        <h2>That&apos;s it. Ready?</h2>
        <p>
          Want the details? The <Link href={routes.docs}>documentation</Link> covers every feature and shortcut.
        </p>
        <Link href={routes.app} className={styles.button}>
          Open the canvas
        </Link>
      </div>
    </>
  );
}
