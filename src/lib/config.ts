// Public site configuration. Override with VITE_* variables at build time.
const env = import.meta.env;

const trim = (s: string) => s.replace(/\/+$/, "");

/** Base URL of the Node.js blog API, including the /api prefix. */
export const API_URL = trim(env["VITE_API_URL"] || "https://api.itservicelk.com/api");
/** Public URL of this blog (used for canonical links, sitemap, RSS, JSON-LD). */
export const SITE_URL = trim(env["VITE_SITE_URL"] || "https://blog.itservicelk.com");
/** The company's main website. */
export const MAIN_SITE_URL = trim(env["VITE_MAIN_SITE_URL"] || "https://itservicelk.com");

export const SITE_NAME = "ITServiceLK Blog";
export const ORG_NAME = "ITServiceLK";
export const SITE_TAGLINE = "Practical IT, hospitality tech and software insights from Sri Lanka.";
export const SITE_DESCRIPTION =
  "Guides, checklists and real-world lessons on hotel systems, networking, cloud and software development from the ITServiceLK team.";
export const POSTS_PER_PAGE = 12;

export const absoluteUrl = (path = "/") => `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
