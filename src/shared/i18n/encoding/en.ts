// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
import type { encodingPtBR } from './pt-BR'

/** Encoding menu texts (English). */
export const encodingEn: typeof encodingPtBR = {
  "menu.encoding.ucs2be": "UCS-2 Big Endian BOM",
  "menu.encoding.ucs2le": "UCS-2 Little Endian BOM",
  "menu.encoding.toUtf8": "Convert to UTF-8",
  "menu.encoding.toUtf8bom": "Convert to UTF-8 with BOM",
  "menu.encoding.toAnsi": "Convert to ANSI",
  "menu.encoding.toUcs2be": "Convert to UCS-2 Big Endian BOM",
  "menu.encoding.toUcs2le": "Convert to UCS-2 Little Endian BOM",
  "encoding.lossyConfirm": "{count} character(s) do not exist in ANSI and will be saved as \"?\". Convert anyway?",
  "encoding.converted": "Document converted to {encoding}. Save to write it in the new encoding."
}
