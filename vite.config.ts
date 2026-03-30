import { defineConfig } from "vite";
import monkey from "vite-plugin-monkey";
import { createUserscriptMeta } from "./src/meta/userscript";

export default defineConfig({
  build: {
    outDir: "dist",
    emptyOutDir: true,
  },
  plugins: [
    monkey({
      entry: "src/main.ts",
      userscript: createUserscriptMeta(),
      build: {
        fileName: "ccfrank.user.js",
      },
    }),
  ],
});
