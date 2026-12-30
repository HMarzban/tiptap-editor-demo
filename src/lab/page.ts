import { added, escape, plain } from "./highlight.ts";
import { LABS, PAGES, type Lab, type Page } from "./labs.ts";

/** Reads one example file, such as `hyperlink-hover-card.ts`. */
export type Read = (file: string) => string;

export const SITE = "https://lab.docs.plus/";
const REPO = "https://github.com/docs-plus/docs.plus";

const packageOf = (lab: Lab) => `@docs.plus/extension-${lab.id}`;
export const installOf = (lab: Lab) => `npm install ${packageOf(lab)}`;
const source = (lab: Lab) => `${REPO}/tree/main/extensions/extension-${lab.id}`;
const docsOf = ({ lab, feature }: Page) =>
  feature.docs
    ? `${REPO}/blob/main/extensions/extension-${lab.id}/${feature.docs}`
    : `${source(lab)}#readme`;

/** Writes `code` parts for HTML. */
const inline = (text: string) => escape(text).replace(/`([^`]+)`/g, "<code>$1</code>");

const lines = (text: string) => text.trimEnd().split("\n");

/** The complete file, and which of its lines the feature adds to Basics. */
export function example(page: Page, read: Read) {
  const code = lines(read(`${page.file}.ts`));
  const marks = page.feature.slug
    ? added(code, lines(read(`${page.lab.id}.ts`)))
    : code.map(() => false);
  return { code, marks };
}

/** The start text of an example, from its `content:` line. */
export function startText(code: string) {
  const [, text = ""] = code.match(/content:\s*'((?:[^'\\]|\\.)*)'/) ?? [];
  return text.replace(/\\n/g, "\n").replace(/\\(.)/g, "$1");
}

export const pageTitle = (page: Page) => `${page.feature.title} | docs.plus`;

const extensionRow = (page: Page, root: string) =>
  LABS.map(
    (lab) =>
      `<a href="${root}${lab.id}/" data-name="${lab.name}"${
        lab === page.lab ? ` aria-current="${page.feature.slug ? "true" : "page"}"` : ""
      }>${lab.name}</a>`,
  ).join("\n");

export const featureRow = (page: Page, root: string) =>
  page.lab.features.length < 2
    ? ""
    : PAGES.filter(({ lab }) => lab === page.lab)
        .map(
          ({ feature, path }) =>
            `<a href="${root}${path}" data-name="${feature.name}"${
              feature === page.feature ? ' aria-current="page"' : ""
            }>${feature.name}</a>`,
        )
        .join("\n");

export const adviceOf = ({ use, skip, mistake }: Lab) =>
  [
    ["Use it when", use],
    ["Skip it when", skip],
    ["Common mistake", mistake],
  ]
    .map(([term, text]) => `<dt>${term}</dt>\n<dd>${inline(text)}</dd>`)
    .join("\n");

/** The Markdown twin sits beside the page, so its address is the same everywhere. */
const TWIN = "./index.md";

export const linksOf = (page: Page) =>
  [
    ["npm", `https://www.npmjs.com/package/${packageOf(page.lab)}`],
    ["Docs", docsOf(page)],
    ["Source", `${source(page.lab)}/src`],
    // The StackBlitz project holds only the Quickstart.
    ...(page.feature.slug
      ? []
      : [
          [
            "StackBlitz",
            `https://stackblitz.com/github/docs-plus/docs.plus/tree/main/extensions/extension-${page.lab.id}/examples/vanilla?file=main.ts`,
          ],
        ]),
    ["MIT license", `${REPO}/blob/main/LICENSE`],
    ["Page as Markdown", TWIN],
  ]
    .map(([name, href]) => `<a href="${href}">${name}</a>`)
    .join("\n");

