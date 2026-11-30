// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Arquivos de texto grandes: faixas de tamanho, limites e o contrato Renderer ↔ Main.
 *
 * - Até `LIGHT_EDIT_BYTES`: documento normal.
 * - Até `LARGE_FILE_BYTES`: "edição leve" (documento inteiro no Monaco, sem os recursos caros).
 * - Até `LARGE_FILE_MAX`: "arquivo grande", editado por janelas. O conteúdo fica no Main como uma lista de trechos
 *   (arquivo original + arquivos de trabalho); o Monaco recebe só a janela atual (alguns MB de linhas inteiras).
 *   Busca, substituir tudo, quebra de linha, hash e salvar percorrem o arquivo inteiro numa thread do Main.
 *
 * Só tipos e constantes (o preload importa os canais de `largeFileChannels.ts`).
 */
import type { Encoding, Eol } from './ipc'

const MB = 1024 * 1024

/** Acima disto o documento abre em edição leve. */
export const LIGHT_EDIT_BYTES = 10 * MB
/** Acima disto o documento é editado por janelas. */
export const LARGE_FILE_BYTES = 50 * MB
/** Maior arquivo aceito. */
export const LARGE_FILE_MAX = 4 * 1024 * MB
/** Tamanho aproximado da janela entregue ao Monaco. */
export const WINDOW_BYTES = 4 * MB
/** Maior janela aceita de volta (o texto editado pode crescer). */
export const WINDOW_MAX_BYTES = 64 * MB
/** Linha maior que isto não cabe numa janela editável: aparece cortada e só para leitura. */
export const LINE_MAX_BYTES = 8 * MB
/** Ocorrências listadas de uma vez. */
export const FIND_ALL_MAX = 10_000
/** Tempo limite das operações no arquivo inteiro. */
export const LARGE_OP_TIMEOUT_MS = 15 * 60_000

export type LargeTier = 'normal' | 'light' | 'large'

export const tierForSize = (size: number): LargeTier => (size > LARGE_FILE_BYTES ? 'large' : size > LIGHT_EDIT_BYTES ? 'light' : 'normal')

export interface LargeFileMeta {
  size: number
  mtimeMs: number
}

/** Situação do documento grande no Main. */
export interface LargeStatus {
  id: string
  path: string
  /** Tamanho atual do conteúdo (com as edições). */
  size: number
  /** Total de linhas; enquanto indexa, as linhas já conhecidas. */
  lineCount: number
  indexing: boolean
  /** Fração indexada do original (0–1). */
  indexed: number
  encoding: Encoding
  eol: Eol
  dirty: boolean
  canUndo: boolean
  canRedo: boolean
  /** Operação no arquivo inteiro em andamento. */
  op: { kind: LargeOpKind; progress: number } | null
  readOnly: boolean
  /** Versão do conteúdo (muda a cada edição e operação). */
  version: number
}

export type LargeOpKind = 'find' | 'findAll' | 'replaceAll' | 'convertEol' | 'hash' | 'save'

export interface LargeWindow {
  /** Primeira linha da janela (0 = primeira do arquivo). */
  fromLine: number
  /** Linha seguinte à última da janela (exclusiva). */
  toLine: number
  /** Texto das linhas, separadas por "\n" (sem a quebra da última). */
  text: string
  /** Alguma linha passou de `LINE_MAX_BYTES` e foi cortada: a janela fica só para leitura. */
  truncated: boolean
  /** Versão do conteúdo no Main (muda a cada edição); o commit confere. */
  version: number
}

export interface LargeFindQuery {
  query: string
  regex: boolean
  matchCase: boolean
  wholeWord: boolean
}

export interface LargeMatch {
  /** Linha (0 = primeira) e coluna (0 = primeira, em unidades UTF-16 como o Monaco). */
  line: number
  column: number
  length: number
  /** Trecho da linha (até 200 caracteres) para a lista de ocorrências. */
  preview?: string
}

export type LargeOpResult<T> = { status: 'done'; value: T } | { status: 'cancelled' } | { status: 'timeout' }

export type LargeSaveResult = { status: 'saved'; path: string; name: string; size: number } | { status: 'cancelled' }

export type LargeHashAlgorithm = 'md5' | 'sha1' | 'sha256' | 'sha512'

export interface LargeFileApi {
  /** Abre (ou reabre) a sessão do arquivo; devolve o id e começa a indexar em segundo plano. */
  open(path: string): Promise<LargeStatus>
  status(id: string): Promise<LargeStatus>
  /** Janela em volta da linha (0 = primeira). */
  readWindow(input: { id: string; line: number }): Promise<LargeWindow>
  /** Troca as linhas [fromLine, toLine) pelo texto da janela editada. */
  commitWindow(input: { id: string; fromLine: number; toLine: number; version: number; text: string }): Promise<LargeStatus>
  find(input: { id: string; opId: string; query: LargeFindQuery; line: number; column: number; backwards: boolean }): Promise<LargeOpResult<LargeMatch | null>>
  findAll(input: { id: string; opId: string; query: LargeFindQuery }): Promise<LargeOpResult<{ matches: LargeMatch[]; truncated: boolean }>>
  replaceAll(input: { id: string; opId: string; query: LargeFindQuery; replacement: string }): Promise<LargeOpResult<number>>
  convertEol(input: { id: string; opId: string; eol: Eol }): Promise<LargeOpResult<null>>
  setEncoding(input: { id: string; encoding: Encoding }): Promise<LargeStatus>
  hash(input: { id: string; opId: string; algorithm: LargeHashAlgorithm }): Promise<LargeOpResult<string>>
  cancel(opId: string): Promise<void>
  undo(id: string): Promise<LargeStatus>
  redo(id: string): Promise<LargeStatus>
  save(input: { id: string; opId: string }): Promise<LargeSaveResult>
  saveAs(input: { id: string; opId: string }): Promise<LargeSaveResult>
  /** Recarrega do disco (descarta as edições). */
  reload(id: string): Promise<LargeStatus>
  close(id: string): Promise<void>
}
