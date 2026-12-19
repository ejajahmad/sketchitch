// Content for the keyword landing pages: one per use case, the Mermaid page
// and the comparison pages. Plain text, so the FAQ answers can also go into
// FAQPage structured data.

import type { FaqItem } from "./faq";
import { routes } from "./routes";
import { TEMPLATE_GUIDES } from "./templateGuides";

export interface GuideSection {
  heading: string;
  paragraphs: string[];
  list?: string[];
}

export interface GuideStep {
  title: string;
  text: string;
}

export type GuideKind = "use-case" | "mermaid" | "comparison" | "template" | "mermaid-editor" | "landing";

export interface Guide {
  path: string;
  kind: GuideKind;
  /** Short title: the tab title (the layout adds the site name) and the breadcrumb label. */
  title: string;
  /** Meta description, 50–160 characters. */
  description: string;
  eyebrow: string;
  heading: string;
  lead: string;
  /** The button opens a new drawing from this template, or a blank canvas without one. */
  templateId?: string;
  /** Shows a hand-drawn picture of this template under the header. */
  previewTemplateId?: string;
  /** Shows the Mermaid editor, starting from this example (see lib/mermaid.ts). */
  mermaidExampleId?: string;
  ctaLabel: string;
  sections: GuideSection[];
  steps?: GuideStep[];
  faq: FaqItem[];
  /** Other guide pages worth reading next. */
  related: string[];
  /** When the copy last changed (YYYY-MM-DD). */
  lastModified: string;
}

const UPDATED = "2026-12-19";

