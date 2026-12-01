# Meu Editor de Arquivos — 使用手冊

版本 {{version}}

## 1. 歡迎使用

**Meu Editor de Arquivos** 是一款輕量型編輯器，適合所有需要處理文字、筆記、指令碼、設定檔、記錄檔和程式碼的使用者。它可在 Windows 11、Debian 12 與 13，以及 Ubuntu 22.04 或更新版本上執行，編輯時**不需要網際網路連線**。

您可以在其中找到：

- 可同時開啟多個檔案的索引標籤，並自動復原您已輸入的內容；
- 以**格式化**方式開啟的 Markdown，並提供按鈕可切換為編輯文字；
- **JSON 檢視器**，可展開與摺疊檔案的各個部分；
- 在單一檔案或整個資料夾中搜尋與取代；
- 支援數十種語言的語法色彩、程式碼片段與巨集；
- 使用者帳戶，可將檔案保存在雲端並在其他電腦上開啟；
- 提供六種語言的介面。

## 2. 認識畫面

![已開啟資料夾與 Markdown 文件的主畫面](img/s01-main.png)

1. **功能表列**（位於最上方）：{{menu.file}}、{{menu.edit}}、{{menu.search}}、{{menu.view}}、{{menu.encoding}}、{{menu.language}}、{{menu.tools}}、{{menu.preferences}} 與 {{menu.help}}。
2. **頂端列**：位於功能表正下方，提供應用程式的各項命令。預設為**{{menu.view.topBarRibbon}}**，以索引標籤方式呈現；另一種選擇是**{{menu.view.topBarSimple}}**列，會顯示適合目前開啟文件類型的圖示（請參閱下一節）。可透過 **{{menu.view}} → {{menu.view.toolbar}}** 隱藏此列。右側是切換檢視與編輯的按鈕。
3. **側邊欄**（位於左側）：頂端的清單可選擇要顯示的應用程式區域 — **{{sidebar.area.files}}**（已開啟的文件、開啟資料夾的檔案總管，登入帳戶後還有雲端）、**{{sidebar.area.api}}**、**{{sidebar.area.git}}** 與 **{{sidebar.area.transfer}}** — 旁邊的箭頭可隱藏側邊欄。側邊欄隱藏後，按一下左邊緣的箭頭即可再次顯示；**Ctrl+Shift+B** 也有相同作用。
4. **索引標籤**：每份文件都有自己的索引標籤。名稱旁的圓點 (●) 表示有尚未寫入檔案的變更。**Ctrl+Tab** 可切換到下一個索引標籤，**Ctrl+Shift+Tab** 則回到上一個。
5. **編輯區**：讀取與撰寫內容的地方。
6. **底部面板**：顯示在檔案中搜尋的結果。使用搜尋時會自動開啟。
7. **狀態列**（位於底部）：游標所在的行與欄、檔案大小、編碼、行尾類型，以及文件的語言。

### 頂端列：功能區或簡易列

![{{ribbon.tab.home}}索引標籤上的功能區，顯示 Markdown 文件的格式化群組](img/s39-ribbon.png)

**{{menu.view.topBarRibbon}}**將應用程式幾乎所有功能整合在索引標籤中：**{{ribbon.tab.home}}**、**{{ribbon.tab.insert}}**、**{{ribbon.tab.edit}}**、**{{ribbon.tab.search}}**、**{{ribbon.tab.view}}**、**{{ribbon.tab.data}}**、**{{ribbon.tab.code}}** 與 **{{ribbon.tab.integrations}}**。每個索引標籤都有群組，群組名稱顯示在下方；大型按鈕是最常用的功能，帶有箭頭的按鈕會開啟清單。將滑鼠停留在按鈕上，即可看到完整名稱與快速鍵。

部分索引標籤只在適用於使用中的文件時才會出現，並以藍色醒目提示：**{{ribbon.tab.markdown}}**、**{{ribbon.tab.json}}**、**{{ribbon.tab.csv}}**、**{{ribbon.tab.api}}**、**{{ribbon.tab.hex}}**、**{{ribbon.tab.html}}** 與 **{{ribbon.tab.remote}}**（從「傳輸」伺服器開啟的檔案）。

![功能區的{{ribbon.tab.csv}}內容索引標籤](img/s40-ribbon-csv.png)

在**{{ribbon.tab.api}}**索引標籤上，**{{apiRun.send}}**、**{{apiRun.cancel}}** 與 **{{apiRun.code}}** 會作用於開啟的要求、WebSocket 連線或 gRPC 呼叫，就像在其畫面中使用 Ctrl+Enter 與 Esc 一樣（在 WebSocket 中，{{apiRun.send}}會先連線，連線後則傳送訊息；{{apiRun.cancel}}會中斷連線）。功能表與功能列遵循相同規則：其中一處無法使用的項目，在另一處也無法使用。

