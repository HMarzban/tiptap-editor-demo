// Also install @tiptap/starter-kit. Call createEditor with an empty element.
import { Editor } from '@tiptap/core'
import StarterKit from '@tiptap/starter-kit'
import { Indent } from '@docs.plus/extension-indent'

export const createEditor = (element: HTMLElement) =>
  new Editor({
    element,
    content:
      '<p>Press Tab at the start of this line.</p><ul><li><p>Tab also works in a list.</p></li><li><p>Try it here.</p></li></ul>',
    extensions: [StarterKit, Indent]
  })
