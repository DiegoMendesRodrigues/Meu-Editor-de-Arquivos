// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Pacotes de idioma (formato em docs/pacotes-de-idioma.md): esquemas do manifest.json e do index.json do site,
 * limites e a limpeza dos textos. Puro (sem Node nem DOM): usado pelo Main ao instalar/carregar e pelos testes.
 * O preload só importa os tipos.
 */
import { z } from 'zod'

export const LANGUAGE_INDEX_PATH = '/languages/index.json'
export const LANGUAGE_FILES_PATH = '/languages/'

/** Idiomas que já vêm no aplicativo (um pacote não pode usar esses códigos). */
export const BUILTIN_CODES = ['de', 'en', 'es', 'fr', 'pt-BR', 'pt-PT'] as const
export type BuiltinCode = (typeof BUILTIN_CODES)[number]

/** Traduções internas que o Monaco traz (monaco-editor/esm/vs/nls/lang). */
export const MONACO_LANGUAGES = ['cs', 'de', 'es', 'fr', 'it', 'ja', 'ko', 'pl', 'pt-br', 'ru', 'tr', 'zh-cn', 'zh-tw'] as const
export type MonacoLanguageCode = (typeof MONACO_LANGUAGES)[number]

export const PACK_LIMITS = {
  zipBytes: 40 * 1024 * 1024,
  totalBytes: 80 * 1024 * 1024,
  entries: 400,
  messagesBytes: 4 * 1024 * 1024,
  manualBytes: 4 * 1024 * 1024,
  imageBytes: 5 * 1024 * 1024,
  indexBytes: 256 * 1024,
  indexPacks: 200,
  textChars: 4000
} as const

export const PACK_CODE = /^[a-z]{2,3}(-[A-Z]{2})?$/
const VERSION = /^\d{1,4}\.\d{1,4}\.\d{1,4}$/
const SHA256 = /^[0-9a-f]{64}$/
/** Nome do ZIP no site: só o nome, na própria pasta languages/. */
const ZIP_NAME = /^[A-Za-z0-9][A-Za-z0-9._-]{0,120}\.zip$/
/** Nome do idioma: texto simples, sem marcação nem controle. */
const DISPLAY_NAME = /^[^<>\p{Cc}]{1,40}$/u
const ENGLISH_NAME = /^[A-Za-z][A-Za-z ()-]{0,39}$/

/** Arquivos aceitos dentro do ZIP (lista fechada). */
export function isAllowedPackFile(name: string): boolean {
  if (name === 'manifest.json' || name === 'messages.json' || name === 'manual/index.html') return true
  return /^manual\/img\/[A-Za-z0-9][A-Za-z0-9_-]{0,80}\.(png|jpe?g|webp)$/.test(name)
}

/** Limite de bytes por arquivo do pacote. */
export function packFileLimit(name: string): number {
  if (name === 'messages.json') return PACK_LIMITS.messagesBytes
  if (name === 'manual/index.html') return PACK_LIMITS.manualBytes
  if (name === 'manifest.json') return 256 * 1024
  return PACK_LIMITS.imageBytes
}

const codeSchema = z
  .string()
  .regex(PACK_CODE)
  .refine((c) => !(BUILTIN_CODES as readonly string[]).includes(c), 'builtin')

export const manifestSchema = z.object({
  format: z.literal(1),
  code: codeSchema,
  name: z.string().regex(DISPLAY_NAME),
  englishName: z.string().regex(ENGLISH_NAME),
  version: z.string().regex(VERSION),
  appVersion: z.string().regex(VERSION),
  baseLocale: z.enum(BUILTIN_CODES),
  monaco: z.enum(MONACO_LANGUAGES).optional(),
  files: z.record(z.string().refine((n) => isAllowedPackFile(n) && n !== 'manifest.json'), z.string().regex(SHA256))
})
export type PackManifest = z.infer<typeof manifestSchema>

