// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/** Canais IPC do Exibir HTML (só tipos importados: o preload roda em sandbox). */
import type { HtmlPreviewApi } from './htmlPreview'

export const HtmlPreviewChannels = {
  open: 'html-preview:session:open',
  update: 'html-preview:session:update',
  issues: 'html-preview:session:issues',
  close: 'html-preview:session:close'
} as const satisfies Record<keyof HtmlPreviewApi, string>
