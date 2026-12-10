// All page URLs in one place, so links can't drift apart.
export const routes = {
  home: "/",
  app: "/app",
  drawings: "/drawings",
  drawing: (id: string) => `/app/${id}`,
  /** Second window with notes, timer and next slide while presenting. */
  presenter: "/presenter",
  /** Read-only viewer for drawings shared in a link. */
  view: "/view",
} as const;
