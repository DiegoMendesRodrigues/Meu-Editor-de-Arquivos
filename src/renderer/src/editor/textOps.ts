// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/** Transformações de texto do menu Editar (letras e espaços), sem dependência dos editores. */

/** "Blend" (misturar): só a primeira letra muda para maiúscula; as outras ficam como estão. */
export type CaseMode = 'upper' | 'lower' | 'title' | 'titleBlend' | 'sentence' | 'sentenceBlend'

const LETTER = /\p{L}/u
const SENTENCE_END = /[.!?…]/
/** Fecham a frase junto com a pontuação: aspas, parênteses e colchetes ("Fim." ou (Fim.)). */
const CLOSERS = /["'”’»)\]]/

/** Maiúscula/minúscula de uma letra sem mudar o tamanho do texto (ß viraria "SS"). */
const upper1 = (ch: string): string => (ch.toUpperCase().length === ch.length ? ch.toUpperCase() : ch)
const lower1 = (ch: string): string => (ch.toLowerCase().length === ch.length ? ch.toLowerCase() : ch)

/**
 * Modo frase: tudo em minúsculas e só a primeira letra de cada frase em maiúscula (com `blend`,
 * as outras letras ficam como estão). Uma frase começa no início do texto, depois de uma quebra de linha ou depois de
 * ".", "!", "?" ou "…" seguido de espaço. Devolve uma função que pode receber o texto em partes
 * (os trechos da visualização formatada), mantendo o estado entre elas.
 */
export function sentenceCaser(blend = false): (chunk: string) => string {
  let atStart = true
  let afterEnd = false
  return (chunk) => {
    let out = ''
    for (const ch of chunk) {
      if (LETTER.test(ch)) {
        out += atStart ? upper1(ch) : blend ? ch : lower1(ch)
        atStart = false
        afterEnd = false
      } else {
        out += ch
        if (ch === '\n' || ch === '\r') atStart = true
        else if (SENTENCE_END.test(ch)) afterEnd = true
        else if (/\s/.test(ch)) {
          if (afterEnd) atStart = true
        } else if (!CLOSERS.test(ch)) afterEnd = false
      }
    }
    return out
  }
}

/**
 * Modo Título: a primeira letra de cada palavra em maiúscula e as outras em minúsculas (com
 * `blend`, as outras ficam como estão). O apóstrofo não separa palavras ("d'água" → "D'água").
 */
export function titleCaser(blend = false): (chunk: string) => string {
  let inWord = false
  return (chunk) => {
    let out = ''
    for (const ch of chunk) {
      if (LETTER.test(ch)) {
        out += inWord ? (blend ? ch : lower1(ch)) : upper1(ch)
        inWord = true
      } else {
        out += ch
        // Número faz parte da palavra ("2x"); o apóstrofo só dentro de uma palavra já começada.
        inWord = /\p{N}/u.test(ch) || (/['’]/.test(ch) && inWord)
      }
    }
    return out
  }
}

/** Conversor com estado, para textos que chegam em partes (a visualização formatada). */
export function caserFor(mode: CaseMode): (chunk: string) => string {
  switch (mode) {
    case 'upper':
      return (text) => text.toUpperCase()
    case 'lower':
      return (text) => text.toLowerCase()
    case 'title':
    case 'titleBlend':
      return titleCaser(mode === 'titleBlend')
    default:
      return sentenceCaser(mode === 'sentenceBlend')
  }
}

export function convertCaseText(text: string, mode: CaseMode): string {
  return caserFor(mode)(text)
}

export type TrimMode = 'right' | 'left' | 'both'

/** Remove espaços e tabulações à direita, à esquerda ou dos dois lados de uma linha. */
export function trimLine(line: string, mode: TrimMode): string {
  let out = line
  if (mode !== 'left') out = out.replace(/[ \t]+$/, '')
  if (mode !== 'right') out = out.replace(/^[ \t]+/, '')
  return out
}

/**
 * Troca espaços repetidos por um único espaço. A indentação do começo de cada linha é
 * preservada: em código, listas aninhadas do Markdown ou YAML ela faz parte do conteúdo.
 */
export function collapseDoubleSpaces(text: string): string {
  return text.replace(/^([ \t]*)(.*)$/gm, (_m, indent: string, rest: string) => indent + rest.replace(/ {2,}/g, ' '))
}

/**
 * Codifica ou decodifica o texto no formato de endereços web (URL). Texto com sequências %XX válidas é
 * decodificado; os demais são codificados. Um endereço completo (https://…) mantém a estrutura
 * (: / ? & = #); um trecho solto tem todos os caracteres especiais codificados.
 */
export function toggleUrlEncoding(text: string): { text: string; mode: 'encoded' | 'decoded' } {
  if (/%[0-9a-f]{2}/i.test(text)) {
    try {
      return { text: decodeURIComponent(text), mode: 'decoded' }
    } catch {
      // "%" solto ou sequência UTF-8 inválida: trata como texto comum e codifica.
    }
  }
  const encoded = /^[a-z][a-z0-9+.-]*:\/\//i.test(text.trim()) ? encodeURI(text) : encodeURIComponent(text)
  return { text: encoded, mode: 'encoded' }
}

/**
 * Dividir linhas: quebra a linha nos espaços para que nenhuma passe de `width` colunas. A indentação
 * da linha se repete nas novas linhas; uma palavra maior que a largura fica inteira na sua linha.
 */
export function splitLine(line: string, width: number): string[] {
  const indent = /^[ \t]*/.exec(line)![0]
  const words = line.slice(indent.length).split(/ +/).filter((w) => w !== '')
  if (line.length <= width || words.length < 2) return [line]
  const out: string[] = []
  let current = ''
  for (const word of words) {
    if (current && indent.length + current.length + 1 + word.length > width) {
      out.push(indent + current)
      current = word
    } else current = current ? current + ' ' + word : word
  }
  out.push(indent + current)
  return out
}

/** Remover linhas vazias: tira as linhas sem nada (com `blank`, também as que só têm espaços e tabulações). */
export function removeEmptyLines(lines: string[], blank: boolean): string[] {
  return lines.filter((l) => (blank ? l.trim() !== '' : l !== ''))
}
