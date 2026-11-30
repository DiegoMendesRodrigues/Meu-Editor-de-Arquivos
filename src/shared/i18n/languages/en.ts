// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
import type { languagesPtBR } from './pt-BR'

/** Language pack texts (English). */
export const languagesEn: typeof languagesPtBR = {
  "menu.prefs.installLanguage": "Install a new language...",
  "languages.title": "Meu Editor de Arquivos languages",
  "languages.description": "Install languages published on the app's website. Each pack is verified before it is installed.",
  "languages.installed": "Installed",
  "languages.noneInstalled": "No additional languages installed.",
  "languages.available": "Available on the website",
  "languages.loading": "Looking for available languages...",
  "languages.noneAvailable": "No languages available right now.",
  "languages.retry": "Try again",
  "languages.install": "Install",
  "languages.update": "Update",
  "languages.uninstall": "Uninstall",
  "languages.use": "Use",
  "languages.inUse": "In use",
  "languages.isInstalled": "Installed",
  "languages.installing": "Installing...",
  "languages.details": "Version {version} · {size} · {coverage}% translated",
  "languages.needsNewerApp": "Requires a newer version of the app",
  "languages.installedNotice": "{name} language installed.",
  "languages.uninstalledNotice": "{name} language uninstalled.",
  "languages.confirmUninstall": "Uninstall the {name} language?",
  "languages.error.offline": "Could not reach the language list on the website. Check your internet connection.",
  "languages.error.badIndex": "The website's language list is invalid.",
  "languages.error.notFound": "Language not found on the website.",
  "languages.error.tooLarge": "The language pack exceeds the allowed size.",
  "languages.error.checksum": "The language pack is corrupted or was modified (integrity check failed).",
  "languages.error.badZip": "The language pack file is invalid.",
  "languages.error.badManifest": "The language pack identification (manifest.json) is invalid.",
  "languages.error.badMessages": "The language pack texts are invalid.",
  "languages.error.needsNewerApp": "This language pack requires a newer version of the app.",
  "manual.toc": "In this manual",
  "languages.error.io": "Could not save the language pack to disk."
}
