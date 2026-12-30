// Also install @tiptap/starter-kit. Call createEditor with an empty element.
import { Editor } from '@tiptap/core'
import StarterKit from '@tiptap/starter-kit'
import { HyperMultimediaKit } from '@docs.plus/extension-hypermultimedia'
import '@docs.plus/extension-hypermultimedia/styles.css'

export const createEditor = (element: HTMLElement) =>
  new Editor({
    element,
    content: '<h2>Notes on Saturn</h2><p>More to see and hear:</p><img src="https://images-assets.nasa.gov/image/PIA17172/PIA17172~large.jpg" alt="Saturn in front of the Sun" width="480" height="187">',
    extensions: [
      StarterKit,
      HyperMultimediaKit.configure({
        // All nine types are on. Paste an image URL or the URL of a service.
        // For a video or audio file, call setVideo({ src }) or setAudio({ src }).
        // nocookie: the privacy address of YouTube.
        Youtube: { width: 640, height: 360, nocookie: true },
        Vimeo: { width: 640, height: 360 },
        Loom: { width: 640, height: 360 }
      })
    ]
  })