export const USE_CASE_GUIDES: readonly Guide[] = [
  {
    path: routes.useCase("mind-map-maker"),
    kind: "use-case",
    title: "Free mind map maker",
    description:
      "Make mind maps online for free, with no sign-up. Press Tab and Enter to grow ideas, and the map lays itself out in a hand-drawn style.",
    eyebrow: "Mind maps",
    heading: "Free mind map maker that keeps up with your thinking",
    lead: "Brainstorm from one central idea and grow it with two keys. The map lays itself out as you type, so you never stop to drag boxes around.",
    templateId: "mind-map",
    ctaLabel: "Start a mind map",
    sections: [
      {
        heading: "Why make a mind map here",
        paragraphs: [
          "Most mind map tools make you click a plus button, then drag the new idea into place. Here, the keyboard does it. Select an idea and press Tab for a child or Enter for a sibling: the new idea is ready for typing straight away and the whole map re-arranges itself around it.",
          "Ideas on the same branch share a colour, so the structure stays easy to read even when the map grows large. And because it's a whiteboard underneath, you can add arrows between distant ideas, sketch next to a branch or drop in an image whenever words aren't enough.",
        ],
        list: [
          "Free, with no account and no limit on maps",
          "Hand-drawn look that feels like a whiteboard, not a form",
          "Works offline once installed, and drawings stay on your device",
          "Export to PNG or SVG, or present it frame by frame",
        ],
      },
      {
        heading: "What people use mind maps for",
        paragraphs: [
          "Brainstorming a project, planning an essay or a talk, taking notes in a lecture, breaking a big goal into tasks, or mapping what a team already knows before a workshop. A mind map is quick to start and quick to change, which makes it a good first step before a more formal plan.",
        ],
      },
      {
        heading: "Turn any shape into a mind map",
        paragraphs: [
          "You don't have to start from the template. Turn on Mind-map mode from the editor's menu and any shape becomes a central idea you can grow the same way. It's a handy way to explore one box of a bigger diagram without leaving the canvas.",
        ],
      },
    ],
    steps: [
      { title: "Open the mind map template", text: "It opens with a central idea and branches, ready to grow with Tab and Enter." },
      { title: "Type your central idea", text: "Double-click the middle shape and write the topic you're exploring." },
      { title: "Grow it with Tab and Enter", text: "Tab adds a child idea, Enter adds a sibling. Keep typing; the layout follows." },
      { title: "Share or present it", text: "Send a read-only link, export an image, or draw frames and present it." },
    ],
    faq: [
      {
        question: "Is this mind map maker really free?",
        answer:
          "Yes. There is no paid plan and no limit on the number of mind maps. The app is open source under the MIT license.",
      },
      {
        question: "Do I need to sign up to make a mind map?",
        answer:
          "No. The template opens straight away and saves in your browser. Sign in only if you want your maps on every device or want to edit together live.",
      },
      {
        question: "Can I export my mind map?",
        answer:
          "Yes. Export it as a PNG or SVG image, save it as an .excalidraw file, or put parts of it in frames and export them as PDF or PowerPoint slides.",
      },
    ],
    related: [routes.useCase("flowchart-maker"), routes.useCase("retrospective-board"), routes.excalidrawAlternative],
    lastModified: UPDATED,
  },
  {
    path: routes.useCase("flowchart-maker"),
    kind: "use-case",
    title: "Free flowchart maker",
    description:
      "Draw flowcharts online for free in a hand-drawn style. Start from a template, connect steps with arrows and tidy the layout in one click.",
    eyebrow: "Flowcharts",
    heading: "Free flowchart maker with a hand-drawn look",
    lead: "Map a process step by step, from a sign-up flow to an approval chain. Arrows stay attached, and Tidy up lines everything up when it gets messy.",
    templateId: "flowchart",
    ctaLabel: "Start a flowchart",
    sections: [
      {
        heading: "Flowcharts without the fiddly bits",
        paragraphs: [
          "Draw a shape with R for a rectangle or D for a diamond, then drag an arrow from one shape to the next. Arrows stay attached when you move things, so rearranging a process never breaks it.",
          "When the chart gets messy, click Tidy up. It arranges the shapes into neat layers that follow the arrows from top to bottom, keeps labels with their shapes and puts loose shapes in a grid underneath. If you don't like the result, undo puts everything back.",
        ],
        list: [
          "Start from a flowchart template with steps, a decision and a loop",
          "Paste Mermaid flowchart code and get editable shapes",
          "Free, with no sign-up and no limit on charts",
          "Export PNG, SVG, PDF or PowerPoint",
        ],
      },
      {
        heading: "Why a hand-drawn flowchart",
        paragraphs: [
          "A sketchy style tells people the process is still open for discussion. Reviewers comment on the steps instead of the fonts and colours, and it's quicker to draw a rough chart than a polished one. When the process settles, the same chart exports cleanly for docs and slides.",
        ],
      },
      {
        heading: "Already have the flow written down?",
        paragraphs: [
          "If you keep flowcharts as Mermaid code in a README or a wiki, paste the code onto the canvas. It becomes hand-drawn shapes and arrows you can keep editing by hand, which is much quicker than redrawing it.",
        ],
      },
    ],
    steps: [
      { title: "Open the flowchart template", text: "It starts with a start point, steps, a decision and a loop back." },
      { title: "Rename and add steps", text: "Double-click a shape to edit its label. Press R or D to add more shapes." },
      { title: "Connect them with arrows", text: "Press A and drag from one shape to another. Label an arrow by double-clicking it." },
      { title: "Tidy up and share", text: "Click Tidy up to line everything up, then share a link or export an image." },
    ],
    faq: [
      {
        question: "Is the flowchart maker free?",
        answer: "Yes, completely. There is no paid plan, no watermark on exports and no account needed.",
      },
      {
        question: "Can I make a flowchart from Mermaid code?",
        answer:
          "Yes. Paste Mermaid flowchart code onto the canvas, or write it in the Diagram from Mermaid dialog with a live preview, and it becomes shapes and arrows you can edit.",
      },
      {
        question: "Which shapes can I use?",
        answer:
          "Rectangles, diamonds for decisions, ellipses for start and end points, arrows, lines, text, freehand drawing and images. Each one can have its own colour, fill and stroke style.",
      },
    ],
    related: [routes.mermaidToExcalidraw, routes.useCase("architecture-diagram-tool"), routes.drawioAlternative],
    lastModified: UPDATED,
  },
  {
    path: routes.useCase("architecture-diagram-tool"),
    kind: "use-case",
    title: "Architecture diagram tool",
    description:
      "Sketch software architecture diagrams online: services, databases and queues in a hand-drawn style, ready for design docs and pull requests.",
    eyebrow: "Architecture diagrams",
    heading: "Architecture diagram tool for sketching systems",
    lead: "Sketch services, data stores and queues at the level of detail the conversation needs, then drop the diagram into a design doc or a pull request.",
    templateId: "architecture",
    ctaLabel: "Start an architecture diagram",
    sections: [
      {
        heading: "Built for system design conversations",
        paragraphs: [
          "Architecture diagrams are most useful early, while a design is still changing. A hand-drawn style says exactly that: this is how we think it works today. It invites questions instead of approval.",
          "Start from the architecture template, which has clients, services, data stores and queues already laid out, and change it to match your system. Arrows stay attached to the boxes, so moving a service around never breaks its connections.",
        ],
        list: [
          "Template with clients, services, data stores and queues",
          "Paste Mermaid flowcharts, sequence or class diagrams and keep editing",
          "Share a read-only link or embed code for docs and wikis",
          "Draw it together live with your team",
        ],
      },
      {
        heading: "Diagrams that live next to your code",
        paragraphs: [
          "Save the drawing as an open .excalidraw file and commit it next to the code it describes, or export an SVG for your README. A share link carries the whole drawing inside the link itself, so you can paste it into a pull request without uploading anything.",
          "For design docs and wikis, the embed code gives readers a diagram they can pan and zoom instead of a flat screenshot.",
        ],
      },
      {
        heading: "System design interviews and reviews",
        paragraphs: [
          "The canvas never runs out of room and the keyboard shortcuts keep you quick, which makes it a good fit for practising system design or walking a reviewer through a change. Put each part of the walkthrough in a frame and present it as slides.",
        ],
      },
    ],
    steps: [
      { title: "Open the architecture template", text: "Clients, services, data stores and queues are already in place." },
      { title: "Shape it to your system", text: "Rename the boxes, add or remove services and redraw the arrows." },
      { title: "Add detail where it matters", text: "Use colours for ownership or zones, and text notes for protocols." },
      { title: "Share it with the team", text: "Paste a link into a pull request, embed it in a doc or present it." },
    ],
    faq: [
      {
        question: "Can I include architecture diagrams in GitHub or docs?",
        answer:
          "Yes. Export an SVG or PNG for a README, save an .excalidraw file next to your code, or copy the embed code into a wiki or blog.",
      },
      {
        question: "Can my team edit the diagram together?",
        answer:
          "Yes. Start live collaboration from the Share menu. Everyone who joins signs in, and you see each other's edits and cursors as they happen.",
      },
      {
        question: "Can I turn code into an architecture diagram?",
        answer:
          "If you have Mermaid code, paste it onto the canvas. Flowcharts, sequence diagrams and class diagrams become hand-drawn shapes you can rearrange.",
      },
    ],
    related: [routes.useCase("flowchart-maker"), routes.mermaidToExcalidraw, routes.drawioAlternative],
    lastModified: UPDATED,
  },
  {
    path: routes.useCase("wireframe-tool"),
    kind: "use-case",
    title: "Free wireframe tool",
    description:
      "Sketch low-fidelity wireframes online for free. Browser and phone frames plus common UI parts, in a hand-drawn style that keeps feedback on the idea.",
    eyebrow: "Wireframes",
    heading: "Free wireframe tool for quick, low-fidelity sketches",
    lead: "Rough out screens before anyone opens a design tool. The hand-drawn look keeps feedback on the flow and the content, not the pixels.",
    templateId: "wireframe",
    ctaLabel: "Start a wireframe",
    sections: [
      {
        heading: "Low fidelity on purpose",
        paragraphs: [
          "A polished mock-up invites comments about colours and fonts. A sketch invites comments about what the screen should do. That's why many teams start with low-fidelity wireframes and only move to a design tool once the flow is agreed.",
          "The wireframe kit template gives you browser and phone frames along with common interface parts such as buttons, inputs, navigation bars and cards. Copy the pieces you need and arrange them into screens.",
        ],
        list: [
          "Browser and phone frames with common UI parts",
          "One frame per screen, so a flow reads left to right",
          "Present the screens as a clickable-feeling slideshow",
          "Free, with no sign-up",
        ],
      },
      {
        heading: "From one screen to a whole flow",
        paragraphs: [
          "Put each screen in its own frame and connect them with arrows to show how someone moves through the product. Frames double as slides, so you can walk stakeholders through the flow in order, with speaker notes and a laser pointer.",
        ],
      },
    ],
    steps: [
      { title: "Open the wireframe kit", text: "Browser and phone frames and common parts are ready to copy." },
      { title: "Lay out the first screen", text: "Copy parts into a frame and add your real headings and labels." },
      { title: "Add the next screens", text: "Duplicate the frame for each step and connect them with arrows." },
      { title: "Walk people through it", text: "Click Present to show the screens in order, or share a link." },
    ],
    faq: [
      {
        question: "Is this good enough for high-fidelity designs?",
        answer:
          "It's built for low-fidelity wireframes and flows. When the flow is agreed, move to a dedicated design tool for pixel-perfect screens.",
      },
      {
        question: "Can I add my own images or screenshots?",
        answer: "Yes. Drop or paste images onto the canvas and sketch on top of them.",
      },
      {
        question: "Can I share wireframes with people who don't have an account?",
        answer:
          "Yes. A share link opens a read-only copy for anyone, and the single-file viewer is one .html file that opens in any browser.",
      },
    ],
    related: [routes.useCase("flowchart-maker"), routes.miroAlternative, routes.excalidrawAlternative],
    lastModified: UPDATED,
  },
  {
    path: routes.useCase("retrospective-board"),
    kind: "use-case",
    title: "Free retrospective board",
    description:
      "Run team retros on a free online retro board: what went well, what to improve, ideas and actions, on sticky notes everyone can edit live.",
    eyebrow: "Retros",
    heading: "Free retrospective board for team retros",
    lead: "Collect what went well, what didn't and what to try next on sticky notes the whole team can see, then leave with clear actions.",
    templateId: "retro",
    ctaLabel: "Start a retro board",
    sections: [
      {
        heading: "A retro board without the setup",
        paragraphs: [
          "The retro template opens with four columns: went well, to improve, ideas, and actions. Everyone adds sticky notes, then you group similar notes together and agree on what to change before the next sprint.",
          "Start live collaboration from the Share menu and the whole team can add notes at the same time, seeing each other's cursors as they go. Or run it on a shared screen and send a link to the finished board afterwards.",
        ],
        list: [
          "Four-column retro template ready to use",
          "Live collaboration with cursors, for remote teams",
          "Free, with no limit on boards",
          "Kanban, SWOT and user journey templates for follow-up work",
        ],
      },
      {
        heading: "Make the actions stick",
        paragraphs: [
          "Retros fail when actions are forgotten. Move the agreed actions onto the kanban template for the next sprint, or keep each retro in a folder so you can look back at what changed over time.",
        ],
      },
    ],
    steps: [
      { title: "Open the retro template", text: "Four columns: went well, to improve, ideas and actions." },
      { title: "Invite the team", text: "Start live collaboration from Share, or present from a shared screen." },
      { title: "Add and group notes", text: "Everyone adds sticky notes, then group similar ones together." },
      { title: "Agree on actions", text: "Write clear next steps in the actions column and share the board." },
    ],
    faq: [
      {
        question: "Can remote teams use it at the same time?",
        answer:
          "Yes. Start live collaboration and invite people by email, or let anyone with the link join. Everyone needs to sign in, so you always know who is adding notes.",
      },
      {
        question: "Is the retro board free?",
        answer: "Yes. Every feature is free, including live collaboration, and there's no limit on the number of boards.",
      },
      {
        question: "What other formats can I run?",
        answer:
          "Change the column headings to run start, stop, continue or any format you like. There are also kanban, SWOT and user journey templates.",
      },
    ],
    related: [routes.useCase("mind-map-maker"), routes.miroAlternative, routes.useCase("wireframe-tool")],
    lastModified: UPDATED,
  },
];

