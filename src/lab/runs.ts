import type { Editor } from "@tiptap/core";

/** Does what a visitor would do, and returns the line that says what happened. */
export type Run = (editor: Editor, say: (text: string) => void) => string | Promise<string>;

/** The same test that the hover card uses. */
export const canHover = () => matchMedia("(hover: hover) and (pointer: fine)").matches;

const NO_ANSWER = "Wikipedia did not answer. Try again.";

const selectEnd = (editor: Editor) =>
  editor.commands.setTextSelection(editor.state.doc.content.size - 1);

/** Shows the end of the document inside the editor box. The page itself stays. */
const reveal = (editor: Editor) => {
  const box = editor.view.dom.closest("#editor");
  if (box) box.scrollTop = box.scrollHeight;
};

const selectWord = (editor: Editor, word: string) => {
  editor.state.doc.descendants((node, pos) => {
    const at = node.text?.indexOf(word) ?? -1;
    if (at >= 0) editor.commands.setTextSelection({ from: pos + at, to: pos + at + word.length });
  });
};

/** Sends a real paste event. Firefox drops the data of a constructed `ClipboardEvent`. */
const paste = (editor: Editor, what: string | File) => {
  const data = new DataTransfer();
  if (typeof what === "string") data.setData("text/plain", what);
  else data.items.add(what);
  const event = new Event("paste", { bubbles: true, cancelable: true });
  editor.view.dom.dispatchEvent(Object.defineProperty(event, "clipboardData", { value: data }));
};

/** Sends each character through `handleTextInput`, so input rules run. */
const type = (editor: Editor, text: string) => {
  const { view } = editor;
  for (const char of text) {
    const { from, to } = view.state.selection;
    const insert = () => view.state.tr.insertText(char, from, to);
    const handled = view.someProp("handleTextInput", (handle) =>
      handle(view, from, to, char, insert),
    );
    if (!handled) view.dispatch(insert());
  }
};

/** Checks until `find` gives a value or the time is over. */
const wait = async <T>(find: () => T | null | undefined | false, limit: number) => {
  for (const end = Date.now() + limit; Date.now() < end; ) {
    const found = find();
    if (found) return found;
    await new Promise((next) => setTimeout(next, 50));
  }
  return null;
};

/**
 * Keeps a simulated hover open. The real pointer is still on the button, and its next move
 * would close the card. So its moves wait until it reaches `target`, or until a press or a key.
 */
const hold = (target: string) => {
  const names = ["over", "out", "move", "leave"].flatMap((name) => [`pointer${name}`, `mouse${name}`]);
  const all = [...names, "pointerdown", "keydown"];
  const end = () => all.forEach((name) => removeEventListener(name, stop, true));
  const stop = (event: Event) => {
    if (!event.isTrusted) return;
    const reached = event.target instanceof Element && event.target.closest(target);
    if (reached || event.type === "pointerdown" || event.type === "keydown") end();
    else event.stopImmediatePropagation();
  };
  all.forEach((name) => addEventListener(name, stop, true));
};

const MEDIA: [name: string, type: string, url: string][] = [
  ["Image", "image", "https://images-assets.nasa.gov/image/PIA17172/PIA17172~large.jpg"],
  [
    "Video",
    "video",
    "https://images-assets.nasa.gov/video/GSFC_20121025_Saturn_m11038_Storm/GSFC_20121025_Saturn_m11038_Storm~small.mp4",
  ],
  ["Audio", "audio", "https://docs.plus/demo-assets/demo-audio.mp3"],
  ["YouTube", "youtube", "https://www.youtube.com/watch?v=xrGAQCq9BMU"],
  ["Vimeo", "vimeo", "https://vimeo.com/11386048"],
  ["Loom", "loom", "https://www.loom.com/share/e5b8c04bca094dd8a5507925ab887002"],
  ["SoundCloud", "soundcloud", "https://soundcloud.com/nasa/cassini-saturn-radio-emissions-1"],
  ["Spotify", "spotify", "https://open.spotify.com/track/6JN1TOTbij0lynXvKNUlFw"],
  ["X", "x", "https://x.com/NASAJPL/status/908661071518375936"],
];

/** Draws the rings of Saturn from their real distances in km, as a PNG file. */
const drawRings = async () => {
  const canvas = document.createElement("canvas");
  canvas.width = 640;
  canvas.height = 330;
  const pen = canvas.getContext("2d")!;
  pen.fillStyle = "#0b1220";
  pen.fillRect(0, 0, canvas.width, canvas.height);
  const scale = 305 / 140_220;
  const ring = (from: number, to: number, colour: string) => {
    pen.beginPath();
    pen.lineWidth = Math.max(1, (to - from) * scale);
    pen.strokeStyle = colour;
    pen.arc(320, 322, ((from + to) / 2) * scale, Math.PI, 0);
    pen.stroke();
  };
  ring(0, 60_268, "#e3c98f");
  ring(66_900, 74_510, "#3a352c");
  ring(74_658, 92_000, "#75695a");
  ring(92_000, 117_580, "#d9c4a0");
  ring(122_170, 136_775, "#b5a285");
  ring(140_180, 140_680, "#8d8374");
  const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done));
  return new File([blob!], "saturn-rings.png", { type: "image/png" });
};

