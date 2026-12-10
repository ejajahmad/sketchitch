# sketchitch.space

**A hand-drawn style whiteboard that runs entirely in your browser.**
Sketch diagrams, wireframes and quick slides. No account, no server, and your
drawings never leave your device.

[![License: MIT](https://img.shields.io/badge/License-MIT-orange.svg)](LICENSE)
![Next.js](https://img.shields.io/badge/Next.js-16-black)
![React](https://img.shields.io/badge/React-19-61dafb)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6)

---

## Table of contents

- [Features](#features)
- [How it works](#how-it-works)
- [Getting started](#getting-started)
- [Scripts](#scripts)
- [Using the app](#using-the-app)
- [Project structure](#project-structure)
- [Architecture](#architecture)
- [Testing](#testing)
- [Roadmap](#roadmap)
- [Contributing](#contributing)
- [Credits](#credits)
- [License](#license)

## Features

### Drawing
- Infinite canvas with a hand-drawn look: rectangles, diamonds, ellipses, arrows,
  lines, freehand drawing, text, images and sticky notes
- Arrows that stay attached to shapes, labelled arrows and right-angle arrows
- Frames, web embeds, laser pointer and eraser
- **Mermaid import**: paste Mermaid code and get an editable diagram
- Command palette, search on the canvas and keyboard shortcuts
- **Templates**: flowchart, mind map, kanban, user journey, retro board, SWOT,
  wireframe kit and architecture diagram (from the drawings page or the editor menu)
- **Mind maps**: select an idea and press **Tab** for a child or **Enter** for a
  sibling; the map lays itself out. Turn on *Mind-map mode* in the menu to start
  one from any shape or an empty canvas
- **Tidy up**: one button arranges a messy diagram (or just the selection) into
  neat layers, keeping groups together and redrawing the arrows

### Your drawings
- **Autosave** to the browser (IndexedDB) shortly after every change
- **Drawings page** with previews, search, folders, rename, duplicate and move
- Open and save `.excalidraw` files; export PNG and SVG images
- Personal **shape library**, saved locally

### Keeping drawings safe
- **Trash**: deleted drawings can be restored for 30 days (with an Undo right after deleting)
- **Version history**: a version is saved every 10 minutes while you edit; restore
  any of the last 50 from the editor menu (and undo the restore with Ctrl/Cmd+Z)
- **Backup and restore**: download everything (drawings, folders, images) as one
  `.zip`, and restore it in any browser. Restoring never overwrites newer work
- **Sync to a folder** (Chrome and Edge): keep every drawing as a `.excalidraw`
  file in a folder on your computer. Put it in Dropbox, iCloud Drive or Google
  Drive to carry drawings between computers

### Presenting
- Every **frame becomes a slide**; reorder them by dragging in the **Slides** panel
- **Speaker notes** per slide, and a **presenter view** in a second window with
  notes, a timer and the next slide
- **Laser pointer** (L) and **pen** (D, C to clear) while presenting
- **Transitions**: fade, slide or zoom
- Export slides to **PDF**, **PowerPoint (.pptx)**, **GIF** or **video** (MP4 or WebM)

### Sharing without a server
- **Links that contain the drawing**: it's compressed into the part of the URL
  after `#`, which browsers never send anywhere. Anyone with the link gets a
  read-only copy and can save their own
- **Embed code** (an `<iframe>`) for blogs and docs
- **Single-file viewer**: one `.html` file with pan and zoom that opens in any
  browser, offline
- **Installable app**: install it from Chrome/Edge or add it to your home screen,
  and it opens offline

### Experience
- A periwinkle-sky look with white clouds, plus a night-sky dark mode, with an animated switch
- Smooth page transitions, menus, dialogs and hover effects
- Respects "reduce motion" in your system settings
- Works **offline** once loaded: fonts are served by the app, not a CDN

## How it works

Everything happens in the browser. There is no backend and no account:

| Data | Where it lives |
|---|---|
| Drawings, folders, previews | IndexedDB in your browser |
| Images inside drawings | IndexedDB, stored once and shared between drawings |
| Version history, trash | IndexedDB |
| Shape library | IndexedDB |
| Light/dark choice | `localStorage` |
| Sync folder (optional) | A folder you choose, as `.excalidraw` files |

> **Note:** clearing your browser's site data deletes your drawings. Download a
> backup or turn on folder sync from the drawings page to keep a copy elsewhere.

## Getting started

**Requirements:** Node.js 22 or newer and npm.

```bash
git clone https://github.com/ejajahmad/sketchitch.git
cd sketchitch
npm install
npm run dev
```

Then open <http://localhost:3000>.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Starts the development server |
| `npm run build` | Builds for production |
| `npm start` | Serves the production build |
| `npm test` | Runs the unit tests once |
| `npm run test:watch` | Runs the tests on every change |
| `npm run lint` | Lints the code with ESLint |
| `npm run copy-fonts` | Copies the editor fonts into `public/fonts` (runs automatically before `dev` and `build`) |

## Using the app

| Page | URL | |
|---|---|---|
| Landing page | `/` | Introduction and links |
| Canvas | `/app` | Opens your most recent drawing, or a new one on your first visit |
| A drawing | `/app/<id>` | A specific drawing; bookmarkable |
| Your drawings | `/drawings` | Every drawing with previews, folders and search |

**In the editor:**
- The **☰ menu** has *Go to* links (all drawings, new drawing, home page),
  **Version history**, file open/save, image export and slide export.
- The **top bar** holds the drawing's name (click to rename), the light/dark
  toggle and **Present**.
- Press **F** for the frame tool. Each frame is one slide, in the order you created them.

**On the drawings page**, the sidebar has the **Trash** and a *Keep drawings safe*
section with **Download backup**, **Restore backup…** and **Sync to a folder**.
Browsers forget folder access between visits, so after reopening the app you may
need to click **Reconnect** once.

## Project structure

```
src/
├── app/                      # Next.js App Router pages
│   ├── page.tsx              # Landing page (/)
│   ├── app/page.tsx          # /app: opens the latest drawing
│   ├── app/[id]/page.tsx     # /app/<id>: the editor
│   ├── drawings/page.tsx     # /drawings: the drawings page
│   ├── layout.tsx            # Root layout and theme boot script
│   └── globals.css           # Colours, theme, shared animations
├── components/
│   ├── board/                # Editor, autosave, presenter, top bar, version history
│   ├── dashboard/            # Drawings grid, cards, folders, trash, backup & sync
│   ├── landing/              # Landing page and hero sketch
│   └── ui/                   # Theme toggle, dialogs, loading, page transitions
└── lib/
    ├── db.ts                 # IndexedDB setup
    ├── scenes.ts             # Create, read, save, rename, move, trash, delete drawings
    ├── trash.ts              # 30-day trash rules
    ├── history.ts            # Version history snapshots
    ├── drawingFile.ts        # .excalidraw file format and merge rules
    ├── backup.ts             # .zip backup and restore
    ├── sync.ts               # Two-way folder sync rules
    ├── folderSync.ts         # Keeps the chosen folder in sync while the app is open
    ├── settings.ts           # Small app settings store
    ├── folders.ts            # Folder storage
    ├── files.ts              # Image storage
    ├── library.ts            # Shape library storage
    ├── autosaver.ts          # Debounced, queued saving with previews
    ├── slides.ts             # Frames → slides, presenter keys
    ├── slideExport.ts        # PDF and PowerPoint export
    ├── rendering.ts          # Drawing → PNG (previews and slides)
    ├── theme.ts              # App-wide light/dark setting
    ├── routes.ts             # All page URLs
    ├── config.ts             # App name and repository URL
    └── __tests__/            # Unit tests
```

## Architecture

- **Editor.** The drawing editor is the MIT-licensed
  [`@excalidraw/excalidraw`](https://www.npmjs.com/package/@excalidraw/excalidraw)
  React component. It's loaded only in the browser (`next/dynamic` with
  `ssr: false`), because it needs canvas and IndexedDB.
- **Storage.** Drawing metadata and content are kept in separate IndexedDB
  stores, so the drawings page loads without reading every shape. Access goes
  through [`idb`](https://github.com/jakearchibald/idb).
- **Autosave.** Changes are debounced (800 ms) and saved one at a time, so a slow
  save can't overwrite a newer one. Previews are only re-rendered when the drawing
  itself changes, not when you scroll or zoom.
- **Theme.** One setting drives the whole app. A small inline script applies it
  before the first paint to avoid a flash. The editor follows it one way.
- **Animations.** Page changes use React's `<ViewTransition>`. The theme switch
  uses the View Transitions API. Everything else is CSS, and all of it is turned
  off when the system asks for reduced motion.
- **Exports.** `jspdf` and `pptxgenjs` are loaded only when you export, to keep
  the editor fast to open.
- **Backups and sync** share one file format: a standard `.excalidraw` file with
  images embedded and an extra `sketchitch` field (id, folder, timestamps, trash
  state). Each file still opens in Excalidraw. When two copies differ, the one
  edited most recently wins; neither side ever overwrites newer work. Backups are
  zipped with [`fflate`](https://github.com/101arrowz/fflate). Folder sync uses
  the File System Access API, so it needs Chrome or Edge.
- **Storage upgrades.** The database is versioned; each version only adds what it
  introduced, so existing drawings survive upgrades.

## Testing

Unit tests use [Vitest](https://vitest.dev/), with `fake-indexeddb` for the storage layer.

```bash
npm test
```

They cover drawing and folder storage, images and library, search and sorting,
slide ordering and presenter keys, autosave timing, theme selection, trash and
version history, the file format, backup round trips, folder sync (against an
in-memory folder), the database upgrade and small helpers.

## Roadmap

Ideas for future versions (these need a server, so they aren't in yet):

- [ ] Live collaboration and share links
- [ ] Optional cloud sync and accounts
- [ ] Comments
- [ ] AI features (text to diagram, wireframe to code)

Suggestions are welcome in the [issues](https://github.com/ejajahmad/sketchitch/issues).

## Contributing

Contributions of every size are welcome.

1. Fork the repository and create a branch: `git checkout -b my-change`
2. Make your change, keeping functions small and names clear
3. Add or update tests, then check everything passes:
   ```bash
   npm test && npm run lint && npm run build
   ```
4. Open a pull request describing what changed and why

For larger changes, please open an issue first to discuss the idea.

## Credits

- Drawing editor: [Excalidraw](https://github.com/excalidraw/excalidraw) (MIT).
  sketchitch.space is an independent project and is not affiliated with Excalidraw.
- Built with [Next.js](https://nextjs.org/), [React](https://react.dev/),
  [idb](https://github.com/jakearchibald/idb), [jsPDF](https://github.com/parallax/jsPDF)
  and [PptxGenJS](https://github.com/gitbrent/PptxGenJS).

## License

[MIT](LICENSE) © 2026 Ejaj Ahmad
