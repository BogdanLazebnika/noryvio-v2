
import { defineConfig } from "astro/config";
import { loadEnv } from "vite";
import { localContactMiddleware } from "./src/editorial/dev-contact.mjs";
import { localFormaMiddleware } from "./src/editorial/dev-forma.mjs";

/**
 * NORYVIO 2.0
 * Astro configuration
 *
 * Default language: Ukrainian
 * Additional language: English
 *
 * Ukrainian:
 *   /
 *   /templates/
 *
 * English:
 *   /en/
 *   /en/templates/
 */

// Optional: set NORYVIO_SITE_URL to your final, verified HTTPS domain.
// Leave empty during local development and the first test deployment.
const siteUrl = process.env.NORYVIO_SITE_URL?.trim();

if (siteUrl && !/^https:\/\/[^/]+\/?$/.test(siteUrl)) {
  throw new Error("NORYVIO_SITE_URL must be an HTTPS origin, e.g. https://yourdomain.com");
}

export default defineConfig({
  ...(siteUrl ? { site: siteUrl } : {}),
  // Only the local development server registers this middleware.
  vite: { plugins: [{
    name: "noryvio-local-forma",
    apply: "serve",
    enforce: "pre",
    configureServer(server) {
      server.middlewares.use(localFormaMiddleware(server.config.publicDir));
    },
  }, {
    name: "noryvio-local-contact",
    apply: "serve",
    configureServer(server) {
      const env = loadEnv(server.config.mode, server.config.envDir || process.cwd(), "PUBLIC_");
      const endpoint = process.env.PUBLIC_CONTACT_ENDPOINT ?? env.PUBLIC_CONTACT_ENDPOINT;
      server.middlewares.use(localContactMiddleware(endpoint));
    },
  }] },
  output: "static",
  trailingSlash: "always",
});
