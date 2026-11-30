# Meu Editor de Arquivos — Manuale utente

Versione {{version}}

## 1. Benvenuti

**Meu Editor de Arquivos** è un editor leggero per chiunque lavori con testo, appunti, script, file di configurazione, log e codice. Funziona su Windows 11, Debian 12 e 13 e Ubuntu 22.04 o versioni successive e **non richiede una connessione a Internet** per la modifica.

Che cosa include:

- schede per più file contemporaneamente, con ripristino automatico di quanto digitato;
- Markdown che si apre **formattato**, con un pulsante per modificare il testo;
- un **visualizzatore JSON** in cui è possibile aprire e chiudere parti del file;
- ricerca e sostituzione in un singolo file o in un'intera cartella;
- colori della sintassi per decine di linguaggi, frammenti (snippet) e macro;
- un account utente per conservare i file nel cloud e aprirli su altri computer;
- un'interfaccia in sei lingue.

## 2. Presentazione della schermata

![Schermata principale con una cartella aperta e un documento Markdown](img/s01-main.png)

1. **Barra dei menu** (in alto): {{menu.file}}, {{menu.edit}}, {{menu.search}}, {{menu.view}}, {{menu.encoding}}, {{menu.language}}, {{menu.tools}}, {{menu.preferences}} e {{menu.help}}.
2. **Barra superiore**: subito sotto i menu, con i comandi dell'app. Per impostazione predefinita è la **{{menu.view.topBarRibbon}}**, con le schede; l'altra opzione è la barra **{{menu.view.topBarSimple}}**, che mostra le icone adatte al tipo di documento aperto (vedere la sezione seguente). La barra può essere nascosta da **{{menu.view}} → {{menu.view.toolbar}}**. A destra si trova il pulsante che alterna tra visualizzazione e modifica.
3. **Barra laterale** (a sinistra): in alto, un elenco consente di scegliere l'area dell'app da mostrare — **{{sidebar.area.files}}** (documenti aperti, esplora risorse per la cartella aperta e, con un account, il cloud), **{{sidebar.area.api}}**, **{{sidebar.area.git}}** e **{{sidebar.area.transfer}}** — e la freccia accanto la nasconde. Con la barra laterale nascosta, la freccia sul bordo sinistro la mostra di nuovo; **Ctrl+Shift+B** fa lo stesso.
4. **Schede**: ogni documento ha la propria scheda. Un punto (●) accanto al nome indica modifiche non ancora scritte nel file. **Ctrl+Tab** passa alla scheda successiva e **Ctrl+Shift+Tab** torna alla precedente.
5. **Area di modifica**: dove si legge e si scrive.
6. **Pannello inferiore**: mostra i risultati della ricerca nei file. Si apre automaticamente quando si usa la ricerca.
7. **Barra di stato** (in basso): riga e colonna del cursore, dimensione del file, codifica, tipo di fine riga e linguaggio del documento.

### Barra superiore: barra multifunzione o barra semplice

![Barra multifunzione nella scheda {{ribbon.tab.home}}, con il gruppo di formattazione di un documento Markdown](img/s39-ribbon.png)

La **{{menu.view.topBarRibbon}}** riunisce quasi tutte le funzioni dell'app in schede: **{{ribbon.tab.home}}**, **{{ribbon.tab.insert}}**, **{{ribbon.tab.edit}}**, **{{ribbon.tab.search}}**, **{{ribbon.tab.view}}**, **{{ribbon.tab.data}}**, **{{ribbon.tab.code}}** e **{{ribbon.tab.integrations}}**. Ogni scheda contiene gruppi con il nome riportato sotto; i pulsanti grandi sono i più usati e quelli con una freccia aprono un elenco. Passare il puntatore su un pulsante per vederne il nome completo e la scorciatoia.

Alcune schede compaiono solo quando sono pertinenti al documento attivo e sono evidenziate in blu: **{{ribbon.tab.markdown}}**, **{{ribbon.tab.json}}**, **{{ribbon.tab.csv}}**, **{{ribbon.tab.api}}**, **{{ribbon.tab.hex}}**, **{{ribbon.tab.html}}** e **{{ribbon.tab.remote}}** (un file aperto da un server di Trasferimenti).

![Scheda contestuale {{ribbon.tab.csv}} della barra multifunzione](img/s40-ribbon-csv.png)

Nella scheda **{{ribbon.tab.api}}**, **{{apiRun.send}}**, **{{apiRun.cancel}}** e **{{apiRun.code}}** agiscono sulla richiesta, sulla connessione WebSocket o sulla chiamata gRPC aperta, come Ctrl+Enter ed Esc nella relativa schermata (in WebSocket, {{apiRun.send}} si connette e, a connessione stabilita, invia il messaggio; {{apiRun.cancel}} si disconnette). I menu seguono le stesse regole della barra: ciò che non è disponibile in uno non lo è nemmeno nell'altra.

