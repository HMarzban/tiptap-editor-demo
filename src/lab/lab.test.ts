import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { added, folded, ranges } from "./highlight";
import { LABS, PAGES, locate } from "./labs";
import { example, markdown, startText } from "./page";
import { RUNS } from "./runs";

const file = (name: string) => path.resolve(import.meta.dirname, "examples", name);
const read = (name: string) => readFileSync(file(name), "utf8");

describe("added", () => {
  it("marks only the lines that Basics does not have", () => {
    expect(added(["a", "x", "b", "", "y"], ["a", "b"])).toEqual([false, true, false, false, true]);
  });
  it("ignores the example text", () => {
    expect(added(["  content: 'new',"], ["  content: 'old',"])).toEqual([false]);
  });
});

describe("folded", () => {
  it.each(PAGES.filter(({ feature }) => feature.slug))("keeps every line of $path", (page) => {
    const { code, marks } = example(page, read);
    const html = folded(code, marks, page.feature.helper);
    expect(html.match(/class="line/g)).toHaveLength(code.length);
    expect(marks).toContain(true);
  });
});

it("ranges names the marked lines", () => {
  expect(ranges([true, false, true, true])).toBe("1, 3 to 4");
});

describe("locate", () => {
  const at = (pathname: string, hash?: string) => {
    const { root, page } = locate(pathname, hash);
    return [root, page.path];
  };
  it("opens a page at the top and below a project path", () => {
    expect(at("/")).toEqual(["/", "hyperlink/"]);
    expect(at("/hyperlink/hover-card/")).toEqual(["/", "hyperlink/hover-card/"]);
    expect(at("/tiptap-editor-demo/")).toEqual(["/tiptap-editor-demo/", "hyperlink/"]);
    expect(at("/tiptap-editor-demo/mermaid/index.html")).toEqual(["/tiptap-editor-demo/", "mermaid/"]);
  });
  it("accepts old links and unknown names", () => {
    expect(at("/", "#mermaid")).toEqual(["/", "mermaid/"]);
    expect(at("/", "#nothing")).toEqual(["/", "hyperlink/"]);
    expect(at("/hypermultimedia/nothing/")).toEqual(["/", "hypermultimedia/"]);
  });
});

describe("pages", () => {
  it("each has its own title", () => {
    expect(new Set(PAGES.map(({ feature }) => feature.title)).size).toBe(PAGES.length);
  });
  it.each(PAGES)("$path has a file, an action and a Markdown twin", (page) => {
    expect(existsSync(file(`${page.file}.ts`))).toBe(true);
    expect(RUNS[page.file]).toBeTypeOf("function");
    expect(markdown(page, read)).toContain(read(`${page.file}.ts`).trimEnd());
  });
  it.each(PAGES)("$path names the lowest Tiptap version of its package", (page) => {
    const url = new URL(`../../node_modules/@docs.plus/extension-${page.lab.id}/package.json`, import.meta.url);
    const lowest = JSON.parse(readFileSync(url, "utf8")).peerDependencies["@tiptap/core"].replace("^", "");
    expect(read(`${page.file}.ts`)).toContain(`// For Tiptap ${lowest}+.`);
    expect(markdown(page, read)).toContain(`for Tiptap ${lowest} or later.`);
  });
  it("are all known to 404.html, which cannot import the list", () => {
    const html = readFileSync(path.resolve(import.meta.dirname, "../../public/404.html"), "utf8");
    expect(html).toContain(`^(${LABS.map((lab) => lab.id).join("|")})$`);
  });
  it("finds the start text in the example", () => {
    expect(startText(read("mermaid.ts"))).toContain("flowchart LR\n  A[Write]");
  });
});
