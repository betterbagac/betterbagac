import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import type { AstroIntegration } from "astro";
import { createReviewApiMiddleware } from "./api-middleware";

export interface ReviewWorkbenchIntegrationOptions {
  contentRoot?: string;
  stagingDir?: string;
}

/**
 * Dev-only Astro integration that mounts the `/_review` staging workbench page
 * and loopback-guarded `/_review/api/*` Vite middleware. Complete no-op outside
 * `astro dev`.
 */
export function reviewWorkbenchIntegration(
  options: ReviewWorkbenchIntegrationOptions = {},
): AstroIntegration {
  return {
    name: "betterportal-review-workbench",
    hooks: {
      "astro:config:setup"({ command, config, injectRoute, updateConfig }) {
        if (command !== "dev") {
          return;
        }

        const rootDir = fileURLToPath(config.root);
        const contentRoot = options.contentRoot
          ? resolve(rootDir, options.contentRoot)
          : resolve(rootDir, "src/site/content");
        const stagingDir = options.stagingDir
          ? resolve(rootDir, options.stagingDir)
          : resolve(contentRoot, "_staging");

        injectRoute({
          pattern: "/_review",
          entrypoint: resolve(rootDir, "src/core/review/ReviewPage.astro"),
        });

        updateConfig({
          vite: {
            plugins: [
              {
                name: "review-workbench-api",
                configureServer(server) {
                  server.middlewares.use(
                    createReviewApiMiddleware({
                      contentRoot,
                      stagingDir,
                      allowLan: process.env.REVIEW_ALLOW_LAN === "1",
                    }),
                  );
                },
              },
            ],
          },
        });
      },
    },
  };
}
