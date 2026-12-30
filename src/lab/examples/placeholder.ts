// Also install @tiptap/starter-kit. Call createEditor with an empty element.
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
