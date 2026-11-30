// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
import type { encodingPtBR } from './pt-BR'

/** Texte des Menüs Kodierung (Deutsch). */
export const encodingDe: typeof encodingPtBR = {
  "menu.encoding.ucs2be": "UCS-2 Big Endian BOM",
  "menu.encoding.ucs2le": "UCS-2 Little Endian BOM",
  "menu.encoding.toUtf8": "In UTF-8 konvertieren",
  "menu.encoding.toUtf8bom": "In UTF-8 mit BOM konvertieren",
  "menu.encoding.toAnsi": "In ANSI konvertieren",
  "menu.encoding.toUcs2be": "In UCS-2 Big Endian BOM konvertieren",
  "menu.encoding.toUcs2le": "In UCS-2 Little Endian BOM konvertieren",
  "encoding.lossyConfirm": "{count} Zeichen gibt es in ANSI nicht; sie werden als „?“ gespeichert. Trotzdem konvertieren?",
  "encoding.converted": "Dokument in {encoding} konvertiert. Speichern Sie, um es in der neuen Kodierung zu schreiben."
}
