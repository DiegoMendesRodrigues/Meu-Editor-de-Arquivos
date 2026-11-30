// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Comandos do Exibir HTML (menu Exibir, faixa de opções, barra simples e mapeador de atalhos). Só dependem do store
 * do preview (leve), para o registro de atalhos continuar carregando sem o resto do app.
 */
import type { MessageKey } from '@shared/i18n'
import { activePreview, splitToggled, toggledView, useHtmlPreview } from './store'

export interface HtmlPreviewCommand {
  id: string
  label: MessageKey
  keys?: string[]
  run: () => void
  when?: () => boolean
}

const st = () => useHtmlPreview.getState()
const isHtmlActive = (): boolean => st().activeHtmlDoc !== null
const isOpen = (): boolean => activePreview().preview.view !== 'off'

export function toggleHtmlPreview(): void {
  const { id, preview } = activePreview()
  if (id) st().setView(id, toggledView(preview.view))
}

export function refreshHtmlPreview(): void {
  const { id, preview } = activePreview()
  if (id && preview.view !== 'off') st().requestRefresh(id)
}

export function toggleHtmlSplit(): void {
  const { id, preview } = activePreview()
  if (id && preview.view !== 'off') st().setView(id, splitToggled(preview.view))
}

export function toggleHtmlInteractive(): void {
  const { id, preview } = activePreview()
  if (id && preview.view !== 'off') st().setMode(id, preview.mode === 'interactive' ? 'safe' : 'interactive')
}

export const HTML_PREVIEW_COMMANDS: HtmlPreviewCommand[] = [
  // Ctrl+Shift+V só vale com um HTML ativo (nos outros documentos a tecla segue para o editor).
  { id: 'view.htmlPreview', label: 'menu.view.htmlPreview', keys: ['Ctrl+Shift+V'], run: toggleHtmlPreview, when: isHtmlActive },
  { id: 'view.htmlRefresh', label: 'menu.view.htmlRefresh', run: refreshHtmlPreview, when: isOpen },
  { id: 'view.htmlSplit', label: 'menu.view.htmlSplit', run: toggleHtmlSplit, when: isOpen },
  { id: 'view.htmlInteractive', label: 'menu.view.htmlInteractive', run: toggleHtmlInteractive, when: isOpen }
]
