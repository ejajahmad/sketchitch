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
  /** Resources, linked from the site nav. */
  start: "/start",
  useCases: "/use-cases",
  docs: "/docs",
  /** Opens a live collaboration invite link (room id in the hash). */
  join: "/join",
  /** Where email sign-in links land. */
  signInFinish: "/signin/finish",
} as const;
