// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Itens de codificação do menu Codificação e do botão "Codificação" das barras superiores: "Codificar em" (marcado na
 * codificação atual) e, depois do separador, "Converter para". Os ids são os do registro de atalhos.
 */
import type { MessageKey } from '@shared/i18n'
import type { Encoding } from '@shared/textEncoding'
import * as cmd from '@/commands'
import type { EditorDocument } from '@/store/documents'

export interface EncodingItem {
  id: string
  label: MessageKey | null
  /** Texto fixo quando `label` é null (UTF-8 e ANSI não se traduzem). */
  text?: string
  encoding: Encoding
  convert: boolean
}

export const ENCODE_IN_ITEMS: EncodingItem[] = [
  { id: 'encoding.utf8', label: null, text: 'UTF-8', encoding: 'UTF-8', convert: false },
  { id: 'encoding.utf8bom', label: 'menu.encoding.utf8bom', encoding: 'UTF-8 BOM', convert: false },
  { id: 'encoding.ansi', label: null, text: 'ANSI', encoding: 'ANSI', convert: false },
  { id: 'encoding.ucs2be', label: 'menu.encoding.ucs2be', encoding: 'UCS-2 BE BOM', convert: false },
  { id: 'encoding.ucs2le', label: 'menu.encoding.ucs2le', encoding: 'UCS-2 LE BOM', convert: false }
]

export const CONVERT_ITEMS: EncodingItem[] = [
  { id: 'encoding.toUtf8', label: 'menu.encoding.toUtf8', encoding: 'UTF-8', convert: true },
  { id: 'encoding.toUtf8bom', label: 'menu.encoding.toUtf8bom', encoding: 'UTF-8 BOM', convert: true },
  { id: 'encoding.toAnsi', label: 'menu.encoding.toAnsi', encoding: 'ANSI', convert: true },
  { id: 'encoding.toUcs2be', label: 'menu.encoding.toUcs2be', encoding: 'UCS-2 BE BOM', convert: true },
  { id: 'encoding.toUcs2le', label: 'menu.encoding.toUcs2le', encoding: 'UCS-2 LE BOM', convert: true }
]

export const ENCODING_ITEMS = [...ENCODE_IN_ITEMS, ...CONVERT_ITEMS]

export const itemLabel = (item: EncodingItem, t: (key: MessageKey) => string): string => (item.label ? t(item.label) : item.text!)

export const runEncodingItem = (item: EncodingItem): void => (item.convert ? cmd.convertEncodingTo(item.encoding) : cmd.encodeIn(item.encoding))

/** Arquivo grande só grava UTF-8 (com ou sem BOM); sem documento, nada se aplica. */
export function itemEnabled(item: EncodingItem, doc: EditorDocument | null | undefined): boolean {
  if (!doc) return false
  return !doc.large || item.encoding === 'UTF-8' || item.encoding === 'UTF-8 BOM'
}

export const itemChecked = (item: EncodingItem, doc: EditorDocument | null | undefined): boolean | undefined => (item.convert ? undefined : doc?.encoding === item.encoding)
