import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: {
      "@valen/engine": fileURLToPath(new URL("./packages/engine/src/index.ts", import.meta.url)),
      "@valen/ai": fileURLToPath(new URL("./packages/ai/src/index.ts", import.meta.url)),
      "@valen/coach": fileURLToPath(new URL("./packages/coach/src/index.ts", import.meta.url)),
      "@valen/rating": fileURLToPath(new URL("./packages/rating/src/index.ts", import.meta.url)),
    },
  },
  test: {
    include: ["packages/*/test/**/*.test.ts", "apps/web/test/**/*.test.ts"],
    testTimeout: 30000,
  },
});
