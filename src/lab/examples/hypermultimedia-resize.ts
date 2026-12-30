// Also install @tiptap/starter-kit. Call createEditor with an empty element.
import { Editor } from '@tiptap/core'
import StarterKit from '@tiptap/starter-kit'
import { HyperMultimediaKit } from '@docs.plus/extension-hypermultimedia'
import '@docs.plus/extension-hypermultimedia/styles.css'

export const createEditor = (element: HTMLElement) =>
  new Editor({
    element,
    content: '<h2>Notes on Saturn</h2><figure data-hm-figure><img src="https://images-assets.nasa.gov/image/PIA17172/PIA17172~large.jpg" alt="Saturn in front of the Sun" width="480" height="187"><figcaption>Saturn hides the Sun. Cassini, 2013.</figcaption></figure>',
    extensions: [
      StarterKit,
      HyperMultimediaKit.configure({
        Youtube: { width: 640, height: 360 }
      })
    ]
  })

// Drag a corner to resize, or set the size from your own button.
export const makeSmaller = (editor: Editor, keyId: string) =>
  editor.commands.updateImageDimensions({ keyId, width: 240, height: 94 })
