// For Tiptap 3.33.1+. Also run: npm install @tiptap/starter-kit
// Then call createEditor with an empty element.
import { Editor } from '@tiptap/core'
import StarterKit from '@tiptap/starter-kit'
import { HyperMultimediaKit } from '@docs.plus/extension-hypermultimedia'
import '@docs.plus/extension-hypermultimedia/styles.css'

export const createEditor = (element: HTMLElement) =>
  new Editor({
    element,
    content: '<h2>Notes on Saturn</h2><p>The rings, drawn to scale:</p>',
    extensions: [
      StarterKit,
      HyperMultimediaKit.configure({
        Youtube: { width: 640, height: 360 }
      })
    ]
  })

// The kit gives you each pasted image file. One listener serves every editor on the page.
// Without it, the file is dropped.
document.addEventListener('editorFileUpload', async (event) => {
  const { files, editor } = (event as CustomEvent<{ files: File[]; editor: Editor }>).detail
  const images = files.map(async (file) => {
    // Upload the file here, and use the URL that your server returns.
    const src = URL.createObjectURL(file)
    // Without a size, every image shows at 320 x 240.
    const size = await createImageBitmap(file).catch(() => null)
    return { type: 'image', attrs: { src, width: size?.width, height: size?.height, alt: file.name, keyId: crypto.randomUUID() } }
  })
  editor.commands.insertContent(await Promise.all(images))
})
