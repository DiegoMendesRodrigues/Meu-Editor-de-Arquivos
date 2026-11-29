// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Thread de ferramentas do Renderer (Web Worker): JSON, XML, CSV, consultas CSV, substituição múltipla e a
 * análise do documento rodam aqui, fora da thread da interface. Quem chama encerra a thread se passar do
 * tempo limite (uma expressão regular custosa ou um arquivo enorme não travam a janela).
 */
import { escapeJsonString, formatJson, jsonProblem, JsonSyntaxError, minifyJson, sortJson, unescapeJsonString, validateJson } from '@shared/documentTools/json'
import { checkXmlStructure, indentXml, minifyXml, validateXml } from '@shared/documentTools/xml'
import { parseCsv, validateCsv } from '@shared/documentTools/csv'
import { cellValue, runCsvQuery, SqlError } from '@shared/documentTools/csvQuery'
import { lintText } from '@shared/documentTools/lint'
import { extractSymbols } from '@shared/documentTools/symbols'
import { applyRules, RuleError } from '@/editor/documentTools/multiReplace'
import type { ToolRequest, ToolResponse } from './toolsProtocol'

function run(req: ToolRequest): ToolResponse {
  switch (req.op) {
    case 'jsonFormat':
      return { ok: true, text: formatJson(req.text, { indent: req.indent }) }
    case 'jsonMinify':
      return { ok: true, text: minifyJson(req.text) }
    case 'jsonSort':
      return { ok: true, text: sortJson(req.text, req.indent) }
    case 'jsonEscape':
      return { ok: true, text: escapeJsonString(req.text) }
    case 'jsonUnescape':
      return { ok: true, text: unescapeJsonString(req.text) }
    case 'jsonValidate':
      return { ok: true, validation: validateJson(req.text) }
    case 'xmlMinify': {
      const v = validateXml(req.text)
      if (!v.valid) return { ok: true, validation: v }
      return { ok: true, text: minifyXml(req.text) }
    }
    case 'xmlIndent': {
      const v = validateXml(req.text)
      if (!v.valid) return { ok: true, validation: v }
      return { ok: true, text: indentXml(req.text, req.indent, req.eol) }
    }
    case 'xmlValidate':
      return { ok: true, validation: validateXml(req.text) }
    case 'xmlStructure':
      return { ok: true, structure: checkXmlStructure(req.text) }
    case 'csvValidate':
      return { ok: true, csv: validateCsv(req.text, req.options) }
    case 'csvQuery': {
      const report = validateCsv(req.text, req.options)
      const parsed = parseCsv(req.text, report.delimiter, req.options.quote)
      const records = req.options.hasHeader ? parsed.records.slice(1) : parsed.records
      const columns = report.columns.map((c) => c.name)
      const rows = records.map((r) => columns.map((_, idx) => cellValue(r.fields[idx] ?? '', r.quoted[idx] ?? false)))
      return { ok: true, query: runCsvQuery({ columns, rows }, req.sql, { maxRows: req.maxRows }), columns }
    }
    case 'multiReplace':
      return { ok: true, replace: applyRules(req.text, req.rules) }
    case 'lint':
      return { ok: true, problems: lintText({ text: req.text, language: req.language, name: req.name }, req.settings) }
    case 'symbols':
      return { ok: true, symbols: extractSymbols(req.text, req.language) }
  }
}

self.onmessage = (event: MessageEvent<ToolRequest>) => {
  const req = event.data
  try {
    self.postMessage(run(req))
  } catch (err) {
    if (err instanceof SqlError) return self.postMessage({ ok: false, error: { kind: 'sql', code: err.code, params: err.params } } satisfies ToolResponse)
    if (err instanceof RuleError) return self.postMessage({ ok: false, error: { kind: 'rule', index: err.ruleIndex, detail: err.detail } } satisfies ToolResponse)
    if (err instanceof JsonSyntaxError && 'text' in req) {
      return self.postMessage({ ok: false, error: { kind: 'problem', problem: jsonProblem(err, req.text) } } satisfies ToolResponse)
    }
    self.postMessage({ ok: false, error: { kind: 'failed', detail: err instanceof Error ? err.message : String(err) } } satisfies ToolResponse)
  }
}
