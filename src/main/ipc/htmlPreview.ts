// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/** IPC do Exibir HTML: abrir, atualizar e fechar sessões de preview (o protocolo serve o conteúdo). */
import { z } from 'zod'
import log from 'electron-log/main'
import { HTML_PREVIEW_LIMITS, type HtmlPreviewErrorCode, type HtmlPreviewResponse } from '@shared/htmlPreview'
import { HtmlPreviewChannels as C } from '@shared/htmlPreviewChannels'
import { handle } from './secure'
import { closeSession, openSession, PreviewError, sessionIssues, updateSession } from '../htmlPreview/service'

const sessionIdSchema = z.string().uuid()
const openSchema = z.object({ documentId: z.string().min(1).max(200), path: z.string().min(1).max(4096).nullable() }).strict()
const updateSchema = z
  .object({
    sessionId: sessionIdSchema,
    revision: z.number().int().min(0).max(Number.MAX_SAFE_INTEGER),
    html: z.string().max(HTML_PREVIEW_LIMITS.documentChars),
    mode: z.enum(['safe', 'interactive']),
    allowRemote: z.boolean()
  })
  .strict()

async function respond<T>(task: () => T | Promise<T>): Promise<HtmlPreviewResponse<T>> {
  try {
    return { ok: true, data: await task() }
  } catch (err) {
    let code: HtmlPreviewErrorCode = 'failed'
    if (err instanceof PreviewError) code = err.code
    else if (err instanceof z.ZodError) code = err.issues.some((i) => i.code === 'too_big') ? 'tooLarge' : 'failed'
    else log.warn('Exibir HTML:', err instanceof Error ? err.message : err)
    return { ok: false, code }
  }
}

export function registerHtmlPreviewHandlers(): void {
  handle(C.open, (e, raw: unknown) =>
    respond(() => {
      const input = openSchema.parse(raw)
      return openSession(e.sender, input.path)
    })
  )
  handle(C.update, (e, raw: unknown) => respond(() => updateSession(e.sender, updateSchema.parse(raw))))
  handle(C.issues, (e, raw: unknown) => respond(() => sessionIssues(e.sender, sessionIdSchema.parse(raw))))
  handle(C.close, (e, raw: unknown): void => {
    const id = sessionIdSchema.safeParse(raw)
    if (id.success) closeSession(e.sender, id.data)
  })
}
