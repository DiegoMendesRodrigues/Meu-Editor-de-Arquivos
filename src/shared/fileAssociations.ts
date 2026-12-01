// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Preferências → "Associar com as seguintes extensões": lista fechada das extensões que o aplicativo abre,
 * separada em grupos, e a montagem (pura, testável) do que o Main grava no sistema operacional:
 * - Windows: arquivo .reg importado pelo reg.exe em HKCU\Software\Classes (ProgID próprio, OpenWithProgids e
 *   Applications\<exe>\SupportedTypes); o padrão do usuário (UserChoice) não é forçado.
 * - Linux: arquivo .desktop do usuário com MimeType, tipos MIME próprios (mime/packages) para as extensões sem
 *   tipo conhecido e limpeza do ~/.config/mimeapps.list ao desmarcar.
 */
import { z } from 'zod'
import { BY_EXTENSION } from './languageMap'

export type AssocGroup = 'data' | 'markup' | 'programming' | 'scripts' | 'web'

/** Grupos na ordem da janela; cada extensão aparece em um único grupo. */
export const ASSOC_GROUPS: readonly { id: AssocGroup; extensions: readonly string[] }[] = [
  {
    id: 'data',
    extensions: ['csv', 'tsv', 'sql', 'yaml', 'yml', 'toml', 'ini', 'conf', 'tf', 'hcl', 'bicep', 'graphql', 'gql', 'proto', 'plist', 'csproj', 'dproj', 'apireq', 'apienv', 'apiresp', 'apirun', 'apicol', 'apiws', 'apigrpc']
  },
  { id: 'markup', extensions: ['md', 'markdown', 'txt', 'log', 'tex'] },
  {
    id: 'programming',
    extensions: ['py', 'c', 'h', 'cpp', 'cc', 'hpp', 'cs', 'java', 'php', 'go', 'rs', 'kt', 'kts', 'swift', 'rb', 'dart', 'r', 'pl', 'scala', 'vb', 'fs', 'm', 'jl', 'ex', 'clj', 'cljc', 'pas', 'dpr', 'dfm', 'sol', 'hlsl']
  },
  { id: 'scripts', extensions: ['ps1', 'psm1', 'sh', 'bash', 'bat', 'cmd', 'vbs', 'lua', 'cypher', 'cql'] },
  {
    id: 'web',
    extensions: ['html', 'htm', 'css', 'scss', 'less', 'js', 'mjs', 'cjs', 'jsx', 'ts', 'tsx', 'json', 'xml', 'xsd', 'xsl', 'xslt', 'svg', 'wsdl', 'handlebars', 'hbs', 'twig', 'pug', 'cshtml', 'liquid']
  }
]

/** Todas as extensões associáveis (as do editor: languageMap.BY_EXTENSION). */
export const ASSOC_EXTENSIONS: readonly string[] = ASSOC_GROUPS.flatMap((g) => g.extensions)
const ALLOWED = new Set(ASSOC_EXTENSIONS)
export const isAssocExtension = (ext: string): boolean => ALLOWED.has(ext)

/** Lista recebida do Renderer: só extensões da lista fechada, sem repetição (o Main ainda ordena). */
export const assocSelectionSchema = z
  .array(z.string().max(16).refine(isAssocExtension))
  .max(ASSOC_EXTENSIONS.length)
  .transform((list) => ASSOC_EXTENSIONS.filter((ext) => list.includes(ext)))

/** Garantia usada pelos testes: os grupos cobrem exatamente as extensões do editor. */
export const editorExtensions = (): string[] => Object.keys(BY_EXTENSION)

export type AssocMode = 'registry' | 'store' | 'xdg' | 'unsupported'

export interface FileAssocStatus {
  mode: AssocMode
  /** Extensões hoje associadas ao aplicativo (na ordem de ASSOC_EXTENSIONS). */
  associated: string[]
}

export interface FileAssocApi {
  status(): Promise<FileAssocStatus>
  apply(extensions: string[]): Promise<FileAssocStatus>
  /** Windows: abre Configurações → Aplicativos padrão. */
  openDefaultApps(): Promise<void>
}

/* ------------------------------------------------------------------ Windows */

export const WIN_PROGID = 'MeuEditorDeArquivos.File'
const HKCU_CLASSES = 'HKEY_CURRENT_USER\\Software\\Classes'

/** Texto entre aspas de um arquivo .reg (barra invertida e aspas escapadas). */
export const regString = (value: string): string => `"${value.replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`