export const MERMAID_GUIDE: Guide = {
  path: routes.mermaidToExcalidraw,
  kind: "mermaid",
  title: "Mermaid to Excalidraw",
  description:
    "Turn Mermaid code into an editable hand-drawn Excalidraw diagram. Paste flowcharts, sequence and class diagrams and keep editing them by hand.",
  eyebrow: "Mermaid diagrams",
  heading: "Turn Mermaid code into hand-drawn diagrams",
  lead: "Paste Mermaid code and get an Excalidraw-style diagram you can keep editing by hand. Flowcharts, sequence diagrams and class diagrams become real shapes and arrows.",
  ctaLabel: "Open the canvas and paste your code",
  sections: [
    {
      heading: "Why convert Mermaid to a hand-drawn diagram",
      paragraphs: [
        "Mermaid is a great way to write diagrams as text, but the layout is fixed by the renderer. As soon as you want to move one box, add a note or explain a step on a call, you're fighting the code.",
        "Converting the code into shapes on a whiteboard gives you both: write the structure quickly as code, then rearrange it, annotate it and present it by hand. The result is saved as an open .excalidraw file.",
      ],
    },
    {
      heading: "Which Mermaid diagrams work",
      paragraphs: [
        "Flowcharts, sequence diagrams and class diagrams become editable shapes and arrows. Other diagram types, such as entity-relationship diagrams and Gantt charts, are added as a picture you can place and annotate.",
      ],
      list: [
        "Flowcharts (graph and flowchart): editable shapes and arrows",
        "Sequence diagrams: editable",
        "Class diagrams: editable",
        "Entity-relationship, Gantt and other types: added as a picture",
      ],
    },
    {
      heading: "Two ways in",
      paragraphs: [
        "Paste it: copy Mermaid code and paste it straight onto the canvas. A Markdown code block that starts with ```mermaid works too, so you can copy one from a README without cleaning it up.",
        "Write it: choose Diagram from Mermaid from the editor's menu. Start from an example, edit the code while the preview updates, then click Insert or press Ctrl or Cmd and Enter. If the code has a mistake, the dialog tells you which line to check.",
      ],
    },
  ],
  steps: [
    { title: "Copy your Mermaid code", text: "From a README, a wiki or your editor. A fenced ```mermaid block is fine." },
    { title: "Open the canvas", text: "No sign-up. A blank drawing opens straight away." },
    { title: "Paste it", text: "Press Ctrl or Cmd and V. The diagram appears as hand-drawn shapes." },
    { title: "Edit it by hand", text: "Move boxes, restyle them, add notes, then tidy up, share or export." },
  ],
  faq: [
    {
      question: "Is converting Mermaid to Excalidraw free?",
      answer: "Yes. It's built in and free, with no account needed. The code is converted in your browser.",
    },
    {
      question: "Can I edit the diagram after converting it?",
      answer:
        "Yes. Flowcharts, sequence diagrams and class diagrams become normal shapes and arrows, so you can move, restyle, relabel and connect them like anything else you draw.",
    },
    {
      question: "Can I export the result back to an image?",
      answer:
        "Yes. Export PNG or SVG images, save an .excalidraw file, or present the diagram as slides and export PDF or PowerPoint.",
    },
    {
      question: "What happens if my Mermaid code has an error?",
      answer: "The Mermaid dialog opens with your code and tells you which line to check, so you can fix it and insert again.",
    },
  ],
  related: [routes.useCase("flowchart-maker"), routes.useCase("architecture-diagram-tool"), routes.excalidrawAlternative],
  lastModified: UPDATED,
};

