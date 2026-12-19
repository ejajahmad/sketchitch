// All page URLs in one place, so links can't drift apart.
export const routes = {
  home: "/",
  app: "/app",
  drawings: "/drawings",
  drawing: (id: string) => `/app/${id}`,
  /** Opens a new drawing made from a template, for links from the public pages. */
  newFromTemplate: (templateId: string) => `/app?template=${encodeURIComponent(templateId)}`,
  /** Second window with notes, timer and next slide while presenting. */
  presenter: "/presenter",
  /** Read-only viewer for drawings shared in a link. */
  view: "/view",
  /** Resources, linked from the site nav. */
  start: "/start",
  useCases: "/use-cases",
  docs: "/docs",
  /** One page per use case, each aimed at what people search for. */
  useCase: (slug: string) => `/use-cases/${slug}`,
  mermaidToExcalidraw: "/mermaid-to-excalidraw",
  excalidrawAlternative: "/excalidraw-alternative",
  miroAlternative: "/miro-alternative",
  drawioAlternative: "/drawio-alternative",
  /** Opens a live collaboration invite link (room id in the hash). */
  join: "/join",
  /** Where email sign-in links land. */
  signInFinish: "/signin/finish",
} as const;
