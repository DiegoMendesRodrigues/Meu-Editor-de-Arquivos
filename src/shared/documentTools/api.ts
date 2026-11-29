// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Contrato Renderer ↔ Main das ferramentas de documento que precisam do Main: bytes de arquivo (editor
 * hexadecimal), exportação para arquivo e a análise da pasta aberta (índice de símbolos e análise de código).
 * O resto (alinhar, delimitadores, substituição múltipla, JSON, XML, CSV) roda no Renderer, sem IPC.
 */
import type { LintSettings, SymbolInfo, ToolProblem } from './types'

/** Limite por chamada de leitura ou gravação de bytes. */
export const BINARY_MAX_CHUNK = 256 * 1024
/** Maior arquivo aceito no editor hexadecimal (os bytes vêm em blocos; o arquivo nunca é lido inteiro). */
export const BINARY_MAX_FILE = 4 * 1024 * 1024 * 1024
/** Maior conteúdo exportado (HTML, RTF, texto). */
export const EXPORT_MAX_CHARS = 64 * 1024 * 1024

export interface BinaryFileInfo {
  path: string
  name: string
  size: number
  /** Data de modificação no disco (para conferir antes de gravar). */
  mtimeMs: number
  readOnly: boolean
}

export interface BinaryReadRequest {
  path: string
  offset: number
  length: number
}

export interface BinaryReadResult {
  offset: number
  bytes: Uint8Array
  totalSize: number
}

export interface BinaryWriteRequest {
  path: string
  /** Trechos alterados; nenhum passa do fim do arquivo (o tamanho não muda). */
  edits: { offset: number; bytes: number[] }[]
  expectedSize: number
  expectedMtimeMs: number
}

export type BinaryWriteResult = { status: 'saved'; info: BinaryFileInfo } | { status: 'cancelled' }

export interface BinaryFindRequest {
  path: string
  pattern: number[]
  /** Começa a procurar neste deslocamento (inclusive). */
  from: number
  backwards?: boolean
}

export type ExportFormat = 'html' | 'rtf' | 'pdf' | 'txt'

export interface ExportFileRequest {
  format: ExportFormat
  /** Nome sugerido no diálogo (sem pasta). */
  suggestedName: string
  /** HTML (html e pdf), RTF ou texto. */
  content: string
  /** Arquivo do documento: só o ponto de partida do diálogo. */
  documentPath?: string
  /** Texto (txt): com BOM UTF-8. */
  bom?: boolean
}

export type ExportFileResult = { status: 'saved'; path: string } | { status: 'cancelled' }

export interface ProjectSymbolsResult {
  symbols: (SymbolInfo & { path: string })[]
  files: number
  truncated: boolean
}

export interface ProjectLintResult {
  files: { path: string; problems: ToolProblem[] }[]
  scanned: number
  truncated: boolean
}

export interface DocumentToolsApi {
  binaryInfo(path: string): Promise<BinaryFileInfo>
  binaryRead(input: BinaryReadRequest): Promise<BinaryReadResult>
  binaryWrite(input: BinaryWriteRequest): Promise<BinaryWriteResult>
  /** Deslocamento da sequência (procura em blocos, inclusive entre blocos), ou -1. */
  binaryFind(input: BinaryFindRequest): Promise<number>
  exportFile(input: ExportFileRequest): Promise<ExportFileResult>
  /** Índice de símbolos da pasta aberta (pasta autorizada), numa thread com tempo limite. */
  projectSymbols(folder: string): Promise<ProjectSymbolsResult>
  /** Validação do JSON pelo JSON Schema (AJV numa thread do Main, sem baixar referências externas). */
  jsonSchema(text: string, schema: string): Promise<ToolProblem[]>
  /** Análise de código dos arquivos da pasta aberta, numa thread com tempo limite. */
  projectLint(folder: string, settings: LintSettings): Promise<ProjectLintResult>
}
