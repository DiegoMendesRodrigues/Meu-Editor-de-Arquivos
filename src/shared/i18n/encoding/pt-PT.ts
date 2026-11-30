// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
import type { encodingPtBR } from './pt-BR'

/** Textos do menu Codificação (português de Portugal). */
export const encodingPtPT: typeof encodingPtBR = {
  "menu.encoding.ucs2be": "UCS-2 Big Endian BOM",
  "menu.encoding.ucs2le": "UCS-2 Little Endian BOM",
  "menu.encoding.toUtf8": "Converter para UTF-8",
  "menu.encoding.toUtf8bom": "Converter para UTF-8 com BOM",
  "menu.encoding.toAnsi": "Converter para ANSI",
  "menu.encoding.toUcs2be": "Converter para UCS-2 Big Endian BOM",
  "menu.encoding.toUcs2le": "Converter para UCS-2 Little Endian BOM",
  "encoding.lossyConfirm": "{count} carácter(es) não existem em ANSI e serão gravados como \"?\". Converter na mesma?",
  "encoding.converted": "Documento convertido para {encoding}. Guarde para gravar na nova codificação."
}
