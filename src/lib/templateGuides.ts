// The template gallery: one page per template, each aimed at "<name> template"
// searches. Built from a short description of each template plus shared steps
// and questions, so every page explains its template without repeating itself.

import type { FaqItem } from "./faq";
import type { Guide } from "./guides";
import { routes } from "./routes";

interface TemplatePageInput {
  slug: string;
  templateId: string;
  /** What people search for, e.g. "Flowchart template". */
  title: string;
  description: string;
  heading: string;
  lead: string;
  about: string[];
  inside: string[];
  tips: string[];
  faq: FaqItem[];
  related: string[];
}

const UPDATED = "2026-12-19";

function templateGuide(input: TemplatePageInput): Guide {
  const name = input.title.replace(/ template$/i, "").toLowerCase();
  return {
    path: routes.template(input.slug),
    kind: "template",
    title: input.title,
    description: input.description,
    eyebrow: "Free template",
    heading: input.heading,
    lead: input.lead,
    templateId: input.templateId,
    previewTemplateId: input.templateId,
    ctaLabel: "Open this template",
    sections: [
      { heading: `About this ${name} template`, paragraphs: input.about },
      { heading: "What's inside", paragraphs: [], list: input.inside },
      { heading: "Tips", paragraphs: [], list: input.tips },
    ],
    steps: [
      { title: "Open the template", text: "It opens as a new drawing in your browser. No sign-up, nothing to install." },
      { title: "Make it yours", text: "Double-click any shape to change its text, and drag things around. Every part is editable." },
      {
        title: "Share or present it",
        text: "Send a read-only link, embed it in a doc, export PNG, SVG or PDF, or present it as slides.",
      },
    ],
    faq: [
      ...input.faq,
      {
        question: `Is this ${name} template free?`,
        answer:
          "Yes. Every template is free, with no account and no watermark. The app is open source under the MIT license.",
      },
      {
        question: "Can I download or export it?",
        answer:
          "Yes. Export it as a PNG or SVG image, save it as an .excalidraw file, or put parts of it in frames and export PDF or PowerPoint slides.",
      },
    ],
    related: input.related,
    lastModified: UPDATED,
  };
}

