# Meu Editor de Arquivos — User Manual

Version {{version}}

## 1. Welcome

**Meu Editor de Arquivos** is a lightweight editor for anyone who works with text, notes, scripts, configuration files, logs and code. It runs on Windows 11, Debian 12 and 13, and Ubuntu 22.04 or newer, and it **does not need an internet connection** for editing.

What you will find in it:

- tabs for several files at once, with automatic recovery of what you have typed;
- Markdown that opens **formatted**, with a button to edit the text;
- a **JSON viewer** where you can open and close parts of the file;
- search and replace in a single file or in a whole folder;
- syntax colors for dozens of languages, snippets and macros;
- a user account to keep files in the cloud and open them on other computers;
- an interface in six languages.

## 2. Getting to know the screen

![Main screen with a folder open and a Markdown document](img/s01-main.png)

1. **Menu bar** (at the top): {{menu.file}}, {{menu.edit}}, {{menu.search}}, {{menu.view}}, {{menu.encoding}}, {{menu.language}}, {{menu.tools}}, {{menu.preferences}} and {{menu.help}}.
2. **Top bar**: right below the menus, with the app's commands. By default it is the **{{menu.view.topBarRibbon}}**, with tabs; the other option is the **{{menu.view.topBarSimple}}** bar, which shows the icons that suit the type of the open document (see the section below). The bar can be hidden in **{{menu.view}} → {{menu.view.toolbar}}**. On the right is the button that switches between viewing and editing.
3. **Sidebar** (on the left): at the top, a list chooses the app area shown — **{{sidebar.area.files}}** (open documents, the explorer for the open folder and, with an account, the cloud), **{{sidebar.area.api}}**, **{{sidebar.area.git}}** and **{{sidebar.area.transfer}}** — and the arrow next to it hides the sidebar. With the sidebar hidden, the arrow on the left edge shows it again; **Ctrl+Shift+B** does the same.
4. **Tabs**: each document has its own tab. A dot (●) next to the name means there are changes not yet written to the file. **Ctrl+Tab** moves to the next tab and **Ctrl+Shift+Tab** goes back to the previous one.
5. **Editing area**: where you read and write.
6. **Bottom panel**: shows the results of searching in files. It opens by itself when you use the search.
7. **Status bar** (at the bottom): cursor line and column, file size, encoding, line ending type and the document's language.

### Top bar: ribbon or simple bar

![Ribbon on the {{ribbon.tab.home}} tab, with the formatting group of a Markdown document](img/s39-ribbon.png)

The **{{menu.view.topBarRibbon}}** brings together nearly every feature of the app in tabs: **{{ribbon.tab.home}}**, **{{ribbon.tab.insert}}**, **{{ribbon.tab.edit}}**, **{{ribbon.tab.search}}**, **{{ribbon.tab.view}}**, **{{ribbon.tab.data}}**, **{{ribbon.tab.code}}** and **{{ribbon.tab.integrations}}**. Each tab has groups with their name underneath; the large buttons are the most used ones, and buttons with an arrow open a list. Hover over a button to see its full name and shortcut.

Some tabs only appear when they apply to the active document and are highlighted in blue: **{{ribbon.tab.markdown}}**, **{{ribbon.tab.json}}**, **{{ribbon.tab.csv}}**, **{{ribbon.tab.api}}**, **{{ribbon.tab.hex}}**, **{{ribbon.tab.html}}** and **{{ribbon.tab.remote}}** (a file opened from a Transfers server).

![{{ribbon.tab.csv}} contextual tab of the ribbon](img/s40-ribbon-csv.png)

On the **{{ribbon.tab.api}}** tab, **{{apiRun.send}}**, **{{apiRun.cancel}}** and **{{apiRun.code}}** act on the open request, WebSocket connection or gRPC call, like Ctrl+Enter and Esc in its screen (in WebSocket, {{apiRun.send}} connects and, once connected, sends the message; {{apiRun.cancel}} disconnects). The menus follow the same rules as the bar: whatever is unavailable in one is also unavailable in the other.

