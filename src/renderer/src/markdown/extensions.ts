// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Extensões do Tiptap da visualização editável do Markdown, também usadas para montar a página impressa
 * (o mesmo esquema: só os elementos conhecidos, sem HTML embutido nem scripts).
 */
import StarterKit from '@tiptap/starter-kit'
import { Markdown } from '@tiptap/markdown'
import { TaskItem, TaskList } from '@tiptap/extension-list'
import { TableKit } from '@tiptap/extension-table'
import Image from '@tiptap/extension-image'
import type { Extensions } from '@tiptap/react'

export const EXTERNAL = /^(https?:|mailto:)/i

/**
 * Imagens aparecem como uma etiqueta com o texto alternativo (o arquivo não é carregado: o app não lê
 * arquivos que o usuário não abriu). O endereço é preservado no Markdown.
 */
const ImagePlaceholder = Image.extend({
  renderHTML({ HTMLAttributes }) {
    const src = String(HTMLAttributes.src ?? '')
    const alt = String(HTMLAttributes.alt ?? '')
    return ['span', { class: 'md-image', title: src, 'data-src': src }, `🖼 ${alt || src}`]
  }
})

export const MARKDOWN_INDENTATION = { style: 'space', size: 2 } as const

export function markdownExtensions(): Extensions {
  return [
    StarterKit.configure({
      link: { openOnClick: false, autolink: true, protocols: ['mailto'], isAllowedUri: (url) => EXTERNAL.test(url) || !/^[a-z][a-z0-9+.-]*:/i.test(url) }
    }),
    TaskList,
    TaskItem.configure({ nested: true }),
    TableKit.configure({ table: { resizable: false } }),
    ImagePlaceholder.configure({ allowBase64: false }),
    Markdown.configure({ indentation: MARKDOWN_INDENTATION })
  ]
}
