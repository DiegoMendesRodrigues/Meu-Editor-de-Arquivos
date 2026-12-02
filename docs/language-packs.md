# Language packs

The app ships with six built-in languages: German, Spanish, French, English, Brazilian Portuguese and European Portuguese. Other languages are installed through **language packs**. A pack is a ZIP file published on the website, which the user installs in **Preferences → Meu Editor de Arquivos language → Install a new language...**.

This document defines the pack format, the list published on the website and the rules the app checks before installing.

## Overview

```
https://meueditordearquivos.aplicativoia.online/languages/
├── index.json                              ← list of available packs (read by the app)
├── meu-editor-idioma-it-IT-1.0.0.zip       ← one pack
└── ...
```

1. The "Install a new language" window reads `languages/index.json`. The main process does this, over HTTPS only, without following redirects.
2. The user clicks **Install** and the app downloads the listed ZIP. Before extracting it, the app checks the size and SHA-256 given in `index.json`.
3. The ZIP is validated (file list, `manifest.json`, `messages.json`, manual) and extracted to `userData/languages/<code>/`.
4. The language appears in the languages submenu and can be selected right away.
5. **Uninstall** deletes the folder. If the removed language was in use, the app switches to the operating system language; if that language is not available, it switches to English.

## The ZIP file

Name: `meu-editor-idioma-<code>-<version>.zip` (e.g. `meu-editor-idioma-it-IT-1.0.0.zip`).

Contents (at the root of the ZIP, with no wrapping folder):

```
manifest.json         required: pack identification and file integrity
messages.json         required: the interface texts
manual/index.html     optional: translated user manual (Help → User manual)
manual/img/*.png      optional: manual screenshots (also .jpg, .jpeg or .webp)
```

No other file is accepted. If the ZIP contains folders, symbolic links, paths with `..`, `\`, `:` or names starting with a dot, the whole pack is rejected.

ZIP limits:

| Item | Limit |
|---|---|
| ZIP size | 40 MB |
| Total uncompressed | 80 MB |
| Number of files | 400 |
| `messages.json` | 4 MB |
| `manual/index.html` | 4 MB |
| Each image | 5 MB |
| Compression | only *stored* (0) or *deflate* (8); no encryption and no ZIP64 |

### manifest.json

```json
{
  "format": 1,
  "code": "it-IT",
  "name": "Italiano",
  "englishName": "Italian",
  "version": "1.0.0",
  "appVersion": "1.2.0",
  "baseLocale": "en",
  "monaco": "it",
  "files": {
    "messages.json": "<lowercase hexadecimal sha256>",
    "manual/index.html": "<sha256>",
    "manual/img/s01-main.png": "<sha256>"
  }
}
```

| Field | Rule |
|---|---|
| `format` | Always `1` (version of this format). |
| `code` | BCP 47 tag with language and, optionally, region: `^[a-z]{2,3}(-[A-Z]{2})?$`. Cannot be a built-in language (`de`, `en`, `es`, `fr`, `pt-BR`, `pt-PT`). |
| `name` | Language name in the language itself, as shown in the menu (up to 40 characters, no `<`, `>` or control characters). |
| `englishName` | Name in English, used to ask the AI Assistant to answer in that language (letters, spaces, hyphens and parentheses only, up to 40 characters). |
| `version` | Pack version (`x.y.z`). A higher version in `index.json` shows up as **Update**. |
| `appVersion` | App version the texts were taken from (`x.y.z`). The app rejects packs made for a version higher than its own. |
| `baseLocale` | Built-in language used for whatever the pack lacks: missing texts, website pages (support, plans) and spell checker. Usually `en`. |
| `monaco` | Optional. Internal translation of the Monaco editor: `cs`, `de`, `es`, `fr`, `it`, `ja`, `ko`, `pl`, `pt-br`, `ru`, `tr`, `zh-cn` or `zh-tw`. Without it, Monaco uses the `baseLocale` language. |
| `files` | SHA-256 of **every** other file in the ZIP. A file without a hash, a different hash or a hash for a missing file rejects the pack. |

### messages.json

A flat JSON object: **interface key → translated text**. The keys are the same as in the dictionaries in `src/shared/i18n/` (Brazilian Portuguese is the reference).

```json
{
  "menu.file": "File",
  "menu.file.open": "Apri...",
  "doc.untitled": "Senza titolo {n}",
  "status.lines": "{n} righe",
  "status.lines.one": "{n} riga"
}
```

Rules:

- **Variables:** `{name}` must appear with exactly the same names as in the Portuguese text. A text with an extra or missing variable is discarded, and the `baseLocale` text is used instead.
- **Plural:** the key without a suffix is the plural; `key.one` is the singular, used when the language's plural rules (`Intl.PluralRules`) ask for `one`.
- **Unknown keys** (from another app version) are ignored. **Missing keys** use the `baseLocale` text; the languages window shows the coverage in %.
- **Content:** text only; nothing is interpreted as HTML. Each text has at most 4,000 characters and cannot contain control characters other than line breaks and tabs.
- **Terms that are not translated:** product and format names (Git, GitHub, GitLab, JSON, CSV, SFTP, UTF-8, ANSI, Ollama...) and keyboard shortcuts (`Ctrl+S`).

### manual/

- `manual/index.html`: the complete manual in one page, generated by the same process as the built-in languages (`npm run langpack`), with the images in `manual/img/`.
- The app opens the manual in its own window, **without JavaScript**, which only loads files from the manual folder. `http(s)` links open in the system browser and any other resource is blocked.
- Without a manual in the pack, **Help → User manual** opens the `baseLocale` manual.

## index.json (on the website)

```json
{
  "format": 1,
  "packs": [
    {
      "code": "it-IT",
      "name": "Italiano",
      "englishName": "Italian",
      "version": "1.0.0",
      "appVersion": "1.2.0",
      "file": "meu-editor-idioma-it-IT-1.0.0.zip",
      "size": 3456789,
      "sha256": "<sha256 of the ZIP>",
      "coverage": 100
    }
  ]
}
```

- `file` is just the file name, in the same `languages/` folder. The app builds the address itself and does not accept URLs or paths.
- `size` and `sha256` refer to the whole ZIP. The download stops when it exceeds `size`, and the hash is checked before the ZIP is opened.
- `index.json` has at most 256 KB and 200 packs.
- `coverage` (0–100) is informational.

## Security

- **Fixed origin:** all networking stays in the main process, only to `https://meueditordearquivos.aplicativoia.online/languages/`. There are no redirects (`redirect: 'error'`); downloads have a timeout and a size limit.
- **Integrity:** the ZIP's SHA-256 comes from `index.json`, and each file's from `manifest.json`.
- **Safe extraction:** the ZIP reader is the app's own, with the limits in the table above, and only accepts the closed list of names. Installation happens in a temporary folder, which is then renamed.
- **Inert texts:** the renderer receives already validated texts and shows them as text (React). Mismatched variables are discarded.
- **Revalidation:** every time it starts, the app checks `manifest.json` and the hashes again. A pack changed on disk is not loaded.
- **Isolated manual:** sandboxed, no JavaScript, only files from the manual folder.

