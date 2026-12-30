# docs.plus Extension Lab

Try the six open-source [docs.plus](https://docs.plus) extensions for [Tiptap 3](https://tiptap.dev/) in a live editor. Press one button to see what each one does, then copy the complete file.

**Live:** [lab.docs.plus](https://lab.docs.plus/)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/lab-dark.png" />
  <img src="docs/lab-light.png" alt="The Extension Lab: a live editor with a hover card open on a link, and the code that makes it" />
</picture>

| Extension | Try it | What it does |
| --- | --- | --- |
| [Hyperlink](https://www.npmjs.com/package/@docs.plus/extension-hyperlink) | [Open](https://lab.docs.plus/hyperlink/) | Turns pasted and typed URLs into links, with popovers |
| [HyperMultimedia](https://www.npmjs.com/package/@docs.plus/extension-hypermultimedia) | [Open](https://lab.docs.plus/hypermultimedia/) | Turns a pasted URL into an image, a video or an embed |
| [Indent](https://www.npmjs.com/package/@docs.plus/extension-indent) | [Open](https://lab.docs.plus/indent/) | Makes Tab indent paragraphs with real spaces |
| [Inline Code](https://www.npmjs.com/package/@docs.plus/extension-inline-code) | [Open](https://lab.docs.plus/inline-code/) | Adds no extra character when the cursor leaves the code |
| [Mermaid](https://www.npmjs.com/package/@docs.plus/extension-mermaid) | [Open](https://lab.docs.plus/mermaid/) | Draws a live diagram under each Mermaid code block |
| [Placeholder](https://www.npmjs.com/package/@docs.plus/extension-placeholder) | [Open](https://lab.docs.plus/placeholder/) | Shows one hint in the empty block at the cursor |

Two extensions have a page for each feature:

- **Hyperlink:** [hover card](https://lab.docs.plus/hyperlink/hover-card/), [page title](https://lab.docs.plus/hyperlink/page-title/), [site icons](https://lab.docs.plus/hyperlink/site-icons/) and [link rules](https://lab.docs.plus/hyperlink/link-rules/).
- **HyperMultimedia:** [media types](https://lab.docs.plus/hypermultimedia/media-types/), [resize](https://lab.docs.plus/hypermultimedia/resize/), [custom toolbar](https://lab.docs.plus/hypermultimedia/custom-toolbar/) and [file upload](https://lab.docs.plus/hypermultimedia/file-upload/).

The Lab shows the same files that it runs. They are in [`src/lab/examples`](src/lab/examples).

The text and the code of each page show without JavaScript. Each page also has a Markdown copy for AI agents. Add `index.md` to the address of a page to read it. The [list of all pages](https://lab.docs.plus/index.md) is also in Markdown.

## Collaboration demo

The second page, [lab.docs.plus/collab](https://lab.docs.plus/collab/), is a React editor with a toolbar, tasks, images, themes and shared editing.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/app-screenshot-dark.png" />
  <img src="docs/app-screenshot-light.png" alt="The collaboration demo with its formatting toolbar and sample document" />
</picture>

1. Open it in two tabs in the same browser profile.
2. Type in one tab and watch the change appear in the other. Keep both tabs open, because the room has no durable storage.

The hosted page syncs tabs of one browser through BroadcastChannel. Different devices need your own signaling or Hocuspocus server. For the same demo on your machine, set `VITE_COLLAB=true` in `.env.local` before you start Vite.

## Quick start

Requirements: [Bun](https://bun.sh) 1.x.

```bash
bun install
bun run dev
```

Open the URL Vite prints (default `http://localhost:5173`).

Production build and local preview:

```bash
bun run build
bun run preview
```

Asset paths are relative, so one build works on `lab.docs.plus` and under the `github.io` project path.

## Stack

The Lab is plain TypeScript and Tiptap 3, built with Bun and Vite 8. The collaboration demo adds React 19 and Tailwind CSS 4. Quality checks: ESLint, TypeScript (`tsc -b`), Vitest, GitHub Actions. Optional realtime editing uses Yjs, **`y-webrtc`** (WebRTC + optional signaling WebSocket), or **`@hocuspocus/provider`** when you set a doc-sync WebSocket URL; see below.

## Optional collaboration

Multi-user editing (shared document, remote carets) can run from a **static** build.

**WebRTC path (`VITE_COLLAB=true`, no `VITE_COLLAB_WS_URL`):** uses [y-webrtc](https://github.com/yjs/y-webrtc). **ICE** uses public **Google STUN** (`stun.l.google.com`). **Signaling** is a **separate** WebSocket service (SDP/peer discovery); **Google does not provide y-webrtc signaling**, and old public relays often return connection errors, so this repo **defaults to no signaling URLs** to keep the console clean.

- **Same browser (multiple tabs / windows):** usually syncs via **BroadcastChannel** without any signaling server.
- **Two phones / two laptops:** you need either **`VITE_COLLAB_SIGNALING`** pointing at your own **`wss://`** server running the y-webrtc signaling binary (`y-webrtc-signaling`, port **4444** by default over `ws://` locally), **or** use **`VITE_COLLAB_WS_URL`** with a Hocuspocus-compatible server instead of WebRTC.

There is **no TURN relay** in this demo; strict NATs may still fail to peer even with signaling.

**Optional doc-sync WebSocket:** set **`VITE_COLLAB_WS_URL`** to a Hocuspocus-compatible **`wss://`** endpoint; then WebRTC is **not** used.

**`VITE_COLLAB_ROOM`** selects the room (optional). Copy **`.env.example`** into **`.env.local`** or set **`VITE_*`** in CI. The **GitHub Pages** workflow sets **`VITE_COLLAB=true`** so the hosted demo enables collab; it does **not** inject signaling URLs (same-browser demo stays quiet; cross-device needs your own `wss` or Hocuspocus).

**Content is not durable**; the default room is shared—treat it as a playground.

## Engineering decisions and scope

The editor extension list is composed in `createEditorExtensions.ts`; UI controls work through TipTap commands while ProseMirror owns document changes. Yjs handles shared state when collaboration is enabled. Provider setup is isolated from the toolbar so the same editor can use WebRTC or a Hocuspocus-compatible WebSocket service.

The docs.plus extensions come from npm, so the Lab tests the packages that users install. This is a playground, not a compatibility matrix for every extension release. It has no document database, accounts, authorization layer, or TURN service. Theme preferences can persist locally; document edits do not have a persistence adapter. After every peer closes, a fresh room starts with the sample content.

## Scripts

| Command | Purpose |
| --- | --- |
| `bun run dev` | Dev server |
| `bun run build` | Typecheck + production build |
| `bun run preview` | Serve `dist/` |
| `bun run lint` | ESLint |
| `bun run typecheck` | TypeScript only |
| `bun run test` | Vitest (single run) |
| `bun run test:watch` | Vitest watch |
| `bun run ci` | Lint, typecheck, test, build (same as CI) |

## Continuous integration

On push and on pull requests to `main` or `master`, CI runs `bun install --frozen-lockfile`, then lint, typecheck, test, and build.

## Where things live

- **Lab:** `index.html` is the template, and `src/lab/` holds the rest.
  - `labs.ts` lists the extensions, their features and all page text.
  - `examples/` holds the code that runs and shows. `runs.ts` holds the action of each button.
  - `page.ts` makes the HTML and the Markdown of a page. The browser uses the same functions after a click.
  - `pages-plugin.ts` is the Vite plugin that writes every page, its Markdown copy and the sitemap at build time.
- **Collaboration demo:** `collab/index.html` and `src/components/Editor/` (extensions are composed in `createEditorExtensions.ts`).
- **Defaults and sample HTML:** `src/config/`, `src/content/`.
- **ProseMirror root class and attributes:** `editorSurface.ts` and `.tiptap` in `src/index.css`.
- **Collaboration config:** `src/config/collaboration.ts`; shared provider typing in `src/lib/collabProvider.ts`. Only variables prefixed with **`VITE_`** are exposed to the browser.

## License

[MIT](LICENSE). Copyright (c) 2026 Hossein Marzban.
