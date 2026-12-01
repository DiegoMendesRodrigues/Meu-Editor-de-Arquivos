# Meu Editor de Arquivos — Gebruikershandleiding

Versie {{version}}

## 1. Welkom

**Meu Editor de Arquivos** is een lichte editor voor iedereen die werkt met tekst, notities, scripts, configuratiebestanden, logbestanden en code. Het programma draait op Windows 11, Debian 12 en 13 en Ubuntu 22.04 of nieuwer, en heeft voor het bewerken **geen internetverbinding nodig**.

Dit vindt u erin:

- tabbladen voor meerdere bestanden tegelijk, met automatisch herstel van wat u hebt getypt;
- Markdown die **opgemaakt** opent, met een knop om de tekst te bewerken;
- een **JSON-viewer** waarmee u delen van het bestand kunt openen en sluiten;
- zoeken en vervangen in één bestand of in een hele map;
- syntaxiskleuren voor tientallen talen, snippets en macro's;
- een gebruikersaccount om bestanden in de cloud te bewaren en op andere computers te openen;
- een interface in zes talen.

## 2. De schermindeling

![Hoofdscherm met een geopende map en een Markdown-document](img/s01-main.png)

1. **Menubalk** (bovenaan): {{menu.file}}, {{menu.edit}}, {{menu.search}}, {{menu.view}}, {{menu.encoding}}, {{menu.language}}, {{menu.tools}}, {{menu.preferences}} en {{menu.help}}.
2. **Bovenbalk**: direct onder de menu's, met de opdrachten van het programma. Standaard is dit het **{{menu.view.topBarRibbon}}**, met tabbladen; de andere optie is de balk **{{menu.view.topBarSimple}}**, die de pictogrammen toont die bij het type van het geopende document passen (zie de sectie hieronder). De balk kunt u verbergen via **{{menu.view}} → {{menu.view.toolbar}}**. Rechts staat de knop waarmee u wisselt tussen weergeven en bewerken.
3. **Zijbalk** (links): bovenaan kiest een lijst welk programmagebied wordt getoond — **{{sidebar.area.files}}** (geopende documenten, de verkenner voor de geopende map en, met een account, de cloud), **{{sidebar.area.api}}**, **{{sidebar.area.git}}** en **{{sidebar.area.transfer}}** — en de pijl ernaast verbergt de zijbalk. Als de zijbalk verborgen is, toont de pijl aan de linkerrand hem weer; **Ctrl+Shift+B** doet hetzelfde.
4. **Tabbladen**: elk document heeft een eigen tabblad. Een stip (●) naast de naam betekent dat er wijzigingen zijn die nog niet naar het bestand zijn geschreven. **Ctrl+Tab** gaat naar het volgende tabblad en **Ctrl+Shift+Tab** terug naar het vorige.
5. **Bewerkingsgebied**: waar u leest en schrijft.
6. **Onderste paneel**: toont de resultaten van het zoeken in bestanden. Het opent vanzelf wanneer u zoekt.
7. **Statusbalk** (onderaan): regel en kolom van de cursor, bestandsgrootte, codering, type regeleinde en de taal van het document.

### Bovenbalk: lint of eenvoudige balk

![Lint op het tabblad {{ribbon.tab.home}}, met de opmaakgroep van een Markdown-document](img/s39-ribbon.png)

Het **{{menu.view.topBarRibbon}}** bundelt vrijwel alle functies van het programma in tabbladen: **{{ribbon.tab.home}}**, **{{ribbon.tab.insert}}**, **{{ribbon.tab.edit}}**, **{{ribbon.tab.search}}**, **{{ribbon.tab.view}}**, **{{ribbon.tab.data}}**, **{{ribbon.tab.code}}** en **{{ribbon.tab.integrations}}**. Elk tabblad heeft groepen met hun naam eronder; de grote knoppen zijn het meest gebruikt en knoppen met een pijl openen een lijst. Houd de aanwijzer boven een knop om de volledige naam en de sneltoets te zien.

Sommige tabbladen verschijnen alleen wanneer ze van toepassing zijn op het actieve document en worden blauw gemarkeerd: **{{ribbon.tab.markdown}}**, **{{ribbon.tab.json}}**, **{{ribbon.tab.csv}}**, **{{ribbon.tab.api}}**, **{{ribbon.tab.hex}}**, **{{ribbon.tab.html}}** en **{{ribbon.tab.remote}}** (een bestand dat vanaf een server in Overdrachten is geopend).

![Contextueel tabblad {{ribbon.tab.csv}} van het lint](img/s40-ribbon-csv.png)

Op het tabblad **{{ribbon.tab.api}}** werken **{{apiRun.send}}**, **{{apiRun.cancel}}** en **{{apiRun.code}}** op de geopende aanvraag, WebSocket-verbinding of gRPC-aanroep, net als Ctrl+Enter en Esc in het bijbehorende scherm (bij WebSocket maakt {{apiRun.send}} verbinding en verstuurt het daarna het bericht; {{apiRun.cancel}} verbreekt de verbinding). De menu's volgen dezelfde regels als de balk: wat in de ene niet beschikbaar is, is dat ook in de andere niet.