Some areas are only available when they apply to the document: **{{ribbon.group.html}}** (in {{ribbon.tab.insert}}) only in HTML; **{{ribbon.group.align}}** in text, code, configuration, SQL, CSV, LaTeX and Markdown; in **{{ribbon.group.bookmarks}}**, only **{{menu.bookmarks.toggle}}** until there is a bookmark; **{{ribbon.group.symbols}}** only in languages with symbols (functions, classes...); **{{ribbon.group.json}}** and **{{ribbon.group.xml}}** (in {{ribbon.tab.data}}) only in JSON and XML documents, or in text whose content looks like JSON or XML (a .txt that starts with { or [, or with <).

In narrow windows the ribbon shrinks step by step: small buttons lose their text, then large buttons become small and, finally, the groups on the right turn into a button with the list of commands. To save space, double-click a tab, press **Ctrl+F1** or use the arrow in the right corner: the ribbon is collapsed to just the tabs, and clicking a tab opens the panel over the editor. Your choice is remembered.

In **{{menu.view}} → {{menu.view.topBar}}** (or in **{{menu.preferences}} → {{prefs.title}}**) you can switch to the **{{menu.view.topBarSimple}}** bar: icons only, on one line. It always starts with new, open, save, save all, undo, redo, find and replace, followed by the icons for the type of the open document: formatting for Markdown, JSON tools, CSV tools, code tools, XML, HTML and so on. Whatever doesn't fit in the window goes to the **⋯** button ({{bar.more}}).

![Simple bar with the icons of a Markdown document](img/s41-simple-bar.png)

In **{{menu.view}} → {{menu.view.topBar}} → {{menu.view.customizeBar}}** you choose the icons for each document type: pick the type, add or remove icons with the arrows, change the order and add separators. **{{customizeBar.restore}}** goes back to that type's original list.

![{{customizeBar.title}} window](img/s42-customize-bar.png)

## 3. Creating and opening files

![The New button with the arrow that lists the document types](img/s02-new-menu.png)

- **New document:** click **{{toolbar.new}}** or press **Ctrl+N**. A new document is Markdown (.md). Click the **arrow next to the button** to create another type: the most used ones are in the menu itself and the others in the {{newGroup.code}}, {{newGroup.scripts}}, {{newGroup.web}} and {{newGroup.data}} sections. The **{{menu.file}}** menu has the same options: **{{menu.file.newMd}}**, **{{menu.file.newTxt}}** and the **New - {{newGroup.code}}**, **New - {{newGroup.scripts}}**, **New - {{newGroup.web}}**, **New - {{newGroup.data}}** and **New - {{newGroup.api}}** submenus.
- **Open files:** **{{menu.file}} → {{menu.file.open}}** or **Ctrl+O**. You can pick several files at once. The limit is 50 MB per file.
- **Open a folder:** **{{menu.file}} → {{menu.file.openFolder}}** or **Ctrl+Shift+K**. The folder appears in the explorer on the sidebar, and a click on a file opens it. Use **{{menu.file.closeFolder}}** to close it.
- **Recent files:** **{{menu.file}} → {{menu.file.recent}}**, right below **{{menu.file.open}}**, lists the last files you used (how many is set in **{{menu.preferences}} → {{menu.prefs.preferences}}**). Click one to open it again; **{{sidebar.clearList}}** empties the list.

![File → Recent files submenu](img/s36-menu-recent.png)

If another program changes a file you have open, the application reloads it by itself. If you have changes of your own in that document that are not yet saved, it asks you first. If the file is deleted or moved, the tab name turns red and struck through.

![File menu](img/s07-menu-file.png)

### Organizing from the sidebar

Right-click a folder or file in the sidebar, on the computer or in the cloud:

- **{{sidebar.rename}}** (folders and files): opens the **{{rename.folderTitle}}** or **{{rename.fileTitle}}** window with the current name. Type the new name and click **{{rename.submit}}**. The name cannot be empty or contain `\ / : * ? " < > |`. Open tabs of that file, or of the files inside the folder, switch to the new name.
- **{{sidebar.folderColor}}** (folders): opens the **{{folderColor.title}}** window with twelve colors, with the current one selected. Pick another and click **{{folderColor.submit}}**. Colors are kept on this computer.
- **{{common.delete}}** (folders): only available when the folder is empty.

The folder open in the explorer cannot be renamed or deleted from here.

Each file has an icon for its type: documents (.md, .txt, .tex), logs, programming, scripts, web, data and configuration (the same sections as the **+** button) and a generic icon for the rest.

The sidebar shows one app area at a time: choose it in the list at the top (**{{sidebar.area.files}}**, **{{sidebar.area.api}}**, **{{sidebar.area.git}}** and, after first use, **{{sidebar.area.transfer}}**). Your choice is saved on this computer, and the **{{menu.tools}}** commands (API client, Git, Transfers) switch the area for you. The sections of each area ({{sidebar.openDocs}}, {{sidebar.explorer}}, the API client sections and the others) have a triangle to the left of the name: click it, or the name, to expand or collapse the section. To change the order, drag the section name up or down (with the keyboard, Alt+↑ and Alt+↓ with the name focused). The order and the collapsed sections are saved on this computer. To remove a section from the sidebar, click the X to the right of its name, or clear it under **{{menu.view}} → {{menu.view.sidebarAreas}}**, in the area's submenu; select it again to bring it back where it was.

![View → Sidebar areas submenu, with the sections of the Files area](img/s35-sidebar-areas.png)

## 4. Saving and temporary documents

- **{{menu.file.save}}** (**Ctrl+S**) writes the document to its file. For a new document, the application asks for a name and a location.
- **{{menu.file.saveAs}}** (**Ctrl+Alt+S**) writes a copy under another name or in another place.
- **{{menu.file.saveAll}}** (**Ctrl+Shift+S**) writes every document that has changes.
- **{{menu.file.reopenClosed}}** (**Ctrl+Shift+T**) opens again the last file you closed with Ctrl+W.

**You do not lose what you typed.** A few seconds after each change, the application automatically keeps all open documents, including those that were never saved. This works whether or not you save.

When you **close the application**, it asks nothing and discards nothing. The next time you open it, your tabs, the folder and the unsaved text come back as they were. Save whenever you want to write to the actual file.

When you **close a tab** that has changes, the application asks whether to save, not save or cancel. Two notes: the undo history (Ctrl+Z) is not kept between sessions, and automatic recovery keeps up to 100 MB of unsaved text.

### Printing

**{{menu.file}} → {{menu.file.print}}** (**Ctrl+P**) opens the system print dialog, where you choose the printer (or a PDF), the pages, the orientation and the margins. A Markdown document in the formatted view prints formatted, as it appears on screen; other documents, and Markdown in text editing mode, print with syntax highlighting and line numbers. Printing always uses the light theme, with the file name at the top of the first page and the page number in the footer (for example, 2 / 5).

### Export

**{{menu.file}} → {{menu.file.export}}** saves the document in another format: **{{menu.export.html}}**, **{{menu.export.rtf}}** (opens in Word and LibreOffice), **{{menu.export.pdf}}** and **{{menu.export.txt}}**. In the window, choose whether you want **{{export.syntax}}** and **{{export.lineNumbers}}**; Markdown in the formatted view is exported formatted. **{{menu.export.copyHtml}}** copies the colored text so you can paste it into an email or a document. Exporting always uses the light theme and does not need the internet.

## 5. Editing text

![Invisible characters: spaces, tabs and line endings](img/s11-invisibles.png)

Editing commands are in **{{menu.edit}}** and display options are in **{{menu.view}}**.

- **Undo and redo:** Ctrl+Z and Ctrl+Y.
- **Find and replace** in the document: Ctrl+F and Ctrl+H. To jump to a line, use Ctrl+G.
- **Multiple cursors:** hold Ctrl and click wherever you want another cursor.
- **{{menu.edit.columnSelection}}:** hold Shift+Ctrl and drag the mouse to edit several lines in the same column.
- **Lines:** Ctrl+D duplicates the line (or the selection); Ctrl+L deletes the line; Ctrl+Shift+↑ and Ctrl+Shift+↓ (or Alt+↑ and Alt+↓) move the line; Ctrl+Q (or Ctrl+/) comments or uncomments the line or block; Tab and Shift+Tab indent and outdent.
- **Upper and lower case:** Ctrl+U converts the selection to lowercase and Ctrl+Shift+U to UPPERCASE.
- **Text size:** Ctrl + mouse wheel (or Ctrl++ and Ctrl+-) zooms the text in or out.
- **{{menu.edit.lines}}:** {{menu.edit.splitLines}} (Ctrl+I, wraps long lines at 80 columns; in Markdown, Ctrl+I is still italic), {{menu.edit.joinLines}} (Ctrl+J), {{menu.edit.moveLineUp}} (Ctrl+Shift+↑), {{menu.edit.moveLineDown}} (Ctrl+Shift+↓), {{menu.edit.insertLineAbove}} (Ctrl+Alt+Enter), {{menu.edit.insertLineBelow}} (Ctrl+Alt+Shift+Enter), {{menu.edit.sortAsc}} (F9), {{menu.edit.sortDesc}} (Shift+F9), {{menu.edit.removeDuplicates}} (Alt+Shift+D), {{menu.edit.removeEmpty}} (Alt+Shift+L), {{menu.edit.removeEmptyBlank}} and {{menu.edit.trimWhitespace}}. With nothing selected, removing empty lines applies to the whole document.
- **{{menu.edit.indentation}}:** {{menu.edit.indentSpaces}} and the tab size (2, 4 or 8 columns).
- **{{menu.view.invisibles}} (Alt+Shift+V):** shows spaces (·), tabs (→) and the end of each line (¶). It is great for finding stray spaces.
- **{{menu.view.wordWrap}}** (Alt+Z) and **{{menu.view.foldAll}} / {{menu.view.unfoldAll}}** help you read long files.
- **{{menu.view.toolbar}}**, **{{menu.view.statusBar}}** and **{{menu.view.minimap}}** show or hide the toolbar, the status bar and the minimap (the scaled-down view of the document to the right of the editor). Your choice is kept.
- **Font size:** Ctrl++ makes it larger, Ctrl+- makes it smaller and Ctrl+0 restores the default.
- **Indentation:** in **{{menu.edit}}**, choose between spaces and tabs and the size (2, 4 or 8 columns).
- **{{menu.view.fullScreen}}** (F11, in **{{menu.view}}**): shows only the document, filling the whole screen. Press F11 again, or click the button in the top right corner, to leave.
- **{{menu.view.toggleTheme}}** (in **{{menu.preferences}}**, right below **{{menu.prefs.styles}}**): switches between light and dark mode. Until you choose, the app follows the operating system theme; your choice is remembered for next time.

Your display preferences are remembered for next time. The editor's own texts, such as the find box (Ctrl+F) and the command palette (F1), appear in English.

![The app in dark mode](img/s22-dark-mode.png)

### Case, whitespace and line endings

![Edit menu with the Convert Case To submenu open](img/s20-menu-edit.png)

At the end of the **{{menu.edit}}** menu there are three submenus:

- **{{menu.edit.eol}}:** converts the document's line endings to Windows (CRLF), Unix (LF) or Mac (CR) format. A conversion marks the document as changed; just save for it to take effect.
- **{{menu.edit.case}}:** with some text selected, choose {{menu.edit.caseUpper}} (Ctrl+Shift+U), {{menu.edit.caseLower}} (Ctrl+U), {{menu.edit.caseTitle}} (Alt+U, a capital at the start of each word), {{menu.edit.caseSentence}} (Ctrl+Alt+U, only the first letter of each sentence is capitalized) or the "blend" versions, {{menu.edit.caseTitleBlend}} (Alt+Shift+U) and {{menu.edit.caseSentenceBlend}} (Ctrl+Alt+Shift+U), which only capitalize the initials and leave the other letters as they are (acronyms such as API stay in capitals).
- **{{menu.edit.spaces}}:** {{menu.edit.trimRight}}, {{menu.edit.trimLeft}} and {{menu.edit.trimBoth}} (Alt+Shift+T) apply to the cursor's line (or to the selected lines). {{menu.edit.collapseSpaces}} (Alt+Shift+W) replaces two or more consecutive spaces with a single one in the whole document, without touching the indentation at the start of lines.

### MD5, SHA-1, SHA-256 and SHA-512

![Window that generates the SHA-256 of a text](img/s21-hash.png)

In **{{menu.tools}} → {{menu.tools.hashSubmenu}}**, each algorithm has two options:

- **{{menu.tools.hashGenerate}}:** opens a window; type or paste the text and the result appears right away, just below. **{{hash.copy}}** puts the result on the clipboard.
- **{{menu.tools.hashSelection}}:** computes the result from the text selected in the document and puts it on the clipboard, ready to paste. A notice appears in the status bar.

### Selection and columns

In **{{menu.edit}} → {{menu.edit.selectionColumns}}**:

- **{{menu.edit.columnEditor}}** (**Ctrl+Alt+K**) works on the selected rectangular block (with **Alt+Shift** and the mouse, or **Alt+Shift+C**): it inserts or replaces text on every line, deletes the block, adds a prefix or suffix, and numbers the lines with a start value, a step and leading zeros.
- **{{menu.edit.splitSelection}}** puts a cursor on each line of the selection; **{{menu.edit.cursorAbove}}** and **{{menu.edit.cursorBelow}}** add cursors.
- **{{menu.edit.selectOccurrences}}** and **{{menu.edit.nextOccurrence}}** select the other occurrences of the word, so you can edit them all at once.

### Alignment and delimiters

**{{menu.edit}} → {{menu.edit.alignment}}** lines up the selected lines: **{{menu.align.equals}}** aligns assignments (`=`, `+=`, `:=`) without mistaking them for comparisons; **{{menu.align.separator}}** uses the first occurrence of a character you choose; **{{menu.align.delimiters}}** builds columns at every occurrence, like a table; **{{menu.align.left}}**, **{{menu.align.right}}** and **{{menu.align.remove}}** complete the menu.

In **{{menu.edit}} → {{menu.edit.brackets}}**, **{{menu.brackets.match}}** jumps between `(` and `)`, `[` and `]`, `{` and `}`; **{{menu.brackets.selectInside}}** (**Ctrl+Alt+B**) selects what is between them; **{{menu.brackets.remove}}** deletes the nearest pair; and items such as **{{menu.brackets.wrapParentheses}}** wrap the selection. Delimiters inside quoted strings and comments are ignored.

### Insert HTML

In HTML, PHP and template documents (Handlebars, Twig, Razor, Liquid), **{{menu.edit}} → {{menu.edit.html}}** builds links, images, tables, lists, headings and other elements in a small window, already indented like the current line. The selected text goes inside the element. `javascript:` and `vbscript:` addresses are refused.

### View HTML

![HTML page with the code on the left and the preview on the right](img/s44-html-preview.png)

With an **.html** or **.htm** document active, **{{menu.view}} → {{menu.view.htmlPreview}}** (**Ctrl+Shift+V**) shows the page next to the code. The preview follows your typing (**{{htmlPreview.auto}}**, with a short delay you can adjust in **{{menu.preferences}} → {{prefs.title}}**); when it is off, the panel says when it is out of date and **{{menu.view.htmlRefresh}}** updates it right away. **{{menu.view.htmlSplit}}** switches between code and page side by side and the page only. The same command closes the preview.

The page runs isolated from the app. CSS, images and fonts with relative paths are loaded from the document's folder (or from the folder open in the Explorer that contains it); nothing outside it is read, and the bar at the bottom of the panel counts resources that were not found or were blocked. Internet resources are blocked: when the page uses any, the panel offers **{{htmlPreview.allowRemote}}** (images, styles, fonts and media only, and only until you close the preview). A document that has not been saved yet shows only its own HTML.

By default, scripts do not run. **{{menu.view.htmlInteractive}}** turns on the page's JavaScript, with a permanent warning strip and the **{{htmlPreview.backToSafe}}** button; even then the page cannot reach the internet, your files or the app. Use this mode only with pages you trust.

### Large files

![1-million-line log opened as a large file, with find in the whole file](img/s43-large-file.png)

Files up to **4 GB** open without freezing the app:

- **10 to 50 MB — {{large.status.light}}:** the whole document stays in the editor and can be edited normally; minimap, folding, spell checker and formatted view are turned off to keep the editor fast.
- **50 MB to 4 GB — {{large.status.large}}:** the text is loaded in parts (a few MB at a time) and edited in the same editor, with syntax highlighting, multiple cursors and column selection. Line numbers are those of the file. Scrolling past the loaded part, using the arrow keys on the first or last line, **Ctrl+Home**/**Ctrl+End** or the position bar on the right loads the neighboring part. While the file is being indexed (the status bar shows the progress), it is read-only.

In a large file, **Ctrl+F** and **Ctrl+H** open the **{{large.find.find}}** bar: next and previous (**Enter**, **Shift+Enter**, **F3**), **{{large.find.all}}** and **{{large.find.replaceAll}}** go through the whole file in a separate task, with progress and **{{large.op.cancel}}**. **Ctrl+G** goes to any line. Converting line endings, changing the encoding, **{{menu.tools.hashSubmenu}} → {{large.hashFile}}** and saving also apply to the whole file; **{{menu.edit}} → {{large.undoAll}}** undoes a replacement or conversion. Saving first writes a temporary file in the same folder and only then replaces the original; if another program changed the file, the app asks first.

Tools that need the whole text in memory (formatted view, JSON tree, compare, print, export, format and send to the cloud) are not available for files over 50 MB. Changes to a large file are not kept in the session: when closing, the app asks whether to save them.

### Hexadecimal view

**{{menu.view}} → {{menu.view.hex}}** (**Ctrl+Alt+H**) shows the bytes of the saved file: offset, hexadecimal values and ASCII characters. Large files are read a piece at a time. Type over the values to change them (**Tab** switches between the hexadecimal and ASCII columns), search for byte sequences or text, and go to an offset. Changes only reach the disk with **{{hex.save}}**; if another program changed the file, the app asks first. **{{hex.backToText}}** returns to the editor.

### Compare files

![Two versions of a configuration file compared side by side](img/s32-compare.png)

In **{{menu.view}} → {{menu.view.compare}} → {{menu.tools.compare}}**, choose what goes on each side: **{{compare.original}}** on the left and **{{compare.modified}}** on the right. Each side can be an open document (with its current text, even if unsaved) or a file from your computer, chosen with **{{compare.openFile}}**; if you choose two files at once, each goes to one side. The chosen file does not open a tab.

Removed lines are shown in red and added lines in green, with the changed parts highlighted within the line. At the top, the app shows how many differences it found (or that the files are identical); the **{{compare.previous}}** and **{{compare.next}}** arrows move from one difference to the next. **{{compare.swap}}** switches the sides, **{{compare.inline}}** shows everything in a single pane and **{{compare.ignoreWhitespace}}** stops counting indentation and spaces at the end of lines. The comparison is read-only: to make changes, edit the document.

**{{menu.view}} → {{menu.view.compare}}** also has **{{menu.compare.withFile}}**, which compares the current document with a file on your computer, and **{{menu.compare.withSaved}}**, which shows what changed since the last save. **{{compare.onlyChanges}}** hides the identical parts. While the window is open, **Alt+F5** and **Alt+Shift+F5** go to the next and previous difference.

### Terminal

In **{{menu.tools}} → {{menu.tools.openTerminal}}** (Ctrl+Shift+Y), a terminal opens right below the document, in your home folder: PowerShell on Windows and your shell (usually bash) on Linux. Type commands and see the results right there; the document stays open above, and you can drag the divider between them.

- Each click opens another terminal in its own tab (Terminal 1, Terminal 2…). The tab's **×** closes the terminal; so does the `exit` command.
- With text selected in the terminal, Ctrl+C copies it; with no selection, Ctrl+C interrupts the running command. Ctrl+V pastes.
- While the cursor is in the terminal, keys go to it (Ctrl+W, Ctrl+R…) instead of the app's shortcuts.
- Terminals do not come back the next time you open the app.

### SSH/Telnet console

In **{{menu.tools}} → {{menu.tools.sshConsole}}** (Ctrl+Shift+J), a console opens below the document for working on remote servers over SSH. Click **{{remote.newConnection}}**, enter a name, server, port and user and choose the authentication: password, private key (picked on the computer, with or without a passphrase) or SSH agent. You can also go through an HTTP, SOCKS4 or SOCKS5 proxy.

![SSH console with a session open below the document](img/s45-ssh-console.png)

- On the first connection to a server, the app shows its key fingerprint and asks whether you trust it; if the key changes later, the connection is blocked (it may be an attack). To accept a new key on purpose, forget the old identity in **{{menu.remote.settings}}**.
- Without a saved password, it is asked for when connecting. Tick the remember option to keep it in the system's protected vault; otherwise it stays in memory only until the app closes.
- **{{remote.newSession}}** opens another session in its own tab; **{{menu.remote.reconnect}}** reopens a dropped session. Pasting several lines asks for confirmation before sending.
- **{{menu.remote.toggleLog}}** writes what appears on screen to a local file (it may contain sensitive data, so there is a warning the first time). The folder and retention are in the console settings.
- **{{menu.remote.sftp}}** creates (or reuses) an SFTP connection in Transfers with the same details and opens the server's file manager. Files opened through it are sent to the server on save (Ctrl+S), after checking whether they changed there.
- Telnet, which is unencrypted, is off by default. For old equipment, turn it on in **{{menu.remote.settings}}** (there is a confirmation); a Telnet connection's password is never stored.

### Spell checker

![Underlined word and the suggested corrections](img/s11a-spelling.png)

In Markdown, text (.txt) and LaTeX documents, words that are not in the dictionary are underlined in red. Code, links, addresses, acronyms and text between backticks are not checked, and log and CSV files are left out.

- Place the cursor on the word and press **Ctrl+.** (or right-click and choose **{{spell.suggestions}}**) to see the suggestions. Pick one to replace the word.
- **{{spell.addToDictionary}}** makes the word accepted from then on, in every language.
- **{{menu.tools}} → {{menu.tools.spellCheck}}** (or **F7**) turns checking on and off.
- The checker uses the interface language. To check in another language, choose one of the **{{spell.source}}: Deutsch**, **{{spell.source}}: English**… options in **{{menu.tools}} → {{menu.tools.spellSubmenu}}** — there are German, Spanish, French, English, Brazilian Portuguese and European Portuguese dictionaries. **{{menu.tools.spellAuto}}** goes back to following the interface.

The dictionaries ship with the application, so the checker works offline.

### AI assistant (Ollama)

The **{{ai.title}}** uses an AI model that runs on your own computer through Ollama (ollama.com): nothing goes out to the internet. Open the panel with **{{menu.tools}} → {{menu.tools.ai}}** or **Ctrl+Shift+I**. If Ollama is not on the computer yet, the panel guides the installation: on Windows, **{{ai.install.button}}** downloads the official installer, checks its digital signature and opens its window for you to finish; on Linux, **{{ai.install.openTerminal}}** types the official command in the app's terminal for you to review and confirm (it needs sudo). If Ollama is stopped, use **{{ai.install.start}}**. Then pick a model in **{{ai.install.pullTitle}}** and follow the download; **{{ai.install.delete}}** frees up space.

- Pick the model, type your question and watch the answer as it is generated; **{{ai.stop}}** interrupts it and **{{ai.newChat}}** starts over.
- The **{{ai.quick.label}}** work on the selection (or the whole document): **{{ai.quick.explain}}**, **{{ai.quick.improve}}**, **{{ai.quick.fix}}**, **{{ai.quick.summarize}}**, **{{ai.quick.translate}}**, **{{ai.quick.document}}** and **{{ai.quick.tests}}**.
- In the answer's code blocks, use **{{ai.code.copy}}**, **{{ai.code.insert}}** or **{{ai.code.replace}}**.
- The conversation stays in memory only and is gone when you close the app. By default, the assistant only talks to an Ollama on this computer.

## 6. Markdown

![Markdown document in editing mode, with the formatting toolbar](img/s03-markdown-edit.png)

Markdown files (.md) open **formatted**, and you can keep writing directly in the formatted text. The toolbar applies formatting at the cursor or to the selection: headings, bulleted list, numbered list, indent, **bold** (Ctrl+B), *italic* (Ctrl+I), ~~strikethrough~~ (Ctrl+Shift+X), link, table and clear formatting. Ctrl+Z and Ctrl+Y undo and redo.

To see and edit the Markdown source, click **{{toolbar.editText}}** (or press **Ctrl+Shift+E**); to go back to the formatted text, click **{{toolbar.preview}}**. The formatting toolbar works in both modes.

When you edit the formatted text, the Markdown is rewritten in a standard style (for example, lists with `-`). Documents that contain HTML are read-only in this mode so the HTML is not lost: edit them with **{{toolbar.editText}}**. To open a link in the browser, use Ctrl+click. Images appear as a label with their name, and their address is kept in the file.

## 7. JSON files

![A JSON file as a tree, with one item selected](img/s04-json-tree.png)

.json files open as a **tree**. Click an item's arrow to open or close that part. Use **{{menu.view.unfoldAll}}** and **{{menu.view.foldAll}}** to open or close everything. When you click an item, the bar shows its path, and you can copy the **{{json.path}}** or the **{{json.value}}**. Very large lists are shown a little at a time, with a button to show more.

To edit, click **{{toolbar.editText}}**. In editing mode, the **{{toolbar.formatJson}}** button (Shift+Alt+F) tidies up the file.

![Error message for invalid JSON, with line and column](img/s05-json-error.png)

If the file has an error, the application explains the problem and gives the line and column. The **{{json.editGoToError}}** button opens the editor right at the error.

### JSON and XML tools

In **{{menu.tools}} → {{menu.tools.structured}}**, the **JSON** submenu formats (**Ctrl+Alt+J**), minifies, sorts keys, validates (including repeated keys) and validates against a **JSON Schema** picked from the open documents or from disk, without downloading anything. It also escapes and unescapes text for use inside a JSON string. The **XML** submenu formats (**Ctrl+Alt+X**), minifies, validates and checks the structure (root element, counts, depth and namespaces). External entities and DTDs are never resolved. Errors appear in the **{{bottom.problems}}** panel and are underlined in the editor.

### Tabular data (CSV)

![SQL query on a CSV file, with the grouped result](img/s37-csv-query.png)

In **{{menu.tools}} → {{menu.tools.tabular}}**, **{{menu.csv.validate}}** (**Ctrl+Alt+V**) detects the delimiter, checks that every line has the same number of fields, points out unclosed quotes and empty or repeated headers, and suggests the type of each column. **{{menu.csv.query}}** queries the data with SQL (the table is called `data`) or by building the query on the **{{csvQuery.tab.visual}}** tab: columns, filters, grouping, sorting and limit. **Ctrl+Enter** runs it and **{{csvQuery.toDocument}}** opens the result in a new tab.

## 8. API Client

![API Client with a request sent and the response as a tree](img/s23-api-request.png)

The API Client lets you test web services (APIs): you build a request, send it and check the response without leaving the editor. Each request is a **.apireq** file that you can save, copy and version like any other file.

### Opening it

- Press **Ctrl+Shift+A**, or use **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiClient}}**.
- Or use **{{menu.file}} → New - {{newGroup.api}} → .apireq ({{newType.apireq}})**.

The document opens in the **{{apiClient.builder}}**. To see and edit the file as text (JSON), click **{{toolbar.editText}}**.

### Building the request

Choose the **{{apiClient.method}}** (GET, POST…) and type the address in **{{apiClient.url}}**. The details are in tabs:

- **{{apiClient.tab.params}}**: the query parameters. What you type in the URL appears here, and the other way round.
- **{{apiClient.tab.auth}}**: how to identify yourself to the service (see below).
- **{{apiClient.tab.headers}}**: the request headers.
- **{{apiClient.tab.body}}**: the content you send. In **{{apiClient.body.type}}** you choose JSON, XML, text, HTML, a form, a form with files, a binary file, GraphQL, SOAP or no body.
- **{{apiClient.tab.settings}}**: timeout, redirects, proxy, certificates and **{{apiClient.settings.verifyTls}}**. Turn the check off only in test environments.

In any field, use <code>&#123;&#123;name&#125;&#125;</code> to insert a variable from the active environment.

### Sending and reading the response

Click **{{apiClient.send}}** or press **Ctrl+Enter**. While the request is running, **Esc** cancels it. The arrow button next to it offers **{{apiClient.sendDownload}}**, which writes the body straight to a file (useful for large or binary responses).

The response shows the status, time and size, with the tabs **{{apiClient.response.tab.body}}**, **{{apiClient.response.tab.headers}}**, **{{apiClient.response.tab.cookies}}**, **{{apiClient.response.tab.tests}}** and **{{apiClient.response.tab.timings}}**. The body can be shown as **{{apiClient.response.view.tree}}** (to open and close parts of the JSON), **{{apiClient.response.view.pretty}}** or **{{apiClient.response.view.raw}}**. Use **{{apiClient.response.saveResponse}}** to keep the response in an .apiresp file, and **{{apiClient.response.openBody}}** to edit it as a regular document.

### Authorization

In the **{{apiClient.tab.auth}}** tab, pick the **{{apiClient.auth.type}}**: API Key, Basic Auth, Bearer Token, OAuth 1.0 or OAuth 2.0. OAuth 2.0 offers the **{{apiClient.oauth.flow.authorizationCode}}**, **{{apiClient.oauth.flow.clientCredentials}}**, **{{apiClient.oauth.flow.deviceCode}}** and **{{apiClient.oauth.flow.password}}** flows; click **{{apiClient.oauth.getToken}}** and, when needed, the system browser opens so you can authorize access. With **{{apiClient.auth.inherit}}**, the request uses the authorization set on the collection.

For passwords and tokens, use a secret variable (see "Environments and secrets"): that way the value is never written to the request file.

### Tests and extractions

In the **{{apiClient.tab.tests}}** tab:

- **{{apiClient.tests.assertions}}**: rules checked on every send, such as "status equals 200", "the body contains a text" or "the JSONPath exists". The result appears in the response's **{{apiClient.response.tab.tests}}** tab.
- **{{apiClient.tests.extractions}}**: store a value from the response (a token, for example) in an environment variable, to use in the next requests.

### Environments and secrets

![API environment with a regular and a secret variable](img/s24-api-environment.png)

An environment groups variables, such as the address of the test server and of production. Use **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiEnvironments}}** to create one (an **.apienv** file) and pick the active one in the **{{apiClient.env.select}}** selector.

- Tick **{{apiClient.env.secret}}** on sensitive variables. The value is encrypted on this computer and **does not go into the .apienv file**.
- Tick **{{apiClient.env.production}}** on a production environment: the app asks for confirmation before sending POST, PUT, PATCH and DELETE.
- Received cookies are kept separately per environment; view or delete them in **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiCookies}}**.

### Collections and history

A collection is a folder with the requests and the **.apicol** file, which holds the shared authorization and variables. In the sidebar, the **{{apiClient.col.section}}** section lists the collections in your open folders; right-click to create requests and folders, **{{apiClient.col.run}}**, **{{apiClient.col.export}}**, **{{apiClient.col.document}}** (generates the collection's documentation) and **{{apiClient.col.settings}}**.

The **{{apiClient.history.section}}** (also under **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiHistory}}**) lists the latest requests you sent, and you can clear it whenever you like.

### Importing, exporting and generating code

- **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiImport}}** brings in requests from curl, Postman, OpenAPI/Swagger, Insomnia, HAR and .http files. Click **{{apiClient.import.analyze}}** to see what will be imported and choose **{{apiClient.import.asCollection}}** or **{{apiClient.import.openInTabs}}**. Pasting a curl command into the URL also offers to import it.
- **{{apiClient.col.export}}** saves the collection as Postman, OpenAPI, HAR, .http or curl. Values of secret variables are never exported.
- The **{{apiClient.code}}** button opens **{{apiClient.codegen.title}}** and shows the request in several languages, ready to copy.

### Running a collection

In **{{apiClient.col.run}}**, choose the requests, the environment, the number of iterations and the delay between them. A data file (CSV or JSON) repeats the run with the values of each row, and **{{apiClient.runner.stopOnFailure}}** stops at the first failure. Click **{{apiClient.runner.start}}**: the result opens as a report (**.apirun**) with totals, times and each request's tests. With **{{apiClient.report.export}}** the report can be saved as JUnit XML, HTML or Markdown.

### GraphQL

In **{{apiClient.body.type}}**, choose GraphQL to write the **{{apiClient.graphql.query}}** and the **{{apiClient.graphql.variables}}**. With **{{apiClient.graphql.loadSchema}}**, the app reads the server's schema, shows the documentation for the types and offers autocomplete.

When the selected operation is a **subscription**, the **{{apiClient.graphql.subscribe}}** button appears: the app opens a WebSocket (graphql-transport-ws protocol) to the request address and lists the events it receives below the editor. Click **{{apiClient.mock.stop}}** to end it.

### SOAP and WSDL

In **{{apiClient.body.type}}**, choose SOAP, the **{{apiClient.soap.version}}** (1.1 or 1.2) and the SOAPAction; **{{apiClient.soap.template}}** fills in an empty envelope. To create requests from a service, use **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiImport}}** with the WSDL file: each operation becomes a request with a sample envelope. In tests and extractions, the XPath target reads XML responses (for example, <code>//*[local-name()='Result']</code>).

### WebSocket

Use **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiWebSocket}}** to create a connection (a **.apiws** file). Type the **{{apiClient.ws.url}}** (ws:// or wss://), the headers and the subprotocols, then click **{{apiClient.ws.connect}}**. Write the message (text, JSON or base64 binary) and send it with **Ctrl+Enter**. The **{{apiClient.ws.log}}** shows sent and received messages with time and size; you can filter, pause and clear it. Use **{{apiClient.ws.saveMessage}}** to keep messages you send often.

### Mock server

A mock server answers in place of the real API, with responses you already know. In the response of a saved request, click **{{apiClient.response.saveExample}}**: the app stores the example next to the request. Then right-click the collection and choose **{{apiClient.col.mock}}** (or **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiMock}}**). Routes come from the saved examples or from an OpenAPI file; adjust each one's status and delay and click **{{apiClient.mock.start}}**. The server only answers on this computer unless you tick **{{apiClient.mock.lan}}**, and it stops by itself after 8 hours without calls.

### gRPC

Use **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiGrpc}}** to create a call (a **.apigrpc** file). Enter the **{{apiClient.grpc.address}}**, tick **{{apiClient.grpc.tls}}** if the server requires it, and choose the **{{apiClient.grpc.source}}**: **{{apiClient.grpc.source.reflection}}** or **{{apiClient.grpc.source.proto}}**. Click **{{apiClient.grpc.load}}**, pick the service and method, and use **{{apiClient.grpc.useTemplate}}** to start the JSON message. Unary and server-streaming calls use **{{apiClient.grpc.invoke}}**; for client or bidirectional streaming, use **{{apiClient.grpc.start}}**, **{{apiClient.grpc.send}}** and **{{apiClient.grpc.end}}**. Messages, metadata and the status appear in the event list.

### Monitors

A monitor repeats a collection run every few minutes and sends a system notification when something fails (and again when it passes). Right-click the collection and choose **{{apiClient.col.monitor}}** (or **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiMonitor}}**), set the interval, environment and requests, and save. The chart shows each run's time, with failures in red; **{{apiClient.monitor.runNow}}** runs it right away. Monitors only run while the app is open and resume by themselves when you open it again.

### Scripts

In the **{{apiClient.tab.tests}}** tab, below the assertions, there are two optional JavaScript scripts: **{{apiClient.scripts.pre}}** (can change the URL, headers and body) and **{{apiClient.scripts.post}}** (can check the response with <code>test</code> and <code>expect</code> and keep values with <code>env.set</code>). The <code>pm</code> alias accepts the basics of Postman scripts. Scripts run isolated, with no network, files or access to the computer, and with time and memory limits; what they write with <code>console.log</code> appears in the response's **{{apiClient.scripts.console}}** block.

Scripts you did not write (imported or received from someone else) don't run by themselves: the request shows a notice with **{{apiClient.scripts.trustCollection}}**. Trust applies only on this computer and is dropped if the scripts change.

### AI in the API Client

In the response panel, **{{ai.api.explain}}** asks the assistant to explain the response and **{{ai.api.suggestTests}}** suggests assertions for the **{{apiClient.tab.tests}}** tab. Right-click a collection and choose **{{ai.api.document}}** to write its documentation. Authentication headers and secret values are not sent to the model.

In scripts, <code>pm.sendRequest</code> makes helper requests (for example, to fetch a token), with the same secret rules as normal requests and at most 10 per script.

### Security

- Every request leaves from your own computer, through the app; nothing goes through our servers.
- Passwords, tokens and secret values are kept in the operating system's vault (encrypted). If the system has no vault, they stay in memory only and are lost when you close the app.
- These values **never** go into files (.apireq, .apienv, .apicol), exports, generated code, logs or the cloud. History and cookies also stay on this computer only.
- Only the saved responses and reports of a collection can be synced to the cloud, and only if you turn on **{{apiClient.col.syncResponses}}**.

## 9. Searching in files

![Search panel with results grouped by file](img/s06-search.png)

Open a folder and choose **{{menu.search}} → {{menu.search.findInFiles}}** (**Ctrl+Shift+F**). The bottom panel opens.

1. Type the text and click **{{search.run}}** (or press Enter).
2. Fine-tune the search with the three buttons beside it: **{{search.caseSensitive}}**, **{{search.wholeWord}}** and **{{search.regex}}**.
3. To limit the files, write a filter such as `*.md, docs/**`.
4. Results appear grouped by file, with line and column. Click a result to open the file and select the match.

To replace the text, type the new text in the replacement field and click **{{search.replaceAll}}**. Untick the files that must not change. The application asks for confirmation, because **the replacement is written straight to the files and cannot be undone from the editor**. Open files with unsaved changes are skipped, so you do not lose work.

The search does not enter folders such as `node_modules` and `.git`, nor binary files or files larger than 5 MB. It shows at most 5,000 matches at a time.

### Multiple replace, Go to and symbols

- **{{menu.search.multiReplace}}** (**Ctrl+Shift+H**) applies a list of rules in order to the document (or only to the selection), each with plain text or a regular expression, case matching and whole word. **{{multiReplace.count}}** shows how many replacements each rule will make before you use **{{multiReplace.replaceAll}}**, and one Ctrl+Z undoes everything.
- **{{menu.search.findNext}}** (**F3**) and **{{menu.search.findPrevious}}** (**Shift+F3**) repeat the last search.
- **{{menu.search.goTo}}** (**Ctrl+Alt+G**) goes to a line and column (`120:5`) or to a character position.
- In **{{menu.search.symbols}}**, **{{menu.symbols.find}}** (**Ctrl+T**) lists functions, classes and headings; **{{menu.symbols.definition}}** (**F12**) and **{{menu.symbols.references}}** (**Shift+F12**) use the editor itself for TypeScript and JavaScript and, for other languages, the open documents and the index built by **{{menu.symbols.index}}**.

### Code analysis and the Problems panel

![Problems panel with the warnings from analyzing a CSV](img/s38-problems.png)

**{{menu.tools}} → {{menu.tools.codeAnalysis}} → {{menu.lint.document}}** (**Ctrl+Alt+L**) checks JSON, XML and CSV syntax, the editor's diagnostics (TypeScript, JavaScript, CSS and HTML), trailing spaces, mixed indentation and TODO comments. **{{menu.lint.project}}** analyzes every file in the open folder. The results go to the **{{bottom.problems}}** panel, next to the search, with filters by severity and by text; click an item to go to it, or use **Alt+F8** and **Alt+Shift+F8**. **{{menu.lint.config}}** turns each rule on or off.

## 10. Language, encoding and line endings

![Encoding menu](img/s09-menu-encoding.png)

- **{{menu.language}}:** the application picks the language from the file extension and uses colors to make reading easier. To change a document's language, open the menu and choose another one.

![Language menu](img/s10-menu-language.png)

- **{{menu.encoding}}:** the first five options (**UTF-8**, **{{menu.encoding.utf8bom}}**, **ANSI**, **{{menu.encoding.ucs2be}}** and **{{menu.encoding.ucs2le}}**) re-read the file in that encoding, to fix accents in a file opened with the wrong encoding; the checked one is the current encoding. Files without a BOM that are not valid UTF-8 open as **ANSI** (Windows-1252). The **Convert to** options keep the text and change the encoding used on the next save; characters that do not exist in ANSI become "?" (the app warns first). Also choose **Windows (CRLF)**, **Unix (LF)** or **Mac (CR)** line endings. A conversion marks the document as changed; just save for it to take effect.
  - **{{menu.encoding.autoFormat}}** (Alt+Shift+F) removes double spaces from the document (line indentation is kept) and formats it in the language's standard style: Python as Python (PEP 8), C and C++ in LLVM style, Java in Google style, C# in Microsoft style, Go with gofmt, and JavaScript, TypeScript, JSON, CSS, HTML, Markdown, YAML, PHP and XML with Prettier; Lua, Shell and SQL too. It works offline. For languages without a formatter (Rust, PowerShell, Batch, LaTeX, INI, TOML and text), only the double spaces are removed, and the status bar says so. If the code has a syntax error, a window shows the line of the error.
  - In Python, if the indentation is missing, it is guessed: after a line ending in `:` the block opens one level; `if`, `for`, `while`, `try` and `with` blocks take the next line; a `def` body runs until a blank line or a `return`. Check the result, because in Python indentation changes what the program does. Quotes stay as you wrote them. Note: double spaces inside quoted strings are removed too. Ctrl+Z undoes it all at once.
  - **{{menu.encoding.url}}** (Alt+Shift+E) encodes the selected text in web address (URL) format (`my page` becomes `my%20page`); if the text is already encoded, it decodes it. In a full address (`https://…`), the `: / ? & = #` separators are kept.

The current encoding and line ending appear in the status bar.

## 11. Snippets and macros

![Snippets window](img/s12-snippets.png)

**Snippets** are ready-made pieces of text. Open **{{menu.tools}} → {{menu.tools.snippets}}**. The application already includes a few: `data`, `hora`, `codigo`, `tarefa`, `tabela`, `link` and `cabecalho`. To use one, type its shortcut in the editor and pick the suggestion (or press Ctrl+Space), or click **{{snippets.insert}}** in the window. To create your own, click **{{snippets.new}}** and give it a name, a shortcut and the text. In the text, `$1` and `${2:default}` mark the places where the cursor stops, and `$0` is the final position. The application's own snippets cannot be edited, but you can duplicate them.

![Macros window](img/s13-macros.png)

**Macros** repeat a sequence you performed. Press **Ctrl+Shift+R** to start recording, type or edit whatever you like, and press **Ctrl+Shift+R** again to stop. After that, **Ctrl+Shift+M** runs the last recording. In **{{menu.tools}} → {{menu.tools.macroSubmenu}} → {{menu.tools.macros}}** you choose how many times to repeat it and can save the macro with a name. What gets recorded: typed text, pasted text, the arrow keys, Home, End, Backspace, Delete, Tab, Enter and menu commands. Mouse clicks and Ctrl+Z are not recorded.

## 12. Source control (Git, GitHub and GitLab)

![Source control area with a changed file and the commit message](img/s28-git-panel.png)

The app works with the Git installed on your computer. Open the project folder (**{{menu.file}} → {{menu.file.openFolder}}**): if it is a Git repository, the **{{sidebar.git}}** area of the sidebar shows the current branch, the changed files and the commit message field, and the footer shows the branch and the number of changes (a click on it shows the area). Everything local works without internet, and the app does not keep polling the repository: the area refreshes after each operation, when you save a file of the repository, or with the **{{sidebar.refresh}}** button.

![Tools → Use Git submenu](img/s29-git-menu.png)

### Git

The commands are under **{{menu.tools}} → {{menu.tools.git}}**:

- **{{menu.git.init}}**, **{{menu.git.clone}}** and **{{menu.git.open}}** start a repository: in the open folder (or one you choose), from an HTTPS or SSH address, or in a folder that is already a repository.
- In the **{{sidebar.git}}** area, files appear under **{{git.group.staged}}**, **{{git.group.changes}}** and **{{git.group.untracked}}**. The buttons on each row stage (+), unstage (−) or discard the changes; a click on the name shows the differences. Discarding always asks for confirmation, because it cannot be undone.
- Write the message and click **{{git.action.commit}}** (or **Ctrl+Enter** in the field). **{{git.amend}}** replaces the last commit.
- **{{menu.git.branches}}** creates, switches and deletes branches; **{{menu.git.history}}** shows the commits and the differences of each one; **{{menu.git.compare}}** compares two commits, branches or tags.
- **{{menu.git.fetch}}**, **{{menu.git.pull}}** and **{{menu.git.push}}** synchronize with the remote (also through the buttons in the area title). Long operations can be canceled.
- **{{menu.git.stash}}** sets changes aside for later and **{{menu.git.tags}}** creates tags (with optional push to the remote).
- In a merge conflict, the area lists the files: open them and resolve the marked sections, or keep **{{git.conflicts.ours}}** or **{{git.conflicts.theirs}}**, mark as resolved and commit; **{{git.conflicts.abort}}** undoes the merge.
- **{{menu.git.settings}}** sets name, e-mail and other options for the repository or globally (the global configuration asks for confirmation), and lets you pick another Git executable.

If Git is not installed, the area shows **{{git.install.title}}**: on Windows, the winget command is typed into the app's terminal (or the official download page opens); on Linux, the command of the distribution's package manager (apt, dnf, pacman or zypper). The command is not run on its own: check it, press Enter and then **{{git.install.recheck}}**.

### GitHub

Under **{{menu.tools}} → {{menu.tools.github}}**, **{{menu.github.connect}}** links the app to your account through the GitHub App: the app shows a code, you open github.com/login/device, sign in and type the code. Your password never goes through the app, and the access is kept in the system's password vault (without a vault, only until you close the app). **{{menu.github.disconnect}}** ends the connection. The GitHub App's Client ID is under **{{menu.github.settings}}**.

Once connected, the same menu offers:

- **{{menu.github.repositories}}**: your repositories, to clone or open in the browser. **{{menu.github.createRepository}}** creates a repository and, if the open folder is a repository without a remote, publishes the current branch to it.
- **{{menu.github.pullRequests}}** and **{{menu.github.issues}}** of the open repository: list, create, comment, close and reopen.
- **{{menu.github.releases}}**: the releases and the files of each one. Creating and deleting releases requires write permission on the repository.
- **{{menu.github.actions}}**: the workflows and their runs; a manual workflow can be run (with confirmation).

Repository maintainers and administrators can also, in the releases, use **{{github.installers.title}}**: the app triggers the Windows and Linux installer workflows for the chosen tag, follows the runs and checks the checksum files. The release files are only replaced if everything succeeds; on failure, the current ones stay in place.

### GitLab

![GitLab window with a project's pipeline, its jobs and the log of a job](img/s46-gitlab.png)

In **{{menu.tools}} → {{menu.tools.gitlab}}**, **{{menu.gitlab.connect}}** lists the instances: GitLab.com comes preconfigured and **{{gitlab.instance.add}}** adds a GitLab Self-Managed instance (name, https address and the Application ID of an OAuth application created on the instance). Connecting uses the device code when the instance offers it, or the authorization page in the browser; the token is kept in the system password vault and is used only by the main process (when cloning, it goes only in the Git request header, never in `.git/config`). http addresses are only accepted with **{{gitlab.instance.allowHttp}}**, on test networks.

Once connected, the window tabs offer:

- **{{menu.gitlab.projects}}**: search the projects you can access, to clone them or pick the project for the other tabs (with an open folder whose remote is on GitLab, it is picked automatically).
- **{{menu.gitlab.mergeRequests}}** and **{{menu.gitlab.issues}}**: list, create, comment, approve, merge (with confirmation), close and reopen.
- **{{menu.gitlab.releases}}**: the project releases; creating and deleting (with confirmation) requires developer permission.
- **{{menu.gitlab.pipelines}}**: the pipelines, their jobs and the log of a job; retry, cancel or start manual jobs and run a pipeline (with confirmation).

## 13. File Transfer (FTP, FTPS and SFTP)

![File Transfer area connected to an SFTP server, with a remote file open for editing](img/s33-transfer-panel.png)

The app uploads and downloads files on **SFTP** (SSH), **FTPS** (FTP over TLS, explicit or implicit) and **FTP** servers. The commands are in **{{menu.tools}} → {{menu.tools.transfer}}**; on first use, the **{{sidebar.transfer}}** area appears in the list at the top of the sidebar (remove the section with the X and bring it back from **{{menu.view}} → {{menu.view.sidebarAreas}}**). The app only connects when you ask and never polls the server.

### Connections

**{{menu.transfer.connections}}** lists the saved connections; **{{transfer.connections.new}}** opens the form: name, protocol, host, port, user name, authentication (password or, for SFTP, a private key with an optional passphrase), initial remote folder, default local folder, timeout and simultaneous transfers. **{{transfer.form.test}}** checks the details without closing the window.

- The password and private key are kept in the system's password store (with **{{transfer.form.remember}}**) or only until the app closes; they never go to the connections file, the cloud or the logs. Without a stored password, the app asks when connecting.
- **SFTP**: on the first connection, the app shows the server key fingerprint and asks whether you trust it. If the key changes later, the connection is blocked; if the change is legitimate, use **{{transfer.form.forgetIdentity}}** in the form.
- **FTPS**: the certificate is validated normally. If it is not trusted (for example, self-signed), the app shows the certificate details and you can accept that specific certificate; if it changes, the connection is blocked.
- **FTP** has no encryption: the user name, password and files travel in the clear. The form warns you and, on the first connection of each session, the app asks for confirmation. Prefer SFTP or FTPS.

**{{menu.transfer.connect}}** connects to the current connection (or shows the list) and **{{menu.transfer.disconnect}}** ends it. An idle connection closes by itself after a few minutes and reopens on the next operation.

### Browse, upload and download

Once connected, the sidebar area shows the remote folder: double-click opens a folder; the right-click menu has open for editing, download, rename and delete (delete asks for confirmation). The buttons in the title create folders and upload files to the folder shown.

![Transfer manager with the computer on the left, the server on the right and the queue below](img/s34-transfer-manager.png)

**{{menu.transfer.manager}}** shows **{{transfer.manager.local}}** and **{{transfer.manager.remote}}** side by side: select files or folders (Ctrl+click for several) and use **{{transfer.manager.send}}** or **{{transfer.manager.receive}}**. The menu also has **{{menu.transfer.uploadCurrent}}**, **{{menu.transfer.uploadFiles}}** and **{{menu.transfer.downloadFiles}}**, and the tab's right-click menu has **{{transfer.doc.uploadTo}}** / **{{transfer.doc.uploadToLast}}**.

Transfers go to a queue with progress, speed and a button to cancel each one; cancelling one does not stop the others or browsing. If the destination already exists, the app asks before replacing it. Downloads are written to a temporary file and only get their final name when they finish. **{{menu.transfer.settings}}** sets how many transfers run at once, how many finished ones stay in the list and after how many minutes an idle connection closes.

### Edit files on the server

**{{transfer.remote.openEdit}}** (or double-clicking a file) downloads a working copy and opens it in the editor; the status bar shows the server and the remote path. **Saving writes only to your computer**: the status bar shows **{{transfer.remoteEdit.unpublished}}** until you use **{{transfer.doc.publish}}** (in the status bar, the tab or editor right-click menu, or **{{menu.transfer.uploadCurrent}}**). Before publishing, the app checks whether the file changed on the server since it was opened; if it did, you choose between **{{transfer.conflict.compare}}**, **{{transfer.conflict.download}}** or **{{transfer.conflict.overwrite}}**. **{{transfer.doc.refresh}}** and **{{transfer.doc.compare}}** are also in the tab's right-click menu.

## 14. Account and cloud files

![First access: server address](img/s16a-account-server.png)

With an account you can keep files in the cloud and open them on other computers. Open the **{{menu.preferences}}** menu.

1. **Server address:** the first time, enter the address given to you by your company or administrator. It starts with `https://`.
2. **Create an account:** click **{{account.link.register}}**. The app opens the cloud plans page on the website, in the same language; choose a plan (Gratuito or paid) and enter your email, name and a password of at least 10 characters. Accounts are not created inside the app.

![Sign-in screen](img/s16-account-login.png)

3. **Sign in:** use your email and password. If you forget the password, click **{{account.link.forgot}}**: you will receive a code by email and can choose a new password.

![User profile](img/s18-account-profile.png)

4. **Profile:** in **{{menu.preferences}}**, open your profile to change your name, change your password or sign out. When you change your password, your other computers have to sign in again.

![List of files in the cloud](img/s17-cloud-open.png)

5. **Save to the cloud:** **{{menu.file}} → {{menu.file.saveCloud}}**. Pick the path, for example `work/minutes.md`.
6. **Open from the cloud:** **{{menu.file}} → {{menu.file.openCloud}}** (Ctrl+Shift+O). The top shows how many files you store, their total size and your plan's limits. Files are organized by folder, as in the sidebar, with the version, size and last-modified date in grey. Double-click a file to open it; drag files and folders to another folder (or to **{{cloud.root}}**), as in the sidebar, and right-click to **{{sidebar.rename}}**, **{{sidebar.folderColor}}** or **{{common.delete}}**. In a document opened from the cloud, **Ctrl+S** saves back to the cloud.

If the file has changed in the cloud since you last synced, the application warns you and asks whether to overwrite it. Each file can be up to 10 MB. If your system has no credential vault, the application warns you that you will need to sign in every time you open it.

While you are signed in, the status bar shows, to the left of the cloud icon, how many files you store and how much cloud space you use, in MB with two decimal places (for example, `Files: 3   Storage: 1.25 MB`). Each value turns orange at 90% of your plan's limit and red at 100%. At the file limit, the cloud accepts no new files; at the storage limit, it accepts no new files and no changes that increase the space used. In those cases the **{{cloud.limit.title}}** message appears and nothing is saved; updating a file without making it bigger is still allowed, and deleting files frees up the plan. It adds up all your files in the cloud and the text of documents not yet saved, which is kept so you can continue on another computer. The value changes with each save or deletion. A cloud file open without changes takes no extra space; only unsaved text is kept.

If the same document is changed on two computers before they sync, each computer keeps its own text, and the other version opens in a new tab with "(conflict – other computer)" in its name, so nothing is lost.

## 15. Languages

![Preferences → Meu Editor de Arquivos language submenu](img/s08-language-menu.png)

The application is available in **German, Spanish, French, English, Portuguese (Brazil) and Portuguese (Portugal)**. It opens in your system's language; if there is no translation, it opens in English. To switch, use **{{menu.preferences}} → {{menu.prefs.language}}**: the languages are listed in alphabetical order and the current one is checked. The change is immediate and remembered for next time. This manual opens in the language currently in use.

### Installing a new language

![Languages window](img/s70-languages.png)

Other languages can be downloaded from the app's website. In **{{menu.preferences}} → {{menu.prefs.language}} → {{menu.prefs.installLanguage}}**, the **{{languages.title}}** window lists the installed languages and the ones available on the website. **{{languages.install}}** downloads the pack, checks its integrity and switches the interface to the new language; **{{languages.update}}** appears when the website has a newer version. Each pack contains the interface texts and the translated manual. **{{languages.uninstall}}** removes the pack; if it was in use, the app goes back to the system language or, if there is no translation for it, to English. Texts missing from a pack appear in its base language (usually English).

## 16. Preferences

![Preferences menu](img/s28-menu-preferences.png)

The **{{menu.preferences}}** menu gathers the app settings and the cloud account. Every change takes effect at once and is kept for next time.

### Preferences

![Preferences window](img/s29-preferences.png)

In **{{menu.preferences}} → {{menu.prefs.preferences}}**:

- **{{prefs.language}}:** the app language (the same as **{{menu.preferences}} → {{menu.prefs.language}}**).
- **{{prefs.statusBar}}:** check **{{prefs.statusBar.hide}}** to hide the status bar (the same as **{{menu.view}} → {{menu.view.statusBar}}**).
- **{{prefs.iconColor}}:** the color of the toolbar icons.
- **{{prefs.dir}}:** the folder where the Open and Save windows start. **{{prefs.dir.document}}** uses the folder of the current document; **{{prefs.dir.remember}}** goes back to the last folder used; **{{prefs.dir.custom}}** always uses the folder picked with **{{prefs.dir.choose}}**.
- **{{prefs.recent}}:** how many files appear in Recent files (0 to 20).
- **{{prefs.autocomplete}}:** uncheck it so the code editor neither suggests words nor completes what you type.

### Style settings

![Style settings window](img/s30-styles.png)

In **{{menu.preferences}} → {{menu.prefs.styles}}** you choose the editor's font color and background color (48 colors, or **{{styles.default}}** to follow the light or dark theme), the font (the ones installed on the computer), the font size (8 to 28) and the tab colors: unselected and selected. The sample box shows the result. **{{styles.reset}}** puts everything back.

### Keyboard shortcut mapper

![Keyboard shortcut mapper window](img/s31-keymap.png)

**{{menu.preferences}} → {{menu.prefs.keymap}}** lists every command that can have a shortcut, including the ones that have none yet.

1. Find the command by name or by shortcut in the search box.
2. Click the shortcut (or **{{keymap.none}}**) and press the new keys. **Esc** cancels.
3. If the keys already belong to another command, the app warns you: **{{keymap.replace}}** moves the shortcut to this command.

The **×** removes the shortcut and the circular arrow restores the default one. **{{keymap.resetAll}}** undoes every change. Menus, toolbar tips and the shortcuts window always show the shortcuts in use.

## 17. Keyboard shortcuts

![Keyboard shortcuts window](img/s14-shortcuts.png)

To see the list inside the application, open **{{menu.help}} → {{menu.help.shortcuts}}**; to change a shortcut, use **{{menu.preferences}} → {{menu.prefs.keymap}}**. The default shortcuts:

{{shortcuts}}

## 18. Frequently asked questions

**I closed the application without saving. Did I lose my text?**
No. Unsaved text is kept automatically and comes back when you open the application again.

**Why does Markdown open formatted and I cannot type?**
That is reading mode. Click **{{toolbar.editText}}** (or Ctrl+Shift+E) to edit.

**My JSON shows an error, but it opens in another program.**
The viewer follows the strict JSON standard: it does not accept a trailing comma, comments or single quotes. Use the error button to go straight to the problem.

**The file is large and will not open.**
The limit is 50 MB per file.

**I cannot sign in or save to the cloud.**
Check the server address and your internet connection. If the message says the session has expired, sign in again.

**How do I see the application version?**
In **{{menu.help}} → {{menu.help.about}}**.

## 19. About and support

![About window](img/s15-about.png)

![Help menu](img/s19-menu-help.png)

**Meu Editor de Arquivos** was developed by Diego Mendes Rodrigues. The **{{menu.help.support}}** item in the Help menu is not available in this version yet.
