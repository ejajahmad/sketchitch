// All page URLs in one place, so links can't drift apart.
export const routes = {
  home: "/",
  app: "/app",
  drawings: "/drawings",
  drawing: (id: string) => `/app/${id}`,
} as const;