Alcune aree sono disponibili solo quando sono pertinenti al documento: **{{ribbon.group.html}}** (in {{ribbon.tab.insert}}) solo in HTML; **{{ribbon.group.align}}** in testo, codice, configurazione, SQL, CSV, LaTeX e Markdown; in **{{ribbon.group.bookmarks}}**, solo **{{menu.bookmarks.toggle}}** finché non esiste un segnalibro; **{{ribbon.group.symbols}}** solo nei linguaggi con simboli (funzioni, classi...); **{{ribbon.group.json}}** e **{{ribbon.group.xml}}** (in {{ribbon.tab.data}}) solo nei documenti JSON e XML, o in testo il cui contenuto sembra JSON o XML (un file .txt che inizia con { o [, oppure con <).

Nelle finestre strette la barra multifunzione si riduce gradualmente: i pulsanti piccoli perdono il testo, poi i pulsanti grandi diventano piccoli e, infine, i gruppi a destra si trasformano in un pulsante con l'elenco dei comandi. Per risparmiare spazio, fare doppio clic su una scheda, premere **Ctrl+F1** oppure usare la freccia nell'angolo destro: la barra multifunzione viene ridotta alle sole schede e, facendo clic su una scheda, il pannello si apre sopra l'editor. La scelta viene ricordata.

In **{{menu.view}} → {{menu.view.topBar}}** (oppure in **{{menu.preferences}} → {{prefs.title}}**) è possibile passare alla barra **{{menu.view.topBarSimple}}**: solo icone, su una sola riga. Inizia sempre con nuovo, apri, salva, salva tutto, annulla, ripeti, trova e sostituisci, seguiti dalle icone per il tipo di documento aperto: formattazione per Markdown, strumenti JSON, strumenti CSV, strumenti per il codice, XML, HTML e così via. Ciò che non entra nella finestra passa al pulsante **⋯** ({{bar.more}}).

![Barra semplice con le icone di un documento Markdown](img/s41-simple-bar.png)

In **{{menu.view}} → {{menu.view.topBar}} → {{menu.view.customizeBar}}** si scelgono le icone per ogni tipo di documento: selezionare il tipo, aggiungere o rimuovere icone con le frecce, cambiare l'ordine e aggiungere separatori. **{{customizeBar.restore}}** ripristina l'elenco originale di quel tipo.

![Finestra {{customizeBar.title}}](img/s42-customize-bar.png)

## 3. Creare e aprire file

![Il pulsante Nuovo con la freccia che elenca i tipi di documento](img/s02-new-menu.png)

- **Nuovo documento:** fare clic su **{{toolbar.new}}** o premere **Ctrl+N**. Un nuovo documento è in Markdown (.md). Fare clic sulla **freccia accanto al pulsante** per creare un altro tipo: i più usati sono nel menu stesso e gli altri nelle sezioni {{newGroup.code}}, {{newGroup.scripts}}, {{newGroup.web}} e {{newGroup.data}}. Il menu **{{menu.file}}** offre le stesse opzioni: **{{menu.file.newMd}}**, **{{menu.file.newTxt}}** e i sottomenu **Nuovo - {{newGroup.code}}**, **Nuovo - {{newGroup.scripts}}**, **Nuovo - {{newGroup.web}}**, **Nuovo - {{newGroup.data}}** e **Nuovo - {{newGroup.api}}**.
- **Aprire file:** **{{menu.file}} → {{menu.file.open}}** oppure **Ctrl+O**. È possibile selezionare più file contemporaneamente. Il limite è di 50 MB per file.
- **Aprire una cartella:** **{{menu.file}} → {{menu.file.openFolder}}** oppure **Ctrl+Shift+K**. La cartella compare in Esplora nella barra laterale e un clic su un file lo apre. Usare **{{menu.file.closeFolder}}** per chiuderla.
- **File recenti:** **{{menu.file}} → {{menu.file.recent}}**, subito sotto **{{menu.file.open}}**, elenca gli ultimi file usati (il numero si imposta in **{{menu.preferences}} → {{menu.prefs.preferences}}**). Fare clic su uno per riaprirlo; **{{sidebar.clearList}}** svuota l'elenco.

![Sottomenu File → File recenti](img/s36-menu-recent.png)

Se un altro programma modifica un file aperto, l'applicazione lo ricarica automaticamente. Se in quel documento sono presenti modifiche personali non ancora salvate, l'applicazione chiede prima conferma. Se il file viene eliminato o spostato, il nome della scheda diventa rosso e barrato.

![Menu File](img/s07-menu-file.png)

### Organizzare dalla barra laterale

Fare clic con il pulsante destro del mouse su una cartella o un file nella barra laterale, sul computer o nel cloud:

- **{{sidebar.rename}}** (cartelle e file): apre la finestra **{{rename.folderTitle}}** o **{{rename.fileTitle}}** con il nome corrente. Digitare il nuovo nome e fare clic su **{{rename.submit}}**. Il nome non può essere vuoto né contenere `\ / : * ? " < > |`. Le schede aperte di quel file, o dei file contenuti nella cartella, passano al nuovo nome.
- **{{sidebar.folderColor}}** (cartelle): apre la finestra **{{folderColor.title}}** con dodici colori, con quello corrente selezionato. Scegliere un altro colore e fare clic su **{{folderColor.submit}}**. I colori vengono conservati su questo computer.
- **{{common.delete}}** (cartelle): disponibile solo quando la cartella è vuota.

La cartella aperta in Esplora non può essere rinominata o eliminata da qui.

Ogni file ha un'icona per il proprio tipo: documenti (.md, .txt, .tex), log, programmazione, script, web, dati e configurazione (le stesse sezioni del pulsante **+**) e un'icona generica per gli altri.

La barra laterale mostra una sola area dell'app alla volta: sceglierla nell'elenco in alto (**{{sidebar.area.files}}**, **{{sidebar.area.api}}**, **{{sidebar.area.git}}** e, dopo il primo utilizzo, **{{sidebar.area.transfer}}**). La scelta viene salvata su questo computer e i comandi del menu **{{menu.tools}}** (client API, Git, Trasferimenti) cambiano area automaticamente. Le sezioni di ogni area ({{sidebar.openDocs}}, {{sidebar.explorer}}, le sezioni del client API e le altre) hanno un triangolo a sinistra del nome: fare clic su di esso, o sul nome, per espandere o comprimere la sezione. Per cambiare l'ordine, trascinare il nome della sezione verso l'alto o verso il basso (con la tastiera, Alt+↑ e Alt+↓ con il nome selezionato). L'ordine e le sezioni compresse vengono salvati su questo computer. Per rimuovere una sezione dalla barra laterale, fare clic sulla X a destra del nome oppure deselezionarla in **{{menu.view}} → {{menu.view.sidebarAreas}}**, nel sottomenu dell'area; selezionarla di nuovo per riportarla nella posizione originale.

![Sottomenu Visualizza → Aree della barra laterale, con le sezioni dell'area File](img/s35-sidebar-areas.png)

## 4. Salvataggio e documenti temporanei

- **{{menu.file.save}}** (**Ctrl+S**) scrive il documento nel relativo file. Per un nuovo documento, l'applicazione chiede un nome e una posizione.
- **{{menu.file.saveAs}}** (**Ctrl+Alt+S**) scrive una copia con un altro nome o in un'altra posizione.
- **{{menu.file.saveAll}}** (**Ctrl+Shift+S**) scrive tutti i documenti che presentano modifiche.
- **{{menu.file.reopenClosed}}** (**Ctrl+Shift+T**) riapre l'ultimo file chiuso con Ctrl+W.

**Quanto digitato non va perso.** Pochi secondi dopo ogni modifica, l'applicazione conserva automaticamente tutti i documenti aperti, compresi quelli mai salvati. Questo avviene sia che si salvi sia che non lo si faccia.

Quando si **chiude l'applicazione**, non viene chiesto nulla e non viene scartato nulla. Alla successiva apertura, le schede, la cartella e il testo non salvato tornano com'erano. Salvare ogni volta che si desidera scrivere nel file effettivo.

Quando si **chiude una scheda** con modifiche, l'applicazione chiede se salvare, non salvare o annullare. Due note: la cronologia di annullamento (Ctrl+Z) non viene conservata tra una sessione e l'altra e il ripristino automatico conserva fino a 100 MB di testo non salvato.

### Stampa

**{{menu.file}} → {{menu.file.print}}** (**Ctrl+P**) apre la finestra di stampa del sistema, in cui si scelgono la stampante (o un PDF), le pagine, l'orientamento e i margini. Un documento Markdown nella visualizzazione formattata viene stampato formattato, come appare sullo schermo; gli altri documenti, e il Markdown in modalità di modifica del testo, vengono stampati con l'evidenziazione della sintassi e i numeri di riga. La stampa usa sempre il tema chiaro, con il nome del file nella parte superiore della prima pagina e il numero di pagina nel piè di pagina (ad esempio, 2 / 5).

### Esportazione

**{{menu.file}} → {{menu.file.export}}** salva il documento in un altro formato: **{{menu.export.html}}**, **{{menu.export.rtf}}** (si apre in Word e LibreOffice), **{{menu.export.pdf}}** e **{{menu.export.txt}}**. Nella finestra, scegliere se includere **{{export.syntax}}** e **{{export.lineNumbers}}**; il Markdown nella visualizzazione formattata viene esportato formattato. **{{menu.export.copyHtml}}** copia il testo colorato per incollarlo in un'e-mail o in un documento. L'esportazione usa sempre il tema chiaro e non richiede Internet.

## 5. Modificare il testo

![Caratteri invisibili: spazi, tabulazioni e fine riga](img/s11-invisibles.png)

I comandi di modifica si trovano in **{{menu.edit}}** e le opzioni di visualizzazione in **{{menu.view}}**.

- **Annulla e ripeti:** Ctrl+Z e Ctrl+Y.
- **Trova e sostituisci** nel documento: Ctrl+F e Ctrl+H. Per passare a una riga, usare Ctrl+G.
- **Cursori multipli:** tenere premuto Ctrl e fare clic nel punto in cui si desidera un altro cursore.
- **{{menu.edit.columnSelection}}:** tenere premuto Shift+Ctrl e trascinare il mouse per modificare più righe nella stessa colonna.
- **Righe:** Ctrl+D duplica la riga (o la selezione); Ctrl+L elimina la riga; Ctrl+Shift+↑ e Ctrl+Shift+↓ (oppure Alt+↑ e Alt+↓) spostano la riga; Ctrl+Q (oppure Ctrl+/) commenta o rimuove il commento dalla riga o dal blocco; Tab e Shift+Tab aumentano e riducono il rientro.
- **Maiuscole e minuscole:** Ctrl+U converte la selezione in minuscolo e Ctrl+Shift+U in MAIUSCOLO.
- **Dimensione del testo:** Ctrl + rotellina del mouse (oppure Ctrl++ e Ctrl+-) ingrandisce o riduce il testo.
- **{{menu.edit.lines}}:** {{menu.edit.splitLines}} (Ctrl+I, manda a capo le righe lunghe a 80 colonne; in Markdown, Ctrl+I resta il corsivo), {{menu.edit.joinLines}} (Ctrl+J), {{menu.edit.moveLineUp}} (Ctrl+Shift+↑), {{menu.edit.moveLineDown}} (Ctrl+Shift+↓), {{menu.edit.insertLineAbove}} (Ctrl+Alt+Enter), {{menu.edit.insertLineBelow}} (Ctrl+Alt+Shift+Enter), {{menu.edit.sortAsc}} (F9), {{menu.edit.sortDesc}} (Shift+F9), {{menu.edit.removeDuplicates}} (Alt+Shift+D), {{menu.edit.removeEmpty}} (Alt+Shift+L), {{menu.edit.removeEmptyBlank}} e {{menu.edit.trimWhitespace}}. Se non è selezionato nulla, la rimozione delle righe vuote si applica all'intero documento.
- **{{menu.edit.indentation}}:** {{menu.edit.indentSpaces}} e la dimensione della tabulazione (2, 4 o 8 colonne).
- **{{menu.view.invisibles}} (Alt+Shift+V):** mostra gli spazi (·), le tabulazioni (→) e la fine di ogni riga (¶). È ideale per individuare spazi superflui.
- **{{menu.view.wordWrap}}** (Alt+Z) e **{{menu.view.foldAll}} / {{menu.view.unfoldAll}}** facilitano la lettura di file lunghi.
- **{{menu.view.toolbar}}**, **{{menu.view.statusBar}}** e **{{menu.view.minimap}}** mostrano o nascondono la barra degli strumenti, la barra di stato e la mini mappa (la vista ridotta del documento a destra dell'editor). La scelta viene conservata.
- **Dimensione del carattere:** Ctrl++ la aumenta, Ctrl+- la riduce e Ctrl+0 ripristina il valore predefinito.
- **Rientro:** in **{{menu.edit}}**, scegliere tra spazi e tabulazioni e la dimensione (2, 4 o 8 colonne).
- **{{menu.view.fullScreen}}** (F11, in **{{menu.view}}**): mostra solo il documento, a tutto schermo. Premere di nuovo F11, oppure fare clic sul pulsante nell'angolo in alto a destra, per uscire.
- **{{menu.view.toggleTheme}}** (in **{{menu.preferences}}**, subito sotto **{{menu.prefs.styles}}**): passa dalla modalità chiara a quella scura e viceversa. Finché non si sceglie, l'app segue il tema del sistema operativo; la scelta viene ricordata per la volta successiva.

Le preferenze di visualizzazione vengono ricordate per la volta successiva. I testi propri dell'editor, come la casella di ricerca (Ctrl+F) e la tavolozza dei comandi (F1), compaiono in inglese.

![L'app in modalità scura](img/s22-dark-mode.png)

### Maiuscole/minuscole, spazi e fine riga

![Menu Modifica con il sottomenu Converti maiuscole/minuscole aperto](img/s20-menu-edit.png)

In fondo al menu **{{menu.edit}}** sono presenti tre sottomenu:

- **{{menu.edit.eol}}:** converte le fine riga del documento nel formato Windows (CRLF), Unix (LF) o Mac (CR). Una conversione segna il documento come modificato; è sufficiente salvare perché abbia effetto.
- **{{menu.edit.case}}:** con del testo selezionato, scegliere {{menu.edit.caseUpper}} (Ctrl+Shift+U), {{menu.edit.caseLower}} (Ctrl+U), {{menu.edit.caseTitle}} (Alt+U, iniziale maiuscola all'inizio di ogni parola), {{menu.edit.caseSentence}} (Ctrl+Alt+U, solo la prima lettera di ogni frase è maiuscola) oppure le versioni "mista", {{menu.edit.caseTitleBlend}} (Alt+Shift+U) e {{menu.edit.caseSentenceBlend}} (Ctrl+Alt+Shift+U), che rendono maiuscole solo le iniziali e lasciano invariate le altre lettere (le sigle come API restano in maiuscolo).
- **{{menu.edit.spaces}}:** {{menu.edit.trimRight}}, {{menu.edit.trimLeft}} e {{menu.edit.trimBoth}} (Alt+Shift+T) si applicano alla riga del cursore (o alle righe selezionate). {{menu.edit.collapseSpaces}} (Alt+Shift+W) sostituisce due o più spazi consecutivi con uno solo in tutto il documento, senza toccare il rientro all'inizio delle righe.

### MD5, SHA-1, SHA-256 e SHA-512

![Finestra che genera lo SHA-256 di un testo](img/s21-hash.png)

In **{{menu.tools}} → {{menu.tools.hashSubmenu}}**, ogni algoritmo ha due opzioni:

- **{{menu.tools.hashGenerate}}:** apre una finestra; digitare o incollare il testo e il risultato compare subito sotto. **{{hash.copy}}** copia il risultato negli Appunti.
- **{{menu.tools.hashSelection}}:** calcola il risultato dal testo selezionato nel documento e lo copia negli Appunti, pronto da incollare. Nella barra di stato compare un avviso.

### Selezione e colonne

In **{{menu.edit}} → {{menu.edit.selectionColumns}}**:

- **{{menu.edit.columnEditor}}** (**Ctrl+Alt+K**) opera sul blocco rettangolare selezionato (con **Alt+Shift** e il mouse, oppure **Alt+Shift+C**): inserisce o sostituisce testo su ogni riga, elimina il blocco, aggiunge un prefisso o un suffisso e numera le righe con un valore iniziale, un incremento e zeri iniziali.
- **{{menu.edit.splitSelection}}** inserisce un cursore su ogni riga della selezione; **{{menu.edit.cursorAbove}}** e **{{menu.edit.cursorBelow}}** aggiungono cursori.
- **{{menu.edit.selectOccurrences}}** e **{{menu.edit.nextOccurrence}}** selezionano le altre occorrenze della parola, in modo da poterle modificare tutte insieme.

### Allineamento e delimitatori

**{{menu.edit}} → {{menu.edit.alignment}}** allinea le righe selezionate: **{{menu.align.equals}}** allinea le assegnazioni (`=`, `+=`, `:=`) senza confonderle con i confronti; **{{menu.align.separator}}** usa la prima occorrenza di un carattere a scelta; **{{menu.align.delimiters}}** crea colonne a ogni occorrenza, come una tabella; **{{menu.align.left}}**, **{{menu.align.right}}** e **{{menu.align.remove}}** completano il menu.

In **{{menu.edit}} → {{menu.edit.brackets}}**, **{{menu.brackets.match}}** passa da `(` a `)`, da `[` a `]`, da `{` a `}`; **{{menu.brackets.selectInside}}** (**Ctrl+Alt+B**) seleziona ciò che sta tra di essi; **{{menu.brackets.remove}}** elimina la coppia più vicina; e voci come **{{menu.brackets.wrapParentheses}}** racchiudono la selezione. I delimitatori all'interno di stringhe tra virgolette e di commenti vengono ignorati.

### Inserimento HTML

Nei documenti HTML, PHP e di modello (Handlebars, Twig, Razor, Liquid), **{{menu.edit}} → {{menu.edit.html}}** crea collegamenti, immagini, tabelle, elenchi, titoli e altri elementi in una piccola finestra, già con il rientro della riga corrente. Il testo selezionato viene inserito all'interno dell'elemento. Gli indirizzi `javascript:` e `vbscript:` vengono rifiutati.

### Visualizzare HTML

![Pagina HTML con il codice a sinistra e l'anteprima a destra](img/s44-html-preview.png)

Con un documento **.html** o **.htm** attivo, **{{menu.view}} → {{menu.view.htmlPreview}}** (**Ctrl+Shift+V**) mostra la pagina accanto al codice. L'anteprima segue la digitazione (**{{htmlPreview.auto}}**, con un breve ritardo regolabile in **{{menu.preferences}} → {{prefs.title}}**); quando è disattivata, il pannello segnala quando non è aggiornata e **{{menu.view.htmlRefresh}}** la aggiorna subito. **{{menu.view.htmlSplit}}** alterna tra codice e pagina affiancati e solo pagina. Lo stesso comando chiude l'anteprima.

La pagina viene eseguita in modo isolato dall'app. CSS, immagini e tipi di carattere con percorsi relativi vengono caricati dalla cartella del documento (o dalla cartella aperta in Esplora che la contiene); nulla all'esterno di essa viene letto e la barra nella parte inferiore del pannello conta le risorse non trovate o bloccate. Le risorse di Internet sono bloccate: quando la pagina ne usa qualcuna, il pannello offre **{{htmlPreview.allowRemote}}** (solo immagini, stili, tipi di carattere e contenuti multimediali, e solo fino alla chiusura dell'anteprima). Un documento non ancora salvato mostra solo il proprio HTML.

Per impostazione predefinita, gli script non vengono eseguiti. **{{menu.view.htmlInteractive}}** attiva il JavaScript della pagina, con una striscia di avviso permanente e il pulsante **{{htmlPreview.backToSafe}}**; anche in questo caso la pagina non può raggiungere Internet, i file dell'utente né l'app. Usare questa modalità solo con pagine attendibili.

### File di grandi dimensioni

![Log di 1 milione di righe aperto come file di grandi dimensioni, con ricerca nell'intero file](img/s43-large-file.png)

I file fino a **4 GB** si aprono senza bloccare l'app:

- **Da 10 a 50 MB — {{large.status.light}}:** l'intero documento resta nell'editor e può essere modificato normalmente; mini mappa, riduzione dei blocchi, controllo ortografico e visualizzazione formattata vengono disattivati per mantenere veloce l'editor.
- **Da 50 MB a 4 GB — {{large.status.large}}:** il testo viene caricato a parti (alcuni MB alla volta) e modificato nello stesso editor, con evidenziazione della sintassi, cursori multipli e selezione per colonne. I numeri di riga sono quelli del file. Scorrere oltre la parte caricata, usare i tasti freccia sulla prima o sull'ultima riga, **Ctrl+Home**/**Ctrl+End** o la barra di posizione a destra carica la parte adiacente. Mentre il file viene indicizzato (la barra di stato mostra l'avanzamento), è in sola lettura.

In un file di grandi dimensioni, **Ctrl+F** e **Ctrl+H** aprono la barra **{{large.find.find}}**: successivo e precedente (**Enter**, **Shift+Enter**, **F3**), **{{large.find.all}}** e **{{large.find.replaceAll}}** scorrono l'intero file in un'attività separata, con avanzamento e **{{large.op.cancel}}**. **Ctrl+G** passa a una riga qualsiasi. Anche la conversione delle fine riga, la modifica della codifica, **{{menu.tools.hashSubmenu}} → {{large.hashFile}}** e il salvataggio si applicano all'intero file; **{{menu.edit}} → {{large.undoAll}}** annulla una sostituzione o una conversione. Il salvataggio scrive prima un file temporaneo nella stessa cartella e solo dopo sostituisce l'originale; se un altro programma ha modificato il file, l'app chiede prima conferma.

Gli strumenti che richiedono l'intero testo in memoria (visualizzazione formattata, struttura ad albero JSON, confronto, stampa, esportazione, formattazione e invio al cloud) non sono disponibili per i file oltre 50 MB. Le modifiche a un file di grandi dimensioni non vengono conservate nella sessione: alla chiusura, l'app chiede se salvarle.

### Visualizzazione esadecimale

**{{menu.view}} → {{menu.view.hex}}** (**Ctrl+Alt+H**) mostra i byte del file salvato: offset, valori esadecimali e caratteri ASCII. I file di grandi dimensioni vengono letti una parte alla volta. Digitare sopra i valori per modificarli (**Tab** passa dalla colonna esadecimale a quella ASCII e viceversa), cercare sequenze di byte o testo e passare a un offset. Le modifiche raggiungono il disco solo con **{{hex.save}}**; se un altro programma ha modificato il file, l'app chiede prima conferma. **{{hex.backToText}}** torna all'editor.

### Confrontare file

![Due versioni di un file di configurazione confrontate affiancate](img/s32-compare.png)

In **{{menu.view}} → {{menu.view.compare}} → {{menu.tools.compare}}**, scegliere che cosa mettere su ciascun lato: **{{compare.original}}** a sinistra e **{{compare.modified}}** a destra. Ogni lato può essere un documento aperto (con il testo corrente, anche se non salvato) o un file del computer, scelto con **{{compare.openFile}}**; se si scelgono due file contemporaneamente, ciascuno va su un lato. Il file scelto non apre una scheda.

Le righe rimosse sono mostrate in rosso e quelle aggiunte in verde, con le parti modificate evidenziate all'interno della riga. In alto, l'app indica quante differenze ha trovato (o che i file sono identici); le frecce **{{compare.previous}}** e **{{compare.next}}** passano da una differenza all'altra. **{{compare.swap}}** scambia i lati, **{{compare.inline}}** mostra tutto in un unico riquadro e **{{compare.ignoreWhitespace}}** smette di contare il rientro e gli spazi a fine riga. Il confronto è in sola lettura: per apportare modifiche, modificare il documento.

**{{menu.view}} → {{menu.view.compare}}** include anche **{{menu.compare.withFile}}**, che confronta il documento corrente con un file del computer, e **{{menu.compare.withSaved}}**, che mostra che cosa è cambiato dall'ultimo salvataggio. **{{compare.onlyChanges}}** nasconde le parti identiche. Mentre la finestra è aperta, **Alt+F5** e **Alt+Shift+F5** passano alla differenza successiva e a quella precedente.

### Terminale

In **{{menu.tools}} → {{menu.tools.openTerminal}}** (Ctrl+Shift+Y) si apre un terminale subito sotto il documento, nella cartella personale: PowerShell in Windows e la shell dell'utente (di solito bash) in Linux. Digitare i comandi e vedere i risultati direttamente lì; il documento resta aperto sopra ed è possibile trascinare il divisore tra i due.

- Ogni clic apre un altro terminale in una propria scheda (Terminale 1, Terminale 2…). La **×** della scheda chiude il terminale; lo fa anche il comando `exit`.
- Con del testo selezionato nel terminale, Ctrl+C lo copia; senza selezione, Ctrl+C interrompe il comando in esecuzione. Ctrl+V incolla.
- Finché il cursore è nel terminale, i tasti vengono inviati a esso (Ctrl+W, Ctrl+R…) invece che alle scorciatoie dell'app.
- I terminali non tornano alla successiva apertura dell'app.

### Console SSH/Telnet

In **{{menu.tools}} → {{menu.tools.sshConsole}}** (Ctrl+Shift+J) si apre una console sotto il documento per lavorare su server remoti tramite SSH. Fare clic su **{{remote.newConnection}}**, inserire un nome, il server, la porta e l'utente e scegliere l'autenticazione: password, chiave privata (scelta sul computer, con o senza passphrase) o agente SSH. È anche possibile passare attraverso un proxy HTTP, SOCKS4 o SOCKS5.

![Console SSH con una sessione aperta sotto il documento](img/s45-ssh-console.png)

- Alla prima connessione a un server, l'app mostra l'impronta digitale della sua chiave e chiede se ci si fida; se la chiave cambia in seguito, la connessione viene bloccata (potrebbe trattarsi di un attacco). Per accettare intenzionalmente una nuova chiave, dimenticare la vecchia identità in **{{menu.remote.settings}}**.
- Senza una password salvata, questa viene richiesta durante la connessione. Selezionare l'opzione di memorizzazione per conservarla nell'archivio protetto del sistema; altrimenti resta solo in memoria fino alla chiusura dell'app.
- **{{remote.newSession}}** apre un'altra sessione in una propria scheda; **{{menu.remote.reconnect}}** riapre una sessione interrotta. Incollare più righe richiede una conferma prima dell'invio.
- **{{menu.remote.toggleLog}}** scrive in un file locale ciò che compare sullo schermo (potrebbe contenere dati sensibili, quindi la prima volta viene mostrato un avviso). La cartella e il periodo di conservazione si trovano nelle impostazioni della console.
- **{{menu.remote.sftp}}** crea (o riutilizza) una connessione SFTP in Trasferimenti con gli stessi dati e apre il gestore di file del server. I file aperti tramite di essa vengono inviati al server al salvataggio (Ctrl+S), dopo aver verificato se sono stati modificati lì.
- Telnet, che non è crittografato, è disattivato per impostazione predefinita. Per apparecchiature obsolete, attivarlo in **{{menu.remote.settings}}** (è prevista una conferma); la password di una connessione Telnet non viene mai memorizzata.

### Controllo ortografico

![Parola sottolineata e correzioni suggerite](img/s11a-spelling.png)

Nei documenti Markdown, di testo (.txt) e LaTeX, le parole che non sono nel dizionario vengono sottolineate in rosso. Codice, collegamenti, indirizzi, sigle e testo tra apici inversi non vengono controllati, e i file di log e CSV sono esclusi.

- Posizionare il cursore sulla parola e premere **Ctrl+.** (oppure fare clic con il pulsante destro e scegliere **{{spell.suggestions}}**) per vedere i suggerimenti. Sceglierne uno per sostituire la parola.
- **{{spell.addToDictionary}}** fa sì che la parola venga accettata da quel momento in poi, in tutte le lingue.
- **{{menu.tools}} → {{menu.tools.spellCheck}}** (oppure **F7**) attiva e disattiva il controllo.
- Il controllo usa la lingua dell'interfaccia. Per controllare in un'altra lingua, scegliere una delle opzioni **{{spell.source}}: Deutsch**, **{{spell.source}}: English**… in **{{menu.tools}} → {{menu.tools.spellSubmenu}}** — sono disponibili i dizionari di tedesco, spagnolo, francese, inglese, portoghese brasiliano e portoghese europeo. **{{menu.tools.spellAuto}}** torna a seguire l'interfaccia.

I dizionari sono inclusi nell'applicazione, quindi il controllo funziona offline.

### Assistente IA (Ollama)

L'**{{ai.title}}** usa un modello di IA eseguito sul proprio computer tramite Ollama (ollama.com): nulla viene inviato a Internet. Aprire il pannello con **{{menu.tools}} → {{menu.tools.ai}}** oppure **Ctrl+Shift+I**. Se Ollama non è ancora presente sul computer, il pannello guida l'installazione: in Windows, **{{ai.install.button}}** scarica il programma di installazione ufficiale, ne verifica la firma digitale e apre la sua finestra per completare l'operazione; in Linux, **{{ai.install.openTerminal}}** digita il comando ufficiale nel terminale dell'app perché lo si possa controllare e confermare (richiede sudo). Se Ollama è fermo, usare **{{ai.install.start}}**. Quindi scegliere un modello in **{{ai.install.pullTitle}}** e seguire il download; **{{ai.install.delete}}** libera spazio.

- Scegliere il modello, digitare la domanda e osservare la risposta mentre viene generata; **{{ai.stop}}** la interrompe e **{{ai.newChat}}** ricomincia da capo.
- Le **{{ai.quick.label}}** operano sulla selezione (o sull'intero documento): **{{ai.quick.explain}}**, **{{ai.quick.improve}}**, **{{ai.quick.fix}}**, **{{ai.quick.summarize}}**, **{{ai.quick.translate}}**, **{{ai.quick.document}}** e **{{ai.quick.tests}}**.
- Nei blocchi di codice della risposta, usare **{{ai.code.copy}}**, **{{ai.code.insert}}** o **{{ai.code.replace}}**.
- La conversazione resta solo in memoria e scompare alla chiusura dell'app. Per impostazione predefinita, l'assistente comunica solo con un Ollama presente su questo computer.
## 6. Markdown

![Documento Markdown in modalità di modifica, con la barra di formattazione](img/s03-markdown-edit.png)

I file Markdown (.md) si aprono **formattati** e puoi continuare a scrivere direttamente nel testo formattato. La barra di formattazione applica la formattazione alla posizione del cursore o alla selezione: titoli, elenco puntato, elenco numerato, rientro, **grassetto** (Ctrl+B), *corsivo* (Ctrl+I), ~~barrato~~ (Ctrl+Shift+X), collegamento, tabella e cancella formattazione. Ctrl+Z e Ctrl+Y annullano e ripetono.

Per vedere e modificare il sorgente Markdown, fai clic su **{{toolbar.editText}}** (oppure premi **Ctrl+Shift+E**); per tornare al testo formattato, fai clic su **{{toolbar.preview}}**. La barra di formattazione funziona in entrambe le modalità.

Quando modifichi il testo formattato, il Markdown viene riscritto in uno stile standard (ad esempio, elenchi con `-`). I documenti che contengono HTML sono di sola lettura in questa modalità, in modo che l'HTML non vada perso: modificali con **{{toolbar.editText}}**. Per aprire un collegamento nel browser, usa Ctrl+clic. Le immagini appaiono come un'etichetta con il loro nome e il loro indirizzo viene conservato nel file.

## 7. File JSON

![Un file JSON come albero, con un elemento selezionato](img/s04-json-tree.png)

I file .json si aprono come **albero**. Fai clic sulla freccia di un elemento per aprire o chiudere quella parte. Usa **{{menu.view.unfoldAll}}** e **{{menu.view.foldAll}}** per aprire o chiudere tutto. Quando fai clic su un elemento, la barra mostra il suo percorso e puoi copiare il **{{json.path}}** o il **{{json.value}}**. Gli elenchi molto lunghi vengono mostrati poco alla volta, con un pulsante per mostrarne altri.

Per modificare, fai clic su **{{toolbar.editText}}**. In modalità di modifica, il pulsante **{{toolbar.formatJson}}** (Shift+Alt+F) riordina il file.

![Messaggio di errore per JSON non valido, con riga e colonna](img/s05-json-error.png)

Se il file contiene un errore, l'applicazione spiega il problema e indica la riga e la colonna. Il pulsante **{{json.editGoToError}}** apre l'editor esattamente in corrispondenza dell'errore.

### Strumenti JSON e XML

In **{{menu.tools}} → {{menu.tools.structured}}**, il sottomenu **JSON** formatta (**Ctrl+Alt+J**), minimizza, ordina le chiavi, convalida (comprese le chiavi duplicate) e convalida rispetto a uno **JSON Schema** scelto tra i documenti aperti o dal disco, senza scaricare nulla. Inoltre esegue l'escape e l'unescape del testo da usare all'interno di una stringa JSON. Il sottomenu **XML** formatta (**Ctrl+Alt+X**), minimizza, convalida e verifica la struttura (elemento radice, conteggi, profondità e spazi dei nomi). Le entità esterne e i DTD non vengono mai risolti. Gli errori compaiono nel pannello **{{bottom.problems}}** e sono sottolineati nell'editor.

### Dati tabulari (CSV)

![Query SQL su un file CSV, con il risultato raggruppato](img/s37-csv-query.png)

In **{{menu.tools}} → {{menu.tools.tabular}}**, **{{menu.csv.validate}}** (**Ctrl+Alt+V**) rileva il delimitatore, verifica che ogni riga abbia lo stesso numero di campi, segnala le virgolette non chiuse e le intestazioni vuote o duplicate, e suggerisce il tipo di ogni colonna. **{{menu.csv.query}}** interroga i dati con SQL (la tabella si chiama `data`) oppure costruendo la query nella scheda **{{csvQuery.tab.visual}}**: colonne, filtri, raggruppamento, ordinamento e limite. **Ctrl+Invio** la esegue e **{{csvQuery.toDocument}}** apre il risultato in una nuova scheda.

## 8. Client API

![Client API con una richiesta inviata e la risposta come albero](img/s23-api-request.png)

Il Client API permette di testare i servizi web (API): si costruisce una richiesta, la si invia e si controlla la risposta senza uscire dall'editor. Ogni richiesta è un file **.apireq** che puoi salvare, copiare e versionare come qualsiasi altro file.

### Aprirlo

- Premi **Ctrl+Shift+A**, oppure usa **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiClient}}**.
- Oppure usa **{{menu.file}} → Nuovo - {{newGroup.api}} → .apireq ({{newType.apireq}})**.

Il documento si apre nel **{{apiClient.builder}}**. Per vedere e modificare il file come testo (JSON), fai clic su **{{toolbar.editText}}**.

### Costruire la richiesta

Scegli il **{{apiClient.method}}** (GET, POST…) e digita l'indirizzo in **{{apiClient.url}}**. I dettagli si trovano nelle schede:

- **{{apiClient.tab.params}}**: i parametri della query. Ciò che digiti nell'URL compare qui, e viceversa.
- **{{apiClient.tab.auth}}**: come identificarsi presso il servizio (vedi sotto).
- **{{apiClient.tab.headers}}**: le intestazioni della richiesta.
- **{{apiClient.tab.body}}**: il contenuto che invii. In **{{apiClient.body.type}}** puoi scegliere JSON, XML, testo, HTML, un modulo, un modulo con file, un file binario, GraphQL, SOAP oppure nessun corpo.
- **{{apiClient.tab.settings}}**: timeout, reindirizzamenti, proxy, certificati e **{{apiClient.settings.verifyTls}}**. Disattiva il controllo solo in ambienti di test.

In qualsiasi campo, usa <code>&#123;&#123;nome&#125;&#125;</code> per inserire una variabile dell'ambiente attivo.

### Inviare e leggere la risposta

Fai clic su **{{apiClient.send}}** oppure premi **Ctrl+Invio**. Mentre la richiesta è in esecuzione, **Esc** la annulla. Il pulsante con la freccia accanto offre **{{apiClient.sendDownload}}**, che scrive il corpo direttamente in un file (utile per risposte di grandi dimensioni o binarie).

La risposta mostra stato, tempo e dimensione, con le schede **{{apiClient.response.tab.body}}**, **{{apiClient.response.tab.headers}}**, **{{apiClient.response.tab.cookies}}**, **{{apiClient.response.tab.tests}}** e **{{apiClient.response.tab.timings}}**. Il corpo può essere mostrato come **{{apiClient.response.view.tree}}** (per aprire e chiudere parti del JSON), **{{apiClient.response.view.pretty}}** o **{{apiClient.response.view.raw}}**. Usa **{{apiClient.response.saveResponse}}** per conservare la risposta in un file .apiresp e **{{apiClient.response.openBody}}** per modificarla come un normale documento.

### Autorizzazione

Nella scheda **{{apiClient.tab.auth}}**, scegli il **{{apiClient.auth.type}}**: API Key, Basic Auth, Bearer Token, OAuth 1.0 o OAuth 2.0. OAuth 2.0 offre i flussi **{{apiClient.oauth.flow.authorizationCode}}**, **{{apiClient.oauth.flow.clientCredentials}}**, **{{apiClient.oauth.flow.deviceCode}}** e **{{apiClient.oauth.flow.password}}**; fai clic su **{{apiClient.oauth.getToken}}** e, se necessario, si apre il browser di sistema per autorizzare l'accesso. Con **{{apiClient.auth.inherit}}**, la richiesta usa l'autorizzazione impostata nella raccolta.

Per password e token, usa una variabile segreta (vedi "Ambienti e segreti"): in questo modo il valore non viene mai scritto nel file della richiesta.

### Test ed estrazioni

Nella scheda **{{apiClient.tab.tests}}**:

- **{{apiClient.tests.assertions}}**: regole verificate a ogni invio, come "lo stato è uguale a 200", "il corpo contiene un testo" o "il JSONPath esiste". Il risultato compare nella scheda **{{apiClient.response.tab.tests}}** della risposta.
- **{{apiClient.tests.extractions}}**: memorizzano un valore della risposta (ad esempio un token) in una variabile d'ambiente, da usare nelle richieste successive.

### Ambienti e segreti

![Ambiente API con una variabile normale e una segreta](img/s24-api-environment.png)

Un ambiente raggruppa variabili, come l'indirizzo del server di test e quello di produzione. Usa **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiEnvironments}}** per crearne uno (un file **.apienv**) e scegli quello attivo nel selettore **{{apiClient.env.select}}**.

- Seleziona **{{apiClient.env.secret}}** nelle variabili sensibili. Il valore viene cifrato su questo computer e **non viene scritto nel file .apienv**.
- Seleziona **{{apiClient.env.production}}** in un ambiente di produzione: l'app chiede conferma prima di inviare POST, PUT, PATCH e DELETE.
- I cookie ricevuti vengono conservati separatamente per ogni ambiente; visualizzali o eliminali in **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiCookies}}**.

### Raccolte e cronologia

Una raccolta è una cartella con le richieste e il file **.apicol**, che contiene l'autorizzazione e le variabili condivise. Nella barra laterale, la sezione **{{apiClient.col.section}}** elenca le raccolte presenti nelle cartelle aperte; fai clic con il pulsante destro del mouse per creare richieste e cartelle, **{{apiClient.col.run}}**, **{{apiClient.col.export}}**, **{{apiClient.col.document}}** (genera la documentazione della raccolta) e **{{apiClient.col.settings}}**.

La **{{apiClient.history.section}}** (disponibile anche in **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiHistory}}**) elenca le ultime richieste inviate e puoi cancellarla quando vuoi.

### Importare, esportare e generare codice

- **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiImport}}** importa richieste da file cURL, Postman, OpenAPI/Swagger, Insomnia, HAR e .http. Fai clic su **{{apiClient.import.analyze}}** per vedere cosa verrà importato e scegli **{{apiClient.import.asCollection}}** o **{{apiClient.import.openInTabs}}**. Anche incollando un comando cURL nell'URL viene proposta l'importazione.
- **{{apiClient.col.export}}** salva la raccolta come Postman, OpenAPI, HAR, .http o cURL. I valori delle variabili segrete non vengono mai esportati.
- Il pulsante **{{apiClient.code}}** apre **{{apiClient.codegen.title}}** e mostra la richiesta in vari linguaggi, pronta da copiare.

### Eseguire una raccolta

In **{{apiClient.col.run}}**, scegli le richieste, l'ambiente, il numero di iterazioni e il ritardo tra di esse. Un file di dati (CSV o JSON) ripete l'esecuzione con i valori di ogni riga e **{{apiClient.runner.stopOnFailure}}** si ferma al primo errore. Fai clic su **{{apiClient.runner.start}}**: il risultato si apre come report (**.apirun**) con totali, tempi e i test di ogni richiesta. Con **{{apiClient.report.export}}** il report può essere salvato come JUnit XML, HTML o Markdown.

### GraphQL

In **{{apiClient.body.type}}**, scegli GraphQL per scrivere la **{{apiClient.graphql.query}}** e le **{{apiClient.graphql.variables}}**. Con **{{apiClient.graphql.loadSchema}}**, l'app legge lo schema del server, mostra la documentazione dei tipi e offre il completamento automatico.

Quando l'operazione selezionata è una **subscription**, compare il pulsante **{{apiClient.graphql.subscribe}}**: l'app apre un WebSocket (protocollo graphql-transport-ws) verso l'indirizzo della richiesta ed elenca gli eventi ricevuti sotto l'editor. Fai clic su **{{apiClient.mock.stop}}** per terminare.

### SOAP e WSDL

In **{{apiClient.body.type}}**, scegli SOAP, la **{{apiClient.soap.version}}** (1.1 o 1.2) e la SOAPAction; **{{apiClient.soap.template}}** compila una busta vuota. Per creare richieste a partire da un servizio, usa **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiImport}}** con il file WSDL: ogni operazione diventa una richiesta con una busta di esempio. Nei test e nelle estrazioni, la destinazione XPath legge le risposte XML (ad esempio, <code>//*[local-name()='Result']</code>).

### WebSocket

Usa **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiWebSocket}}** per creare una connessione (un file **.apiws**). Digita l'**{{apiClient.ws.url}}** (ws:// o wss://), le intestazioni e i sottoprotocolli, quindi fai clic su **{{apiClient.ws.connect}}**. Scrivi il messaggio (testo, JSON o binario in base64) e invialo con **Ctrl+Invio**. Il **{{apiClient.ws.log}}** mostra i messaggi inviati e ricevuti con ora e dimensione; puoi filtrarlo, metterlo in pausa e cancellarlo. Usa **{{apiClient.ws.saveMessage}}** per conservare i messaggi che invii spesso.