export const indexEntrySchema = z.object({
  code: codeSchema,
  name: z.string().regex(DISPLAY_NAME),
  englishName: z.string().regex(ENGLISH_NAME),
  version: z.string().regex(VERSION),
  appVersion: z.string().regex(VERSION),
  file: z.string().regex(ZIP_NAME),
  size: z.number().int().positive().max(PACK_LIMITS.zipBytes),
  sha256: z.string().regex(SHA256),
  coverage: z.number().min(0).max(100).optional()
})
export type PackIndexEntry = z.infer<typeof indexEntrySchema>

export const indexSchema = z.object({
  format: z.literal(1),
  packs: z.array(indexEntrySchema).max(PACK_LIMITS.indexPacks)
})

/** Compara versões x.y.z: negativo se a < b. */
export function compareVersions(a: string, b: string): number {
  const pa = a.split('.').map(Number)
  const pb = b.split('.').map(Number)
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const d = (pa[i] ?? 0) - (pb[i] ?? 0)
    if (d !== 0) return d
  }
  return 0
}

/** Nomes das variáveis {nome} de um texto. */
export function placeholders(text: string): string[] {
  return [...new Set([...text.matchAll(/\{(\w+)\}/g)].map((m) => m[1]!))].sort()
}

// eslint-disable-next-line no-control-regex
const FORBIDDEN_CONTROL = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/

export interface CleanMessages {
  messages: Record<string, string>
  /** % das chaves da referência que o pacote traduz (válidas). */
  coverage: number
  /** Chaves descartadas: desconhecidas, com variáveis diferentes ou texto inválido. */
  rejected: string[]
}

/**
 * Fica só com as chaves que o aplicativo conhece, textos simples e as mesmas variáveis do texto de referência.
 * As chaves de plural "x.one" valem quando a referência tem "x" (mesmas variáveis do plural).
 */
export function cleanMessages(raw: unknown, reference: Record<string, string>): CleanMessages {
  const messages: Record<string, string> = {}
  const rejected: string[] = []
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return { messages, coverage: 0, rejected }
  for (const [key, value] of Object.entries(raw as Record<string, unknown>)) {
    const refText = reference[key] ?? (key.endsWith('.one') ? reference[key.slice(0, -4)] : undefined)
    if (refText === undefined || typeof value !== 'string' || value.length === 0 || value.length > PACK_LIMITS.textChars || FORBIDDEN_CONTROL.test(value)) {
      rejected.push(key)
      continue
    }
    const want = placeholders(refText)
    const got = placeholders(value)
    // O singular pode omitir {n} ("uma linha"); fora isso, as variáveis precisam ser as mesmas.
    const ok = key.endsWith('.one') && !(key in reference) ? got.every((p) => want.includes(p)) : want.join('|') === got.join('|')
    if (!ok) {
      rejected.push(key)
      continue
    }
    messages[key] = value
  }
  const total = Object.keys(reference).length
  const covered = Object.keys(reference).filter((k) => k in messages).length
  return { messages, coverage: total ? Math.floor((covered / total) * 100) : 0, rejected }
}

/** Idioma instalado, como o Renderer recebe. */
export interface InstalledPack {
  code: string
  name: string
  englishName: string
  version: string
  baseLocale: BuiltinCode
  monaco?: MonacoLanguageCode
  coverage: number
  hasManual: boolean
}

export interface LoadedPack extends InstalledPack {
  messages: Record<string, string>
}

export interface AvailablePack extends PackIndexEntry {
  installedVersion: string | null
  /** O aplicativo é mais antigo que a versão para a qual o pacote foi feito. */
  needsNewerApp: boolean
}

export type LanguagePackErrorCode =
  | 'offline'
  | 'badIndex'
  | 'notFound'
  | 'tooLarge'
  | 'checksum'
  | 'badZip'
  | 'badManifest'
  | 'badMessages'
  | 'needsNewerApp'
  | 'io'

/** API do preload (window.api.languages). */
export interface LanguagesApi {
  /** Idiomas instalados, com os textos (carregados na abertura). */
  installed(): Promise<LoadedPack[]>
  /** Lista do site, marcada com o que já está instalado. */
  available(): Promise<AvailablePack[]>
  install(code: string): Promise<LoadedPack>
  uninstall(code: string): Promise<void>
}
