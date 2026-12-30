import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "path";
import { defineConfig } from "vitest/config";
import { labPages } from "./src/lab/pages-plugin.ts";

// https://vite.dev/config/
// Relative asset paths work on lab.docs.plus and on the github.io project path.
export default defineConfig({
  base: "./",
  plugins: [react(), tailwindcss(), labPages()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  build: {
    target: "es2022",
    sourcemap: "hidden",
    rollupOptions: {
      input: {
        lab: path.resolve(__dirname, "index.html"),
        collab: path.resolve(__dirname, "collab/index.html"),
      },
    },
  },
  test: {
    environment: "node",
    include: ["src/**/*.test.ts", "src/**/*.test.tsx"],
    passWithNoTests: false,
  },
});