function head(page: Page) {
  const url = SITE + page.path;
  const data = {
    "@context": "https://schema.org",
    "@type": "SoftwareSourceCode",
    name: page.feature.title,
    description: page.feature.about,
    url,
    identifier: `npm:${packageOf(page.lab)}`,
    programmingLanguage: "TypeScript",
    runtimePlatform: "Tiptap 3",
    license: "https://opensource.org/license/mit",
    codeRepository: source(page.lab),
  };
  const title = escape(pageTitle(page));
  const about = escape(`${page.feature.about} Live demo and complete code for Tiptap 3.`);
  return `<title>${title}</title>
    <meta name="description" content="${about}" />
    <link rel="canonical" href="${url}" />
    <link rel="alternate" type="text/markdown" href="${TWIN}" />
    <meta property="og:url" content="${url}" />
    <meta property="og:title" content="${title}" />
    <meta property="og:description" content="${about}" />
    <script type="application/ld+json">${JSON.stringify(data).replace(/</g, "\\u003c")}</script>`;
}

/** Fills the places that `index.html` leaves open, so the page is complete without JavaScript. */
export function fill(template: string, page: Page, root: string, read: Read) {
  const { code, marks } = example(page, read);
  const features = featureRow(page, root);
  const parts: Record<string, string> = {
    head: head(page),
    root,
    extensions: extensionRow(page, root),
    features: `<nav id="features" aria-label="${page.lab.name} features"${features ? "" : " hidden"}>${features}</nav>`,
    title: escape(`${page.feature.title}.`),
    about: escape(page.feature.about),
    start: startText(code.join("\n")),
    action: escape(page.feature.action),
    note: escape(page.feature.note ?? ""),
    install: installOf(page.lab),
    code: plain(code, marks),
    advice: adviceOf(page.lab),
    links: linksOf(page),
  };
  return template.replace(/<!--lab:(\w+)-->|lab:root\//g, (_, name) =>
    name ? parts[name] : root,
  );
}

const fence = (language: string, text: string) => `\`\`\`${language}\n${text.trimEnd()}\n\`\`\``;

/** The same facts as the page, as one Markdown file for tools and AI agents. */
export function markdown(page: Page, read: Read) {
  const { lab, feature } = page;
  const others = PAGES.filter((other) => other.lab === lab && other !== page);
  const parts = [
    `# ${feature.title}`,
    feature.about,
    `Package: \`${packageOf(lab)}\` for Tiptap 3.33.1 or later. MIT, TypeScript. It needs no React or Vue.`,
    `Live editor: ${SITE}${page.path}`,
    `- **Use it when:** ${lab.use}\n- **Skip it when:** ${lab.skip}\n- **Common mistake:** ${lab.mistake}`,
    "## Install",
    fence("bash", installOf(lab)),
    "## Complete example",
    `This file runs on the live page.${
      feature.note ? ` ${feature.note}` : ""
    }`,
    fence("ts", read(`${page.file}.ts`)),
  ];
  if (lab.css) parts.push(`Save this as \`${lab.id}.css\` beside it:`, fence("css", read(`${lab.id}.css`)));
  if (others.length)
    parts.push(
      `## More features of ${lab.name}`,
      others
        .map((other) => `- [${other.feature.name}](${SITE}${other.path}index.md): ${other.feature.about}`)
        .join("\n"),
    );
  parts.push(
    "## Links",
    `${feature.docs ? `- [Docs for ${feature.name}](${docsOf(page)})\n` : ""}- [All options and limits](${source(lab)}#readme)\n- [npm](https://www.npmjs.com/package/${packageOf(lab)})\n- [All six extensions](${SITE}index.md)`,
  );
  return `${parts.join("\n\n")}\n`;
}

export const rootMarkdown = () =>
  `# docs.plus Extension Lab

Six open-source extensions for Tiptap 3, each with a live editor and complete code. MIT, TypeScript.

${LABS.map(
  (lab) =>
    `## ${lab.name}\n\n\`${installOf(lab)}\`\n\n- **Use it when:** ${lab.use}\n- **Skip it when:** ${lab.skip}\n\n${PAGES.filter(
      (page) => page.lab === lab,
    )
      .map((page) => `- [${page.feature.name}](${SITE}${page.path}index.md): ${page.feature.about}`)
      .join("\n")}`,
).join("\n\n")}

Source and docs: ${REPO}/tree/main/extensions#readme
`;

export const sitemap = () =>
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${[...PAGES.map((page) => page.path), "collab/"].map((path) => `  <url><loc>${SITE}${path}</loc></url>`).join("\n")}
</urlset>
`;
