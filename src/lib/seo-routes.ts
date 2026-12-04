/**
 * Auto-synced registry of publicly-crawlable routes. Consumed by the
 * /sitemap.xml handler in src/server/entry.ts.
 *
 * DO NOT add or remove paths by hand. Static paths are mirrored here from
 * src/routes.tsx automatically whenever that file is edited (any manual
 * path edit would be overwritten on the next routes.tsx change). For sync
 * to pick up a route, its `path` must be a literal string starting with "/";
 * template literals and identifier refs are skipped, and dynamic-param routes
 * like "/products/:id" are excluded. The legal pages "/privacy" and "/terms"
 * are never listed here.
 *
 * The only fields safe to hand-edit are the per-entry metadata below, after a
 * sync:
 * - `priority` (0.0–1.0): Home = 1.0, main sections = 0.8, deep pages = 0.5.
 * - `changefreq` and `lastmod`.
 */

export interface SeoRoute {
  path: string;
  changefreq?:
    | "always"
    | "hourly"
    | "daily"
    | "weekly"
    | "monthly"
    | "yearly"
    | "never";
  priority?: number;
  lastmod?: string;
}

export const seoRoutes: SeoRoute[] = [
  { path: "/login", changefreq: "monthly", priority: 0.8 },
  { path: "/esqueci-senha", changefreq: "monthly", priority: 0.8 },
  { path: "/criar-conta", changefreq: "monthly", priority: 0.8 },
  { path: "/", changefreq: "weekly", priority: 1.0 },
  { path: "/membros", changefreq: "monthly", priority: 0.8 },
  { path: "/consultas", changefreq: "monthly", priority: 0.8 },
  { path: "/exames", changefreq: "monthly", priority: 0.8 },
  { path: "/medicamentos", changefreq: "monthly", priority: 0.8 },
  { path: "/saude-feminina", changefreq: "monthly", priority: 0.8 },
  { path: "/historico", changefreq: "monthly", priority: 0.8 },
  { path: "/gestacao", changefreq: "monthly", priority: 0.8 },
  { path: "/sinais-vitais", changefreq: "monthly", priority: 0.8 },
  { path: "/peso", changefreq: "monthly", priority: 0.8 },
  { path: "/cuidadores", changefreq: "monthly", priority: 0.8 },
  { path: "/avisos", changefreq: "monthly", priority: 0.8 },
  { path: "/notificacoes", changefreq: "monthly", priority: 0.8 },
  { path: "/configuracoes", changefreq: "monthly", priority: 0.8 },
  { path: "/permissoes-membros", changefreq: "monthly", priority: 0.8 },
  { path: "/laboratorio", changefreq: "monthly", priority: 0.8 },
];
