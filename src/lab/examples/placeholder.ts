// For Tiptap 3.33.1+. Also run: npm install @tiptap/starter-kit
// Then call createEditor with an empty element.
import { Editor } from '@tiptap/core'
import StarterKit from '@tiptap/starter-kit'
import { Placeholder } from '@docs.plus/extension-placeholder'
import './placeholder.css'

export const createEditor = (element: HTMLElement) =>
  new Editor({
    element,
    extensions: [
      StarterKit,
      Placeholder.configure({ placeholder: 'Write something …' })
    ]
  })
