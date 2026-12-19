// Questions answered on the home page. Plain text, because the same answers
// go into the FAQPage structured data that search engines read.

export interface FaqItem {
  question: string;
  answer: string;
}

export const HOME_FAQ: readonly FaqItem[] = [
  {
    question: "Is sketchitch.space free?",
    answer:
      "Yes. Every feature is free, from templates and Mermaid import to presenting, exporting and live collaboration. The code is open source under the MIT license.",
  },
  {
    question: "Do I need an account to use the whiteboard?",
    answer:
      "No. The canvas opens straight away and every drawing saves itself in your browser. Sign in with Google or an email link only if you want your drawings on every device or want to draw with others live.",
  },
  {
    question: "Can I draw with my team in real time?",
    answer:
      "Yes. Open Share in the editor and start live collaboration. Everyone in the session sees each other's edits, cursors and selections as they happen. You can invite people by email or let anyone with the link join.",
  },
  {
    question: "Can I turn Mermaid code into a diagram?",
    answer:
      "Yes. Paste Mermaid code onto the canvas, or write it in the Diagram from Mermaid dialog with a live preview. Flowcharts, sequence diagrams and class diagrams become hand-drawn shapes and arrows you can move and edit.",
  },
  {
    question: "Does it work offline?",
    answer:
      "Yes. Install it from your browser's address bar, or add it to your home screen on a phone, and it opens in its own window and works without an internet connection.",
  },
  {
    question: "Can I open and save Excalidraw files?",
    answer:
      "Yes. sketchitch.space is built on the open-source Excalidraw editor, so it saves drawings as open .excalidraw files and opens them again. You can also export PNG and SVG images.",
  },
  {
    question: "Can I present my drawing as slides?",
    answer:
      "Yes. Every frame you draw is a slide. Present from the canvas with speaker notes, a timer, a laser pointer and a presenter view, or export the slides as PDF, PowerPoint, GIF or video.",
  },
  {
    question: "Where are my drawings stored?",
    answer:
      "Without an account they stay in your browser on this device, and no server stores them. Clearing your browser data deletes them, so download a backup now and then. If you sign in, your drawings also sync to your account.",
  },
];
