// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Atalhos de teclado em texto, como "Ctrl+Shift+K", "F2" ou "Ctrl+=".
 * A tecla vem do código físico (`KeyboardEvent.code`): não depende do idioma do teclado nem do AltGr.
 */

/** Código da tecla → nome no atalho. Letras e números são tratados à parte. */
const CODE_NAMES: Record<string, string> = {
  Backquote: '`',
  Minus: '-',
  Equal: '=',
  BracketLeft: '[',
  BracketRight: ']',
  Backslash: '\\',
  IntlBackslash: '\\',
  Semicolon: ';',
  Quote: "'",
  Comma: ',',
  Period: '.',
  Slash: '/',
  IntlRo: '/',
  ArrowUp: '↑',
  ArrowDown: '↓',
  ArrowLeft: '←',
  ArrowRight: '→',
  Enter: 'Enter',
  NumpadEnter: 'Enter',
  Tab: 'Tab',
  Space: 'Space',
  Escape: 'Esc',
  Backspace: 'Backspace',
  Delete: 'Delete',
  Insert: 'Insert',
  Home: 'Home',
  End: 'End',
  PageUp: 'PageUp',
  PageDown: 'PageDown',
  NumpadAdd: 'Num+',
  NumpadSubtract: 'Num-',
  NumpadMultiply: 'Num*',
  NumpadDivide: 'Num/',
  NumpadDecimal: 'Num.'
}

/** Nome da tecla no atalho (null para teclas modificadoras ou sem nome conhecido). */
export function keyName(code: string): string | null {
  if (/^Key[A-Z]$/.test(code)) return code.slice(3)
  if (/^Digit[0-9]$/.test(code)) return code.slice(5)
  if (/^Numpad[0-9]$/.test(code)) return `Num${code.slice(6)}`
  if (/^F([1-9]|1[0-9]|2[0-4])$/.test(code)) return code
  return CODE_NAMES[code] ?? null
}

/** Atalho do evento de teclado, ou null se só modificadores foram apertados. */
export function comboFromEvent(e: Pick<KeyboardEvent, 'code' | 'ctrlKey' | 'metaKey' | 'altKey' | 'shiftKey'>): string | null {
  const key = keyName(e.code)
  if (!key) return null
  return `${e.ctrlKey || e.metaKey ? 'Ctrl+' : ''}${e.altKey ? 'Alt+' : ''}${e.shiftKey ? 'Shift+' : ''}${key}`
}

/** Teclas que precisam de um modificador para virar atalho (letras, números e símbolos digitados). */
export function needsModifier(combo: string): boolean {
  if (/^(Ctrl|Alt)\+/.test(combo)) return false
  const key = combo.replace(/^Shift\+/, '')
  return key.length === 1 || key === 'Space' || key === 'Enter' || key === 'Tab' || key === 'Backspace' || key === 'Delete' || key.startsWith('Num') || /^[↑↓←→]$/.test(key) || ['Home', 'End', 'PageUp', 'PageDown', 'Esc'].includes(key)
}

/** Texto exibido: "=" aparece como "+" (é a mesma tecla, a de aumentar a fonte). */
export const displayCombo = (combo: string): string => combo.replace(/(^|\+)=$/, '$1+')

/** Partes do atalho para o Monaco: modificadores e o nome do KeyCode. */
export function monacoParts(combo: string): { ctrl: boolean; alt: boolean; shift: boolean; keyCode: string } | null {
  const m = /^(Ctrl\+)?(Alt\+)?(Shift\+)?(.+)$/.exec(combo)
  if (!m) return null
  const key = m[4]!
  const reverse: Record<string, string> = {
    '`': 'Backquote', '-': 'Minus', '=': 'Equal', '[': 'BracketLeft', ']': 'BracketRight', '\\': 'Backslash', ';': 'Semicolon', "'": 'Quote',
    ',': 'Comma', '.': 'Period', '/': 'Slash', '↑': 'UpArrow', '↓': 'DownArrow', '←': 'LeftArrow', '→': 'RightArrow', Enter: 'Enter', Tab: 'Tab',
    Space: 'Space', Esc: 'Escape', Backspace: 'Backspace', Delete: 'Delete', Insert: 'Insert', Home: 'Home', End: 'End', PageUp: 'PageUp',
    PageDown: 'PageDown', 'Num+': 'NumpadAdd', 'Num-': 'NumpadSubtract', 'Num*': 'NumpadMultiply', 'Num/': 'NumpadDivide', 'Num.': 'NumpadDecimal'
  }
  let keyCode: string | undefined
  if (/^[A-Z]$/.test(key)) keyCode = `Key${key}`
  else if (/^[0-9]$/.test(key)) keyCode = `Digit${key}`
  else if (/^Num[0-9]$/.test(key)) keyCode = `Numpad${key.slice(3)}`
  else if (/^F([1-9]|1[0-9])$/.test(key)) keyCode = key
  else keyCode = reverse[key]
  if (!keyCode) return null
  return { ctrl: !!m[1], alt: !!m[2], shift: !!m[3], keyCode }
}
