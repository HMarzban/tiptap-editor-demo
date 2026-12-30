// For Tiptap 3.33.1+. Also run: npm install @tiptap/starter-kit
// Then call createEditor with an empty element.
import { Editor } from '@tiptap/core'
import StarterKit from '@tiptap/starter-kit'
import { InlineCode } from '@docs.plus/extension-inline-code'
import './inline-code.css'

export const createEditor = (element: HTMLElement) =>
  new Editor({
    element,
    content: '<p>Type a word between two backticks:</p>',
    extensions: [
      // Inline Code replaces the built-in code mark.
      StarterKit.configure({ code: false }),
      InlineCode
    ]
  })
