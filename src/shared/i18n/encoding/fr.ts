// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
import type { encodingPtBR } from './pt-BR'

/** Textes du menu Encodage (français). */
export const encodingFr: typeof encodingPtBR = {
  "menu.encoding.ucs2be": "UCS-2 Big Endian BOM",
  "menu.encoding.ucs2le": "UCS-2 Little Endian BOM",
  "menu.encoding.toUtf8": "Convertir en UTF-8",
  "menu.encoding.toUtf8bom": "Convertir en UTF-8 avec BOM",
  "menu.encoding.toAnsi": "Convertir en ANSI",
  "menu.encoding.toUcs2be": "Convertir en UCS-2 Big Endian BOM",
  "menu.encoding.toUcs2le": "Convertir en UCS-2 Little Endian BOM",
  "encoding.lossyConfirm": "{count} caractère(s) n'existent pas en ANSI et seront enregistrés comme « ? ». Convertir quand même ?",
  "encoding.converted": "Document converti en {encoding}. Enregistrez-le pour l'écrire dans le nouvel encodage."
}
