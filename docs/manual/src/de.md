# Meu Editor de Arquivos — Benutzerhandbuch

Version {{version}}

## 1. Willkommen

**Meu Editor de Arquivos** ist ein schlanker Editor für alle, die mit Texten, Notizen, Skripten, Konfigurationsdateien, Protokollen und Programmcode arbeiten. Er läuft unter Windows 11, Debian 12 und 13 sowie Ubuntu 22.04 oder neuer und **braucht für die Bearbeitung keine Internetverbindung**.

Das bietet Ihnen das Programm:

- Registerkarten für mehrere Dateien gleichzeitig, mit automatischer Wiederherstellung Ihrer Eingaben;
- Markdown, das **formatiert** geöffnet wird, mit einer Schaltfläche zum Bearbeiten des Textes;
- einen **JSON-Viewer**, in dem Sie Teile der Datei auf- und zuklappen können;
- Suchen und Ersetzen in einer Datei oder in einem ganzen Ordner;
- Syntaxfarben für Dutzende Sprachen, Snippets und Makros;
- ein Benutzerkonto, um Dateien in der Cloud zu speichern und auf anderen Computern zu öffnen;
- eine Benutzeroberfläche in sechs Sprachen.

## 2. Die Oberfläche kennenlernen

![Hauptfenster mit geöffnetem Ordner und einem Markdown-Dokument](img/s01-main.png)

1. **Menüleiste** (oben): {{menu.file}}, {{menu.edit}}, {{menu.search}}, {{menu.view}}, {{menu.encoding}}, {{menu.language}}, {{menu.tools}}, {{menu.preferences}} und {{menu.help}}.
2. **Obere Leiste**: direkt unter den Menüs, mit den Befehlen der App. Standardmäßig ist es das **{{menu.view.topBarRibbon}}** mit Registerkarten; die andere Möglichkeit ist die Leiste **{{menu.view.topBarSimple}}**, die die passenden Symbole für den Typ des geöffneten Dokuments zeigt (siehe den Abschnitt unten). Die Leiste lässt sich unter **{{menu.view}} → {{menu.view.toolbar}}** ausblenden. Rechts befindet sich die Schaltfläche, die zwischen Ansicht und Bearbeitung wechselt.
3. **Seitenleiste** (links): Oben wählt eine Liste den angezeigten Bereich der App — **{{sidebar.area.files}}** (geöffnete Dokumente, Explorer des geöffneten Ordners und, mit einem Konto, die Cloud), **{{sidebar.area.api}}**, **{{sidebar.area.git}}** und **{{sidebar.area.transfer}}** — und der Pfeil daneben blendet die Leiste aus. Bei ausgeblendeter Leiste blendet der Pfeil am linken Rand sie wieder ein; **Ctrl+Shift+B** bewirkt dasselbe.
4. **Registerkarten**: Jedes Dokument hat eine eigene Registerkarte. Ein Punkt (●) neben dem Namen zeigt Änderungen an, die noch nicht in die Datei geschrieben wurden. **Ctrl+Tab** wechselt zum nächsten Tab, **Ctrl+Shift+Tab** zurück zum vorherigen.
5. **Bearbeitungsbereich**: Hier lesen und schreiben Sie.
6. **Unterer Bereich**: zeigt die Ergebnisse der Suche in Dateien. Er öffnet sich von selbst, wenn Sie die Suche verwenden.
7. **Statusleiste** (unten): Zeile und Spalte des Cursors, Dateigröße, Kodierung, Art der Zeilenenden und die Sprache des Dokuments.

### Obere Leiste: Menüband oder einfache Leiste

![Menüband auf der Registerkarte {{ribbon.tab.home}} mit der Formatierungsgruppe eines Markdown-Dokuments](img/s39-ribbon.png)

Das **{{menu.view.topBarRibbon}}** fasst fast alle Funktionen der App in Registerkarten zusammen: **{{ribbon.tab.home}}**, **{{ribbon.tab.insert}}**, **{{ribbon.tab.edit}}**, **{{ribbon.tab.search}}**, **{{ribbon.tab.view}}**, **{{ribbon.tab.data}}**, **{{ribbon.tab.code}}** und **{{ribbon.tab.integrations}}**. Jede Registerkarte enthält Gruppen mit ihrem Namen darunter; die großen Schaltflächen sind die meistgenutzten, Schaltflächen mit Pfeil öffnen eine Liste. Fahren Sie mit der Maus über eine Schaltfläche, um den vollständigen Namen und das Tastenkürzel zu sehen.

Einige Registerkarten erscheinen nur, wenn sie zum aktiven Dokument passen, und sind blau hervorgehoben: **{{ribbon.tab.markdown}}**, **{{ribbon.tab.json}}**, **{{ribbon.tab.csv}}**, **{{ribbon.tab.api}}**, **{{ribbon.tab.hex}}**, **{{ribbon.tab.html}}** und **{{ribbon.tab.remote}}** (eine von einem Server der Übertragungen geöffnete Datei).

![Kontextregisterkarte {{ribbon.tab.csv}} des Menübands](img/s40-ribbon-csv.png)

Auf der Registerkarte **{{ribbon.tab.api}}** wirken **{{apiRun.send}}**, **{{apiRun.cancel}}** und **{{apiRun.code}}** auf die geöffnete Anfrage, WebSocket-Verbindung oder gRPC-Aufruf, wie Strg+Eingabe und Esc in deren Ansicht (bei WebSocket verbindet {{apiRun.send}} und sendet, sobald verbunden, die Nachricht; {{apiRun.cancel}} trennt die Verbindung). Die Menüs folgen denselben Regeln wie die Leiste: Was in einem nicht verfügbar ist, ist es auch im anderen nicht.

