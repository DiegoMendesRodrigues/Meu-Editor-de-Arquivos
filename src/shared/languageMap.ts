// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/** Extensão (ou nome) do arquivo → linguagem do editor. Usado no Renderer e nas threads do Main. */
/** Linguagem do Monaco a partir da extensão do arquivo. */
export const BY_EXTENSION: Record<string, string> = {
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
  html: 'html', htm: 'html', css: 'css', scss: 'scss', less: 'less', xml: 'xml', xsd: 'xml', xsl: 'xml', xslt: 'xml', svg: 'xml', wsdl: 'xml', csproj: 'xml', plist: 'xml', json: 'json',
  csv: 'plaintext', tsv: 'plaintext', sql: 'sql', yaml: 'yaml', yml: 'yaml', toml: 'toml', ini: 'ini', conf: 'ini',
  apireq: 'apireq', apienv: 'apienv', apiresp: 'apiresp', apirun: 'apirun', apicol: 'apicol', apiws: 'apiws', apigrpc: 'apigrpc'
}

/** Arquivos reconhecidos pelo nome completo (sem extensão). */
export const BY_FILENAME: Record<string, string> = { gemfile: 'ruby' }

export function languageFromName(name: string): string {
  const base = name.split(/[\\/]/).pop()!.toLowerCase()
  if (BY_FILENAME[base]) return BY_FILENAME[base]
  const ext = name.includes('.') ? name.split('.').pop()!.toLowerCase() : ''
  return BY_EXTENSION[ext] ?? 'plaintext'
}