### Server fittizio (mock)

Un server fittizio (mock) risponde al posto dell'API reale, con risposte già note. Nella risposta di una richiesta salvata, fai clic su **{{apiClient.response.saveExample}}**: l'app memorizza l'esempio accanto alla richiesta. Poi fai clic con il pulsante destro del mouse sulla raccolta e scegli **{{apiClient.col.mock}}** (oppure **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiMock}}**). Le route derivano dagli esempi salvati o da un file OpenAPI; regola stato e ritardo di ciascuna e fai clic su **{{apiClient.mock.start}}**. Il server risponde solo su questo computer, a meno che tu non selezioni **{{apiClient.mock.lan}}**, e si arresta da solo dopo 8 ore senza chiamate.

### gRPC

Usa **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiGrpc}}** per creare una chiamata (un file **.apigrpc**). Inserisci l'**{{apiClient.grpc.address}}**, seleziona **{{apiClient.grpc.tls}}** se il server lo richiede e scegli l'**{{apiClient.grpc.source}}**: **{{apiClient.grpc.source.reflection}}** oppure **{{apiClient.grpc.source.proto}}**. Fai clic su **{{apiClient.grpc.load}}**, scegli il servizio e il metodo e usa **{{apiClient.grpc.useTemplate}}** per avviare il messaggio JSON. Le chiamate unarie e server-streaming usano **{{apiClient.grpc.invoke}}**; per lo streaming client o bidirezionale, usa **{{apiClient.grpc.start}}**, **{{apiClient.grpc.send}}** e **{{apiClient.grpc.end}}**. Messaggi, metadati e stato compaiono nell'elenco degli eventi.

