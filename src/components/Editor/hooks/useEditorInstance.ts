import { useEditor } from "@tiptap/react";
import { useEffect, useState } from "react";
import * as Y from "yjs";
import { createEditorExtensions } from "../createEditorExtensions";
import {
  EMPTY_DOCUMENT_HTML,
  DEFAULT_EDITOR_PLACEHOLDER,
} from "@/config/editorDefaults";
import { buildEditorRootAttributes } from "../editorSurface";
import type { CollabSyncProvider } from "@/lib/collabProvider";
import { seedSharedDocument } from "@/lib/seedSharedDocument";

export type EditorCollaborationBinding = {
  ydoc: Y.Doc;
  provider: CollabSyncProvider;
};

export interface UseEditorInstanceParams {
  initialContent?: string;
  placeholder?: string;
  collaboration?: EditorCollaborationBinding;
}

export function useEditorInstance({
  initialContent = EMPTY_DOCUMENT_HTML,
  placeholder = DEFAULT_EDITOR_PLACEHOLDER,
  collaboration,
}: UseEditorInstanceParams) {
  const [spellCheck, setSpellCheck] = useState(true);

  const editor = useEditor({
    /** TipTap v3 defaults this off; without it, React never re-renders on edits (footer metrics stay at 0). */
    shouldRerenderOnTransaction: true,
    extensions: createEditorExtensions({ placeholder, collaboration }),
    content: collaboration ? undefined : initialContent,
    editorProps: {
      attributes: buildEditorRootAttributes(spellCheck),
    },
  });

  const ydoc = collaboration?.ydoc;
  useEffect(() => {
    // A room that a server saved already has its own text.
    if (editor?.isEmpty && ydoc) {
      seedSharedDocument(ydoc, editor.schema, initialContent);
    }
  }, [editor, ydoc, initialContent]);

  useEffect(() => {
    if (!editor) {
      return;
    }
    editor.setOptions({
      editorProps: {
        attributes: buildEditorRootAttributes(spellCheck),
      },
    });
  }, [spellCheck, editor]);

  return { editor, spellCheck, setSpellCheck };
}