export const COMPARISON_GUIDES: readonly Guide[] = [
  {
    path: routes.excalidrawAlternative,
    kind: "comparison",
    title: "Excalidraw alternative",
    description:
      "Looking for an Excalidraw alternative? sketchitch.space uses the same open-source editor and adds folders, templates, slides, Mermaid and sync.",
    eyebrow: "Compare",
    heading: "An Excalidraw alternative built on the same editor",
    lead: "If you like Excalidraw's hand-drawn style but want to keep many drawings organised, present them and start from templates, this is built for you.",
    ctaLabel: "Try it free, no sign-up",
    sections: [
      {
        heading: "Same editor, more around it",
        paragraphs: [
          "sketchitch.space is built on the open-source Excalidraw editor, so drawing feels exactly the same: the same tools, the same shortcuts and the same .excalidraw file format. What changes is everything around the canvas.",
        ],
        list: [
          "Many drawings, not one: a home page with previews, folders, search and a trash",
          "Eight templates: flowchart, mind map, kanban, user journey, retro, SWOT, wireframe and architecture",
          "Slides: every frame is a slide, with speaker notes, a timer, a laser pointer and a presenter view",
          "Exports to PDF, PowerPoint, GIF and video, as well as PNG and SVG",
          "Mind-map mode with Tab and Enter, and Tidy up for messy diagrams",
          "Version history, backups and syncing to a folder on your computer",
          "Optional sign-in to sync drawings across devices and draw together live",
        ],
      },
      {
        heading: "Your files move freely",
        paragraphs: [
          "Because both use the .excalidraw format, you can open your existing Excalidraw files here and save drawings back as .excalidraw files to open anywhere that supports the format. Nothing locks you in.",
        ],
      },
      {
        heading: "When Excalidraw might suit you better",
        paragraphs: [
          "If you only ever need one quick sketch at a time and want to share a live session with no sign-in, the original Excalidraw is excellent. Live collaboration here asks everyone to sign in, so you always know who is drawing.",
        ],
      },
    ],
    faq: [
      {
        question: "Is sketchitch.space affiliated with Excalidraw?",
        answer:
          "No. It's an independent, open-source app built on the MIT-licensed Excalidraw editor. Credit for the editor goes to the Excalidraw project.",
      },
      {
        question: "Can I open my existing .excalidraw files?",
        answer: "Yes. Open them from the menu or from the Your drawings page, and save drawings back as .excalidraw files.",
      },
      {
        question: "Is it free?",
        answer: "Yes. Every feature is free and the code is open source under the MIT license.",
      },
    ],
    related: [routes.mermaidToExcalidraw, routes.miroAlternative, routes.drawioAlternative],
    lastModified: UPDATED,
  },
  {
    path: routes.miroAlternative,
    kind: "comparison",
    title: "Free Miro alternative",
    description:
      "A free Miro alternative for sketching diagrams, mind maps and retros. No sign-up, works offline, with live collaboration when you need it.",
    eyebrow: "Compare",
    heading: "A free Miro alternative for quick, hand-drawn thinking",
    lead: "Miro is a big collaboration platform. If you mostly need a fast whiteboard for diagrams, mind maps and retros, a lighter tool may serve you better.",
    ctaLabel: "Try it free, no sign-up",
    sections: [
      {
        heading: "Where a lighter whiteboard wins",
        paragraphs: [
          "Miro is built for whole organisations: large template libraries, integrations and workspace management. That power comes with accounts, plans and a fair amount of interface. Many sketches don't need any of it.",
          "sketchitch.space opens straight onto a canvas with no sign-up. Drawings save in your browser, it works offline once installed, and every feature is free.",
        ],
        list: [
          "No account needed to draw, save or share",
          "Free, with no limit on boards",
          "Hand-drawn style that keeps discussions open",
          "Works offline once installed",
          "Live collaboration with cursors when you sign in",
          "Templates for retros, kanban, SWOT, user journeys and more",
        ],
      },
      {
        heading: "Present right from the board",
        paragraphs: [
          "Draw frames around the parts you want to show and click Present. You get speaker notes, a timer, a laser pointer and a presenter view on a second screen, and you can export the slides as PDF or PowerPoint.",
        ],
      },
      {
        heading: "When Miro might suit you better",
        paragraphs: [
          "If your team depends on deep integrations, admin controls, or very large workshops with voting and timers built into the board, Miro's platform features are hard to replace. For everyday sketching, retros and diagrams, a lighter tool is often quicker.",
        ],
      },
    ],
    faq: [
      {
        question: "Is sketchitch.space really free?",
        answer: "Yes. There is no paid plan. Every feature, including live collaboration, is free and the code is open source.",
      },
      {
        question: "Can my team collaborate in real time?",
        answer:
          "Yes. Start live collaboration from Share and invite people by email or with a link. Everyone signs in and sees each other's edits and cursors.",
      },
      {
        question: "Where are my boards stored?",
        answer:
          "Without an account, in your browser on your device. Sign in to sync them to your account and open them on every device.",
      },
    ],
    related: [routes.useCase("retrospective-board"), routes.useCase("mind-map-maker"), routes.excalidrawAlternative],
    lastModified: UPDATED,
  },
  {
    path: routes.drawioAlternative,
    kind: "comparison",
    title: "draw.io alternative",
    description:
      "A draw.io alternative for hand-drawn diagrams. Sketch flowcharts and architecture diagrams fast, paste Mermaid code and present from the canvas.",
    eyebrow: "Compare",
    heading: "A draw.io alternative for sketching diagrams fast",
    lead: "draw.io is built for precise, formal diagrams. When you want to think out loud with a quick sketch instead, a hand-drawn whiteboard gets you there faster.",
    ctaLabel: "Try it free, no sign-up",
    sections: [
      {
        heading: "Sketch first, formalise later",
        paragraphs: [
          "draw.io (diagrams.net) shines when you need exact alignment and large libraries of standard shapes. Early in a design, though, that precision slows you down. A hand-drawn diagram is quicker to draw and tells everyone the idea is still open.",
          "Here, a handful of shortcuts covers most diagrams: R for rectangles, D for diamonds, A for arrows, T for text. Arrows stay attached, and Tidy up arranges a messy diagram into neat layers in one click.",
        ],
        list: [
          "Hand-drawn style by default",
          "Flowchart and architecture templates",
          "Paste Mermaid code to get editable shapes",
          "Present diagrams as slides with notes and a timer",
          "Live collaboration with cursors when you sign in",
          "Open .excalidraw files, plus PNG, SVG, PDF and PowerPoint export",
        ],
      },
      {
        heading: "Diagrams that travel",
        paragraphs: [
          "Share a read-only link that carries the drawing inside it, embed a diagram readers can pan and zoom, or download a single .html file that opens in any browser with nothing to install.",
        ],
      },
      {
        heading: "When draw.io might suit you better",
        paragraphs: [
          "If you need formal notations with official shape sets, such as detailed network or cloud-provider icons, or pixel-exact layouts for documentation, draw.io's libraries are hard to beat. For quick sketches and discussions, a whiteboard is usually faster.",
        ],
      },
    ],
    faq: [
      {
        question: "Can I import draw.io files?",
        answer:
          "Not directly. If your diagram is also written as Mermaid code, paste the code onto the canvas to get editable hand-drawn shapes.",
      },
      {
        question: "Is it free?",
        answer: "Yes. Every feature is free, with no sign-up, and the code is open source under the MIT license.",
      },
      {
        question: "Can I use it offline?",
        answer: "Yes. Install it from your browser and it opens in its own window and works without an internet connection.",
      },
    ],
    related: [routes.useCase("flowchart-maker"), routes.useCase("architecture-diagram-tool"), routes.mermaidToExcalidraw],
    lastModified: UPDATED,
  },
];

