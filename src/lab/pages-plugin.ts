import { readFileSync } from "node:fs";
import path from "node:path";
import type { Plugin } from "vite";
import { PAGES, locate } from "./labs.ts";
import { fill, markdown, rootMarkdown, sitemap, type Read } from "./page.ts";

const read: Read = (file) =>
  readFileSync(path.resolve(import.meta.dirname, "examples", file), "utf8");

/** Writes one HTML page and one Markdown file per feature. `index.html` is their template. */
export function labPages(): Plugin {
  let dev = false;
  return {
    name: "lab-pages",
    enforce: "post",
    configResolved(config) {
      dev = config.command === "serve";
    },
    configureServer(server) {
      server.middlewares.use((request, response, next) => {
        const { pathname } = new URL(request.url ?? "/", "http://lab");
        if (!pathname.endsWith("/index.md")) return next();
        response.setHeader("Content-Type", "text/markdown; charset=utf-8");
        response.end(
          pathname === "/index.md" ? rootMarkdown() : markdown(locate(pathname).page, read),
        );
      });
    },
    transformIndexHtml: {
      order: "pre",
      handler: (html, { originalUrl = "/", path: file }) =>
        dev && !file.startsWith("/collab")
          ? fill(html, locate(new URL(originalUrl, "http://lab").pathname).page, "/", read)
          : html,
    },
    generateBundle: {
      order: "post",
      handler(_, bundle) {
        const index = bundle["index.html"];
        if (index?.type !== "asset") throw new Error("lab-pages: index.html is not in the bundle");
        const template = String(index.source);
        index.source = fill(template, PAGES[0], "./", read);
        const emit = (fileName: string, source: string) =>
          this.emitFile({ type: "asset", fileName, source });
        for (const page of PAGES) {
          const root = "../".repeat(page.path.split("/").length - 1);
          // Vite wrote the asset addresses for the top folder.
          const deeper = template.replace(/(src|href)="\.\//g, `$1="${root}`);
          emit(`${page.path}index.html`, fill(deeper, page, root, read));
          emit(`${page.path}index.md`, markdown(page, read));
        }
        emit("index.md", rootMarkdown());
        emit("sitemap.xml", sitemap());
      },
    },
  };
}
