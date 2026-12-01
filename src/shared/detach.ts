// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Abas destacadas em janelas próprias (vários monitores) e trazidas de volta para a janela principal.
 * O conteúdo das abas viaja num "pacote" (documentos, terminais e sessões do console remoto); o Main guarda o
 * pacote até a janela de destino pedi-lo e transfere para ela a posse dos shells e das sessões SSH/Telnet.
 */
import { z } from 'zod'
import { ENCODINGS } from './textEncoding'

/** Limites do pacote (o conteúdo de cada documento segue o limite dos arquivos abertos, com folga para UTF-16). */
export const DETACH_LIMITS = { documents: 50, text: 64 * 1024 * 1024, windows: 16 } as const

const eolSchema = z.enum(['LF', 'CRLF', 'CR'])
const text = z.string().max(DETACH_LIMITS.text)

/** Documento destacado: o mesmo de `EditorDocument`, sem o id da janela de origem e sem arquivo grande. */
export const detachedDocumentSchema = z.object({
  path: z.string().min(1).max(4096).nullable(),
  name: z.string().min(1).max(1024),
  content: text,
  savedContent: text,
  language: z.string().max(64),
  encoding: z.enum(ENCODINGS),
  savedEncoding: z.enum(ENCODINGS).optional(),
  eol: eolSchema,
  savedEol: eolSchema.optional(),
  mode: z.enum(['preview', 'edit']),
  missingOnDisk: z.boolean().optional(),
  cloud: z.object({ id: z.string().max(200), path: z.string().max(4096), version: z.number().int().nonnegative() }).optional(),
  syncId: z.string().max(100).optional(),
  fileSize: z.number().nonnegative().optional(),
  pinned: z.boolean().optional(),
  /** Exibir HTML aberto para o documento (a janela de destino abre a própria sessão do preview). */
  htmlPreview: z.enum(['split', 'preview']).optional()
})
export type DetachedDocument = z.infer<typeof detachedDocumentSchema>

export const detachPayloadSchema = z.object({
  documents: z.array(detachedDocumentSchema).max(DETACH_LIMITS.documents),
  /** Índice do documento ativo em `documents` (-1 = nenhum). */
  activeIndex: z.number().int().min(-1).max(DETACH_LIMITS.documents),
  /** Arquivos grandes sem alterações: a janela de destino abre de novo pelo caminho (a sessão é da janela). */
  reopenPaths: z.array(z.string().min(1).max(4096)).max(DETACH_LIMITS.documents),
  /** Shells do terminal integrado (ids do Main). */
  terminals: z.array(z.number().int().positive()).max(10),
  /** Sessões do console SSH/Telnet. */
  remoteSessions: z.array(z.string().regex(/^s[0-9a-f]{16}$/)).max(10)
})
export type DetachPayload = z.infer<typeof detachPayloadSchema>

export const emptyPayload = (): DetachPayload => ({ documents: [], activeIndex: -1, reopenPaths: [], terminals: [], remoteSessions: [] })

/** O pacote leva alguma aba? */
export const payloadHasTabs = (p: DetachPayload): boolean =>
  p.documents.length + p.reopenPaths.length + p.terminals.length + p.remoteSessions.length > 0

/** Ficha do pacote entregue à janela de destino (`?detached=<token>`). */
export const detachTokenSchema = z.string().regex(/^[0-9a-f]{32}$/)

/** Caminhos abertos numa janela (para um documento não ficar editável em duas). */
export const openPathsSchema = z.array(z.string().min(1).max(4096)).max(500)

/** Chave de comparação de caminhos (Windows não diferencia maiúsculas). */
export const detachPathKey = (path: string): string => path.replace(/\\/g, '/').toLowerCase()

/**
 * Pasta do caminho (separador "\" ou "/"). A raiz fica com o separador: "C:\a.txt" → "C:\", "/a.txt" → "/".
 * Sem separador (nome solto), devolve "".
 */
export function parentFolder(path: string): string {
  const i = Math.max(path.lastIndexOf('/'), path.lastIndexOf('\\'))
  if (i < 0) return ''
  const head = path.slice(0, i)
  return head === '' || /^[A-Za-z]:$/.test(head) ? path.slice(0, i + 1) : head
}

export interface DetachApi {
  /** Esta janela é destacada? Devolve a ficha do pacote dela (ou null na janela principal). */
  token(): string | null
  /** Abre uma janela destacada com as abas do pacote. */
  open(payload: DetachPayload): Promise<void>
  /** Janela destacada: recebe o pacote (uma vez) e a posse dos shells e sessões. */
  take(token: string): Promise<DetachPayload | null>
  /** Janela destacada: devolve abas à principal; com `close`, a janela fecha em seguida. */
  giveBack(payload: DetachPayload, close: boolean): Promise<void>
  /** Janela principal: pede a todas as destacadas que devolvam as abas (antes de sair) e espera elas fecharem. */
  recallAll(): Promise<void>
  /** Informa os caminhos abertos nesta janela. */
  reportPaths(paths: string[]): Promise<void>
  /** Traz para a frente a janela que tem o caminho aberto; false se nenhuma outra tem. */
  focusPath(path: string): Promise<boolean>
  /** Abas devolvidas por uma janela destacada (só na principal). */
  onIncoming(listener: (payload: DetachPayload) => void): () => void
  /** Pedido da principal para devolver tudo (só nas destacadas). */
  onRecall(listener: () => void): () => void
  /** Caminhos abertos nas outras janelas. */
  onForeignPaths(listener: (paths: string[]) => void): () => void
}
