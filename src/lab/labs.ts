/** Page data only: no imports and no browser code, because the build reads this file in Node. */
export type Feature = {
  /** Last part of the address. Empty for Basics. */
  slug: string;
  name: string;
  /** Page title. Says what a developer searches for. */
  title: string;
  about: string;
  /** Page or section of the package docs. Without it, Docs opens the README. */
  docs?: string;
  action: string;
  /** Shown beside the button before the first press: where the data comes from. */
  note?: string;
  /** Replaces the texts where no mouse can hover. */
  touch?: { about: string; action: string };
  /** A long helper at the end of the file, folded behind this label. */
  helper?: { from: string; label: string };
};

export type Lab = {
  /** First part of the address, and the package name after `extension-`. */
  id: string;
  name: string;
  /** True for the examples that also show a CSS file. */
  css?: true;
  use: string;
  skip: string;
  mistake: string;
  features: [Feature, ...Feature[]];
};

export type Page = { lab: Lab; feature: Feature; path: string; file: string };

const wikipedia = {
  note: "Live data from Wikipedia.",
  helper: { from: "// Demo data", label: "demo data from Wikipedia" },
};

export const LABS: [Lab, ...Lab[]] = [
  {
    id: "hyperlink",
    name: "Hyperlink",
    use: "You want link popovers, hover cards, page titles, site icons or link rules.",
    skip: "You need only a plain link mark. Tiptap’s own Link is enough.",
    mistake: "Two link marks. Turn off the one in StarterKit with `link: false`.",
    features: [
      {
        slug: "",
        name: "Basics",
        title: "Hyperlink for Tiptap: links with popovers",
        about: "Paste a URL over a word to make a link. Click the link to preview, edit or copy it.",
        action: "Paste a URL",
      },
      {
        slug: "hover-card",
        docs: "docs/hovercard.md",
        name: "Hover card",
        title: "Hover card for Tiptap links",
        about: "Rest a mouse pointer on a link to see the title, summary and picture of its page.",
        action: "Show the card",
        touch: {
          about: "The card needs a mouse. On touch, a tap opens the link preview.",
          action: "Open the preview",
        },
        ...wikipedia,
      },
      {
        slug: "page-title",
        docs: "docs/paste-title.md",
        name: "Page title",
        title: "Page title for a URL pasted into Tiptap",
        about: "Paste a bare URL and it becomes the page title.",
        action: "Paste a URL",
        ...wikipedia,
      },
      {
        slug: "site-icons",
        docs: "README.md#show-an-icon-before-each-link",
        name: "Site icons",
        title: "Site icons for Tiptap links",
        about: "Each link shows the icon of its site. Use your own icons, or fetch them.",
        action: "Paste a URL",
        note: "Icons: DuckDuckGo and GitHub. They see the site names and your IP.",
      },
      {
        slug: "link-rules",
        docs: "docs/api.md#validate-vs-isalloweduri",
        name: "Link rules",
        title: "Link rules for Tiptap: allow or block URLs",
        about: "You decide which URLs may become links. The rest stays plain text.",
        action: "Paste a blocked URL",
      },
    ],
  },
  {
    id: "hypermultimedia",
    name: "HyperMultimedia",
    use: "People add images and players, and need to resize and caption them.",
    skip: "You need only a plain image. Tiptap’s own Image is enough.",
    mistake: "No `styles.css` import. The toolbar and the captions then have no style.",
    features: [
      {
        slug: "",
        name: "Basics",
        title: "HyperMultimedia for Tiptap: images and players",
        about: "Paste an image or YouTube URL and it becomes the image or the player.",
        action: "Paste a YouTube URL",
      },
      {
        slug: "media-types",
        docs: "docs/embeds.md",
        name: "Media types",
        title: "Nine media types for Tiptap",
        about:
          "Image, video, audio, YouTube, Vimeo, Loom, SoundCloud, Spotify and X.",
        action: "Show the next type",
      },
      {
        slug: "resize",
        docs: "docs/resize-and-loading.md",
        name: "Resize",
        title: "Resize and caption media in Tiptap",
        about: "Drag a corner to resize. Size, position and caption stay in the document.",
        action: "Make it smaller",
      },
      {
        slug: "custom-toolbar",
        docs: "docs/media-toolbar.md",
        name: "Custom toolbar",
        title: "Custom media toolbar for Tiptap",
        about: "Add, move or remove the actions in the toolbar of each image or player.",
        action: "Show the toolbar",
        helper: { from: "// Your action", label: "the star button" },
      },
      {
        slug: "file-upload",
        docs: "docs/paste-and-import.md",
        name: "File upload",
        title: "Paste and upload images in Tiptap",
        about: "Paste an image file, such as a screenshot. Your code uploads it and inserts the image.",
        action: "Paste an image file",
        note: "Simulated: nothing is uploaded.",
      },
    ],
  },
  {
    id: "indent",
    name: "Indent",
    use: "Tab must indent paragraphs, and lists and tables must keep their own Tab.",
    skip: "You need only nested lists. StarterKit already does that.",
    mistake:
      "A new `allowedIndentContexts` list replaces the default list. Repeat the default rules that you want to keep.",
    features: [
      {
        slug: "",
        name: "Basics",
        title: "Indent for Tiptap: Tab adds real spaces",
        about: "Tab adds two spaces to a paragraph. Shift-Tab removes them. Esc, then Tab, leaves the editor.",
        action: "Press Tab",
      },
    ],
  },
  {
    id: "inline-code",
    name: "Inline Code",
    css: true,
    use: "Tiptap’s own code mark adds a space when the right arrow key leaves code at the end of a line.",
    skip: "Your saved JSON already has `code` marks and you cannot rename them to `inlineCode`.",
    mistake: "Two code marks. Turn off the one in StarterKit with `code: false`.",
    features: [
      {
        slug: "",
        name: "Basics",
        title: "Inline Code for Tiptap: no extra space",
        about: "An inline code mark that adds no extra character when the cursor leaves the code.",
        action: "Type `code`",
      },
    ],
  },
  {
    id: "mermaid",
    name: "Mermaid",
    use: "People write diagrams as text and must see the diagram while they type.",
    skip: "You need the exact look of mermaid.js. This package draws 33 diagram types with another renderer, Pele.",
    mistake: "A code block with another language name. Only `mermaid`, in small letters, draws.",
    features: [
      {
        slug: "",
        name: "Basics",
        title: "Mermaid for Tiptap: live diagrams in code blocks",
        about: "Draws a live diagram under each Mermaid code block, and stores only the source.",
        action: "Add a step",
      },
    ],
  },
  {
    id: "placeholder",
    name: "Placeholder",
    css: true,
    use: "You want the hint in lists and quotes too, with no option to set.",
    skip: "You want a hint in every empty block at once. Tiptap’s own Placeholder does that.",
    mistake: "No CSS rule for `data-placeholder`. Without it, no hint shows and no error appears.",
    features: [
      {
        slug: "",
        name: "Basics",
        title: "Placeholder for Tiptap: one hint at the cursor",
        about: "Shows one hint in the empty block at the cursor.",
        action: "Add a line",
      },
    ],
  },
];

export const PAGES: Page[] = LABS.flatMap((lab) =>
  lab.features.map((feature) => ({
    lab,
    feature,
    path: `${lab.id}/${feature.slug && `${feature.slug}/`}`,
    file: feature.slug ? `${lab.id}-${feature.slug}` : lab.id,
  })),
);

/** Finds the page for an address, and the folder that holds the Lab. An unknown name opens Hyperlink. */
export function locate(pathname: string, hash = ""): { root: string; page: Page } {
  const parts = pathname.replace(/index\.html$/, "").split("/");
  const at = parts.findIndex((part) => LABS.some((lab) => lab.id === part));
  const id = at < 0 ? hash.slice(1) : parts[at];
  const pages = PAGES.filter((page) => page.lab.id === id);
  return {
    root: at < 0 ? parts.join("/") : `${parts.slice(0, at).join("/")}/`,
    page: pages.find((page) => page.feature.slug === parts[at + 1]) ?? pages[0] ?? PAGES[0],
  };
}
