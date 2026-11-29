// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/** Botão à direita das duas barras: alterna entre a visualização (Markdown, árvore do JSON, construtor da API) e o texto. */
import { Eye, ListTree, Pencil, Send } from 'lucide-react'
import * as cmd from '@/commands'
import { useT } from '@/i18n'
import { useShortcutText } from '@/keymap/dispatch'
import type { BarContext } from './context'

export function PreviewToggle({ ctx }: { ctx: BarContext }) {
  const t = useT()
  const k = useShortcutText()
  if (!ctx.hasPreview) return null
  const isMarkdown = ctx.kind === 'markdown'
  const isApi = ctx.kind === 'api'
  const keys = k('view.togglePreview')
  return (
    <button
      type="button"
      onClick={cmd.togglePreview}
      title={keys ? `${t('toolbar.togglePreview')} (${keys})` : t('toolbar.togglePreview')}
      className="flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded border border-border px-2.5 py-1 text-zinc-700 hover:bg-zinc-100"
    >
      {ctx.previewing ? <Pencil size={14} /> : isMarkdown ? <Eye size={14} /> : isApi ? <Send size={14} /> : <ListTree size={14} />}
      {ctx.previewing ? t('toolbar.editText') : isMarkdown ? t('toolbar.preview') : isApi ? t('apiClient.builder') : t('toolbar.tree')}
    </button>
  )
}