### Monitor

Un monitor ripete l'esecuzione di una raccolta ogni pochi minuti e invia una notifica di sistema quando qualcosa non riesce (e di nuovo quando torna a funzionare). Fai clic con il pulsante destro del mouse sulla raccolta e scegli **{{apiClient.col.monitor}}** (oppure **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiMonitor}}**), imposta l'intervallo, l'ambiente e le richieste, quindi salva. Il grafico mostra il tempo di ogni esecuzione, con gli errori in rosso; **{{apiClient.monitor.runNow}}** la esegue subito. I monitor funzionano solo mentre l'app è aperta e riprendono da soli quando la riapri.

### Script

Nella scheda **{{apiClient.tab.tests}}**, sotto le asserzioni, ci sono due script JavaScript facoltativi: **{{apiClient.scripts.pre}}** (può modificare URL, intestazioni e corpo) e **{{apiClient.scripts.post}}** (può verificare la risposta con <code>test</code> e <code>expect</code> e conservare valori con <code>env.set</code>). L'alias <code>pm</code> accetta le basi degli script di Postman. Gli script vengono eseguiti in isolamento, senza rete, file o accesso al computer, e con limiti di tempo e memoria; ciò che scrivono con <code>console.log</code> compare nel blocco **{{apiClient.scripts.console}}** della risposta.

