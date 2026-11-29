// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Análise da pasta aberta numa thread separada (worker_threads): o índice de símbolos (Pesquisar → Navegação de
 * símbolos → Índice de símbolos do projeto) e a análise de código (Ferramentas → Análise de código → Analisar
 * projeto). O Main confere a autorização da pasta antes e encerra a thread se passar do tempo limite.
 * Só lê arquivos de texto (sem byte NUL) até 2 MB; nada é executado.
 */
import { parentPort } from 'node:worker_threads'
import { readFile, stat } from 'node:fs/promises'
import { basename } from 'node:path'
import { languageFromName } from '@shared/languageMap'
import { extractSymbols, hasSymbolSupport } from '@shared/documentTools/symbols'
import { isCsvName, lintText } from '@shared/documentTools/lint'
import type { LintSettings, ToolProblem } from '@shared/documentTools/types'
import { jsonProblem, locatePointer, parseJson } from '@shared/documentTools/json'
import { positionAt } from '@shared/documentTools/types'
import Ajv from 'ajv'
import type { ProjectLintResult, ProjectSymbolsResult } from '@shared/documentTools/api'
import { decodeText } from '../ipc/textCodec'
import { looksBinary, walk } from '../ipc/folderWalk'

export type ProjectWork = { kind: 'symbols'; root: string } | { kind: 'lint'; root: string; settings: LintSettings } | { kind: 'jsonSchema'; text: string; schema: string }

const MAX_FILE_BYTES = 2 * 1024 * 1024
const MAX_FILES = 5000
const MAX_SYMBOLS = 50_000
const MAX_PROBLEMS = 20_000

/** Extensões analisadas em "Analisar projeto" (código, marcação e dados). */
const LINT_LANGUAGES = new Set(['json', 'xml', 'markdown', 'javascript', 'typescript', 'python', 'java', 'csharp', 'c', 'cpp', 'go', 'rust', 'php', 'ruby', 'kotlin', 'swift', 'html', 'css', 'scss', 'less', 'yaml', 'toml', 'ini', 'sql', 'shell', 'powershell', 'lua'])

async function readText(path: string): Promise<string | null> {
  try {
    if ((await stat(path)).size > MAX_FILE_BYTES || (await looksBinary(path))) return null
    return decodeText(await readFile(path)).content
  } catch {
    return null
  }
}

async function symbols(root: string): Promise<ProjectSymbolsResult> {
  const out: ProjectSymbolsResult['symbols'] = []
  let files = 0
  let truncated = false
  for await (const path of walk(root)) {
    const language = languageFromName(path)
    if (!hasSymbolSupport(language)) continue
    if (files >= MAX_FILES || out.length >= MAX_SYMBOLS) {
      truncated = true
      break
    }
    const text = await readText(path)
    if (text === null) continue
    files++
    for (const s of extractSymbols(text, language, MAX_SYMBOLS - out.length)) out.push({ ...s, path })
  }
  return { symbols: out, files, truncated }
}

async function lint(root: string, settings: LintSettings): Promise<ProjectLintResult> {
  const files: ProjectLintResult['files'] = []
  let scanned = 0
  let total = 0
  let truncated = false
  for await (const path of walk(root)) {
    const language = languageFromName(path)
    if (!LINT_LANGUAGES.has(language) && !isCsvName(path)) continue
    if (scanned >= MAX_FILES || total >= MAX_PROBLEMS) {
      truncated = true
      break
    }
    const text = await readText(path)
    if (text === null) continue
    scanned++
    const problems = lintText({ text, language, name: basename(path) }, settings)
    if (problems.length) {
      files.push({ path, problems })
      total += problems.length
    }
  }
  return { files, scanned, truncated }
}

/**
 * JSON Schema (Ferramentas → JSON → Validar com JSON Schema), com o AJV: o esquema vem do texto escolhido pelo
 * usuário; referências externas ($ref para URLs) não são baixadas (sem loadSchema), viram erro do esquema.
 */
async function jsonSchema(text: string, schemaText: string): Promise<ToolProblem[]> {
  let schema: unknown
  try {
    schema = JSON.parse(schemaText)
  } catch {
    return [{ source: 'jsonSchema', severity: 'error', code: 'json.schemaInvalid', line: 1, column: 1 }]
  }
  let root
  try {
    root = parseJson(text)
  } catch (err) {
    return [jsonProblem(err, text)]
  }
  let validate
  try {
    validate = new Ajv({ strict: false, allErrors: true }).compile(schema as object)
  } catch (err) {
    return [{ source: 'jsonSchema', severity: 'error', code: 'json.schemaCompile', params: { detail: (err as Error).message.slice(0, 300) }, line: 1, column: 1 }]
  }
  if (validate(JSON.parse(text.replace(/^﻿/, '')))) return []
  return (validate.errors ?? []).slice(0, 500).map((e) => {
    const pos = positionAt(text, locatePointer(root, e.instancePath))
    return { source: 'jsonSchema', severity: 'error' as const, code: 'json.schemaError', params: { path: e.instancePath || '/', detail: `${e.message ?? e.keyword}${e.params && 'allowedValues' in e.params ? `: ${(e.params as { allowedValues: unknown[] }).allowedValues.join(', ')}` : ''}`.slice(0, 300) }, line: pos.line, column: pos.column }
  })
}

parentPort?.on('message', (req: ProjectWork) => {
  const work: Promise<unknown> = req.kind === 'symbols' ? symbols(req.root) : req.kind === 'lint' ? lint(req.root, req.settings) : jsonSchema(req.text, req.schema)
  work.then(
    (result) => parentPort!.postMessage({ ok: true, result }),
    (err: unknown) => parentPort!.postMessage({ ok: false, message: (err as Error).message })
  )
})
