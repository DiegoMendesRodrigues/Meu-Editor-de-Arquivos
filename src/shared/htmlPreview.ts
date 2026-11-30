// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Exibir HTML: contrato entre o Renderer e o Main. O HTML do documento é servido pelo protocolo controlado
 * `mea-preview://<sessão>/...` (src/main/htmlPreview/) e mostrado num iframe com sandbox; o Renderer nunca insere o
 * HTML no próprio DOM. Só tipos aqui (o preload em sandbox importa apenas tipos e canais).
 */

export const HTML_PREVIEW_SCHEME = 'mea-preview'

/** Seguro: sem JavaScript. Interativo: scripts na origem isolada do preview (sem rede, sem acesso ao app). */
export type HtmlPreviewMode = 'safe' | 'interactive'

export const HTML_PREVIEW_LIMITS = {
  /** Tamanho máximo do documento enviado ao preview (caracteres). */
  documentChars: 10 * 1024 * 1024,
  /** Tamanho máximo de um recurso local servido (CSS, imagem, fonte, mídia). */
  resourceBytes: 50 * 1024 * 1024,
  /** Sessões abertas por janela. */
  sessions: 32,
  debounceMinMs: 300,
  debounceMaxMs: 2000,
  debounceDefaultMs: 500
} as const

export const HTML_PREVIEW_ERROR_CODES = ['notHtml', 'tooLarge', 'notAuthorized', 'unknownSession', 'failed'] as const
export type HtmlPreviewErrorCode = (typeof HTML_PREVIEW_ERROR_CODES)[number]

export type HtmlPreviewResponse<T> = { ok: true; data: T } | { ok: false; code: HtmlPreviewErrorCode }

export interface HtmlPreviewOpenInput {
  /** Id do documento no Renderer (só para registro; o Main não confia nele). */
  documentId: string
  /** Caminho do arquivo no disco (precisa estar autorizado) ou null para documento ainda não salvo. */
  path: string | null
}

export interface HtmlPreviewSession {
  sessionId: string
  /** Base dos recursos relativos: pasta aberta, pasta do arquivo ou null (documento sem caminho). */
  rootLabel: string | null
}

export interface HtmlPreviewUpdateInput {
  sessionId: string
  /** Contador crescente do Renderer: uma atualização mais antiga que a última aplicada é descartada. */
  revision: number
  html: string
  mode: HtmlPreviewMode
  /** Recursos remotos (https) permitidos nesta sessão, por escolha explícita do usuário. */
  allowRemote: boolean
}

export interface HtmlPreviewUpdateResult {
  /** Endereço do documento no protocolo do preview (com a revisão na query, para recarregar). */
  url: string
  /** false quando a atualização foi descartada por ser mais antiga que a última aplicada. */
  applied: boolean
}

/** O que o preview recusou ou não encontrou desde a última atualização (caminhos relativos à raiz, no máximo 50). */
export interface HtmlPreviewIssues {
  missing: string[]
  blocked: string[]
}

export interface HtmlPreviewApi {
  open(input: HtmlPreviewOpenInput): Promise<HtmlPreviewResponse<HtmlPreviewSession>>
  update(input: HtmlPreviewUpdateInput): Promise<HtmlPreviewResponse<HtmlPreviewUpdateResult>>
  issues(sessionId: string): Promise<HtmlPreviewResponse<HtmlPreviewIssues>>
  close(sessionId: string): Promise<void>
}