## How to build a pack (maintainer)

1. Create `langpacks/<code>/manifest.json` (without `files`; they are calculated) and `langpacks/<code>/messages.json` with every key from `src/shared/i18n` (the `languagePack.test.ts` test lists missing keys and wrong variables).
2. Write the manual in `docs/manual/src/<code>.md`, with the same section and image structure as `pt-BR.md`.
   Also create `langpacks/<code>/demo.json` with the sample data for the screenshots (documents, names, CSV, Git messages), following `langpacks/it-IT/demo.json`. It is not included in the ZIP.
3. Run `npm run langpack -- <code>`. It:
   - checks the texts;
   - builds the app;
   - captures the manual screenshots with the pack installed;
   - generates `manual/index.html`;
   - creates `dist-langpacks/meu-editor-idioma-<code>-<version>.zip` and updates `dist-langpacks/index.json`.
4. Upload the ZIP and `index.json` to the website's `languages/` folder.

To only build the ZIP with screenshots already captured: `npm run langpack -- <code> --no-capture`.

To capture the screenshots of several packs at once: `npx tsx scripts/capture-manual.mts <code> <code>...`, then `npm run langpack -- <code> --no-capture` for each one.

Packs available in `langpacks/`: Italian (`it-IT`), Japanese (`ja-JP`), Simplified Chinese (`zh-CN`), Traditional Chinese (`zh-TW`), Hindi (`hi-IN`), Bengali (`bn-BD` and `bn`), Indonesian (`id-ID` and `id`), Urdu (`ur-PK`, right-to-left manual), Vietnamese (`vi-VN`), Russian (`ru-RU`), Swahili (`sw`) and Dutch (`nl`).

The Portuguese version of this document is [pacotes-de-idioma.md](pacotes-de-idioma.md).