function mermaidEditorGuide(input: {
  path: string;
  exampleId: string;
  title: string;
  description: string;
  heading: string;
  lead: string;
  about: string[];
  syntax: string[];
  faq: FaqItem[];
  related: string[];
}): Guide {
  return {
    path: input.path,
    kind: "mermaid-editor",
    title: input.title,
    description: input.description,
    eyebrow: "Mermaid live editor",
    heading: input.heading,
    lead: input.lead,
    mermaidExampleId: input.exampleId,
    ctaLabel: "Open a blank canvas",
    sections: [
      { heading: "How it works", paragraphs: input.about },
      { heading: "Syntax cheat sheet", paragraphs: [], list: input.syntax },
      {
        heading: "Why edit Mermaid here",
        paragraphs: [
          "Most Mermaid editors stop at a picture. Here you can switch the preview to a hand-drawn style, download SVG or PNG, copy a link that carries your code, or open the diagram on the whiteboard to move boxes, add notes and present it.",
          "Everything runs in your browser. Your code isn't uploaded anywhere, and a shared link keeps the code inside the link itself.",
        ],
      },
    ],
    faq: [
      ...input.faq,
      {
        question: "Is this Mermaid editor free?",
        answer: "Yes. It's free, with no sign-up, and the whole app is open source under the MIT license.",
      },
      {
        question: "Is my code uploaded anywhere?",
        answer:
          "No. Diagrams are drawn in your browser. If you copy a link, the code travels inside the link after the #, which browsers never send to a server.",
      },
    ],
    related: input.related,
    lastModified: UPDATED,
  };
}