Sommige onderdelen zijn alleen beschikbaar wanneer ze op het document van toepassing zijn: **{{ribbon.group.html}}** (in {{ribbon.tab.insert}}) alleen in HTML; **{{ribbon.group.align}}** in tekst, code, configuratie, SQL, CSV, LaTeX en Markdown; in **{{ribbon.group.bookmarks}}** alleen **{{menu.bookmarks.toggle}}** zolang er geen bladwijzer is; **{{ribbon.group.symbols}}** alleen in talen met symbolen (functies, klassen...); **{{ribbon.group.json}}** en **{{ribbon.group.xml}}** (in {{ribbon.tab.data}}) alleen in JSON- en XML-documenten, of in tekst waarvan de inhoud op JSON of XML lijkt (een .txt die begint met { of [, of met <).

In smalle vensters wordt het lint stapsgewijs kleiner: kleine knoppen verliezen hun tekst, daarna worden grote knoppen klein en ten slotte veranderen de groepen rechts in een knop met de lijst met opdrachten. Om ruimte te besparen dubbelklikt u op een tabblad, drukt u op **Ctrl+F1** of gebruikt u de pijl in de rechterhoek: het lint wordt ingeklapt tot alleen de tabbladen en een klik op een tabblad opent het paneel boven de editor. Uw keuze wordt onthouden.

Via **{{menu.view}} → {{menu.view.topBar}}** (of via **{{menu.preferences}} → {{prefs.title}}**) kunt u overschakelen op de balk **{{menu.view.topBarSimple}}**: alleen pictogrammen, op één regel. Die begint altijd met nieuw, openen, opslaan, alles opslaan, ongedaan maken, opnieuw, zoeken en vervangen, gevolgd door de pictogrammen voor het type van het geopende document: opmaak voor Markdown, JSON-hulpmiddelen, CSV-hulpmiddelen, codehulpmiddelen, XML, HTML enzovoort. Wat niet in het venster past, gaat naar de knop **⋯** ({{bar.more}}).

![Eenvoudige balk met de pictogrammen van een Markdown-document](img/s41-simple-bar.png)

Via **{{menu.view}} → {{menu.view.topBar}} → {{menu.view.customizeBar}}** kiest u de pictogrammen per documenttype: kies het type, voeg pictogrammen toe of verwijder ze met de pijlen, wijzig de volgorde en voeg scheidingslijnen toe. **{{customizeBar.restore}}** herstelt de oorspronkelijke lijst van dat type.

![Venster {{customizeBar.title}}](img/s42-customize-bar.png)

## 3. Bestanden maken en openen

![De knop Nieuw met de pijl die de documenttypen toont](img/s02-new-menu.png)

- **Nieuw document:** klik op **{{toolbar.new}}** of druk op **Ctrl+N**. Een nieuw document is Markdown (.md). Klik op de **pijl naast de knop** om een ander type te maken: de meest gebruikte staan in het menu zelf en de andere in de secties {{newGroup.code}}, {{newGroup.scripts}}, {{newGroup.web}} en {{newGroup.data}}. Het menu **{{menu.file}}** heeft dezelfde opties: **{{menu.file.newMd}}**, **{{menu.file.newTxt}}** en de submenu's **Nieuw - {{newGroup.code}}**, **Nieuw - {{newGroup.scripts}}**, **Nieuw - {{newGroup.web}}**, **Nieuw - {{newGroup.data}}** en **Nieuw - {{newGroup.api}}**.
- **Bestanden openen:** **{{menu.file}} → {{menu.file.open}}** of **Ctrl+O**. U kunt meerdere bestanden tegelijk kiezen. De limiet is 50 MB per bestand.
- **Een map openen:** **{{menu.file}} → {{menu.file.openFolder}}** of **Ctrl+Shift+K**. De map verschijnt in de verkenner in de zijbalk en met een klik op een bestand opent u het. Gebruik **{{menu.file.closeFolder}}** om de map te sluiten.
- **Recente bestanden:** **{{menu.file}} → {{menu.file.recent}}**, direct onder **{{menu.file.open}}**, toont de laatste bestanden die u hebt gebruikt (hoeveel, stelt u in via **{{menu.preferences}} → {{menu.prefs.preferences}}**). Klik op een bestand om het opnieuw te openen; **{{sidebar.clearList}}** maakt de lijst leeg.

![Submenu Bestand → Recente bestanden](img/s36-menu-recent.png)

Als een ander programma een bestand wijzigt dat u hebt geopend, laadt het programma het zelf opnieuw. Als u in dat document eigen wijzigingen hebt die nog niet zijn opgeslagen, vraagt het eerst wat u wilt. Als het bestand wordt verwijderd of verplaatst, wordt de tabnaam rood en doorgehaald.

![Menu Bestand](img/s07-menu-file.png)

### Indelen vanuit de zijbalk

Klik met de rechtermuisknop op een map of bestand in de zijbalk, op de computer of in de cloud:

- **{{sidebar.rename}}** (mappen en bestanden): opent het venster **{{rename.folderTitle}}** of **{{rename.fileTitle}}** met de huidige naam. Typ de nieuwe naam en klik op **{{rename.submit}}**. De naam mag niet leeg zijn of de tekens `\ / : * ? " < > |` bevatten. Geopende tabbladen van dat bestand, of van de bestanden in de map, gaan over op de nieuwe naam.
- **{{sidebar.folderColor}}** (mappen): opent het venster **{{folderColor.title}}** met twaalf kleuren, waarvan de huidige is geselecteerd. Kies een andere en klik op **{{folderColor.submit}}**. Kleuren worden op deze computer bewaard.
- **{{common.delete}}** (mappen): alleen beschikbaar wanneer de map leeg is.

De map die in de verkenner is geopend, kunt u hier niet hernoemen of verwijderen.

Elk bestand heeft een pictogram voor zijn type: documenten (.md, .txt, .tex), logbestanden, programmeren, scripts, web, gegevens en configuratie (dezelfde secties als de knop **+**) en een algemeen pictogram voor de rest.

De zijbalk toont één programmagebied tegelijk: kies het in de lijst bovenaan (**{{sidebar.area.files}}**, **{{sidebar.area.api}}**, **{{sidebar.area.git}}** en, na het eerste gebruik, **{{sidebar.area.transfer}}**). Uw keuze wordt op deze computer opgeslagen en de opdrachten in **{{menu.tools}}** (API-client, Git, Overdrachten) schakelen het gebied voor u om. De secties van elk gebied ({{sidebar.openDocs}}, {{sidebar.explorer}}, de secties van de API-client en de overige) hebben links van de naam een driehoekje: klik erop, of op de naam, om de sectie uit te vouwen of in te klappen. Om de volgorde te wijzigen sleept u de sectienaam omhoog of omlaag (met het toetsenbord Alt+↑ en Alt+↓ terwijl de naam de focus heeft). De volgorde en de ingeklapte secties worden op deze computer opgeslagen. Om een sectie uit de zijbalk te verwijderen klikt u op de X rechts van de naam, of schakelt u hem uit via **{{menu.view}} → {{menu.view.sidebarAreas}}**, in het submenu van het gebied; selecteer hem opnieuw om hem terug te zetten op zijn plaats.

![Submenu Beeld → Zijbalkgebieden, met de secties van het gebied Bestanden](img/s35-sidebar-areas.png)

## 4. Opslaan en tijdelijke documenten

- **{{menu.file.save}}** (**Ctrl+S**) schrijft het document naar zijn bestand. Bij een nieuw document vraagt het programma om een naam en een locatie.
- **{{menu.file.saveAs}}** (**Ctrl+Alt+S**) schrijft een kopie onder een andere naam of op een andere plek.
- **{{menu.file.saveAll}}** (**Ctrl+Shift+S**) schrijft elk document met wijzigingen.
- **{{menu.file.reopenClosed}}** (**Ctrl+Shift+T**) opent het laatste bestand dat u met Ctrl+W hebt gesloten opnieuw.

**U verliest niets van wat u hebt getypt.** Enkele seconden na elke wijziging bewaart het programma automatisch alle geopende documenten, ook die nooit zijn opgeslagen. Dit werkt of u nu opslaat of niet.

Wanneer u **het programma sluit**, vraagt het niets en gooit het niets weg. De volgende keer dat u het opent, komen uw tabbladen, de map en de niet-opgeslagen tekst terug zoals ze waren. Sla op wanneer u naar het eigenlijke bestand wilt schrijven.

Wanneer u **een tabblad sluit** met wijzigingen, vraagt het programma of u wilt opslaan, niet opslaan of annuleren. Twee opmerkingen: de geschiedenis van ongedaan maken (Ctrl+Z) wordt niet bewaard tussen sessies en het automatisch herstel bewaart maximaal 100 MB aan niet-opgeslagen tekst.

### Afdrukken

**{{menu.file}} → {{menu.file.print}}** (**Ctrl+P**) opent het afdrukvenster van het systeem, waar u de printer (of een PDF), de pagina's, de afdrukstand en de marges kiest. Een Markdown-document in de opgemaakte weergave wordt opgemaakt afgedrukt, zoals op het scherm; andere documenten, en Markdown in de tekstbewerkingsmodus, worden afgedrukt met syntaxismarkering en regelnummers. Afdrukken gebruikt altijd het lichte thema, met de bestandsnaam bovenaan de eerste pagina en het paginanummer in de voettekst (bijvoorbeeld 2 / 5).

### Exporteren

**{{menu.file}} → {{menu.file.export}}** slaat het document op in een ander formaat: **{{menu.export.html}}**, **{{menu.export.rtf}}** (opent in Word en LibreOffice), **{{menu.export.pdf}}** en **{{menu.export.txt}}**. In het venster kiest u of u **{{export.syntax}}** en **{{export.lineNumbers}}** wilt; Markdown in de opgemaakte weergave wordt opgemaakt geëxporteerd. **{{menu.export.copyHtml}}** kopieert de gekleurde tekst zodat u die in een e-mail of document kunt plakken. Exporteren gebruikt altijd het lichte thema en heeft geen internet nodig.

## 5. Tekst bewerken

![Onzichtbare tekens: spaties, tabs en regeleinden](img/s11-invisibles.png)

Bewerkingsopdrachten staan in **{{menu.edit}}** en weergaveopties in **{{menu.view}}**.

- **Ongedaan maken en opnieuw:** Ctrl+Z en Ctrl+Y.
- **Zoeken en vervangen** in het document: Ctrl+F en Ctrl+H. Om naar een regel te gaan, gebruikt u Ctrl+G.
- **Meerdere cursors:** houd Ctrl ingedrukt en klik waar u nog een cursor wilt.
- **{{menu.edit.columnSelection}}:** houd Shift+Ctrl ingedrukt en sleep met de muis om meerdere regels in dezelfde kolom te bewerken.
- **Regels:** Ctrl+D dupliceert de regel (of de selectie); Ctrl+L verwijdert de regel; Ctrl+Shift+↑ en Ctrl+Shift+↓ (of Alt+↑ en Alt+↓) verplaatsen de regel; Ctrl+Q (of Ctrl+/) zet de regel of het blok in of uit commentaar; Tab en Shift+Tab laten inspringen en uitspringen.
- **Hoofdletters en kleine letters:** Ctrl+U zet de selectie om naar kleine letters en Ctrl+Shift+U naar HOOFDLETTERS.
- **Tekstgrootte:** Ctrl + muiswiel (of Ctrl++ en Ctrl+-) zoomt de tekst in of uit.
- **{{menu.edit.lines}}:** {{menu.edit.splitLines}} (Ctrl+I, breekt lange regels af op 80 kolommen; in Markdown is Ctrl+I nog steeds cursief), {{menu.edit.joinLines}} (Ctrl+J), {{menu.edit.moveLineUp}} (Ctrl+Shift+↑), {{menu.edit.moveLineDown}} (Ctrl+Shift+↓), {{menu.edit.insertLineAbove}} (Ctrl+Alt+Enter), {{menu.edit.insertLineBelow}} (Ctrl+Alt+Shift+Enter), {{menu.edit.sortAsc}} (F9), {{menu.edit.sortDesc}} (Shift+F9), {{menu.edit.removeDuplicates}} (Alt+Shift+D), {{menu.edit.removeEmpty}} (Alt+Shift+L), {{menu.edit.removeEmptyBlank}} en {{menu.edit.trimWhitespace}}. Als er niets is geselecteerd, geldt het verwijderen van lege regels voor het hele document.
- **{{menu.edit.indentation}}:** {{menu.edit.indentSpaces}} en de tabgrootte (2, 4 of 8 kolommen).
- **{{menu.view.invisibles}} (Alt+Shift+V):** toont spaties (·), tabs (→) en het einde van elke regel (¶). Ideaal om overbodige spaties te vinden.
- **{{menu.view.wordWrap}}** (Alt+Z) en **{{menu.view.foldAll}} / {{menu.view.unfoldAll}}** helpen bij het lezen van lange bestanden.
- **{{menu.view.toolbar}}**, **{{menu.view.statusBar}}** en **{{menu.view.minimap}}** tonen of verbergen de werkbalk, de statusbalk en de minimap (de verkleinde weergave van het document rechts van de editor). Uw keuze wordt bewaard.
- **Lettergrootte:** Ctrl++ maakt de tekst groter, Ctrl+- kleiner en Ctrl+0 herstelt de standaardgrootte.
- **Inspringing:** kies in **{{menu.edit}}** tussen spaties en tabs en de grootte (2, 4 of 8 kolommen).
- **{{menu.view.fullScreen}}** (F11, in **{{menu.view}}**): toont alleen het document, over het hele scherm. Druk nogmaals op F11, of klik op de knop in de rechterbovenhoek, om te sluiten.
- **{{menu.view.toggleTheme}}** (in **{{menu.preferences}}**, direct onder **{{menu.prefs.styles}}**): wisselt tussen de lichte en de donkere modus. Zolang u niets kiest, volgt het programma het thema van het besturingssysteem; uw keuze wordt voor de volgende keer onthouden.

Uw weergavevoorkeuren worden voor de volgende keer onthouden. De eigen teksten van de editor, zoals het zoekvenster (Ctrl+F) en het opdrachtenpalet (F1), verschijnen in het Engels.

![Het programma in de donkere modus](img/s22-dark-mode.png)

### Hoofdletters, witruimte en regeleinden

![Menu Bewerken met het submenu Hoofdlettergebruik geopend](img/s20-menu-edit.png)

Aan het einde van het menu **{{menu.edit}}** staan drie submenu's:

- **{{menu.edit.eol}}:** zet de regeleinden van het document om naar het formaat Windows (CRLF), Unix (LF) of Mac (CR). Een conversie markeert het document als gewijzigd; sla het op om het van kracht te laten worden.
- **{{menu.edit.case}}:** kies met geselecteerde tekst {{menu.edit.caseUpper}} (Ctrl+Shift+U), {{menu.edit.caseLower}} (Ctrl+U), {{menu.edit.caseTitle}} (Alt+U, een hoofdletter aan het begin van elk woord), {{menu.edit.caseSentence}} (Ctrl+Alt+U, alleen de eerste letter van elke zin wordt een hoofdletter) of de "gemengde" varianten, {{menu.edit.caseTitleBlend}} (Alt+Shift+U) en {{menu.edit.caseSentenceBlend}} (Ctrl+Alt+Shift+U), die alleen de beginletters een hoofdletter geven en de andere letters laten zoals ze zijn (afkortingen zoals API blijven in hoofdletters).
- **{{menu.edit.spaces}}:** {{menu.edit.trimRight}}, {{menu.edit.trimLeft}} en {{menu.edit.trimBoth}} (Alt+Shift+T) gelden voor de regel van de cursor (of voor de geselecteerde regels). {{menu.edit.collapseSpaces}} (Alt+Shift+W) vervangt in het hele document twee of meer opeenvolgende spaties door één, zonder de inspringing aan het begin van regels aan te raken.

### MD5, SHA-1, SHA-256 en SHA-512

![Venster dat de SHA-256 van een tekst genereert](img/s21-hash.png)

In **{{menu.tools}} → {{menu.tools.hashSubmenu}}** heeft elk algoritme twee opties:

- **{{menu.tools.hashGenerate}}:** opent een venster; typ of plak de tekst en het resultaat verschijnt meteen eronder. **{{hash.copy}}** zet het resultaat op het klembord.
- **{{menu.tools.hashSelection}}:** berekent het resultaat uit de in het document geselecteerde tekst en zet het op het klembord, klaar om te plakken. In de statusbalk verschijnt een melding.

### Selectie en kolommen

In **{{menu.edit}} → {{menu.edit.selectionColumns}}**:

- **{{menu.edit.columnEditor}}** (**Ctrl+Alt+K**) werkt op het geselecteerde rechthoekige blok (met **Alt+Shift** en de muis, of **Alt+Shift+C**): het voegt tekst in of vervangt tekst op elke regel, verwijdert het blok, voegt een voor- of achtervoegsel toe en nummert de regels met een beginwaarde, een stap en voorloopnullen.
- **{{menu.edit.splitSelection}}** plaatst een cursor op elke regel van de selectie; **{{menu.edit.cursorAbove}}** en **{{menu.edit.cursorBelow}}** voegen cursors toe.
- **{{menu.edit.selectOccurrences}}** en **{{menu.edit.nextOccurrence}}** selecteren de andere voorkomens van het woord, zodat u ze allemaal tegelijk kunt bewerken.

### Uitlijning en scheidingstekens

**{{menu.edit}} → {{menu.edit.alignment}}** lijnt de geselecteerde regels uit: **{{menu.align.equals}}** lijnt toewijzingen (`=`, `+=`, `:=`) uit zonder ze met vergelijkingen te verwarren; **{{menu.align.separator}}** gebruikt het eerste voorkomen van een teken dat u kiest; **{{menu.align.delimiters}}** bouwt kolommen bij elk voorkomen, zoals in een tabel; **{{menu.align.left}}**, **{{menu.align.right}}** en **{{menu.align.remove}}** completeren het menu.

In **{{menu.edit}} → {{menu.edit.brackets}}** springt **{{menu.brackets.match}}** tussen `(` en `)`, `[` en `]`, `{` en `}`; **{{menu.brackets.selectInside}}** (**Ctrl+Alt+B**) selecteert wat ertussen staat; **{{menu.brackets.remove}}** verwijdert het dichtstbijzijnde paar; en items zoals **{{menu.brackets.wrapParentheses}}** omsluiten de selectie. Scheidingstekens binnen tekenreeksen tussen aanhalingstekens en in commentaar worden genegeerd.

### HTML invoegen

In HTML-, PHP- en sjabloondocumenten (Handlebars, Twig, Razor, Liquid) bouwt **{{menu.edit}} → {{menu.edit.html}}** in een klein venster koppelingen, afbeeldingen, tabellen, lijsten, koppen en andere elementen, al ingesprongen zoals de huidige regel. De geselecteerde tekst komt binnen in het element. Adressen met `javascript:` en `vbscript:` worden geweigerd.

### HTML weergeven

![HTML-pagina met de code links en het voorbeeld rechts](img/s44-html-preview.png)

Met een actief **.html**- of **.htm**-document toont **{{menu.view}} → {{menu.view.htmlPreview}}** (**Ctrl+Shift+V**) de pagina naast de code. Het voorbeeld volgt wat u typt (**{{htmlPreview.auto}}**, met een korte vertraging die u kunt aanpassen in **{{menu.preferences}} → {{prefs.title}}**); als dit is uitgeschakeld, meldt het paneel wanneer het verouderd is en werkt **{{menu.view.htmlRefresh}}** het meteen bij. **{{menu.view.htmlSplit}}** wisselt tussen code en pagina naast elkaar en alleen de pagina. Dezelfde opdracht sluit het voorbeeld.

De pagina draait geïsoleerd van het programma. CSS, afbeeldingen en lettertypen met relatieve paden worden geladen vanuit de map van het document (of vanuit de in de verkenner geopende map die het bevat); niets daarbuiten wordt gelezen, en de balk onderaan het paneel telt de bronnen die niet zijn gevonden of zijn geblokkeerd. Internetbronnen worden geblokkeerd: wanneer de pagina er een gebruikt, biedt het paneel **{{htmlPreview.allowRemote}}** aan (alleen afbeeldingen, stijlen, lettertypen en media, en alleen totdat u het voorbeeld sluit). Een document dat nog niet is opgeslagen, toont alleen zijn eigen HTML.

Standaard worden scripts niet uitgevoerd. **{{menu.view.htmlInteractive}}** schakelt het JavaScript van de pagina in, met een permanente waarschuwingsstrook en de knop **{{htmlPreview.backToSafe}}**; zelfs dan kan de pagina het internet, uw bestanden of het programma niet bereiken. Gebruik deze modus alleen met pagina's die u vertrouwt.

### Grote bestanden

![Logbestand van 1 miljoen regels geopend als groot bestand, met zoeken in het hele bestand](img/s43-large-file.png)

Bestanden tot **4 GB** openen zonder dat het programma vastloopt:

- **10 tot 50 MB — {{large.status.light}}:** het hele document blijft in de editor en kan gewoon worden bewerkt; minimap, inklappen, spellingcontrole en opgemaakte weergave worden uitgeschakeld om de editor snel te houden.
- **50 MB tot 4 GB — {{large.status.large}}:** de tekst wordt in delen geladen (enkele MB tegelijk) en in dezelfde editor bewerkt, met syntaxismarkering, meerdere cursors en kolomselectie. Regelnummers zijn die van het bestand. Voorbij het geladen deel scrollen, de pijltoetsen op de eerste of laatste regel gebruiken, **Ctrl+Home**/**Ctrl+End** of de positiebalk rechts laadt het aangrenzende deel. Terwijl het bestand wordt geïndexeerd (de statusbalk toont de voortgang), is het alleen-lezen.

In een groot bestand openen **Ctrl+F** en **Ctrl+H** de balk **{{large.find.find}}**: volgende en vorige (**Enter**, **Shift+Enter**, **F3**), en **{{large.find.all}}** en **{{large.find.replaceAll}}** doorlopen het hele bestand in een aparte taak, met voortgang en **{{large.op.cancel}}**. **Ctrl+G** gaat naar een willekeurige regel. Regeleinden omzetten, de codering wijzigen, **{{menu.tools.hashSubmenu}} → {{large.hashFile}}** en opslaan gelden ook voor het hele bestand; **{{menu.edit}} → {{large.undoAll}}** maakt een vervanging of conversie ongedaan. Bij het opslaan wordt eerst een tijdelijk bestand in dezelfde map geschreven en pas daarna het origineel vervangen; als een ander programma het bestand heeft gewijzigd, vraagt het programma eerst wat u wilt.

Hulpmiddelen die de hele tekst in het geheugen nodig hebben (opgemaakte weergave, JSON-boomstructuur, vergelijken, afdrukken, exporteren, opmaken en naar de cloud verzenden) zijn niet beschikbaar voor bestanden van meer dan 50 MB. Wijzigingen in een groot bestand worden niet in de sessie bewaard: bij het sluiten vraagt het programma of u ze wilt opslaan.

### Hexadecimale weergave

**{{menu.view}} → {{menu.view.hex}}** (**Ctrl+Alt+H**) toont de bytes van het opgeslagen bestand: offset, hexadecimale waarden en ASCII-tekens. Grote bestanden worden stuk voor stuk gelezen. Typ over de waarden om ze te wijzigen (**Tab** wisselt tussen de hexadecimale en de ASCII-kolom), zoek naar bytereeksen of tekst en ga naar een offset. Wijzigingen bereiken de schijf pas met **{{hex.save}}**; als een ander programma het bestand heeft gewijzigd, vraagt het programma eerst wat u wilt. **{{hex.backToText}}** keert terug naar de editor.

### Bestanden vergelijken

![Twee versies van een configuratiebestand naast elkaar vergeleken](img/s32-compare.png)

In **{{menu.view}} → {{menu.view.compare}} → {{menu.tools.compare}}** kiest u wat er aan elke kant komt: **{{compare.original}}** links en **{{compare.modified}}** rechts. Elke kant kan een geopend document zijn (met de huidige tekst, ook als die niet is opgeslagen) of een bestand van uw computer, gekozen met **{{compare.openFile}}**; als u twee bestanden tegelijk kiest, gaat elk naar één kant. Het gekozen bestand opent geen tabblad.

Verwijderde regels worden rood getoond en toegevoegde regels groen, met de gewijzigde delen binnen de regel gemarkeerd. Bovenaan toont het programma hoeveel verschillen het heeft gevonden (of dat de bestanden identiek zijn); de pijlen **{{compare.previous}}** en **{{compare.next}}** gaan van het ene verschil naar het volgende. **{{compare.swap}}** wisselt de kanten om, **{{compare.inline}}** toont alles in één paneel en **{{compare.ignoreWhitespace}}** telt inspringing en spaties aan het einde van regels niet meer mee. De vergelijking is alleen-lezen: om wijzigingen aan te brengen, bewerkt u het document.

**{{menu.view}} → {{menu.view.compare}}** heeft ook **{{menu.compare.withFile}}**, dat het huidige document vergelijkt met een bestand op uw computer, en **{{menu.compare.withSaved}}**, dat toont wat er sinds de laatste keer opslaan is gewijzigd. **{{compare.onlyChanges}}** verbergt de identieke delen. Zolang het venster open is, gaan **Alt+F5** en **Alt+Shift+F5** naar het volgende en vorige verschil.

### Terminal

In **{{menu.tools}} → {{menu.tools.openTerminal}}** (Ctrl+Shift+Y) opent een terminal direct onder het document, in uw persoonlijke map: PowerShell in Windows en uw shell (meestal bash) in Linux. Typ opdrachten en zie de resultaten daar meteen; het document blijft erboven geopend en u kunt de scheiding ertussen verslepen.

- Elke klik opent een nieuwe terminal in een eigen tabblad (Terminal 1, Terminal 2…). De **×** van het tabblad sluit de terminal; de opdracht `exit` doet dat ook.
- Met tekst geselecteerd in de terminal kopieert Ctrl+C die; zonder selectie onderbreekt Ctrl+C de lopende opdracht. Ctrl+V plakt.
- Zolang de cursor in de terminal staat, gaan toetsen naar de terminal (Ctrl+W, Ctrl+R…) in plaats van naar de sneltoetsen van het programma.
- Terminals komen niet terug wanneer u het programma de volgende keer opent.

### SSH/Telnet-console

In **{{menu.tools}} → {{menu.tools.sshConsole}}** (Ctrl+Shift+J) opent een console onder het document om via SSH op externe servers te werken. Klik op **{{remote.newConnection}}**, voer een naam, server, poort en gebruiker in en kies de verificatie: wachtwoord, persoonlijke sleutel (gekozen op de computer, met of zonder wachtzin) of SSH-agent. U kunt ook via een HTTP-, SOCKS4- of SOCKS5-proxy verbinden.

![SSH-console met een sessie geopend onder het document](img/s45-ssh-console.png)

- Bij de eerste verbinding met een server toont het programma de vingerafdruk van de sleutel en vraagt het of u die vertrouwt; als de sleutel later verandert, wordt de verbinding geblokkeerd (het kan een aanval zijn). Om een nieuwe sleutel bewust te accepteren, vergeet u de oude identiteit in **{{menu.remote.settings}}**.
- Zonder opgeslagen wachtwoord wordt er bij het verbinden naar gevraagd. Vink de optie om te onthouden aan om het in de beveiligde kluis van het systeem te bewaren; anders blijft het alleen in het geheugen totdat het programma wordt gesloten.
- **{{remote.newSession}}** opent een andere sessie in een eigen tabblad; **{{menu.remote.reconnect}}** heropent een verbroken sessie. Bij het plakken van meerdere regels wordt om bevestiging gevraagd voordat ze worden verzonden.
- **{{menu.remote.toggleLog}}** schrijft wat er op het scherm verschijnt naar een lokaal bestand (dat gevoelige gegevens kan bevatten, daarom is er de eerste keer een waarschuwing). De map en de bewaartermijn staan in de consoleinstellingen.
- **{{menu.remote.sftp}}** maakt (of hergebruikt) in Overdrachten een SFTP-verbinding met dezelfde gegevens en opent de bestandsbeheerder van de server. Bestanden die daarmee zijn geopend, worden bij het opslaan (Ctrl+S) naar de server gestuurd, nadat is gecontroleerd of ze daar zijn gewijzigd.
- Telnet, dat niet versleuteld is, is standaard uitgeschakeld. Schakel het voor oude apparatuur in via **{{menu.remote.settings}}** (er is een bevestiging); het wachtwoord van een Telnet-verbinding wordt nooit opgeslagen.

### Spellingcontrole

![Onderstreept woord en de voorgestelde correcties](img/s11a-spelling.png)

In Markdown-, tekst- (.txt) en LaTeX-documenten worden woorden die niet in het woordenboek staan rood onderstreept. Code, koppelingen, adressen, afkortingen en tekst tussen backticks worden niet gecontroleerd, en log- en CSV-bestanden blijven buiten beschouwing.

- Plaats de cursor op het woord en druk op **Ctrl+.** (of klik met de rechtermuisknop en kies **{{spell.suggestions}}**) om de suggesties te zien. Kies er een om het woord te vervangen.
- **{{spell.addToDictionary}}** zorgt dat het woord vanaf dan wordt geaccepteerd, in alle talen.
- **{{menu.tools}} → {{menu.tools.spellCheck}}** (of **F7**) schakelt de controle in en uit.
- De controle gebruikt de interfacetaal. Om in een andere taal te controleren, kiest u een van de opties **{{spell.source}}: Deutsch**, **{{spell.source}}: English**… in **{{menu.tools}} → {{menu.tools.spellSubmenu}}** — er zijn woordenboeken voor Duits, Spaans, Frans, Engels, Braziliaans Portugees en Europees Portugees. **{{menu.tools.spellAuto}}** keert terug naar het volgen van de interface.

De woordenboeken worden met het programma meegeleverd, dus de controle werkt offline.

### AI-assistent (Ollama)

De **{{ai.title}}** gebruikt een AI-model dat op uw eigen computer draait via Ollama (ollama.com): er gaat niets het internet op. Open het paneel met **{{menu.tools}} → {{menu.tools.ai}}** of **Ctrl+Shift+I**. Als Ollama nog niet op de computer staat, begeleidt het paneel de installatie: in Windows downloadt **{{ai.install.button}}** het officiële installatieprogramma, controleert de digitale handtekening en opent het venster ervan zodat u de installatie kunt afronden; in Linux typt **{{ai.install.openTerminal}}** de officiële opdracht in de terminal van het programma zodat u die kunt nakijken en bevestigen (sudo is nodig). Als Ollama is gestopt, gebruikt u **{{ai.install.start}}**. Kies daarna een model in **{{ai.install.pullTitle}}** en volg het downloaden; **{{ai.install.delete}}** maakt ruimte vrij.

- Kies het model, typ uw vraag en bekijk het antwoord terwijl het wordt gegenereerd; **{{ai.stop}}** onderbreekt het en **{{ai.newChat}}** begint opnieuw.
- De **{{ai.quick.label}}** werken op de selectie (of het hele document): **{{ai.quick.explain}}**, **{{ai.quick.improve}}**, **{{ai.quick.fix}}**, **{{ai.quick.summarize}}**, **{{ai.quick.translate}}**, **{{ai.quick.document}}** en **{{ai.quick.tests}}**.
- Gebruik in de codeblokken van het antwoord **{{ai.code.copy}}**, **{{ai.code.insert}}** of **{{ai.code.replace}}**.
- Het gesprek blijft alleen in het geheugen en is weg wanneer u het programma sluit. Standaard praat de assistent alleen met een Ollama op deze computer.
## 6. Markdown

![Markdown-document in bewerkingsmodus, met de opmaakwerkbalk](img/s03-markdown-edit.png)

Markdown-bestanden (.md) openen **opgemaakt** en u kunt gewoon in de opgemaakte tekst blijven schrijven. De werkbalk past opmaak toe op de cursorpositie of de selectie: koppen, lijst met opsommingstekens, genummerde lijst, inspringen, **vet** (Ctrl+B), *cursief* (Ctrl+I), ~~doorhalen~~ (Ctrl+Shift+X), koppeling, tabel en opmaak wissen. Ctrl+Z en Ctrl+Y maken ongedaan en voeren opnieuw uit.

Om de Markdown-bron te zien en te bewerken, klikt u op **{{toolbar.editText}}** (of drukt u op **Ctrl+Shift+E**); om terug te gaan naar de opgemaakte tekst, klikt u op **{{toolbar.preview}}**. De opmaakwerkbalk werkt in beide modi.

Wanneer u de opgemaakte tekst bewerkt, wordt de Markdown in een standaardstijl herschreven (bijvoorbeeld lijsten met `-`). Documenten die HTML bevatten, zijn in deze modus alleen-lezen zodat de HTML niet verloren gaat: bewerk ze met **{{toolbar.editText}}**. Om een koppeling in de browser te openen, gebruikt u Ctrl+klik. Afbeeldingen verschijnen als een label met hun naam en hun adres blijft in het bestand bewaard.

## 7. JSON-bestanden

![Een JSON-bestand als boomstructuur, met één item geselecteerd](img/s04-json-tree.png)

.json-bestanden openen als een **boomstructuur**. Klik op de pijl van een item om dat deel te openen of te sluiten. Gebruik **{{menu.view.unfoldAll}}** en **{{menu.view.foldAll}}** om alles te openen of te sluiten. Wanneer u op een item klikt, toont de balk het pad en kunt u het **{{json.path}}** of de **{{json.value}}** kopiëren. Zeer grote lijsten worden stukje bij beetje getoond, met een knop om meer te tonen.

Klik op **{{toolbar.editText}}** om te bewerken. In de bewerkingsmodus ruimt de knop **{{toolbar.formatJson}}** (Shift+Alt+F) het bestand op.

![Foutmelding voor ongeldige JSON, met regel en kolom](img/s05-json-error.png)

Als het bestand een fout bevat, legt het programma het probleem uit en geeft het de regel en kolom. De knop **{{json.editGoToError}}** opent de editor precies bij de fout.

### JSON- en XML-hulpmiddelen

In **{{menu.tools}} → {{menu.tools.structured}}** maakt het submenu **JSON** de opmaak op (**Ctrl+Alt+J**), comprimeert het, sorteert sleutels, valideert (ook herhaalde sleutels) en valideert tegen een **JSON Schema** dat u kiest uit de geopende documenten of van schijf, zonder iets te downloaden. Het past ook escapen en ongedaan maken van escapen toe op tekst voor gebruik in een JSON-tekenreeks. Het submenu **XML** maakt de opmaak op (**Ctrl+Alt+X**), comprimeert, valideert en controleert de structuur (hoofdelement, aantallen, diepte en naamruimten). Externe entiteiten en DTD's worden nooit omgezet. Fouten verschijnen in het paneel **{{bottom.problems}}** en worden in de editor onderstreept.

### Tabelgegevens (CSV)

![SQL-query op een CSV-bestand, met het gegroepeerde resultaat](img/s37-csv-query.png)

In **{{menu.tools}} → {{menu.tools.tabular}}** detecteert **{{menu.csv.validate}}** (**Ctrl+Alt+V**) het scheidingsteken, controleert of elke regel evenveel velden heeft, wijst op niet-gesloten aanhalingstekens en lege of herhaalde kopteksten, en stelt het type van elke kolom voor. **{{menu.csv.query}}** bevraagt de gegevens met SQL (de tabel heet `data`) of door de query op te bouwen op het tabblad **{{csvQuery.tab.visual}}**: kolommen, filters, groepering, sortering en limiet. **Ctrl+Enter** voert de query uit en **{{csvQuery.toDocument}}** opent het resultaat in een nieuw tabblad.

## 8. API-client

![API-client met een verzonden aanvraag en het antwoord als boomstructuur](img/s23-api-request.png)

Met de API-client kunt u webservices (API's) testen: u bouwt een aanvraag, verstuurt die en controleert het antwoord zonder de editor te verlaten. Elke aanvraag is een **.apireq**-bestand dat u net als elk ander bestand kunt opslaan, kopiëren en onder versiebeheer brengen.

### Openen

- Druk op **Ctrl+Shift+A**, of gebruik **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiClient}}**.
- Of gebruik **{{menu.file}} → Nieuw - {{newGroup.api}} → .apireq ({{newType.apireq}})**.

Het document opent in de **{{apiClient.builder}}**. Om het bestand als tekst (JSON) te zien en te bewerken, klikt u op **{{toolbar.editText}}**.

### De aanvraag opbouwen

Kies de **{{apiClient.method}}** (GET, POST…) en typ het adres in **{{apiClient.url}}**. De details staan op tabbladen:

- **{{apiClient.tab.params}}**: de queryparameters. Wat u in de URL typt, verschijnt hier en omgekeerd.
- **{{apiClient.tab.auth}}**: hoe u zich bij de service identificeert (zie hieronder).
- **{{apiClient.tab.headers}}**: de headers van de aanvraag.
- **{{apiClient.tab.body}}**: de inhoud die u verstuurt. In **{{apiClient.body.type}}** kiest u JSON, XML, tekst, HTML, een formulier, een formulier met bestanden, een binair bestand, GraphQL, SOAP of geen body.
- **{{apiClient.tab.settings}}**: time-out, omleidingen, proxy, certificaten en **{{apiClient.settings.verifyTls}}**. Schakel de controle alleen uit in testomgevingen.

Gebruik in elk veld <code>&#123;&#123;naam&#125;&#125;</code> om een variabele uit de actieve omgeving in te voegen.

### Versturen en het antwoord lezen

Klik op **{{apiClient.send}}** of druk op **Ctrl+Enter**. Terwijl de aanvraag loopt, annuleert **Esc** die. De pijlknop ernaast biedt **{{apiClient.sendDownload}}**, dat de body rechtstreeks naar een bestand schrijft (handig voor grote of binaire antwoorden).

Het antwoord toont de status, tijd en grootte, met de tabbladen **{{apiClient.response.tab.body}}**, **{{apiClient.response.tab.headers}}**, **{{apiClient.response.tab.cookies}}**, **{{apiClient.response.tab.tests}}** en **{{apiClient.response.tab.timings}}**. De body kan worden getoond als **{{apiClient.response.view.tree}}** (om delen van de JSON te openen en te sluiten), **{{apiClient.response.view.pretty}}** of **{{apiClient.response.view.raw}}**. Gebruik **{{apiClient.response.saveResponse}}** om het antwoord in een .apiresp-bestand te bewaren en **{{apiClient.response.openBody}}** om het als gewoon document te bewerken.

### Autorisatie

Kies op het tabblad **{{apiClient.tab.auth}}** het **{{apiClient.auth.type}}**: API Key, Basic Auth, Bearer Token, OAuth 1.0 of OAuth 2.0. OAuth 2.0 biedt de stromen **{{apiClient.oauth.flow.authorizationCode}}**, **{{apiClient.oauth.flow.clientCredentials}}**, **{{apiClient.oauth.flow.deviceCode}}** en **{{apiClient.oauth.flow.password}}**; klik op **{{apiClient.oauth.getToken}}** en, indien nodig, opent de browser van het systeem zodat u toegang kunt autoriseren. Met **{{apiClient.auth.inherit}}** gebruikt de aanvraag de autorisatie die op de verzameling is ingesteld.

Gebruik voor wachtwoorden en tokens een geheime variabele (zie "Omgevingen en geheimen"): zo wordt de waarde nooit naar het aanvraagbestand geschreven.

### Tests en extracties

Op het tabblad **{{apiClient.tab.tests}}**:

- **{{apiClient.tests.assertions}}**: regels die bij elke verzending worden gecontroleerd, zoals "status is gelijk aan 200", "de body bevat een tekst" of "het JSONPath bestaat". Het resultaat verschijnt op het tabblad **{{apiClient.response.tab.tests}}** van het antwoord.
- **{{apiClient.tests.extractions}}**: bewaar een waarde uit het antwoord (bijvoorbeeld een token) in een omgevingsvariabele, om in de volgende aanvragen te gebruiken.

### Omgevingen en geheimen

![API-omgeving met een gewone en een geheime variabele](img/s24-api-environment.png)

Een omgeving groepeert variabelen, zoals het adres van de testserver en van productie. Gebruik **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiEnvironments}}** om er een te maken (een **.apienv**-bestand) en kies de actieve in de keuzelijst **{{apiClient.env.select}}**.

- Vink **{{apiClient.env.secret}}** aan bij gevoelige variabelen. De waarde wordt op deze computer versleuteld en **komt niet in het .apienv-bestand**.
- Vink **{{apiClient.env.production}}** aan bij een productieomgeving: het programma vraagt om bevestiging voordat POST, PUT, PATCH en DELETE worden verzonden.
- Ontvangen cookies worden per omgeving apart bewaard; bekijk of verwijder ze in **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiCookies}}**.

### Verzamelingen en geschiedenis

Een verzameling is een map met de aanvragen en het **.apicol**-bestand, dat de gedeelde autorisatie en variabelen bevat. In de zijbalk toont de sectie **{{apiClient.col.section}}** de verzamelingen in uw geopende mappen; klik met de rechtermuisknop om aanvragen en mappen te maken, **{{apiClient.col.run}}**, **{{apiClient.col.export}}**, **{{apiClient.col.document}}** (genereert de documentatie van de verzameling) en **{{apiClient.col.settings}}**.

De **{{apiClient.history.section}}** (ook onder **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiHistory}}**) toont de laatste aanvragen die u hebt verstuurd en u kunt de lijst wissen wanneer u wilt.

### Importeren, exporteren en code genereren

- **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiImport}}** haalt aanvragen binnen uit curl-, Postman-, OpenAPI/Swagger-, Insomnia-, HAR- en .http-bestanden. Klik op **{{apiClient.import.analyze}}** om te zien wat er wordt geïmporteerd en kies **{{apiClient.import.asCollection}}** of **{{apiClient.import.openInTabs}}**. Als u een curl-opdracht in de URL plakt, wordt ook aangeboden die te importeren.
- **{{apiClient.col.export}}** slaat de verzameling op als Postman, OpenAPI, HAR, .http of curl. Waarden van geheime variabelen worden nooit geëxporteerd.
- De knop **{{apiClient.code}}** opent **{{apiClient.codegen.title}}** en toont de aanvraag in verschillende talen, klaar om te kopiëren.

### Een verzameling uitvoeren

Kies in **{{apiClient.col.run}}** de aanvragen, de omgeving, het aantal iteraties en de vertraging ertussen. Een gegevensbestand (CSV of JSON) herhaalt de uitvoering met de waarden van elke rij en **{{apiClient.runner.stopOnFailure}}** stopt bij de eerste mislukking. Klik op **{{apiClient.runner.start}}**: het resultaat opent als een rapport (**.apirun**) met totalen, tijden en de tests van elke aanvraag. Met **{{apiClient.report.export}}** kan het rapport worden opgeslagen als JUnit XML, HTML of Markdown.

### GraphQL

Kies in **{{apiClient.body.type}}** GraphQL om de **{{apiClient.graphql.query}}** en de **{{apiClient.graphql.variables}}** te schrijven. Met **{{apiClient.graphql.loadSchema}}** leest het programma het schema van de server, toont het de documentatie van de typen en biedt het automatisch aanvullen.

Wanneer de geselecteerde bewerking een **subscription** is, verschijnt de knop **{{apiClient.graphql.subscribe}}**: het programma opent een WebSocket (protocol graphql-transport-ws) naar het adres van de aanvraag en toont de ontvangen gebeurtenissen onder de editor. Klik op **{{apiClient.mock.stop}}** om te stoppen.

### SOAP en WSDL

Kies in **{{apiClient.body.type}}** SOAP, de **{{apiClient.soap.version}}** (1.1 of 1.2) en de SOAPAction; **{{apiClient.soap.template}}** vult een lege envelop in. Om aanvragen vanuit een service te maken, gebruikt u **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiImport}}** met het WSDL-bestand: elke bewerking wordt een aanvraag met een voorbeeldenvelop. In tests en extracties leest het XPath-doel XML-antwoorden (bijvoorbeeld <code>//*[local-name()='Result']</code>).

### WebSocket

Gebruik **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiWebSocket}}** om een verbinding te maken (een **.apiws**-bestand). Typ de **{{apiClient.ws.url}}** (ws:// of wss://), de headers en de subprotocollen en klik op **{{apiClient.ws.connect}}**. Schrijf het bericht (tekst, JSON of binair base64) en verstuur het met **Ctrl+Enter**. Het **{{apiClient.ws.log}}** toont verzonden en ontvangen berichten met tijd en grootte; u kunt het filteren, pauzeren en wissen. Gebruik **{{apiClient.ws.saveMessage}}** om berichten te bewaren die u vaak verstuurt.

### Mockserver

Een mockserver antwoordt in plaats van de echte API, met antwoorden die u al kent. Klik in het antwoord van een opgeslagen aanvraag op **{{apiClient.response.saveExample}}**: het programma bewaart het voorbeeld naast de aanvraag. Klik daarna met de rechtermuisknop op de verzameling en kies **{{apiClient.col.mock}}** (of **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiMock}}**). Routes komen uit de opgeslagen voorbeelden of uit een OpenAPI-bestand; pas de status en vertraging van elke route aan en klik op **{{apiClient.mock.start}}**. De server antwoordt alleen op deze computer, tenzij u **{{apiClient.mock.lan}}** aanvinkt, en hij stopt vanzelf na 8 uur zonder aanroepen.

### gRPC

Gebruik **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiGrpc}}** om een aanroep te maken (een **.apigrpc**-bestand). Voer het **{{apiClient.grpc.address}}** in, vink **{{apiClient.grpc.tls}}** aan als de server dat vereist en kies de **{{apiClient.grpc.source}}**: **{{apiClient.grpc.source.reflection}}** of **{{apiClient.grpc.source.proto}}**. Klik op **{{apiClient.grpc.load}}**, kies de service en methode en gebruik **{{apiClient.grpc.useTemplate}}** om het JSON-bericht te beginnen. Unaire aanroepen en server-streaming gebruiken **{{apiClient.grpc.invoke}}**; voor client-streaming of bidirectionele streaming gebruikt u **{{apiClient.grpc.start}}**, **{{apiClient.grpc.send}}** en **{{apiClient.grpc.end}}**. Berichten, metadata en de status verschijnen in de gebeurtenissenlijst.

### Monitors

Een monitor herhaalt elke paar minuten een uitvoering van een verzameling en stuurt een systeemmelding wanneer er iets misgaat (en opnieuw wanneer het weer slaagt). Klik met de rechtermuisknop op de verzameling en kies **{{apiClient.col.monitor}}** (of **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiMonitor}}**), stel het interval, de omgeving en de aanvragen in en sla op. De grafiek toont de tijd van elke uitvoering, met mislukkingen in rood; **{{apiClient.monitor.runNow}}** voert hem meteen uit. Monitors draaien alleen zolang het programma geopend is en hervatten vanzelf wanneer u het opnieuw opent.

### Scripts

Op het tabblad **{{apiClient.tab.tests}}** staan onder de asserties twee optionele JavaScript-scripts: **{{apiClient.scripts.pre}}** (kan de URL, headers en body wijzigen) en **{{apiClient.scripts.post}}** (kan het antwoord controleren met <code>test</code> en <code>expect</code> en waarden bewaren met <code>env.set</code>). De alias <code>pm</code> accepteert de basis van Postman-scripts. Scripts draaien geïsoleerd, zonder netwerk, bestanden of toegang tot de computer, en met tijd- en geheugenlimieten; wat ze met <code>console.log</code> schrijven, verschijnt in het blok **{{apiClient.scripts.console}}** van het antwoord.

Scripts die u niet zelf hebt geschreven (geïmporteerd of van iemand anders ontvangen) draaien niet vanzelf: de aanvraag toont een melding met **{{apiClient.scripts.trustCollection}}**. Vertrouwen geldt alleen op deze computer en vervalt als de scripts veranderen.

### AI in de API-client

In het antwoordpaneel vraagt **{{ai.api.explain}}** de assistent het antwoord uit te leggen en stelt **{{ai.api.suggestTests}}** asserties voor het tabblad **{{apiClient.tab.tests}}** voor. Klik met de rechtermuisknop op een verzameling en kies **{{ai.api.document}}** om de documentatie ervan te schrijven. Authenticatieheaders en geheime waarden worden niet naar het model gestuurd.

In scripts doet <code>pm.sendRequest</code> hulpaanvragen (bijvoorbeeld om een token op te halen), met dezelfde regels voor geheimen als gewone aanvragen en maximaal 10 per script.

### Beveiliging

- Elke aanvraag vertrekt vanaf uw eigen computer, via het programma; er gaat niets via onze servers.
- Wachtwoorden, tokens en geheime waarden worden bewaard in de kluis van het besturingssysteem (versleuteld). Als het systeem geen kluis heeft, blijven ze alleen in het geheugen en gaan ze verloren wanneer u het programma sluit.
- Deze waarden komen **nooit** in bestanden (.apireq, .apienv, .apicol), exports, gegenereerde code, logbestanden of de cloud. Geschiedenis en cookies blijven ook alleen op deze computer.
- Alleen de opgeslagen antwoorden en rapporten van een verzameling kunnen met de cloud worden gesynchroniseerd, en alleen als u **{{apiClient.col.syncResponses}}** inschakelt.

## 9. Zoeken in bestanden

![Zoekpaneel met resultaten gegroepeerd per bestand](img/s06-search.png)

Open een map en kies **{{menu.search}} → {{menu.search.findInFiles}}** (**Ctrl+Shift+F**). Het onderste paneel opent.

1. Typ de tekst en klik op **{{search.run}}** (of druk op Enter).
2. Verfijn het zoeken met de drie knoppen ernaast: **{{search.caseSensitive}}**, **{{search.wholeWord}}** en **{{search.regex}}**.
3. Om de bestanden te beperken, schrijft u een filter zoals `*.md, docs/**`.
4. De resultaten verschijnen gegroepeerd per bestand, met regel en kolom. Klik op een resultaat om het bestand te openen en de overeenkomst te selecteren.

Om de tekst te vervangen, typt u de nieuwe tekst in het vervangveld en klikt u op **{{search.replaceAll}}**. Haal het vinkje weg bij bestanden die niet mogen veranderen. Het programma vraagt om bevestiging, omdat **de vervanging rechtstreeks naar de bestanden wordt geschreven en niet vanuit de editor ongedaan kan worden gemaakt**. Geopende bestanden met niet-opgeslagen wijzigingen worden overgeslagen, zodat u geen werk kwijtraakt.

Het zoeken gaat niet in mappen zoals `node_modules` en `.git`, noch in binaire bestanden of bestanden groter dan 5 MB. Het toont ten hoogste 5.000 overeenkomsten tegelijk.

### Meervoudig vervangen, Ga naar en symbolen

- **{{menu.search.multiReplace}}** (**Ctrl+Shift+H**) past een lijst regels in volgorde toe op het document (of alleen op de selectie), elk met gewone tekst of een reguliere expressie, hoofdlettergevoeligheid en hele woorden. **{{multiReplace.count}}** toont hoeveel vervangingen elke regel zal doen voordat u **{{multiReplace.replaceAll}}** gebruikt, en één keer Ctrl+Z maakt alles ongedaan.
- **{{menu.search.findNext}}** (**F3**) en **{{menu.search.findPrevious}}** (**Shift+F3**) herhalen de laatste zoekopdracht.
- **{{menu.search.goTo}}** (**Ctrl+Alt+G**) gaat naar een regel en kolom (`120:5`) of naar een tekenpositie.
- In **{{menu.search.symbols}}** toont **{{menu.symbols.find}}** (**Ctrl+T**) functies, klassen en koppen; **{{menu.symbols.definition}}** (**F12**) en **{{menu.symbols.references}}** (**Shift+F12**) gebruiken voor TypeScript en JavaScript de editor zelf en voor andere talen de geopende documenten en de index die **{{menu.symbols.index}}** opbouwt.

### Code-analyse en het paneel Problemen

![Paneel Problemen met de waarschuwingen van de analyse van een CSV](img/s38-problems.png)

**{{menu.tools}} → {{menu.tools.codeAnalysis}} → {{menu.lint.document}}** (**Ctrl+Alt+L**) controleert de syntaxis van JSON, XML en CSV, de diagnostiek van de editor (TypeScript, JavaScript, CSS en HTML), spaties aan het einde van regels, gemengde inspringing en TODO-commentaar. **{{menu.lint.project}}** analyseert elk bestand in de geopende map. De resultaten gaan naar het paneel **{{bottom.problems}}**, naast het zoeken, met filters op ernst en op tekst; klik op een item om ernaartoe te gaan, of gebruik **Alt+F8** en **Alt+Shift+F8**. **{{menu.lint.config}}** schakelt elke regel in of uit.
## 10. Taal, codering en regeleinden

![Menu Codering](img/s09-menu-encoding.png)

- **{{menu.language}}:** het programma kiest de taal op basis van de bestandsextensie en gebruikt kleuren om het lezen te vergemakkelijken. Om de taal van een document te wijzigen, opent u het menu en kiest u een andere.

![Menu Taal](img/s10-menu-language.png)

- **{{menu.encoding}}:** de eerste vijf opties (**UTF-8**, **{{menu.encoding.utf8bom}}**, **ANSI**, **{{menu.encoding.ucs2be}}** en **{{menu.encoding.ucs2le}}**) lezen het bestand opnieuw in die codering, om accenten te herstellen in een bestand dat met de verkeerde codering is geopend; de aangevinkte is de huidige codering. Bestanden zonder BOM die geen geldige UTF-8 zijn, openen als **ANSI** (Windows-1252). De opties **Converteren naar** behouden de tekst en wijzigen de codering die bij de volgende keer opslaan wordt gebruikt; tekens die niet in ANSI bestaan, worden "?" (het programma waarschuwt eerst). Kies ook de regeleinden **Windows (CRLF)**, **Unix (LF)** of **Mac (CR)**. Een conversie markeert het document als gewijzigd; sla het op om het van kracht te laten worden.
  - **{{menu.encoding.autoFormat}}** (Alt+Shift+F) verwijdert dubbele spaties uit het document (de inspringing van regels blijft behouden) en maakt het op in de standaardstijl van de taal: Python als Python (PEP 8), C en C++ in LLVM-stijl, Java in Google-stijl, C# in Microsoft-stijl, Go met gofmt, en JavaScript, TypeScript, JSON, CSS, HTML, Markdown, YAML, PHP en XML met Prettier; ook Lua, Shell en SQL. Het werkt offline. Voor talen zonder formatter (Rust, PowerShell, Batch, LaTeX, INI, TOML en tekst) worden alleen de dubbele spaties verwijderd, en de statusbalk meldt dat. Als de code een syntaxisfout bevat, toont een venster de regel van de fout.
  - In Python wordt ontbrekende inspringing geraden: na een regel die op `:` eindigt, opent het blok één niveau; blokken `if`, `for`, `while`, `try` en `with` nemen de volgende regel; de body van een `def` loopt tot een lege regel of een `return`. Controleer het resultaat, want in Python verandert inspringing wat het programma doet. Aanhalingstekens blijven zoals u ze schreef. Let op: dubbele spaties binnen tekenreeksen tussen aanhalingstekens worden ook verwijderd. Ctrl+Z maakt alles in één keer ongedaan.
  - **{{menu.encoding.url}}** (Alt+Shift+E) codeert de geselecteerde tekst in webadresformaat (URL) (`my page` wordt `my%20page`); als de tekst al is gecodeerd, wordt die gedecodeerd. In een volledig adres (`https://…`) blijven de scheidingstekens `: / ? & = #` behouden.

De huidige codering en het huidige regeleinde verschijnen in de statusbalk.

## 11. Snippets en macro's

![Venster Snippets](img/s12-snippets.png)

**Snippets** zijn kant-en-klare stukjes tekst. Open **{{menu.tools}} → {{menu.tools.snippets}}**. Het programma bevat er al enkele: `data`, `hora`, `codigo`, `tarefa`, `tabela`, `link` en `cabecalho`. Om er een te gebruiken, typt u de afkorting in de editor en kiest u de suggestie (of drukt u op Ctrl+Spatie), of klikt u in het venster op **{{snippets.insert}}**. Om uw eigen snippet te maken, klikt u op **{{snippets.new}}** en geeft u een naam, een afkorting en de tekst op. In de tekst markeren `$1` en `${2:standaard}` de plaatsen waar de cursor stopt en is `$0` de eindpositie. De eigen snippets van het programma kunnen niet worden bewerkt, maar u kunt ze dupliceren.

![Venster Macro's](img/s13-macros.png)

**Macro's** herhalen een reeks handelingen die u hebt uitgevoerd. Druk op **Ctrl+Shift+R** om het opnemen te starten, typ of bewerk wat u wilt en druk nogmaals op **Ctrl+Shift+R** om te stoppen. Daarna voert **Ctrl+Shift+M** de laatste opname uit. In **{{menu.tools}} → {{menu.tools.macroSubmenu}} → {{menu.tools.macros}}** kiest u hoe vaak ze worden herhaald en kunt u de macro met een naam opslaan. Wat wordt opgenomen: getypte tekst, geplakte tekst, de pijltoetsen, Home, End, Backspace, Delete, Tab, Enter en menuopdrachten. Muisklikken en Ctrl+Z worden niet opgenomen.

## 12. Broncodebeheer (Git, GitHub en GitLab)

![Gebied Broncodebeheer met een gewijzigd bestand en het commitbericht](img/s28-git-panel.png)

Het programma werkt met de Git die op uw computer is geïnstalleerd. Open de projectmap (**{{menu.file}} → {{menu.file.openFolder}}**): als het een Git-repository is, toont het gebied **{{sidebar.git}}** van de zijbalk de huidige branch, de gewijzigde bestanden en het veld voor het commitbericht, en toont de voettekst de branch en het aantal wijzigingen (een klik erop toont het gebied). Alles lokaal werkt zonder internet en het programma pollt de repository niet: het gebied wordt vernieuwd na elke bewerking, wanneer u een bestand van de repository opslaat, of met de knop **{{sidebar.refresh}}**.

![Submenu Extra → Git gebruiken](img/s29-git-menu.png)

### Git

De opdrachten staan onder **{{menu.tools}} → {{menu.tools.git}}**:

- **{{menu.git.init}}**, **{{menu.git.clone}}** en **{{menu.git.open}}** starten een repository: in de geopende map (of een map die u kiest), vanaf een HTTPS- of SSH-adres, of in een map die al een repository is.
- In het gebied **{{sidebar.git}}** verschijnen bestanden onder **{{git.group.staged}}**, **{{git.group.changes}}** en **{{git.group.untracked}}**. De knoppen op elke rij stagen (+), unstagen (−) of verwerpen de wijzigingen; een klik op de naam toont de verschillen. Verwerpen vraagt altijd om bevestiging, omdat het niet ongedaan kan worden gemaakt.
- Schrijf het bericht en klik op **{{git.action.commit}}** (of **Ctrl+Enter** in het veld). **{{git.amend}}** vervangt de laatste commit.
- **{{menu.git.branches}}** maakt branches, schakelt ertussen en verwijdert ze; **{{menu.git.history}}** toont de commits en de verschillen van elk; **{{menu.git.compare}}** vergelijkt twee commits, branches of tags.
- **{{menu.git.fetch}}**, **{{menu.git.pull}}** en **{{menu.git.push}}** synchroniseren met de remote (ook via de knoppen in de titel van het gebied). Langdurige bewerkingen kunnen worden geannuleerd.
- **{{menu.git.stash}}** zet wijzigingen opzij voor later en **{{menu.git.tags}}** maakt tags (met optionele push naar de remote).
- Bij een mergeconflict toont het gebied de bestanden: open ze en los de gemarkeerde delen op, of behoud **{{git.conflicts.ours}}** of **{{git.conflicts.theirs}}**, markeer als opgelost en commit; **{{git.conflicts.abort}}** maakt de merge ongedaan.
- **{{menu.git.settings}}** stelt naam, e-mailadres en andere opties in voor de repository of globaal (de globale configuratie vraagt om bevestiging) en laat u een ander uitvoerbaar Git-bestand kiezen.

Als Git niet is geïnstalleerd, toont het gebied **{{git.install.title}}**: in Windows wordt de winget-opdracht in de terminal van het programma getypt (of opent de officiële downloadpagina); in Linux de opdracht van de pakketbeheerder van de distributie (apt, dnf, pacman of zypper). De opdracht wordt niet vanzelf uitgevoerd: controleer hem, druk op Enter en daarna op **{{git.install.recheck}}**.

### GitHub

Onder **{{menu.tools}} → {{menu.tools.github}}** koppelt **{{menu.github.connect}}** het programma aan uw account via de GitHub App: het programma toont een code, u opent github.com/login/device, meldt u aan en typt de code. Uw wachtwoord gaat nooit via het programma en de toegang wordt bewaard in de wachtwoordkluis van het systeem (zonder kluis alleen totdat u het programma sluit). **{{menu.github.disconnect}}** beëindigt de verbinding. De Client ID van de GitHub App staat onder **{{menu.github.settings}}**.

Zodra u verbonden bent, biedt hetzelfde menu:

- **{{menu.github.repositories}}**: uw repositories, om te klonen of in de browser te openen. **{{menu.github.createRepository}}** maakt een repository en, als de geopende map een repository zonder remote is, publiceert de huidige branch ernaartoe.
- **{{menu.github.pullRequests}}** en **{{menu.github.issues}}** van de geopende repository: weergeven, maken, reageren, sluiten en heropenen.
- **{{menu.github.releases}}**: de releases en de bestanden van elk. Het maken en verwijderen van releases vereist schrijfrechten op de repository.
- **{{menu.github.actions}}**: de workflows en hun uitvoeringen; een handmatige workflow kan worden uitgevoerd (met bevestiging).

Beheerders en administrators van de repository kunnen in de releases ook **{{github.installers.title}}** gebruiken: het programma start de installatieworkflows voor Windows en Linux voor de gekozen tag, volgt de uitvoeringen en controleert de checksumbestanden. De releasebestanden worden alleen vervangen als alles slaagt; bij een fout blijven de huidige staan.

### GitLab

![GitLab-venster met de pipeline van een project, zijn jobs en het log van een job](img/s46-gitlab.png)

In **{{menu.tools}} → {{menu.tools.gitlab}}** toont **{{menu.gitlab.connect}}** de instanties: GitLab.com is vooraf geconfigureerd en **{{gitlab.instance.add}}** voegt een GitLab Self-Managed-instantie toe (naam, https-adres en de Application ID van een OAuth-toepassing die op de instantie is gemaakt). Verbinden gebruikt de apparaatcode wanneer de instantie die biedt, of anders de autorisatiepagina in de browser; het token wordt bewaard in de wachtwoordkluis van het systeem en wordt alleen door het hoofdproces gebruikt (bij het klonen gaat het alleen mee in de aanvraagheader van Git, nooit in `.git/config`). http-adressen worden alleen geaccepteerd met **{{gitlab.instance.allowHttp}}**, op testnetwerken.

Zodra u verbonden bent, bieden de tabbladen van het venster:

- **{{menu.gitlab.projects}}**: zoek de projecten waartoe u toegang hebt, om ze te klonen of het project voor de andere tabbladen te kiezen (met een geopende map waarvan de remote op GitLab staat, wordt het automatisch gekozen).
- **{{menu.gitlab.mergeRequests}}** en **{{menu.gitlab.issues}}**: weergeven, maken, reageren, goedkeuren, mergen (met bevestiging), sluiten en heropenen.
- **{{menu.gitlab.releases}}**: de releases van het project; maken en verwijderen (met bevestiging) vereist ontwikkelaarsrechten.
- **{{menu.gitlab.pipelines}}**: de pipelines, hun jobs en het log van een job; opnieuw proberen, annuleren of handmatige jobs starten en een pipeline uitvoeren (met bevestiging).

## 13. Bestandsoverdracht (FTP, FTPS en SFTP)

![Gebied Bestandsoverdracht verbonden met een SFTP-server, met een extern bestand geopend om te bewerken](img/s33-transfer-panel.png)

Het programma uploadt en downloadt bestanden op **SFTP**- (SSH), **FTPS**- (FTP via TLS, expliciet of impliciet) en **FTP**-servers. De opdrachten staan in **{{menu.tools}} → {{menu.tools.transfer}}**; bij het eerste gebruik verschijnt het gebied **{{sidebar.transfer}}** in de lijst bovenaan de zijbalk (verwijder de sectie met de X en haal hem terug via **{{menu.view}} → {{menu.view.sidebarAreas}}**). Het programma maakt alleen verbinding wanneer u erom vraagt en pollt de server nooit.

### Verbindingen

**{{menu.transfer.connections}}** toont de opgeslagen verbindingen; **{{transfer.connections.new}}** opent het formulier: naam, protocol, host, poort, gebruikersnaam, verificatie (wachtwoord of, voor SFTP, een persoonlijke sleutel met een optionele wachtzin), externe beginmap, standaard lokale map, time-out en gelijktijdige overdrachten. **{{transfer.form.test}}** controleert de gegevens zonder het venster te sluiten.

- Het wachtwoord en de persoonlijke sleutel worden bewaard in de wachtwoordopslag van het systeem (met **{{transfer.form.remember}}**) of alleen totdat het programma wordt gesloten; ze komen nooit in het verbindingenbestand, de cloud of de logbestanden. Zonder opgeslagen wachtwoord vraagt het programma ernaar bij het verbinden.
- **SFTP**: bij de eerste verbinding toont het programma de vingerafdruk van de serversleutel en vraagt het of u die vertrouwt. Als de sleutel later verandert, wordt de verbinding geblokkeerd; als de wijziging legitiem is, gebruikt u **{{transfer.form.forgetIdentity}}** in het formulier.
- **FTPS**: het certificaat wordt normaal gevalideerd. Als het niet wordt vertrouwd (bijvoorbeeld zelfondertekend), toont het programma de certificaatgegevens en kunt u dat specifieke certificaat accepteren; als het verandert, wordt de verbinding geblokkeerd.
- **FTP** heeft geen versleuteling: de gebruikersnaam, het wachtwoord en de bestanden gaan onversleuteld over de lijn. Het formulier waarschuwt u en bij de eerste verbinding van elke sessie vraagt het programma om bevestiging. Geef de voorkeur aan SFTP of FTPS.

**{{menu.transfer.connect}}** maakt verbinding met de huidige verbinding (of toont de lijst) en **{{menu.transfer.disconnect}}** beëindigt die. Een inactieve verbinding sluit na enkele minuten vanzelf en heropent bij de volgende bewerking.

### Bladeren, uploaden en downloaden

Zodra u verbonden bent, toont het zijbalkgebied de externe map: dubbelklikken opent een map; het rechtermuisknopmenu heeft openen om te bewerken, downloaden, hernoemen en verwijderen (verwijderen vraagt om bevestiging). De knoppen in de titel maken mappen en uploaden bestanden naar de getoonde map.

![Overdrachtsbeheer met de computer links, de server rechts en de wachtrij eronder](img/s34-transfer-manager.png)

**{{menu.transfer.manager}}** toont **{{transfer.manager.local}}** en **{{transfer.manager.remote}}** naast elkaar: selecteer bestanden of mappen (Ctrl+klik voor meerdere) en gebruik **{{transfer.manager.send}}** of **{{transfer.manager.receive}}**. Het menu heeft ook **{{menu.transfer.uploadCurrent}}**, **{{menu.transfer.uploadFiles}}** en **{{menu.transfer.downloadFiles}}**, en het rechtermuisknopmenu van het tabblad heeft **{{transfer.doc.uploadTo}}** / **{{transfer.doc.uploadToLast}}**.

Overdrachten komen in een wachtrij met voortgang, snelheid en een knop om elke overdracht te annuleren; het annuleren van een overdracht stopt de andere niet en ook niet het bladeren. Als de bestemming al bestaat, vraagt het programma voordat het vervangt. Downloads worden naar een tijdelijk bestand geschreven en krijgen pas hun definitieve naam wanneer ze klaar zijn. **{{menu.transfer.settings}}** stelt in hoeveel overdrachten tegelijk lopen, hoeveel voltooide in de lijst blijven en na hoeveel minuten een inactieve verbinding sluit.

### Bestanden op de server bewerken

**{{transfer.remote.openEdit}}** (of dubbelklikken op een bestand) downloadt een werkkopie en opent die in de editor; de statusbalk toont de server en het externe pad. **Opslaan schrijft alleen naar uw computer**: de statusbalk toont **{{transfer.remoteEdit.unpublished}}** totdat u **{{transfer.doc.publish}}** gebruikt (in de statusbalk, het rechtermuisknopmenu van het tabblad of de editor, of **{{menu.transfer.uploadCurrent}}**). Voordat het publiceert, controleert het programma of het bestand op de server is gewijzigd sinds het werd geopend; zo ja, dan kiest u tussen **{{transfer.conflict.compare}}**, **{{transfer.conflict.download}}** of **{{transfer.conflict.overwrite}}**. **{{transfer.doc.refresh}}** en **{{transfer.doc.compare}}** staan ook in het rechtermuisknopmenu van het tabblad.

## 14. Account en cloudbestanden

![Eerste toegang: serveradres](img/s16a-account-server.png)

Met een account kunt u bestanden in de cloud bewaren en op andere computers openen. Open het menu **{{menu.preferences}}**.

1. **Serveradres:** voer de eerste keer het adres in dat u van uw bedrijf of beheerder hebt gekregen. Het begint met `https://`.
2. **Een account maken:** klik op **{{account.link.register}}**. Het programma opent de pagina met cloudabonnementen op de website, in dezelfde taal; kies een abonnement (Gratuito of betaald) en voer uw e-mailadres, naam en een wachtwoord van minstens 10 tekens in. Accounts worden niet in het programma gemaakt.

![Aanmeldscherm](img/s16-account-login.png)

3. **Aanmelden:** gebruik uw e-mailadres en wachtwoord. Als u het wachtwoord bent vergeten, klikt u op **{{account.link.forgot}}**: u ontvangt een code per e-mail en kunt een nieuw wachtwoord kiezen.

![Gebruikersprofiel](img/s18-account-profile.png)

4. **Profiel:** open in **{{menu.preferences}}** uw profiel om uw naam of wachtwoord te wijzigen of u af te melden. Wanneer u uw wachtwoord wijzigt, moeten uw andere computers opnieuw aanmelden.

![Lijst met bestanden in de cloud](img/s17-cloud-open.png)

5. **Opslaan in de cloud:** **{{menu.file}} → {{menu.file.saveCloud}}**. Kies het pad, bijvoorbeeld `work/minutes.md`.
6. **Openen vanuit de cloud:** **{{menu.file}} → {{menu.file.openCloud}}** (Ctrl+Shift+O). Bovenaan staat hoeveel bestanden u bewaart, hun totale grootte en de limieten van uw abonnement. Bestanden zijn geordend per map, zoals in de zijbalk, met de versie, grootte en datum van laatste wijziging in grijs. Dubbelklik op een bestand om het te openen; sleep bestanden en mappen naar een andere map (of naar **{{cloud.root}}**), zoals in de zijbalk, en klik met de rechtermuisknop om **{{sidebar.rename}}**, **{{sidebar.folderColor}}** of **{{common.delete}}** te kiezen. In een document dat vanuit de cloud is geopend, slaat **Ctrl+S** terug naar de cloud op.

Als het bestand in de cloud is gewijzigd sinds u het voor het laatst synchroniseerde, waarschuwt het programma u en vraagt het of u het wilt overschrijven. Elk bestand mag maximaal 10 MB zijn. Als uw systeem geen kluis voor inloggegevens heeft, waarschuwt het programma u dat u zich elke keer dat u het opent opnieuw moet aanmelden.

Terwijl u bent aangemeld, toont de statusbalk links van het cloudpictogram hoeveel bestanden u bewaart en hoeveel cloudruimte u gebruikt, in MB met twee decimalen (bijvoorbeeld `Bestanden: 3   Opslag: 1,25 MB`). Elke waarde wordt oranje bij 90% van de limiet van uw abonnement en rood bij 100%. Bij de bestandslimiet accepteert de cloud geen nieuwe bestanden; bij de opslaglimiet accepteert hij geen nieuwe bestanden en geen wijzigingen die de gebruikte ruimte vergroten. In die gevallen verschijnt de melding **{{cloud.limit.title}}** en wordt er niets opgeslagen; een bestand bijwerken zonder het groter te maken mag nog wel, en het verwijderen van bestanden maakt ruimte vrij in het abonnement. Het telt al uw bestanden in de cloud op, plus de tekst van documenten die nog niet zijn opgeslagen en die wordt bewaard zodat u op een andere computer kunt doorgaan. De waarde verandert bij elke keer opslaan of verwijderen. Een cloudbestand dat zonder wijzigingen is geopend, neemt geen extra ruimte in; alleen niet-opgeslagen tekst wordt bewaard.

Als hetzelfde document op twee computers wordt gewijzigd voordat ze synchroniseren, behoudt elke computer zijn eigen tekst en opent de andere versie in een nieuw tabblad met "(conflict – andere computer)" in de naam, zodat er niets verloren gaat.

## 15. Talen

![Voorkeuren → submenu Taal van Meu Editor de Arquivos](img/s08-language-menu.png)

Het programma is beschikbaar in **Duits, Spaans, Frans, Engels, Portugees (Brazilië) en Portugees (Portugal)**. Het opent in de taal van uw systeem; als er geen vertaling is, opent het in het Engels. Om te wisselen gebruikt u **{{menu.preferences}} → {{menu.prefs.language}}**: de talen staan in alfabetische volgorde en de huidige is aangevinkt. De wijziging is direct en wordt voor de volgende keer onthouden. Deze handleiding opent in de taal die op dat moment in gebruik is.

### Een nieuwe taal installeren

![Venster Talen](img/s70-languages.png)

Andere talen kunnen van de website van het programma worden gedownload. In **{{menu.preferences}} → {{menu.prefs.language}} → {{menu.prefs.installLanguage}}** toont het venster **{{languages.title}}** de geïnstalleerde talen en de talen die op de website beschikbaar zijn. **{{languages.install}}** downloadt het pakket, controleert de integriteit en schakelt de interface over op de nieuwe taal; **{{languages.update}}** verschijnt wanneer de website een nieuwere versie heeft. Elk pakket bevat de interfaceteksten en de vertaalde handleiding. **{{languages.uninstall}}** verwijdert het pakket; als het in gebruik was, keert het programma terug naar de taal van het systeem of, als daarvoor geen vertaling is, naar het Engels. Teksten die in een pakket ontbreken, verschijnen in de basistaal ervan (meestal Engels).

## 16. Voorkeuren

![Menu Voorkeuren](img/s28-menu-preferences.png)

Het menu **{{menu.preferences}}** bundelt de instellingen van het programma en het cloudaccount. Elke wijziging werkt direct en wordt voor de volgende keer bewaard.

### Voorkeuren

![Venster Voorkeuren](img/s29-preferences.png)

In **{{menu.preferences}} → {{menu.prefs.preferences}}**:

- **{{prefs.language}}:** de taal van het programma (hetzelfde als **{{menu.preferences}} → {{menu.prefs.language}}**).
- **{{prefs.statusBar}}:** vink **{{prefs.statusBar.hide}}** aan om de statusbalk te verbergen (hetzelfde als **{{menu.view}} → {{menu.view.statusBar}}**).
- **{{prefs.iconColor}}:** de kleur van de pictogrammen van de werkbalk.
- **{{prefs.dir}}:** de map waar de vensters Openen en Opslaan beginnen. **{{prefs.dir.document}}** gebruikt de map van het huidige document; **{{prefs.dir.remember}}** gaat terug naar de laatst gebruikte map; **{{prefs.dir.custom}}** gebruikt altijd de map die is gekozen met **{{prefs.dir.choose}}**.
- **{{prefs.recent}}:** hoeveel bestanden in Recente bestanden verschijnen (0 tot 20).
- **{{prefs.autocomplete}}:** haal het vinkje weg zodat de code-editor geen woorden voorstelt en niet aanvult wat u typt.

### Stijlinstellingen

![Venster Stijlinstellingen](img/s30-styles.png)

In **{{menu.preferences}} → {{menu.prefs.styles}}** kiest u de lettertypekleur en de achtergrondkleur van de editor (48 kleuren, of **{{styles.default}}** om het lichte of donkere thema te volgen), het lettertype (de op de computer geïnstalleerde), de lettergrootte (8 tot 28) en de tabkleuren: niet-geselecteerd en geselecteerd. Het voorbeeldvak toont het resultaat. **{{styles.reset}}** zet alles terug.

### Sneltoetsenbeheer

![Venster Sneltoetsenbeheer](img/s31-keymap.png)

**{{menu.preferences}} → {{menu.prefs.keymap}}** toont elke opdracht die een sneltoets kan hebben, ook die er nog geen hebben.

1. Zoek de opdracht op naam of op sneltoets in het zoekvak.
2. Klik op de sneltoets (of op **{{keymap.none}}**) en druk op de nieuwe toetsen. **Esc** annuleert.
3. Als de toetsen al bij een andere opdracht horen, waarschuwt het programma u: **{{keymap.replace}}** verplaatst de sneltoets naar deze opdracht.

De **×** verwijdert de sneltoets en de cirkelvormige pijl herstelt de standaardtoets. **{{keymap.resetAll}}** maakt elke wijziging ongedaan. Menu's, tips van de werkbalk en het sneltoetsenvenster tonen altijd de sneltoetsen die in gebruik zijn.

## 17. Sneltoetsen

![Venster Sneltoetsen](img/s14-shortcuts.png)

Om de lijst in het programma te zien, opent u **{{menu.help}} → {{menu.help.shortcuts}}**; om een sneltoets te wijzigen, gebruikt u **{{menu.preferences}} → {{menu.prefs.keymap}}**. De standaardsneltoetsen:

{{shortcuts}}

## 18. Veelgestelde vragen

**Ik heb het programma gesloten zonder op te slaan. Ben ik mijn tekst kwijt?**
Nee. Niet-opgeslagen tekst wordt automatisch bewaard en komt terug wanneer u het programma opnieuw opent.

**Waarom opent Markdown opgemaakt en kan ik niet typen?**
Dat is de leesmodus. Klik op **{{toolbar.editText}}** (of Ctrl+Shift+E) om te bewerken.

**Mijn JSON toont een fout, maar opent in een ander programma.**
De viewer volgt de strikte JSON-standaard: hij accepteert geen komma aan het einde, commentaar of enkele aanhalingstekens. Gebruik de foutknop om direct naar het probleem te gaan.

**Het bestand is groot en wil niet openen.**
De limiet is 50 MB per bestand.

**Ik kan niet aanmelden of opslaan in de cloud.**
Controleer het serveradres en uw internetverbinding. Als het bericht zegt dat de sessie is verlopen, meldt u zich opnieuw aan.

**Hoe zie ik de versie van het programma?**
In **{{menu.help}} → {{menu.help.about}}**.

## 19. Over en ondersteuning

![Venster Info](img/s15-about.png)

![Menu Help](img/s19-menu-help.png)

**Meu Editor de Arquivos** is ontwikkeld door Diego Mendes Rodrigues. Het item **{{menu.help.support}}** in het menu Help is in deze versie nog niet beschikbaar.
