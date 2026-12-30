// Also install @tiptap/starter-kit. Call createEditor with an empty element.
import { Editor } from '@tiptap/core'
import StarterKit from '@tiptap/starter-kit'
import {
  Hyperlink,
  createHyperlinkPopover,
  editHyperlinkPopover,
  previewHyperlinkPopover
} from '@docs.plus/extension-hyperlink'
import '@docs.plus/extension-hyperlink/styles.css'

export const createEditor = (element: HTMLElement) =>
  new Editor({
    element,
    content: '<h2>Notes on Saturn</h2><p>Saturn has more known moons than any other planet.</p>',
    extensions: [
      // Hyperlink replaces the built-in link mark.
      StarterKit.configure({ link: false }),
      Hyperlink.configure({
        popovers: {
          previewHyperlink: previewHyperlinkPopover,
          editHyperlink: editHyperlinkPopover,
          createHyperlink: createHyperlinkPopover
        }
      })
    ]
  })