export const MERMAID_EDITOR_GUIDES: readonly Guide[] = [
  mermaidEditorGuide({
    path: routes.mermaidLiveEditor,
    exampleId: "flowchart",
    title: "Mermaid live editor",
    description:
      "Free Mermaid live editor: write Mermaid code and see the diagram update as you type, in classic or hand-drawn style. Export SVG or PNG.",
    heading: "Mermaid live editor",
    lead: "Write Mermaid code on the left and watch the diagram draw itself on the right, in the classic style or by hand. Export it, share a link, or keep editing it on a whiteboard.",
    about: [
      "Type or paste Mermaid code and the preview updates as soon as you pause. Pick an example to start from: flowchart, sequence, class, entity-relationship or Gantt.",
      "If the code has a mistake, the editor tells you which line to check instead of showing a blank space.",
    ],
    syntax: [
      "flowchart TD starts a top-down flowchart; use LR for left to right.",
      "A[Text] is a box, B{Text} a decision, C([Text]) a rounded start or end.",
      "A --> B draws an arrow; A -->|label| B adds a label to it.",
      "%% starts a comment line.",
    ],
    faq: [
      {
        question: "Which Mermaid diagrams does the editor support?",
        answer:
          "All of them, including flowcharts, sequence, class, state, entity-relationship, Gantt, pie and mind map diagrams. Flowcharts, sequence and class diagrams can also become editable hand-drawn shapes.",
      },
    ],
    related: [routes.mermaidToExcalidraw, routes.mermaidEditorFor("sequence-diagram"), routes.mermaidEditorFor("er-diagram")],
  }),
  mermaidEditorGuide({
    path: routes.mermaidEditorFor("sequence-diagram"),
    exampleId: "sequence",
    title: "Mermaid sequence diagram editor",
    description:
      "Write Mermaid sequence diagrams online and see them update live. Messages, replies and participants, exported as SVG or PNG, free.",
    heading: "Mermaid sequence diagram editor",
    lead: "Show how people and systems talk to each other, message by message. Write the steps as Mermaid code and the diagram draws itself.",
    about: [
      "A sequence diagram lists participants across the top and the messages between them from top to bottom, so you can follow a request from start to finish.",
      "Start from the example, a payment flow between a user, an app and an API, and change the participants and messages to match your system.",
    ],
    syntax: [
      "sequenceDiagram starts the diagram.",
      "participant API declares a participant (optional, but sets the order).",
      "A->>B: Text is a message; A-->>B: Text is a reply (dashed).",
      "Note over A,B: Text adds a note across participants.",
      "loop, alt and opt blocks group messages, ending with end.",
    ],
    faq: [
      {
        question: "Can I turn a sequence diagram into editable shapes?",
        answer:
          "Yes. Click Edit on canvas and it opens on the whiteboard as hand-drawn shapes and arrows you can move, restyle and annotate.",
      },
    ],
    related: [routes.mermaidLiveEditor, routes.mermaidEditorFor("class-diagram"), routes.useCase("architecture-diagram-tool")],
  }),
  mermaidEditorGuide({
    path: routes.mermaidEditorFor("er-diagram"),
    exampleId: "er",
    title: "ER diagram tool (Mermaid)",
    description:
      "Free online ER diagram tool: write entity-relationship diagrams in Mermaid and see tables and relationships update live. Export SVG or PNG.",
    heading: "ER diagram tool with live Mermaid preview",
    lead: "Describe your tables and how they relate in a few lines of Mermaid, and get an entity-relationship diagram you can export or share.",
    about: [
      "An entity-relationship diagram shows the tables in a database, their columns and how they connect: one customer has many orders, each order has many items.",
      "Writing it as code keeps it easy to change and easy to keep in version control. Start from the example and rename the entities.",
    ],
    syntax: [
      "erDiagram starts the diagram.",
      "CUSTOMER ||--o{ ORDER : places means one customer places zero or more orders.",
      "|| is exactly one, |o is zero or one, }o is zero or more, }| is one or more.",
      "Add columns in braces: CUSTOMER { string name  int id PK }.",
    ],
    faq: [
      {
        question: "Can I edit the ER diagram by hand?",
        answer:
          "ER diagrams are added to the whiteboard as a picture you can place, annotate and present. To change the tables, edit the code and insert it again.",
      },
    ],
    related: [routes.mermaidLiveEditor, routes.mermaidEditorFor("class-diagram"), routes.useCase("architecture-diagram-tool")],
  }),
  mermaidEditorGuide({
    path: routes.mermaidEditorFor("class-diagram"),
    exampleId: "class",
    title: "Mermaid class diagram editor",
    description:
      "Write UML class diagrams in Mermaid and preview them live: classes, fields, methods and relationships. Free, with SVG and PNG export.",
    heading: "Mermaid class diagram editor",
    lead: "Sketch the classes in your code, their fields and methods, and how they relate, using a few lines of Mermaid.",
    about: [
      "A class diagram is a UML diagram of the types in a program: what each class holds, what it can do and how classes depend on each other.",
      "Start from the example and add your own classes. Class diagrams can also become editable hand-drawn shapes on the whiteboard.",
    ],
    syntax: [
      "classDiagram starts the diagram.",
      "class Name { +String field  +method() } declares a class.",
      "A <|-- B means B inherits from A; A --> B is an association.",
      "Add numbers in quotes for multiplicity: A \"1\" --> \"*\" B.",
    ],
    faq: [
      {
        question: "Can I turn the class diagram into editable shapes?",
        answer: "Yes. Click Edit on canvas and each class becomes shapes you can move, restyle and annotate.",
      },
    ],
    related: [routes.mermaidLiveEditor, routes.mermaidEditorFor("sequence-diagram"), routes.mermaidEditorFor("er-diagram")],
  }),
  mermaidEditorGuide({
    path: routes.mermaidEditorFor("gantt-chart"),
    exampleId: "gantt",
    title: "Mermaid Gantt chart editor",
    description:
      "Write Gantt charts as Mermaid code and preview them live: tasks, sections, dates and durations. Free online, with SVG and PNG export.",
    heading: "Mermaid Gantt chart editor",
    lead: "Plan a project timeline in plain text: list tasks with dates or durations and the Gantt chart draws itself.",
    about: [
      "Mermaid Gantt charts turn a list of tasks into bars on a timeline. Tasks can start on a date or after another task, so the chart updates when you change a duration.",
      "Prefer to draw the bars yourself? The hand-drawn Gantt chart template is a quicker fit for planning conversations.",
    ],
    syntax: [
      "gantt starts the chart; dateFormat YYYY-MM-DD sets how dates are written.",
      "section Name groups tasks.",
      "Task name :a1, 2026-01-05, 7d starts on a date and lasts 7 days.",
      "Next task :after a1, 5d starts when task a1 ends.",
    ],
    faq: [
      {
        question: "Can I edit the Gantt chart on the whiteboard?",
        answer:
          "Mermaid Gantt charts are added to the whiteboard as a picture. For bars you can drag, start from the Gantt chart template instead.",
      },
    ],
    related: [routes.template("gantt-chart"), routes.mermaidLiveEditor, routes.template("kanban-board")],
  }),
];