/** One action per example file. */
export const RUNS: Record<string, Run> = {
  hyperlink: (editor) => {
    selectWord(editor, "moons");
    paste(editor, "https://science.nasa.gov/saturn/moons/");
    return "“moons” is now a link.";
  },
  "hyperlink-hover-card": async (editor, say) => {
    const link = editor.view.dom.querySelector("a");
    if (!link) return "There is no link in the text. Press Reset.";
    if (!canHover()) {
      link.click();
      return "Preview open: Saturn.";
    }
    hold(".hyperlink-hovercard, #editor a");
    link.dispatchEvent(new PointerEvent("pointerover", { bubbles: true, pointerType: "mouse" }));
    const slow = setTimeout(() => say("Asking Wikipedia…"), 200);
    // The card opens within 500 ms, with data or in its loading state. No card means no answer.
    const card = () => document.querySelector(".hyperlink-hovercard");
    const open = await wait(card, 1500);
    if (open) await wait(() => !card()?.querySelector("[aria-busy]"), 10_000);
    clearTimeout(slow);
    const title = card()?.querySelector(".hyperlink-hovercard__title")?.textContent;
    return title ? `Card open: ${title}. Live data from Wikipedia.` : NO_ANSWER;
  },
  "hyperlink-page-title": async (editor, say) => {
    const url = "https://en.wikipedia.org/wiki/Rings_of_Saturn";
    selectEnd(editor);
    paste(editor, url);
    say("Getting the title…");
    const swapped = await wait(() => !editor.isDestroyed && !editor.getText().includes(url), 5000);
    if (!swapped) return NO_ANSWER;
    return `The title replaced the URL.${canHover() ? " Click in the text and undo to see the URL." : ""}`;
  },
  "hyperlink-site-icons": (editor) => {
    selectEnd(editor);
    paste(editor, "https://github.com/docs-plus/docs.plus");
    return "Link added. Its icon comes from the list in the code.";
  },
  "hyperlink-link-rules": (editor) => {
    selectEnd(editor);
    paste(editor, "https://blocked.example/saturn");
    return "Blocked. The URL stays text.";
  },
  hypermultimedia: (editor) => {
    selectEnd(editor);
    paste(editor, "https://www.youtube.com/watch?v=xrGAQCq9BMU");
    reveal(editor);
    return "YouTube video added.";
  },
  "hypermultimedia-media-types": (editor) => {
    let now = -1;
    editor.state.doc.forEach((node, pos) => {
      const at = MEDIA.findIndex(([, type]) => type === node.type.name);
      if (at < 0 || now >= 0) return;
      now = at;
      editor
        .chain()
        .deleteRange({ from: pos, to: pos + node.nodeSize })
        .insertContentAt(pos, { type: "paragraph" })
        .setTextSelection(pos + 1)
        .run();
    });
    if (now < 0) selectEnd(editor);
    const next = (now + 1) % MEDIA.length;
    const [name, kind, src] = MEDIA[next];
    // The kit has no paste rule for video and audio files, and it does not size a pasted image.
    if (kind === "image") editor.commands.setImage({ src, alt: "Saturn in front of the Sun", width: 496, height: 193 });
    else if (kind === "video") editor.commands.setVideo({ src, width: 640, height: 360 });
    else if (kind === "audio") editor.commands.setAudio({ src });
    else paste(editor, src);
    reveal(editor);
    return `${name}, ${next + 1} of ${MEDIA.length}.`;
  },
  "hypermultimedia-resize": async (editor) => {
    const { makeSmaller } = await import("./examples/hypermultimedia-resize");
    editor.state.doc.forEach((node) => {
      if (node.type.name === "image") makeSmaller(editor, node.attrs.keyId);
    });
    return "The image is now 240 px wide.";
  },
  "hypermultimedia-custom-toolbar": async (editor) => {
    const image = editor.view.dom.querySelector("img");
    if (!image) return "There is no image in the text. Press Reset.";
    if (canHover()) {
      hold("#editor img, .media-toolbar");
      image.dispatchEvent(new MouseEvent("mouseover", { bubbles: true }));
    } else image.click();
    const star = await wait(() => document.querySelector("[aria-label='Set as cover']"), 3000);
    return star ? "Toolbar open, with your star button." : "Point at the image to open its toolbar.";
  },
  "hypermultimedia-file-upload": async (editor) => {
    const file = await drawRings();
    selectEnd(editor);
    paste(editor, file);
    if (!(await wait(() => editor.view.dom.querySelector("img"), 3000))) return "The image did not load.";
    reveal(editor);
    return "Image added. Simulated: nothing is uploaded.";
  },
  indent: (editor) => {
    editor.commands.setTextSelection(1);
    editor.view.dom.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Tab", bubbles: true, cancelable: true }),
    );
    return "Two spaces added at the start of the line.";
  },
  "inline-code": (editor) => {
    selectEnd(editor);
    type(editor, " `code`");
    return "The word is code now. The backticks are gone.";
  },
  mermaid: async (editor) => {
    const block = editor.state.doc.firstChild;
    if (block) editor.commands.insertContentAt(block.nodeSize - 1, "\n  B --> C[Share it]");
    // On a phone the new step is below the edge of the box. The text holds it twice: source and drawing.
    await wait(() => editor.view.dom.textContent?.split("Share it").length === 3, 2000);
    reveal(editor);
    return "Step added. The diagram draws again.";
  },
  placeholder: (editor) => {
    selectEnd(editor);
    type(editor, "Hello");
    editor.commands.splitBlock();
    return "New empty line, with the hint.";
  },
};
