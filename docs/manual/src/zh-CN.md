# Meu Editor de Arquivos — 用户手册

版本 {{version}}

## 1. 欢迎使用

**Meu Editor de Arquivos** 是一款轻量级编辑器，适合处理文本、笔记、脚本、配置文件、日志和代码。它可在 Windows 11、Debian 12 和 13 以及 Ubuntu 22.04 或更高版本上运行，编辑时**无需联网**。

主要功能如下：

- 标签页：同时处理多个文件，并自动恢复您已输入的内容；
- Markdown 以**格式化**方式打开，并提供编辑文本的按钮；
- **JSON 查看器**：可展开和折叠文件的各个部分；
- 在单个文件或整个文件夹中查找和替换；
- 支持数十种语言的语法着色、代码片段和宏；
- 用户账户：将文件保存在云端，并在其他计算机上打开；
- 提供六种语言的界面。

## 2. 认识界面

![已打开文件夹和 Markdown 文档的主界面](img/s01-main.png)

1. **菜单栏**（顶部）：{{menu.file}}、{{menu.edit}}、{{menu.search}}、{{menu.view}}、{{menu.encoding}}、{{menu.language}}、{{menu.tools}}、{{menu.preferences}} 和 {{menu.help}}。
2. **顶部工具栏**：位于菜单下方，包含应用的各项命令。默认是**{{menu.view.topBarRibbon}}**，带有多个选项卡；另一种是**{{menu.view.topBarSimple}}**栏，它会显示与当前文档类型相符的图标（见下一节）。可通过 **{{menu.view}} → {{menu.view.toolbar}}** 隐藏该栏。右侧是在查看与编辑之间切换的按钮。
3. **侧边栏**（左侧）：顶部的列表用于选择要显示的应用区域——**{{sidebar.area.files}}**（打开的文档、已打开文件夹的资源管理器，登录账户后还有云端）、**{{sidebar.area.api}}**、**{{sidebar.area.git}}** 和 **{{sidebar.area.transfer}}**——旁边的箭头可隐藏侧边栏。隐藏侧边栏后，左边缘的箭头可将其重新显示；**Ctrl+Shift+B** 的作用相同。
4. **标签页**：每个文档都有自己的标签页。名称旁的圆点（●）表示有尚未写入文件的更改。**Ctrl+Tab** 切换到下一个标签页，**Ctrl+Shift+Tab** 返回上一个。
5. **编辑区**：您阅读和写作的地方。
6. **底部面板**：显示在文件中搜索的结果。使用搜索时会自动打开。
7. **状态栏**（底部）：光标所在的行和列、文件大小、编码、行尾类型以及文档的语言。

### 顶部工具栏：功能区或简易栏

![“{{ribbon.tab.home}}”选项卡上的功能区，显示 Markdown 文档的格式设置组](img/s39-ribbon.png)

**{{menu.view.topBarRibbon}}**以选项卡的形式汇集了应用的几乎所有功能：**{{ribbon.tab.home}}**、**{{ribbon.tab.insert}}**、**{{ribbon.tab.edit}}**、**{{ribbon.tab.search}}**、**{{ribbon.tab.view}}**、**{{ribbon.tab.data}}**、**{{ribbon.tab.code}}** 和 **{{ribbon.tab.integrations}}**。每个选项卡包含若干组，组名显示在下方；大按钮是最常用的功能，带箭头的按钮会展开一个列表。将鼠标悬停在按钮上，可查看其完整名称和快捷键。

部分选项卡仅在适用于当前文档时才会出现，并以蓝色突出显示：**{{ribbon.tab.markdown}}**、**{{ribbon.tab.json}}**、**{{ribbon.tab.csv}}**、**{{ribbon.tab.api}}**、**{{ribbon.tab.hex}}**、**{{ribbon.tab.html}}** 和 **{{ribbon.tab.remote}}**（从传输服务器打开的文件）。

![功能区的“{{ribbon.tab.csv}}”上下文选项卡](img/s40-ribbon-csv.png)

在 **{{ribbon.tab.api}}** 选项卡中，**{{apiRun.send}}**、**{{apiRun.cancel}}** 和 **{{apiRun.code}}** 作用于打开的请求、WebSocket 连接或 gRPC 调用，与在其界面中使用 Ctrl+Enter 和 Esc 相同（在 WebSocket 中，{{apiRun.send}} 用于连接，连接后则发送消息；{{apiRun.cancel}} 用于断开连接）。菜单与工具栏遵循相同的规则：在其中一处不可用的功能，在另一处也不可用。