Gli script che non hai scritto tu (importati o ricevuti da altri) non vengono eseguiti automaticamente: la richiesta mostra un avviso con **{{apiClient.scripts.trustCollection}}**. L'attendibilità vale solo su questo computer e viene revocata se gli script cambiano.

### IA nel Client API

Nel pannello della risposta, **{{ai.api.explain}}** chiede all'assistente di spiegare la risposta e **{{ai.api.suggestTests}}** suggerisce asserzioni per la scheda **{{apiClient.tab.tests}}**. Fai clic con il pulsante destro del mouse su una raccolta e scegli **{{ai.api.document}}** per scriverne la documentazione. Le intestazioni di autenticazione e i valori segreti non vengono inviati al modello.

Negli script, <code>pm.sendRequest</code> esegue richieste ausiliarie (ad esempio per ottenere un token), con le stesse regole sui segreti delle richieste normali e al massimo 10 per script.

### Sicurezza

- Ogni richiesta parte dal tuo computer, tramite l'app; nulla passa attraverso i nostri server.
- Password, token e valori segreti sono conservati nel deposito credenziali del sistema operativo (cifrati). Se il sistema non dispone di un deposito, rimangono solo in memoria e vengono persi alla chiusura dell'app.
- Questi valori **non** vengono mai scritti in file (.apireq, .apienv, .apicol), esportazioni, codice generato, log o nel cloud. Anche la cronologia e i cookie restano solo su questo computer.
- Solo le risposte salvate e i report di una raccolta possono essere sincronizzati nel cloud, e solo se attivi **{{apiClient.col.syncResponses}}**.

