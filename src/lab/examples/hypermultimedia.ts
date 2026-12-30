// Also install @tiptap/starter-kit. Call createEditor with an empty element.
import { Editor } from '@tiptap/core'
import StarterKit from '@tiptap/starter-kit'
import { HyperMultimediaKit } from '@docs.plus/extension-hypermultimedia'
import '@docs.plus/extension-hypermultimedia/styles.css'

export const createEditor = (element: HTMLElement) =>
  new Editor({
    element,
    content: '<h2>Notes on Saturn</h2><p>In 2017, Cassini flew between Saturn and its rings.</p>',
    extensions: [
      StarterKit,
      HyperMultimediaKit.configure({
        Youtube: { width: 640, height: 360 }
      })
    ]
  })
