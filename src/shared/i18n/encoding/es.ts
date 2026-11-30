// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
import type { encodingPtBR } from './pt-BR'

/** Textos del menú Codificación (español). */
export const encodingEs: typeof encodingPtBR = {
  "menu.encoding.ucs2be": "UCS-2 Big Endian BOM",
  "menu.encoding.ucs2le": "UCS-2 Little Endian BOM",
  "menu.encoding.toUtf8": "Convertir a UTF-8",
  "menu.encoding.toUtf8bom": "Convertir a UTF-8 con BOM",
  "menu.encoding.toAnsi": "Convertir a ANSI",
  "menu.encoding.toUcs2be": "Convertir a UCS-2 Big Endian BOM",
  "menu.encoding.toUcs2le": "Convertir a UCS-2 Little Endian BOM",
  "encoding.lossyConfirm": "{count} carácter(es) no existen en ANSI y se guardarán como \"?\". ¿Convertir de todos modos?",
  "encoding.converted": "Documento convertido a {encoding}. Guárdelo para escribirlo en la nueva codificación."
}