export interface WinTarget {
  /** Executável que o Windows chama (no pacote, o próprio .exe). */
  exe: string
  /** Argumentos antes do arquivo (em desenvolvimento, a pasta do aplicativo). */
  args?: string[]
  /** Nome exibido. */
  name: string
}

function assertCleanPath(value: string): void {
  if (!value || /["\0\r\n]/.test(value)) throw new Error('caminho inválido para associação')
}

/** Linha de comando "exe" "arg" "%1". */
export function winOpenCommand(target: WinTarget): string {
  for (const v of [target.exe, ...(target.args ?? [])]) assertCleanPath(v)
  return [target.exe, ...(target.args ?? []), '%1'].map((v) => `"${v}"`).join(' ')
}

export const winExeName = (exe: string): string => exe.split(/[\\/]/).pop()!

/**
 * Conteúdo do .reg (texto; o Main grava em UTF-16 LE com BOM) que deixa associadas exatamente `selected`
 * e remove o aplicativo das demais extensões da lista fechada. Sem nenhuma, remove também o ProgID.
 */
export function buildRegFile(target: WinTarget, selected: readonly string[]): string {
  const exeName = winExeName(target.exe)
  assertCleanPath(exeName)
  const command = winOpenCommand(target)
  const icon = `"${target.exe}",0`
  const progid = `${HKCU_CLASSES}\\${WIN_PROGID}`
  const appKey = `${HKCU_CLASSES}\\Applications\\${exeName}`
  const chosen = new Set(selected.filter(isAssocExtension))
  const lines = ['Windows Registry Editor Version 5.00', '']
  const key = (path: string, values: string[] = []): void => void lines.push(`[${path}]`, ...values, '')

  if (chosen.size === 0) {
    key(`-${progid}`)
    key(`-${appKey}`)
  } else {
    key(progid, [`@=${regString(target.name)}`])
    key(`${progid}\\DefaultIcon`, [`@=${regString(icon)}`])
    key(`${progid}\\shell\\open\\command`, [`@=${regString(command)}`])
    key(appKey, [`"FriendlyAppName"=${regString(target.name)}`])
    key(`${appKey}\\DefaultIcon`, [`@=${regString(icon)}`])
    key(`${appKey}\\shell\\open\\command`, [`@=${regString(command)}`])
    key(`${appKey}\\SupportedTypes`, ASSOC_EXTENSIONS.map((ext) => `".${ext}"=${chosen.has(ext) ? '""' : '-'}`))
  }
  for (const ext of ASSOC_EXTENSIONS) {
    key(`${HKCU_CLASSES}\\.${ext}\\OpenWithProgids`, [`"${WIN_PROGID}"=${chosen.has(ext) ? 'hex(0):' : '-'}`])
  }
  return lines.join('\r\n')
}

/** Valores listados por `reg query <chave>`: extensões da lista fechada presentes em SupportedTypes. */
export function parseSupportedTypes(stdout: string): string[] {
  const found = new Set<string>()
  for (const line of stdout.split(/\r?\n/)) {
    const m = /^\s+\.([A-Za-z0-9]+)\s+REG_/.exec(line)
    if (m) found.add(m[1]!.toLowerCase())
  }
  return ASSOC_EXTENSIONS.filter((ext) => found.has(ext))
}

/* -------------------------------------------------------------------- Linux */

export const LINUX_DESKTOP_ID = 'meu-editor-de-arquivos-associacoes.desktop'
export const LINUX_MIME_PACKAGE = 'meu-editor-de-arquivos.xml'

/** Tipos MIME conhecidos (shared-mime-info); as demais extensões ganham um tipo próprio. */
const KNOWN_MIME: Record<string, string[]> = {
  txt: ['text/plain'], log: ['text/x-log'], md: ['text/markdown', 'text/x-markdown'], markdown: ['text/markdown', 'text/x-markdown'],
  tex: ['text/x-tex'], csv: ['text/csv'], tsv: ['text/tab-separated-values'], sql: ['application/sql', 'text/x-sql'],
  yaml: ['application/yaml', 'application/x-yaml'], yml: ['application/yaml', 'application/x-yaml'], toml: ['application/toml'],
  py: ['text/x-python', 'text/x-python3'], c: ['text/x-csrc'], h: ['text/x-chdr'], cpp: ['text/x-c++src'], cc: ['text/x-c++src'],
  hpp: ['text/x-c++hdr'], cs: ['text/x-csharp'], java: ['text/x-java'], php: ['application/x-php'], go: ['text/x-go'],
  rs: ['text/rust'], kt: ['text/x-kotlin'], rb: ['application/x-ruby'], scala: ['text/x-scala'], pl: ['application/x-perl'],
  lua: ['text/x-lua'], sh: ['application/x-shellscript'], bash: ['application/x-shellscript'],
  html: ['text/html'], htm: ['text/html'], css: ['text/css'], scss: ['text/x-scss'],
  js: ['text/javascript', 'application/javascript'], mjs: ['text/javascript', 'application/javascript'], cjs: ['text/javascript', 'application/javascript'],
  json: ['application/json'], xml: ['application/xml', 'text/xml'], xsl: ['application/xslt+xml'], xslt: ['application/xslt+xml'], svg: ['image/svg+xml']
}

/** Tipo próprio de uma extensão sem tipo conhecido. */
export const ownMimeType = (ext: string): string => `application/x-meu-editor-${ext}`

export const mimeTypesOf = (ext: string): string[] => KNOWN_MIME[ext] ?? [ownMimeType(ext)]

/** Tipos MIME das extensões marcadas, sem repetição. */
export const mimeTypesFor = (selected: readonly string[]): string[] => [...new Set(selected.filter(isAssocExtension).flatMap(mimeTypesOf))]

/** Argumento do Exec de um .desktop (spec: aspas, escape de "`$\ e depois o escape da string; % vira %%). */
export function desktopExecArg(value: string): string {
  if (!value || /[\0\r\n]/.test(value)) throw new Error('caminho inválido para associação')
  const quoted = `"${value.replace(/(["`$\\])/g, '\\$1')}"`
  return quoted.replace(/\\/g, '\\\\').replace(/%/g, '%%')
}

