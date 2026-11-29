// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Ferramentas de documento no menu do botão direito do editor de código: formatar e validar JSON e XML, validar
 * e consultar CSV, alinhar, delimitadores, substituição múltipla, ir para definição e analisar o documento.
 * Cada item só aparece na linguagem em que faz sentido (chaves de contexto do Monaco).
 */
import type { editor, IDisposable } from 'monaco-editor'
import { t } from '@/i18n'
import type { MessageKey } from '@shared/i18n'
import { useDocuments } from '@/store/documents'
import { isCsvName } from '@shared/documentTools/lint'
import { isHtmlLanguage } from '@/editor/documentTools/webEdit'
import { runToolCommand, TOOL_COMMAND_BY_ID } from './commands'

/** id do comando, grupo do menu e condição (chaves meuDocJson, meuDocXml, meuDocCsv, meuDocHtml). */
const ITEMS: [string, string, string?][] = [
  ['json.format', '7_meuData', 'meuDocJson'],
  ['json.validate', '7_meuData', 'meuDocJson'],
  ['xml.format', '7_meuData', 'meuDocXml'],
  ['xml.validate', '7_meuData', 'meuDocXml'],
  ['csv.validate', '7_meuData', 'meuDocCsv'],
  ['csv.query', '7_meuData', 'meuDocCsv'],
  ['html.link', '7_meuData', 'meuDocHtml'],
  ['html.element', '7_meuData', 'meuDocHtml'],
  ['symbols.definition', '8_meuCode'],
  ['symbols.references', '8_meuCode'],
  ['brackets.selectInside', '8_meuCode'],
  ['align.equals', '8_meuCode', 'editorHasSelection'],
  ['search.multiReplace', '8_meuCode'],
  ['lint.document', '8_meuCode']
]

export function attachDocToolsActions(ed: editor.IStandaloneCodeEditor): IDisposable {
  const json = ed.createContextKey<boolean>('meuDocJson', false)
  const xml = ed.createContextKey<boolean>('meuDocXml', false)
  const csv = ed.createContextKey<boolean>('meuDocCsv', false)
  const html = ed.createContextKey<boolean>('meuDocHtml', false)
  const update = (): void => {
    const { documents, activeId } = useDocuments.getState()
    const doc = documents.find((d) => d.id === activeId)
    json.set(doc?.language === 'json' || doc?.language === 'apireq')
    xml.set(doc?.language === 'xml')
    csv.set(!!doc && isCsvName(doc.name))
    html.set(isHtmlLanguage(doc?.language) && doc?.language !== 'xml')
  }
  update()
  const unsubscribe = useDocuments.subscribe((s, prev) => (s.activeId !== prev.activeId || s.documents !== prev.documents) && update())
  const subs: IDisposable[] = [
    ed.onDidChangeModel(update),
    ...ITEMS.map(([id, group, when], i) =>
      ed.addAction({
        id: `meu.docTools.${id}`,
        label: t(TOOL_COMMAND_BY_ID.get(id)!.label as MessageKey).replace(/\.\.\.$/, ''),
        contextMenuGroupId: group,
        contextMenuOrder: i,
        ...(when ? { precondition: when } : {}),
        run: () => runToolCommand(id)
      })
    )
  ]
  return {
    dispose: () => {
      unsubscribe()
      subs.forEach((s) => s.dispose())
    }
  }
}
