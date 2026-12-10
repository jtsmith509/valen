import { copyFileSync, mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";

/**
 * Camera steering (decision 0031) runs the MediaPipe hand tracker's WebAssembly. Serve it from this site rather than a
 * CDN: copy it out of the npm package into public/mediapipe (git-ignored) before dev or build.
 */
function mediapipeWasm(): Plugin {
  return {
    name: "valen-mediapipe-wasm",
    buildStart() {
      const require = createRequire(import.meta.url);
      const pkg = dirname(require.resolve("@mediapipe/tasks-vision"));
      const out = join(dirname(fileURLToPath(import.meta.url)), "public", "mediapipe");
      mkdirSync(out, { recursive: true });
      for (const f of ["vision_wasm_internal.js", "vision_wasm_internal.wasm"]) {
        copyFileSync(join(pkg, "wasm", f), join(out, f));
      }
    },
  };
}

export default defineConfig({
  plugins: [react(), mediapipeWasm()],
  base: "./",
});
