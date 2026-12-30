// For Tiptap 3.33.1+. Also run: npm install @tiptap/starter-kit
// Then call createEditor with an empty element.
import { Editor } from '@tiptap/core'
import StarterKit from '@tiptap/starter-kit'
import { Mermaid } from '@docs.plus/extension-mermaid'
import '@docs.plus/extension-mermaid/styles.css'

export const createEditor = (element: HTMLElement) =>
  new Editor({
    element,
    content:
      '<pre><code class="language-mermaid">flowchart LR\n  A[Write] --> B[See it]</code></pre>',
    extensions: [StarterKit, Mermaid]
  })
