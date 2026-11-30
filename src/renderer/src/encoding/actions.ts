// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Menu Codificação: "Codificar em" relê os bytes do documento noutra codificação (o texto muda; serve para um
 * arquivo aberto na codificação errada) e "Converter para" mantém o texto e troca a codificação da próxima gravação.
 * Carregado sob demanda (usa o Monaco), pelos atalhos e menus via `commands.ts`.
 */
import { monaco } from '@/editor/monacoSetup'
import { t } from '@/i18n'
import { isDirty, modelPath, useDocuments, type EditorDocument } from '@/store/documents'
import { useNotice } from '@/store/notice'
import { largeSetEncoding } from '@/largeFile/client'
import { countUnencodable, reinterpret, type Encoding } from '@shared/textEncoding'

const docs = () => useDocuments.getState()
const active = (): EditorDocument | undefined => docs().documents.find((d) => d.id === docs().activeId)

/** Arquivo grande: o Main só grava UTF-8 (com ou sem BOM). */
export const largeSupports = (encoding: Encoding): boolean => encoding === 'UTF-8' || encoding === 'UTF-8 BOM'

/** Troca o texto mantendo o histórico do editor (Ctrl+Z volta ao anterior); sem modelo aberto, só no estado. */
function replaceText(doc: EditorDocument, text: string): void {
  const model = monaco.editor.getModel(monaco.Uri.parse(modelPath(doc)))
  if (model) {
    if (model.getValue() !== text) model.pushEditOperations([], [{ range: model.getFullModelRange(), text }], () => null)
  }
  if (docs().documents.find((d) => d.id === doc.id)?.content !== text) docs().updateContent(doc.id, text)
}

/** "Codificar em": relê o documento na codificação pedida. */
export async function encodeIn(encoding: Encoding): Promise<void> {
  const doc = active()
  if (!doc || doc.encoding === encoding) return
  if (doc.large) {
    if (largeSupports(encoding)) await largeSetEncoding(doc, encoding)
    return
  }
  // Arquivo sem alterações: relê os bytes do disco (exatos, mesmo os que a codificação anterior não entendia).
  // Os bytes não mudam, só a leitura deles: o documento continua sem alterações.
  if (doc.path && !isDirty(doc)) {
    try {
      const file = await window.api.readFile(doc.path, encoding)
      const current = docs().documents.find((d) => d.id === doc.id)
      if (!current) return
      replaceText(current, file.content)
      docs().reloadFromDisk(doc.id, file)
      return
    } catch {
      // Arquivo sumiu ou ficou ilegível: segue com o texto em memória.
    }
  }
  replaceText(doc, reinterpret(doc.content, doc.encoding, encoding))
  docs().setEncoding(doc.id, encoding)
}

/** "Converter para": o texto fica igual; a próxima gravação usa a codificação pedida. */
export async function convertTo(encoding: Encoding): Promise<void> {
  const doc = active()
  if (!doc || doc.encoding === encoding) return
  if (doc.large) {
    if (largeSupports(encoding)) await largeSetEncoding(doc, encoding)
    return
  }
  const lost = countUnencodable(doc.content, encoding)
  if (lost > 0 && !window.confirm(t('encoding.lossyConfirm', { count: lost }))) return
  docs().setEncoding(doc.id, encoding)
  useNotice.getState().show(t('encoding.converted', { encoding: encodingLabel(encoding) }))
}

export function encodingLabel(encoding: Encoding): string {
  switch (encoding) {
    case 'UTF-8 BOM':
      return t('menu.encoding.utf8bom')
    case 'UCS-2 BE BOM':
      return t('menu.encoding.ucs2be')
    case 'UCS-2 LE BOM':
      return t('menu.encoding.ucs2le')
    default:
      return encoding
  }
}
