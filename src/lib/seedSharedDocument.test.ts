/** @vitest-environment happy-dom */

import { getSchema } from "@tiptap/core";
import StarterKit from "@tiptap/starter-kit";
import { expect, it } from "vitest";
import * as Y from "yjs";
import { seedSharedDocument } from "./seedSharedDocument";

const schema = getSchema([StarterKit]);
const text = (doc: Y.Doc) => doc.getXmlFragment("default").toString();
const send = (from: Y.Doc, to: Y.Doc) =>
  Y.applyUpdate(to, Y.encodeStateAsUpdate(from));

it("keeps one copy when two tabs add the sample before they meet", () => {
  const [one, two] = [new Y.Doc(), new Y.Doc()];
  for (const doc of [one, two]) seedSharedDocument(doc, schema, "<h1>Hi</h1>");
  send(one, two);
  send(two, one);
  expect(text(one)).toBe('<heading level="1">Hi</heading>');
  expect(text(two)).toBe(text(one));
});

it("does not bring back sample text that another tab deleted", () => {
  const [one, two] = [new Y.Doc(), new Y.Doc()];
  seedSharedDocument(one, schema, "<h1>Hi</h1><p>Bye</p>");
  one.getXmlFragment("default").delete(0, 1);
  seedSharedDocument(two, schema, "<h1>Hi</h1><p>Bye</p>");
  send(one, two);
  expect(text(two)).toBe("<paragraph>Bye</paragraph>");
});
