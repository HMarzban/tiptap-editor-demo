import { createNodeFromContent } from "@tiptap/core";
import type { Node, Schema } from "@tiptap/pm/model";
import { prosemirrorToYXmlFragment } from "@tiptap/y-tiptap";
import * as Y from "yjs";

/** The field that Tiptap's Collaboration extension uses by default. */
const FIELD = "default";
const SEED_CLIENT_ID = 1;

/**
 * Adds the sample text to a shared document. Every tab writes it with the same
 * client ID, so Yjs sees one edit and keeps one copy, whichever tab is first.
 */
export function seedSharedDocument(ydoc: Y.Doc, schema: Schema, html: string) {
  const seed = new Y.Doc();
  seed.clientID = SEED_CLIENT_ID;
  const node = createNodeFromContent(html, schema, { slice: false }) as Node;
  prosemirrorToYXmlFragment(node, seed.getXmlFragment(FIELD));
  Y.applyUpdate(ydoc, Y.encodeStateAsUpdate(seed));
  seed.destroy();
}
