import "@fontsource-variable/inter";
import "./lab.css";
import type { Editor } from "@tiptap/core";
import { closeHistory } from "@tiptap/pm/history";
import type { Node } from "@tiptap/pm/model";
import { MarkdownManager } from "@tiptap/markdown";
import { changed, folded, plain, ranges } from "./highlight";
import { PAGES, locate } from "./labs";
import { SITE, adviceOf, example, featureRow, installOf, linksOf, pageTitle, startText } from "./page";
import { RUNS, canHover } from "./runs";

type View = "Code" | "CSS" | "JSON" | "HTML" | "Markdown";

const $ = (id: string) => document.getElementById(id) as HTMLElement;
const SOURCES = import.meta.glob<string>("./examples/*", {
  query: "?raw",
  import: "default",
  eager: true,
});
const EXAMPLES = import.meta.glob<{ createEditor: (element: HTMLElement) => Editor }>(
  "./examples/*.ts",
);
const source = (file: string) => SOURCES[`./examples/${file}`];

const { root } = locate(location.pathname);
let page = PAGES[0];
let view: View = "Code";
let editor: Editor | undefined;
let markdown: MarkdownManager | undefined;
let start: Node | undefined;
/** Outputs of the untouched document. The page marks every line that differs from them. */
let before: Partial<Record<View, string>> = {};
let opening = 0;
let busy = false;

/** Puts each top-level block on its own line. */
const blocks = (html: string) => {
  const box = document.createElement("template");
  box.innerHTML = html;
  return [...box.content.children].map((block) => block.outerHTML).join("\n");
};

const read = (which: View): string => {
  if (which === "Code") return source(`${page.file}.ts`).trimEnd();
  if (which === "CSS") return source(`${page.lab.id}.css`).trimEnd();
  if (!editor || !markdown) return "";
  if (which === "JSON") return JSON.stringify(editor.getJSON(), null, 2);
  if (which === "HTML") return blocks(editor.getHTML());
  return markdown.serialize(editor.getJSON()).trimEnd();
};

const show = () => {
  const out = $("out");
  let marks: boolean[];
  if (view === "Code") {
    const { code, marks: added } = example(page, source);
    marks = added;
    out.innerHTML = page.feature.slug ? folded(code, added, page.feature.helper) : plain(code, added);
  } else {
    const text = read(view);
    const lines = text.split("\n");
    marks = view === "CSS" ? [] : changed(lines, (before[view] ?? text).split("\n"));
    out.innerHTML = plain(lines, marks, view === "CSS" || view === "JSON");
  }
  // Colour alone would hide the marks from people who cannot see it.
  const where = ranges(marks);
  const what = view === "Code" ? "Added lines" : "Changed lines";
  out.setAttribute("aria-label", where ? `${view}. ${what}: ${where}.` : view);
};

/** Scrolls the panel, never the page, to the first changed line of an output. */
const toChange = () => {
  const line = view === "Code" ? null : $("out").querySelector<HTMLElement>(".changed");
  $("out").scrollTop = line ? Math.max(0, line.offsetTop - 60) : 0;
};

const setView = (next: View) => {
  view = next;
  const all: View[] = ["Code", ...(page.lab.css ? ["CSS" as const] : []), "JSON", "HTML", "Markdown"];
  const box = $("views");
  if (box.childElementCount !== all.length)
    box.replaceChildren(
      ...all.map((name) => {
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = button.dataset.name = name;
        button.onclick = () => {
          $("out").classList.remove("fresh");
          setView(name);
        };
        return button;
      }),
    );
  for (const button of box.querySelectorAll("button"))
    button.setAttribute("aria-pressed", String(button.dataset.name === view));
  $("copy").textContent = copyLabel();
  show();
  toChange();
};

const copyLabel = () => (view === "Code" || view === "CSS" ? "Copy file" : "Copy");