## 9. Ricerca nei file

![Pannello di ricerca con i risultati raggruppati per file](img/s06-search.png)

Apri una cartella e scegli **{{menu.search}} → {{menu.search.findInFiles}}** (**Ctrl+Shift+F**). Si apre il pannello inferiore.

1. Digita il testo e fai clic su **{{search.run}}** (oppure premi Invio).
2. Affina la ricerca con i tre pulsanti accanto: **{{search.caseSensitive}}**, **{{search.wholeWord}}** e **{{search.regex}}**.
3. Per limitare i file, scrivi un filtro come `*.md, docs/**`.
4. I risultati compaiono raggruppati per file, con riga e colonna. Fai clic su un risultato per aprire il file e selezionare la corrispondenza.

Per sostituire il testo, digita il nuovo testo nel campo di sostituzione e fai clic su **{{search.replaceAll}}**. Deseleziona i file che non devono cambiare. L'applicazione chiede conferma, perché **la sostituzione viene scritta direttamente nei file e non può essere annullata dall'editor**. I file aperti con modifiche non salvate vengono saltati, così non perdi il lavoro.

La ricerca non entra in cartelle come `node_modules` e `.git`, né nei file binari o di dimensioni superiori a 5 MB. Mostra al massimo 5.000 corrispondenze per volta.

### Sostituzione multipla, Vai a e simboli

- **{{menu.search.multiReplace}}** (**Ctrl+Shift+H**) applica in ordine un elenco di regole al documento (o solo alla selezione), ciascuna con testo semplice o un'espressione regolare, distinzione tra maiuscole e minuscole e parola intera. **{{multiReplace.count}}** mostra quante sostituzioni farà ciascuna regola prima di usare **{{multiReplace.replaceAll}}**, e un solo Ctrl+Z annulla tutto.
- **{{menu.search.findNext}}** (**F3**) e **{{menu.search.findPrevious}}** (**Shift+F3**) ripetono l'ultima ricerca.
- **{{menu.search.goTo}}** (**Ctrl+Alt+G**) passa a una riga e colonna (`120:5`) o a una posizione di carattere.
- In **{{menu.search.symbols}}**, **{{menu.symbols.find}}** (**Ctrl+T**) elenca funzioni, classi e titoli; **{{menu.symbols.definition}}** (**F12**) e **{{menu.symbols.references}}** (**Shift+F12**) usano l'editor stesso per TypeScript e JavaScript e, per gli altri linguaggi, i documenti aperti e l'indice creato da **{{menu.symbols.index}}**.

### Analisi del codice e pannello Problemi

