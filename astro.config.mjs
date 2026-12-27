import react from "@astrojs/react";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";
import { reviewWorkbenchIntegration } from "./src/core/review/integration.ts";

export default defineConfig({
  site: "https://betterbagac.org",
  output: "static",
  integrations: [
    react(),
    reviewWorkbenchIntegration(),
    sitemap({
      i18n: {
        defaultLocale: "en",
        locales: {
          en: "en-PH",
          fil: "fil-PH",
        },
      },
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
    optimizeDeps: {
      include: [
        "react",
        "react-dom",
        "react-dom/client",
        "@radix-ui/react-accordion",
        "@radix-ui/react-dialog",
        "@radix-ui/react-popover",
        "@radix-ui/react-tabs",
        "lucide-react",
        "chart.js",
        "react-chartjs-2",
      ],
    },
  },
  i18n: {
    defaultLocale: "en",
    locales: ["en", "fil"],
    routing: {
      prefixDefaultLocale: false,
    },
  },
});