Manche Bereiche sind nur verfügbar, wenn sie zum Dokument passen: **{{ribbon.group.html}}** (unter {{ribbon.tab.insert}}) nur in HTML; **{{ribbon.group.align}}** in Text, Code, Konfiguration, SQL, CSV, LaTeX und Markdown; unter **{{ribbon.group.bookmarks}}** nur **{{menu.bookmarks.toggle}}**, solange es kein Lesezeichen gibt; **{{ribbon.group.symbols}}** nur in Sprachen mit Symbolen (Funktionen, Klassen...); **{{ribbon.group.json}}** und **{{ribbon.group.xml}}** (unter {{ribbon.tab.data}}) nur in JSON- und XML-Dokumenten oder in Text, dessen Inhalt wie JSON oder XML aussieht (eine .txt, die mit { oder [ bzw. mit < beginnt).

In schmalen Fenstern schrumpft das Menüband schrittweise: Kleine Schaltflächen verlieren ihren Text, dann werden große Schaltflächen klein und schließlich werden die Gruppen rechts zu einer Schaltfläche mit der Liste der Befehle. Um Platz zu sparen, doppelklicken Sie auf eine Registerkarte, drücken **Strg+F1** oder verwenden den Pfeil in der rechten Ecke: Das Menüband wird auf die Registerkarten minimiert, und ein Klick auf eine Registerkarte öffnet den Bereich über dem Editor. Die Auswahl wird gespeichert.

Unter **{{menu.view}} → {{menu.view.topBar}}** (oder unter **{{menu.preferences}} → {{prefs.title}}**) wechseln Sie zur Leiste **{{menu.view.topBarSimple}}**: nur Symbole in einer Zeile. Sie beginnt immer mit Neu, Öffnen, Speichern, Alle speichern, Rückgängig, Wiederholen, Suchen und Ersetzen und zeigt danach die Symbole für den Typ des geöffneten Dokuments: Formatierung bei Markdown, JSON-, CSV-, Code-, XML-, HTML-Werkzeuge usw. Was nicht in die Fensterbreite passt, landet in der Schaltfläche **⋯** ({{bar.more}}).

![Einfache Leiste mit den Symbolen eines Markdown-Dokuments](img/s41-simple-bar.png)

Unter **{{menu.view}} → {{menu.view.topBar}} → {{menu.view.customizeBar}}** wählen Sie die Symbole für jeden Dokumenttyp: Typ auswählen, Symbole mit den Pfeilen hinzufügen oder entfernen, die Reihenfolge ändern und Trennlinien hinzufügen. **{{customizeBar.restore}}** stellt die ursprüngliche Liste dieses Typs wieder her.

![Fenster {{customizeBar.title}}](img/s42-customize-bar.png)

## 3. Dateien erstellen und öffnen

![Die Schaltfläche „Neu“ mit dem Pfeil, der die Dokumenttypen auflistet](img/s02-new-menu.png)

- **Neues Dokument:** Klicken Sie auf **{{toolbar.new}}** oder drücken Sie **Ctrl+N**. Ein neues Dokument ist Markdown (.md). Mit dem **Pfeil neben der Schaltfläche** erstellen Sie einen anderen Typ: Die häufigsten stehen direkt im Menü, die übrigen in den Abschnitten {{newGroup.code}}, {{newGroup.scripts}}, {{newGroup.web}} und {{newGroup.data}}. Das Menü **{{menu.file}}** bietet dieselben Optionen: **{{menu.file.newMd}}**, **{{menu.file.newTxt}}** und die Untermenüs **Neu - {{newGroup.code}}**, **Neu - {{newGroup.scripts}}**, **Neu - {{newGroup.web}}**, **Neu - {{newGroup.data}}** und **Neu - {{newGroup.api}}**.
- **Dateien öffnen:** **{{menu.file}} → {{menu.file.open}}** oder **Ctrl+O**. Sie können mehrere Dateien auf einmal auswählen. Die Grenze liegt bei 50 MB pro Datei.
- **Einen Ordner öffnen:** **{{menu.file}} → {{menu.file.openFolder}}** oder **Ctrl+Shift+K**. Der Ordner erscheint im Explorer der Seitenleiste; ein Klick auf eine Datei öffnet sie. Mit **{{menu.file.closeFolder}}** schließen Sie ihn.
- **Zuletzt geöffnete Dateien:** **{{menu.file}} → {{menu.file.recent}}**, direkt unter **{{menu.file.open}}**, listet die zuletzt verwendeten Dateien (die Anzahl legen Sie unter **{{menu.preferences}} → {{menu.prefs.preferences}}** fest). Klicken Sie auf eine, um sie erneut zu öffnen; **{{sidebar.clearList}}** leert die Liste.

![Untermenü Datei → Zuletzt geöffnete Dateien](img/s36-menu-recent.png)

Wenn ein anderes Programm eine geöffnete Datei ändert, lädt die Anwendung sie selbstständig neu. Haben Sie in diesem Dokument eigene, noch nicht gespeicherte Änderungen, fragt sie vorher nach. Wird die Datei gelöscht oder verschoben, wird der Name der Registerkarte rot und durchgestrichen.

![Menü Datei](img/s07-menu-file.png)

### Über die Seitenleiste organisieren

Klicken Sie mit der rechten Maustaste auf einen Ordner oder eine Datei in der Seitenleiste, auf dem Computer oder in der Cloud:

- **{{sidebar.rename}}** (Ordner und Dateien): öffnet das Fenster **{{rename.folderTitle}}** bzw. **{{rename.fileTitle}}** mit dem aktuellen Namen. Geben Sie den neuen Namen ein und klicken Sie auf **{{rename.submit}}**. Der Name darf nicht leer sein und kein `\ / : * ? " < > |` enthalten. Geöffnete Tabs dieser Datei oder der Dateien im Ordner übernehmen den neuen Namen.
- **{{sidebar.folderColor}}** (Ordner): öffnet das Fenster **{{folderColor.title}}** mit zwölf Farben; die aktuelle ist markiert. Wählen Sie eine andere und klicken Sie auf **{{folderColor.submit}}**. Die Farben werden auf diesem Computer gespeichert.
- **{{common.delete}}** (Ordner): nur verfügbar, wenn der Ordner leer ist.

Der im Explorer geöffnete Ordner kann hier weder umbenannt noch gelöscht werden.

Jede Datei hat ein Symbol nach ihrem Typ: Dokumente (.md, .txt, .tex), Logs, Programmierung, Skripte, Web, Daten und Konfiguration (dieselben Bereiche wie die Schaltfläche **+**) und ein allgemeines Symbol für alle anderen.

Die Seitenleiste zeigt jeweils einen Bereich der App: Wählen Sie ihn in der Liste oben (**{{sidebar.area.files}}**, **{{sidebar.area.api}}**, **{{sidebar.area.git}}** und nach der ersten Verwendung **{{sidebar.area.transfer}}**). Die Auswahl wird auf diesem Computer gespeichert, und die Befehle im Menü **{{menu.tools}}** (API-Client, Git, Übertragungen) wechseln den Bereich selbst. Die Abschnitte jedes Bereichs ({{sidebar.openDocs}}, {{sidebar.explorer}}, die des API-Clients und die übrigen) haben links vom Namen ein Dreieck: Klicken Sie darauf oder auf den Namen, um den Abschnitt auf- oder zuzuklappen. Um die Reihenfolge zu ändern, ziehen Sie den Namen des Abschnitts nach oben oder unten (per Tastatur Alt+↑ und Alt+↓ bei ausgewähltem Namen). Die Reihenfolge und die zugeklappten Abschnitte werden auf diesem Computer gespeichert. Um einen Abschnitt aus der Seitenleiste zu entfernen, klicken Sie auf das X rechts neben seinem Namen oder entfernen Sie das Häkchen unter **{{menu.view}} → {{menu.view.sidebarAreas}}** im Untermenü des Bereichs; setzen Sie es erneut, damit der Abschnitt an seinen alten Platz zurückkehrt.

![Untermenü Ansicht → Bereiche der Seitenleiste mit den Abschnitten des Bereichs Dateien](img/s35-sidebar-areas.png)

## 4. Speichern und temporäre Dokumente

- **{{menu.file.save}}** (**Ctrl+S**) schreibt das Dokument in seine Datei. Bei einem neuen Dokument fragt die Anwendung nach Name und Speicherort.
- **{{menu.file.saveAs}}** (**Ctrl+Alt+S**) schreibt eine Kopie unter einem anderen Namen oder an einem anderen Ort.
- **{{menu.file.saveAll}}** (**Ctrl+Shift+S**) schreibt alle Dokumente mit Änderungen.
- **{{menu.file.reopenClosed}}** (**Ctrl+Shift+T**) öffnet die zuletzt mit Ctrl+W geschlossene Datei wieder.

**Von Ihnen Geschriebenes geht nicht verloren.** Wenige Sekunden nach jeder Änderung sichert die Anwendung automatisch alle geöffneten Dokumente, auch solche, die nie gespeichert wurden. Das geschieht unabhängig davon, ob Sie speichern oder nicht.

Beim **Beenden der Anwendung** wird nichts gefragt und nichts verworfen. Beim nächsten Start kommen Registerkarten, Ordner und der nicht gespeicherte Text so zurück, wie sie waren. Speichern Sie, wenn Sie in die eigentliche Datei schreiben möchten.

Beim **Schließen einer Registerkarte** mit Änderungen fragt die Anwendung, ob Sie speichern, nicht speichern oder abbrechen möchten. Zwei Hinweise: Der Rückgängig-Verlauf (Ctrl+Z) wird nicht von einer Sitzung zur nächsten aufbewahrt, und die automatische Wiederherstellung sichert bis zu 100 MB nicht gespeicherten Text.

### Drucken

**{{menu.file}} → {{menu.file.print}}** (**Ctrl+P**) öffnet das Druckfenster des Systems, in dem Sie Drucker (oder PDF), Seiten, Ausrichtung und Ränder wählen. Ein Markdown-Dokument in der formatierten Ansicht wird formatiert gedruckt, wie auf dem Bildschirm; andere Dokumente und Markdown im Textbearbeitungsmodus werden mit Syntaxhervorhebung und Zeilennummern gedruckt. Gedruckt wird immer im hellen Design, mit dem Dateinamen oben auf der ersten Seite und der Seitenzahl in der Fußzeile (zum Beispiel 2 / 5).

### Exportieren

**{{menu.file}} → {{menu.file.export}}** speichert das Dokument in einem anderen Format: **{{menu.export.html}}**, **{{menu.export.rtf}}** (öffnet sich in Word und LibreOffice), **{{menu.export.pdf}}** und **{{menu.export.txt}}**. Im Fenster wählen Sie, ob **{{export.syntax}}** und **{{export.lineNumbers}}** enthalten sein sollen; Markdown in der formatierten Ansicht wird formatiert exportiert. **{{menu.export.copyHtml}}** kopiert den farbigen Text, um ihn in eine E-Mail oder ein Dokument einzufügen. Der Export verwendet immer das helle Design und braucht kein Internet.

## 5. Text bearbeiten

![Unsichtbare Zeichen: Leerzeichen, Tabulatoren und Zeilenenden](img/s11-invisibles.png)

Die Bearbeitungsbefehle finden Sie unter **{{menu.edit}}**, die Anzeigeoptionen unter **{{menu.view}}**.

- **Rückgängig und Wiederholen:** Ctrl+Z und Ctrl+Y.
- **Suchen und Ersetzen** im Dokument: Ctrl+F und Ctrl+H. Zu einer Zeile springen Sie mit Ctrl+G.
- **Mehrere Cursor:** Halten Sie Ctrl gedrückt und klicken Sie dorthin, wo ein weiterer Cursor stehen soll.
- **{{menu.edit.columnSelection}}:** Halten Sie Shift+Ctrl gedrückt und ziehen Sie mit der Maus, um mehrere Zeilen in derselben Spalte zu bearbeiten.
- **Zeilen:** Ctrl+D dupliziert die Zeile (oder die Auswahl); Ctrl+L löscht die Zeile; Ctrl+Shift+↑ und Ctrl+Shift+↓ (oder Alt+↑ und Alt+↓) verschieben die Zeile; Ctrl+Q (oder Ctrl+/) kommentiert die Zeile oder den Block aus oder ein; Tab und Shift+Tab rücken ein und aus.
- **Groß- und Kleinschreibung:** Ctrl+U wandelt die Auswahl in Kleinbuchstaben um, Ctrl+Shift+U in GROSSBUCHSTABEN.
- **Textgröße:** Ctrl + Mausrad (oder Ctrl++ und Ctrl+-) vergrößert oder verkleinert den Text.
- **{{menu.edit.lines}}:** {{menu.edit.splitLines}} (Ctrl+I, bricht lange Zeilen bei 80 Spalten um; in Markdown bleibt Ctrl+I kursiv), {{menu.edit.joinLines}} (Ctrl+J), {{menu.edit.moveLineUp}} (Ctrl+Shift+↑), {{menu.edit.moveLineDown}} (Ctrl+Shift+↓), {{menu.edit.insertLineAbove}} (Ctrl+Alt+Enter), {{menu.edit.insertLineBelow}} (Ctrl+Alt+Shift+Enter), {{menu.edit.sortAsc}} (F9), {{menu.edit.sortDesc}} (Shift+F9), {{menu.edit.removeDuplicates}} (Alt+Shift+D), {{menu.edit.removeEmpty}} (Alt+Shift+L), {{menu.edit.removeEmptyBlank}} und {{menu.edit.trimWhitespace}}. Ohne Auswahl gilt das Entfernen leerer Zeilen für das ganze Dokument.
- **{{menu.edit.indentation}}:** {{menu.edit.indentSpaces}} und die Tabulatorbreite (2, 4 oder 8 Spalten).
- **{{menu.view.invisibles}} (Alt+Shift+V):** zeigt Leerzeichen (·), Tabulatoren (→) und das Ende jeder Zeile (¶). Damit finden Sie überflüssige Leerzeichen sofort.
- **{{menu.view.wordWrap}}** (Alt+Z) und **{{menu.view.foldAll}} / {{menu.view.unfoldAll}}** helfen beim Lesen langer Dateien.
- **{{menu.view.toolbar}}**, **{{menu.view.statusBar}}** und **{{menu.view.minimap}}** blenden die Symbolleiste, die Statusleiste und die Minimap (die verkleinerte Ansicht des Dokuments rechts im Editor) ein oder aus. Die Auswahl wird gespeichert.
- **Schriftgröße:** Ctrl++ vergrößert, Ctrl+- verkleinert und Ctrl+0 stellt die Standardgröße wieder her.
- **Einrückung:** Wählen Sie unter **{{menu.edit}}** zwischen Leerzeichen und Tabulator sowie die Größe (2, 4 oder 8 Spalten).
- **{{menu.view.fullScreen}}** (F11, unter **{{menu.view}}**): zeigt nur das Dokument, bildschirmfüllend. Drücken Sie erneut F11 oder klicken Sie auf die Schaltfläche oben rechts, um den Modus zu verlassen.
- **{{menu.view.toggleTheme}}** (unter **{{menu.preferences}}**, direkt unter **{{menu.prefs.styles}}**): wechselt zwischen hellem und dunklem Modus. Solange Sie nichts wählen, folgt die Anwendung dem Design des Betriebssystems; Ihre Wahl wird für das nächste Mal gespeichert.

Ihre Anzeigeeinstellungen werden für das nächste Mal gespeichert. Die eigenen Texte des Editors, etwa das Suchfeld (Ctrl+F) und die Befehlspalette (F1), erscheinen auf Englisch.

![Die Anwendung im dunklen Modus](img/s22-dark-mode.png)

### Buchstaben, Leerzeichen und Zeilenenden

![Menü Bearbeiten mit geöffnetem Untermenü Buchstaben umwandeln in](img/s20-menu-edit.png)

Am Ende des Menüs **{{menu.edit}}** gibt es drei Untermenüs:

- **{{menu.edit.eol}}:** wandelt die Zeilenenden des Dokuments in das Windows- (CRLF), Unix- (LF) oder Mac-Format (CR) um. Eine Umwandlung markiert das Dokument als geändert; zum Wirksamwerden genügt Speichern.
- **{{menu.edit.case}}:** Wählen Sie bei markiertem Text {{menu.edit.caseUpper}} (Ctrl+Shift+U), {{menu.edit.caseLower}} (Ctrl+U), {{menu.edit.caseTitle}} (Alt+U, jedes Wort mit großem Anfangsbuchstaben), {{menu.edit.caseSentence}} (Ctrl+Alt+U, nur der erste Buchstabe jedes Satzes groß) oder die „mischen“-Varianten {{menu.edit.caseTitleBlend}} (Alt+Shift+U) und {{menu.edit.caseSentenceBlend}} (Ctrl+Alt+Shift+U), die nur die Anfangsbuchstaben großschreiben und die übrigen Buchstaben unverändert lassen (Abkürzungen wie API bleiben groß).
- **{{menu.edit.spaces}}:** {{menu.edit.trimRight}}, {{menu.edit.trimLeft}} und {{menu.edit.trimBoth}} (Alt+Shift+T) gelten für die Zeile des Cursors (oder die markierten Zeilen). {{menu.edit.collapseSpaces}} (Alt+Shift+W) ersetzt im ganzen Dokument zwei oder mehr aufeinanderfolgende Leerzeichen durch eines, ohne die Einrückung am Zeilenanfang zu verändern.

### MD5, SHA-1, SHA-256 und SHA-512

![Fenster zum Erzeugen des SHA-256-Werts eines Textes](img/s21-hash.png)

Unter **{{menu.tools}} → {{menu.tools.hashSubmenu}}** bietet jeder Algorithmus zwei Optionen:

- **{{menu.tools.hashGenerate}}:** öffnet ein Fenster; geben Sie den Text ein oder fügen Sie ihn ein, und das Ergebnis erscheint sofort darunter. **{{hash.copy}}** legt das Ergebnis in die Zwischenablage.
- **{{menu.tools.hashSelection}}:** berechnet das Ergebnis aus dem im Dokument markierten Text und legt es in die Zwischenablage, bereit zum Einfügen. In der Statusleiste erscheint ein Hinweis.

### Auswahl und Spalten

Unter **{{menu.edit}} → {{menu.edit.selectionColumns}}**:

- **{{menu.edit.columnEditor}}** (**Strg+Alt+K**) arbeitet mit dem ausgewählten rechteckigen Block (mit **Alt+Shift** und der Maus oder **Alt+Shift+C**): Text in allen Zeilen einfügen oder ersetzen, den Block löschen, Präfix oder Suffix anfügen und die Zeilen nummerieren, mit Startwert, Schrittweite und führenden Nullen.
- **{{menu.edit.splitSelection}}** setzt einen Cursor in jede Zeile der Auswahl; **{{menu.edit.cursorAbove}}** und **{{menu.edit.cursorBelow}}** fügen Cursor hinzu.
- **{{menu.edit.selectOccurrences}}** und **{{menu.edit.nextOccurrence}}** wählen die weiteren Vorkommen des Wortes aus, um alle auf einmal zu bearbeiten.

### Ausrichtung und Begrenzer

**{{menu.edit}} → {{menu.edit.alignment}}** ordnet die ausgewählten Zeilen: **{{menu.align.equals}}** richtet Zuweisungen (`=`, `+=`, `:=`) aus, ohne sie mit Vergleichen zu verwechseln; **{{menu.align.separator}}** nutzt das erste Vorkommen eines Zeichens Ihrer Wahl; **{{menu.align.delimiters}}** bildet Spalten an jedem Vorkommen, wie in einer Tabelle; **{{menu.align.left}}**, **{{menu.align.right}}** und **{{menu.align.remove}}** vervollständigen das Menü.

Unter **{{menu.edit}} → {{menu.edit.brackets}}** springt **{{menu.brackets.match}}** zwischen `(` und `)`, `[` und `]`, `{` und `}`; **{{menu.brackets.selectInside}}** (**Strg+Alt+B**) wählt den Inhalt dazwischen aus; **{{menu.brackets.remove}}** entfernt das nächste Paar; und Einträge wie **{{menu.brackets.wrapParentheses}}** umschließen die Auswahl. Begrenzer in Texten in Anführungszeichen und in Kommentaren werden ignoriert.

### HTML einfügen

In HTML-, PHP- und Vorlagendokumenten (Handlebars, Twig, Razor, Liquid) erstellt **{{menu.edit}} → {{menu.edit.html}}** Links, Bilder, Tabellen, Listen, Überschriften und andere Elemente in einem kleinen Fenster, bereits mit der Einrückung der Zeile. Der ausgewählte Text kommt in das Element. Adressen mit `javascript:` und `vbscript:` werden abgelehnt.

### HTML anzeigen

![HTML-Seite mit dem Code links und der Vorschau rechts](img/s44-html-preview.png)

Ist ein **.html**- oder **.htm**-Dokument aktiv, zeigt **{{menu.view}} → {{menu.view.htmlPreview}}** (**Ctrl+Shift+V**) die Seite neben dem Code. Die Vorschau folgt der Eingabe (**{{htmlPreview.auto}}**, mit einer kurzen Verzögerung, einstellbar unter **{{menu.preferences}} → {{prefs.title}}**); ist sie aus, meldet der Bereich, wenn er veraltet ist, und **{{menu.view.htmlRefresh}}** aktualisiert sofort. **{{menu.view.htmlSplit}}** wechselt zwischen Code und Seite nebeneinander und nur der Seite. Derselbe Befehl schließt die Vorschau.

Die Seite läuft isoliert von der Anwendung. CSS, Bilder und Schriften mit relativem Pfad werden aus dem Ordner des Dokuments geladen (oder aus dem im Explorer geöffneten Ordner, der es enthält); außerhalb davon wird nichts gelesen, und die Leiste unten im Bereich zählt nicht gefundene oder blockierte Ressourcen. Ressourcen aus dem Internet sind blockiert: Verwendet die Seite welche, bietet der Bereich **{{htmlPreview.allowRemote}}** an (nur Bilder, Stile, Schriften und Medien, und nur bis die Vorschau geschlossen wird). Ein noch nicht gespeichertes Dokument zeigt nur sein eigenes HTML.

Standardmäßig laufen keine Skripte. **{{menu.view.htmlInteractive}}** schaltet das JavaScript der Seite ein, mit einem dauerhaften Warnstreifen und der Schaltfläche **{{htmlPreview.backToSafe}}**; auch dann erreicht die Seite weder das Internet noch Ihre Dateien oder die Anwendung. Verwenden Sie diesen Modus nur mit vertrauenswürdigen Seiten.

### Große Dateien

![Protokoll mit 1 Million Zeilen als große Datei geöffnet, mit der Suche in der ganzen Datei](img/s43-large-file.png)

Dateien bis **4 GB** öffnen sich, ohne die App zu blockieren:

- **10 bis 50 MB — {{large.status.light}}:** Das ganze Dokument bleibt im Editor und lässt sich normal bearbeiten; Minimap, Faltung, Rechtschreibprüfung und formatierte Ansicht sind ausgeschaltet, damit der Editor schnell bleibt.
- **50 MB bis 4 GB — {{large.status.large}}:** Der Text wird in Teilen (jeweils einige MB) geladen und im selben Editor bearbeitet, mit Syntaxhervorhebung, mehreren Cursorn und Spaltenauswahl. Die Zeilennummern sind die der Datei. Beim Scrollen über den geladenen Teil hinaus, mit den Pfeiltasten in der ersten oder letzten Zeile, mit **Strg+Pos1**/**Strg+Ende** oder über die Positionsleiste rechts lädt die App den benachbarten Teil. Während die Datei indiziert wird (die Statusleiste zeigt den Fortschritt), ist sie schreibgeschützt.

In einer großen Datei öffnen **Strg+F** und **Strg+H** die Leiste **{{large.find.find}}**: nächster und vorheriger Treffer (**Eingabe**, **Umschalt+Eingabe**, **F3**), **{{large.find.all}}** und **{{large.find.replaceAll}}** durchlaufen die ganze Datei in einer eigenen Aufgabe, mit Fortschritt und **{{large.op.cancel}}**. **Strg+G** springt zu jeder Zeile. Zeilenenden umwandeln, die Kodierung ändern, **{{menu.tools.hashSubmenu}} → {{large.hashFile}}** und Speichern gelten ebenfalls für die ganze Datei; **{{menu.edit}} → {{large.undoAll}}** macht ein Ersetzen oder Umwandeln rückgängig. Beim Speichern wird zuerst eine temporäre Datei im selben Ordner geschrieben und erst dann das Original ersetzt; hat ein anderes Programm die Datei geändert, fragt die App vorher nach.

Werkzeuge, die den ganzen Text im Speicher brauchen (formatierte Ansicht, JSON-Baum, Vergleichen, Drucken, Exportieren, Formatieren und Senden in die Cloud), sind für Dateien über 50 MB nicht verfügbar. Änderungen an einer großen Datei werden nicht in der Sitzung gespeichert: Beim Schließen fragt die App, ob sie gespeichert werden sollen.

### Hexadezimalansicht

**{{menu.view}} → {{menu.view.hex}}** (**Strg+Alt+H**) zeigt die Bytes der gespeicherten Datei: Offset, Hexadezimalwerte und ASCII-Zeichen. Große Dateien werden stückweise gelesen. Überschreiben Sie die Werte, um sie zu ändern (**Tab** wechselt zwischen der Hexadezimal- und der ASCII-Spalte), suchen Sie Bytefolgen oder Text und springen Sie zu einem Offset. Änderungen gelangen erst mit **{{hex.save}}** auf den Datenträger; hat ein anderes Programm die Datei geändert, fragt die Anwendung vorher. **{{hex.backToText}}** kehrt zum Editor zurück.

### Dateien vergleichen

![Zwei Versionen einer Konfigurationsdatei nebeneinander verglichen](img/s32-compare.png)

Wählen Sie unter **{{menu.view}} → {{menu.view.compare}} → {{menu.tools.compare}}**, was auf welche Seite kommt: **{{compare.original}}** links und **{{compare.modified}}** rechts. Jede Seite kann ein geöffnetes Dokument sein (mit dem aktuellen Text, auch ungespeichert) oder eine Datei vom Computer, ausgewählt mit **{{compare.openFile}}**; wählen Sie zwei Dateien auf einmal, kommt jede auf eine Seite. Die gewählte Datei öffnet keinen Tab.

Entfernte Zeilen erscheinen rot, hinzugefügte grün, und geänderte Stellen sind innerhalb der Zeile hervorgehoben. Oben zeigt die App, wie viele Unterschiede sie gefunden hat (oder dass die Dateien identisch sind); die Pfeile **{{compare.previous}}** und **{{compare.next}}** springen von einem Unterschied zum nächsten. **{{compare.swap}}** vertauscht die Seiten, **{{compare.inline}}** zeigt alles in einem Bereich, und **{{compare.ignoreWhitespace}}** zählt Einrückung und Leerzeichen am Zeilenende nicht mehr mit. Der Vergleich ist schreibgeschützt: Zum Ändern bearbeiten Sie das Dokument.

Unter **{{menu.view}} → {{menu.view.compare}}** finden Sie außerdem **{{menu.compare.withFile}}**, das das aktuelle Dokument mit einer Datei auf dem Computer vergleicht, und **{{menu.compare.withSaved}}**, das zeigt, was sich seit dem letzten Speichern geändert hat. **{{compare.onlyChanges}}** blendet gleiche Bereiche aus. Bei geöffnetem Fenster springen **Alt+F5** und **Alt+Shift+F5** zum nächsten und zum vorherigen Unterschied.

### Terminal

Unter **{{menu.tools}} → {{menu.tools.openTerminal}}** (Ctrl+Shift+Y) öffnet sich direkt unter dem Dokument ein Terminal in Ihrem persönlichen Ordner: PowerShell unter Windows und Ihre Shell (meist bash) unter Linux. Geben Sie Befehle ein und sehen Sie die Ergebnisse gleich dort; das Dokument bleibt darüber geöffnet, und die Trennlinie zwischen beiden lässt sich verschieben.

- Jeder Klick öffnet ein weiteres Terminal in einem eigenen Tab (Terminal 1, Terminal 2 …). Das **×** des Tabs schließt das Terminal, ebenso der Befehl `exit`.
- Mit markiertem Text im Terminal kopiert Ctrl+C; ohne Markierung bricht Ctrl+C den laufenden Befehl ab. Ctrl+V fügt ein.
- Solange der Cursor im Terminal steht, gehen die Tasten an das Terminal (Ctrl+W, Ctrl+R …) statt an die Tastenkürzel der Anwendung.
- Terminals werden beim nächsten Start der Anwendung nicht wiederhergestellt.

### SSH/Telnet-Konsole

Unter **{{menu.tools}} → {{menu.tools.sshConsole}}** (Ctrl+Shift+J) öffnet sich unter dem Dokument eine Konsole, um per SSH auf entfernten Servern zu arbeiten. Klicken Sie auf **{{remote.newConnection}}**, geben Sie Name, Server, Port und Benutzer ein und wählen Sie die Anmeldung: Passwort, privater Schlüssel (auf dem Computer ausgewählt, mit oder ohne Passphrase) oder SSH-Agent. Auch ein HTTP-, SOCKS4- oder SOCKS5-Proxy ist möglich.

![SSH-Konsole mit einer offenen Sitzung unter dem Dokument](img/s45-ssh-console.png)

- Bei der ersten Verbindung zu einem Server zeigt die Anwendung den Fingerabdruck seines Schlüssels und fragt, ob Sie ihm vertrauen; ändert sich der Schlüssel später, wird die Verbindung blockiert (es könnte ein Angriff sein). Um absichtlich einen neuen Schlüssel anzunehmen, vergessen Sie die alte Identität unter **{{menu.remote.settings}}**.
- Ohne gespeichertes Passwort wird es beim Verbinden abgefragt. Aktivieren Sie die Merken-Option, um es im geschützten Tresor des Systems zu speichern; sonst bleibt es nur im Speicher, bis die Anwendung geschlossen wird.
- **{{remote.newSession}}** öffnet eine weitere Sitzung in einem eigenen Tab; **{{menu.remote.reconnect}}** öffnet eine abgebrochene Sitzung erneut. Das Einfügen mehrerer Zeilen erfordert vor dem Senden eine Bestätigung.
- **{{menu.remote.toggleLog}}** schreibt, was auf dem Bildschirm erscheint, in eine lokale Datei (sie kann sensible Daten enthalten, daher gibt es beim ersten Mal einen Hinweis). Ordner und Aufbewahrung stehen in den Konsoleneinstellungen.
- **{{menu.remote.sftp}}** legt in Übertragungen eine SFTP-Verbindung mit denselben Daten an (oder verwendet sie wieder) und öffnet die Dateiverwaltung des Servers. Darüber geöffnete Dateien werden beim Speichern (Strg+S) an den Server gesendet, nachdem geprüft wurde, ob sie dort geändert wurden.
- Telnet ist unverschlüsselt und standardmäßig ausgeschaltet. Für ältere Geräte schalten Sie es unter **{{menu.remote.settings}}** ein (mit Bestätigung); das Passwort einer Telnet-Verbindung wird nie gespeichert.

### Rechtschreibprüfung

![Unterstrichenes Wort und Korrekturvorschläge](img/s11a-spelling.png)

In Markdown-, Text- (.txt) und LaTeX-Dokumenten werden Wörter, die nicht im Wörterbuch stehen, rot unterstrichen. Code, Links, Adressen, Abkürzungen und Text zwischen Backticks werden nicht geprüft; Log- und CSV-Dateien bleiben außen vor.

- Setzen Sie den Cursor auf das Wort und drücken Sie **Strg+.** (oder Rechtsklick und **{{spell.suggestions}}**), um die Vorschläge zu sehen. Wählen Sie einen aus, um das Wort zu ersetzen.
- **{{spell.addToDictionary}}** lässt das Wort ab sofort in allen Sprachen gelten.
- **{{menu.tools}} → {{menu.tools.spellCheck}}** (oder **F7**) schaltet die Prüfung ein und aus.
- Die Prüfung verwendet die Sprache der Oberfläche. Für eine andere Sprache wählen Sie in **{{menu.tools}} → {{menu.tools.spellSubmenu}}** eine der Optionen **{{spell.source}}: Deutsch**, **{{spell.source}}: English**… — es gibt Wörterbücher für Deutsch, Spanisch, Französisch, Englisch, brasilianisches und europäisches Portugiesisch. **{{menu.tools.spellAuto}}** folgt wieder der Oberfläche.

Die Wörterbücher sind im Programm enthalten: Die Prüfung funktioniert ohne Internet.

### KI-Assistent (Ollama)

Der **{{ai.title}}** verwendet ein KI-Modell, das über Ollama (ollama.com) auf Ihrem eigenen Computer läuft: Nichts geht ins Internet. Öffnen Sie das Fenster über **{{menu.tools}} → {{menu.tools.ai}}** oder mit **Strg+Umschalt+I**. Ist Ollama noch nicht auf dem Computer, führt das Fenster durch die Installation: Unter Windows lädt **{{ai.install.button}}** das offizielle Installationsprogramm herunter, prüft die digitale Signatur und öffnet dessen Fenster, in dem Sie die Installation abschließen; unter Linux tippt **{{ai.install.openTerminal}}** den offiziellen Befehl in das Terminal der App, damit Sie ihn prüfen und bestätigen (er benötigt sudo). Ist Ollama gestoppt, verwenden Sie **{{ai.install.start}}**. Wählen Sie anschließend unter **{{ai.install.pullTitle}}** ein Modell und verfolgen Sie den Download; **{{ai.install.delete}}** gibt Speicherplatz frei.

- Wählen Sie das Modell, geben Sie Ihre Frage ein und verfolgen Sie die Antwort, während sie entsteht; **{{ai.stop}}** bricht ab, **{{ai.newChat}}** beginnt neu.
- Die **{{ai.quick.label}}** wirken auf die Auswahl (oder das ganze Dokument): **{{ai.quick.explain}}**, **{{ai.quick.improve}}**, **{{ai.quick.fix}}**, **{{ai.quick.summarize}}**, **{{ai.quick.translate}}**, **{{ai.quick.document}}** und **{{ai.quick.tests}}**.
- In den Codeblöcken der Antwort nutzen Sie **{{ai.code.copy}}**, **{{ai.code.insert}}** oder **{{ai.code.replace}}**.
- Die Unterhaltung bleibt nur im Speicher und verschwindet beim Schließen der App. Standardmäßig spricht der Assistent nur mit einem Ollama auf diesem Computer.

## 6. Markdown

![Markdown-Dokument im Bearbeitungsmodus mit der Formatierungsleiste](img/s03-markdown-edit.png)

Markdown-Dateien (.md) öffnen sich **formatiert**, und Sie können direkt im formatierten Text weiterschreiben. Die Symbolleiste wendet die Formatierung an der Cursorposition oder auf die Auswahl an: Überschriften, Aufzählung, nummerierte Liste, Einzug, **fett** (Strg+B), *kursiv* (Strg+I), ~~durchgestrichen~~ (Strg+Shift+X), Link, Tabelle und Formatierung entfernen. Strg+Z und Strg+Y machen rückgängig und wiederholen.

Um den Markdown-Quelltext zu sehen und zu bearbeiten, klicken Sie auf **{{toolbar.editText}}** (oder drücken Sie **Strg+Shift+E**); zurück zum formatierten Text geht es mit **{{toolbar.preview}}**. Die Formatierungsleiste funktioniert in beiden Modi.

Wenn Sie den formatierten Text bearbeiten, wird das Markdown in einem einheitlichen Stil neu geschrieben (zum Beispiel Listen mit `-`). Dokumente mit HTML sind in diesem Modus schreibgeschützt, damit das HTML nicht verloren geht: Bearbeiten Sie sie über **{{toolbar.editText}}**. Einen Link öffnen Sie mit Strg+Klick im Browser. Bilder erscheinen als Etikett mit ihrem Namen; ihre Adresse bleibt in der Datei erhalten.

## 7. JSON-Dateien

![JSON-Datei als Baum mit einem ausgewählten Element](img/s04-json-tree.png)

.json-Dateien werden als **Baum** geöffnet. Klicken Sie auf den Pfeil eines Elements, um diesen Teil auf- oder zuzuklappen. Mit **{{menu.view.unfoldAll}}** und **{{menu.view.foldAll}}** öffnen oder schließen Sie alles. Wenn Sie ein Element anklicken, zeigt die Leiste seinen Pfad, und Sie können den **{{json.path}}** oder den **{{json.value}}** kopieren. Sehr große Listen werden nach und nach angezeigt, mit einer Schaltfläche für weitere Einträge.

Zum Bearbeiten klicken Sie auf **{{toolbar.editText}}**. Im Bearbeitungsmodus ordnet die Schaltfläche **{{toolbar.formatJson}}** (Shift+Alt+F) die Datei neu.

![Fehlermeldung bei ungültigem JSON mit Zeile und Spalte](img/s05-json-error.png)

Enthält die Datei einen Fehler, erklärt die Anwendung das Problem und nennt Zeile und Spalte. Die Schaltfläche **{{json.editGoToError}}** öffnet den Editor direkt an der Fehlerstelle.

### JSON- und XML-Werkzeuge

Unter **{{menu.tools}} → {{menu.tools.structured}}** formatiert das Untermenü **JSON** (**Strg+Alt+J**), minimiert, sortiert Schlüssel, prüft (auch wiederholte Schlüssel) und prüft mit einem **JSON Schema** aus den geöffneten Dokumenten oder vom Datenträger, ohne etwas herunterzuladen. Außerdem maskiert und demaskiert es Text für die Verwendung in einer JSON-Zeichenkette. Das Untermenü **XML** formatiert (**Strg+Alt+X**), minimiert, prüft und kontrolliert die Struktur (Wurzelelement, Anzahlen, Tiefe und Namensräume). Externe Entitäten und DTDs werden nie aufgelöst. Fehler erscheinen im Bereich **{{bottom.problems}}** und unterstrichen im Editor.

### Tabellendaten (CSV)

![SQL-Abfrage über eine CSV-Datei mit gruppiertem Ergebnis](img/s37-csv-query.png)

Unter **{{menu.tools}} → {{menu.tools.tabular}}** erkennt **{{menu.csv.validate}}** (**Strg+Alt+V**) das Trennzeichen, prüft, ob alle Zeilen gleich viele Felder haben, meldet offene Anführungszeichen sowie leere oder doppelte Kopfzeilen und schlägt den Typ jeder Spalte vor. **{{menu.csv.query}}** fragt die Daten mit SQL ab (die Tabelle heißt `data`) oder über die Registerkarte **{{csvQuery.tab.visual}}**: Spalten, Filter, Gruppierung, Sortierung und Limit. **Strg+Eingabe** führt sie aus und **{{csvQuery.toDocument}}** öffnet das Ergebnis in einem neuen Tab.

## 8. API-Client

![API-Client mit gesendeter Anfrage und der Antwort als Baum](img/s23-api-request.png)

Mit dem API-Client testen Sie Webdienste (APIs): Sie stellen eine Anfrage zusammen, senden sie und prüfen die Antwort, ohne den Editor zu verlassen. Jede Anfrage ist eine **.apireq**-Datei, die Sie wie jede andere Datei speichern, kopieren und versionieren können.

### Öffnen

- Drücken Sie **Ctrl+Shift+A** oder wählen Sie **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiClient}}**.
- Oder wählen Sie **{{menu.file}} → Neu - {{newGroup.api}} → .apireq ({{newType.apireq}})**.

Das Dokument öffnet sich im **{{apiClient.builder}}**. Um die Datei als Text (JSON) anzusehen und zu bearbeiten, klicken Sie auf **{{toolbar.editText}}**.

### Die Anfrage zusammenstellen

Wählen Sie die **{{apiClient.method}}** (GET, POST …) und geben Sie die Adresse bei **{{apiClient.url}}** ein. Die Angaben verteilen sich auf Registerkarten:

- **{{apiClient.tab.params}}**: die Query-Parameter. Was Sie in die URL schreiben, erscheint hier, und umgekehrt.
- **{{apiClient.tab.auth}}**: wie Sie sich beim Dienst ausweisen (siehe unten).
- **{{apiClient.tab.headers}}**: die Header der Anfrage.
- **{{apiClient.tab.body}}**: der gesendete Inhalt. Unter **{{apiClient.body.type}}** wählen Sie JSON, XML, Text, HTML, Formular, Formular mit Dateien, Binärdatei, GraphQL, SOAP oder keinen Body.
- **{{apiClient.tab.settings}}**: Zeitlimit, Weiterleitungen, Proxy, Zertifikate und **{{apiClient.settings.verifyTls}}**. Schalten Sie die Prüfung nur in Testumgebungen aus.

In jedem Feld fügen Sie mit <code>&#123;&#123;name&#125;&#125;</code> eine Variable der aktiven Umgebung ein.

### Senden und die Antwort ansehen

Klicken Sie auf **{{apiClient.send}}** oder drücken Sie **Ctrl+Enter**. Solange die Anfrage läuft, bricht **Esc** das Senden ab. Die Pfeilschaltfläche daneben bietet **{{apiClient.sendDownload}}**, die den Body direkt in eine Datei schreibt (praktisch bei großen oder binären Antworten).

Die Antwort zeigt Status, Dauer und Größe und hat die Registerkarten **{{apiClient.response.tab.body}}**, **{{apiClient.response.tab.headers}}**, **{{apiClient.response.tab.cookies}}**, **{{apiClient.response.tab.tests}}** und **{{apiClient.response.tab.timings}}**. Der Body lässt sich als **{{apiClient.response.view.tree}}** (zum Auf- und Zuklappen der JSON-Teile), **{{apiClient.response.view.pretty}}** oder **{{apiClient.response.view.raw}}** anzeigen. Mit **{{apiClient.response.saveResponse}}** behalten Sie die Antwort in einer .apiresp-Datei, mit **{{apiClient.response.openBody}}** bearbeiten Sie sie wie ein gewöhnliches Dokument.

### Autorisierung

Wählen Sie auf der Registerkarte **{{apiClient.tab.auth}}** unter **{{apiClient.auth.type}}**: API Key, Basic Auth, Bearer Token, OAuth 1.0 oder OAuth 2.0. Bei OAuth 2.0 gibt es die Abläufe **{{apiClient.oauth.flow.authorizationCode}}**, **{{apiClient.oauth.flow.clientCredentials}}**, **{{apiClient.oauth.flow.deviceCode}}** und **{{apiClient.oauth.flow.password}}**; klicken Sie auf **{{apiClient.oauth.getToken}}**, und bei Bedarf öffnet sich der Systembrowser, damit Sie den Zugriff erlauben. Mit **{{apiClient.auth.inherit}}** verwendet die Anfrage die in der Sammlung festgelegte Autorisierung.

Verwenden Sie für Passwörter und Tokens eine geheime Variable (siehe „Umgebungen und Geheimnisse"): So wird der Wert nie in die Anfragedatei geschrieben.

### Tests und Extraktionen

Auf der Registerkarte **{{apiClient.tab.tests}}**:

- **{{apiClient.tests.assertions}}**: Regeln, die bei jedem Senden geprüft werden, etwa „Status ist gleich 200", „der Body enthält einen Text" oder „der JSONPath existiert". Das Ergebnis erscheint auf der Registerkarte **{{apiClient.response.tab.tests}}** der Antwort.
- **{{apiClient.tests.extractions}}**: speichern einen Wert aus der Antwort (zum Beispiel ein Token) in einer Variable der Umgebung, damit Sie ihn in den nächsten Anfragen verwenden können.

### Umgebungen und Geheimnisse

![API-Umgebung mit einer normalen und einer geheimen Variable](img/s24-api-environment.png)

Eine Umgebung fasst Variablen zusammen, etwa die Adresse des Testservers und die der Produktion. Mit **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiEnvironments}}** legen Sie eine an (**.apienv**-Datei) und wählen die aktive im Auswahlfeld **{{apiClient.env.select}}**.

- Aktivieren Sie **{{apiClient.env.secret}}** bei vertraulichen Variablen. Der Wert wird auf diesem Computer verschlüsselt gespeichert und **gelangt nicht in die .apienv-Datei**.
- Aktivieren Sie **{{apiClient.env.production}}** bei einer Produktionsumgebung: Die App fragt nach, bevor sie POST, PUT, PATCH und DELETE sendet.
- Empfangene Cookies werden je Umgebung getrennt gehalten; Sie sehen oder löschen sie unter **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiCookies}}**.

### Sammlungen und Verlauf

Eine Sammlung ist ein Ordner mit den Anfragen und der **.apicol**-Datei, die die gemeinsame Autorisierung und die gemeinsamen Variablen enthält. In der Seitenleiste zeigt der Abschnitt **{{apiClient.col.section}}** die Sammlungen Ihrer geöffneten Ordner; mit der rechten Maustaste legen Sie Anfragen und Ordner an und wählen **{{apiClient.col.run}}**, **{{apiClient.col.export}}**, **{{apiClient.col.document}}** (erzeugt die Dokumentation der Sammlung) und **{{apiClient.col.settings}}**.

Der **{{apiClient.history.section}}** (auch unter **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiHistory}}**) listet die zuletzt gesendeten Anfragen auf, und Sie können ihn jederzeit leeren.

### Importieren, exportieren und Code erzeugen

- **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiImport}}** übernimmt Anfragen aus curl, Postman, OpenAPI/Swagger, Insomnia, HAR und .http-Dateien. Klicken Sie auf **{{apiClient.import.analyze}}**, um zu sehen, was importiert wird, und wählen Sie **{{apiClient.import.asCollection}}** oder **{{apiClient.import.openInTabs}}**. Auch das Einfügen eines curl-Befehls in die URL bietet den Import an.
- **{{apiClient.col.export}}** speichert die Sammlung als Postman, OpenAPI, HAR, .http oder curl. Werte geheimer Variablen werden nie exportiert.
- Die Schaltfläche **{{apiClient.code}}** öffnet **{{apiClient.codegen.title}}** und zeigt die Anfrage in mehreren Sprachen, bereit zum Kopieren.

### Eine Sammlung ausführen

Wählen Sie bei **{{apiClient.col.run}}** die Anfragen, die Umgebung, die Anzahl der Durchläufe und die Pause dazwischen. Eine Datendatei (CSV oder JSON) wiederholt die Ausführung mit den Werten jeder Zeile, und **{{apiClient.runner.stopOnFailure}}** hält beim ersten Fehler an. Klicken Sie auf **{{apiClient.runner.start}}**: Das Ergebnis öffnet sich als Bericht (**.apirun**) mit Summen, Zeiten und den Tests jeder Anfrage. Mit **{{apiClient.report.export}}** speichern Sie den Bericht als JUnit XML, HTML oder Markdown.

### GraphQL

Wählen Sie unter **{{apiClient.body.type}}** GraphQL, um die **{{apiClient.graphql.query}}** und die **{{apiClient.graphql.variables}}** zu schreiben. Mit **{{apiClient.graphql.loadSchema}}** liest die App das Schema des Servers, zeigt die Dokumentation der Typen und bietet die Autovervollständigung an.

Ist die gewählte Operation eine **subscription**, erscheint die Schaltfläche **{{apiClient.graphql.subscribe}}**: Die App öffnet einen WebSocket (Protokoll graphql-transport-ws) zur Adresse der Anfrage und zeigt die empfangenen Ereignisse unter dem Editor an. Klicken Sie auf **{{apiClient.mock.stop}}**, um sie zu beenden.

### SOAP und WSDL

Wählen Sie unter **{{apiClient.body.type}}** SOAP, die **{{apiClient.soap.version}}** (1.1 oder 1.2) und die SOAPAction; **{{apiClient.soap.template}}** fügt einen leeren Umschlag ein. Um Anfragen aus einem Dienst zu erzeugen, verwenden Sie **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiImport}}** mit der WSDL-Datei: Jede Operation wird zu einer Anfrage mit Beispielumschlag. In Tests und Extraktionen liest das Ziel XPath XML-Antworten (zum Beispiel <code>//*[local-name()='Ergebnis']</code>).

### WebSocket

Mit **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiWebSocket}}** legen Sie eine Verbindung an (Datei **.apiws**). Geben Sie die **{{apiClient.ws.url}}** (ws:// oder wss://), die Header und die Subprotokolle ein und klicken Sie auf **{{apiClient.ws.connect}}**. Schreiben Sie die Nachricht (Text, JSON oder Binär in Base64) und senden Sie sie mit **Strg+Eingabe**. Das **{{apiClient.ws.log}}** zeigt gesendete und empfangene Nachrichten mit Uhrzeit und Größe; es lässt sich filtern, anhalten und leeren. Mit **{{apiClient.ws.saveMessage}}** bewahren Sie häufig gesendete Nachrichten auf.

### Mock-Server

Ein Mock-Server antwortet anstelle der echten API mit Antworten, die Sie bereits kennen. Klicken Sie in der Antwort einer gespeicherten Anfrage auf **{{apiClient.response.saveExample}}**: Die App legt das Beispiel neben der Anfrage ab. Wählen Sie dann per Rechtsklick auf die Sammlung **{{apiClient.col.mock}}** (oder **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiMock}}**). Die Routen stammen aus den gespeicherten Beispielen oder aus einer OpenAPI-Datei; passen Sie Status und Verzögerung jeder Route an und klicken Sie auf **{{apiClient.mock.start}}**. Der Server antwortet nur auf diesem Computer, außer Sie aktivieren **{{apiClient.mock.lan}}**, und beendet sich nach 8 Stunden ohne Aufrufe selbst.

### gRPC

Mit **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiGrpc}}** legen Sie einen Aufruf an (Datei **.apigrpc**). Geben Sie die **{{apiClient.grpc.address}}** ein, aktivieren Sie **{{apiClient.grpc.tls}}**, falls der Server es verlangt, und wählen Sie die **{{apiClient.grpc.source}}**: **{{apiClient.grpc.source.reflection}}** oder **{{apiClient.grpc.source.proto}}**. Klicken Sie auf **{{apiClient.grpc.load}}**, wählen Sie Dienst und Methode und beginnen Sie die JSON-Nachricht mit **{{apiClient.grpc.useTemplate}}**. Einfache Aufrufe und Server-Streaming verwenden **{{apiClient.grpc.invoke}}**; bei Client- oder bidirektionalem Streaming nutzen Sie **{{apiClient.grpc.start}}**, **{{apiClient.grpc.send}}** und **{{apiClient.grpc.end}}**. Nachrichten, Metadaten und Status erscheinen in der Ereignisliste.

### Monitore

Ein Monitor wiederholt die Ausführung einer Sammlung alle paar Minuten und meldet per Systembenachrichtigung, wenn etwas fehlschlägt (und erneut, wenn es wieder klappt). Wählen Sie per Rechtsklick auf die Sammlung **{{apiClient.col.monitor}}** (oder **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiMonitor}}**), legen Sie Intervall, Umgebung und Anfragen fest und speichern Sie. Das Diagramm zeigt die Dauer jeder Ausführung, Fehler in Rot; **{{apiClient.monitor.runNow}}** startet sofort. Monitore laufen nur bei geöffneter App und setzen beim nächsten Öffnen von selbst fort.

### Skripte

Auf der Registerkarte **{{apiClient.tab.tests}}** gibt es unter den Assertions zwei optionale JavaScript-Skripte: **{{apiClient.scripts.pre}}** (kann URL, Header und Body ändern) und **{{apiClient.scripts.post}}** (kann die Antwort mit <code>test</code> und <code>expect</code> prüfen und Werte mit <code>env.set</code> speichern). Der Alias <code>pm</code> unterstützt die Grundlagen von Postman-Skripten. Die Skripte laufen isoliert, ohne Netzwerk, Dateien oder Zugriff auf den Computer, mit Zeit- und Speicherlimit; was sie mit <code>console.log</code> ausgeben, erscheint im Block **{{apiClient.scripts.console}}** der Antwort.

Skripte, die Sie nicht selbst geschrieben haben (importiert oder von anderen erhalten), laufen nicht von selbst: Die Anfrage zeigt einen Hinweis mit **{{apiClient.scripts.trustCollection}}**. Das Vertrauen gilt nur auf diesem Computer und entfällt, wenn sich die Skripte ändern.

### KI im API-Client

Im Antwortbereich bittet **{{ai.api.explain}}** den Assistenten, die Antwort zu erklären, und **{{ai.api.suggestTests}}** schlägt Assertions für die Registerkarte **{{apiClient.tab.tests}}** vor. Per Rechtsklick auf eine Sammlung schreibt **{{ai.api.document}}** deren Dokumentation. Authentifizierungs-Header und geheime Werte werden nicht an das Modell gesendet.

In Skripten stellt <code>pm.sendRequest</code> Hilfsanfragen (zum Beispiel, um ein Token zu holen), mit denselben Regeln für Geheimnisse wie normale Anfragen und höchstens 10 pro Skript.

### Sicherheit

- Alle Anfragen gehen von Ihrem eigenen Computer aus, über die App; nichts läuft über unsere Server.
- Passwörter, Tokens und geheime Werte liegen im Tresor des Betriebssystems (verschlüsselt). Hat das System keinen Tresor, bleiben sie nur im Arbeitsspeicher und gehen beim Schließen der App verloren.
- Diese Werte gelangen **nie** in Dateien (.apireq, .apienv, .apicol), Exporte, erzeugten Code, Protokolle oder die Cloud. Auch Verlauf und Cookies bleiben nur auf diesem Computer.
- Nur gespeicherte Antworten und Berichte einer Sammlung können mit der Cloud synchronisiert werden, und nur wenn Sie **{{apiClient.col.syncResponses}}** einschalten.

## 9. In Dateien suchen

![Suchbereich mit nach Dateien gruppierten Ergebnissen](img/s06-search.png)

Öffnen Sie einen Ordner und wählen Sie **{{menu.search}} → {{menu.search.findInFiles}}** (**Ctrl+Shift+F**). Der untere Bereich öffnet sich.

1. Geben Sie den Text ein und klicken Sie auf **{{search.run}}** (oder drücken Sie die Eingabetaste).
2. Verfeinern Sie die Suche mit den drei Schaltflächen daneben: **{{search.caseSensitive}}**, **{{search.wholeWord}}** und **{{search.regex}}**.
3. Um die Dateien einzugrenzen, schreiben Sie einen Filter, etwa `*.md, docs/**`.
4. Die Ergebnisse erscheinen nach Dateien gruppiert, mit Zeile und Spalte. Klicken Sie auf ein Ergebnis, um die Datei zu öffnen und die Fundstelle zu markieren.

Zum Ersetzen geben Sie den neuen Text im Ersetzungsfeld ein und klicken auf **{{search.replaceAll}}**. Entfernen Sie das Häkchen bei Dateien, die sich nicht ändern sollen. Die Anwendung bittet um Bestätigung, denn **das Ersetzen wird direkt in die Dateien geschrieben und lässt sich im Editor nicht rückgängig machen**. Geöffnete Dateien mit nicht gespeicherten Änderungen werden übersprungen, damit keine Arbeit verloren geht.

Die Suche durchsucht keine Ordner wie `node_modules` und `.git` und auch keine Binärdateien oder Dateien über 5 MB. Sie zeigt höchstens 5.000 Treffer auf einmal.

### Mehrfach ersetzen, Gehe zu und Symbole

- **{{menu.search.multiReplace}}** (**Strg+Shift+H**) wendet eine Liste von Regeln der Reihe nach auf das Dokument (oder nur auf die Auswahl) an, jede mit Text oder regulärem Ausdruck, Groß-/Kleinschreibung und ganzem Wort. **{{multiReplace.count}}** zeigt, wie viele Ersetzungen jede Regel vornimmt, bevor Sie **{{multiReplace.replaceAll}}** verwenden, und ein einziges Strg+Z macht alles rückgängig.
- **{{menu.search.findNext}}** (**F3**) und **{{menu.search.findPrevious}}** (**Shift+F3**) wiederholen die letzte Suche.
- **{{menu.search.goTo}}** (**Strg+Alt+G**) springt zu einer Zeile und Spalte (`120:5`) oder zu einer Zeichenposition.
- Unter **{{menu.search.symbols}}** listet **{{menu.symbols.find}}** (**Strg+T**) Funktionen, Klassen und Überschriften auf; **{{menu.symbols.definition}}** (**F12**) und **{{menu.symbols.references}}** (**Shift+F12**) nutzen bei TypeScript und JavaScript den Editor selbst und bei anderen Sprachen die geöffneten Dokumente und den mit **{{menu.symbols.index}}** erstellten Index.

### Codeanalyse und der Bereich Probleme

![Bereich Probleme mit den Warnungen aus der Analyse einer CSV-Datei](img/s38-problems.png)

**{{menu.tools}} → {{menu.tools.codeAnalysis}} → {{menu.lint.document}}** (**Strg+Alt+L**) prüft die Syntax von JSON, XML und CSV, die Diagnosen des Editors (TypeScript, JavaScript, CSS und HTML), Leerzeichen am Zeilenende, gemischte Einrückung und TODO-Kommentare. **{{menu.lint.project}}** analysiert alle Dateien des geöffneten Ordners. Die Ergebnisse stehen im Bereich **{{bottom.problems}}** neben der Suche, mit Filtern nach Schweregrad und Text; klicken Sie auf einen Eintrag, um dorthin zu springen, oder verwenden Sie **Alt+F8** und **Alt+Shift+F8**. **{{menu.lint.config}}** schaltet jede Regel ein oder aus.

## 10. Sprache, Kodierung und Zeilenenden

![Menü Kodierung](img/s09-menu-encoding.png)

- **{{menu.language}}:** Die Anwendung wählt die Sprache anhand der Dateiendung und nutzt Farben, damit der Text leichter lesbar ist. Um die Sprache eines Dokuments zu ändern, öffnen Sie das Menü und wählen eine andere.

![Menü Sprache](img/s10-menu-language.png)

- **{{menu.encoding}}:** Die ersten fünf Optionen (**UTF-8**, **{{menu.encoding.utf8bom}}**, **ANSI**, **{{menu.encoding.ucs2be}}** und **{{menu.encoding.ucs2le}}**) lesen die Datei in dieser Kodierung neu ein, um Umlaute einer falsch geöffneten Datei zu korrigieren; die markierte ist die aktuelle Kodierung. Dateien ohne BOM, die kein gültiges UTF-8 sind, öffnen als **ANSI** (Windows-1252). Die Optionen **In … konvertieren** behalten den Text und ändern die Kodierung beim nächsten Speichern; Zeichen, die es in ANSI nicht gibt, werden zu „?“ (die App warnt vorher). Wählen Sie außerdem Zeilenenden nach **Windows (CRLF)**, **Unix (LF)** oder **Mac (CR)**. Eine Umwandlung markiert das Dokument als geändert; zum Wirksamwerden genügt Speichern.
  - **{{menu.encoding.autoFormat}}** (Alt+Shift+F) entfernt doppelte Leerzeichen aus dem Dokument (die Einrückung der Zeilen bleibt) und formatiert es im Standardstil der Sprache: Python wie Python (PEP 8), C und C++ im LLVM-Stil, Java im Google-Stil, C# im Microsoft-Stil, Go mit gofmt sowie JavaScript, TypeScript, JSON, CSS, HTML, Markdown, YAML, PHP und XML mit Prettier; außerdem Lua, Shell und SQL. Funktioniert ohne Internet. Bei Sprachen ohne Formatierer (Rust, PowerShell, Batch, LaTeX, INI, TOML und Text) werden nur die doppelten Leerzeichen entfernt; die Statusleiste weist darauf hin. Bei einem Syntaxfehler zeigt ein Fenster die betroffene Zeile.
  - Fehlt in Python die Einrückung, wird sie abgeleitet: Nach einer Zeile, die mit `:` endet, öffnet der Block eine Ebene; `if`-, `for`-, `while`-, `try`- und `with`-Blöcke umfassen die nächste Zeile; der Rumpf eines `def` reicht bis zu einer Leerzeile oder einem `return`. Prüfen Sie das Ergebnis, denn in Python ändert die Einrückung, was das Programm tut. Anführungszeichen bleiben, wie Sie sie geschrieben haben. Achtung: Auch doppelte Leerzeichen in Texten zwischen Anführungszeichen werden entfernt. Ctrl+Z macht alles auf einmal rückgängig.
  - **{{menu.encoding.url}}** (Alt+Shift+E) kodiert den markierten Text im Format von Webadressen (`meine Seite` wird zu `meine%20Seite`); ist der Text bereits kodiert, wird er dekodiert. Bei einer vollständigen Adresse (`https://…`) bleiben die Trennzeichen `: / ? & = #` erhalten.

Kodierung und Zeilenenden werden in der Statusleiste angezeigt.

## 11. Snippets und Makros

![Fenster „Snippets“](img/s12-snippets.png)

**Snippets** sind fertige Textbausteine. Öffnen Sie **{{menu.tools}} → {{menu.tools.snippets}}**. Einige bringt die Anwendung schon mit: `data`, `hora`, `codigo`, `tarefa`, `tabela`, `link` und `cabecalho`. Zum Verwenden geben Sie das Kürzel im Editor ein und wählen den Vorschlag aus (oder drücken Ctrl+Leertaste), oder Sie klicken im Fenster auf **{{snippets.insert}}**. Ein eigenes Snippet legen Sie mit **{{snippets.new}}** an: Vergeben Sie Name, Kürzel und Text. Im Text markieren `$1` und `${2:Standard}` die Stellen, an denen der Cursor anhält, und `$0` ist die Endposition. Die mitgelieferten Snippets lassen sich nicht bearbeiten, aber duplizieren.

![Fenster „Makros“](img/s13-macros.png)

**Makros** wiederholen eine Abfolge, die Sie ausgeführt haben. Mit **Ctrl+Shift+R** starten Sie die Aufzeichnung, schreiben oder bearbeiten, was Sie möchten, und beenden sie mit **Ctrl+Shift+R**. Danach führt **Ctrl+Shift+M** die letzte Aufzeichnung aus. Unter **{{menu.tools}} → {{menu.tools.macroSubmenu}} → {{menu.tools.macros}}** legen Sie fest, wie oft sie wiederholt wird, und können das Makro unter einem Namen speichern. Aufgezeichnet werden eingegebener Text, eingefügter Text, die Pfeiltasten, Pos1, Ende, Rücktaste, Entf, Tab, die Eingabetaste und Menübefehle. Mausklicks und Ctrl+Z werden nicht aufgezeichnet.

## 12. Versionskontrolle (Git, GitHub und GitLab)

![Bereich Versionskontrolle mit einer geänderten Datei und der Commit-Nachricht](img/s28-git-panel.png)

Die Anwendung arbeitet mit dem auf dem Computer installierten Git. Öffnen Sie den Projektordner (**{{menu.file}} → {{menu.file.openFolder}}**): Ist er ein Git-Repository, zeigt der Bereich **{{sidebar.git}}** der Seitenleiste den aktuellen branch, die geänderten Dateien und das Feld für die Commit-Nachricht, und die Fußzeile zeigt den branch und die Anzahl der Änderungen (ein Klick darauf zeigt den Bereich). Alles Lokale funktioniert ohne Internet, und die Anwendung fragt das Repository nicht ständig ab: Der Bereich wird nach jeder Operation, beim Speichern einer Datei des Repositorys oder mit der Schaltfläche **{{sidebar.refresh}}** aktualisiert.

![Untermenü Werkzeuge → Git verwenden](img/s29-git-menu.png)

### Git

Die Befehle finden Sie unter **{{menu.tools}} → {{menu.tools.git}}**:

- **{{menu.git.init}}**, **{{menu.git.clone}}** und **{{menu.git.open}}** starten ein Repository: im geöffneten Ordner (oder in einem gewählten), über eine HTTPS- oder SSH-Adresse oder in einem Ordner, der bereits ein Repository ist.
- Im Bereich **{{sidebar.git}}** erscheinen die Dateien unter **{{git.group.staged}}**, **{{git.group.changes}}** und **{{git.group.untracked}}**. Die Schaltflächen jeder Zeile fügen zur Staging-Area hinzu (+), nehmen sie wieder heraus (−) oder verwerfen die Änderungen; ein Klick auf den Namen zeigt die Unterschiede. Verwerfen fragt immer nach einer Bestätigung, weil es sich nicht rückgängig machen lässt.
- Schreiben Sie die Nachricht und klicken Sie auf **{{git.action.commit}}** (oder drücken Sie **Ctrl+Enter** im Feld). **{{git.amend}}** ersetzt den letzten Commit.
- **{{menu.git.branches}}** erstellt, wechselt und löscht branches; **{{menu.git.history}}** zeigt die Commits und die Unterschiede jedes einzelnen; **{{menu.git.compare}}** vergleicht zwei Commits, branches oder tags.
- **{{menu.git.fetch}}**, **{{menu.git.pull}}** und **{{menu.git.push}}** synchronisieren mit dem Remote (auch über die Schaltflächen im Titel des Bereichs). Lange Operationen lassen sich abbrechen.
- **{{menu.git.stash}}** legt Änderungen für später beiseite, und **{{menu.git.tags}}** erstellt tags (mit optionalem Senden an den Remote).
- Bei einem merge-Konflikt listet der Bereich die Dateien auf: Öffnen Sie sie und lösen Sie die markierten Stellen, oder behalten Sie **{{git.conflicts.ours}}** oder **{{git.conflicts.theirs}}**, markieren Sie die Datei als gelöst und führen Sie den Commit aus; **{{git.conflicts.abort}}** macht den merge rückgängig.
- **{{menu.git.settings}}** legt Name, E-Mail und weitere Optionen für das Repository oder global fest (die globale Konfiguration fragt nach einer Bestätigung) und erlaubt die Wahl einer anderen Git-Programmdatei.

Ist Git nicht installiert, zeigt der Bereich **{{git.install.title}}**: Unter Windows wird der winget-Befehl in das Terminal der Anwendung eingegeben (oder die offizielle Download-Seite geöffnet); unter Linux der Befehl der Paketverwaltung der Distribution (apt, dnf, pacman oder zypper). Der Befehl wird nicht von selbst ausgeführt: Prüfen Sie ihn, drücken Sie Enter und anschließend **{{git.install.recheck}}**.

### GitHub

Unter **{{menu.tools}} → {{menu.tools.github}}** verbindet **{{menu.github.connect}}** die Anwendung über die GitHub App mit Ihrem Konto: Die Anwendung zeigt einen Code, Sie öffnen github.com/login/device, melden sich am Konto an und geben den Code ein. Das Passwort läuft nie durch die Anwendung, und der Zugriff wird im Passwort-Tresor des Systems gespeichert (ohne Tresor nur bis zum Schließen der Anwendung). **{{menu.github.disconnect}}** beendet die Verbindung. Die Client ID der GitHub App finden Sie unter **{{menu.github.settings}}**.

Nach der Verbindung bietet dasselbe Menü:

- **{{menu.github.repositories}}**: Ihre Repositorys zum Klonen oder zum Öffnen im Browser. **{{menu.github.createRepository}}** erstellt ein Repository und veröffentlicht darin den aktuellen branch, wenn der geöffnete Ordner ein Repository ohne Remote ist.
- **{{menu.github.pullRequests}}** und **{{menu.github.issues}}** des geöffneten Repositorys: auflisten, erstellen, kommentieren, schließen und wieder öffnen.
- **{{menu.github.releases}}**: die releases und die Dateien jedes einzelnen. Das Erstellen und Löschen von releases erfordert Schreibrechte für das Repository.
- **{{menu.github.actions}}**: die workflows und ihre Ausführungen; ein manueller workflow kann ausgeführt werden (mit Bestätigung).

Maintainer und Administratoren des Repositorys können in den releases außerdem **{{github.installers.title}}** nutzen: Die Anwendung startet die Installer-workflows für Windows und Linux für den gewählten tag, verfolgt die Ausführungen und prüft die Dateien mit den Prüfsummen. Die Dateien des release werden nur ersetzt, wenn alles gelingt; bei einem Fehler bleiben die aktuellen erhalten.

### GitLab

![GitLab-Fenster mit der Pipeline eines Projekts, ihren Jobs und dem Protokoll eines Jobs](img/s46-gitlab.png)

Unter **{{menu.tools}} → {{menu.tools.gitlab}}** zeigt **{{menu.gitlab.connect}}** die Instanzen: GitLab.com ist bereits eingetragen, und **{{gitlab.instance.add}}** fügt eine GitLab-Self-Managed-Instanz hinzu (Name, https-Adresse und die Application ID einer auf der Instanz angelegten OAuth-Anwendung). Die Verbindung nutzt den Gerätecode, wenn die Instanz ihn anbietet, oder die Autorisierungsseite im Browser; das Token liegt im Kennworttresor des Systems und wird nur vom Hauptprozess verwendet (beim Klonen nur im Header der Git-Anfrage, nie in `.git/config`). http-Adressen werden nur mit **{{gitlab.instance.allowHttp}}** akzeptiert, in Testnetzen.

Nach der Verbindung bieten die Registerkarten des Fensters:

- **{{menu.gitlab.projects}}**: durchsucht die Projekte, auf die Sie Zugriff haben, zum Klonen oder um das Projekt der anderen Registerkarten zu wählen (bei einem geöffneten Ordner mit GitLab-Remote wird es automatisch gewählt).
- **{{menu.gitlab.mergeRequests}}** und **{{menu.gitlab.issues}}**: auflisten, erstellen, kommentieren, genehmigen, zusammenführen (mit Bestätigung), schließen und wieder öffnen.
- **{{menu.gitlab.releases}}**: die Releases des Projekts; Erstellen und Löschen (mit Bestätigung) erfordert Entwicklerrechte.
- **{{menu.gitlab.pipelines}}**: die Pipelines, ihre Jobs und das Protokoll eines Jobs; manuelle Jobs wiederholen, abbrechen oder starten und eine Pipeline ausführen (mit Bestätigung).

## 13. Dateiübertragung (FTP, FTPS und SFTP)

![Bereich Dateiübertragung, verbunden mit einem SFTP-Server, mit einer zum Bearbeiten geöffneten Remote-Datei](img/s33-transfer-panel.png)

Die App lädt Dateien auf **SFTP**- (SSH), **FTPS**- (FTP über TLS, explizit oder implizit) und **FTP**-Server hoch und von dort herunter. Die Befehle stehen unter **{{menu.tools}} → {{menu.tools.transfer}}**; bei der ersten Verwendung erscheint der Bereich **{{sidebar.transfer}}** in der Seitenleiste (mit dem X entfernen, über **{{menu.view}} → {{menu.view.sidebarAreas}}** zurückholen). Die App verbindet sich nur, wenn Sie es verlangen, und fragt den Server nie regelmäßig ab.

### Verbindungen

**{{menu.transfer.connections}}** listet die gespeicherten Verbindungen; **{{transfer.connections.new}}** öffnet das Formular: Name, Protokoll, Host, Port, Benutzername, Authentifizierung (Passwort oder bei SFTP ein privater Schlüssel mit optionaler Passphrase), anfänglicher Remote-Ordner, lokaler Standardordner, Zeitlimit und gleichzeitige Übertragungen. **{{transfer.form.test}}** prüft die Angaben, ohne das Fenster zu schließen.

- Passwort und privater Schlüssel liegen im Passwortspeicher des Systems (mit **{{transfer.form.remember}}**) oder nur bis zum Schließen der App; sie gelangen nie in die Verbindungsdatei, in die Cloud oder in die Protokolle. Ohne gespeichertes Passwort fragt die App beim Verbinden.
- **SFTP**: Bei der ersten Verbindung zeigt die App den Fingerabdruck des Serverschlüssels und fragt, ob Sie ihm vertrauen. Ändert sich der Schlüssel später, wird die Verbindung blockiert; ist die Änderung legitim, verwenden Sie **{{transfer.form.forgetIdentity}}** im Formular.
- **FTPS**: Das Zertifikat wird normal geprüft. Ist es nicht vertrauenswürdig (z. B. selbstsigniert), zeigt die App die Zertifikatsdaten, und Sie können genau dieses Zertifikat akzeptieren; ändert es sich, wird die Verbindung blockiert.
- **FTP** ist unverschlüsselt: Benutzername, Passwort und Dateien gehen im Klartext über das Netzwerk. Das Formular warnt davor, und bei der ersten Verbindung jeder Sitzung fragt die App nach. Verwenden Sie besser SFTP oder FTPS.

**{{menu.transfer.connect}}** verbindet die aktuelle Verbindung (oder zeigt die Liste), **{{menu.transfer.disconnect}}** trennt sie. Eine untätige Verbindung schließt sich nach einigen Minuten selbst und öffnet sich beim nächsten Vorgang wieder.

### Durchsuchen, hochladen und herunterladen

Verbunden zeigt der Bereich in der Seitenleiste den Remote-Ordner: Doppelklick öffnet einen Ordner; das Kontextmenü bietet Zum Bearbeiten öffnen, Herunterladen, Umbenennen und Löschen (Löschen fragt nach). Die Schaltflächen im Titel legen Ordner an und laden Dateien in den angezeigten Ordner hoch.

![Übertragungsmanager mit dem Computer links, dem Server rechts und der Warteschlange unten](img/s34-transfer-manager.png)

**{{menu.transfer.manager}}** zeigt **{{transfer.manager.local}}** und **{{transfer.manager.remote}}** nebeneinander: Dateien oder Ordner auswählen (Strg+Klick für mehrere) und **{{transfer.manager.send}}** oder **{{transfer.manager.receive}}** verwenden. Im Menü gibt es außerdem **{{menu.transfer.uploadCurrent}}**, **{{menu.transfer.uploadFiles}}** und **{{menu.transfer.downloadFiles}}**, im Kontextmenü des Tabs **{{transfer.doc.uploadTo}}** / **{{transfer.doc.uploadToLast}}**.

Übertragungen kommen in eine Warteschlange mit Fortschritt, Geschwindigkeit und einer Schaltfläche zum Abbrechen; das Abbrechen einer Übertragung hält weder die anderen noch das Durchsuchen an. Existiert das Ziel bereits, fragt die App vor dem Ersetzen. Downloads werden in eine temporäre Datei geschrieben und erhalten ihren endgültigen Namen erst am Ende. **{{menu.transfer.settings}}** legt fest, wie viele Übertragungen gleichzeitig laufen, wie viele abgeschlossene in der Liste bleiben und nach wie vielen Minuten eine untätige Verbindung schließt.

### Dateien auf dem Server bearbeiten

**{{transfer.remote.openEdit}}** (oder ein Doppelklick auf eine Datei) lädt eine Arbeitskopie herunter und öffnet sie im Editor; die Statusleiste zeigt Server und Remote-Pfad. **Speichern schreibt nur auf den Computer**: Die Statusleiste zeigt **{{transfer.remoteEdit.unpublished}}**, bis Sie **{{transfer.doc.publish}}** verwenden (in der Statusleiste, im Kontextmenü des Tabs oder Editors oder über **{{menu.transfer.uploadCurrent}}**). Vor dem Veröffentlichen prüft die App, ob sich die Datei seit dem Öffnen auf dem Server geändert hat; falls ja, wählen Sie zwischen **{{transfer.conflict.compare}}**, **{{transfer.conflict.download}}** und **{{transfer.conflict.overwrite}}**. **{{transfer.doc.refresh}}** und **{{transfer.doc.compare}}** stehen ebenfalls im Kontextmenü des Tabs.

## 14. Konto und Cloud-Dateien

![Erster Zugriff: Serveradresse](img/s16a-account-server.png)

Mit einem Konto speichern Sie Dateien in der Cloud und öffnen sie auf anderen Computern. Öffnen Sie das Menü **{{menu.preferences}}**.

1. **Serveradresse:** Geben Sie beim ersten Mal die Adresse ein, die Ihnen Ihr Unternehmen oder Ihr Administrator mitgeteilt hat. Sie beginnt mit `https://`.
2. **Konto erstellen:** Klicken Sie auf **{{account.link.register}}**. Die App öffnet die Seite mit den Cloud-Tarifen auf der Website in derselben Sprache; wählen Sie einen Tarif (Gratuito oder kostenpflichtig) und tragen Sie E-Mail-Adresse, Namen und ein Passwort mit mindestens 10 Zeichen ein. Konten werden nicht in der App erstellt.

![Anmeldebildschirm](img/s16-account-login.png)

3. **Anmelden:** Verwenden Sie Ihre E-Mail-Adresse und Ihr Passwort. Wenn Sie das Passwort vergessen haben, klicken Sie auf **{{account.link.forgot}}**: Sie erhalten einen Code per E-Mail und können ein neues Passwort festlegen.

![Benutzerprofil](img/s18-account-profile.png)

4. **Profil:** Öffnen Sie unter **{{menu.preferences}}** Ihr Profil, um den Namen oder das Passwort zu ändern oder sich abzumelden. Wenn Sie das Passwort ändern, müssen sich Ihre anderen Computer neu anmelden.

![Liste der Dateien in der Cloud](img/s17-cloud-open.png)

5. **In der Cloud speichern:** **{{menu.file}} → {{menu.file.saveCloud}}**. Wählen Sie den Pfad, zum Beispiel `arbeit/protokoll.md`.
6. **Aus der Cloud öffnen:** **{{menu.file}} → {{menu.file.openCloud}}** (Ctrl+Shift+O). Oben stehen die Anzahl Ihrer Dateien, ihre Gesamtgröße und die Grenzen Ihres Tarifs. Die Dateien sind wie in der Seitenleiste nach Ordnern sortiert, mit Version, Größe und Datum der letzten Änderung in Grau. Doppelklicken Sie auf eine Datei, um sie zu öffnen; ziehen Sie Dateien und Ordner in einen anderen Ordner (oder nach **{{cloud.root}}**), wie in der Seitenleiste, und nutzen Sie den Rechtsklick für **{{sidebar.rename}}**, **{{sidebar.folderColor}}** und **{{common.delete}}**. In einem aus der Cloud geöffneten Dokument speichert **Ctrl+S** wieder in der Cloud.

Hat sich die Datei seit der letzten Synchronisierung in der Cloud geändert, warnt die Anwendung und fragt, ob sie überschrieben werden soll. Jede Datei darf bis zu 10 MB groß sein. Hat Ihr System keinen Tresor für Anmeldedaten, weist die Anwendung darauf hin, dass Sie sich bei jedem Start neu anmelden müssen.

Solange Sie angemeldet sind, zeigt die Statusleiste links neben dem Cloud-Symbol, wie viele Dateien Sie speichern und wie viel Cloud-Speicher Sie belegen, in MB mit zwei Nachkommastellen (zum Beispiel `Dateien: 3   Speicher: 1.25 MB`). Jeder Wert wird bei 90 % der Grenze Ihres Tarifs orange und bei 100 % rot. Bei erreichter Dateigrenze nimmt die Cloud keine neuen Dateien an; bei erreichter Speichergrenze weder neue Dateien noch Änderungen, die den belegten Speicher vergrößern. In diesen Fällen erscheint der Hinweis **{{cloud.limit.title}}**, und nichts wird gespeichert; eine Datei zu aktualisieren, ohne sie zu vergrößern, bleibt möglich, und das Löschen von Dateien schafft wieder Platz. Gezählt werden alle Ihre Dateien in der Cloud und die Texte noch nicht gespeicherter Dokumente, die aufbewahrt werden, damit Sie an einem anderen Computer weiterarbeiten können. Der Wert ändert sich bei jedem Speichern oder Löschen. Eine unverändert geöffnete Cloud-Datei belegt keinen zusätzlichen Speicher; nur noch nicht gespeicherter Text wird aufbewahrt.

Wird dasselbe Dokument vor der Synchronisierung an zwei Computern geändert, behält jeder Computer seinen Text, und die andere Version öffnet sich in einem neuen Tab mit „(Konflikt – anderer Computer)“ im Namen, damit nichts verloren geht.

## 15. Sprachen

![Untermenü Einstellungen → Sprache von Meu Editor de Arquivos](img/s08-language-menu.png)

Die Anwendung gibt es auf **Deutsch, Spanisch, Französisch, Englisch, Portugiesisch (Brasilien) und Portugiesisch (Portugal)**. Sie startet in der Sprache Ihres Systems; gibt es dafür keine Übersetzung, startet sie auf Englisch. Zum Wechseln verwenden Sie **{{menu.preferences}} → {{menu.prefs.language}}**: Die Sprachen stehen in alphabetischer Reihenfolge, die aktuelle ist markiert. Der Wechsel wirkt sofort und wird für das nächste Mal gespeichert. Dieses Handbuch öffnet sich in der gerade verwendeten Sprache.

### Eine neue Sprache installieren

![Fenster „Sprachen“](img/s70-languages.png)

Weitere Sprachen können von der Website der Anwendung heruntergeladen werden. Unter **{{menu.preferences}} → {{menu.prefs.language}} → {{menu.prefs.installLanguage}}** zeigt das Fenster **{{languages.title}}** die installierten und die auf der Website verfügbaren Sprachen. **{{languages.install}}** lädt das Paket herunter, prüft seine Integrität und stellt die Oberfläche sofort auf die neue Sprache um; **{{languages.update}}** erscheint, wenn die Website eine neuere Version anbietet. Jedes Paket enthält die Texte der Oberfläche und das übersetzte Handbuch. **{{languages.uninstall}}** entfernt das Paket; war es in Gebrauch, wechselt die Anwendung zur Systemsprache oder, falls es dafür keine Übersetzung gibt, zu Englisch. Texte, die in einem Paket fehlen, erscheinen in seiner Basissprache (meist Englisch).

## 16. Einstellungen

![Menü Einstellungen](img/s28-menu-preferences.png)

Das Menü **{{menu.preferences}}** fasst die Einstellungen der App und das Cloud-Konto zusammen. Jede Änderung gilt sofort und bleibt für das nächste Mal gespeichert.

### Einstellungen

![Fenster Einstellungen](img/s29-preferences.png)

Unter **{{menu.preferences}} → {{menu.prefs.preferences}}**:

- **{{prefs.language}}:** die Sprache der App (dieselbe wie unter **{{menu.preferences}} → {{menu.prefs.language}}**).
- **{{prefs.statusBar}}:** Aktivieren Sie **{{prefs.statusBar.hide}}**, um die Statusleiste auszublenden (wie **{{menu.view}} → {{menu.view.statusBar}}**).
- **{{prefs.iconColor}}:** die Farbe der Symbole in der Symbolleiste.
- **{{prefs.dir}}:** der Ordner, in dem die Fenster Öffnen und Speichern beginnen. **{{prefs.dir.document}}** nutzt den Ordner des aktuellen Dokuments; **{{prefs.dir.remember}}** kehrt zum zuletzt genutzten Ordner zurück; **{{prefs.dir.custom}}** nutzt immer den mit **{{prefs.dir.choose}}** gewählten Ordner.
- **{{prefs.recent}}:** wie viele Dateien unter Zuletzt geöffnet erscheinen (0 bis 20).
- **{{prefs.autocomplete}}:** Deaktivieren Sie sie, damit der Code-Editor weder Wörter vorschlägt noch Ihre Eingabe vervollständigt.

### Stileinstellungen

![Fenster Stileinstellungen](img/s30-styles.png)

Unter **{{menu.preferences}} → {{menu.prefs.styles}}** wählen Sie die Schrift- und Hintergrundfarbe des Editors (48 Farben, oder **{{styles.default}}**, um dem hellen oder dunklen Design zu folgen), die Schriftart (die auf dem Computer installierten), die Schriftgröße (8 bis 28) und die Farben der Tabs: nicht ausgewählt und ausgewählt. Das Beispielfeld zeigt das Ergebnis. **{{styles.reset}}** stellt alles wieder her.

### Tastenkürzel zuordnen

![Fenster Tastenkürzel zuordnen](img/s31-keymap.png)

**{{menu.preferences}} → {{menu.prefs.keymap}}** listet alle Befehle, die ein Tastenkürzel haben können, auch die, die noch keines haben.

1. Suchen Sie den Befehl im Suchfeld nach Name oder Tastenkürzel.
2. Klicken Sie auf das Tastenkürzel (oder auf **{{keymap.none}}**) und drücken Sie die neuen Tasten. **Esc** bricht ab.
3. Gehören die Tasten schon einem anderen Befehl, warnt die App: **{{keymap.replace}}** gibt das Tastenkürzel diesem Befehl.

Das **×** entfernt das Tastenkürzel, der Kreispfeil stellt das Standardkürzel wieder her. **{{keymap.resetAll}}** macht alle Änderungen rückgängig. Menüs, Hinweise der Symbolleiste und das Fenster der Tastenkürzel zeigen immer die aktuellen Tastenkürzel.

## 17. Tastenkürzel

![Fenster „Tastenkürzel“](img/s14-shortcuts.png)

Die Liste sehen Sie auch in der Anwendung unter **{{menu.help}} → {{menu.help.shortcuts}}**; ein Tastenkürzel ändern Sie unter **{{menu.preferences}} → {{menu.prefs.keymap}}**. Die Standard-Tastenkürzel:

{{shortcuts}}

## 18. Häufige Fragen

**Ich habe die Anwendung ohne Speichern geschlossen. Ist mein Text weg?**
Nein. Nicht gespeicherter Text wird automatisch gesichert und kommt zurück, wenn Sie die Anwendung wieder öffnen.

**Warum wird Markdown formatiert geöffnet und ich kann nichts eintippen?**
Das ist der Lesemodus. Klicken Sie auf **{{toolbar.editText}}** (oder Ctrl+Shift+E), um zu bearbeiten.

**Mein JSON zeigt einen Fehler, lässt sich aber in einem anderen Programm öffnen.**
Der Viewer hält sich strikt an den JSON-Standard: Ein überzähliges Komma am Ende, Kommentare und einfache Anführungszeichen sind nicht erlaubt. Mit der Schaltfläche beim Fehler gelangen Sie direkt zur Fehlerstelle.

**Die Datei ist groß und lässt sich nicht öffnen.**
Die Grenze liegt bei 50 MB pro Datei.

**Ich kann mich nicht anmelden oder nicht in der Cloud speichern.**
Prüfen Sie die Serveradresse und Ihre Internetverbindung. Wenn die Meldung besagt, dass die Sitzung abgelaufen ist, melden Sie sich erneut an.

**Wie sehe ich die Version der Anwendung?**
Unter **{{menu.help}} → {{menu.help.about}}**.

## 19. Über das Programm und Support

![Fenster „Über“](img/s15-about.png)

![Menü Hilfe](img/s19-menu-help.png)

**Meu Editor de Arquivos** wurde von Diego Mendes Rodrigues entwickelt. Der Eintrag **{{menu.help.support}}** im Menü Hilfe ist in dieser Version noch nicht verfügbar.