/** Marks the open page in both rows. The links stay in place, so keyboard focus stays too. */
const markRows = (last: typeof page) => {
  const features = $("features");
  if (last.lab !== page.lab) {
    features.innerHTML = featureRow(page, root);
    features.hidden = !features.innerHTML;
    features.setAttribute("aria-label", `${page.lab.name} features`);
  }
  for (const link of document.querySelectorAll("#names a, #features a")) {
    const name = link.getAttribute("data-name");
    const inFeatures = link.parentElement === features;
    const open = name === (inFeatures ? page.feature.name : page.lab.name);
    if (open) link.setAttribute("aria-current", inFeatures || !page.feature.slug ? "page" : "true");
    else link.removeAttribute("aria-current");
  }
};

const showPage = (last: typeof page) => {
  const { lab, feature } = page;
  const touch = canHover() ? undefined : feature.touch;
  markRows(last);
  document.title = pageTitle(page);
  document.querySelector<HTMLLinkElement>("link[rel=canonical]")!.href = SITE + page.path;
  $("title").textContent = `${feature.title}.`;
  $("about").textContent = touch?.about ?? feature.about;
  $("go").textContent = touch?.action ?? feature.action;
  $("install").textContent = installOf(lab);
  $("advice").innerHTML = adviceOf(lab);
  $("links").innerHTML = linksOf(page);
  $("out").classList.toggle("fresh", Boolean(feature.slug));
};

async function createEditor(note: string) {
  const turn = ++opening;
  busy = false;
  // Writing the same text again would make a screen reader say it again.
  if ($("note").textContent !== note) $("note").textContent = note;
  $("go").toggleAttribute("disabled", true);
  editor?.destroy();
  editor = undefined;

  const module = await EXAMPLES[`./examples/${page.file}.ts`]().catch(() => null);
  // A faster click on another page wins.
  if (turn !== opening) return;
  const box = $("editor");
  if (!module) {
    box.textContent = "The editor did not load. Check your connection and reload the page.";
    return;
  }
  const host = document.createElement("div");
  box.replaceChildren(host);
  box.scrollTop = 0;
  editor = module.createEditor(host);
  // StarterKit adds its empty last paragraph on the first transaction. Do that now, so the
  // page does not mark it as a change. It also keeps `focus()` from throwing in Safari.
  editor.view.dispatch(editor.state.tr);
  editor.setOptions({
    editorProps: {
      attributes: { "aria-label": `${page.lab.name} editor`, "aria-describedby": "about" },
      // The button must never scroll the page. Typing scrolls as usual.
      handleScrollToSelection: () => busy,
    },
  });
  markdown = new MarkdownManager({ extensions: editor.extensionManager.baseExtensions });
  start = editor.state.doc;
  before = { JSON: read("JSON"), HTML: read("HTML"), Markdown: read("Markdown") };
  editor.on("update", () => {
    if (view !== "Code" && view !== "CSS") show();
  });
  if (view !== "Code" && view !== "CSS") show();
  $("go").toggleAttribute("disabled", false);
}

function open() {
  const last = page;
  const found = locate(location.pathname, location.hash);
  page = found.page;
  // Old addresses such as `/#mermaid` move to the real page.
  if (location.hash) history.replaceState(null, "", `${root}${page.path}`);
  showPage(last);
  $("editor").innerHTML = `<div class="ProseMirror">${startText(source(`${page.file}.ts`))}</div>`;
  setView("Code");
  return createEditor(canHover() || !page.feature.touch ? (page.feature.note ?? "") : "");
}

const copy = (button: HTMLElement, text: () => string, box: HTMLElement, label: () => string) => {
  let timer = 0;
  button.onclick = async () => {
    let message = "Copied";
    try {
      await navigator.clipboard.writeText(text());
    } catch {
      message = "Text selected";
      // A closed fold would leave its lines out.
      for (const fold of box.querySelectorAll<HTMLElement>(".fold[aria-expanded=false]")) fold.click();
      getSelection()?.selectAllChildren(box);
    }
    button.textContent = $("status").textContent = message;
    clearTimeout(timer);
    timer = window.setTimeout(() => {
      button.textContent = label();
      $("status").textContent = "";
    }, 1600);
  };
};