export interface LinuxTarget {
  exe: string
  args?: string[]
  name: string
}

/** Arquivo .desktop (oculto do menu) que declara os tipos MIME das extensões marcadas. */
export function buildDesktopFile(target: LinuxTarget, selected: readonly string[]): string {
  const exec = [target.exe, ...(target.args ?? [])].map(desktopExecArg).join(' ')
  return [
    '[Desktop Entry]',
    'Type=Application',
    `Name=${target.name.replace(/[\r\n]/g, ' ')}`,
    `Exec=${exec} %F`,
    'Icon=meu-editor-de-arquivos',
    'Terminal=false',
    'NoDisplay=true',
    'Categories=Development;TextEditor;',
    `MimeType=${mimeTypesFor(selected).join(';')};`,
    ''
  ].join('\n')
}

/** Pacote do shared-mime-info com os tipos próprios das extensões marcadas (null: nenhum é preciso). */
export function buildMimePackage(selected: readonly string[]): string | null {
  const own = selected.filter((ext) => isAssocExtension(ext) && !KNOWN_MIME[ext])
  if (own.length === 0) return null
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<mime-info xmlns="http://www.freedesktop.org/standards/shared-mime-info">',
    ...own.map((ext) => `  <mime-type type="${ownMimeType(ext)}">\n    <comment>.${ext}</comment>\n    <sub-class-of type="text/plain"/>\n    <glob pattern="*.${ext}"/>\n  </mime-type>`),
    '</mime-info>',
    ''
  ].join('\n')
}

/**
 * Tira o .desktop do aplicativo dos tipos indicados em [Default Applications] e [Added Associations]
 * do mimeapps.list; linhas que ficam vazias saem. O resto do arquivo fica como está.
 */
export function stripMimeapps(text: string, desktopId: string, mimes: readonly string[]): string {
  const drop = new Set(mimes)
  let section = ''
  const out: string[] = []
  for (const line of text.split(/\r?\n/)) {
    const header = /^\s*\[(.+)\]\s*$/.exec(line)
    if (header) {
      section = header[1]!
      out.push(line)
      continue
    }
    const entry = /^([^=#]+)=(.*)$/.exec(line)
    if (entry && drop.has(entry[1]!.trim()) && (section === 'Default Applications' || section === 'Added Associations')) {
      const apps = entry[2]!.split(';').filter((a) => a && a !== desktopId)
      if (apps.length) out.push(`${entry[1]}=${apps.join(';')};`)
      continue
    }
    out.push(line)
  }
  return out.join('\n')
}
