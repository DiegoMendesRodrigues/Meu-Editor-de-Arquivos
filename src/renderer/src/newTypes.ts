// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
import type { MessageKey } from '@shared/i18n'

export type NewType = {
  ext: string
  name: string
  /** Nome traduzível (quando existe, substitui `name`). */
  nameKey?: MessageKey
}

/** Tipos de documento oferecidos no botão "Novo": primeiro os sem seção, depois as seções. */
export const NEW_TYPES: NewType[] = [
  { ext: 'md', name: 'Markdown' },
  { ext: 'markdown', name: 'Markdown' },
  { ext: 'txt', name: 'text', nameKey: 'newType.txt' },
  { ext: 'log', name: 'log', nameKey: 'newType.log' },
  { ext: 'tex', name: 'LaTeX' },
  { ext: 'apireq', name: 'API', nameKey: 'newType.apireq' },
  { ext: 'apienv', name: 'API environment', nameKey: 'newType.apienv' },
  { ext: 'apiws', name: 'WebSocket', nameKey: 'newType.apiws' },
  { ext: 'apigrpc', name: 'gRPC', nameKey: 'newType.apigrpc' }
]

export const NEW_TYPE_GROUPS: { titleKey: MessageKey; types: NewType[] }[] = [
  {
    titleKey: 'newGroup.code',
    types: [
      // Em ordem alfabética pela extensão.
      { ext: 'c', name: 'C' },
      { ext: 'cc', name: 'C++' },
      { ext: 'cjs', name: 'JavaScript' },
      { ext: 'clj', name: 'Clojure' },
      { ext: 'cljc', name: 'Clojure' },
      { ext: 'cpp', name: 'C++' },
      { ext: 'cs', name: 'C#' },
      { ext: 'dart', name: 'Dart' },
      { ext: 'dfm', name: 'Delphi' },
      { ext: 'dpr', name: 'Delphi' },
      { ext: 'dproj', name: 'Delphi' },
      { ext: 'ex', name: 'Elixir' },
      { ext: 'fs', name: 'F#' },
      { ext: 'go', name: 'Go' },
      { ext: 'h', name: 'C' },
      { ext: 'hlsl', name: 'HLSL (Shader)' },
      { ext: 'hpp', name: 'C++' },
      { ext: 'java', name: 'Java' },
      { ext: 'jl', name: 'Julia' },
      { ext: 'js', name: 'JavaScript' },
      { ext: 'jsx', name: 'JavaScript' },
      { ext: 'kt', name: 'Kotlin' },
      { ext: 'kts', name: 'Kotlin' },
      { ext: 'm', name: 'Objective-C' },
      { ext: 'mjs', name: 'JavaScript' },
      { ext: 'pas', name: 'Pascal' },
      { ext: 'php', name: 'PHP' },
      { ext: 'pl', name: 'Perl' },
      { ext: 'py', name: 'Python' },
      { ext: 'r', name: 'R' },
      { ext: 'rb', name: 'Ruby' },
      { ext: 'rs', name: 'Rust' },
      { ext: 'scala', name: 'Scala' },
      { ext: 'sol', name: 'Solidity' },
      { ext: 'swift', name: 'Swift' },
      { ext: 'ts', name: 'TypeScript' },
      { ext: 'tsx', name: 'TypeScript' },
      { ext: 'vb', name: 'Visual Basic' },
      { ext: 'vbs', name: 'Visual Basic' }
    ]
  },
  {
    titleKey: 'newGroup.scripts',
    types: [
      // Em ordem alfabética pela extensão.
      { ext: 'bash', name: 'Shell' },
      { ext: 'bat', name: 'Batch' },
      { ext: 'cmd', name: 'Batch' },
      { ext: 'cql', name: 'Cypher' },
      { ext: 'cypher', name: 'Cypher' },
      { ext: 'lua', name: 'Lua' },
      { ext: 'ps1', name: 'PowerShell' },
      { ext: 'psm1', name: 'PowerShell' },
      { ext: 'sh', name: 'Shell' }
    ]
  },
  {
    titleKey: 'newGroup.web',
    types: [
      { ext: 'html', name: 'HTML' },
      { ext: 'htm', name: 'HTML' },
      { ext: 'css', name: 'CSS' },
      { ext: 'scss', name: 'SCSS' },
      { ext: 'less', name: 'Less' },
      { ext: 'xml', name: 'XML' },
      { ext: 'json', name: 'JSON' }
    ]
  },
  {
    titleKey: 'newGroup.data',
    types: [
      // Em ordem alfabética pela extensão.
      { ext: 'bicep', name: 'Bicep' },
      { ext: 'conf', name: 'configuration', nameKey: 'newType.conf' },
      { ext: 'cshtml', name: 'Razor' },
      { ext: 'csv', name: 'CSV' },
      { ext: 'gql', name: 'GraphQL' },
      { ext: 'graphql', name: 'GraphQL' },
      { ext: 'handlebars', name: 'Handlebars' },
      { ext: 'hbs', name: 'Handlebars' },
      { ext: 'hcl', name: 'HCL' },
      { ext: 'ini', name: 'INI' },
      { ext: 'liquid', name: 'Liquid' },
      { ext: 'proto', name: 'Protocol Buffers' },
      { ext: 'pug', name: 'Pug' },
      { ext: 'sql', name: 'SQL' },
      { ext: 'tf', name: 'Terraform' },
      { ext: 'toml', name: 'TOML' },
      { ext: 'twig', name: 'Twig' },
      { ext: 'yaml', name: 'YAML' },
      { ext: 'yml', name: 'YAML' }
    ]
  }
]

/** Tipos do Cliente de API (submenu Arquivo → Novo - Cliente de API). */
export const API_NEW_TYPES: NewType[] = NEW_TYPES.filter((type) => type.ext.startsWith('api'))

/** Texto do tipo no botão "Novo" e nos submenus de Arquivo: ".py (Python)". */
export const newTypeLabel = (type: NewType, t: (key: MessageKey) => string): string =>
  `.${type.ext} (${type.nameKey ? t(type.nameKey) : type.name})`