copy($("copy"), () => read(view), $("out"), copyLabel);
copy($("copy-install"), () => $("install").textContent ?? "", $("install"), () => "Copy");

$("out").onclick = ({ target }) => {
  const button = (target as Element).closest<HTMLElement>(".fold");
  if (!button) return;
  const lines = button.nextElementSibling as HTMLElement;
  lines.hidden = !lines.hidden;
  button.setAttribute("aria-expanded", String(!lines.hidden));
  button.textContent = `${lines.hidden ? "Show" : "Hide"} ${button.dataset.label}`;
};

$("go").onclick = async () => {
  if (!editor || busy) return;
  const turn = opening;
  const say = (text: string) => {
    if (turn === opening) $("note").textContent = text;
  };
  busy = true;
  try {
    // A second press starts again from the start text. Media types goes on to the next type.
    if (start && !editor.state.doc.eq(start) && page.feature.slug !== "media-types") {
      // Its own undo step, so one undo brings the visitor's own text back.
      editor.view.dispatch(closeHistory(editor.state.tr));
      editor.commands.setContent(start.toJSON());
      // Show the start text for a moment. Without it, a second press looks like nothing happened.
      say("");
      await new Promise((done) => setTimeout(done, 250));
      if (turn !== opening) return;
    }
    say(await RUNS[page.file](editor, say));
    if (turn === opening && view !== "Code" && view !== "CSS") toChange();
  } catch (error) {
    // The visitor left during the action, so its editor is gone.
    if (turn !== opening) return;
    say("That did not work. Press Reset and try again.");
    console.error(error);
  }
  if (turn === opening) busy = false;
};
$("reset").onclick = () => createEditor("Start text is back.");

const device = matchMedia("(prefers-color-scheme: dark)");
const { dataset } = document.documentElement;
const isDark = () => (dataset.theme ? dataset.theme === "dark" : device.matches);
const setTheme = (theme: string | null) => {
  if (theme === "light" || theme === "dark") dataset.theme = theme;
  else delete dataset.theme;
  $("theme").title = `Switch to ${isDark() ? "light" : "dark"} theme`;
};
/** Another tab or the collab demo can change the stored theme. */
const syncTheme = () => {
  try {
    setTheme(localStorage.getItem("theme"));
  } catch {
    setTheme(null);
  }
};
$("theme").onclick = () => {
  const dark = !isDark();
  // Back at the theme of the device: follow the device again.
  const theme = dark === device.matches ? null : dark ? "dark" : "light";
  setTheme(theme);
  try {
    if (theme) localStorage.setItem("theme", theme);
    else localStorage.removeItem("theme");
  } catch {
    // Storage can be blocked. The theme then lasts until the page closes.
  }
};
device.addEventListener("change", syncTheme);
addEventListener("pageshow", syncTheme);
addEventListener("storage", syncTheme);
syncTheme();

// The rows change the page without a reload. Every other click stays a normal link.
document.addEventListener("click", (event) => {
  const link = (event.target as Element).closest<HTMLAnchorElement>("#names a, #features a");
  if (!link || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  if (link.href !== location.href) history.pushState(null, "", link.href);
  open();
  $("status").textContent = `${page.lab.name}, ${page.feature.name}.`;
});
addEventListener("popstate", open);

// The upload example listens on the whole page. Its code must work only where the page shows it.
document.addEventListener("editorFileUpload", (event) => {
  if (page.feature.slug !== "file-upload") event.stopImmediatePropagation();
});

// Relative links must not move when the address changes. Not the stylesheet: Chrome would load it again.
for (const link of document.querySelectorAll<HTMLAnchorElement | HTMLLinkElement>("a[href], link[rel=icon]"))
  link.setAttribute("href", link.href);
open();
