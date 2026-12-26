import { fileURLToPath, URL } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
  },
  resolve: {
    alias: [
      {
        find: "@core",
        replacement: fileURLToPath(new URL("./src/core", import.meta.url)),
      },
      {
        find: "@site",
        replacement: fileURLToPath(new URL("./src/site", import.meta.url)),
      },
      {
        find: "@",
        replacement: fileURLToPath(new URL("./src", import.meta.url)),
      },
    ],
  },
});