某些区域仅在适用于文档时才可用：**{{ribbon.group.html}}**（位于 {{ribbon.tab.insert}} 中）仅用于 HTML；**{{ribbon.group.align}}** 用于文本、代码、配置、SQL、CSV、LaTeX 和 Markdown；在 **{{ribbon.group.bookmarks}}** 中，在出现书签之前只有 **{{menu.bookmarks.toggle}}**；**{{ribbon.group.symbols}}** 仅用于含有符号（函数、类等）的语言；**{{ribbon.group.json}}** 和 **{{ribbon.group.xml}}**（位于 {{ribbon.tab.data}} 中）仅用于 JSON 和 XML 文档，或内容看起来像 JSON 或 XML 的文本（以 { 或 [ 开头，或以 < 开头的 .txt）。

在较窄的窗口中，功能区会逐步缩小：小按钮先隐藏文字，然后大按钮变为小按钮，最后右侧的组会变成一个带命令列表的按钮。若要节省空间，可双击选项卡、按 **Ctrl+F1**，或使用右上角的箭头：功能区会折叠为仅显示选项卡，单击选项卡会在编辑器上方展开面板。您的选择会被记住。

在 **{{menu.view}} → {{menu.view.topBar}}**（或 **{{menu.preferences}} → {{prefs.title}}**）中，可以切换到**{{menu.view.topBarSimple}}**栏：只有图标，单行显示。它始终以新建、打开、保存、全部保存、撤销、重做、查找和替换开头，随后是与当前文档类型对应的图标：Markdown 的格式设置、JSON 工具、CSV 工具、代码工具、XML、HTML 等。窗口放不下的内容会收入 **⋯** 按钮（{{bar.more}}）。

![显示 Markdown 文档图标的简易栏](img/s41-simple-bar.png)

在 **{{menu.view}} → {{menu.view.topBar}} → {{menu.view.customizeBar}}** 中，可为每种文档类型选择图标：选择类型，用箭头添加或移除图标，调整顺序并添加分隔符。**{{customizeBar.restore}}**会恢复该类型的原始列表。

![“{{customizeBar.title}}”窗口](img/s42-customize-bar.png)

## 3. 创建和打开文件

![“新建”按钮及其列出文档类型的箭头](img/s02-new-menu.png)

- **新建文档**：单击 **{{toolbar.new}}** 或按 **Ctrl+N**。新文档为 Markdown（.md）。单击**按钮旁的箭头**可创建其他类型：最常用的类型在菜单本身中，其余的位于 {{newGroup.code}}、{{newGroup.scripts}}、{{newGroup.web}} 和 {{newGroup.data}} 部分。**{{menu.file}}**菜单提供相同的选项：**{{menu.file.newMd}}**、**{{menu.file.newTxt}}** 以及 **新建 - {{newGroup.code}}**、**新建 - {{newGroup.scripts}}**、**新建 - {{newGroup.web}}**、**新建 - {{newGroup.data}}** 和 **新建 - {{newGroup.api}}** 子菜单。
- **打开文件：****{{menu.file}} → {{menu.file.open}}** 或 **Ctrl+O**。可以一次选择多个文件。每个文件最大为 50 MB。
- **打开文件夹：****{{menu.file}} → {{menu.file.openFolder}}** 或 **Ctrl+Shift+K**。该文件夹会显示在侧边栏的资源管理器中，单击文件即可打开。使用 **{{menu.file.closeFolder}}** 关闭它。
- **最近的文件：****{{menu.file}} → {{menu.file.recent}}** 位于 **{{menu.file.open}}** 正下方，列出您最近使用的文件（数量在 **{{menu.preferences}} → {{menu.prefs.preferences}}** 中设置）。单击其中一项可再次打开；**{{sidebar.clearList}}**会清空列表。

![文件 → 最近的文件子菜单](img/s36-menu-recent.png)

如果其他程序修改了您已打开的文件，应用会自动重新加载它。如果您在该文档中有尚未保存的更改，应用会先询问您。如果文件被删除或移动，标签页名称会变红并加上删除线。

![文件菜单](img/s07-menu-file.png)

### 在侧边栏中整理

在侧边栏中右键单击文件夹或文件，无论在本机还是云端：

- **{{sidebar.rename}}**（文件夹和文件）：打开带有当前名称的 **{{rename.folderTitle}}** 或 **{{rename.fileTitle}}** 窗口。输入新名称，然后单击 **{{rename.submit}}**。名称不能为空，也不能包含 `\ / : * ? " < > |`。该文件或文件夹内文件的已打开标签页会切换为新名称。
- **{{sidebar.folderColor}}**（文件夹）：打开带有十二种颜色的 **{{folderColor.title}}** 窗口，当前颜色处于选中状态。选择另一种颜色，然后单击 **{{folderColor.submit}}**。颜色保存在这台计算机上。
- **{{common.delete}}**（文件夹）：仅在文件夹为空时可用。

在资源管理器中打开的文件夹无法在此处重命名或删除。

每个文件都有对应其类型的图标：文档（.md、.txt、.tex）、日志、编程、脚本、网页、数据和配置（与 **+** 按钮中的分类相同），其余使用通用图标。

侧边栏一次显示一个应用区域：在顶部的列表中选择（**{{sidebar.area.files}}**、**{{sidebar.area.api}}**、**{{sidebar.area.git}}**，首次使用后还有 **{{sidebar.area.transfer}}**）。您的选择保存在这台计算机上，**{{menu.tools}}** 中的命令（API 客户端、Git、传输）会自动为您切换区域。每个区域的各部分（{{sidebar.openDocs}}、{{sidebar.explorer}}、API 客户端的各部分及其他部分）在名称左侧都有一个三角形：单击它或单击名称即可展开或折叠该部分。若要更改顺序，请上下拖动部分名称（使用键盘时，让名称获得焦点后按 Alt+↑ 和 Alt+↓）。顺序和折叠的部分会保存在这台计算机上。若要从侧边栏中移除某个部分，可单击其名称右侧的 X，或在 **{{menu.view}} → {{menu.view.sidebarAreas}}** 中该区域的子菜单里取消勾选；再次选中即可将其放回原处。

![查看 → 侧边栏区域子菜单，含“文件”区域的各部分](img/s35-sidebar-areas.png)

## 4. 保存和临时文档

- **{{menu.file.save}}**（**Ctrl+S**）将文档写入其文件。对于新文档，应用会询问名称和位置。
- **{{menu.file.saveAs}}**（**Ctrl+Alt+S**）以另一个名称或在另一个位置写入副本。
- **{{menu.file.saveAll}}**（**Ctrl+Shift+S**）写入所有有更改的文档。
- **{{menu.file.reopenClosed}}**（**Ctrl+Shift+T**）重新打开您用 Ctrl+W 关闭的最后一个文件。

**您不会丢失已输入的内容。**每次更改几秒钟后，应用会自动保留所有打开的文档，包括从未保存过的文档。无论您是否保存，这都会生效。

**关闭应用**时，它不会询问任何问题，也不会丢弃任何内容。下次打开时，您的标签页、文件夹和未保存的文本都会恢复原样。想写入实际文件时再保存即可。

**关闭有更改的标签页**时，应用会询问是保存、不保存还是取消。有两点说明：撤销历史记录（Ctrl+Z）不会在会话之间保留，并且自动恢复最多保留 100 MB 的未保存文本。

### 打印

**{{menu.file}} → {{menu.file.print}}**（**Ctrl+P**）会打开系统打印对话框，您可以在其中选择打印机（或 PDF）、页面、方向和页边距。处于格式化视图的 Markdown 文档会按屏幕上显示的样子格式化打印；其他文档以及文本编辑模式下的 Markdown，则带语法着色和行号打印。打印始终使用浅色主题，首页顶部显示文件名，页脚显示页码（例如 2 / 5）。

### 导出

**{{menu.file}} → {{menu.file.export}}** 可将文档保存为其他格式：**{{menu.export.html}}**、**{{menu.export.rtf}}**（可在 Word 和 LibreOffice 中打开）、**{{menu.export.pdf}}** 和 **{{menu.export.txt}}**。在窗口中选择是否需要 **{{export.syntax}}** 和 **{{export.lineNumbers}}**；处于格式化视图的 Markdown 会以格式化方式导出。**{{menu.export.copyHtml}}**会复制带颜色的文本，便于您粘贴到电子邮件或文档中。导出始终使用浅色主题，且无需联网。

## 5. 编辑文本

![不可见字符：空格、制表符和行尾](img/s11-invisibles.png)

编辑命令位于 **{{menu.edit}}** 中，显示选项位于 **{{menu.view}}** 中。

- **撤销和重做：**Ctrl+Z 和 Ctrl+Y。
- **在文档中查找和替换**：Ctrl+F 和 Ctrl+H。若要跳转到某一行，请使用 Ctrl+G。
- **多光标：**按住 Ctrl 并在需要另一个光标的位置单击。
- **{{menu.edit.columnSelection}}**：按住 Shift+Ctrl 并拖动鼠标，可同时编辑同一列上的多行。
- **行**：Ctrl+D 复制当前行（或所选内容）；Ctrl+L 删除当前行；Ctrl+Shift+↑ 和 Ctrl+Shift+↓（或 Alt+↑ 和 Alt+↓）移动行；Ctrl+Q（或 Ctrl+/）注释或取消注释行或块；Tab 和 Shift+Tab 增加和减少缩进。
- **大小写**：Ctrl+U 将所选内容转换为小写，Ctrl+Shift+U 转换为大写。
- **文字大小**：Ctrl + 鼠标滚轮（或 Ctrl++ 和 Ctrl+-）放大或缩小文字。
- **{{menu.edit.lines}}**：{{menu.edit.splitLines}}（Ctrl+I，在 80 列处折行；在 Markdown 中，Ctrl+I 仍为斜体）、{{menu.edit.joinLines}}（Ctrl+J）、{{menu.edit.moveLineUp}}（Ctrl+Shift+↑）、{{menu.edit.moveLineDown}}（Ctrl+Shift+↓）、{{menu.edit.insertLineAbove}}（Ctrl+Alt+Enter）、{{menu.edit.insertLineBelow}}（Ctrl+Alt+Shift+Enter）、{{menu.edit.sortAsc}}（F9）、{{menu.edit.sortDesc}}（Shift+F9）、{{menu.edit.removeDuplicates}}（Alt+Shift+D）、{{menu.edit.removeEmpty}}（Alt+Shift+L）、{{menu.edit.removeEmptyBlank}} 和 {{menu.edit.trimWhitespace}}。未选择任何内容时，删除空行将作用于整个文档。
- **{{menu.edit.indentation}}**：{{menu.edit.indentSpaces}} 和制表符宽度（2、4 或 8 列）。
- **{{menu.view.invisibles}}（Alt+Shift+V）：**显示空格（·）、制表符（→）和每行的结尾（¶）。非常适合查找多余的空格。
- **{{menu.view.wordWrap}}**（Alt+Z）和 **{{menu.view.foldAll}} / {{menu.view.unfoldAll}}** 有助于阅读长文件。
- **{{menu.view.toolbar}}**、**{{menu.view.statusBar}}** 和 **{{menu.view.minimap}}** 用于显示或隐藏工具栏、状态栏和缩略图（编辑器右侧的文档缩略视图）。您的选择会被保留。
- **字号**：Ctrl++ 放大，Ctrl+- 缩小，Ctrl+0 恢复默认。
- **缩进：**在 **{{menu.edit}}** 中，可选择空格或制表符以及宽度（2、4 或 8 列）。
- **{{menu.view.fullScreen}}**（F11，位于 **{{menu.view}}** 中）：仅显示文档并占满整个屏幕。再次按 F11，或单击右上角的按钮即可退出。
- **{{menu.view.toggleTheme}}**（位于 **{{menu.preferences}}** 中，紧接在 **{{menu.prefs.styles}}** 下方）：在浅色和深色模式之间切换。在您做出选择之前，应用会跟随操作系统的主题；您的选择会为下次记住。

您的显示偏好会为下次记住。编辑器自身的文字，例如查找框（Ctrl+F）和命令面板（F1），以英文显示。

![深色模式下的应用](img/s22-dark-mode.png)

### 大小写、空白和行尾

![“编辑”菜单，已展开“转换大小写”子菜单](img/s20-menu-edit.png)

在 **{{menu.edit}}** 菜单末尾有三个子菜单：

- **{{menu.edit.eol}}**：将文档的行尾转换为 Windows（CRLF）、Unix（LF）或 Mac（CR）格式。转换会将文档标记为已更改；保存后才会生效。
- **{{menu.edit.case}}**：选中一些文本后，可选择 {{menu.edit.caseUpper}}（Ctrl+Shift+U）、{{menu.edit.caseLower}}（Ctrl+U）、{{menu.edit.caseTitle}}（Alt+U，每个单词的首字母大写）、{{menu.edit.caseSentence}}（Ctrl+Alt+U，仅每个句子的首字母大写），或“混合”版本 {{menu.edit.caseTitleBlend}}（Alt+Shift+U）和 {{menu.edit.caseSentenceBlend}}（Ctrl+Alt+Shift+U），它们只将首字母大写，其他字母保持原样（API 等缩写词仍为大写）。
- **{{menu.edit.spaces}}**：{{menu.edit.trimRight}}、{{menu.edit.trimLeft}} 和 {{menu.edit.trimBoth}}（Alt+Shift+T）作用于光标所在行（或所选行）。{{menu.edit.collapseSpaces}}（Alt+Shift+W）将整个文档中连续的两个或更多空格替换为一个空格，但不影响行首的缩进。

### MD5、SHA-1、SHA-256 和 SHA-512

![生成文本 SHA-256 的窗口](img/s21-hash.png)

在 **{{menu.tools}} → {{menu.tools.hashSubmenu}}** 中，每种算法都有两个选项：

- **{{menu.tools.hashGenerate}}**：打开一个窗口；输入或粘贴文本，结果会立即显示在下方。**{{hash.copy}}**会将结果放入剪贴板。
- **{{menu.tools.hashSelection}}**：根据文档中选中的文本计算结果，并将其放入剪贴板，可直接粘贴。状态栏中会出现提示。

### 选择与列

在 **{{menu.edit}} → {{menu.edit.selectionColumns}}** 中：

- **{{menu.edit.columnEditor}}**（**Ctrl+Alt+K**）作用于选中的矩形块（用 **Alt+Shift** 加鼠标，或 **Alt+Shift+C**）：它可在每一行插入或替换文本、删除该块、添加前缀或后缀，并按起始值、步长和前导零为行编号。
- **{{menu.edit.splitSelection}}**会在所选内容的每一行放置一个光标；**{{menu.edit.cursorAbove}}** 和 **{{menu.edit.cursorBelow}}** 用于添加光标。
- **{{menu.edit.selectOccurrences}}** 和 **{{menu.edit.nextOccurrence}}** 会选中该单词的其他出现位置，方便您一次性全部编辑。

### 对齐和分隔符

**{{menu.edit}} → {{menu.edit.alignment}}** 用于对齐所选行**：{{menu.align.equals}}** 对齐赋值（`=`、`+=`、`:=`），且不会将其与比较运算混淆；**{{menu.align.separator}}** 使用您所选字符的第一次出现位置；**{{menu.align.delimiters}}** 在每个出现位置建立列，类似表格；**{{menu.align.left}}**、**{{menu.align.right}}** 和 **{{menu.align.remove}}** 完善了该菜单。

在 **{{menu.edit}} → {{menu.edit.brackets}}** 中，**{{menu.brackets.match}}** 在 `(` 与 `)`、`[` 与 `]`、`{` 与 `}` 之间跳转；**{{menu.brackets.selectInside}}**（**Ctrl+Alt+B**）选中它们之间的内容；**{{menu.brackets.remove}}** 删除最近的一对；**{{menu.brackets.wrapParentheses}}** 等项目可包裹所选内容。引号字符串和注释内的分隔符会被忽略。

### 插入 HTML

在 HTML、PHP 和模板文档（Handlebars、Twig、Razor、Liquid）中，**{{menu.edit}} → {{menu.edit.html}}** 可在一个小窗口中构建链接、图像、表格、列表、标题和其他元素，并已按当前行缩进。所选文本会放入该元素内部。`javascript:` 和 `vbscript:` 地址会被拒绝。

### 查看 HTML

![左侧为代码、右侧为预览的 HTML 页面](img/s44-html-preview.png)

当 **.html** 或 **.htm** 文档处于活动状态时，**{{menu.view}} → {{menu.view.htmlPreview}}**（**Ctrl+Shift+V**）会在代码旁边显示页面。预览会跟随您的输入（**{{htmlPreview.auto}}**，延迟较短，可在 **{{menu.preferences}} → {{prefs.title}}** 中调整）；关闭后，面板会提示其已过期，**{{menu.view.htmlRefresh}}**会立即更新。**{{menu.view.htmlSplit}}**可在代码与页面并排显示和仅显示页面之间切换。同一命令也可关闭预览。

页面与应用隔离运行。使用相对路径的 CSS、图像和字体会从文档所在的文件夹（或包含该文档且在资源管理器中打开的文件夹）加载；不会读取其外部的任何内容，面板底部的栏会统计未找到或被阻止的资源。互联网资源会被阻止：当页面使用其中任何资源时，面板会提供 **{{htmlPreview.allowRemote}}**（仅限图像、样式、字体和媒体，且仅在您关闭预览之前有效）。尚未保存的文档只显示其自身的 HTML。

默认情况下，脚本不会运行。**{{menu.view.htmlInteractive}}**会启用页面的 JavaScript，并显示永久警告条和 **{{htmlPreview.backToSafe}}** 按钮；即便如此，页面也无法访问互联网、您的文件或应用。请仅对您信任的页面使用此模式。

### 大文件

![以大文件方式打开的百万行日志，并在整个文件中查找](img/s43-large-file.png)

最大 **4 GB** 的文件打开时不会使应用卡死：

- **10 至 50 MB — {{large.status.light}}**：整个文档保留在编辑器中，可正常编辑；缩略图、折叠、拼写检查和格式化视图会被关闭，以保持编辑器的速度。
- **50 MB 至 4 GB — {{large.status.large}}**：文本分段加载（每次几 MB），并在同一编辑器中编辑，支持语法着色、多光标和列选择。行号为文件中的实际行号。滚动超出已加载部分、在第一行或最后一行使用方向键、**Ctrl+Home**/**Ctrl+End**，或使用右侧的位置栏，都会加载相邻的部分。在文件建立索引期间（状态栏会显示进度），文件为只读。

在大文件中，**Ctrl+F** 和 **Ctrl+H** 会打开 **{{large.find.find}}** 栏：下一个和上一个（**Enter**、**Shift+Enter**、**F3**），**{{large.find.all}}** 和 **{{large.find.replaceAll}}** 会在单独的任务中处理整个文件，并显示进度和 **{{large.op.cancel}}**。**Ctrl+G** 可跳转到任意行。转换行尾、更改编码、**{{menu.tools.hashSubmenu}} → {{large.hashFile}}** 以及保存同样作用于整个文件；**{{menu.edit}} → {{large.undoAll}}** 可撤销替换或转换。保存时会先在同一文件夹中写入临时文件，然后才替换原文件；如果其他程序修改了该文件，应用会先询问。

需要将全部文本载入内存的工具（格式化视图、JSON 树、比较、打印、导出、格式化以及发送到云端）不适用于超过 50 MB 的文件。大文件的更改不会保留在会话中：关闭时，应用会询问是否保存。

### 十六进制视图

**{{menu.view}} → {{menu.view.hex}}**（**Ctrl+Alt+H**）显示已保存文件的字节：偏移量、十六进制值和 ASCII 字符。大文件按需分块读取。直接在数值上输入即可修改（**Tab** 在十六进制列和 ASCII 列之间切换），可搜索字节序列或文本，并跳转到某个偏移量。更改只有通过 **{{hex.save}}** 才会写入磁盘；如果其他程序修改了该文件，应用会先询问。**{{hex.backToText}}**可返回编辑器。

### 比较文件

![并排比较的配置文件的两个版本](img/s32-compare.png)

在 **{{menu.view}} → {{menu.view.compare}} → {{menu.tools.compare}}** 中，选择两侧各放什么：左侧为 **{{compare.original}}**，右侧为 **{{compare.modified}}**。每一侧可以是一个打开的文档（使用其当前文本，即使未保存），也可以是通过 **{{compare.openFile}}** 从计算机中选择的文件；如果一次选择两个文件，则各放在一侧。所选文件不会打开标签页。

删除的行以红色显示，添加的行以绿色显示，行内更改的部分会被突出标出。顶部会显示应用发现的差异数量（或文件相同的提示）；**{{compare.previous}}** 和 **{{compare.next}}** 箭头可在差异之间跳转。**{{compare.swap}}**会交换两侧，**{{compare.inline}}**会在单个窗格中显示全部内容，**{{compare.ignoreWhitespace}}**会不再计入缩进和行尾的空格。比较是只读的：若要更改，请编辑文档。

**{{menu.view}} → {{menu.view.compare}}** 还包含 **{{menu.compare.withFile}}**（将当前文档与计算机上的文件比较）和 **{{menu.compare.withSaved}}**（显示自上次保存以来的更改）。**{{compare.onlyChanges}}**会隐藏相同的部分。窗口打开时，**Alt+F5** 和 **Alt+Shift+F5** 可跳转到下一处和上一处差异。

### 终端

在 **{{menu.tools}} → {{menu.tools.openTerminal}}**（Ctrl+Shift+Y）中，终端会在文档正下方打开，位于您的主文件夹：Windows 上是 PowerShell，Linux 上是您的 shell（通常为 bash）。直接在其中输入命令并查看结果；文档仍在上方保持打开，您可以拖动两者之间的分隔条。

- 每次单击都会在自己的标签页中打开另一个终端（终端 1、终端 2……）。标签页上的 **×** 可关闭该终端；`exit` 命令也可以。
- 在终端中选中文本时，Ctrl+C 会复制；没有选中内容时，Ctrl+C 会中断正在运行的命令。Ctrl+V 粘贴。
- 光标位于终端中时，按键会发送给终端（Ctrl+W、Ctrl+R……），而不是应用的快捷键。
- 下次打开应用时，终端不会恢复。

### SSH/Telnet 控制台

在 **{{menu.tools}} → {{menu.tools.sshConsole}}**（Ctrl+Shift+J）中，文档下方会打开一个控制台，用于通过 SSH 操作远程服务器。单击 **{{remote.newConnection}}**，输入名称、服务器、端口和用户，并选择身份验证方式：密码、私钥（在计算机上选择，可带或不带密码短语）或 SSH 代理。您也可以通过 HTTP、SOCKS4 或 SOCKS5 代理连接。

![文档下方打开了会话的 SSH 控制台](img/s45-ssh-console.png)

- 首次连接服务器时，应用会显示其密钥指纹，并询问您是否信任；如果密钥之后发生变化，连接会被阻止（可能存在攻击）。若要有意接受新密钥，请在 **{{menu.remote.settings}}** 中忘记旧的身份。
- 如果没有保存密码，连接时会要求输入。勾选记住选项可将其保存在系统的受保护保管库中；否则它仅保留在内存中，直到应用关闭。
- **{{remote.newSession}}**会在自己的标签页中打开另一个会话；**{{menu.remote.reconnect}}**会重新打开已断开的会话。粘贴多行内容时，发送前会要求确认。
- **{{menu.remote.toggleLog}}**会将屏幕上显示的内容写入本地文件（可能包含敏感数据，因此首次使用时会有警告）。文件夹和保留期限在控制台设置中。
- **{{menu.remote.sftp}}**会在“传输”中使用相同的详细信息创建（或复用）一个 SFTP 连接，并打开服务器的文件管理器。通过它打开的文件会在保存（Ctrl+S）时发送到服务器，发送前会检查它们在服务器上是否已更改。
- 未加密的 Telnet 默认关闭。对于旧设备，请在 **{{menu.remote.settings}}** 中启用它（会有确认提示）；Telnet 连接的密码永远不会被保存。

### 拼写检查

![带下划线的单词和建议的更正](img/s11a-spelling.png)

在 Markdown、文本（.txt）和 LaTeX 文档中，不在词典里的单词会以红色下划线标出。代码、链接、地址、缩写词和反引号之间的文本不会被检查，日志和 CSV 文件也不在检查之列。

- 将光标放在单词上并按 **Ctrl+.**（或右键单击并选择 **{{spell.suggestions}}**）即可查看建议。选择一项即可替换该单词。
- **{{spell.addToDictionary}}**会使该单词此后在所有语言中都被接受。
- **{{menu.tools}} → {{menu.tools.spellCheck}}**（或 **F7**）可开启和关闭检查。
- 拼写检查使用界面语言。若要使用其他语言检查，请在 **{{menu.tools}} → {{menu.tools.spellSubmenu}}** 中选择 **{{spell.source}}: Deutsch**、**{{spell.source}}: English**…… 等选项——提供德语、西班牙语、法语、英语、巴西葡萄牙语和欧洲葡萄牙语词典。**{{menu.tools.spellAuto}}**会恢复为跟随界面语言。

词典随应用一起提供，因此拼写检查可离线使用。

### AI 助手（Ollama）

**{{ai.title}}**使用通过 Ollama（ollama.com）在您自己的计算机上运行的 AI 模型：不会有任何内容传到互联网。使用 **{{menu.tools}} → {{menu.tools.ai}}** 或 **Ctrl+Shift+I** 打开面板。如果计算机上尚未安装 Ollama，面板会指导您安装：在 Windows 上，**{{ai.install.button}}** 会下载官方安装程序、检查其数字签名并打开其窗口，由您完成安装；在 Linux 上，**{{ai.install.openTerminal}}** 会在应用的终端中输入官方命令，供您检查并确认（需要 sudo）。如果 Ollama 已停止，请使用 **{{ai.install.start}}**。然后在 **{{ai.install.pullTitle}}** 中选择一个模型并跟踪下载；**{{ai.install.delete}}**可释放空间。

- 选择模型，输入问题，即可看到生成中的回答；**{{ai.stop}}**会中断回答，**{{ai.newChat}}**会重新开始。
- **{{ai.quick.label}}**作用于所选内容（或整个文档）：**{{ai.quick.explain}}**、**{{ai.quick.improve}}**、**{{ai.quick.fix}}**、**{{ai.quick.summarize}}**、**{{ai.quick.translate}}**、**{{ai.quick.document}}** 和 **{{ai.quick.tests}}**。
- 在回答的代码块中，可使用 **{{ai.code.copy}}**、**{{ai.code.insert}}** 或 **{{ai.code.replace}}**。
- 对话仅保存在内存中，关闭应用后即消失。默认情况下，助手只与本机上的 Ollama 通信。
## 6. Markdown

![处于编辑模式、带格式工具栏的 Markdown 文档](img/s03-markdown-edit.png)

Markdown 文件（.md）以**格式化**方式打开，您可以直接在格式化文本中继续书写。工具栏会在光标处或所选内容上应用格式：标题、项目符号列表、编号列表、缩进、**粗体**（Ctrl+B）、*斜体*（Ctrl+I）、~~删除线~~（Ctrl+Shift+X）、链接、表格和清除格式。Ctrl+Z 和 Ctrl+Y 用于撤销和重做。

若要查看和编辑 Markdown 源码，请单击 **{{toolbar.editText}}**（或按 **Ctrl+Shift+E**）；若要返回格式化文本，请单击 **{{toolbar.preview}}**。格式工具栏在两种模式下都可使用。

编辑格式化文本时，Markdown 会以标准样式重写（例如，列表使用 `-`）。为避免丢失 HTML，包含 HTML 的文档在此模式下为只读：请使用 **{{toolbar.editText}}** 编辑。若要在浏览器中打开链接，请使用 Ctrl+单击。图像显示为带名称的标签，其地址保留在文件中。

## 7. JSON 文件

![以树形显示的 JSON 文件，其中一项已选中](img/s04-json-tree.png)

.json 文件以**树**的形式打开。单击某一项的箭头即可展开或折叠该部分。使用 **{{menu.view.unfoldAll}}** 和 **{{menu.view.foldAll}}** 可展开或折叠全部内容。单击某一项时，栏中会显示其路径，您可以复制 **{{json.path}}** 或 **{{json.value}}**。非常大的列表会分批显示，并带有显示更多的按钮。

若要编辑，请单击 **{{toolbar.editText}}**。在编辑模式下，**{{toolbar.formatJson}}** 按钮（Shift+Alt+F）可整理文件。

![无效 JSON 的错误消息，含行号和列号](img/s05-json-error.png)

如果文件有错误，应用会说明问题并给出行号和列号。**{{json.editGoToError}}** 按钮会在出错位置直接打开编辑器。

### JSON 和 XML 工具

在 **{{menu.tools}} → {{menu.tools.structured}}** 中，**JSON** 子菜单可进行格式化（**Ctrl+Alt+J**）、压缩、对键排序、验证（包括重复的键），以及依据从打开的文档或磁盘中选取的 **JSON Schema** 进行验证，无需下载任何内容。它还可以对文本进行转义和取消转义，以便在 JSON 字符串中使用。**XML** 子菜单可进行格式化（**Ctrl+Alt+X**）、压缩、验证和检查结构（根元素、数量、深度和命名空间）。外部实体和 DTD 永远不会被解析。错误会显示在 **{{bottom.problems}}** 面板中，并在编辑器中以下划线标出。

### 表格数据（CSV）

![对 CSV 文件的 SQL 查询及分组结果](img/s37-csv-query.png)

在 **{{menu.tools}} → {{menu.tools.tabular}}** 中，**{{menu.csv.validate}}**（**Ctrl+Alt+V**）会检测分隔符，检查每一行的字段数量是否相同，指出未闭合的引号以及空的或重复的标题，并为每一列推荐类型。**{{menu.csv.query}}** 可用 SQL（表名为 `data`）查询数据，也可在 **{{csvQuery.tab.visual}}** 选项卡上构建查询：列、筛选、分组、排序和限制。**Ctrl+Enter** 运行查询，**{{csvQuery.toDocument}}** 会在新标签页中打开结果。

## 8. API 客户端

![已发送请求并以树形显示响应的 API 客户端](img/s23-api-request.png)

API 客户端可让您测试 Web 服务（API）：无需离开编辑器，即可构建请求、发送并检查响应。每个请求都是一个 **.apireq** 文件，您可以像其他文件一样保存、复制和进行版本管理。

### 打开方式

- 按 **Ctrl+Shift+A**，或使用 **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiClient}}**。
- 或使用 **{{menu.file}} → 新建 - {{newGroup.api}} → .apireq（{{newType.apireq}}）**。

文档会在**{{apiClient.builder}}**中打开。若要以文本（JSON）形式查看和编辑该文件，请单击 **{{toolbar.editText}}**。

### 构建请求

选择**{{apiClient.method}}**（GET、POST……），并在 **{{apiClient.url}}** 中输入地址。详细设置位于各个选项卡中：

- **{{apiClient.tab.params}}**：查询参数。您在 URL 中输入的内容会显示在这里，反之亦然。
- **{{apiClient.tab.auth}}**：如何向服务表明身份（见下文）。
- **{{apiClient.tab.headers}}**：请求头。
- **{{apiClient.tab.body}}**：您发送的内容。在 **{{apiClient.body.type}}** 中可选择 JSON、XML、文本、HTML、表单、含文件的表单、二进制文件、GraphQL、SOAP 或无正文。
- **{{apiClient.tab.settings}}**：超时、重定向、代理、证书和 **{{apiClient.settings.verifyTls}}**。仅在测试环境中关闭此检查。

在任意字段中，使用 <code>&#123;&#123;name&#125;&#125;</code> 可插入当前环境中的变量。

### 发送请求并查看响应

单击 **{{apiClient.send}}** 或按 **Ctrl+Enter**。请求运行期间，按 **Esc** 可取消。旁边的箭头按钮提供 **{{apiClient.sendDownload}}**，它会将正文直接写入文件（适用于大型或二进制响应）。

响应会显示状态、耗时和大小，并带有 **{{apiClient.response.tab.body}}**、**{{apiClient.response.tab.headers}}**、**{{apiClient.response.tab.cookies}}**、**{{apiClient.response.tab.tests}}** 和 **{{apiClient.response.tab.timings}}** 选项卡。正文可显示为 **{{apiClient.response.view.tree}}**（用于展开和折叠 JSON 的各部分）、**{{apiClient.response.view.pretty}}** 或 **{{apiClient.response.view.raw}}**。使用 **{{apiClient.response.saveResponse}}** 可将响应保存为 .apiresp 文件，使用 **{{apiClient.response.openBody}}** 可将其作为普通文档编辑。

### 授权

在 **{{apiClient.tab.auth}}** 选项卡中，选择**{{apiClient.auth.type}}**：API Key、Basic Auth、Bearer Token、OAuth 1.0 或 OAuth 2.0。OAuth 2.0 提供 **{{apiClient.oauth.flow.authorizationCode}}**、**{{apiClient.oauth.flow.clientCredentials}}**、**{{apiClient.oauth.flow.deviceCode}}** 和 **{{apiClient.oauth.flow.password}}** 流程；单击 **{{apiClient.oauth.getToken}}**，必要时系统浏览器会打开，供您授权访问。使用 **{{apiClient.auth.inherit}}** 时，请求会采用集合上设置的授权。

对于密码和令牌，请使用机密变量（见“环境和机密”）：这样该值永远不会写入请求文件。

### 测试和提取

在 **{{apiClient.tab.tests}}** 选项卡中：

- **{{apiClient.tests.assertions}}**：每次发送时检查的规则，例如“状态等于 200”“正文包含某段文本”或“JSONPath 存在”。结果显示在响应的 **{{apiClient.response.tab.tests}}** 选项卡中。
- **{{apiClient.tests.extractions}}**：将响应中的值（例如令牌）存入环境变量，供后续请求使用。

### 环境和机密

![含普通变量和机密变量的 API 环境](img/s24-api-environment.png)

环境用于将变量分组，例如测试服务器和生产服务器的地址。使用 **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiEnvironments}}** 创建环境（一个 **.apienv** 文件），并在 **{{apiClient.env.select}}** 选择器中选取当前使用的环境。

- 对敏感变量勾选 **{{apiClient.env.secret}}**。该值会在这台计算机上加密，**不会写入 .apienv 文件**。
- 对生产环境勾选 **{{apiClient.env.production}}**：发送 POST、PUT、PATCH 和 DELETE 之前，应用会要求确认。
- 收到的 Cookie 按环境分别保存；可在 **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiCookies}}** 中查看或删除。

### 集合和历史记录

集合是一个文件夹，包含各个请求以及 **.apicol** 文件，后者保存共享的授权和变量。在侧边栏中，**{{apiClient.col.section}}** 部分列出您已打开文件夹中的集合；右键单击可创建请求和文件夹，以及使用 **{{apiClient.col.run}}**、**{{apiClient.col.export}}**、**{{apiClient.col.document}}**（生成集合的文档）和 **{{apiClient.col.settings}}**。

**{{apiClient.history.section}}**（也位于 **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiHistory}}** 下）列出您最近发送的请求，您可以随时清空。

### 导入、导出和生成代码

- **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiImport}}** 可从 curl、Postman、OpenAPI/Swagger、Insomnia、HAR 和 .http 文件导入请求。单击 **{{apiClient.import.analyze}}** 查看将要导入的内容，然后选择 **{{apiClient.import.asCollection}}** 或 **{{apiClient.import.openInTabs}}**。将 curl 命令粘贴到 URL 中时，也会提示导入。
- **{{apiClient.col.export}}** 可将集合保存为 Postman、OpenAPI、HAR、.http 或 curl。机密变量的值永远不会被导出。
- **{{apiClient.code}}** 按钮会打开 **{{apiClient.codegen.title}}**，以多种语言显示该请求，可直接复制。

### 运行集合

在 **{{apiClient.col.run}}** 中，选择请求、环境、迭代次数以及它们之间的延迟。数据文件（CSV 或 JSON）会用每一行的值重复运行，**{{apiClient.runner.stopOnFailure}}** 会在第一次失败时停止。单击 **{{apiClient.runner.start}}**：结果会以报告（**.apirun**）的形式打开，包含总计、耗时和每个请求的测试。使用 **{{apiClient.report.export}}**，可将报告保存为 JUnit XML、HTML 或 Markdown。

### GraphQL

在 **{{apiClient.body.type}}** 中选择 GraphQL，即可编写 **{{apiClient.graphql.query}}** 和 **{{apiClient.graphql.variables}}**。使用 **{{apiClient.graphql.loadSchema}}**，应用会读取服务器的架构、显示各类型的文档并提供自动补全。

当所选操作为 **subscription** 时，会出现 **{{apiClient.graphql.subscribe}}** 按钮：应用会向请求地址打开一个 WebSocket（graphql-transport-ws 协议），并在编辑器下方列出收到的事件。单击 **{{apiClient.mock.stop}}** 可结束。

### SOAP 和 WSDL

在 **{{apiClient.body.type}}** 中选择 SOAP、**{{apiClient.soap.version}}**（1.1 或 1.2）和 SOAPAction；**{{apiClient.soap.template}}** 会填入一个空信封。若要根据某个服务创建请求，请使用 **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiImport}}** 并选择 WSDL 文件：每个操作都会成为一个带有示例信封的请求。在测试和提取中，XPath 目标可读取 XML 响应（例如 <code>//*[local-name()='Result']</code>）。

### WebSocket

使用 **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiWebSocket}}** 创建连接（一个 **.apiws** 文件）。输入 **{{apiClient.ws.url}}**（ws:// 或 wss://）、请求头和子协议，然后单击 **{{apiClient.ws.connect}}**。编写消息（文本、JSON 或 base64 二进制），并用 **Ctrl+Enter** 发送。**{{apiClient.ws.log}}** 会显示已发送和已接收的消息及其时间和大小；您可以筛选、暂停和清空。使用 **{{apiClient.ws.saveMessage}}** 可保存您经常发送的消息。

### 模拟服务器

模拟服务器会用您已知的响应代替真实 API 作答。在已保存请求的响应中，单击 **{{apiClient.response.saveExample}}**：应用会将该示例存放在请求旁边。然后右键单击集合并选择 **{{apiClient.col.mock}}**（或 **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiMock}}**）。路由来自已保存的示例或 OpenAPI 文件；调整每个路由的状态和延迟，然后单击 **{{apiClient.mock.start}}**。除非勾选 **{{apiClient.mock.lan}}**，否则该服务器只在这台计算机上响应；连续 8 小时没有调用时，它会自动停止。

### gRPC

使用 **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiGrpc}}** 创建调用（一个 **.apigrpc** 文件）。输入 **{{apiClient.grpc.address}}**，如果服务器需要，请勾选 **{{apiClient.grpc.tls}}**，并选择 **{{apiClient.grpc.source}}**：**{{apiClient.grpc.source.reflection}}** 或 **{{apiClient.grpc.source.proto}}**。单击 **{{apiClient.grpc.load}}**，选择服务和方法，并使用 **{{apiClient.grpc.useTemplate}}** 生成 JSON 消息的初始内容。一元调用和服务器流式调用使用 **{{apiClient.grpc.invoke}}**；客户端流式或双向流式调用则使用 **{{apiClient.grpc.start}}**、**{{apiClient.grpc.send}}** 和 **{{apiClient.grpc.end}}**。消息、元数据和状态会显示在事件列表中。

### 监视器

监视器每隔几分钟重复运行一次集合，并在出现失败时（以及恢复通过时再次）发送系统通知。右键单击集合并选择 **{{apiClient.col.monitor}}**（或 **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiMonitor}}**），设置间隔、环境和请求，然后保存。图表显示每次运行的耗时，失败以红色标出；**{{apiClient.monitor.runNow}}** 会立即运行。监视器仅在应用打开时运行，再次打开应用时会自动恢复。

### 脚本

在 **{{apiClient.tab.tests}}** 选项卡中，断言下方有两个可选的 JavaScript 脚本：**{{apiClient.scripts.pre}}**（可更改 URL、请求头和正文）和 **{{apiClient.scripts.post}}**（可用 <code>test</code> 和 <code>expect</code> 检查响应，并用 <code>env.set</code> 保存值）。别名 <code>pm</code> 支持 Postman 脚本的基本功能。脚本在隔离环境中运行，无法访问网络、文件或计算机，并有时间和内存限制；它们用 <code>console.log</code> 写出的内容会显示在响应的 **{{apiClient.scripts.console}}** 块中。

非您本人编写的脚本（导入的或从他人处收到的）不会自动运行：请求会显示带有 **{{apiClient.scripts.trustCollection}}** 的提示。信任仅适用于这台计算机，并且在脚本更改后会被撤销。

### API 客户端中的 AI

在响应面板中，**{{ai.api.explain}}** 会请助手解释响应，**{{ai.api.suggestTests}}** 会为 **{{apiClient.tab.tests}}** 选项卡推荐断言。右键单击集合并选择 **{{ai.api.document}}** 可编写其文档。身份验证请求头和机密值不会发送给模型。

在脚本中，<code>pm.sendRequest</code> 会发出辅助请求（例如获取令牌），遵循与普通请求相同的机密规则，每个脚本最多 10 个。

### 安全

- 每个请求都通过应用从您自己的计算机发出；不会经过我们的服务器。
- 密码、令牌和机密值保存在操作系统的保管库中（已加密）。如果系统没有保管库，它们只保留在内存中，关闭应用后即丢失。
- 这些值**绝不会**写入文件（.apireq、.apienv、.apicol）、导出内容、生成的代码、日志或云端。历史记录和 Cookie 也只保留在这台计算机上。
- 只有集合中已保存的响应和报告可以同步到云端，并且仅在您开启 **{{apiClient.col.syncResponses}}** 时才会同步。

## 9. 在文件中搜索

![按文件分组显示结果的搜索面板](img/s06-search.png)

打开一个文件夹，然后选择 **{{menu.search}} → {{menu.search.findInFiles}}**（**Ctrl+Shift+F**）。底部面板会打开。

1. 输入文本，然后单击 **{{search.run}}**（或按 Enter）。
2. 使用旁边的三个按钮微调搜索：**{{search.caseSensitive}}**、**{{search.wholeWord}}** 和 **{{search.regex}}**。
3. 若要限制文件范围，请编写筛选条件，例如 `*.md, docs/**`。
4. 结果按文件分组显示，并带有行号和列号。单击某个结果即可打开文件并选中匹配项。

若要替换文本，请在替换字段中输入新文本，然后单击 **{{search.replaceAll}}**。取消勾选不应更改的文件。应用会要求确认，因为**替换会直接写入文件，且无法从编辑器中撤销**。含有未保存更改的已打开文件会被跳过，因此不会丢失您的工作。

搜索不会进入 `node_modules` 和 `.git` 等文件夹，也不会处理二进制文件或大于 5 MB 的文件。每次最多显示 5,000 个匹配项。

### 多重替换、转到和符号

- **{{menu.search.multiReplace}}**（**Ctrl+Shift+H**）会按顺序将一系列规则应用于文档（或仅应用于所选内容），每条规则可使用纯文本或正则表达式、区分大小写和全字匹配。在使用 **{{multiReplace.replaceAll}}** 之前，**{{multiReplace.count}}** 会显示每条规则将进行多少次替换，按一次 Ctrl+Z 即可撤销全部。
- **{{menu.search.findNext}}**（**F3**）和 **{{menu.search.findPrevious}}**（**Shift+F3**）会重复上一次搜索。
- **{{menu.search.goTo}}**（**Ctrl+Alt+G**）可跳转到某一行和列（`120:5`）或某个字符位置。
- 在 **{{menu.search.symbols}}** 中，**{{menu.symbols.find}}**（**Ctrl+T**）列出函数、类和标题；**{{menu.symbols.definition}}**（**F12**）和 **{{menu.symbols.references}}**（**Shift+F12**）对 TypeScript 和 JavaScript 使用编辑器自身的功能，对其他语言则使用已打开的文档以及由 **{{menu.symbols.index}}** 建立的索引。

### 代码分析和“问题”面板

![显示分析 CSV 所得警告的“问题”面板](img/s38-problems.png)

**{{menu.tools}} → {{menu.tools.codeAnalysis}} → {{menu.lint.document}}**（**Ctrl+Alt+L**）会检查 JSON、XML 和 CSV 语法、编辑器的诊断信息（TypeScript、JavaScript、CSS 和 HTML）、行尾空格、混合缩进和 TODO 注释。**{{menu.lint.project}}** 会分析已打开文件夹中的每个文件。结果会显示在搜索旁边的 **{{bottom.problems}}** 面板中，可按严重程度和文本筛选；单击某一项即可跳转到相应位置，也可使用 **Alt+F8** 和 **Alt+Shift+F8**。**{{menu.lint.config}}** 可开启或关闭每条规则。
## 10. 语言、编码和行尾

![编码菜单](img/s09-menu-encoding.png)

- **{{menu.language}}**：应用会根据文件扩展名选择语言，并使用颜色使阅读更轻松。若要更改文档的语言，请打开该菜单并选择另一种语言。

![语言菜单](img/s10-menu-language.png)

- **{{menu.encoding}}**：前五个选项（**UTF-8**、**{{menu.encoding.utf8bom}}**、**ANSI**、**{{menu.encoding.ucs2be}}** 和 **{{menu.encoding.ucs2le}}**）会以该编码重新读取文件，用于修复以错误编码打开的文件中的重音字符和乱码；带勾选的是当前编码。没有 BOM 且不是有效 UTF-8 的文件会以 **ANSI**（Windows-1252）打开。**转换为**选项会保留文本，并更改下次保存时使用的编码；ANSI 中不存在的字符会变成“?”（应用会先发出警告）。您还可以选择 **Windows (CRLF)**、**Unix (LF)** 或 **Mac (CR)** 行尾。转换会将文档标记为已更改；保存后才会生效。
  - **{{menu.encoding.autoFormat}}**（Alt+Shift+F）会删除文档中的连续空格（保留行缩进），并按该语言的标准样式进行格式化：Python 使用 Python 风格（PEP 8），C 和 C++ 使用 LLVM 风格，Java 使用 Google 风格，C# 使用 Microsoft 风格，Go 使用 gofmt，JavaScript、TypeScript、JSON、CSS、HTML、Markdown、YAML、PHP 和 XML 使用 Prettier；Lua、Shell 和 SQL 也支持。它可离线工作。对于没有格式化程序的语言（Rust、PowerShell、Batch、LaTeX、INI、TOML 和文本），只会删除连续空格，状态栏会予以说明。如果代码有语法错误，会有一个窗口显示出错的行。
  - 在 Python 中，如果缺少缩进，会自动推测：以 `:` 结尾的行之后，代码块向内缩进一级；`if`、`for`、`while`、`try` 和 `with` 块会包含下一行；`def` 的函数体持续到空行或 `return` 为止。请检查结果，因为在 Python 中缩进会改变程序的行为。引号保持您书写的样子。注意：引号字符串内的连续空格也会被删除。Ctrl+Z 可一次撤销全部。
  - **{{menu.encoding.url}}**（Alt+Shift+E）会将所选文本编码为网址（URL）格式（`my page` 变为 `my%20page`）；如果文本已经编码，则会解码。在完整地址（`https://…`）中，`: / ? & = #` 这些分隔符会被保留。

当前的编码和行尾显示在状态栏中。

## 11. 代码片段和宏

![代码片段窗口](img/s12-snippets.png)

**代码片段**是现成的文本片段。打开 **{{menu.tools}} → {{menu.tools.snippets}}**。应用已内置一些：`data`、`hora`、`codigo`、`tarefa`、`tabela`、`link` 和 `cabecalho`。若要使用，请在编辑器中输入其快捷词并选择建议项（或按 Ctrl+Space），或在窗口中单击 **{{snippets.insert}}**。若要创建您自己的片段，请单击 **{{snippets.new}}**，并为其指定名称、快捷词和文本。在文本中，`$1` 和 `${2:default}` 标记光标停留的位置，`$0` 是最终位置。应用自带的代码片段无法编辑，但您可以复制它们。

![宏窗口](img/s13-macros.png)

**宏**用于重复您执行过的一系列操作。按 **Ctrl+Shift+R** 开始录制，输入或编辑任意内容，再按一次 **Ctrl+Shift+R** 停止。之后，**Ctrl+Shift+M** 会运行最近一次录制。在 **{{menu.tools}} → {{menu.tools.macroSubmenu}} → {{menu.tools.macros}}** 中，您可以选择重复的次数，并可为宏命名后保存。录制的内容包括：输入的文本、粘贴的文本、方向键、Home、End、Backspace、Delete、Tab、Enter 和菜单命令。鼠标单击和 Ctrl+Z 不会被录制。

## 12. 源代码管理（Git、GitHub 和 GitLab）

![含已更改文件和提交消息的源代码管理区域](img/s28-git-panel.png)

应用使用您计算机上已安装的 Git。打开项目文件夹（**{{menu.file}} → {{menu.file.openFolder}}**）：如果它是 Git 仓库，侧边栏的 **{{sidebar.git}}** 区域会显示当前分支、已更改的文件和提交消息字段，页脚会显示分支和更改数量（单击它可显示该区域）。所有本地操作都无需联网，且应用不会持续轮询仓库：该区域会在每次操作后、在您保存仓库中的文件时，或通过 **{{sidebar.refresh}}** 按钮刷新。

![工具 → 使用 Git 子菜单](img/s29-git-menu.png)

### Git

命令位于 **{{menu.tools}} → {{menu.tools.git}}** 下：

- **{{menu.git.init}}**、**{{menu.git.clone}}** 和 **{{menu.git.open}}** 用于开始使用仓库：在已打开的文件夹（或您选择的文件夹）中、从 HTTPS 或 SSH 地址，或在已经是仓库的文件夹中。
- 在 **{{sidebar.git}}** 区域，文件显示在 **{{git.group.staged}}**、**{{git.group.changes}}** 和 **{{git.group.untracked}}** 下。每行上的按钮可暂存（+）、取消暂存（−）或放弃更改；单击名称可查看差异。放弃更改时始终会要求确认，因为这无法撤销。
- 编写消息并单击 **{{git.action.commit}}**（或在该字段中按 **Ctrl+Enter**）。**{{git.amend}}** 会替换上一次提交。
- **{{menu.git.branches}}** 用于创建、切换和删除分支；**{{menu.git.history}}** 显示提交以及每次提交的差异；**{{menu.git.compare}}** 比较两个提交、分支或标签。
- **{{menu.git.fetch}}**、**{{menu.git.pull}}** 和 **{{menu.git.push}}** 与远程同步（也可通过区域标题中的按钮）。耗时较长的操作可以取消。
- **{{menu.git.stash}}** 会将更改暂时搁置以便稍后处理，**{{menu.git.tags}}** 用于创建标签（可选择推送到远程）。
- 出现合并冲突时，该区域会列出相关文件：打开它们并解决标记的部分，或保留 **{{git.conflicts.ours}}** 或 **{{git.conflicts.theirs}}**，标记为已解决并提交；**{{git.conflicts.abort}}** 会撤销合并。
- **{{menu.git.settings}}** 可为仓库或全局设置名称、电子邮件和其他选项（全局配置会要求确认），并允许您选择另一个 Git 可执行文件。

如果未安装 Git，该区域会显示 **{{git.install.title}}**：在 Windows 上，winget 命令会被输入到应用的终端中（或打开官方下载页面）；在 Linux 上，则是该发行版包管理器（apt、dnf、pacman 或 zypper）的命令。该命令不会自动运行：请检查它，按 Enter，然后单击 **{{git.install.recheck}}**。

### GitHub

在 **{{menu.tools}} → {{menu.tools.github}}** 下，**{{menu.github.connect}}** 会通过 GitHub App 将应用与您的账户关联：应用会显示一个代码，您打开 github.com/login/device，登录并输入该代码。您的密码绝不会经过应用，访问凭据保存在系统的密码保管库中（没有保管库时，仅保留到您关闭应用为止）。**{{menu.github.disconnect}}** 会结束连接。GitHub App 的 Client ID 位于 **{{menu.github.settings}}** 下。

连接后，同一菜单提供：

- **{{menu.github.repositories}}**：您的仓库，可克隆或在浏览器中打开。**{{menu.github.createRepository}}** 会创建仓库，并且如果已打开的文件夹是尚无远程的仓库，还会将当前分支发布到该远程。
- 已打开仓库的 **{{menu.github.pullRequests}}** 和 **{{menu.github.issues}}**：列出、创建、评论、关闭和重新打开。
- **{{menu.github.releases}}**：各个发布版本及其文件。创建和删除发布版本需要对该仓库的写入权限。
- **{{menu.github.actions}}**：工作流及其运行记录；可以运行手动工作流（需确认）。

仓库维护者和管理员还可以在发布版本中使用 **{{github.installers.title}}**：应用会为所选标签触发 Windows 和 Linux 安装程序工作流、跟踪运行并检查校验和文件。只有在一切成功时才会替换发布版本的文件；失败时，现有文件保持原样。

### GitLab

![显示项目流水线、其作业和某个作业日志的 GitLab 窗口](img/s46-gitlab.png)

在 **{{menu.tools}} → {{menu.tools.gitlab}}** 中，**{{menu.gitlab.connect}}** 会列出各实例：GitLab.com 已预先配置，**{{gitlab.instance.add}}** 用于添加 GitLab Self-Managed 实例（名称、https 地址，以及在该实例上创建的 OAuth 应用的 Application ID）。连接时，如果实例支持，会使用设备代码，否则使用浏览器中的授权页面；令牌保存在系统密码保管库中，并且仅由主进程使用（克隆时，它只出现在 Git 请求头中，绝不会写入 `.git/config`）。仅在测试网络中，且启用 **{{gitlab.instance.allowHttp}}** 时，才接受 http 地址。

连接后，窗口选项卡提供：

- **{{menu.gitlab.projects}}**：搜索您可以访问的项目，以克隆它们，或为其他选项卡选择项目（如果已打开的文件夹的远程位于 GitLab，则会自动选中）。
- **{{menu.gitlab.mergeRequests}}** 和 **{{menu.gitlab.issues}}**：列出、创建、评论、批准、合并（需确认）、关闭和重新打开。
- **{{menu.gitlab.releases}}**：项目的发布版本；创建和删除（需确认）需要开发者权限。
- **{{menu.gitlab.pipelines}}**：流水线、其作业以及某个作业的日志；重试、取消或启动手动作业，以及运行流水线（需确认）。

## 13. 文件传输（FTP、FTPS 和 SFTP）

![已连接到 SFTP 服务器并打开远程文件进行编辑的“文件传输”区域](img/s33-transfer-panel.png)

应用可通过 **SFTP**（SSH）、**FTPS**（基于 TLS 的 FTP，显式或隐式）和 **FTP** 服务器上传和下载文件。命令位于 **{{menu.tools}} → {{menu.tools.transfer}}** 中；首次使用时，**{{sidebar.transfer}}** 区域会出现在侧边栏顶部的列表中（用 X 移除该部分，并可从 **{{menu.view}} → {{menu.view.sidebarAreas}}** 重新显示）。应用仅在您要求时才连接，且从不轮询服务器。

### 连接

**{{menu.transfer.connections}}** 列出已保存的连接；**{{transfer.connections.new}}** 会打开表单：名称、协议、主机、端口、用户名、身份验证（密码，或对于 SFTP 使用带可选密码短语的私钥）、初始远程文件夹、默认本地文件夹、超时和同时传输数。**{{transfer.form.test}}** 可在不关闭窗口的情况下检查这些详细信息。

- 密码和私钥保存在系统的密码存储中（使用 **{{transfer.form.remember}}**），或仅保留到应用关闭；它们绝不会写入连接文件、云端或日志。如果没有已存储的密码，应用会在连接时询问。
- **SFTP**：首次连接时，应用会显示服务器密钥指纹，并询问您是否信任。如果密钥之后发生变化，连接会被阻止；如果变化是合法的，请在表单中使用 **{{transfer.form.forgetIdentity}}**。
- **FTPS**：证书会按常规方式验证。如果证书不受信任（例如自签名），应用会显示证书详细信息，您可以接受该特定证书；如果证书发生变化，连接会被阻止。
- **FTP** 没有加密：用户名、密码和文件都以明文传输。表单会对此发出警告，并且在每个会话的首次连接时，应用会要求确认。请优先使用 SFTP 或 FTPS。

**{{menu.transfer.connect}}** 连接到当前连接（或显示列表），**{{menu.transfer.disconnect}}** 结束连接。空闲的连接会在几分钟后自动关闭，并在下一次操作时重新打开。

### 浏览、上传和下载

连接后，侧边栏区域会显示远程文件夹：双击可打开文件夹；右键菜单提供打开以编辑、下载、重命名和删除（删除会要求确认）。标题中的按钮可创建文件夹，并将文件上传到当前显示的文件夹。

![左侧为计算机、右侧为服务器、下方为队列的传输管理器](img/s34-transfer-manager.png)

**{{menu.transfer.manager}}** 并排显示 **{{transfer.manager.local}}** 和 **{{transfer.manager.remote}}**：选择文件或文件夹（Ctrl+单击可多选），然后使用 **{{transfer.manager.send}}** 或 **{{transfer.manager.receive}}**。该菜单还包含 **{{menu.transfer.uploadCurrent}}**、**{{menu.transfer.uploadFiles}}** 和 **{{menu.transfer.downloadFiles}}**，标签页的右键菜单中有 **{{transfer.doc.uploadTo}}** / **{{transfer.doc.uploadToLast}}**。

传输会进入队列，显示进度、速度，每一项都有取消按钮；取消一项不会停止其他传输或浏览。如果目标已存在，应用会在替换前询问。下载会先写入临时文件，完成后才获得最终名称。**{{menu.transfer.settings}}** 用于设置同时进行的传输数、列表中保留的已完成项数，以及空闲连接在多少分钟后关闭。

### 编辑服务器上的文件

**{{transfer.remote.openEdit}}**（或双击文件）会下载一份工作副本并在编辑器中打开；状态栏显示服务器和远程路径。**保存只会写入您的计算机**：在您使用 **{{transfer.doc.publish}}**（位于状态栏、标签页或编辑器的右键菜单中，或 **{{menu.transfer.uploadCurrent}}**）之前，状态栏会一直显示 **{{transfer.remoteEdit.unpublished}}**。发布之前，应用会检查文件自打开以来是否在服务器上发生了更改；如果已更改，您可以在 **{{transfer.conflict.compare}}**、**{{transfer.conflict.download}}** 或 **{{transfer.conflict.overwrite}}** 之间选择。**{{transfer.doc.refresh}}** 和 **{{transfer.doc.compare}}** 也在标签页的右键菜单中。

## 14. 账户和云端文件

![首次访问：服务器地址](img/s16a-account-server.png)

有了账户，您就可以将文件保存在云端，并在其他计算机上打开。打开 **{{menu.preferences}}** 菜单。

1. **服务器地址**：首次使用时，输入贵公司或管理员提供给您的地址。它以 `https://` 开头。
2. **创建账户**：单击 **{{account.link.register}}**。应用会以相同语言打开网站上的云计划页面；选择一个计划（Gratuito 或付费），并输入您的电子邮件、姓名和至少 10 个字符的密码。账户不会在应用内创建。

![登录界面](img/s16-account-login.png)

3. **登录**：使用您的电子邮件和密码。如果忘记密码，请单击 **{{account.link.forgot}}**：您会通过电子邮件收到一个验证码，并可设置新密码。

![用户资料](img/s18-account-profile.png)

4. **资料**：在 **{{menu.preferences}}** 中，打开您的资料以更改姓名、更改密码或退出登录。更改密码后，您的其他计算机需要重新登录。

![云端文件列表](img/s17-cloud-open.png)

5. **保存到云端**：**{{menu.file}} → {{menu.file.saveCloud}}**。选择路径，例如 `work/minutes.md`。
6. **从云端打开：****{{menu.file}} → {{menu.file.openCloud}}**（Ctrl+Shift+O）。顶部会显示您存储的文件数量、总大小以及您计划的限额。文件按文件夹组织，与侧边栏中一样，版本、大小和最后修改日期以灰色显示。双击文件即可打开；将文件和文件夹拖到另一个文件夹（或 **{{cloud.root}}**），与在侧边栏中一样，并可右键单击进行 **{{sidebar.rename}}**、**{{sidebar.folderColor}}** 或 **{{common.delete}}**。在从云端打开的文档中，**Ctrl+S** 会保存回云端。

如果自您上次同步以来文件在云端发生了更改，应用会发出警告并询问是否覆盖。每个文件最大为 10 MB。如果您的系统没有凭据保管库，应用会提醒您每次打开时都需要登录。

登录期间，状态栏会在云图标左侧显示您存储的文件数量和使用的云空间，以 MB 为单位并保留两位小数（例如 `Files: 3   Storage: 1.25 MB`）。每个值在达到您计划限额的 90% 时变为橙色，达到 100% 时变为红色。达到文件数量限制时，云端不再接受新文件；达到存储空间限制时，云端不再接受新文件，也不接受会增加所用空间的更改。在这些情况下会出现 **{{cloud.limit.title}}** 消息，并且不会保存任何内容；更新文件而不使其变大仍然允许，删除文件则可释放计划空间。它会统计您在云端的所有文件，以及尚未保存的文档的文本（保留这些文本是为了让您能在另一台计算机上继续）。该值会随每次保存或删除而变化。没有更改而打开的云端文件不占用额外空间；只有未保存的文本才会被保留。

如果同一文档在两台计算机上都被更改，且在同步之前，每台计算机会保留自己的文本，另一个版本会在新标签页中打开，名称中带有“(conflict – other computer)”，因此不会丢失任何内容。

## 15. 语言

![首选项 → Meu Editor de Arquivos 语言子菜单](img/s08-language-menu.png)

应用提供**德语、西班牙语、法语、英语、葡萄牙语（巴西）和葡萄牙语（葡萄牙）**版本。它会以您系统的语言打开；如果没有对应翻译，则以英语打开。若要切换，请使用 **{{menu.preferences}} → {{menu.prefs.language}}**：语言按字母顺序列出，当前语言带有勾选。更改立即生效，并会为下次记住。本手册会以当前使用的语言打开。

### 安装新语言

![语言窗口](img/s70-languages.png)

其他语言可以从应用的网站下载。在 **{{menu.preferences}} → {{menu.prefs.language}} → {{menu.prefs.installLanguage}}** 中，**{{languages.title}}** 窗口会列出已安装的语言和网站上可用的语言。**{{languages.install}}** 会下载语言包、检查其完整性并将界面切换为新语言；当网站上有更新版本时，会出现 **{{languages.update}}**。每个语言包都包含界面文本和已翻译的手册。**{{languages.uninstall}}** 会移除语言包；如果它正在使用，应用会恢复为系统语言，若系统语言没有翻译，则恢复为英语。语言包中缺少的文本会以其基础语言（通常是英语）显示。

## 16. 首选项

![首选项菜单](img/s28-menu-preferences.png)

**{{menu.preferences}}** 菜单汇集了应用设置和云账户。每项更改都会立即生效，并会为下次保留。

### 首选项

![首选项窗口](img/s29-preferences.png)

在 **{{menu.preferences}} → {{menu.prefs.preferences}}** 中：

- **{{prefs.language}}**：应用语言（与 **{{menu.preferences}} → {{menu.prefs.language}}** 相同）。
- **{{prefs.statusBar}}**：勾选 **{{prefs.statusBar.hide}}** 可隐藏状态栏（与 **{{menu.view}} → {{menu.view.statusBar}}** 相同）。
- **{{prefs.iconColor}}**：工具栏图标的颜色。
- **{{prefs.dir}}**：“打开”和“保存”窗口起始的文件夹。**{{prefs.dir.document}}** 使用当前文档所在的文件夹；**{{prefs.dir.remember}}** 返回上次使用的文件夹；**{{prefs.dir.custom}}** 始终使用通过 **{{prefs.dir.choose}}** 选择的文件夹。
- **{{prefs.recent}}**：“最近的文件”中显示的文件数量（0 至 20）。
- **{{prefs.autocomplete}}**：取消勾选后，代码编辑器将不再建议单词，也不会补全您输入的内容。

### 样式设置

![样式设置窗口](img/s30-styles.png)

在 **{{menu.preferences}} → {{menu.prefs.styles}}** 中，您可以选择编辑器的字体颜色和背景颜色（48 种颜色，或选择 **{{styles.default}}** 以跟随浅色或深色主题）、字体（计算机上已安装的字体）、字号（8 至 28）以及标签页颜色：未选中和选中状态。示例框会显示效果。**{{styles.reset}}** 会恢复全部设置。

### 键盘快捷键映射器

![键盘快捷键映射器窗口](img/s31-keymap.png)

**{{menu.preferences}} → {{menu.prefs.keymap}}** 列出所有可以设置快捷键的命令，包括尚未设置快捷键的命令。

1. 在搜索框中按名称或快捷键查找命令。
2. 单击快捷键（或 **{{keymap.none}}**）并按下新的按键。**Esc** 取消。
3. 如果这些按键已属于另一个命令，应用会发出警告：**{{keymap.replace}}** 会将该快捷键移到此命令。

**×** 会移除快捷键，圆形箭头会恢复默认快捷键。**{{keymap.resetAll}}** 会撤销所有更改。菜单、工具栏提示和快捷键窗口始终显示正在使用的快捷键。

## 17. 键盘快捷键

![键盘快捷键窗口](img/s14-shortcuts.png)

若要在应用内查看列表，请打开 **{{menu.help}} → {{menu.help.shortcuts}}**；若要更改快捷键，请使用 **{{menu.preferences}} → {{menu.prefs.keymap}}**。默认快捷键如下：

{{shortcuts}}

## 18. 常见问题

**我没有保存就关闭了应用。我的文本丢失了吗？**
没有。未保存的文本会被自动保留，并在您再次打开应用时恢复。

**为什么 Markdown 以格式化方式打开，而我无法输入？**
那是阅读模式。单击 **{{toolbar.editText}}**（或 Ctrl+Shift+E）即可编辑。

**我的 JSON 显示错误，但在另一个程序中可以打开。**
查看器遵循严格的 JSON 标准：不接受尾随逗号、注释或单引号。使用错误按钮可直接跳转到问题所在。

**文件很大，无法打开。**
每个文件的上限为 50 MB。

**我无法登录或保存到云端。**
请检查服务器地址和您的网络连接。如果消息提示会话已过期，请重新登录。

**如何查看应用版本？**
在 **{{menu.help}} → {{menu.help.about}}** 中。

## 19. 关于和支持

![“关于”窗口](img/s15-about.png)

![帮助菜单](img/s19-menu-help.png)

**Meu Editor de Arquivos** 由 Diego Mendes Rodrigues 开发。帮助菜单中的 **{{menu.help.support}}** 项在此版本中尚不可用。
