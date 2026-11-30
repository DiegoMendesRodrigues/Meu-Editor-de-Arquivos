// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
import type { languagesPtBR } from './pt-BR'

/** Textos de los paquetes de idioma (español). */
export const languagesEs: typeof languagesPtBR = {
  "menu.prefs.installLanguage": "Instalar un nuevo idioma...",
  "languages.title": "Idiomas de Meu Editor de Arquivos",
  "languages.description": "Instale idiomas publicados en el sitio web de la aplicación. Cada paquete se verifica antes de instalarse.",
  "languages.installed": "Instalados",
  "languages.noneInstalled": "No hay idiomas adicionales instalados.",
  "languages.available": "Disponibles en el sitio web",
  "languages.loading": "Buscando los idiomas disponibles...",
  "languages.noneAvailable": "No hay idiomas disponibles en este momento.",
  "languages.retry": "Intentar de nuevo",
  "languages.install": "Instalar",
  "languages.update": "Actualizar",
  "languages.uninstall": "Desinstalar",
  "languages.use": "Usar",
  "languages.inUse": "En uso",
  "languages.isInstalled": "Instalado",
  "languages.installing": "Instalando...",
  "languages.details": "Versión {version} · {size} · {coverage}% traducido",
  "languages.needsNewerApp": "Requiere una versión más reciente de la aplicación",
  "languages.installedNotice": "Idioma {name} instalado.",
  "languages.uninstalledNotice": "Idioma {name} desinstalado.",
  "languages.confirmUninstall": "¿Desinstalar el idioma {name}?",
  "languages.error.offline": "No se pudo acceder a la lista de idiomas del sitio web. Compruebe la conexión a internet.",
  "languages.error.badIndex": "La lista de idiomas del sitio web no es válida.",
  "languages.error.notFound": "Idioma no encontrado en el sitio web.",
  "languages.error.tooLarge": "El paquete de idioma supera el tamaño permitido.",
  "languages.error.checksum": "El paquete de idioma está dañado o fue modificado (falló la verificación de integridad).",
  "languages.error.badZip": "El archivo del paquete de idioma no es válido.",
  "languages.error.badManifest": "La identificación del paquete de idioma (manifest.json) no es válida.",
  "languages.error.badMessages": "Los textos del paquete de idioma no son válidos.",
  "languages.error.needsNewerApp": "Este paquete de idioma requiere una versión más reciente de la aplicación.",
  "manual.toc": "En este manual",
  "languages.error.io": "No se pudo guardar el paquete de idioma en el disco."
}
