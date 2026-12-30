// For Tiptap 3.33.1+. Also run: npm install @tiptap/starter-kit
// Then call createEditor with an empty element.
import { Editor } from '@tiptap/core'
import StarterKit from '@tiptap/starter-kit'
import {
  Hyperlink,
  createHyperlinkPopover,
  editHyperlinkPopover,
  previewHyperlinkPopover
} from '@docs.plus/extension-hyperlink'
import '@docs.plus/extension-hyperlink/styles.css'
import '@docs.plus/extension-hyperlink/hovercard.css'

export const createEditor = (element: HTMLElement) =>
  new Editor({
    element,
    content: '<h2>Notes on Saturn</h2><p>The rings of <a href="https://en.wikipedia.org/wiki/Saturn">Saturn</a> puzzled Galileo in 1610. He took them for two moons.</p>',
    extensions: [
      // Hyperlink replaces the built-in link mark.
      StarterKit.configure({ link: false }),
      Hyperlink.configure({
        hovercard: {
          fetchMetadata: async ({ href }) => {
            const page = await summary(href)
            return page && {
              title: page.title,
              description: page.extract,
              image: page.thumbnail && { url: page.thumbnail.source }
            }
          }
        },
        popovers: {
          previewHyperlink: previewHyperlinkPopover,
          editHyperlink: editHyperlinkPopover,
          createHyperlink: createHyperlinkPopover
        }
      })
    ]
  })

// Demo data: Wikipedia only. For other sites, ask your own server.
async function summary(href: string) {
  const [, title] = href.match(/en\.wikipedia\.org\/wiki\/([^?#]+)/) ?? []
  if (!title) return null
  const answer = await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${title}`)
  return answer.ok ? answer.json() : null
}