![Pannello Problemi con gli avvisi dell'analisi di un CSV](img/s38-problems.png)

**{{menu.tools}} → {{menu.tools.codeAnalysis}} → {{menu.lint.document}}** (**Ctrl+Alt+L**) controlla la sintassi di JSON, XML e CSV, la diagnostica dell'editor (TypeScript, JavaScript, CSS e HTML), gli spazi finali, il rientro misto e i commenti TODO. **{{menu.lint.project}}** analizza tutti i file della cartella aperta. I risultati vanno nel pannello **{{bottom.problems}}**, accanto alla ricerca, con filtri per gravità e per testo; fai clic su un elemento per raggiungerlo, oppure usa **Alt+F8** e **Alt+Shift+F8**. **{{menu.lint.config}}** attiva o disattiva ogni regola.
## 10. Lingua, codifica e fine riga

![Menu Codifica](img/s09-menu-encoding.png)

- **{{menu.language}}:** l'applicazione sceglie il linguaggio in base all'estensione del file e usa i colori per facilitare la lettura. Per cambiare il linguaggio di un documento, apri il menu e scegline un altro.

![Menu Linguaggio](img/s10-menu-language.png)

- **{{menu.encoding}}:** le prime cinque opzioni (**UTF-8**, **{{menu.encoding.utf8bom}}**, **ANSI**, **{{menu.encoding.ucs2be}}** e **{{menu.encoding.ucs2le}}**) rileggono il file con quella codifica, per correggere i caratteri accentati in un file aperto con la codifica sbagliata; quella selezionata è la codifica corrente. I file senza BOM che non sono UTF-8 validi si aprono come **ANSI** (Windows-1252). Le opzioni **Converti in** mantengono il testo e modificano la codifica usata al salvataggio successivo; i caratteri che non esistono in ANSI diventano "?" (l'app avvisa prima). Puoi anche scegliere la fine riga **Windows (CRLF)**, **Unix (LF)** o **Mac (CR)**. Una conversione segna il documento come modificato; basta salvare perché abbia effetto.
  - **{{menu.encoding.autoFormat}}** (Alt+Shift+F) rimuove i doppi spazi dal documento (il rientro delle righe viene mantenuto) e lo formatta secondo lo stile standard del linguaggio: Python come Python (PEP 8), C e C++ nello stile LLVM, Java nello stile Google, C# nello stile Microsoft, Go con gofmt, e JavaScript, TypeScript, JSON, CSS, HTML, Markdown, YAML, PHP e XML con Prettier; anche Lua, Shell e SQL. Funziona offline. Per i linguaggi senza formattatore (Rust, PowerShell, Batch, LaTeX, INI, TOML e testo) vengono rimossi solo i doppi spazi, e la barra di stato lo indica. Se il codice contiene un errore di sintassi, una finestra mostra la riga dell'errore.
  - In Python, se manca il rientro, viene dedotto: dopo una riga che termina con `:` il blocco si apre di un livello; i blocchi `if`, `for`, `while`, `try` e `with` prendono la riga successiva; il corpo di un `def` prosegue fino a una riga vuota o a un `return`. Controlla il risultato, perché in Python il rientro cambia il comportamento del programma. Le virgolette restano come le hai scritte. Nota: vengono rimossi anche i doppi spazi all'interno delle stringhe tra virgolette. Ctrl+Z annulla tutto in una volta sola.
  - **{{menu.encoding.url}}** (Alt+Shift+E) codifica il testo selezionato nel formato degli indirizzi web (URL) (`my page` diventa `my%20page`); se il testo è già codificato, lo decodifica. In un indirizzo completo (`https://…`), i separatori `: / ? & = #` vengono mantenuti.

La codifica e la fine riga correnti compaiono nella barra di stato.

## 11. Frammenti e macro

![Finestra Frammenti](img/s12-snippets.png)

I **frammenti (snippet)** sono porzioni di testo già pronte. Apri **{{menu.tools}} → {{menu.tools.snippets}}**. L'applicazione ne include già alcuni: `data`, `hora`, `codigo`, `tarefa`, `tabela`, `link` e `cabecalho`. Per usarne uno, digita la sua scorciatoia nell'editor e scegli il suggerimento (oppure premi Ctrl+Space), oppure fai clic su **{{snippets.insert}}** nella finestra. Per crearne uno tuo, fai clic su **{{snippets.new}}** e assegna un nome, una scorciatoia e il testo. Nel testo, `$1` e `${2:default}` indicano i punti in cui il cursore si ferma, e `$0` è la posizione finale. I frammenti dell'applicazione non possono essere modificati, ma puoi duplicarli.

![Finestra Macro](img/s13-macros.png)

Le **macro** ripetono una sequenza di azioni eseguite. Premi **Ctrl+Shift+R** per avviare la registrazione, digita o modifica ciò che vuoi, quindi premi di nuovo **Ctrl+Shift+R** per interromperla. Dopo, **Ctrl+Shift+M** esegue l'ultima registrazione. In **{{menu.tools}} → {{menu.tools.macroSubmenu}} → {{menu.tools.macros}}** scegli quante volte ripeterla e puoi salvare la macro con un nome. Cosa viene registrato: testo digitato, testo incollato, tasti freccia, Home, End, Backspace, Delete, Tab, Enter e comandi di menu. I clic del mouse e Ctrl+Z non vengono registrati.

## 12. Controllo del codice sorgente (Git, GitHub e GitLab)

![Area Controllo del codice sorgente con un file modificato e il messaggio di commit](img/s28-git-panel.png)

L'app funziona con il Git installato nel computer. Apri la cartella del progetto (**{{menu.file}} → {{menu.file.openFolder}}**): se è un repository Git, l'area **{{sidebar.git}}** della barra laterale mostra il branch corrente, i file modificati e il campo del messaggio di commit, mentre il piè di pagina mostra il branch e il numero di modifiche (un clic su di esso mostra l'area). Tutto ciò che è locale funziona senza Internet, e l'app non interroga continuamente il repository: l'area si aggiorna dopo ogni operazione, quando salvi un file del repository o con il pulsante **{{sidebar.refresh}}**.

![Sottomenu Strumenti → Utilizza Git](img/s29-git-menu.png)

### Git

I comandi si trovano in **{{menu.tools}} → {{menu.tools.git}}**:

- **{{menu.git.init}}**, **{{menu.git.clone}}** e **{{menu.git.open}}** avviano un repository: nella cartella aperta (o in una che scegli), da un indirizzo HTTPS o SSH, oppure in una cartella che è già un repository.
- Nell'area **{{sidebar.git}}**, i file compaiono in **{{git.group.staged}}**, **{{git.group.changes}}** e **{{git.group.untracked}}**. I pulsanti su ogni riga aggiungono all'area di staging (+), rimuovono dall'area di staging (−) o scartano le modifiche; un clic sul nome mostra le differenze. Lo scarto chiede sempre conferma, perché non può essere annullato.
- Scrivi il messaggio e fai clic su **{{git.action.commit}}** (oppure **Ctrl+Enter** nel campo). **{{git.amend}}** sostituisce l'ultimo commit.
- **{{menu.git.branches}}** crea, cambia ed elimina i branch; **{{menu.git.history}}** mostra i commit e le differenze di ciascuno; **{{menu.git.compare}}** confronta due commit, branch o tag.
- **{{menu.git.fetch}}**, **{{menu.git.pull}}** e **{{menu.git.push}}** si sincronizzano con il remoto (anche tramite i pulsanti nel titolo dell'area). Le operazioni lunghe possono essere annullate.
- **{{menu.git.stash}}** mette da parte le modifiche per dopo e **{{menu.git.tags}}** crea i tag (con push facoltativo sul remoto).
- In caso di conflitto di merge, l'area elenca i file: aprili e risolvi le sezioni contrassegnate, oppure mantieni **{{git.conflicts.ours}}** o **{{git.conflicts.theirs}}**, segna come risolto ed esegui il commit; **{{git.conflicts.abort}}** annulla il merge.
- **{{menu.git.settings}}** imposta nome, e-mail e altre opzioni per il repository o globalmente (la configurazione globale chiede conferma) e consente di scegliere un altro eseguibile di Git.

Se Git non è installato, l'area mostra **{{git.install.title}}**: in Windows, il comando winget viene digitato nel terminale dell'app (oppure si apre la pagina ufficiale di download); in Linux, il comando del gestore di pacchetti della distribuzione (apt, dnf, pacman o zypper). Il comando non viene eseguito automaticamente: controllalo, premi Enter e poi **{{git.install.recheck}}**.

### GitHub

In **{{menu.tools}} → {{menu.tools.github}}**, **{{menu.github.connect}}** collega l'app al tuo account tramite la GitHub App: l'app mostra un codice, tu apri github.com/login/device, accedi e digiti il codice. La tua password non passa mai dall'app, e l'accesso viene conservato nel vault delle password del sistema (senza vault, solo fino alla chiusura dell'app). **{{menu.github.disconnect}}** termina la connessione. Il Client ID della GitHub App si trova in **{{menu.github.settings}}**.

Una volta connesso, lo stesso menu offre:

- **{{menu.github.repositories}}**: i tuoi repository, da clonare o aprire nel browser. **{{menu.github.createRepository}}** crea un repository e, se la cartella aperta è un repository senza remoto, vi pubblica il branch corrente.
- **{{menu.github.pullRequests}}** e **{{menu.github.issues}}** del repository aperto: elenca, crea, commenta, chiudi e riapri.
- **{{menu.github.releases}}**: le release e i file di ciascuna. Creare ed eliminare le release richiede il permesso di scrittura sul repository.
- **{{menu.github.actions}}**: i workflow e le relative esecuzioni; un workflow manuale può essere avviato (con conferma).

I maintainer e gli amministratori del repository possono inoltre, nelle release, usare **{{github.installers.title}}**: l'app avvia i workflow dei programmi di installazione per Windows e Linux per il tag scelto, segue le esecuzioni e controlla i file di checksum. I file della release vengono sostituiti solo se tutto riesce; in caso di errore, quelli attuali restano al loro posto.

### GitLab

![Finestra GitLab con la pipeline di un progetto, i relativi job e il log di un job](img/s46-gitlab.png)

In **{{menu.tools}} → {{menu.tools.gitlab}}**, **{{menu.gitlab.connect}}** elenca le istanze: GitLab.com è preconfigurato e **{{gitlab.instance.add}}** aggiunge un'istanza GitLab Self-Managed (nome, indirizzo https e Application ID di un'applicazione OAuth creata nell'istanza). La connessione usa il codice dispositivo quando l'istanza lo offre, oppure la pagina di autorizzazione nel browser; il token viene conservato nel vault delle password del sistema ed è usato solo dal processo principale (durante la clonazione, viene inserito solo nell'intestazione della richiesta Git, mai in `.git/config`). Gli indirizzi http sono accettati solo con **{{gitlab.instance.allowHttp}}**, nelle reti di test.

Una volta connesso, le schede della finestra offrono:

- **{{menu.gitlab.projects}}**: cerca i progetti a cui hai accesso, per clonarli o per scegliere il progetto per le altre schede (con una cartella aperta il cui remoto è su GitLab, la scelta è automatica).
- **{{menu.gitlab.mergeRequests}}** e **{{menu.gitlab.issues}}**: elenca, crea, commenta, approva, esegui il merge (con conferma), chiudi e riapri.
- **{{menu.gitlab.releases}}**: le release del progetto; creare ed eliminare (con conferma) richiede il permesso di sviluppatore.
- **{{menu.gitlab.pipelines}}**: le pipeline, i relativi job e il log di un job; riprova, annulla o avvia job manuali ed esegui una pipeline (con conferma).

## 13. Trasferimento di file (FTP, FTPS e SFTP)

![Area Trasferimento di file connessa a un server SFTP, con un file remoto aperto per la modifica](img/s33-transfer-panel.png)

L'app carica e scarica file su server **SFTP** (SSH), **FTPS** (FTP su TLS, esplicito o implicito) e **FTP**. I comandi si trovano in **{{menu.tools}} → {{menu.tools.transfer}}**; al primo utilizzo, l'area **{{sidebar.transfer}}** compare nell'elenco in alto nella barra laterale (rimuovi la sezione con la X e ripristinala da **{{menu.view}} → {{menu.view.sidebarAreas}}**). L'app si connette solo quando lo richiedi e non interroga mai il server in modo continuo.

### Connessioni

**{{menu.transfer.connections}}** elenca le connessioni salvate; **{{transfer.connections.new}}** apre il modulo: nome, protocollo, host, porta, nome utente, autenticazione (password oppure, per SFTP, una chiave privata con passphrase facoltativa), cartella remota iniziale, cartella locale predefinita, timeout e trasferimenti simultanei. **{{transfer.form.test}}** verifica i dati senza chiudere la finestra.

- La password e la chiave privata vengono conservate nell'archivio delle password del sistema (con **{{transfer.form.remember}}**) oppure solo fino alla chiusura dell'app; non finiscono mai nel file delle connessioni, nel cloud o nei log. Senza una password memorizzata, l'app la chiede al momento della connessione.
- **SFTP**: alla prima connessione, l'app mostra l'impronta digitale della chiave del server e chiede se ti fidi. Se la chiave cambia in seguito, la connessione viene bloccata; se la modifica è legittima, usa **{{transfer.form.forgetIdentity}}** nel modulo.
- **FTPS**: il certificato viene convalidato normalmente. Se non è attendibile (ad esempio, autofirmato), l'app mostra i dettagli del certificato e puoi accettare quello specifico certificato; se cambia, la connessione viene bloccata.
- **FTP** non è cifrato: il nome utente, la password e i file viaggiano in chiaro. Il modulo ti avvisa e, alla prima connessione di ogni sessione, l'app chiede conferma. Preferisci SFTP o FTPS.

**{{menu.transfer.connect}}** si connette alla connessione corrente (oppure mostra l'elenco) e **{{menu.transfer.disconnect}}** la termina. Una connessione inattiva si chiude da sola dopo alcuni minuti e si riapre alla successiva operazione.

### Esplora, carica e scarica

Una volta connesso, l'area della barra laterale mostra la cartella remota: il doppio clic apre una cartella; il menu del clic destro contiene apri per la modifica, scarica, rinomina ed elimina (l'eliminazione chiede conferma). I pulsanti nel titolo creano cartelle e caricano file nella cartella mostrata.

![Gestione trasferimenti con il computer a sinistra, il server a destra e la coda in basso](img/s34-transfer-manager.png)

**{{menu.transfer.manager}}** mostra **{{transfer.manager.local}}** e **{{transfer.manager.remote}}** affiancati: seleziona file o cartelle (Ctrl+clic per più elementi) e usa **{{transfer.manager.send}}** o **{{transfer.manager.receive}}**. Il menu contiene anche **{{menu.transfer.uploadCurrent}}**, **{{menu.transfer.uploadFiles}}** e **{{menu.transfer.downloadFiles}}**, e il menu del clic destro sulla scheda contiene **{{transfer.doc.uploadTo}}** / **{{transfer.doc.uploadToLast}}**.

I trasferimenti vanno in una coda con avanzamento, velocità e un pulsante per annullare ciascuno; l'annullamento di uno non interrompe gli altri né la navigazione. Se la destinazione esiste già, l'app chiede prima di sostituirla. I download vengono scritti in un file temporaneo e assumono il nome definitivo solo al termine. **{{menu.transfer.settings}}** imposta quanti trasferimenti vengono eseguiti contemporaneamente, quanti di quelli completati restano nell'elenco e dopo quanti minuti si chiude una connessione inattiva.

### Modifica dei file sul server

**{{transfer.remote.openEdit}}** (oppure il doppio clic su un file) scarica una copia di lavoro e la apre nell'editor; la barra di stato mostra il server e il percorso remoto. **Il salvataggio scrive solo nel tuo computer**: la barra di stato mostra **{{transfer.remoteEdit.unpublished}}** finché non usi **{{transfer.doc.publish}}** (nella barra di stato, nel menu del clic destro della scheda o dell'editor, oppure **{{menu.transfer.uploadCurrent}}**). Prima della pubblicazione, l'app controlla se il file è cambiato sul server dopo la sua apertura; in tal caso, scegli tra **{{transfer.conflict.compare}}**, **{{transfer.conflict.download}}** o **{{transfer.conflict.overwrite}}**. **{{transfer.doc.refresh}}** e **{{transfer.doc.compare}}** si trovano anche nel menu del clic destro della scheda.

## 14. Account e file nel cloud

![Primo accesso: indirizzo del server](img/s16a-account-server.png)

Con un account puoi conservare i file nel cloud e aprirli su altri computer. Apri il menu **{{menu.preferences}}**.

1. **Indirizzo del server:** la prima volta, inserisci l'indirizzo che ti ha fornito la tua azienda o l'amministratore. Inizia con `https://`.
2. **Crea un account:** fai clic su **{{account.link.register}}**. L'app apre la pagina dei piani cloud sul sito web, nella stessa lingua; scegli un piano (Gratuito o a pagamento) e inserisci l'e-mail, il nome e una password di almeno 10 caratteri. Gli account non vengono creati all'interno dell'app.

![Schermata di accesso](img/s16-account-login.png)

3. **Accedi:** usa la tua e-mail e la password. Se dimentichi la password, fai clic su **{{account.link.forgot}}**: riceverai un codice via e-mail e potrai scegliere una nuova password.

![Profilo utente](img/s18-account-profile.png)

4. **Profilo:** in **{{menu.preferences}}**, apri il tuo profilo per cambiare il nome, cambiare la password o uscire. Quando cambi la password, gli altri computer devono eseguire di nuovo l'accesso.

![Elenco dei file nel cloud](img/s17-cloud-open.png)

5. **Salva nel cloud:** **{{menu.file}} → {{menu.file.saveCloud}}**. Scegli il percorso, ad esempio `work/minutes.md`.
6. **Apri dal cloud:** **{{menu.file}} → {{menu.file.openCloud}}** (Ctrl+Shift+O). In alto compaiono il numero di file archiviati, la loro dimensione totale e i limiti del tuo piano. I file sono organizzati per cartella, come nella barra laterale, con la versione, la dimensione e la data dell'ultima modifica in grigio. Fai doppio clic su un file per aprirlo; trascina file e cartelle in un'altra cartella (o su **{{cloud.root}}**), come nella barra laterale, e fai clic con il tasto destro per **{{sidebar.rename}}**, **{{sidebar.folderColor}}** o **{{common.delete}}**. In un documento aperto dal cloud, **Ctrl+S** salva di nuovo nel cloud.

Se il file è cambiato nel cloud dopo l'ultima sincronizzazione, l'applicazione ti avvisa e chiede se sovrascriverlo. Ogni file può avere una dimensione massima di 10 MB. Se il sistema non dispone di un vault delle credenziali, l'applicazione ti avvisa che dovrai eseguire l'accesso ogni volta che la apri.

Mentre hai eseguito l'accesso, la barra di stato mostra, a sinistra dell'icona del cloud, quanti file stai archiviando e quanto spazio cloud stai usando, in MB con due cifre decimali (ad esempio, `Files: 3   Storage: 1.25 MB`). Ogni valore diventa arancione al 90% del limite del tuo piano e rosso al 100%. Al limite di file, il cloud non accetta nuovi file; al limite di spazio, non accetta né nuovi file né modifiche che aumentino lo spazio usato. In questi casi compare il messaggio **{{cloud.limit.title}}** e nulla viene salvato; l'aggiornamento di un file senza ingrandirlo è comunque consentito, e l'eliminazione di file libera spazio nel piano. Il conteggio somma tutti i tuoi file nel cloud e il testo dei documenti non ancora salvati, che viene conservato per consentirti di continuare su un altro computer. Il valore cambia a ogni salvataggio o eliminazione. Un file cloud aperto senza modifiche non occupa spazio aggiuntivo; viene conservato solo il testo non salvato.

Se lo stesso documento viene modificato su due computer prima che si sincronizzino, ciascun computer mantiene il proprio testo e l'altra versione si apre in una nuova scheda con "(conflict – other computer)" nel nome, così nulla va perso.

## 15. Lingue

![Preferenze → sottomenu della lingua di Meu Editor de Arquivos](img/s08-language-menu.png)

L'applicazione è disponibile in **tedesco, spagnolo, francese, inglese, portoghese (Brasile) e portoghese (Portogallo)**. Si apre nella lingua del sistema; se non esiste una traduzione, si apre in inglese. Per cambiare lingua, usa **{{menu.preferences}} → {{menu.prefs.language}}**: le lingue sono elencate in ordine alfabetico e quella corrente è selezionata. La modifica è immediata e viene ricordata per la volta successiva. Questo manuale si apre nella lingua attualmente in uso.

### Installare una nuova lingua

![Finestra delle lingue](img/s70-languages.png)

Altre lingue possono essere scaricate dal sito dell’applicazione. In **{{menu.preferences}} → {{menu.prefs.language}} → {{menu.prefs.installLanguage}}**, la finestra **{{languages.title}}** mostra le lingue installate e quelle disponibili sul sito. **{{languages.install}}** scarica il pacchetto, ne verifica l’integrità e passa subito l’interfaccia alla nuova lingua; **{{languages.update}}** compare quando il sito offre una versione più recente. Ogni pacchetto contiene i testi dell’interfaccia e il manuale tradotto. **{{languages.uninstall}}** rimuove il pacchetto; se era in uso, l’applicazione torna alla lingua del sistema o, se non esiste una traduzione, all’inglese. I testi mancanti in un pacchetto compaiono nella sua lingua di base (di solito l’inglese).

## 16. Preferenze

![Menu Preferenze](img/s28-menu-preferences.png)

Il menu **{{menu.preferences}}** raccoglie le impostazioni dell'app e l'account cloud. Ogni modifica ha effetto immediato e viene conservata per la volta successiva.

### Preferenze

![Finestra Preferenze](img/s29-preferences.png)

In **{{menu.preferences}} → {{menu.prefs.preferences}}**:

- **{{prefs.language}}:** la lingua dell'app (la stessa di **{{menu.preferences}} → {{menu.prefs.language}}**).
- **{{prefs.statusBar}}:** seleziona **{{prefs.statusBar.hide}}** per nascondere la barra di stato (come **{{menu.view}} → {{menu.view.statusBar}}**).
- **{{prefs.iconColor}}:** il colore delle icone della barra degli strumenti.
- **{{prefs.dir}}:** la cartella da cui si aprono le finestre Apri e Salva. **{{prefs.dir.document}}** usa la cartella del documento corrente; **{{prefs.dir.remember}}** torna all'ultima cartella usata; **{{prefs.dir.custom}}** usa sempre la cartella scelta con **{{prefs.dir.choose}}**.
- **{{prefs.recent}}:** quanti file compaiono in File recenti (da 0 a 20).
- **{{prefs.autocomplete}}:** deselezionala perché l'editor di codice non suggerisca parole né completi ciò che digiti.

### Impostazioni degli stili

![Finestra Impostazioni degli stili](img/s30-styles.png)

In **{{menu.preferences}} → {{menu.prefs.styles}}** scegli il colore del carattere e il colore di sfondo dell'editor (48 colori, oppure **{{styles.default}}** per seguire il tema chiaro o scuro), il tipo di carattere (quelli installati nel computer), la dimensione del carattere (da 8 a 28) e i colori delle schede: non selezionata e selezionata. Il riquadro di esempio mostra il risultato. **{{styles.reset}}** ripristina tutto.

### Mappatura delle scorciatoie da tastiera

![Finestra Mappatura delle scorciatoie da tastiera](img/s31-keymap.png)

**{{menu.preferences}} → {{menu.prefs.keymap}}** elenca tutti i comandi a cui si può assegnare una scorciatoia, inclusi quelli che non ne hanno ancora una.

1. Trova il comando per nome o per scorciatoia nella casella di ricerca.
2. Fai clic sulla scorciatoia (o su **{{keymap.none}}**) e premi i nuovi tasti. **Esc** annulla.
3. Se i tasti appartengono già a un altro comando, l'app ti avvisa: **{{keymap.replace}}** sposta la scorciatoia su questo comando.

La **×** rimuove la scorciatoia e la freccia circolare ripristina quella predefinita. **{{keymap.resetAll}}** annulla tutte le modifiche. I menu, i suggerimenti della barra degli strumenti e la finestra delle scorciatoie mostrano sempre le scorciatoie in uso.

## 17. Scorciatoie da tastiera

![Finestra Scorciatoie da tastiera](img/s14-shortcuts.png)

Per vedere l'elenco all'interno dell'applicazione, apri **{{menu.help}} → {{menu.help.shortcuts}}**; per modificare una scorciatoia, usa **{{menu.preferences}} → {{menu.prefs.keymap}}**. Le scorciatoie predefinite:

{{shortcuts}}

## 18. Domande frequenti

**Ho chiuso l'applicazione senza salvare. Ho perso il mio testo?**
No. Il testo non salvato viene conservato automaticamente e ricompare quando riapri l'applicazione.

**Perché Markdown si apre formattato e non riesco a scrivere?**
È la modalità di lettura. Fai clic su **{{toolbar.editText}}** (oppure Ctrl+Shift+E) per modificare.

**Il mio JSON mostra un errore, ma si apre in un altro programma.**
Il visualizzatore segue lo standard JSON rigoroso: non accetta la virgola finale, i commenti né gli apici singoli. Usa il pulsante dell'errore per andare direttamente al problema.

**Il file è grande e non si apre.**
Il limite è di 50 MB per file.

**Non riesco ad accedere né a salvare nel cloud.**
Controlla l'indirizzo del server e la connessione a Internet. Se il messaggio dice che la sessione è scaduta, accedi di nuovo.

**Come faccio a vedere la versione dell'applicazione?**
In **{{menu.help}} → {{menu.help.about}}**.

## 19. Informazioni e supporto

![Finestra Informazioni](img/s15-about.png)

![Menu Guida](img/s19-menu-help.png)

**Meu Editor de Arquivos** è stato sviluppato da Diego Mendes Rodrigues. La voce **{{menu.help.support}}** del menu Guida non è ancora disponibile in questa versione.