export const TEMPLATE_GUIDES: readonly Guide[] = [
  templateGuide({
    slug: "flowchart",
    templateId: "flowchart",
    title: "Flowchart template",
    description:
      "Free flowchart template with a start, steps, a decision and a loop. Open it in your browser, edit every shape and export PNG, SVG or PDF.",
    heading: "Free flowchart template",
    lead: "A ready-made process with a start, steps, a yes/no decision and a loop back. Change the labels and you have a flowchart in minutes.",
    about: [
      "Most flowcharts follow the same pattern: something starts, a few steps happen, a decision splits the path and one branch loops back until it works. This template has exactly that, so you only need to rename the steps.",
      "Arrows stay attached to the shapes, so you can move steps around without redrawing anything. When it gets messy, Tidy up arranges it into neat layers.",
    ],
    inside: [
      "Start and end points as ellipses",
      "Process steps as rectangles",
      "A decision diamond with labelled Yes and No arrows",
      "A loop back from a fix to an earlier step",
    ],
    tips: [
      "Press R for a new step or D for a decision, then A to draw an arrow.",
      "Keep one verb per step: \"Send invoice\", not \"Invoice\".",
      "Already have the flow as Mermaid code? Paste it onto the canvas instead.",
    ],
    faq: [
      {
        question: "What shapes does a flowchart use?",
        answer:
          "Ovals for start and end, rectangles for steps, diamonds for decisions and arrows for the order. This template uses all four.",
      },
    ],
    related: [routes.useCase("flowchart-maker"), routes.mermaidLiveEditor, routes.template("concept-map")],
  }),
  templateGuide({
    slug: "mind-map",
    templateId: "mind-map",
    title: "Mind map template",
    description:
      "Free mind map template with a central idea and four branches. Press Tab and Enter to grow it; the map lays itself out as you type.",
    heading: "Free mind map template",
    lead: "A central idea with four colour-coded branches, ready to grow with two keys: Tab for a child idea, Enter for a sibling.",
    about: [
      "This mind map starts with a project plan in the middle and branches for goals, people, risks and ideas. Replace the words with your own topic and keep going.",
      "Every idea in it is a mind-map idea, so the map lays itself out each time you press Tab or Enter, and each branch keeps its own colour.",
    ],
    inside: [
      "A central idea and four branches",
      "Two ideas under each branch",
      "A colour per branch",
      "Ideas that grow with Tab and Enter",
    ],
    tips: [
      "Select an idea and press Tab for a child, Enter for a sibling.",
      "Use single words or short phrases; detail belongs further out.",
      "Draw arrows between distant ideas to show links across branches.",
    ],
    faq: [
      {
        question: "How do I add more branches?",
        answer: "Select the central idea and press Tab. A new branch appears with its own colour, ready for typing.",
      },
    ],
    related: [routes.useCase("mind-map-maker"), routes.template("concept-map"), routes.template("swot-analysis")],
  }),
  templateGuide({
    slug: "org-chart",
    templateId: "org-chart",
    title: "Org chart template",
    description:
      "Free org chart template: a leader, three teams and their people. Edit names and roles, add people and export it for slides or your wiki.",
    heading: "Free org chart template",
    lead: "Show who works where: a leader, three team heads and the people on each team, connected so the structure is clear at a glance.",
    about: [
      "An org chart answers two questions quickly: who leads what, and who to ask. This template has a leader, three teams and two people in each, with arrows showing who reports to whom.",
      "Each box holds a name and a role on two lines. Copy a box to add a person; arrows stay attached when you move people between teams.",
    ],
    inside: [
      "A leader at the top",
      "Three team heads, each in its own colour",
      "Two people per team",
      "Reporting lines as attached arrows",
    ],
    tips: [
      "Put the name on the first line and the role on the second.",
      "Use one colour per team so departments stand out.",
      "For a big company, make one chart per department and link them.",
    ],
    faq: [
      {
        question: "Can I add photos to the org chart?",
        answer: "Yes. Drop or paste a photo onto the canvas and place it next to or inside a person's box.",
      },
    ],
    related: [routes.template("mind-map"), routes.template("concept-map"), routes.useCase("architecture-diagram-tool")],
  }),
  templateGuide({
    slug: "kanban-board",
    templateId: "kanban",
    title: "Kanban board template",
    description:
      "Free kanban board template with To do, In progress and Done columns and sticky-note cards. Open it in your browser and plan your work.",
    heading: "Free kanban board template",
    lead: "Three columns and sticky-note cards: the simplest way to see what's waiting, what's moving and what's finished.",
    about: [
      "Kanban keeps work visible. Each card is a task, and it moves from left to right as it progresses. This board has To do, In progress and Done columns with a few example cards.",
      "Because it's a whiteboard, you can add notes, arrows and sketches next to cards, which a ticket tracker can't do. It's ideal for personal planning, small teams and workshops.",
    ],
    inside: ["To do, In progress and Done columns", "Sticky-note cards you can copy", "Colour-coded column headings"],
    tips: [
      "Limit how many cards sit in In progress at once; it keeps work flowing.",
      "Copy a card with Ctrl or Cmd and D, then edit its text.",
      "Add a Blocked column if work often waits on others.",
    ],
    faq: [
      {
        question: "Can my team use the board together?",
        answer:
          "Yes. Start live collaboration from Share, and everyone who signs in sees each other's cards and cursors move in real time.",
      },
    ],
    related: [routes.template("retrospective"), routes.template("gantt-chart"), routes.miroAlternative],
  }),
  templateGuide({
    slug: "retrospective",
    templateId: "retro",
    title: "Retrospective template",
    description:
      "Free retrospective template with Went well, To improve, Ideas and Actions columns. Run a sprint retro on sticky notes, live with your team.",
    heading: "Free retrospective template",
    lead: "Four columns for a sprint retro: what went well, what to improve, ideas to try and the actions you agree on.",
    about: [
      "A good retro ends with a few clear actions. This template guides the conversation from reflection to commitment: celebrate what went well, name what to improve, collect ideas, then agree who does what.",
      "Run it live with everyone adding notes at once, or share your screen and fill it in together.",
    ],
    inside: ["Went well, To improve, Ideas and Actions columns", "Example sticky notes in each column", "Room for everyone's notes"],
    tips: [
      "Give everyone a few quiet minutes to add notes before discussing.",
      "Group similar notes before deciding on actions.",
      "Give each action an owner, and check last sprint's actions first.",
    ],
    faq: [
      {
        question: "Can I change the retro format?",
        answer:
          "Yes. Rename the columns to run start, stop, continue, or any other format. Every part of the template is editable.",
      },
    ],
    related: [routes.useCase("retrospective-board"), routes.template("kanban-board"), routes.template("swot-analysis")],
  }),
  templateGuide({
    slug: "swot-analysis",
    templateId: "swot",
    title: "SWOT analysis template",
    description:
      "Free SWOT analysis template: strengths, weaknesses, opportunities and threats in four colour-coded boxes. Edit online and export it.",
    heading: "Free SWOT analysis template",
    lead: "Four colour-coded boxes for strengths, weaknesses, opportunities and threats, ready for a strategy session or a quick decision.",
    about: [
      "A SWOT analysis puts internal factors (strengths and weaknesses) next to external ones (opportunities and threats), so you can see where you stand before a big decision.",
      "Each box starts with a bullet so you can type straight away. Use it for a product, a team, a career move or a competitor.",
    ],
    inside: ["Strengths, Weaknesses, Opportunities and Threats boxes", "A colour per quadrant", "Bullet points ready for typing"],
    tips: [
      "Be specific: \"Ships every week\" beats \"Fast\".",
      "Keep strengths and weaknesses internal, opportunities and threats external.",
      "Finish by drawing arrows from strengths to the opportunities they unlock.",
    ],
    faq: [
      {
        question: "What goes in each part of a SWOT?",
        answer:
          "Strengths and weaknesses are things you control, like skills or costs. Opportunities and threats come from outside, like market changes or competitors.",
      },
    ],
    related: [routes.template("venn-diagram"), routes.template("retrospective"), routes.template("mind-map")],
  }),
  templateGuide({
    slug: "user-journey-map",
    templateId: "user-journey",
    title: "User journey map template",
    description:
      "Free user journey map template: stages across, and what people do, think and feel down the side, with a row for opportunities.",
    heading: "Free user journey map template",
    lead: "Follow a customer from discovering you to coming back, and note what they do, think and feel at each step to find the gaps.",
    about: [
      "A journey map lines up the stages of an experience against what people do, think and feel. Where the feelings dip, there's usually an opportunity to improve.",
      "This template has four stages (discover, sign up, first use, come back) and colour-coded rows. Rename the stages to fit your product or service.",
    ],
    inside: [
      "Four journey stages across the top",
      "Doing, Thinking, Feeling and Opportunities rows",
      "Coloured cells to fill with sticky notes or text",
    ],
    tips: [
      "Base it on real research or interviews, not guesses.",
      "Use quotes from customers in the Thinking row.",
      "Turn the Opportunities row into tasks on a kanban board.",
    ],
    faq: [
      {
        question: "How many stages should a journey map have?",
        answer:
          "Usually four to seven. Start with the four here and split a stage when a lot happens inside it.",
      },
    ],
    related: [routes.template("wireframe"), routes.template("kanban-board"), routes.useCase("wireframe-tool")],
  }),
  templateGuide({
    slug: "wireframe",
    templateId: "wireframe",
    title: "Wireframe template",
    description:
      "Free wireframe template with a browser and a phone screen and common UI parts. Sketch low-fidelity layouts online and share them.",
    heading: "Free wireframe template",
    lead: "A browser window and a phone screen with headlines, images, buttons, inputs and lists, ready to copy into your own screens.",
    about: [
      "Low-fidelity wireframes keep feedback on layout and flow instead of colours and fonts. This kit gives you the common pieces so you can rough out a page in minutes.",
      "Copy the parts you need into new frames, one per screen, then connect them with arrows to show the flow.",
    ],
    inside: [
      "A browser window with a navigation bar",
      "A phone screen with a list and a button",
      "Image placeholders, headings and body text",
      "Buttons, an email input and a card",
    ],
    tips: [
      "Use real headings and labels, not lorem ipsum.",
      "Keep it grey and rough until the flow is agreed.",
      "Put each screen in a frame and present them in order.",
    ],
    faq: [
      {
        question: "Is this good for high-fidelity designs?",
        answer:
          "It's made for quick, low-fidelity sketches. Once the flow is agreed, move to a design tool for pixel-perfect screens.",
      },
    ],
    related: [routes.useCase("wireframe-tool"), routes.template("user-journey-map"), routes.template("flowchart")],
  }),
  templateGuide({
    slug: "architecture-diagram",
    templateId: "architecture",
    title: "Architecture diagram template",
    description:
      "Free software architecture diagram template: users, CDN, web app, API, database, cache, queue and worker, ready to edit and share.",
    heading: "Free architecture diagram template",
    lead: "A typical web system, from users through a CDN to a web app, an API, a database, a cache and a queue with a worker.",
    about: [
      "Most web systems share the same building blocks. This template lays them out with arrows showing how requests and data move, so you can adapt it to your own system instead of starting from nothing.",
      "Use it in a design doc, a pull request or a system design interview. Arrows stay attached as you move services around.",
    ],
    inside: [
      "Users and a CDN in front",
      "A web app and an API",
      "Database, cache and queue",
      "A background worker",
      "A dashed boundary for your cloud",
    ],
    tips: [
      "Use colour for ownership or zones, like public and private.",
      "Label arrows with protocols or what flows along them.",
      "Keep one diagram per level of detail.",
    ],
    faq: [
      {
        question: "Can I put this diagram in my README?",
        answer: "Yes. Export it as an SVG or PNG, or save the .excalidraw file next to your code.",
      },
    ],
    related: [routes.useCase("architecture-diagram-tool"), routes.mermaidLiveEditor, routes.drawioAlternative],
  }),
  templateGuide({
    slug: "venn-diagram",
    templateId: "venn",
    title: "Venn diagram template",
    description:
      "Free Venn diagram template with three overlapping circles. Compare ideas, find what they share and edit it online in a hand-drawn style.",
    heading: "Free Venn diagram template",
    lead: "Three overlapping circles to compare options, find what they have in common and see what makes each one different.",
    about: [
      "A Venn diagram shows how groups overlap. Anything inside two circles belongs to both, and the middle holds what all three share. It's a quick way to compare products, ideas or audiences.",
      "The circles are see-through, so overlaps stay visible. Delete one circle for a classic two-set diagram.",
    ],
    inside: [
      "Three see-through, colour-coded circles",
      "A label for each option",
      "Labels for the overlap and the centre",
    ],
    tips: [
      "Write items as short words so they fit inside the overlaps.",
      "Delete a circle for a two-set comparison.",
      "Resize a circle with Shift held to keep it round.",
    ],
    faq: [
      {
        question: "How do I make a two-circle Venn diagram?",
        answer: "Select the bottom circle and its label, delete them, and move the remaining two closer together.",
      },
    ],
    related: [routes.template("swot-analysis"), routes.template("concept-map"), routes.template("mind-map")],
  }),
  templateGuide({
    slug: "fishbone-diagram",
    templateId: "fishbone",
    title: "Fishbone diagram template",
    description:
      "Free fishbone (Ishikawa) diagram template: a problem and its causes in six categories. Run a root cause analysis online with your team.",
    heading: "Free fishbone diagram template",
    lead: "Find the root cause of a problem by grouping possible causes into six categories along the bones of the fish.",
    about: [
      "A fishbone diagram, also called an Ishikawa or cause-and-effect diagram, puts the problem at the head and possible causes along the bones. Grouping causes into categories stops a team from fixing symptoms.",
      "This template uses six classic categories: people, process, tools, materials, environment and measurement, each with example causes to replace.",
    ],
    inside: [
      "The problem at the head",
      "Six category boxes along the spine",
      "Two example causes on each bone",
    ],
    tips: [
      "Write the problem as an effect you can measure.",
      "Ask \"why?\" again for each cause to dig deeper.",
      "Rename categories to suit your team, like software or customers.",
    ],
    faq: [
      {
        question: "What is a fishbone diagram used for?",
        answer:
          "Root cause analysis: listing everything that could cause a problem, grouped by category, so a team can decide what to investigate first.",
      },
    ],
    related: [routes.template("retrospective"), routes.template("mind-map"), routes.template("flowchart")],
  }),
  templateGuide({
    slug: "concept-map",
    templateId: "concept-map",
    title: "Concept map template",
    description:
      "Free concept map template: ideas joined by labelled arrows that explain how they relate. Great for studying, teaching and explaining.",
    heading: "Free concept map template",
    lead: "Connect ideas with labelled arrows so the map reads as sentences: plants need water, photosynthesis makes food.",
    about: [
      "A concept map differs from a mind map in one way: every connection has a label that explains the relationship. That makes it a strong tool for studying, teaching and explaining how a system works.",
      "This example maps photosynthesis. Replace the ideas and arrow labels with your own topic.",
    ],
    inside: [
      "Ideas as shapes in different colours",
      "Arrows with labels like \"need\" and \"makes\"",
      "An example topic to replace",
    ],
    tips: [
      "Read each arrow out loud as a sentence; if it doesn't make sense, relabel it.",
      "Put the most general idea at the top.",
      "Double-click an arrow to edit its label.",
    ],
    faq: [
      {
        question: "What's the difference between a concept map and a mind map?",
        answer:
          "A mind map branches out from one central idea. A concept map can link any ideas, and every link is labelled to say how they relate.",
      },
    ],
    related: [routes.template("mind-map"), routes.template("flowchart"), routes.template("venn-diagram")],
  }),
  templateGuide({
    slug: "gantt-chart",
    templateId: "gantt",
    title: "Gantt chart template",
    description:
      "Free Gantt chart template: tasks as bars across six weeks. Plan a project timeline online, adjust bars by dragging and share it.",
    heading: "Free Gantt chart template",
    lead: "Lay out a project as bars across six weeks, from research to launch, and see what overlaps at a glance.",
    about: [
      "A Gantt chart shows when each task starts and ends. This template has five tasks across six weeks; drag a bar's edge to change how long a task takes, or move the bar to shift it.",
      "It's a sketch, not a scheduling tool, which makes it quick for planning conversations and slides. For dependencies, draw arrows between bars.",
    ],
    inside: ["Six week columns", "Five task rows with coloured bars", "A title for the plan"],
    tips: [
      "Add a row by copying a task label and its bar.",
      "Draw arrows between bars to show what depends on what.",
      "Need more weeks? Copy a week heading and move it along.",
    ],
    faq: [
      {
        question: "Does the chart update dates automatically?",
        answer:
          "No. It's a drawing, so you move the bars yourself. That keeps it quick and flexible for planning conversations.",
      },
    ],
    related: [routes.template("kanban-board"), routes.template("flowchart"), routes.mermaidEditorFor("gantt-chart")],
  }),
];
