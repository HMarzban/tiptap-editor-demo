// For Tiptap 3.33.1+. Also run: npm install @tiptap/starter-kit
// Then call createEditor with an empty element.
import { Editor } from '@tiptap/core'
import StarterKit from '@tiptap/starter-kit'
import {
  Hyperlink,
  createHyperlinkPopover,
  editHyperlinkPopover,
  linkIconFetcher,
  linkIconMap,
  previewHyperlinkPopover
} from '@docs.plus/extension-hyperlink'
import '@docs.plus/extension-hyperlink/styles.css'

// Your own icons come first. A value is an image URL, or a light and dark pair.
const own = linkIconMap({
  'github.com': {
    light: 'https://github.githubassets.com/favicons/favicon.svg',
    dark: 'https://github.githubassets.com/favicons/favicon-dark.svg'
  }
})
// Every other site: an icon service. It sees the site name and the visitor's IP address.
const fetched = linkIconFetcher({
  src: (origin) => `https://icons.duckduckgo.com/ip3/${new URL(origin).hostname}.ico`
})

export const createEditor = (element: HTMLElement) =>
  new Editor({
    element,
    content: '<h2>Notes on Saturn</h2><p>Sources: <a href="https://www.nasa.gov/">NASA</a> for photos, <a href="https://en.wikipedia.org/wiki/Saturn">Wikipedia</a> for history.</p><p></p>',
    extensions: [
      // Hyperlink replaces the built-in link mark.
      StarterKit.configure({ link: false }),
      Hyperlink.configure({
        linkIcon: (link) => own(link) ?? fetched(link),
        popovers: {
          previewHyperlink: previewHyperlinkPopover,
          editHyperlink: editHyperlinkPopover,
          createHyperlink: createHyperlinkPopover
        }
      })
    ]
  })