export const DRAWING_BOARD_GUIDE: Guide = {
  path: routes.onlineDrawingBoard,
  kind: "landing",
  title: "Online drawing board",
  description:
    "A free online drawing board that opens instantly: sketch, doodle and draw diagrams in your browser. No sign-up, works offline.",
  eyebrow: "Drawing board",
  heading: "Free online drawing board",
  lead: "A blank board that opens instantly in your browser. Sketch, doodle, write and draw diagrams with a mouse, a trackpad, a pen or a finger.",
  ctaLabel: "Open the drawing board",
  sections: [
    {
      heading: "Just start drawing",
      paragraphs: [
        "There's nothing to sign up for and nothing to install. The board opens straight away and never runs out of room: scroll to move around and pinch or hold Ctrl to zoom.",
        "Draw freehand with P, or use shapes, arrows and text when you want things neat. Everything you draw saves itself as you go.",
      ],
      list: [
        "Freehand pen, shapes, arrows, lines and text",
        "Colours, fills and stroke styles",
        "Images you can drop or paste and draw over",
        "Works with a mouse, a trackpad, a pen or touch",
      ],
    },
    {
      heading: "More than a scratchpad",
      paragraphs: [
        "When a doodle turns into an idea, the same board grows with it. Start from templates for flowcharts, mind maps and kanban boards, present frames as slides, or invite others to draw with you live.",
      ],
    },
    {
      heading: "Your drawings stay yours",
      paragraphs: [
        "Without an account, drawings are kept in your browser on your device, and the board works offline once installed. Export PNG or SVG images, or save a file you can open again later.",
      ],
    },
  ],
  steps: [
    { title: "Open the board", text: "A blank canvas opens straight away." },
    { title: "Pick a tool", text: "P for the pen, R for rectangles, A for arrows, T for text, E for the eraser." },
    { title: "Draw", text: "Drag to draw. Hold Space and drag to move around, or pinch to zoom." },
    { title: "Save or share", text: "It saves itself. Export an image or share a read-only link when you're done." },
  ],
  faq: [
    {
      question: "Is the drawing board free?",
      answer: "Yes. It's free, with no sign-up and no limit on drawings.",
    },
    {
      question: "Can I draw with a stylus or on a tablet?",
      answer: "Yes. It works with pens and touch screens as well as a mouse or trackpad.",
    },
    {
      question: "Can I draw with friends?",
      answer:
        "Yes. Start live collaboration from Share. Everyone signs in and sees each other's drawing and cursors as they happen.",
    },
  ],
  related: [routes.template("mind-map"), routes.useCase("mind-map-maker"), routes.miroAlternative],
  lastModified: UPDATED,
};

export const ALL_GUIDES: readonly Guide[] = [
  ...USE_CASE_GUIDES,
  MERMAID_GUIDE,
  ...COMPARISON_GUIDES,
  ...TEMPLATE_GUIDES,
  ...MERMAID_EDITOR_GUIDES,
  DRAWING_BOARD_GUIDE,
];

export function findGuide(path: string): Guide | undefined {
  return ALL_GUIDES.find((guide) => guide.path === path);
}

/** The last part of a use-case page's path, for its dynamic route. */
export function useCaseSlug(guide: Guide): string {
  return guide.path.split("/").pop() ?? "";
}
