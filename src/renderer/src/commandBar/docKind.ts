// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Tipo de documento para a barra superior: decide o perfil de ícones da barra simples e as abas contextuais da
 * faixa de opções. Puro (sem estado), para ser testado sozinho.
 */
import { isApiLanguage } from '@/editor/languages'

export const DOC_KINDS = ['none', 'markdown', 'text', 'code', 'json', 'xml', 'html', 'csv', 'latex', 'config', 'sql', 'api', 'hex'] as const
export type DocKind = (typeof DOC_KINDS)[number]

const CONFIG = new Set(['yaml', 'toml', 'ini', 'hcl', 'bicep', 'properties', 'dotenv'])
const HTML_LIKE = new Set(['html', 'razor', 'handlebars', 'twig', 'liquid', 'pug'])

/** CSV e TSV não têm linguagem própria no editor (são texto): vale a extensão do arquivo. */
export const isCsvName = (name: string): boolean => /\.(csv|tsv)$/i.test(name)

export function docKind(doc: { language: string; name: string } | null | undefined, hexOn = false): DocKind {
  if (!doc) return 'none'
  if (hexOn) return 'hex'
  if (isApiLanguage(doc.language)) return 'api'
  if (isCsvName(doc.name)) return 'csv'
  const lang = doc.language
  if (lang === 'markdown') return 'markdown'
  if (lang === 'json' || lang === 'jsonc') return 'json'
  if (lang === 'xml') return 'xml'
  if (HTML_LIKE.has(lang)) return 'html'
  if (lang === 'latex') return 'latex'
  if (lang === 'sql') return 'sql'
  if (CONFIG.has(lang)) return 'config'
  if (lang === 'plaintext' || lang === '') return 'text'
  return 'code'
}