有些區域只在適用於文件時才可使用：**{{ribbon.group.html}}**（位於{{ribbon.tab.insert}}）僅限 HTML；**{{ribbon.group.align}}** 適用於文字、程式碼、設定檔、SQL、CSV、LaTeX 與 Markdown；**{{ribbon.group.bookmarks}}** 在有書籤之前只有 **{{menu.bookmarks.toggle}}**；**{{ribbon.group.symbols}}** 僅適用於具有符號（函式、類別等）的語言；**{{ribbon.group.json}}** 與 **{{ribbon.group.xml}}**（位於{{ribbon.tab.data}}）僅適用於 JSON 與 XML 文件，或內容看起來像 JSON 或 XML 的文字（以 { 或 [ 開頭，或以 < 開頭的 .txt）。

在較窄的視窗中，功能區會逐步縮小：小按鈕會隱藏文字，接著大按鈕變成小按鈕，最後右側的群組會變成一個含有命令清單的按鈕。若要節省空間，可連按兩下索引標籤、按 **Ctrl+F1**，或使用右上角的箭頭：功能區會摺疊成只剩索引標籤，按一下索引標籤便會在編輯器上方開啟面板。您的選擇會被記住。

在 **{{menu.view}} → {{menu.view.topBar}}**（或 **{{menu.preferences}} → {{prefs.title}}**）中，可以切換為**{{menu.view.topBarSimple}}**列：僅有圖示，單行顯示。它一律以新增、開啟、儲存、全部儲存、復原、取消復原、尋找與取代開頭，後面接著目前開啟文件類型的圖示：Markdown 的格式化、JSON 工具、CSV 工具、程式碼工具、XML、HTML 等。視窗放不下的項目會移到 **⋯** 按鈕（{{bar.more}}）中。

![顯示 Markdown 文件圖示的簡易列](img/s41-simple-bar.png)

在 **{{menu.view}} → {{menu.view.topBar}} → {{menu.view.customizeBar}}** 中，可為每種文件類型選擇圖示：選取類型，用箭頭新增或移除圖示，變更順序並加入分隔線。**{{customizeBar.restore}}** 會回復為該類型的原始清單。

![{{customizeBar.title}}視窗](img/s42-customize-bar.png)

## 3. 建立與開啟檔案

![新增按鈕及列出文件類型的箭頭](img/s02-new-menu.png)

- **新增文件：** 按一下 **{{toolbar.new}}** 或按 **Ctrl+N**。新文件為 Markdown (.md)。按一下**按鈕旁的箭頭**可建立其他類型：最常用的類型直接列在功能表中，其他則位於 {{newGroup.code}}、{{newGroup.scripts}}、{{newGroup.web}} 與 {{newGroup.data}} 區段。**{{menu.file}}** 功能表也有相同選項：**{{menu.file.newMd}}**、**{{menu.file.newTxt}}**，以及 **新增 - {{newGroup.code}}**、**新增 - {{newGroup.scripts}}**、**新增 - {{newGroup.web}}**、**新增 - {{newGroup.data}}** 與 **新增 - {{newGroup.api}}** 子功能表。
- **開啟檔案：** **{{menu.file}} → {{menu.file.open}}** 或 **Ctrl+O**。可一次選取多個檔案。每個檔案的大小上限為 50 MB。
- **開啟資料夾：** **{{menu.file}} → {{menu.file.openFolder}}** 或 **Ctrl+Shift+K**。資料夾會顯示在側邊欄的檔案總管中，按一下檔案即可開啟。使用 **{{menu.file.closeFolder}}** 可關閉它。
- **最近的檔案：** **{{menu.file}} → {{menu.file.recent}}** 位於 **{{menu.file.open}}** 正下方，列出您最近使用的檔案（數量可在 **{{menu.preferences}} → {{menu.prefs.preferences}}** 中設定）。按一下其中一個即可再次開啟；**{{sidebar.clearList}}** 會清空清單。

![檔案 → 最近的檔案子功能表](img/s36-menu-recent.png)

如果其他程式變更了您已開啟的檔案，應用程式會自動重新載入。如果您在該文件中有尚未儲存的變更，則會先詢問您。如果檔案被刪除或移動，索引標籤名稱會變成紅色並加上刪除線。

![檔案功能表](img/s07-menu-file.png)

### 從側邊欄整理檔案

在側邊欄中對電腦或雲端上的資料夾或檔案按一下滑鼠右鍵：

- **{{sidebar.rename}}**（資料夾與檔案）：開啟 **{{rename.folderTitle}}** 或 **{{rename.fileTitle}}** 視窗並顯示目前的名稱。輸入新名稱後按一下 **{{rename.submit}}**。名稱不可為空白，也不可包含 `\ / : * ? " < > |`。該檔案或資料夾內檔案已開啟的索引標籤會切換為新名稱。
- **{{sidebar.folderColor}}**（資料夾）：開啟 **{{folderColor.title}}** 視窗，提供十二種顏色，並選取目前的顏色。選擇另一種後按一下 **{{folderColor.submit}}**。顏色會保留在這台電腦上。
- **{{common.delete}}**（資料夾）：僅在資料夾為空時可用。

在檔案總管中開啟的資料夾無法在此重新命名或刪除。

每個檔案都有對應其類型的圖示：文件（.md、.txt、.tex）、記錄檔、程式設計、指令碼、網頁、資料與設定（與 **+** 按鈕相同的區段），其餘則使用通用圖示。

側邊欄一次顯示一個應用程式區域：在頂端的清單中選擇（**{{sidebar.area.files}}**、**{{sidebar.area.api}}**、**{{sidebar.area.git}}**，以及第一次使用後的 **{{sidebar.area.transfer}}**）。您的選擇會儲存在這台電腦上，而 **{{menu.tools}}** 命令（API 用戶端、Git、傳輸）會自動為您切換區域。每個區域的區段（{{sidebar.openDocs}}、{{sidebar.explorer}}、API 用戶端的各區段及其他）在名稱左側都有三角形：按一下它或名稱，即可展開或摺疊該區段。若要變更順序，請上下拖曳區段名稱（使用鍵盤時，焦點在名稱上按 Alt+↑ 與 Alt+↓）。順序與已摺疊的區段會儲存在這台電腦上。若要從側邊欄移除某個區段，請按一下其名稱右側的 X，或在 **{{menu.view}} → {{menu.view.sidebarAreas}}** 的該區域子功能表中取消勾選；再次選取即可讓它回到原本的位置。

![檢視 → 側邊欄區域子功能表，顯示「檔案」區域的各區段](img/s35-sidebar-areas.png)

## 4. 儲存與暫存文件

- **{{menu.file.save}}** (**Ctrl+S**) 會將文件寫入其檔案。對於新文件，應用程式會詢問名稱與位置。
- **{{menu.file.saveAs}}** (**Ctrl+Alt+S**) 會以其他名稱或在其他位置寫入一份複本。
- **{{menu.file.saveAll}}** (**Ctrl+Shift+S**) 會寫入每一份有變更的文件。
- **{{menu.file.reopenClosed}}** (**Ctrl+Shift+T**) 會重新開啟您最近用 Ctrl+W 關閉的檔案。

**您輸入的內容不會遺失。** 每次變更後數秒，應用程式會自動保留所有已開啟的文件，包括從未儲存過的文件。無論您是否儲存，此功能都會運作。

當您**關閉應用程式**時，它不會詢問任何事，也不會捨棄任何內容。下次開啟時，您的索引標籤、資料夾與未儲存的文字都會恢復原狀。想寫入實際檔案時再儲存即可。

當您**關閉**有變更的**索引標籤**時，應用程式會詢問要儲存、不儲存或取消。兩點說明：復原記錄 (Ctrl+Z) 不會在工作階段之間保留，而自動復原最多會保留 100 MB 的未儲存文字。

### 列印

**{{menu.file}} → {{menu.file.print}}** (**Ctrl+P**) 會開啟系統的列印對話方塊，您可在其中選擇印表機（或 PDF）、頁面、方向與邊界。格式化檢視中的 Markdown 文件會依畫面所見以格式化方式列印；其他文件，以及文字編輯模式下的 Markdown，則會列印語法醒目提示與行號。列印一律使用淺色佈景主題，第一頁頂端有檔案名稱，頁尾有頁碼（例如 2 / 5）。

### 匯出

**{{menu.file}} → {{menu.file.export}}** 會將文件儲存為其他格式：**{{menu.export.html}}**、**{{menu.export.rtf}}**（可用 Word 與 LibreOffice 開啟）、**{{menu.export.pdf}}** 與 **{{menu.export.txt}}**。在視窗中可選擇是否要 **{{export.syntax}}** 與 **{{export.lineNumbers}}**；格式化檢視中的 Markdown 會以格式化方式匯出。**{{menu.export.copyHtml}}** 會複製帶有色彩的文字，方便您貼到電子郵件或文件中。匯出一律使用淺色佈景主題，且不需要網際網路。

## 5. 編輯文字

![不可見字元：空格、定位字元與行尾](img/s11-invisibles.png)

編輯命令位於 **{{menu.edit}}**，顯示選項位於 **{{menu.view}}**。

- **復原與取消復原：** Ctrl+Z 與 Ctrl+Y。
- 在文件中**尋找與取代：** Ctrl+F 與 Ctrl+H。若要跳到某一行，請使用 Ctrl+G。
- **多重游標：** 按住 Ctrl 並在想要新增游標的位置按一下。
- **{{menu.edit.columnSelection}}：** 按住 Shift+Ctrl 並拖曳滑鼠，即可同時編輯同一欄的多行。
- **行：** Ctrl+D 複製該行（或選取範圍）；Ctrl+L 刪除該行；Ctrl+Shift+↑ 與 Ctrl+Shift+↓（或 Alt+↑ 與 Alt+↓）移動該行；Ctrl+Q（或 Ctrl+/）註解或取消註解該行或區塊；Tab 與 Shift+Tab 增加與減少縮排。
- **大小寫：** Ctrl+U 將選取範圍轉換為小寫，Ctrl+Shift+U 轉換為大寫。
- **文字大小：** Ctrl + 滑鼠滾輪（或 Ctrl++ 與 Ctrl+-）可放大或縮小文字。
- **{{menu.edit.lines}}：** {{menu.edit.splitLines}}（Ctrl+I，在 80 欄處將長行換行；在 Markdown 中，Ctrl+I 仍為斜體）、{{menu.edit.joinLines}} (Ctrl+J)、{{menu.edit.moveLineUp}} (Ctrl+Shift+↑)、{{menu.edit.moveLineDown}} (Ctrl+Shift+↓)、{{menu.edit.insertLineAbove}} (Ctrl+Alt+Enter)、{{menu.edit.insertLineBelow}} (Ctrl+Alt+Shift+Enter)、{{menu.edit.sortAsc}} (F9)、{{menu.edit.sortDesc}} (Shift+F9)、{{menu.edit.removeDuplicates}} (Alt+Shift+D)、{{menu.edit.removeEmpty}} (Alt+Shift+L)、{{menu.edit.removeEmptyBlank}} 與 {{menu.edit.trimWhitespace}}。未選取任何內容時，移除空白行會套用於整份文件。
- **{{menu.edit.indentation}}：** {{menu.edit.indentSpaces}} 與定位點大小（2、4 或 8 欄）。
- **{{menu.view.invisibles}} (Alt+Shift+V)：** 顯示空格 (·)、定位字元 (→) 與每行結尾 (¶)。非常適合用來找出多餘的空格。
- **{{menu.view.wordWrap}}** (Alt+Z) 與 **{{menu.view.foldAll}} / {{menu.view.unfoldAll}}** 可協助您閱讀長檔案。
- **{{menu.view.toolbar}}**、**{{menu.view.statusBar}}** 與 **{{menu.view.minimap}}** 可顯示或隱藏工具列、狀態列與縮圖（編輯器右側文件的縮小檢視）。您的選擇會被保留。
- **字型大小：** Ctrl++ 放大，Ctrl+- 縮小，Ctrl+0 還原為預設值。
- **縮排：** 在 **{{menu.edit}}** 中，可選擇使用空格或定位字元以及大小（2、4 或 8 欄）。
- **{{menu.view.fullScreen}}**（F11，位於 **{{menu.view}}**）：只顯示文件並填滿整個畫面。再按一次 F11，或按一下右上角的按鈕即可離開。
- **{{menu.view.toggleTheme}}**（位於 **{{menu.preferences}}**，在 **{{menu.prefs.styles}}** 正下方）：在淺色與深色模式之間切換。在您做出選擇之前，應用程式會跟隨作業系統的佈景主題；您的選擇會被記住供下次使用。

您的顯示偏好設定會被記住供下次使用。編輯器本身的文字，例如尋找方塊 (Ctrl+F) 與命令選擇區 (F1)，會以英文顯示。

![深色模式下的應用程式](img/s22-dark-mode.png)

### 大小寫、空白與行尾

![編輯功能表，已開啟「轉換大小寫為」子功能表](img/s20-menu-edit.png)

在 **{{menu.edit}}** 功能表的底部有三個子功能表：

- **{{menu.edit.eol}}：** 將文件的行尾轉換為 Windows (CRLF)、Unix (LF) 或 Mac (CR) 格式。轉換會將文件標示為已變更；儲存後才會生效。
- **{{menu.edit.case}}：** 選取部分文字後，可選擇 {{menu.edit.caseUpper}} (Ctrl+Shift+U)、{{menu.edit.caseLower}} (Ctrl+U)、{{menu.edit.caseTitle}}（Alt+U，每個字的開頭大寫）、{{menu.edit.caseSentence}}（Ctrl+Alt+U，只有每個句子的第一個字母大寫），或「混合」版本 {{menu.edit.caseTitleBlend}} (Alt+Shift+U) 與 {{menu.edit.caseSentenceBlend}} (Ctrl+Alt+Shift+U)，它們只會將首字母大寫，其他字母維持原樣（API 這類縮寫會保持大寫）。
- **{{menu.edit.spaces}}：** {{menu.edit.trimRight}}、{{menu.edit.trimLeft}} 與 {{menu.edit.trimBoth}} (Alt+Shift+T) 會套用於游標所在行（或選取的多行）。{{menu.edit.collapseSpaces}} (Alt+Shift+W) 會將整份文件中連續兩個以上的空格取代為單一空格，但不會動到行首的縮排。

### MD5、SHA-1、SHA-256 與 SHA-512

![產生文字 SHA-256 的視窗](img/s21-hash.png)

在 **{{menu.tools}} → {{menu.tools.hashSubmenu}}** 中，每種演算法都有兩個選項：

- **{{menu.tools.hashGenerate}}：** 開啟視窗；輸入或貼上文字，結果會立即顯示在下方。**{{hash.copy}}** 會將結果放到剪貼簿。
- **{{menu.tools.hashSelection}}：** 根據文件中選取的文字計算結果，並放到剪貼簿，隨時可貼上。狀態列會顯示通知。

### 選取範圍與欄

在 **{{menu.edit}} → {{menu.edit.selectionColumns}}** 中：

- **{{menu.edit.columnEditor}}** (**Ctrl+Alt+K**) 作用於選取的矩形區塊（使用 **Alt+Shift** 與滑鼠，或 **Alt+Shift+C**）：可在每一行插入或取代文字、刪除區塊、加入前置詞或後置詞，並以起始值、間距與前置零為各行編號。
- **{{menu.edit.splitSelection}}** 會在選取範圍的每一行放置一個游標；**{{menu.edit.cursorAbove}}** 與 **{{menu.edit.cursorBelow}}** 可新增游標。
- **{{menu.edit.selectOccurrences}}** 與 **{{menu.edit.nextOccurrence}}** 會選取該單字的其他出現處，方便您一次編輯全部。

### 對齊與分隔符號

**{{menu.edit}} → {{menu.edit.alignment}}** 會對齊所選的行：**{{menu.align.equals}}** 對齊賦值（`=`、`+=`、`:=`），不會與比較運算混淆；**{{menu.align.separator}}** 使用您選擇的字元的第一次出現處；**{{menu.align.delimiters}}** 在每個出現處建立欄，就像表格；**{{menu.align.left}}**、**{{menu.align.right}}** 與 **{{menu.align.remove}}** 則完成此功能表。

在 **{{menu.edit}} → {{menu.edit.brackets}}** 中，**{{menu.brackets.match}}** 會在 `(` 與 `)`、`[` 與 `]`、`{` 與 `}` 之間跳轉；**{{menu.brackets.selectInside}}** (**Ctrl+Alt+B**) 會選取它們之間的內容；**{{menu.brackets.remove}}** 會刪除最近的一對；而 **{{menu.brackets.wrapParentheses}}** 之類的項目會將選取範圍包起來。引號字串與註解中的分隔符號會被忽略。

### 插入 HTML

在 HTML、PHP 與範本文件（Handlebars、Twig、Razor、Liquid）中，**{{menu.edit}} → {{menu.edit.html}}** 會在小視窗中建立連結、影像、表格、清單、標題與其他元素，並已依目前行的縮排對齊。選取的文字會放在元素內部。`javascript:` 與 `vbscript:` 位址會被拒絕。

### 檢視 HTML

![左側為程式碼、右側為預覽的 HTML 網頁](img/s44-html-preview.png)

在使用中的文件為 **.html** 或 **.htm** 時，**{{menu.view}} → {{menu.view.htmlPreview}}** (**Ctrl+Shift+V**) 會在程式碼旁顯示網頁。預覽會跟隨您的輸入 (**{{htmlPreview.auto}}**，延遲時間很短，可在 **{{menu.preferences}} → {{prefs.title}}** 中調整)；關閉時，面板會提示已過期，**{{menu.view.htmlRefresh}}** 可立即更新。**{{menu.view.htmlSplit}}** 可在程式碼與網頁並排以及僅顯示網頁之間切換。同一個命令也可關閉預覽。

網頁會與應用程式隔離執行。使用相對路徑的 CSS、影像與字型會從文件所在資料夾（或在檔案總管中開啟且包含該文件的資料夾）載入；不會讀取其外部的任何內容，面板底部的列會統計找不到或被封鎖的資源。網際網路資源會被封鎖：當網頁使用這類資源時，面板會提供 **{{htmlPreview.allowRemote}}**（僅限影像、樣式、字型與媒體，且只到您關閉預覽為止）。尚未儲存的文件只會顯示其本身的 HTML。

預設情況下不會執行指令碼。**{{menu.view.htmlInteractive}}** 會啟用網頁的 JavaScript，並顯示永久的警告橫幅與 **{{htmlPreview.backToSafe}}** 按鈕；即使如此，網頁仍無法存取網際網路、您的檔案或應用程式。請僅對您信任的網頁使用此模式。

### 大型檔案

![以大型檔案開啟的百萬行記錄檔，並在整個檔案中尋找](img/s43-large-file.png)

最大 **4 GB** 的檔案開啟時不會讓應用程式當機：

- **10 至 50 MB — {{large.status.light}}：** 整份文件保留在編輯器中，可正常編輯；縮圖、摺疊、拼字檢查與格式化檢視會關閉，以維持編輯器的速度。
- **50 MB 至 4 GB — {{large.status.large}}：** 文字會分段載入（每次數 MB），並在同一個編輯器中編輯，支援語法醒目提示、多重游標與欄選取。行號為檔案中的實際行號。捲動超過已載入的部分、在第一行或最後一行使用方向鍵、**Ctrl+Home**/**Ctrl+End**，或使用右側的位置列，都會載入相鄰的部分。檔案建立索引期間（狀態列會顯示進度）為唯讀。

在大型檔案中，**Ctrl+F** 與 **Ctrl+H** 會開啟 **{{large.find.find}}** 列：下一個與上一個 (**Enter**、**Shift+Enter**、**F3**)，**{{large.find.all}}** 與 **{{large.find.replaceAll}}** 會在獨立的工作中處理整個檔案，並顯示進度與 **{{large.op.cancel}}**。**Ctrl+G** 可跳到任何一行。轉換行尾、變更編碼、**{{menu.tools.hashSubmenu}} → {{large.hashFile}}** 與儲存也都適用於整個檔案；**{{menu.edit}} → {{large.undoAll}}** 可復原取代或轉換。儲存時會先在同一個資料夾寫入暫存檔，之後才取代原始檔案；如果其他程式變更了該檔案，應用程式會先詢問。

需要將整份文字載入記憶體的工具（格式化檢視、JSON 樹狀目錄、比較、列印、匯出、格式化與傳送到雲端）不適用於超過 50 MB 的檔案。大型檔案的變更不會保留在工作階段中：關閉時，應用程式會詢問是否要儲存這些變更。

### 十六進位檢視

**{{menu.view}} → {{menu.view.hex}}** (**Ctrl+Alt+H**) 會顯示已儲存檔案的位元組：位移、十六進位值與 ASCII 字元。大型檔案一次讀取一部分。直接在數值上輸入即可變更（**Tab** 可在十六進位與 ASCII 欄之間切換），也可搜尋位元組序列或文字，並跳到某個位移。變更只有在 **{{hex.save}}** 後才會寫入磁碟；如果其他程式變更了該檔案，應用程式會先詢問。**{{hex.backToText}}** 會回到編輯器。

### 比較檔案

![並排比較的兩個版本設定檔](img/s32-compare.png)

在 **{{menu.view}} → {{menu.view.compare}} → {{menu.tools.compare}}** 中，選擇每一側要放什麼：左側為 **{{compare.original}}**，右側為 **{{compare.modified}}**。每一側可以是已開啟的文件（使用其目前的文字，即使尚未儲存），或是您電腦上以 **{{compare.openFile}}** 選擇的檔案；如果一次選擇兩個檔案，則各放在一側。選擇的檔案不會開啟索引標籤。

移除的行以紅色顯示，新增的行以綠色顯示，行內變更的部分會醒目提示。頂端會顯示應用程式找到多少處差異（或檔案相同）；**{{compare.previous}}** 與 **{{compare.next}}** 箭頭可從一處差異移到下一處。**{{compare.swap}}** 會交換兩側，**{{compare.inline}}** 會在單一窗格中顯示全部內容，**{{compare.ignoreWhitespace}}** 則不再計算縮排與行尾的空格。比較為唯讀：若要進行變更，請編輯文件。

**{{menu.view}} → {{menu.view.compare}}** 還有 **{{menu.compare.withFile}}**（將目前文件與電腦上的檔案比較）與 **{{menu.compare.withSaved}}**（顯示自上次儲存以來的變更）。**{{compare.onlyChanges}}** 會隱藏相同的部分。視窗開啟時，**Alt+F5** 與 **Alt+Shift+F5** 可跳到下一處與上一處差異。

### 終端機

在 **{{menu.tools}} → {{menu.tools.openTerminal}}** (Ctrl+Shift+Y) 中，終端機會在文件正下方開啟，位於您的家目錄：Windows 上為 PowerShell，Linux 上為您的殼層（通常是 bash）。在那裡輸入命令並查看結果；文件仍開啟在上方，您可以拖曳兩者之間的分隔線。

- 每按一次會在自己的索引標籤中開啟另一個終端機（終端機 1、終端機 2…）。索引標籤上的 **×** 可關閉終端機；`exit` 命令也可以。
- 在終端機中選取文字時，Ctrl+C 會複製；沒有選取時，Ctrl+C 會中斷正在執行的命令。Ctrl+V 為貼上。
- 當游標位於終端機中時，按鍵會傳給終端機 (Ctrl+W、Ctrl+R…)，而不是應用程式的快速鍵。
- 下次開啟應用程式時，終端機不會恢復。

### SSH/Telnet 主控台

在 **{{menu.tools}} → {{menu.tools.sshConsole}}** (Ctrl+Shift+J) 中，主控台會在文件下方開啟，用於透過 SSH 操作遠端伺服器。按一下 **{{remote.newConnection}}**，輸入名稱、伺服器、連接埠與使用者，並選擇驗證方式：密碼、私密金鑰（在電腦上選取，可有或沒有複雜密碼）或 SSH 代理程式。您也可以透過 HTTP、SOCKS4 或 SOCKS5 Proxy 連線。

![文件下方開啟工作階段的 SSH 主控台](img/s45-ssh-console.png)

- 第一次連線到伺服器時，應用程式會顯示其金鑰指紋並詢問您是否信任；如果金鑰之後變更，連線會被封鎖（可能是遭受攻擊）。若要刻意接受新金鑰，請在 **{{menu.remote.settings}}** 中忘記舊的身分識別。
- 沒有儲存密碼時，連線時會詢問。勾選記住選項可將其保存在系統的受保護保存庫中；否則只會保留在記憶體中，直到應用程式關閉。
- **{{remote.newSession}}** 會在自己的索引標籤中開啟另一個工作階段；**{{menu.remote.reconnect}}** 會重新開啟已中斷的工作階段。貼上多行內容時，傳送前會要求確認。
- **{{menu.remote.toggleLog}}** 會將畫面上顯示的內容寫入本機檔案（可能包含敏感資料，因此第一次會顯示警告）。資料夾與保留期限在主控台設定中。
- **{{menu.remote.sftp}}** 會在「傳輸」中以相同詳細資料建立（或重複使用）SFTP 連線，並開啟伺服器的檔案管理員。透過它開啟的檔案在儲存 (Ctrl+S) 時會傳送到伺服器，傳送前會先檢查它們在伺服器上是否已變更。
- 未加密的 Telnet 預設為關閉。若是舊設備，請在 **{{menu.remote.settings}}** 中開啟（會有確認）；Telnet 連線的密碼絕不會被儲存。

### 拼字檢查

![加上底線的單字及建議的更正](img/s11a-spelling.png)

在 Markdown、文字 (.txt) 與 LaTeX 文件中，字典裡沒有的單字會以紅色底線標示。程式碼、連結、位址、縮寫與反引號之間的文字不會被檢查，記錄檔與 CSV 檔案也不在檢查範圍內。

- 將游標放在單字上並按 **Ctrl+.**（或按一下滑鼠右鍵並選擇 **{{spell.suggestions}}**）即可查看建議。選擇其中一個即可取代該單字。
- **{{spell.addToDictionary}}** 會讓該單字從此被接受，適用於所有語言。
- **{{menu.tools}} → {{menu.tools.spellCheck}}**（或 **F7**）可開啟與關閉檢查。
- 檢查工具使用介面語言。若要以其他語言檢查，請在 **{{menu.tools}} → {{menu.tools.spellSubmenu}}** 中選擇其中一個 **{{spell.source}}: Deutsch**、**{{spell.source}}: English**… 選項 — 提供德文、西班牙文、法文、英文、巴西葡萄牙文與歐洲葡萄牙文字典。**{{menu.tools.spellAuto}}** 會回到跟隨介面語言。

字典隨應用程式一起提供，因此檢查工具可離線運作。

### AI 助理 (Ollama)

**{{ai.title}}** 透過 Ollama (ollama.com) 使用在您自己電腦上執行的 AI 模型：不會有任何內容傳送到網際網路。使用 **{{menu.tools}} → {{menu.tools.ai}}** 或 **Ctrl+Shift+I** 開啟面板。如果電腦上尚未安裝 Ollama，面板會引導您安裝：在 Windows 上，**{{ai.install.button}}** 會下載官方安裝程式、檢查其數位簽章，並開啟其視窗讓您完成安裝；在 Linux 上，**{{ai.install.openTerminal}}** 會在應用程式的終端機中為您輸入官方命令，供您檢查並確認（需要 sudo）。如果 Ollama 已停止，請使用 **{{ai.install.start}}**。接著在 **{{ai.install.pullTitle}}** 中選擇模型並等待下載完成；**{{ai.install.delete}}** 可釋出空間。

- 選擇模型，輸入您的問題，並觀看回答逐步產生；**{{ai.stop}}** 可中斷，**{{ai.newChat}}** 則重新開始。
- **{{ai.quick.label}}** 會作用於選取範圍（或整份文件）：**{{ai.quick.explain}}**、**{{ai.quick.improve}}**、**{{ai.quick.fix}}**、**{{ai.quick.summarize}}**、**{{ai.quick.translate}}**、**{{ai.quick.document}}** 與 **{{ai.quick.tests}}**。
- 在回答的程式碼區塊中，可使用 **{{ai.code.copy}}**、**{{ai.code.insert}}** 或 **{{ai.code.replace}}**。
- 對話只保留在記憶體中，關閉應用程式後就會消失。預設情況下，助理只會與這台電腦上的 Ollama 通訊。

## 6. Markdown

![編輯模式下的 Markdown 文件與格式化工具列](img/s03-markdown-edit.png)

Markdown 檔案 (.md) 會以**格式化**方式開啟，您可以直接在格式化的文字中繼續撰寫。工具列會在游標處或選取範圍套用格式：標題、項目符號清單、編號清單、增加縮排、**粗體** (Ctrl+B)、*斜體* (Ctrl+I)、~~刪除線~~ (Ctrl+Shift+X)、連結、表格與清除格式。Ctrl+Z 與 Ctrl+Y 為復原與取消復原。

若要檢視與編輯 Markdown 原始碼，請按一下 **{{toolbar.editText}}**（或按 **Ctrl+Shift+E**）；若要回到格式化的文字，請按一下 **{{toolbar.preview}}**。格式化工具列在兩種模式下都可使用。

編輯格式化文字時，Markdown 會以標準樣式重新寫入（例如清單使用 `-`）。包含 HTML 的文件在此模式下為唯讀，以免 HTML 遺失：請使用 **{{toolbar.editText}}** 編輯。若要在瀏覽器中開啟連結，請使用 Ctrl+按一下。影像會顯示為帶有其名稱的標籤，其位址則保留在檔案中。

## 7. JSON 檔案

![以樹狀目錄顯示的 JSON 檔案，已選取一個項目](img/s04-json-tree.png)

.json 檔案會以**樹狀目錄**開啟。按一下項目的箭頭即可展開或摺疊該部分。使用 **{{menu.view.unfoldAll}}** 與 **{{menu.view.foldAll}}** 可展開或摺疊全部。按一下項目時，列上會顯示其路徑，您可以複製**{{json.path}}**或**{{json.value}}**。非常大的清單會一次只顯示一小部分，並提供按鈕以顯示更多。

若要編輯，請按一下 **{{toolbar.editText}}**。在編輯模式下，**{{toolbar.formatJson}}** 按鈕 (Shift+Alt+F) 會整理檔案。

![無效 JSON 的錯誤訊息，含行與欄](img/s05-json-error.png)

如果檔案有錯誤，應用程式會說明問題並提供行與欄。**{{json.editGoToError}}** 按鈕會直接在錯誤處開啟編輯器。

### JSON 與 XML 工具

在 **{{menu.tools}} → {{menu.tools.structured}}** 中，**JSON** 子功能表可格式化 (**Ctrl+Alt+J**)、壓縮、排序索引鍵、驗證（包括重複的索引鍵），並可依據從已開啟文件或磁碟中選取的 **JSON Schema** 進行驗證，無需下載任何內容。它也能將文字逸出與取消逸出，以便用在 JSON 字串內。**XML** 子功能表可格式化 (**Ctrl+Alt+X**)、壓縮、驗證並檢查結構（根元素、數量、深度與命名空間）。外部實體與 DTD 絕不會被解析。錯誤會顯示在 **{{bottom.problems}}** 面板中，並在編輯器中加上底線。

### 表格資料 (CSV)

![對 CSV 檔案進行的 SQL 查詢與分組結果](img/s37-csv-query.png)

在 **{{menu.tools}} → {{menu.tools.tabular}}** 中，**{{menu.csv.validate}}** (**Ctrl+Alt+V**) 會偵測分隔符號、檢查每一行的欄位數是否相同、指出未關閉的引號以及空白或重複的標頭，並建議每個欄的類型。**{{menu.csv.query}}** 可使用 SQL 查詢資料（資料表名稱為 `data`），或在 **{{csvQuery.tab.visual}}** 索引標籤上建構查詢：欄、篩選、分組、排序與限制。**Ctrl+Enter** 會執行，**{{csvQuery.toDocument}}** 會在新索引標籤中開啟結果。

## 8. API 用戶端

![API 用戶端，已傳送要求，回應以樹狀目錄顯示](img/s23-api-request.png)

API 用戶端可讓您測試 Web 服務 (API)：您建立要求、傳送並檢查回應，而不需要離開編輯器。每個要求都是一個 **.apireq** 檔案，您可以像其他檔案一樣儲存、複製與進行版本控制。

### 開啟

- 按 **Ctrl+Shift+A**，或使用 **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiClient}}**。
- 或使用 **{{menu.file}} → 新增 - {{newGroup.api}} → .apireq ({{newType.apireq}})**。

文件會在**{{apiClient.builder}}**中開啟。若要以文字 (JSON) 檢視與編輯檔案，請按一下 **{{toolbar.editText}}**。

### 建立要求

選擇 **{{apiClient.method}}**（GET、POST…）並在 **{{apiClient.url}}** 中輸入位址。詳細資料位於各索引標籤中：

- **{{apiClient.tab.params}}**：查詢參數。您在 URL 中輸入的內容會顯示在這裡，反之亦然。
- **{{apiClient.tab.auth}}**：如何向服務表明身分（見下文）。
- **{{apiClient.tab.headers}}**：要求標頭。
- **{{apiClient.tab.body}}**：您傳送的內容。在 **{{apiClient.body.type}}** 中可選擇 JSON、XML、文字、HTML、表單、含檔案的表單、二進位檔案、GraphQL、SOAP 或無本文。
- **{{apiClient.tab.settings}}**：逾時、重新導向、Proxy、憑證與 **{{apiClient.settings.verifyTls}}**。請只在測試環境中關閉檢查。

在任何欄位中，使用 <code>&#123;&#123;name&#125;&#125;</code> 可插入使用中環境的變數。

### 傳送與讀取回應

按一下 **{{apiClient.send}}** 或按 **Ctrl+Enter**。要求執行時，**Esc** 可取消。旁邊的箭頭按鈕提供 **{{apiClient.sendDownload}}**，會將本文直接寫入檔案（適用於大型或二進位回應）。

回應會顯示狀態、時間與大小，並有 **{{apiClient.response.tab.body}}**、**{{apiClient.response.tab.headers}}**、**{{apiClient.response.tab.cookies}}**、**{{apiClient.response.tab.tests}}** 與 **{{apiClient.response.tab.timings}}** 索引標籤。本文可顯示為 **{{apiClient.response.view.tree}}**（可展開與摺疊 JSON 的各部分）、**{{apiClient.response.view.pretty}}** 或 **{{apiClient.response.view.raw}}**。使用 **{{apiClient.response.saveResponse}}** 可將回應保存在 .apiresp 檔案中，使用 **{{apiClient.response.openBody}}** 則可將其當作一般文件編輯。

### 授權

在 **{{apiClient.tab.auth}}** 索引標籤中，選擇 **{{apiClient.auth.type}}**：API Key、Basic Auth、Bearer Token、OAuth 1.0 或 OAuth 2.0。OAuth 2.0 提供 **{{apiClient.oauth.flow.authorizationCode}}**、**{{apiClient.oauth.flow.clientCredentials}}**、**{{apiClient.oauth.flow.deviceCode}}** 與 **{{apiClient.oauth.flow.password}}** 流程；按一下 **{{apiClient.oauth.getToken}}**，必要時會開啟系統瀏覽器供您授權存取。使用 **{{apiClient.auth.inherit}}** 時，要求會使用集合上設定的授權。

對於密碼與權杖，請使用祕密變數（請參閱「環境與祕密」）：如此一來，這些值絕不會寫入要求檔案。

### 測試與擷取

在 **{{apiClient.tab.tests}}** 索引標籤中：

- **{{apiClient.tests.assertions}}**：每次傳送時檢查的規則，例如「狀態等於 200」、「本文包含某段文字」或「JSONPath 存在」。結果會顯示在回應的 **{{apiClient.response.tab.tests}}** 索引標籤中。
- **{{apiClient.tests.extractions}}**：將回應中的值（例如權杖）儲存到環境變數中，供後續要求使用。

### 環境與祕密

![含一般變數與祕密變數的 API 環境](img/s24-api-environment.png)

環境會將變數分組，例如測試伺服器與正式環境的位址。使用 **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiEnvironments}}** 建立一個環境（一個 **.apienv** 檔案），並在 **{{apiClient.env.select}}** 選取器中選擇使用中的環境。

- 在敏感變數上勾選 **{{apiClient.env.secret}}**。該值會在這台電腦上加密，且**不會寫入 .apienv 檔案**。
- 在正式環境上勾選 **{{apiClient.env.production}}**：傳送 POST、PUT、PATCH 與 DELETE 之前，應用程式會要求確認。
- 收到的 Cookie 會依環境分別保存；可在 **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiCookies}}** 中檢視或刪除。

### 集合與記錄

集合是一個包含各要求與 **.apicol** 檔案的資料夾，該檔案保存共用的授權與變數。在側邊欄中，**{{apiClient.col.section}}** 區段會列出您已開啟資料夾中的集合；按一下滑鼠右鍵可建立要求與資料夾、**{{apiClient.col.run}}**、**{{apiClient.col.export}}**、**{{apiClient.col.document}}**（產生集合的文件）與 **{{apiClient.col.settings}}**。

**{{apiClient.history.section}}**（也位於 **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiHistory}}**）會列出您最近傳送的要求，您可以隨時清除。

### 匯入、匯出與產生程式碼

- **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiImport}}** 可從 curl、Postman、OpenAPI/Swagger、Insomnia、HAR 與 .http 檔案匯入要求。按一下 **{{apiClient.import.analyze}}** 即可查看將匯入的內容，並選擇 **{{apiClient.import.asCollection}}** 或 **{{apiClient.import.openInTabs}}**。將 curl 命令貼到 URL 中時，也會提示匯入。
- **{{apiClient.col.export}}** 會將集合儲存為 Postman、OpenAPI、HAR、.http 或 curl。祕密變數的值絕不會被匯出。
- **{{apiClient.code}}** 按鈕會開啟 **{{apiClient.codegen.title}}**，以多種語言顯示該要求，可直接複製。

### 執行集合

在 **{{apiClient.col.run}}** 中，選擇要求、環境、反覆運算次數與兩次之間的延遲。資料檔案（CSV 或 JSON）會以每一列的值重複執行，**{{apiClient.runner.stopOnFailure}}** 會在第一次失敗時停止。按一下 **{{apiClient.runner.start}}**：結果會以報告 (**.apirun**) 開啟，包含總計、時間以及各要求的測試。使用 **{{apiClient.report.export}}**，報告可儲存為 JUnit XML、HTML 或 Markdown。

### GraphQL

在 **{{apiClient.body.type}}** 中選擇 GraphQL，即可撰寫 **{{apiClient.graphql.query}}** 與 **{{apiClient.graphql.variables}}**。使用 **{{apiClient.graphql.loadSchema}}**，應用程式會讀取伺服器的結構描述、顯示各類型的文件並提供自動完成。

當所選的操作是**訂閱**時，會出現 **{{apiClient.graphql.subscribe}}** 按鈕：應用程式會對要求位址開啟 WebSocket（graphql-transport-ws 通訊協定），並在編輯器下方列出收到的事件。按一下 **{{apiClient.mock.stop}}** 即可結束。

### SOAP 與 WSDL

在 **{{apiClient.body.type}}** 中選擇 SOAP、**{{apiClient.soap.version}}**（1.1 或 1.2）與 SOAPAction；**{{apiClient.soap.template}}** 會填入空白的信封。若要從服務建立要求，請搭配 WSDL 檔案使用 **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiImport}}**：每個操作都會變成一個要求，並附有範例信封。在測試與擷取中，XPath 目標可讀取 XML 回應（例如 <code>//*[local-name()='Result']</code>）。

### WebSocket

使用 **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiWebSocket}}** 建立連線（一個 **.apiws** 檔案）。輸入 **{{apiClient.ws.url}}**（ws:// 或 wss://）、標頭與子通訊協定，然後按一下 **{{apiClient.ws.connect}}**。撰寫訊息（文字、JSON 或 base64 二進位）並以 **Ctrl+Enter** 傳送。**{{apiClient.ws.log}}** 會顯示已傳送與已接收的訊息及其時間與大小；您可以篩選、暫停與清除。使用 **{{apiClient.ws.saveMessage}}** 可保存常用的訊息。

### 模擬伺服器

模擬伺服器會代替真正的 API 回應，並提供您已知的回應內容。在已儲存要求的回應中，按一下 **{{apiClient.response.saveExample}}**：應用程式會將範例儲存在該要求旁。接著在集合上按一下滑鼠右鍵並選擇 **{{apiClient.col.mock}}**（或 **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiMock}}**）。路由來自已儲存的範例或 OpenAPI 檔案；調整每個路由的狀態與延遲，然後按一下 **{{apiClient.mock.start}}**。除非您勾選 **{{apiClient.mock.lan}}**，否則伺服器只會在這台電腦上回應，而且在 8 小時沒有呼叫後會自動停止。

### gRPC

使用 **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiGrpc}}** 建立呼叫（一個 **.apigrpc** 檔案）。輸入 **{{apiClient.grpc.address}}**，若伺服器需要則勾選 **{{apiClient.grpc.tls}}**，並選擇 **{{apiClient.grpc.source}}**：**{{apiClient.grpc.source.reflection}}** 或 **{{apiClient.grpc.source.proto}}**。按一下 **{{apiClient.grpc.load}}**，選擇服務與方法，並使用 **{{apiClient.grpc.useTemplate}}** 開始 JSON 訊息。單一與伺服器串流呼叫使用 **{{apiClient.grpc.invoke}}**；用戶端或雙向串流則使用 **{{apiClient.grpc.start}}**、**{{apiClient.grpc.send}}** 與 **{{apiClient.grpc.end}}**。訊息、中繼資料與狀態會顯示在事件清單中。

### 監視器

監視器會每隔數分鐘重複執行一次集合，並在發生失敗時傳送系統通知（通過時也會再通知一次）。在集合上按一下滑鼠右鍵並選擇 **{{apiClient.col.monitor}}**（或 **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiMonitor}}**），設定間隔、環境與要求，然後儲存。圖表會顯示每次執行的時間，失敗以紅色標示；**{{apiClient.monitor.runNow}}** 會立即執行。監視器只在應用程式開啟時執行，並在您再次開啟時自動恢復。

### 指令碼

在 **{{apiClient.tab.tests}}** 索引標籤中，於斷言下方有兩個選用的 JavaScript 指令碼：**{{apiClient.scripts.pre}}**（可變更 URL、標頭與本文）與 **{{apiClient.scripts.post}}**（可使用 <code>test</code> 與 <code>expect</code> 檢查回應，並以 <code>env.set</code> 保留值）。<code>pm</code> 別名可接受 Postman 指令碼的基本功能。指令碼在隔離環境中執行，無法使用網路、檔案或存取電腦，且有時間與記憶體限制；它們以 <code>console.log</code> 寫出的內容會顯示在回應的 **{{apiClient.scripts.console}}** 區塊中。

不是您撰寫的指令碼（匯入或從他人收到的）不會自動執行：要求會顯示帶有 **{{apiClient.scripts.trustCollection}}** 的通知。信任僅適用於這台電腦，且指令碼一旦變更便會失效。

### API 用戶端中的 AI

在回應面板中，**{{ai.api.explain}}** 會請助理說明回應，**{{ai.api.suggestTests}}** 則為 **{{apiClient.tab.tests}}** 索引標籤建議斷言。在集合上按一下滑鼠右鍵並選擇 **{{ai.api.document}}**，即可撰寫其文件。驗證標頭與祕密值不會傳送給模型。

在指令碼中，<code>pm.sendRequest</code> 可發出輔助要求（例如取得權杖），遵循與一般要求相同的祕密規則，且每個指令碼最多 10 個。

### 安全性

- 每個要求都從您自己的電腦透過應用程式送出；不會經過我們的伺服器。
- 密碼、權杖與祕密值保存在作業系統的保存庫中（已加密）。如果系統沒有保存庫，它們只會保留在記憶體中，並在您關閉應用程式時遺失。
- 這些值**絕不**會寫入檔案（.apireq、.apienv、.apicol）、匯出內容、產生的程式碼、記錄或雲端。記錄與 Cookie 也只會保留在這台電腦上。
- 只有集合已儲存的回應與報告可以同步到雲端，而且僅在您開啟 **{{apiClient.col.syncResponses}}** 時才會同步。

## 9. 在檔案中搜尋

![依檔案分組顯示結果的搜尋面板](img/s06-search.png)

開啟資料夾並選擇 **{{menu.search}} → {{menu.search.findInFiles}}** (**Ctrl+Shift+F**)。底部面板會開啟。

1. 輸入文字並按一下 **{{search.run}}**（或按 Enter）。
2. 使用旁邊的三個按鈕微調搜尋：**{{search.caseSensitive}}**、**{{search.wholeWord}}** 與 **{{search.regex}}**。
3. 若要限制檔案，請撰寫篩選條件，例如 `*.md, docs/**`。
4. 結果會依檔案分組顯示，並含行與欄。按一下結果即可開啟檔案並選取相符項目。

若要取代文字，請在取代欄位中輸入新文字，並按一下 **{{search.replaceAll}}**。取消勾選不應變更的檔案。應用程式會要求確認，因為**取代的內容會直接寫入檔案，且無法從編輯器復原**。有未儲存變更的已開啟檔案會被略過，以免您遺失工作。

搜尋不會進入 `node_modules` 與 `.git` 等資料夾，也不會處理二進位檔案或大於 5 MB 的檔案。一次最多顯示 5,000 個相符項目。

### 多重取代、前往與符號

- **{{menu.search.multiReplace}}** (**Ctrl+Shift+H**) 會依序對文件（或僅對選取範圍）套用一份規則清單，每條規則可使用純文字或規則運算式、區分大小寫與全字拼寫相符。**{{multiReplace.count}}** 會在您使用 **{{multiReplace.replaceAll}}** 之前顯示每條規則將進行多少次取代，而一次 Ctrl+Z 即可復原全部。
- **{{menu.search.findNext}}** (**F3**) 與 **{{menu.search.findPrevious}}** (**Shift+F3**) 會重複上一次的搜尋。
- **{{menu.search.goTo}}** (**Ctrl+Alt+G**) 可前往某一行與欄 (`120:5`) 或某個字元位置。
- 在 **{{menu.search.symbols}}** 中，**{{menu.symbols.find}}** (**Ctrl+T**) 會列出函式、類別與標題；**{{menu.symbols.definition}}** (**F12**) 與 **{{menu.symbols.references}}** (**Shift+F12**) 對 TypeScript 與 JavaScript 使用編輯器本身，其他語言則使用已開啟的文件以及由 **{{menu.symbols.index}}** 建立的索引。

### 程式碼分析與問題面板

![顯示分析 CSV 所得警告的問題面板](img/s38-problems.png)

**{{menu.tools}} → {{menu.tools.codeAnalysis}} → {{menu.lint.document}}** (**Ctrl+Alt+L**) 會檢查 JSON、XML 與 CSV 的語法、編輯器的診斷（TypeScript、JavaScript、CSS 與 HTML）、行尾空格、混用的縮排與 TODO 註解。**{{menu.lint.project}}** 會分析已開啟資料夾中的每個檔案。結果會顯示在搜尋旁的 **{{bottom.problems}}** 面板中，可依嚴重性與文字篩選；按一下項目即可前往，或使用 **Alt+F8** 與 **Alt+Shift+F8**。**{{menu.lint.config}}** 可開啟或關閉各項規則。

## 10. 語言、編碼與行尾

![編碼功能表](img/s09-menu-encoding.png)

- **{{menu.language}}：** 應用程式會依檔案副檔名選擇語言，並使用色彩讓閱讀更輕鬆。若要變更文件的語言，請開啟功能表並選擇其他語言。

![語言功能表](img/s10-menu-language.png)

- **{{menu.encoding}}：** 前五個選項（**UTF-8**、**{{menu.encoding.utf8bom}}**、**ANSI**、**{{menu.encoding.ucs2be}}** 與 **{{menu.encoding.ucs2le}}**）會以該編碼重新讀取檔案，用來修正以錯誤編碼開啟之檔案中的重音符號；打勾的是目前的編碼。沒有 BOM 且不是有效 UTF-8 的檔案會以 **ANSI** (Windows-1252) 開啟。**轉換為**選項會保留文字，並變更下次儲存時使用的編碼；ANSI 中不存在的字元會變成「?」（應用程式會先警告）。也可選擇 **Windows (CRLF)**、**Unix (LF)** 或 **Mac (CR)** 行尾。轉換會將文件標示為已變更；儲存後才會生效。
  - **{{menu.encoding.autoFormat}}** (Alt+Shift+F) 會移除文件中的連續空格（保留行首縮排），並依該語言的標準樣式格式化：Python 採用 Python (PEP 8)、C 與 C++ 採用 LLVM 樣式、Java 採用 Google 樣式、C# 採用 Microsoft 樣式、Go 使用 gofmt，而 JavaScript、TypeScript、JSON、CSS、HTML、Markdown、YAML、PHP 與 XML 使用 Prettier；Lua、Shell 與 SQL 同樣支援。它可離線運作。對於沒有格式化工具的語言（Rust、PowerShell、Batch、LaTeX、INI、TOML 與文字），只會移除連續空格，且狀態列會告知。如果程式碼有語法錯誤，會有視窗顯示錯誤所在的行。
  - 在 Python 中，如果缺少縮排，會自動推測：以 `:` 結尾的行之後，區塊會開啟一層；`if`、`for`、`while`、`try` 與 `with` 區塊會取下一行；`def` 的本體會持續到空白行或 `return`。請檢查結果，因為在 Python 中縮排會改變程式的行為。引號維持您撰寫的樣子。注意：引號字串內的連續空格也會被移除。Ctrl+Z 可一次全部復原。
  - **{{menu.encoding.url}}** (Alt+Shift+E) 會將選取的文字編碼為網址 (URL) 格式（`my page` 變成 `my%20page`）；如果文字已經編碼，則會解碼。在完整位址 (`https://…`) 中，`: / ? & = #` 分隔符號會被保留。

目前的編碼與行尾會顯示在狀態列中。

## 11. 程式碼片段與巨集

![程式碼片段視窗](img/s12-snippets.png)

**程式碼片段**是現成的文字片段。開啟 **{{menu.tools}} → {{menu.tools.snippets}}**。應用程式已內建幾個：`data`、`hora`、`codigo`、`tarefa`、`tabela`、`link` 與 `cabecalho`。若要使用，請在編輯器中輸入其捷徑並選擇建議項目（或按 Ctrl+Space），或在視窗中按一下 **{{snippets.insert}}**。若要建立自己的片段，請按一下 **{{snippets.new}}** 並指定名稱、捷徑與文字。在文字中，`$1` 與 `${2:default}` 標示游標停駐的位置，`$0` 為最後位置。應用程式本身的程式碼片段無法編輯，但您可以複製它們。

![巨集視窗](img/s13-macros.png)

**巨集**會重複您執行過的一連串操作。按 **Ctrl+Shift+R** 開始錄製，輸入或編輯任何您想要的內容，再按一次 **Ctrl+Shift+R** 停止。之後，**Ctrl+Shift+M** 會執行最後一次的錄製。在 **{{menu.tools}} → {{menu.tools.macroSubmenu}} → {{menu.tools.macros}}** 中，您可以選擇重複次數，並以名稱儲存巨集。錄製的內容包括：輸入的文字、貼上的文字、方向鍵、Home、End、Backspace、Delete、Tab、Enter 與功能表命令。滑鼠按一下與 Ctrl+Z 不會被錄製。

## 12. 原始檔控制 (Git、GitHub 與 GitLab)

![原始檔控制區域，顯示一個已變更的檔案與提交訊息](img/s28-git-panel.png)

應用程式使用您電腦上已安裝的 Git。開啟專案資料夾（**{{menu.file}} → {{menu.file.openFolder}}**）：如果它是 Git 存放庫，側邊欄的 **{{sidebar.git}}** 區域會顯示目前的分支、已變更的檔案與提交訊息欄位，頁尾則顯示分支與變更數（按一下即可顯示該區域）。所有本機的操作都不需要網際網路，且應用程式不會持續輪詢存放庫：該區域會在每次操作後、儲存存放庫中的檔案時，或使用 **{{sidebar.refresh}}** 按鈕時重新整理。

![工具 → 使用 Git 子功能表](img/s29-git-menu.png)

### Git

命令位於 **{{menu.tools}} → {{menu.tools.git}}**：

- **{{menu.git.init}}**、**{{menu.git.clone}}** 與 **{{menu.git.open}}** 用來啟動存放庫：在已開啟的資料夾中（或您選擇的資料夾）、從 HTTPS 或 SSH 位址，或在已是存放庫的資料夾中。
- 在 **{{sidebar.git}}** 區域中，檔案會顯示在 **{{git.group.staged}}**、**{{git.group.changes}}** 與 **{{git.group.untracked}}** 之下。每一列上的按鈕可暫存 (+)、取消暫存 (−) 或捨棄變更；按一下名稱可顯示差異。捨棄一律會要求確認，因為無法復原。
- 撰寫訊息並按一下 **{{git.action.commit}}**（或在欄位中按 **Ctrl+Enter**）。**{{git.amend}}** 會取代最後一次提交。
- **{{menu.git.branches}}** 可建立、切換與刪除分支；**{{menu.git.history}}** 會顯示各提交及每個提交的差異；**{{menu.git.compare}}** 會比較兩個提交、分支或標籤。
- **{{menu.git.fetch}}**、**{{menu.git.pull}}** 與 **{{menu.git.push}}** 會與遠端同步（也可使用區域標題中的按鈕）。耗時的操作可以取消。
- **{{menu.git.stash}}** 會將變更暫放一旁供稍後使用，**{{menu.git.tags}}** 則建立標籤（可選擇是否推送到遠端）。
- 發生合併衝突時，該區域會列出檔案：開啟它們並解決標記的區段，或保留 **{{git.conflicts.ours}}** 或 **{{git.conflicts.theirs}}**，標示為已解決並提交；**{{git.conflicts.abort}}** 會復原合併。
- **{{menu.git.settings}}** 可為存放庫或全域設定名稱、電子郵件與其他選項（全域設定會要求確認），並可讓您選擇其他 Git 可執行檔。

如果未安裝 Git，該區域會顯示 **{{git.install.title}}**：在 Windows 上，winget 命令會輸入到應用程式的終端機中（或開啟官方下載頁面）；在 Linux 上，則是該發行版套件管理員的命令（apt、dnf、pacman 或 zypper）。命令不會自動執行：請檢查它，按 Enter，然後按 **{{git.install.recheck}}**。

### GitHub

在 **{{menu.tools}} → {{menu.tools.github}}** 之下，**{{menu.github.connect}}** 會透過 GitHub App 將應用程式連結到您的帳戶：應用程式會顯示代碼，您開啟 github.com/login/device、登入並輸入代碼。您的密碼絕不會經過應用程式，且存取權會保存在系統的密碼保存庫中（沒有保存庫時，只會保留到您關閉應用程式為止）。**{{menu.github.disconnect}}** 會結束連線。GitHub App 的 Client ID 位於 **{{menu.github.settings}}** 之下。

連線後，同一個功能表提供：

- **{{menu.github.repositories}}**：您的存放庫，可複製或在瀏覽器中開啟。**{{menu.github.createRepository}}** 會建立存放庫，如果已開啟的資料夾是沒有遠端的存放庫，則會將目前的分支發佈到其中。
- 已開啟存放庫的 **{{menu.github.pullRequests}}** 與 **{{menu.github.issues}}**：列出、建立、留言、關閉與重新開啟。
- **{{menu.github.releases}}**：各個版本以及每個版本的檔案。建立與刪除版本需要該存放庫的寫入權限。
- **{{menu.github.actions}}**：各工作流程及其執行；手動工作流程可以執行（需確認）。

存放庫的維護者與管理員也可以在版本中使用 **{{github.installers.title}}**：應用程式會針對所選的標籤觸發 Windows 與 Linux 安裝程式工作流程、追蹤執行並檢查總和檢查碼檔案。只有在一切成功時才會取代版本檔案；失敗時，現有的檔案會保持原樣。

### GitLab

![GitLab 視窗，顯示專案的管線、其工作與某個工作的記錄](img/s46-gitlab.png)

在 **{{menu.tools}} → {{menu.tools.gitlab}}** 中，**{{menu.gitlab.connect}}** 會列出各執行個體：GitLab.com 已預先設定，**{{gitlab.instance.add}}** 可新增 GitLab Self-Managed 執行個體（名稱、https 位址，以及在該執行個體上建立之 OAuth 應用程式的 Application ID）。連線時，若執行個體提供裝置代碼則使用裝置代碼，否則使用瀏覽器中的授權頁面；權杖保存在系統密碼保存庫中，且只由主處理序使用（複製時，它只會放在 Git 要求標頭中，絕不會寫入 `.git/config`）。http 位址只有在測試網路上啟用 **{{gitlab.instance.allowHttp}}** 時才會被接受。

連線後，視窗索引標籤提供：

- **{{menu.gitlab.projects}}**：搜尋您可以存取的專案，以便複製，或為其他索引標籤選擇專案（如果已開啟資料夾的遠端在 GitLab 上，則會自動選擇）。
- **{{menu.gitlab.mergeRequests}}** 與 **{{menu.gitlab.issues}}**：列出、建立、留言、核准、合併（需確認）、關閉與重新開啟。
- **{{menu.gitlab.releases}}**：專案的版本；建立與刪除（需確認）需要開發者權限。
- **{{menu.gitlab.pipelines}}**：各管線、其工作與某個工作的記錄；重試、取消或啟動手動工作，並執行管線（需確認）。

## 13. 檔案傳輸 (FTP、FTPS 與 SFTP)

![已連線到 SFTP 伺服器的檔案傳輸區域，並開啟了一個遠端檔案進行編輯](img/s33-transfer-panel.png)

應用程式可在 **SFTP** (SSH)、**FTPS**（以 TLS 保護的 FTP，明示或隱含）與 **FTP** 伺服器上傳與下載檔案。命令位於 **{{menu.tools}} → {{menu.tools.transfer}}**；第一次使用時，**{{sidebar.transfer}}** 區域會出現在側邊欄頂端的清單中（可用 X 移除該區段，並從 **{{menu.view}} → {{menu.view.sidebarAreas}}** 還原）。應用程式只有在您要求時才會連線，且絕不會輪詢伺服器。

### 連線

**{{menu.transfer.connections}}** 會列出已儲存的連線；**{{transfer.connections.new}}** 會開啟表單：名稱、通訊協定、主機、連接埠、使用者名稱、驗證方式（密碼，或 SFTP 的私密金鑰與選用的複雜密碼）、初始遠端資料夾、預設本機資料夾、逾時與同時傳輸數。**{{transfer.form.test}}** 會在不關閉視窗的情況下檢查詳細資料。

- 密碼與私密金鑰會保存在系統的密碼存放區（使用 **{{transfer.form.remember}}**），或僅保留到應用程式關閉為止；它們絕不會寫入連線檔案、雲端或記錄。沒有已儲存的密碼時，連線時應用程式會詢問。
- **SFTP**：第一次連線時，應用程式會顯示伺服器金鑰的指紋並詢問您是否信任。如果金鑰之後變更，連線會被封鎖；如果變更是合法的，請使用表單中的 **{{transfer.form.forgetIdentity}}**。
- **FTPS**：憑證會正常驗證。如果憑證不受信任（例如自我簽署），應用程式會顯示憑證詳細資料，您可以接受該特定憑證；如果憑證變更，連線會被封鎖。
- **FTP** 沒有加密：使用者名稱、密碼與檔案都以明文傳送。表單會警告您，且在每個工作階段的第一次連線時，應用程式會要求確認。建議優先使用 SFTP 或 FTPS。

**{{menu.transfer.connect}}** 會連線到目前的連線（或顯示清單），**{{menu.transfer.disconnect}}** 則結束連線。閒置的連線會在數分鐘後自動關閉，並在下一次操作時重新開啟。

### 瀏覽、上傳與下載

連線後，側邊欄區域會顯示遠端資料夾：連按兩下可開啟資料夾；按一下滑鼠右鍵的功能表有開啟以編輯、下載、重新命名與刪除（刪除會要求確認）。標題中的按鈕可建立資料夾，並將檔案上傳到所顯示的資料夾。

![傳輸管理員，左側為電腦、右側為伺服器、下方為佇列](img/s34-transfer-manager.png)

**{{menu.transfer.manager}}** 會並排顯示 **{{transfer.manager.local}}** 與 **{{transfer.manager.remote}}**：選取檔案或資料夾（Ctrl+按一下可選取多個），並使用 **{{transfer.manager.send}}** 或 **{{transfer.manager.receive}}**。功能表中還有 **{{menu.transfer.uploadCurrent}}**、**{{menu.transfer.uploadFiles}}** 與 **{{menu.transfer.downloadFiles}}**，而索引標籤的滑鼠右鍵功能表則有 **{{transfer.doc.uploadTo}}** / **{{transfer.doc.uploadToLast}}**。

傳輸會進入佇列，並顯示進度、速度與取消每一項的按鈕；取消其中一項不會停止其他項目或瀏覽。如果目的地已存在，應用程式會在取代前詢問。下載會先寫入暫存檔，完成後才取得最終名稱。**{{menu.transfer.settings}}** 可設定同時進行的傳輸數、清單中保留多少已完成的項目，以及閒置連線在幾分鐘後關閉。

### 編輯伺服器上的檔案

**{{transfer.remote.openEdit}}**（或連按兩下檔案）會下載工作複本並在編輯器中開啟；狀態列會顯示伺服器與遠端路徑。**儲存只會寫入您的電腦**：狀態列會顯示 **{{transfer.remoteEdit.unpublished}}**，直到您使用 **{{transfer.doc.publish}}**（在狀態列、索引標籤或編輯器的滑鼠右鍵功能表中，或 **{{menu.transfer.uploadCurrent}}**）。發佈前，應用程式會檢查檔案自開啟後在伺服器上是否已變更；如果已變更，您可以在 **{{transfer.conflict.compare}}**、**{{transfer.conflict.download}}** 或 **{{transfer.conflict.overwrite}}** 之間選擇。**{{transfer.doc.refresh}}** 與 **{{transfer.doc.compare}}** 也位於索引標籤的滑鼠右鍵功能表中。

## 14. 帳戶與雲端檔案

![第一次存取：伺服器位址](img/s16a-account-server.png)

有了帳戶，您就可以將檔案保存在雲端，並在其他電腦上開啟。開啟 **{{menu.preferences}}** 功能表。

1. **伺服器位址：** 第一次使用時，請輸入貴公司或管理員提供給您的位址。它以 `https://` 開頭。
2. **建立帳戶：** 按一下 **{{account.link.register}}**。應用程式會在網站上以相同語言開啟雲端方案頁面；選擇方案（Gratuito 或付費方案），並輸入您的電子郵件、名稱與至少 10 個字元的密碼。帳戶不會在應用程式內建立。

![登入畫面](img/s16-account-login.png)

3. **登入：** 使用您的電子郵件與密碼。如果忘記密碼，請按一下 **{{account.link.forgot}}**：您會收到電子郵件寄來的代碼，並可選擇新密碼。

![使用者設定檔](img/s18-account-profile.png)

4. **設定檔：** 在 **{{menu.preferences}}** 中開啟您的設定檔，即可變更名稱、變更密碼或登出。變更密碼時，您的其他電腦必須重新登入。

![雲端中的檔案清單](img/s17-cloud-open.png)

5. **儲存到雲端：** **{{menu.file}} → {{menu.file.saveCloud}}**。選擇路徑，例如 `work/minutes.md`。
6. **從雲端開啟：** **{{menu.file}} → {{menu.file.openCloud}}** (Ctrl+Shift+O)。頂端會顯示您儲存了多少檔案、其總大小以及您方案的限制。檔案如同側邊欄一樣依資料夾整理，並以灰色顯示版本、大小與最後修改日期。連按兩下檔案即可開啟；可將檔案與資料夾拖曳到另一個資料夾（或 **{{cloud.root}}**），如同在側邊欄中一樣，並可按一下滑鼠右鍵進行 **{{sidebar.rename}}**、**{{sidebar.folderColor}}** 或 **{{common.delete}}**。在從雲端開啟的文件中，**Ctrl+S** 會儲存回雲端。

如果檔案自您上次同步後在雲端已變更，應用程式會警告您並詢問是否要覆寫。每個檔案最大可達 10 MB。如果您的系統沒有認證保存庫，應用程式會警告您，每次開啟時都需要登入。

登入期間，狀態列會在雲端圖示左側顯示您儲存了多少檔案以及使用了多少雲端空間，單位為 MB 並取到小數點後兩位（例如 `Files: 3   Storage: 1.25 MB`）。每個值在達到方案限制的 90% 時會變成橘色，達到 100% 時變成紅色。達到檔案限制時，雲端不再接受新檔案；達到儲存空間限制時，不再接受新檔案，也不接受會增加所用空間的變更。在這些情況下會出現 **{{cloud.limit.title}}** 訊息，且不會儲存任何內容；更新檔案而不使其變大仍然允許，而刪除檔案可釋出方案額度。它會加總您雲端中的所有檔案與尚未儲存之文件的文字（這些文字會被保留，讓您可在另一台電腦上繼續）。此值會隨每次儲存或刪除而變動。未經變更而開啟的雲端檔案不會佔用額外空間；只有未儲存的文字會被保留。

如果同一份文件在兩台電腦同步之前都被變更，每台電腦會保留自己的文字，另一個版本會在新索引標籤中開啟，名稱中帶有「(conflict – other computer)」，因此不會遺失任何內容。

## 15. 語言

![偏好設定 → Meu Editor de Arquivos 語言子功能表](img/s08-language-menu.png)

應用程式提供**德文、西班牙文、法文、英文、葡萄牙文（巴西）與葡萄牙文（葡萄牙）**。它會以您系統的語言開啟；如果沒有翻譯，則以英文開啟。若要切換，請使用 **{{menu.preferences}} → {{menu.prefs.language}}**：語言會依字母順序列出，目前的語言會打勾。變更會立即生效並被記住供下次使用。本手冊會以目前使用的語言開啟。

### 安裝新語言

![語言視窗](img/s70-languages.png)

其他語言可從應用程式的網站下載。在 **{{menu.preferences}} → {{menu.prefs.language}} → {{menu.prefs.installLanguage}}** 中，**{{languages.title}}** 視窗會列出已安裝的語言以及網站上可用的語言。**{{languages.install}}** 會下載語言套件、檢查其完整性，並將介面切換為新語言；當網站有較新的版本時會出現 **{{languages.update}}**。每個套件都包含介面文字與已翻譯的手冊。**{{languages.uninstall}}** 會移除套件；如果它正在使用中，應用程式會回到系統語言，若系統語言沒有翻譯，則回到英文。套件中缺少的文字會以其基礎語言（通常是英文）顯示。

## 16. 偏好設定

![偏好設定功能表](img/s28-menu-preferences.png)

**{{menu.preferences}}** 功能表集中了應用程式設定與雲端帳戶。每項變更都會立即生效，並被保留供下次使用。

### 偏好設定

![偏好設定視窗](img/s29-preferences.png)

在 **{{menu.preferences}} → {{menu.prefs.preferences}}** 中：

- **{{prefs.language}}：** 應用程式語言（與 **{{menu.preferences}} → {{menu.prefs.language}}** 相同）。
- **{{prefs.statusBar}}：** 勾選 **{{prefs.statusBar.hide}}** 以隱藏狀態列（與 **{{menu.view}} → {{menu.view.statusBar}}** 相同）。
- **{{prefs.iconColor}}：** 工具列圖示的色彩。
- **{{prefs.dir}}：** 開啟與儲存視窗起始的資料夾。**{{prefs.dir.document}}** 使用目前文件所在的資料夾；**{{prefs.dir.remember}}** 回到上次使用的資料夾；**{{prefs.dir.custom}}** 一律使用以 **{{prefs.dir.choose}}** 選擇的資料夾。
- **{{prefs.recent}}：** 最近的檔案中顯示多少檔案（0 到 20）。
- **{{prefs.autocomplete}}：** 取消勾選後，程式碼編輯器就不會建議單字，也不會自動完成您輸入的內容。

### 樣式設定

![樣式設定視窗](img/s30-styles.png)

在 **{{menu.preferences}} → {{menu.prefs.styles}}** 中，您可以選擇編輯器的字型色彩與背景色彩（48 種色彩，或使用 **{{styles.default}}** 以跟隨淺色或深色佈景主題）、字型（電腦上已安裝的字型）、字型大小（8 到 28）以及索引標籤色彩：未選取與已選取。範例方塊會顯示結果。**{{styles.reset}}** 會將所有項目還原。

### 鍵盤快速鍵對應程式

![鍵盤快速鍵對應程式視窗](img/s31-keymap.png)

**{{menu.preferences}} → {{menu.prefs.keymap}}** 會列出每個可設定快速鍵的命令，包括目前尚未設定的命令。

1. 在搜尋方塊中以名稱或快速鍵尋找命令。
2. 按一下快速鍵（或 **{{keymap.none}}**）並按下新的按鍵。**Esc** 可取消。
3. 如果這些按鍵已屬於另一個命令，應用程式會警告您：**{{keymap.replace}}** 會將快速鍵移到這個命令。

**×** 會移除快速鍵，圓形箭頭則還原為預設值。**{{keymap.resetAll}}** 會復原所有變更。功能表、工具列提示與快速鍵視窗一律顯示使用中的快速鍵。

## 17. 鍵盤快速鍵

![鍵盤快速鍵視窗](img/s14-shortcuts.png)

若要在應用程式內查看清單，請開啟 **{{menu.help}} → {{menu.help.shortcuts}}**；若要變更快速鍵，請使用 **{{menu.preferences}} → {{menu.prefs.keymap}}**。預設的快速鍵如下：

{{shortcuts}}

## 18. 常見問題

**我沒有儲存就關閉了應用程式，文字會遺失嗎？**
不會。未儲存的文字會自動保留，並在您再次開啟應用程式時恢復。

**為什麼 Markdown 以格式化方式開啟，而我無法輸入？**
那是閱讀模式。請按一下 **{{toolbar.editText}}**（或 Ctrl+Shift+E）進行編輯。

**我的 JSON 顯示錯誤，但在其他程式中可以開啟。**
檢視器遵循嚴格的 JSON 標準：不接受結尾逗號、註解或單引號。請使用錯誤按鈕直接前往問題處。

**檔案很大，無法開啟。**
每個檔案的上限為 50 MB。

**我無法登入或儲存到雲端。**
請檢查伺服器位址與您的網際網路連線。如果訊息指出工作階段已過期，請重新登入。

**如何查看應用程式版本？**
在 **{{menu.help}} → {{menu.help.about}}** 中。

## 19. 關於與支援

![關於視窗](img/s15-about.png)

![說明功能表](img/s19-menu-help.png)

**Meu Editor de Arquivos** 由 Diego Mendes Rodrigues 開發。說明功能表中的 **{{menu.help.support}}** 項目在此版本中尚不可用。
