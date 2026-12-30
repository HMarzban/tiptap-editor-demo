// For Tiptap 3.33.1+. Also run: npm install @tiptap/starter-kit
// Then call createEditor with an empty element.
import { Editor } from '@tiptap/core'
import StarterKit from '@tiptap/starter-kit'
import { HyperMultimediaKit, composeMediaActions, type MediaAction } from '@docs.plus/extension-hypermultimedia'
import '@docs.plus/extension-hypermultimedia/styles.css'

export const createEditor = (element: HTMLElement) =>
  new Editor({
    element,
    content: '<h2>Notes on Saturn</h2><p>In 2013, Cassini saw Saturn hide the Sun.</p><img src="https://images-assets.nasa.gov/image/PIA17172/PIA17172~large.jpg" alt="Saturn in front of the Sun" width="496" height="193">',
    extensions: [
      StarterKit,
      HyperMultimediaKit.configure({
        mediaActions: (defaults) =>
          composeMediaActions(defaults)
            .add(setAsCover, { after: 'caption' })
            .toOverflow('download')
            .remove('copy')
            .result(),
        Youtube: { width: 640, height: 360 }
      })
    ]
  })

// Your action: a star button that moves the image to the top of the document.
const setAsCover: MediaAction = {
  id: 'cover',
  label: () => 'Set as cover',
  icon: () =>
    '<svg viewBox="0 0 24 24" width="20" height="20"><path fill="currentColor" d="m12 2 3 7 7 .6-5.3 4.7 1.6 7.2L12 17.7 5.7 21.5l1.6-7.2L2 9.6 9 9z"/></svg>',
  placement: 'inline',
  run: ({ editor, nodePos }) => {
    const image = editor.state.doc.nodeAt(nodePos)
    if (!image) return
    const { tr } = editor.state
    editor.view.dispatch(tr.delete(nodePos, nodePos + image.nodeSize).insert(0, image))
  }
}
