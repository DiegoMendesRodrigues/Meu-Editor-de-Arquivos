// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
import { t } from '@/i18n'

/** Linguagem do Monaco a partir da extensão do arquivo. */
const BY_EXTENSION: Record<string, string> = {
  md: 'markdown', markdown: 'markdown', txt: 'plaintext', log: 'plaintext', tex: 'latex',
  py: 'python', c: 'c', h: 'c', cpp: 'cpp', cc: 'cpp', hpp: 'cpp', cs: 'csharp', java: 'java',
  js: 'javascript', mjs: 'javascript', cjs: 'javascript', jsx: 'javascript',
  ts: 'typescript', tsx: 'typescript', php: 'php', go: 'go', rs: 'rust',
  kt: 'kotlin', kts: 'kotlin', swift: 'swift', rb: 'ruby', dart: 'dart', r: 'r', pl: 'perl', scala: 'scala',
  vb: 'vb', vbs: 'vb', fs: 'fsharp', m: 'objective-c',
  jl: 'julia', ex: 'elixir', clj: 'clojure', cljc: 'clojure', pas: 'pascal', dpr: 'pascal', dfm: 'pascal', dproj: 'xml',
  sol: 'sol', hlsl: 'hlsl', cypher: 'cypher', cql: 'cypher',
  tf: 'hcl', hcl: 'hcl', bicep: 'bicep', graphql: 'graphql', gql: 'graphql', proto: 'proto', handlebars: 'handlebars', hbs: 'handlebars',
  twig: 'twig', pug: 'pug', cshtml: 'razor', liquid: 'liquid',
  ps1: 'powershell', psm1: 'powershell', sh: 'shell', bash: 'shell', bat: 'bat', cmd: 'bat', lua: 'lua',
  html: 'html', htm: 'html', css: 'css', scss: 'scss', less: 'less', xml: 'xml', json: 'json',
  csv: 'plaintext', sql: 'sql', yaml: 'yaml', yml: 'yaml', toml: 'toml', ini: 'ini', conf: 'ini',
  apireq: 'apireq', apienv: 'apienv', apiresp: 'apiresp', apirun: 'apirun', apicol: 'apicol', apiws: 'apiws', apigrpc: 'apigrpc'
}

/** Arquivos reconhecidos pelo nome completo (sem extensão). */
const BY_FILENAME: Record<string, string> = { gemfile: 'ruby' }

export function languageFromName(name: string): string {
  const base = name.split(/[\\/]/).pop()!.toLowerCase()
  if (BY_FILENAME[base]) return BY_FILENAME[base]
  const ext = name.includes('.') ? name.split('.').pop()!.toLowerCase() : ''
  return BY_EXTENSION[ext] ?? 'plaintext'
}

/** Nomes das linguagens na barra de status e no menu (só "Texto" depende do idioma do aplicativo). */
const LANGUAGE_NAMES: Record<string, string> = {
  markdown: 'Markdown', latex: 'LaTeX', python: 'Python', c: 'C', cpp: 'C++',
  csharp: 'C#', java: 'Java', javascript: 'JavaScript', typescript: 'TypeScript', php: 'PHP',
  go: 'Go', rust: 'Rust', powershell: 'PowerShell', shell: 'Shell', bat: 'Batch', lua: 'Lua',
  html: 'HTML', css: 'CSS', scss: 'SCSS', less: 'Less', xml: 'XML', json: 'JSON', sql: 'SQL',
  yaml: 'YAML', ini: 'INI', toml: 'TOML', kotlin: 'Kotlin', swift: 'Swift', ruby: 'Ruby', dart: 'Dart',
  r: 'R', perl: 'Perl', scala: 'Scala', vb: 'Visual Basic', fsharp: 'F#', 'objective-c': 'Objective-C',
  julia: 'Julia', elixir: 'Elixir', clojure: 'Clojure', pascal: 'Pascal/Delphi', sol: 'Solidity', hlsl: 'HLSL (Shader)', cypher: 'Cypher',
  hcl: 'HCL/Terraform', bicep: 'Bicep', graphql: 'GraphQL', proto: 'Protocol Buffers', handlebars: 'Handlebars', twig: 'Twig',
  pug: 'Pug', razor: 'Razor', liquid: 'Liquid'
}

/** Arquivos do Cliente de API: JSON com construtor ou visualizador próprio (não entram no menu Linguagem). */
export const API_LANGUAGES = ['apireq', 'apienv', 'apiresp', 'apirun', 'apicol', 'apiws', 'apigrpc'] as const
export type ApiLanguage = (typeof API_LANGUAGES)[number]
export const isApiLanguage = (id: string | undefined): id is ApiLanguage => (API_LANGUAGES as readonly string[]).includes(id ?? '')

const API_LANGUAGE_KEY = {
  apireq: 'apiClient.languageName',
  apienv: 'apiClient.languageName.apienv',
  apiresp: 'apiClient.languageName.apiresp',
  apirun: 'apiClient.languageName.apirun',
  apicol: 'apiClient.languageName.apicol',
  apiws: 'apiClient.languageName.apiws',
  apigrpc: 'apiClient.languageName.apigrpc'
} as const

export const languageLabel = (id: string): string =>
  id === 'plaintext' ? t('lang.plaintext') : isApiLanguage(id) ? t(API_LANGUAGE_KEY[id]) : (LANGUAGE_NAMES[id] ?? id)

/**
 * Linguagem usada pelo Monaco para o documento. A requisição de API (.apireq) é um JSON: no modo texto,
 * ganha o realce e a formatação do JSON. Ela não entra no menu Linguagem (o tipo vem da extensão).
 */
export const monacoLanguage = (id: string): string => (isApiLanguage(id) ? 'json' : id)

/** Linguagens oferecidas no menu, em ordem alfabética pelo nome exibido. */
export const languageMenu = (translate: typeof t = t): string[] => {
  const name = (id: string): string => (id === 'plaintext' ? translate('lang.plaintext') : LANGUAGE_NAMES[id])
  return ['plaintext', ...Object.keys(LANGUAGE_NAMES)].sort((a, b) => name(a).localeCompare(name(b), 'pt-BR'))
}
