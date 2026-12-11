import Link from "next/link";
import { MAX_SNAPSHOTS_PER_SCENE, SNAPSHOT_INTERVAL_MS } from "@/lib/history";
import { routes } from "@/lib/routes";
import { TRASH_RETENTION_DAYS } from "@/lib/trash";
import styles from "./resources.module.css";

interface DocSection {
  id: string;
  title: string;
  body: React.ReactNode;
}

const TOOL_SHORTCUTS: [tool: string, keys: string[]][] = [
  ["Select", ["V", "1"]],
  ["Hand (move the canvas)", ["H"]],
  ["Rectangle", ["R", "2"]],
  ["Diamond", ["D", "3"]],
  ["Ellipse", ["O", "4"]],
  ["Arrow", ["A", "5"]],
  ["Line", ["L", "6"]],
  ["Draw (freehand)", ["P", "7"]],
  ["Text", ["T", "8"]],
  ["Image", ["9"]],
  ["Eraser", ["E", "0"]],
  ["Frame (slide)", ["F"]],
];

const SNAPSHOT_MINUTES = SNAPSHOT_INTERVAL_MS / 60_000;

const SECTIONS: DocSection[] = [
  {
    id: "canvas",
    title: "Using the canvas",
    body: (
      <>
        <p>
          The canvas never runs out of room. Scroll to move around, or hold <kbd>Space</kbd> and drag. Hold{" "}
          <kbd>Ctrl</kbd> (<kbd>⌘</kbd> on a Mac) and scroll to zoom, and press <kbd>Shift</kbd> + <kbd>1</kbd> to fit
          everything on screen.
        </p>
        <ul>
          <li>
            Click a shape to select it; hold <kbd>Shift</kbd> to select more, or drag a box around them.
          </li>
          <li>
            Double-click a shape to write a label inside it, or empty space to add text.
          </li>
          <li>
            Draw an arrow from one shape to another and it stays attached when either moves.
          </li>
          <li>
            Undo with <kbd>Ctrl</kbd> + <kbd>Z</kbd> and redo with <kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>Z</kbd>.
          </li>
        </ul>
        <p>Colours, stroke style and fill for the selected shapes are in the panel on the left.</p>
      </>
    ),
  },
  {
    id: "shortcuts",
    title: "Keyboard shortcuts",
    body: (
      <>
        <p>
          Every tool has a key. Press <kbd>?</kbd> in the editor for the full list.
        </p>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Tool</th>
              <th>Keys</th>
            </tr>
          </thead>
          <tbody>
            {TOOL_SHORTCUTS.map(([tool, keys]) => (
              <tr key={tool}>
                <td>{tool}</td>
                <td>
                  {keys.map((key, index) => (
                    <span key={key}>
                      {index > 0 && " or "}
                      <kbd>{key}</kbd>
                    </span>
                  ))}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </>
    ),
  },
  {
    id: "templates",
    title: "Templates",
    body: (
      <>
        <p>
          Templates give you a ready-made diagram to change. There are eight: flowchart, mind map, kanban board, user
          journey, retro board, SWOT, wireframe kit and architecture diagram.
        </p>
        <ul>
          <li>
            To start a new drawing from one, click <strong>Templates</strong> on the{" "}
            <Link href={routes.drawings}>Your drawings</Link> page.
          </li>
          <li>
            To add one to the drawing you have open, choose <strong>Add a template…</strong> from the editor&apos;s
            menu. The view then zooms to fit the whole drawing.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "mermaid",
    title: "Mermaid diagrams",
    body: (
      <>
        <p>
          If you write diagrams as code with Mermaid, you can turn that code into a hand-drawn diagram. Flowcharts,
          sequence diagrams and class diagrams become shapes and arrows you can move and edit. Other types, like
          entity-relationship diagrams and Gantt charts, are added as a picture.
        </p>
        <ul>
          <li>
            <strong>Paste it:</strong> copy Mermaid code and paste it onto the canvas. A Markdown code block starting
            with <code>```mermaid</code> works too, so you can copy one straight from a README.
          </li>
          <li>
            <strong>Write it:</strong> choose <strong>Diagram from Mermaid…</strong> from the editor&apos;s menu. Start
            from an example, edit the code and watch the preview, then click <strong>Insert</strong> or press{" "}
            <kbd>Ctrl</kbd>/<kbd>⌘</kbd> + <kbd>Enter</kbd>.
          </li>
        </ul>
        <p>
          If pasted code has a mistake, the dialog opens with it and tells you which line to check.
        </p>
      </>
    ),
  },
  {
    id: "mind-maps",
    title: "Mind maps",
    body: (
      <>
        <p>
          Select an idea in a mind map and press <kbd>Tab</kbd> to add a child idea, or <kbd>Enter</kbd> to add a
          sibling. The new idea is ready for typing, and the whole map lays itself out again. This also works while
          you are typing a label.
        </p>
        <p>
          Ideas on the same branch share its colour. A sibling of the central idea becomes a new branch.
        </p>
        <p>
          To start a map from any shape, or from an empty canvas, turn on <strong>Mind-map mode</strong> in the menu.
          The mind map template has it on already.
        </p>
      </>
    ),
  },
  {
    id: "tidy-up",
    title: "Tidy up",
    body: (
      <>
        <p>
          <strong>Tidy up</strong> in the top bar re-arranges a messy diagram into neat layers that follow the arrows
          from top to bottom. Select some shapes first to tidy only those; otherwise it tidies everything that isn&apos;t
          inside a frame.
        </p>
        <ul>
          <li>Grouped shapes move together, and labels stay with their shapes.</li>
          <li>Shapes with no arrows are placed in a grid underneath.</li>
          <li>
            Don&apos;t like the result? <kbd>Ctrl</kbd> + <kbd>Z</kbd> puts everything back.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "presenting",
    title: "Slides and presenting",
    body: (
      <>
        <p>
          Every frame is a slide. Press <kbd>F</kbd> and drag to draw one, then put anything you like inside it.
        </p>
        <h3>Order and speaker notes</h3>
        <p>
          Click <strong>Slides</strong> in the top bar. Drag slides to reorder them, or use the arrow buttons. Click a
          slide to jump to it and write its speaker notes. New frames are added at the end.
        </p>
        <h3>Presenting</h3>
        <p>
          Click <strong>Present</strong>, or the play button next to a slide in the Slides panel to start from there.
        </p>
        <table className={styles.table}>
          <tbody>
            <tr>
              <td>Next slide</td>
              <td>
                <kbd>→</kbd> <kbd>↓</kbd> <kbd>Space</kbd> or <kbd>Page Down</kbd>
              </td>
            </tr>
            <tr>
              <td>Previous slide</td>
              <td>
                <kbd>←</kbd> <kbd>↑</kbd> or <kbd>Page Up</kbd>
              </td>
            </tr>
            <tr>
              <td>First or last slide</td>
              <td>
                <kbd>Home</kbd> or <kbd>End</kbd>
              </td>
            </tr>
            <tr>
              <td>Laser pointer</td>
              <td>
                <kbd>L</kbd>
              </td>
            </tr>
            <tr>
              <td>Draw on the slide</td>
              <td>
                <kbd>D</kbd>
              </td>
            </tr>
            <tr>
              <td>Clear drawings</td>
              <td>
                <kbd>C</kbd>
              </td>
            </tr>
            <tr>
              <td>Put the tool away, then stop presenting</td>
              <td>
                <kbd>Esc</kbd>
              </td>
            </tr>
          </tbody>
        </table>
        <p>
          The controls at the bottom also let you pick a transition: none, fade, slide or zoom.
        </p>
        <h3>Presenter view</h3>
        <p>
          Click <strong>Presenter view</strong> in the controls to open a second window with your notes, a timer and
          the next slide. Put it on your own screen and the presentation on the shared one; they stay in step.
        </p>
      </>
    ),
  },
  {
    id: "exporting",
    title: "Exporting",
    body: (
      <>
        <p>Everything is in the editor&apos;s menu:</p>
        <ul>
          <li>
            <strong>Images:</strong> PNG or SVG of the whole drawing or the selection.
          </li>
          <li>
            <strong>Drawing files:</strong> save as an open <code>.excalidraw</code> file, and open one later.
          </li>
          <li>
            <strong>Slides:</strong> PDF or PowerPoint, one page per frame.
          </li>
          <li>
            <strong>Animated:</strong> GIF or video of your slides with their transitions. Video records in real time,
            so a 10-slide deck takes about 30 seconds. It is saved as MP4 or WebM, depending on your browser.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "sharing",
    title: "Sharing and embedding",
    body: (
      <>
        <p>
          Click <strong>Share</strong> in the top bar. Links, embed code and viewer files aren&apos;t stored on a
          server. To edit together instead, see <a href="#collaboration">Live collaboration</a>.
        </p>
        <ul>
          <li>
            <strong>Link:</strong> the drawing is compressed into the link itself, after the <code>#</code>, which
            browsers never send to a server. Anyone with the link sees a read-only copy and can save their own copy
            to edit. Bigger drawings make longer links, and drawings with large images may be too big to fit.
          </li>
          <li>
            <strong>Embed code:</strong> an <code>&lt;iframe&gt;</code> snippet for blogs, wikis and docs.
          </li>
          <li>
            <strong>Single-file viewer:</strong> one <code>.html</code> file that anyone can open in a browser and pan
            or zoom around, with nothing to install and nothing loaded from the internet.
          </li>
        </ul>
        <p className={styles.tip}>
          A link is a snapshot. If you change the drawing later, share a new link.
        </p>
      </>
    ),
  },
  {
    id: "storage",
    title: "Saving, history and backups",
    body: (
      <>
        <p>
          Drawings save automatically as you work and are kept in this browser&apos;s storage, on this device. They
          aren&apos;t uploaded anywhere unless you <a href="#accounts">sign in to sync</a>.
        </p>
        <h3>Your drawings</h3>
        <p>
          The <Link href={routes.drawings}>Your drawings</Link> page shows a preview of each drawing. Search by name,
          sort drawings into folders, rename, duplicate or delete them.
        </p>
        <h3>Version history</h3>
        <p>
          While you edit, a snapshot is saved every {SNAPSHOT_MINUTES} minutes, keeping the last{" "}
          {MAX_SNAPSHOTS_PER_SCENE} for each drawing. Choose <strong>Version history</strong> in the editor&apos;s
          menu to look back and restore one.
        </p>
        <h3>Trash</h3>
        <p>
          Deleted drawings go to the Trash for {TRASH_RETENTION_DAYS} days, so you can restore them. After that they
          are deleted for good.
        </p>
        <h3>Backups and folder sync</h3>
        <ul>
          <li>
            <strong>Download backup</strong> saves every drawing in one .zip file. <strong>Restore backup</strong>{" "}
            brings them back, on this browser or another one.
          </li>
          <li>
            <strong>Sync to a folder</strong> (Chrome and Edge) keeps a copy of every drawing in a folder on your
            computer, updated as you work.
          </li>
        </ul>
        <p className={styles.tip}>
          Clearing your browser data deletes drawings stored in it. Keep a backup or a synced folder of anything
          important.
        </p>
      </>
    ),
  },
  {
    id: "accounts",
    title: "Accounts and sync",
    body: (
      <>
        <p>
          You never need an account. Sign in (with Google or a link sent to your email) only if you want your
          drawings on every device: open <Link href={routes.drawings}>Your drawings</Link> and choose{" "}
          <strong>Sign in to sync</strong>.
        </p>
        <ul>
          <li>Drawings already in this browser are added to your account when you sign in.</li>
          <li>
            Each drawing syncs a few seconds after you stop editing. If it was changed on two devices, the newer
            edit wins.
          </li>
          <li>Folders, the trash and images sync too. Deleting a drawing for good deletes it everywhere.</li>
          <li>The dot on your picture shows whether everything is synced, still syncing or waiting to go online.</li>
        </ul>
        <p className={styles.tip}>
          When you sign out you choose whether to keep the drawings in this browser or remove them, for example on
          a shared computer.
        </p>
      </>
    ),
  },
  {
    id: "collaboration",
    title: "Live collaboration",
    body: (
      <>
        <p>
          Open <strong>Share</strong> in the editor and choose <strong>Start live collaboration</strong>. Everyone
          in the session sees each other&apos;s edits, cursors and selections as they happen.
        </p>
        <ul>
          <li>
            <strong>Invite by email:</strong> only those addresses can join, after signing in with them.
          </li>
          <li>
            <strong>Let anyone with the link join:</strong> turn this on to share the invite link more widely. Turn it
            off again at any time.
          </li>
          <li>
            Everyone who joins keeps their own copy of the drawing. <strong>Stop live collaboration</strong> ends the
            session for everyone; their copies stay with them.
          </li>
        </ul>
        <p className={styles.tip}>Everyone needs to sign in to join, so you always know who is drawing.</p>
      </>
    ),
  },
  {
    id: "offline",
    title: "Installing and working offline",
    body: (
      <>
        <p>
          Install the app from your browser (look for the install icon in the address bar, or{" "}
          <strong>Add to Home Screen</strong> on a phone). It then opens in its own window, like a desktop app, and
          works without an internet connection.
        </p>
        <p>
          Offline, you can open any drawing you have opened on this device before. Others open once you are back
          online.
        </p>
      </>
    ),
  },
  {
    id: "privacy",
    title: "Privacy",
    body: (
      <>
        <p>
          Without an account, no server stores your drawings. They stay in your browser until you export, back up or
          share them, and share links carry the drawing themselves.
        </p>
        <p>
          If you sign in, your drawings are stored in your account (on Google Firebase) so they can reach your
          other devices; only you can read them. Live sessions are stored there too, readable only by the people
          you let in, and removed when you stop the session.
        </p>
        <p>
          The site uses Google Tag Manager and Firebase Analytics to count visits to its pages. Neither is loaded on
          shared drawing links, invite links or sign-in links, because those links carry private details.
        </p>
        <p>
          The app is free and open source under the MIT license, built on the open-source Excalidraw editor. You
          can read every line of the code on GitHub.
        </p>
      </>
    ),
  },
];

export function Docs() {
  return (
    <div className={styles.docs}>
      <nav className={`${styles.card} ${styles.toc}`} aria-label="Contents">
        <h2>Contents</h2>
        <ol>
          {SECTIONS.map((section) => (
            <li key={section.id}>
              <a href={`#${section.id}`}>{section.title}</a>
            </li>
          ))}
        </ol>
      </nav>
      <div className={styles.docSections}>
        {SECTIONS.map((section) => (
          <section key={section.id} id={section.id} className={`${styles.card} ${styles.docSection}`}>
            <h2>{section.title}</h2>
            {section.body}
          </section>
        ))}
      </div>
    </div>
  );
}
