# Meu Editor de Arquivos — ユーザーマニュアル

バージョン {{version}}

## 1. ようこそ

**Meu Editor de Arquivos** は、テキスト、メモ、スクリプト、設定ファイル、ログ、コードを扱うすべての方のための軽量エディターです。Windows 11、Debian 12 および 13、Ubuntu 22.04 以降で動作し、編集に**インターネット接続は必要ありません**。

主な機能は次のとおりです。

- 複数のファイルを同時に開けるタブと、入力内容の自動復元
- **書式付き**で開く Markdown と、テキストを編集するためのボタン
- ファイルの一部を開閉できる **JSON ビューアー**
- 1 つのファイルまたはフォルダー全体での検索と置換
- 数十種類の言語に対応した構文の色分け、スニペット、マクロ
- ファイルをクラウドに保存し、他のコンピューターで開くためのユーザーアカウント
- 6 つの言語に対応したインターフェイス

## 2. 画面の見方

![フォルダーを開いた状態のメイン画面と Markdown ドキュメント](img/s01-main.png)

1. **メニューバー**(上部): {{menu.file}}、{{menu.edit}}、{{menu.search}}、{{menu.view}}、{{menu.encoding}}、{{menu.language}}、{{menu.tools}}、{{menu.preferences}}、{{menu.help}}。
2. **トップバー**: メニューのすぐ下にあり、アプリのコマンドが並びます。既定では、タブ付きの **{{menu.view.topBarRibbon}}** です。もう 1 つは **{{menu.view.topBarSimple}}** バーで、開いているドキュメントの種類に合ったアイコンが表示されます(次の節を参照)。バーは **{{menu.view}} → {{menu.view.toolbar}}** で非表示にできます。右側には、表示と編集を切り替えるボタンがあります。
3. **サイドバー**(左側): 上部のリストで表示するアプリの領域を選びます。**{{sidebar.area.files}}**(開いているドキュメント、開いているフォルダーのエクスプローラー、アカウントがある場合はクラウド)、**{{sidebar.area.api}}**、**{{sidebar.area.git}}**、**{{sidebar.area.transfer}}** があり、その横の矢印でサイドバーを非表示にします。非表示のときは、左端の矢印で再表示できます。**Ctrl+Shift+B** でも同じ操作ができます。
4. **タブ**: ドキュメントごとに専用のタブがあります。名前の横のドット(●)は、ファイルにまだ書き込まれていない変更があることを示します。**Ctrl+Tab** で次のタブへ、**Ctrl+Shift+Tab** で前のタブへ移動します。
5. **編集領域**: 読み書きを行う場所です。
6. **下部パネル**: ファイル内検索の結果を表示します。検索を使うと自動的に開きます。
7. **ステータスバー**(下部): カーソルの行と列、ファイルサイズ、エンコード、改行コードの種類、ドキュメントの言語。

### トップバー: リボンまたはシンプルバー

![Markdown ドキュメントの書式グループがある {{ribbon.tab.home}} タブのリボン](img/s39-ribbon.png)

**{{menu.view.topBarRibbon}}** には、アプリのほぼすべての機能がタブにまとめられています。**{{ribbon.tab.home}}**、**{{ribbon.tab.insert}}**、**{{ribbon.tab.edit}}**、**{{ribbon.tab.search}}**、**{{ribbon.tab.view}}**、**{{ribbon.tab.data}}**、**{{ribbon.tab.code}}**、**{{ribbon.tab.integrations}}** です。各タブにはグループがあり、下にグループ名が表示されます。大きなボタンはよく使うもので、矢印付きのボタンはリストを開きます。ボタンにポインターを合わせると、正式名称とショートカットが表示されます。

一部のタブは、アクティブなドキュメントに該当する場合にのみ表示され、青色で強調されます。**{{ribbon.tab.markdown}}**、**{{ribbon.tab.json}}**、**{{ribbon.tab.csv}}**、**{{ribbon.tab.api}}**、**{{ribbon.tab.hex}}**、**{{ribbon.tab.html}}**、**{{ribbon.tab.remote}}**(転送サーバーから開いたファイル)です。

![リボンの {{ribbon.tab.csv}} コンテキストタブ](img/s40-ribbon-csv.png)

**{{ribbon.tab.api}}** タブでは、**{{apiRun.send}}**、**{{apiRun.cancel}}**、**{{apiRun.code}}** が、開いているリクエスト、WebSocket 接続、gRPC 呼び出しに対して動作します。これは画面上の Ctrl+Enter や Esc と同じです(WebSocket では、{{apiRun.send}} は接続し、接続後はメッセージを送信します。{{apiRun.cancel}} は切断します)。メニューもバーと同じルールに従い、一方で使えないものはもう一方でも使えません。

一部の領域は、ドキュメントに該当する場合にのみ利用できます。**{{ribbon.group.html}}**({{ribbon.tab.insert}} 内)は HTML のみ、**{{ribbon.group.align}}** はテキスト、コード、設定、SQL、CSV、LaTeX、Markdown、**{{ribbon.group.bookmarks}}** はブックマークができるまでは **{{menu.bookmarks.toggle}}** のみ、**{{ribbon.group.symbols}}** はシンボル(関数、クラスなど)のある言語のみ、**{{ribbon.group.json}}** と **{{ribbon.group.xml}}**({{ribbon.tab.data}} 内)は JSON と XML のドキュメント、または内容が JSON や XML に見えるテキスト({ や [、または < で始まる .txt)でのみ利用できます。

ウィンドウの幅が狭いと、リボンは段階的に縮小されます。まず小さなボタンの文字が消え、次に大きなボタンが小さくなり、最後に右側のグループがコマンド一覧のボタンにまとめられます。スペースを節約するには、タブをダブルクリックするか、**Ctrl+F1** を押すか、右端の矢印を使います。リボンはタブだけに折りたたまれ、タブをクリックするとエディターの上にパネルが開きます。この設定は保存されます。

**{{menu.view}} → {{menu.view.topBar}}**(または **{{menu.preferences}} → {{prefs.title}}**)で、**{{menu.view.topBarSimple}}** バーに切り替えられます。アイコンのみで 1 行に表示されます。先頭には常に、新規作成、開く、保存、すべて保存、元に戻す、やり直し、検索、置換が並び、その後に開いているドキュメントの種類に応じたアイコン(Markdown の書式、JSON ツール、CSV ツール、コードツール、XML、HTML など)が続きます。ウィンドウに収まらないものは **⋯** ボタン({{bar.more}})にまとめられます。

![Markdown ドキュメント用のアイコンが並ぶシンプルバー](img/s41-simple-bar.png)

**{{menu.view}} → {{menu.view.topBar}} → {{menu.view.customizeBar}}** では、ドキュメントの種類ごとにアイコンを選べます。種類を選び、矢印でアイコンを追加または削除し、順序を変更し、区切りを追加します。**{{customizeBar.restore}}** で、その種類の元の一覧に戻ります。

![{{customizeBar.title}} ウィンドウ](img/s42-customize-bar.png)

## 3. ファイルの作成と、開く操作

![ドキュメントの種類を一覧表示する矢印付きの「新規作成」ボタン](img/s02-new-menu.png)

- **新規ドキュメント:** **{{toolbar.new}}** をクリックするか、**Ctrl+N** を押します。新規ドキュメントは Markdown(.md)です。別の種類を作成するには、**ボタンの横の矢印**をクリックします。よく使う種類はメニューに直接表示され、その他は {{newGroup.code}}、{{newGroup.scripts}}、{{newGroup.web}}、{{newGroup.data}} の各セクションにあります。**{{menu.file}}** メニューにも同じ項目があります。**{{menu.file.newMd}}**、**{{menu.file.newTxt}}**、そして **新規 - {{newGroup.code}}**、**新規 - {{newGroup.scripts}}**、**新規 - {{newGroup.web}}**、**新規 - {{newGroup.data}}**、**新規 - {{newGroup.api}}** のサブメニューです。
- **ファイルを開く:** **{{menu.file}} → {{menu.file.open}}** または **Ctrl+O**。複数のファイルを一度に選択できます。上限は 1 ファイルあたり 50 MB です。
- **フォルダーを開く:** **{{menu.file}} → {{menu.file.openFolder}}** または **Ctrl+Shift+K**。フォルダーはサイドバーのエクスプローラーに表示され、ファイルをクリックすると開きます。閉じるには **{{menu.file.closeFolder}}** を使います。
- **最近使ったファイル:** **{{menu.file}} → {{menu.file.recent}}** は **{{menu.file.open}}** のすぐ下にあり、最後に使ったファイルを一覧表示します(件数は **{{menu.preferences}} → {{menu.prefs.preferences}}** で設定します)。クリックすると再び開きます。**{{sidebar.clearList}}** で一覧を空にします。

![ファイル → 最近使ったファイル サブメニュー](img/s36-menu-recent.png)

開いているファイルを他のプログラムが変更すると、アプリは自動的にファイルを再読み込みします。そのドキュメントにまだ保存していない自分の変更がある場合は、先に確認します。ファイルが削除または移動されると、タブ名が赤色になり、取り消し線が付きます。

![ファイルメニュー](img/s07-menu-file.png)

### サイドバーでの整理

サイドバーで、コンピューター上またはクラウド上のフォルダーやファイルを右クリックします。

- **{{sidebar.rename}}**(フォルダーとファイル): 現在の名前が入力された **{{rename.folderTitle}}** または **{{rename.fileTitle}}** ウィンドウが開きます。新しい名前を入力して **{{rename.submit}}** をクリックします。名前を空にしたり、`\ / : * ? " < > |` を含めたりすることはできません。そのファイル、またはフォルダー内のファイルの開いているタブは、新しい名前に切り替わります。
- **{{sidebar.folderColor}}**(フォルダー): 現在の色が選択された 12 色の **{{folderColor.title}}** ウィンドウが開きます。別の色を選んで **{{folderColor.submit}}** をクリックします。色はこのコンピューターに保存されます。
- **{{common.delete}}**(フォルダー): フォルダーが空の場合にのみ使えます。

エクスプローラーで開いているフォルダーは、ここから名前の変更や削除はできません。

各ファイルには種類を表すアイコンが付きます。ドキュメント(.md、.txt、.tex)、ログ、プログラミング、スクリプト、Web、データ、設定(**+** ボタンと同じセクション)、およびそれ以外用の汎用アイコンです。

サイドバーには一度に 1 つのアプリ領域が表示されます。上部のリストで選びます(**{{sidebar.area.files}}**、**{{sidebar.area.api}}**、**{{sidebar.area.git}}**、初回使用後は **{{sidebar.area.transfer}}**)。選択内容はこのコンピューターに保存され、**{{menu.tools}}** のコマンド(API クライアント、Git、転送)を使うと領域が自動的に切り替わります。各領域のセクション({{sidebar.openDocs}}、{{sidebar.explorer}}、API クライアントのセクションなど)は、名前の左に三角形があります。これか名前をクリックすると、セクションを展開または折りたたみます。順序を変更するには、セクション名を上下にドラッグします(キーボードでは、名前にフォーカスして Alt+↑ と Alt+↓)。順序と折りたたみの状態はこのコンピューターに保存されます。セクションをサイドバーから取り除くには、名前の右の X をクリックするか、**{{menu.view}} → {{menu.view.sidebarAreas}}** の該当する領域のサブメニューでチェックを外します。もう一度選択すると、元の位置に戻ります。

![表示 → サイドバーの領域 サブメニュー(ファイル領域のセクション)](img/s35-sidebar-areas.png)

## 4. 保存と一時ドキュメント

- **{{menu.file.save}}**(**Ctrl+S**)は、ドキュメントをファイルに書き込みます。新規ドキュメントの場合は、名前と場所を尋ねられます。
- **{{menu.file.saveAs}}**(**Ctrl+Alt+S**)は、別の名前または別の場所にコピーを書き込みます。
- **{{menu.file.saveAll}}**(**Ctrl+Shift+S**)は、変更のあるすべてのドキュメントを書き込みます。
- **{{menu.file.reopenClosed}}**(**Ctrl+Shift+T**)は、Ctrl+W で最後に閉じたファイルを再び開きます。

**入力した内容は失われません。** 変更の数秒後に、アプリは開いているすべてのドキュメント(一度も保存していないものを含む)を自動的に保持します。これは保存の有無に関係なく動作します。

**アプリケーションを閉じる**ときは、何も確認せず、何も破棄しません。次に開いたとき、タブ、フォルダー、未保存のテキストが元のとおりに戻ります。実際のファイルに書き込みたいときは、いつでも保存してください。

変更のある**タブを閉じる**と、保存する、保存しない、キャンセルのいずれかを尋ねられます。2 点ご注意ください。元に戻す履歴(Ctrl+Z)はセッション間で保持されません。また、自動復元が保持できる未保存テキストは最大 100 MB です。

### 印刷

**{{menu.file}} → {{menu.file.print}}**(**Ctrl+P**)でシステムの印刷ダイアログが開き、プリンター(または PDF)、ページ、向き、余白を選べます。書式付き表示の Markdown ドキュメントは、画面と同じ書式付きで印刷されます。それ以外のドキュメントや、テキスト編集モードの Markdown は、構文の色分けと行番号付きで印刷されます。印刷には常にライトテーマが使われ、最初のページの上部にファイル名、フッターにページ番号(例: 2 / 5)が入ります。

### エクスポート

**{{menu.file}} → {{menu.file.export}}** は、ドキュメントを別の形式で保存します。**{{menu.export.html}}**、**{{menu.export.rtf}}**(Word や LibreOffice で開けます)、**{{menu.export.pdf}}**、**{{menu.export.txt}}** です。ウィンドウで、**{{export.syntax}}** と **{{export.lineNumbers}}** を含めるかどうかを選べます。書式付き表示の Markdown は、書式付きでエクスポートされます。**{{menu.export.copyHtml}}** は色付きのテキストをコピーするので、メールやドキュメントに貼り付けられます。エクスポートには常にライトテーマが使われ、インターネットは不要です。

## 5. テキストの編集

![不可視文字: スペース、タブ、行末](img/s11-invisibles.png)

編集コマンドは **{{menu.edit}}** に、表示オプションは **{{menu.view}}** にあります。

- **元に戻す / やり直し:** Ctrl+Z と Ctrl+Y。
- ドキュメント内の**検索と置換:** Ctrl+F と Ctrl+H。行へ移動するには Ctrl+G を使います。
- **複数カーソル:** Ctrl を押しながら、カーソルを追加したい場所をクリックします。
- **{{menu.edit.columnSelection}}:** Shift+Ctrl を押しながらマウスをドラッグすると、同じ列の複数行を編集できます。
- **行:** Ctrl+D で行(または選択範囲)を複製、Ctrl+L で行を削除、Ctrl+Shift+↑ と Ctrl+Shift+↓(または Alt+↑ と Alt+↓)で行を移動、Ctrl+Q(または Ctrl+/)で行またはブロックのコメント化 / コメント解除、Tab と Shift+Tab でインデントと逆インデントを行います。
- **大文字と小文字:** Ctrl+U で選択範囲を小文字に、Ctrl+Shift+U で大文字に変換します。
- **テキストのサイズ:** Ctrl + マウスホイール(または Ctrl++ と Ctrl+-)でテキストを拡大 / 縮小します。
- **{{menu.edit.lines}}:** {{menu.edit.splitLines}}(Ctrl+I、長い行を 80 桁で折り返します。Markdown では Ctrl+I は引き続き斜体です)、{{menu.edit.joinLines}}(Ctrl+J)、{{menu.edit.moveLineUp}}(Ctrl+Shift+↑)、{{menu.edit.moveLineDown}}(Ctrl+Shift+↓)、{{menu.edit.insertLineAbove}}(Ctrl+Alt+Enter)、{{menu.edit.insertLineBelow}}(Ctrl+Alt+Shift+Enter)、{{menu.edit.sortAsc}}(F9)、{{menu.edit.sortDesc}}(Shift+F9)、{{menu.edit.removeDuplicates}}(Alt+Shift+D)、{{menu.edit.removeEmpty}}(Alt+Shift+L)、{{menu.edit.removeEmptyBlank}}、{{menu.edit.trimWhitespace}}。何も選択していない場合、空行の削除はドキュメント全体に適用されます。
- **{{menu.edit.indentation}}:** {{menu.edit.indentSpaces}} とタブのサイズ(2、4、8 桁)。
- **{{menu.view.invisibles}}(Alt+Shift+V):** スペース(·)、タブ(→)、各行の末尾(¶)を表示します。余分なスペースを見つけるのに最適です。
- **{{menu.view.wordWrap}}**(Alt+Z)と **{{menu.view.foldAll}} / {{menu.view.unfoldAll}}** は、長いファイルを読むのに役立ちます。
- **{{menu.view.toolbar}}**、**{{menu.view.statusBar}}**、**{{menu.view.minimap}}** は、ツールバー、ステータスバー、ミニマップ(エディターの右側にある縮小表示のドキュメント)の表示と非表示を切り替えます。設定は保存されます。
- **フォントサイズ:** Ctrl++ で拡大、Ctrl+- で縮小、Ctrl+0 で既定に戻します。
- **インデント:** **{{menu.edit}}** で、スペースとタブ、およびサイズ(2、4、8 桁)を選べます。
- **{{menu.view.fullScreen}}**(F11、**{{menu.view}}** 内): ドキュメントだけを画面全体に表示します。解除するには、もう一度 F11 を押すか、右上のボタンをクリックします。
- **{{menu.view.toggleTheme}}**(**{{menu.preferences}}** 内、**{{menu.prefs.styles}}** のすぐ下): ライトモードとダークモードを切り替えます。選択するまでは、アプリはオペレーティングシステムのテーマに従います。選択内容は次回のために保存されます。

表示の設定は次回のために保存されます。検索ボックス(Ctrl+F)やコマンドパレット(F1)など、エディター自身のテキストは英語で表示されます。

![ダークモードのアプリ](img/s22-dark-mode.png)

### 大文字小文字、空白、改行コード

![大文字/小文字の変換 サブメニューを開いた編集メニュー](img/s20-menu-edit.png)

**{{menu.edit}}** メニューの末尾には、3 つのサブメニューがあります。

- **{{menu.edit.eol}}:** ドキュメントの改行コードを Windows(CRLF)、Unix(LF)、Mac(CR)の形式に変換します。変換するとドキュメントは変更済みになるので、保存すると反映されます。
- **{{menu.edit.case}}:** テキストを選択して、{{menu.edit.caseUpper}}(Ctrl+Shift+U)、{{menu.edit.caseLower}}(Ctrl+U)、{{menu.edit.caseTitle}}(Alt+U、各単語の先頭を大文字にします)、{{menu.edit.caseSentence}}(Ctrl+Alt+U、各文の最初の文字だけを大文字にします)、または「ブレンド」版の {{menu.edit.caseTitleBlend}}(Alt+Shift+U)と {{menu.edit.caseSentenceBlend}}(Ctrl+Alt+Shift+U)を選びます。ブレンド版は頭文字だけを大文字にし、他の文字はそのままにします(API のような頭字語は大文字のまま残ります)。
- **{{menu.edit.spaces}}:** {{menu.edit.trimRight}}、{{menu.edit.trimLeft}}、{{menu.edit.trimBoth}}(Alt+Shift+T)は、カーソルのある行(または選択した行)に適用されます。{{menu.edit.collapseSpaces}}(Alt+Shift+W)は、行頭のインデントには触れずに、ドキュメント全体で連続する 2 つ以上のスペースを 1 つに置き換えます。

### MD5、SHA-1、SHA-256、SHA-512

![テキストの SHA-256 を生成するウィンドウ](img/s21-hash.png)

**{{menu.tools}} → {{menu.tools.hashSubmenu}}** では、各アルゴリズムに 2 つのオプションがあります。

- **{{menu.tools.hashGenerate}}:** ウィンドウが開きます。テキストを入力または貼り付けると、すぐ下に結果が表示されます。**{{hash.copy}}** で結果をクリップボードに入れます。
- **{{menu.tools.hashSelection}}:** ドキュメントで選択したテキストから結果を計算し、貼り付けられるようにクリップボードに入れます。ステータスバーに通知が表示されます。

### 選択範囲と列

**{{menu.edit}} → {{menu.edit.selectionColumns}}** では次の操作ができます。

- **{{menu.edit.columnEditor}}**(**Ctrl+Alt+K**)は、選択した矩形ブロック(**Alt+Shift** とマウス、または **Alt+Shift+C** で選択)に対して動作します。各行へのテキストの挿入や置換、ブロックの削除、接頭辞や接尾辞の追加、開始値、増分、先頭のゼロを指定した行番号の付与ができます。
- **{{menu.edit.splitSelection}}** は、選択範囲の各行にカーソルを置きます。**{{menu.edit.cursorAbove}}** と **{{menu.edit.cursorBelow}}** はカーソルを追加します。
- **{{menu.edit.selectOccurrences}}** と **{{menu.edit.nextOccurrence}}** は、その単語の他の出現箇所を選択するので、すべてを一度に編集できます。

### 整列と区切り文字

**{{menu.edit}} → {{menu.edit.alignment}}** は、選択した行をそろえます。**{{menu.align.equals}}** は代入(`=`、`+=`、`:=`)を比較演算子と間違えずにそろえます。**{{menu.align.separator}}** は指定した文字の最初の出現位置を基準にします。**{{menu.align.delimiters}}** は、表のようにすべての出現位置で列を作ります。**{{menu.align.left}}**、**{{menu.align.right}}**、**{{menu.align.remove}}** がメニューを構成します。

**{{menu.edit}} → {{menu.edit.brackets}}** では、**{{menu.brackets.match}}** が `(` と `)`、`[` と `]`、`{` と `}` の間をジャンプします。**{{menu.brackets.selectInside}}**(**Ctrl+Alt+B**)はその間の内容を選択し、**{{menu.brackets.remove}}** は最も近いペアを削除します。**{{menu.brackets.wrapParentheses}}** などの項目は、選択範囲を囲みます。引用符で囲まれた文字列やコメント内の区切り文字は無視されます。

### HTML の挿入

HTML、PHP、テンプレート(Handlebars、Twig、Razor、Liquid)のドキュメントでは、**{{menu.edit}} → {{menu.edit.html}}** で、リンク、画像、表、リスト、見出しなどの要素を小さなウィンドウで作成できます。現在の行と同じインデントが適用され、選択したテキストは要素の内側に入ります。`javascript:` と `vbscript:` のアドレスは拒否されます。

### HTML の表示

![左にコード、右にプレビューを表示した HTML ページ](img/s44-html-preview.png)

**.html** または **.htm** ドキュメントがアクティブなときに **{{menu.view}} → {{menu.view.htmlPreview}}**(**Ctrl+Shift+V**)を選ぶと、コードの横にページが表示されます。プレビューは入力に追従します(**{{htmlPreview.auto}}**。短い遅延は **{{menu.preferences}} → {{prefs.title}}** で調整できます)。オフの場合は、パネルが古くなっていることを知らせ、**{{menu.view.htmlRefresh}}** ですぐに更新できます。**{{menu.view.htmlSplit}}** は、コードとページを並べて表示する形式とページのみの形式を切り替えます。同じコマンドでプレビューを閉じます。

ページはアプリから隔離されて実行されます。相対パスの CSS、画像、フォントは、ドキュメントのフォルダー(またはそれを含む、エクスプローラーで開いているフォルダー)から読み込まれます。その外側は読み込まれず、パネル下部のバーには、見つからなかったリソースやブロックされたリソースの数が表示されます。インターネット上のリソースはブロックされます。ページがそれを使う場合、パネルに **{{htmlPreview.allowRemote}}** が表示されます(画像、スタイル、フォント、メディアのみで、プレビューを閉じるまでの間だけ有効です)。まだ保存していないドキュメントには、その HTML だけが表示されます。

既定ではスクリプトは実行されません。**{{menu.view.htmlInteractive}}** はページの JavaScript を有効にします。常時表示の警告帯と **{{htmlPreview.backToSafe}}** ボタンが表示され、その場合でも、ページはインターネット、ファイル、アプリにアクセスできません。信頼できるページでのみこのモードを使ってください。

### 大きなファイル

![大きなファイルとして開いた 100 万行のログと、ファイル全体での検索](img/s43-large-file.png)

最大 **4 GB** までのファイルを、アプリが固まることなく開けます。

- **10 〜 50 MB — {{large.status.light}}:** ドキュメント全体がエディターに保持され、通常どおり編集できます。エディターを高速に保つため、ミニマップ、折りたたみ、スペルチェック、書式付き表示はオフになります。
- **50 MB 〜 4 GB — {{large.status.large}}:** テキストは(数 MB ずつ)分割して読み込まれ、同じエディターで編集します。構文の色分け、複数カーソル、列選択が使えます。行番号はファイルの行番号です。読み込まれた部分を超えるスクロール、最初または最後の行での矢印キー、**Ctrl+Home** / **Ctrl+End**、右側の位置バーを使うと、隣の部分が読み込まれます。ファイルのインデックス作成中(ステータスバーに進行状況が表示されます)は、読み取り専用です。

大きなファイルでは、**Ctrl+F** と **Ctrl+H** で **{{large.find.find}}** バーが開きます。次へと前へ(**Enter**、**Shift+Enter**、**F3**)、**{{large.find.all}}**、**{{large.find.replaceAll}}** はファイル全体を別のタスクで処理し、進行状況と **{{large.op.cancel}}** が表示されます。**Ctrl+G** で任意の行へ移動します。改行コードの変換、エンコードの変更、**{{menu.tools.hashSubmenu}} → {{large.hashFile}}**、保存もファイル全体に適用されます。**{{menu.edit}} → {{large.undoAll}}** は、置換や変換を元に戻します。保存では、まず同じフォルダーに一時ファイルを書き込み、その後で元のファイルを置き換えます。他のプログラムがファイルを変更していた場合、アプリは先に確認します。

テキスト全体をメモリに必要とするツール(書式付き表示、JSON ツリー、比較、印刷、エクスポート、整形、クラウドへの送信)は、50 MB を超えるファイルでは利用できません。大きなファイルへの変更はセッションに保持されません。閉じるときに、保存するかどうかを尋ねられます。

### 16 進表示

**{{menu.view}} → {{menu.view.hex}}**(**Ctrl+Alt+H**)は、保存されたファイルのバイトを、オフセット、16 進値、ASCII 文字で表示します。大きなファイルは少しずつ読み込まれます。値の上に直接入力して変更でき(**Tab** で 16 進列と ASCII 列を切り替えます)、バイト列やテキストの検索、オフセットへの移動もできます。変更は **{{hex.save}}** を使ったときにだけディスクに書き込まれます。他のプログラムがファイルを変更していた場合、アプリは先に確認します。**{{hex.backToText}}** でエディターに戻ります。

### ファイルの比較

![設定ファイルの 2 つのバージョンを並べて比較している画面](img/s32-compare.png)

**{{menu.view}} → {{menu.view.compare}} → {{menu.tools.compare}}** で、左右それぞれに何を表示するかを選びます。左が **{{compare.original}}**、右が **{{compare.modified}}** です。各側には、開いているドキュメント(未保存でも現在のテキスト)か、**{{compare.openFile}}** で選んだコンピューター上のファイルを指定できます。一度に 2 つのファイルを選ぶと、それぞれが片側に入ります。選んだファイルはタブとしては開きません。

削除された行は赤、追加された行は緑で表示され、行内の変更箇所が強調されます。上部には、見つかった差分の数(またはファイルが同一であること)が表示されます。**{{compare.previous}}** と **{{compare.next}}** の矢印で、差分から差分へ移動します。**{{compare.swap}}** は左右を入れ替え、**{{compare.inline}}** はすべてを 1 つのペインに表示し、**{{compare.ignoreWhitespace}}** は行末のインデントとスペースを数えなくなります。比較は読み取り専用です。変更するには、ドキュメントを編集してください。

**{{menu.view}} → {{menu.view.compare}}** には、現在のドキュメントをコンピューター上のファイルと比較する **{{menu.compare.withFile}}** と、最後の保存以降の変更を表示する **{{menu.compare.withSaved}}** もあります。**{{compare.onlyChanges}}** は、同一の部分を非表示にします。ウィンドウを開いている間は、**Alt+F5** と **Alt+Shift+F5** で次と前の差分へ移動できます。

### ターミナル

**{{menu.tools}} → {{menu.tools.openTerminal}}**(Ctrl+Shift+Y)で、ドキュメントのすぐ下に、ホームフォルダーでターミナルが開きます。Windows では PowerShell、Linux では使用中のシェル(通常は bash)です。コマンドを入力すると、その場で結果が表示されます。ドキュメントは上に開いたままで、両者の間の境界線をドラッグできます。

- クリックするたびに、別のターミナルが専用のタブで開きます(ターミナル 1、ターミナル 2…)。タブの **×** でターミナルを閉じます。`exit` コマンドでも閉じます。
- ターミナルでテキストを選択している場合、Ctrl+C はコピーになります。選択がない場合、Ctrl+C は実行中のコマンドを中断します。Ctrl+V は貼り付けです。
- カーソルがターミナルにある間は、キーはアプリのショートカットではなくターミナルに渡されます(Ctrl+W、Ctrl+R など)。
- ターミナルは、次回アプリを開いたときには復元されません。

### SSH/Telnet コンソール

**{{menu.tools}} → {{menu.tools.sshConsole}}**(Ctrl+Shift+J)で、ドキュメントの下にコンソールが開き、SSH でリモートサーバーを操作できます。**{{remote.newConnection}}** をクリックし、名前、サーバー、ポート、ユーザーを入力して、認証方法を選びます。パスワード、秘密鍵(コンピューターから選択し、パスフレーズの有無は問いません)、または SSH エージェントです。HTTP、SOCKS4、SOCKS5 のプロキシ経由で接続することもできます。

![ドキュメントの下でセッションを開いている SSH コンソール](img/s45-ssh-console.png)

- サーバーへの初回接続時に、アプリはそのキーのフィンガープリントを表示し、信頼するかどうかを尋ねます。後でキーが変わった場合、接続はブロックされます(攻撃の可能性があります)。新しいキーを意図的に受け入れるには、**{{menu.remote.settings}}** で古い ID を削除してください。
- パスワードを保存していない場合は、接続時に尋ねられます。記憶するオプションをオンにすると、システムの保護されたコンテナーに保存されます。オンにしない場合は、アプリを閉じるまでメモリにのみ保持されます。
- **{{remote.newSession}}** は、専用のタブで別のセッションを開きます。**{{menu.remote.reconnect}}** は、切断されたセッションを再び開きます。複数行を貼り付けると、送信前に確認が表示されます。
- **{{menu.remote.toggleLog}}** は、画面に表示される内容をローカルファイルに書き込みます(機密データが含まれる可能性があるため、初回は警告が表示されます)。フォルダーと保持期間はコンソールの設定にあります。
- **{{menu.remote.sftp}}** は、同じ情報で「転送」に SFTP 接続を作成(または再利用)し、サーバーのファイルマネージャーを開きます。この方法で開いたファイルは、サーバー側で変更されていないかを確認したうえで、保存(Ctrl+S)時にサーバーへ送信されます。
- 暗号化されない Telnet は、既定でオフです。古い機器のために使う場合は、**{{menu.remote.settings}}** でオンにします(確認があります)。Telnet 接続のパスワードは保存されません。

### スペルチェック

![下線付きの単語と修正候補](img/s11a-spelling.png)

Markdown、テキスト(.txt)、LaTeX のドキュメントでは、辞書にない単語に赤い下線が付きます。コード、リンク、アドレス、頭字語、バッククォートで囲まれたテキストはチェックされず、ログと CSV ファイルも対象外です。

- 単語にカーソルを置いて **Ctrl+.** を押す(または右クリックして **{{spell.suggestions}}** を選ぶ)と、候補が表示されます。1 つ選ぶと単語が置き換わります。
- **{{spell.addToDictionary}}** を選ぶと、以後、すべての言語でその単語が受け入れられます。
- **{{menu.tools}} → {{menu.tools.spellCheck}}**(または **F7**)で、チェックのオン / オフを切り替えます。
- スペルチェックはインターフェイスの言語を使います。別の言語でチェックするには、**{{menu.tools}} → {{menu.tools.spellSubmenu}}** の **{{spell.source}}: Deutsch**、**{{spell.source}}: English** などのオプションから選びます。ドイツ語、スペイン語、フランス語、英語、ブラジルポルトガル語、ヨーロッパポルトガル語の辞書があります。**{{menu.tools.spellAuto}}** で、インターフェイスに従う設定に戻ります。

辞書はアプリケーションに同梱されているため、スペルチェックはオフラインで動作します。

### AI アシスタント(Ollama)

**{{ai.title}}** は、Ollama(ollama.com)を通じて、お使いのコンピューター上で動作する AI モデルを使用します。インターネットには何も送信されません。パネルは **{{menu.tools}} → {{menu.tools.ai}}** または **Ctrl+Shift+I** で開きます。Ollama がまだコンピューターにない場合は、パネルがインストールを案内します。Windows では **{{ai.install.button}}** が公式インストーラーをダウンロードし、デジタル署名を確認して、その画面を開くので、最後まで進めてください。Linux では **{{ai.install.openTerminal}}** が、公式のコマンドをアプリのターミナルに入力するので、内容を確認して実行してください(sudo が必要です)。Ollama が停止している場合は **{{ai.install.start}}** を使います。その後、**{{ai.install.pullTitle}}** でモデルを選び、ダウンロードの進行を確認します。**{{ai.install.delete}}** で空き容量を確保できます。

- モデルを選び、質問を入力すると、生成される回答をリアルタイムで確認できます。**{{ai.stop}}** で中断し、**{{ai.newChat}}** で最初からやり直します。
- **{{ai.quick.label}}** は、選択範囲(またはドキュメント全体)に対して動作します。**{{ai.quick.explain}}**、**{{ai.quick.improve}}**、**{{ai.quick.fix}}**、**{{ai.quick.summarize}}**、**{{ai.quick.translate}}**、**{{ai.quick.document}}**、**{{ai.quick.tests}}** です。
- 回答のコードブロックでは、**{{ai.code.copy}}**、**{{ai.code.insert}}**、**{{ai.code.replace}}** を使えます。
- 会話はメモリにのみ保持され、アプリを閉じると消えます。既定では、アシスタントはこのコンピューター上の Ollama とのみ通信します。
## 6. Markdown

![書式設定ツールバー付きの、編集モードの Markdown ドキュメント](img/s03-markdown-edit.png)

Markdown ファイル(.md)は**書式付き**で開き、書式付きのテキストにそのまま書き続けることができます。ツールバーは、カーソル位置または選択範囲に書式を適用します。見出し、箇条書き、番号付きリスト、インデント、**太字**(Ctrl+B)、*斜体*(Ctrl+I)、~~取り消し線~~(Ctrl+Shift+X)、リンク、表、書式のクリアです。Ctrl+Z と Ctrl+Y で元に戻す / やり直しができます。

Markdown のソースを表示して編集するには、**{{toolbar.editText}}** をクリックします(または **Ctrl+Shift+E** を押します)。書式付きのテキストに戻るには、**{{toolbar.preview}}** をクリックします。書式設定ツールバーは、どちらのモードでも使えます。

書式付きのテキストを編集すると、Markdown は標準的なスタイルで書き直されます(例: リストは `-` になります)。HTML を含むドキュメントは、HTML が失われないようにこのモードでは読み取り専用になります。**{{toolbar.editText}}** で編集してください。リンクをブラウザーで開くには、Ctrl+クリックを使います。画像は名前付きのラベルとして表示され、アドレスはファイルに保持されます。

## 7. JSON ファイル

![1 つの項目を選択した、ツリー表示の JSON ファイル](img/s04-json-tree.png)

.json ファイルは**ツリー**として開きます。項目の矢印をクリックすると、その部分を開閉します。**{{menu.view.unfoldAll}}** と **{{menu.view.foldAll}}** で、すべてを開閉できます。項目をクリックすると、バーにそのパスが表示され、**{{json.path}}** や **{{json.value}}** をコピーできます。非常に大きなリストは少しずつ表示され、さらに表示するためのボタンがあります。

編集するには、**{{toolbar.editText}}** をクリックします。編集モードでは、**{{toolbar.formatJson}}** ボタン(Shift+Alt+F)でファイルが整形されます。

![行と列付きの、無効な JSON のエラーメッセージ](img/s05-json-error.png)

ファイルにエラーがある場合、アプリは問題を説明し、行と列を表示します。**{{json.editGoToError}}** ボタンは、エラーの位置でエディターを開きます。

### JSON と XML のツール

**{{menu.tools}} → {{menu.tools.structured}}** の **JSON** サブメニューでは、整形(**Ctrl+Alt+J**)、最小化、キーの並べ替え、検証(重複キーを含む)、および開いているドキュメントまたはディスクから選んだ **JSON Schema** に対する検証ができます。何もダウンロードしません。また、JSON 文字列の中で使うためのテキストのエスケープとエスケープ解除もできます。**XML** サブメニューでは、整形(**Ctrl+Alt+X**)、最小化、検証、構造のチェック(ルート要素、個数、深さ、名前空間)ができます。外部エンティティと DTD は決して解決されません。エラーは **{{bottom.problems}}** パネルに表示され、エディター上で下線が付きます。

### 表形式データ(CSV)

![CSV ファイルに対する SQL クエリと、グループ化された結果](img/s37-csv-query.png)

**{{menu.tools}} → {{menu.tools.tabular}}** の **{{menu.csv.validate}}**(**Ctrl+Alt+V**)は、区切り文字を検出し、すべての行のフィールド数が同じかを確認し、閉じられていない引用符や空または重複したヘッダーを指摘し、各列の型を提案します。**{{menu.csv.query}}** は、SQL(テーブル名は `data`)で、または **{{csvQuery.tab.visual}}** タブでクエリを組み立てて、データを照会します。列、フィルター、グループ化、並べ替え、件数の上限を指定できます。**Ctrl+Enter** で実行し、**{{csvQuery.toDocument}}** で結果を新しいタブに開きます。

## 8. API クライアント

![リクエストを送信し、レスポンスをツリーで表示した API クライアント](img/s23-api-request.png)

API クライアントを使うと、エディターを離れずに Web サービス(API)をテストできます。リクエストを作成して送信し、レスポンスを確認します。各リクエストは **.apireq** ファイルで、他のファイルと同じように保存、コピー、バージョン管理できます。

### 開き方

- **Ctrl+Shift+A** を押すか、**{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiClient}}** を使います。
- または、**{{menu.file}} → 新規 - {{newGroup.api}} → .apireq({{newType.apireq}})** を使います。

ドキュメントは **{{apiClient.builder}}** で開きます。ファイルをテキスト(JSON)として表示して編集するには、**{{toolbar.editText}}** をクリックします。

### リクエストの作成

**{{apiClient.method}}**(GET、POST など)を選び、**{{apiClient.url}}** にアドレスを入力します。詳細はタブにあります。

- **{{apiClient.tab.params}}**: クエリパラメーター。URL に入力した内容がここに表示され、その逆も同様です。
- **{{apiClient.tab.auth}}**: サービスに対して自分を識別する方法(後述)。
- **{{apiClient.tab.headers}}**: リクエストヘッダー。
- **{{apiClient.tab.body}}**: 送信する内容。**{{apiClient.body.type}}** で、JSON、XML、テキスト、HTML、フォーム、ファイル付きフォーム、バイナリファイル、GraphQL、SOAP、またはボディなしを選びます。
- **{{apiClient.tab.settings}}**: タイムアウト、リダイレクト、プロキシ、証明書、**{{apiClient.settings.verifyTls}}**。確認をオフにするのは、テスト環境だけにしてください。

どのフィールドでも、<code>&#123;&#123;name&#125;&#125;</code> を使って、アクティブな環境の変数を挿入できます。

### 送信とレスポンスの確認

**{{apiClient.send}}** をクリックするか、**Ctrl+Enter** を押します。リクエストの実行中は、**Esc** でキャンセルできます。横の矢印ボタンには **{{apiClient.sendDownload}}** があり、ボディを直接ファイルに書き込みます(大きなレスポンスやバイナリのレスポンスに便利です)。

レスポンスには、ステータス、時間、サイズが表示され、**{{apiClient.response.tab.body}}**、**{{apiClient.response.tab.headers}}**、**{{apiClient.response.tab.cookies}}**、**{{apiClient.response.tab.tests}}**、**{{apiClient.response.tab.timings}}** のタブがあります。ボディは、**{{apiClient.response.view.tree}}**(JSON の一部を開閉できます)、**{{apiClient.response.view.pretty}}**、**{{apiClient.response.view.raw}}** のいずれかで表示できます。**{{apiClient.response.saveResponse}}** でレスポンスを .apiresp ファイルに保存し、**{{apiClient.response.openBody}}** で通常のドキュメントとして編集します。

### 認可

**{{apiClient.tab.auth}}** タブで、**{{apiClient.auth.type}}** を選びます。API Key、Basic Auth、Bearer Token、OAuth 1.0、OAuth 2.0 です。OAuth 2.0 には、**{{apiClient.oauth.flow.authorizationCode}}**、**{{apiClient.oauth.flow.clientCredentials}}**、**{{apiClient.oauth.flow.deviceCode}}**、**{{apiClient.oauth.flow.password}}** のフローがあります。**{{apiClient.oauth.getToken}}** をクリックすると、必要に応じてシステムのブラウザーが開き、アクセスを承認できます。**{{apiClient.auth.inherit}}** を選ぶと、リクエストはコレクションに設定された認可を使用します。

パスワードやトークンには、シークレット変数を使用してください(「環境とシークレット」を参照)。そうすれば、値がリクエストファイルに書き込まれることはありません。

### テストと抽出

**{{apiClient.tab.tests}}** タブでは次の操作ができます。

- **{{apiClient.tests.assertions}}**: 送信のたびに確認されるルール(「ステータスが 200 に等しい」、「ボディに特定のテキストが含まれる」、「JSONPath が存在する」など)。結果はレスポンスの **{{apiClient.response.tab.tests}}** タブに表示されます。
- **{{apiClient.tests.extractions}}**: レスポンスの値(たとえばトークン)を環境変数に保存し、後続のリクエストで使います。

### 環境とシークレット

![通常の変数とシークレット変数を持つ API 環境](img/s24-api-environment.png)

環境は変数をまとめたものです。たとえば、テストサーバーや本番環境のアドレスです。**{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiEnvironments}}** で環境(**.apienv** ファイル)を作成し、**{{apiClient.env.select}}** セレクターでアクティブな環境を選びます。

- 機密性の高い変数には **{{apiClient.env.secret}}** をオンにします。値はこのコンピューター上で暗号化され、**.apienv ファイルには入りません**。
- 本番環境には **{{apiClient.env.production}}** をオンにします。POST、PUT、PATCH、DELETE を送信する前に、アプリが確認を求めます。
- 受信した Cookie は環境ごとに別々に保持されます。**{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiCookies}}** で表示や削除ができます。

### コレクションと履歴

コレクションは、リクエストと **.apicol** ファイルを含むフォルダーです。.apicol ファイルには、共有の認可と変数が保持されます。サイドバーの **{{apiClient.col.section}}** セクションには、開いているフォルダー内のコレクションが一覧表示されます。右クリックすると、リクエストやフォルダーの作成、**{{apiClient.col.run}}**、**{{apiClient.col.export}}**、**{{apiClient.col.document}}**(コレクションのドキュメントを生成します)、**{{apiClient.col.settings}}** ができます。

**{{apiClient.history.section}}**(**{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiHistory}}** にもあります)には、最近送信したリクエストが一覧表示され、いつでも消去できます。

### インポート、エクスポート、コード生成

- **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiImport}}** は、curl、Postman、OpenAPI/Swagger、Insomnia、HAR、.http ファイルからリクエストを取り込みます。**{{apiClient.import.analyze}}** をクリックすると取り込まれる内容を確認でき、**{{apiClient.import.asCollection}}** または **{{apiClient.import.openInTabs}}** を選べます。URL に curl コマンドを貼り付けた場合にも、インポートが提案されます。
- **{{apiClient.col.export}}** は、コレクションを Postman、OpenAPI、HAR、.http、curl として保存します。シークレット変数の値は決してエクスポートされません。
- **{{apiClient.code}}** ボタンは **{{apiClient.codegen.title}}** を開き、リクエストを複数の言語で、コピーできる形で表示します。

### コレクションの実行

**{{apiClient.col.run}}** では、リクエスト、環境、反復回数、リクエスト間の遅延を選びます。データファイル(CSV または JSON)を使うと、各行の値で実行が繰り返されます。**{{apiClient.runner.stopOnFailure}}** は、最初の失敗で停止します。**{{apiClient.runner.start}}** をクリックすると、結果が合計、時間、各リクエストのテストを含むレポート(**.apirun**)として開きます。**{{apiClient.report.export}}** で、レポートを JUnit XML、HTML、Markdown として保存できます。

### GraphQL

**{{apiClient.body.type}}** で GraphQL を選ぶと、**{{apiClient.graphql.query}}** と **{{apiClient.graphql.variables}}** を記述できます。**{{apiClient.graphql.loadSchema}}** で、アプリはサーバーのスキーマを読み取り、型のドキュメントを表示し、オートコンプリートを提供します。

選択した操作が**サブスクリプション**の場合は、**{{apiClient.graphql.subscribe}}** ボタンが表示されます。アプリはリクエストのアドレスに対して WebSocket(graphql-transport-ws プロトコル)を開き、受信したイベントをエディターの下に一覧表示します。終了するには **{{apiClient.mock.stop}}** をクリックします。

### SOAP と WSDL

**{{apiClient.body.type}}** で SOAP を選び、**{{apiClient.soap.version}}**(1.1 または 1.2)と SOAPAction を指定します。**{{apiClient.soap.template}}** は空のエンベロープを入力します。サービスからリクエストを作成するには、**{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiImport}}** で WSDL ファイルを指定します。各操作が、サンプルのエンベロープ付きのリクエストになります。テストと抽出では、XPath のターゲットで XML のレスポンスを読み取れます(例: <code>//*[local-name()='Result']</code>)。

### WebSocket

**{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiWebSocket}}** で、接続(**.apiws** ファイル)を作成します。**{{apiClient.ws.url}}**(ws:// または wss://)、ヘッダー、サブプロトコルを入力して、**{{apiClient.ws.connect}}** をクリックします。メッセージ(テキスト、JSON、base64 のバイナリ)を書き、**Ctrl+Enter** で送信します。**{{apiClient.ws.log}}** には、送受信したメッセージが時刻とサイズ付きで表示され、フィルター、一時停止、消去ができます。よく送るメッセージは **{{apiClient.ws.saveMessage}}** で保存できます。

### モックサーバー

モックサーバーは、あらかじめ用意したレスポンスで、本物の API の代わりに応答します。保存したリクエストのレスポンスで、**{{apiClient.response.saveExample}}** をクリックすると、アプリはその例をリクエストの横に保存します。次に、コレクションを右クリックして **{{apiClient.col.mock}}**(または **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiMock}}**)を選びます。ルートは、保存した例または OpenAPI ファイルから作られます。各ルートのステータスと遅延を調整し、**{{apiClient.mock.start}}** をクリックします。**{{apiClient.mock.lan}}** をオンにしない限り、サーバーはこのコンピューター上でのみ応答し、呼び出しがないまま 8 時間たつと自動的に停止します。

### gRPC

**{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiGrpc}}** で、呼び出し(**.apigrpc** ファイル)を作成します。**{{apiClient.grpc.address}}** を入力し、サーバーが必要とする場合は **{{apiClient.grpc.tls}}** をオンにして、**{{apiClient.grpc.source}}** を選びます。**{{apiClient.grpc.source.reflection}}** または **{{apiClient.grpc.source.proto}}** です。**{{apiClient.grpc.load}}** をクリックし、サービスとメソッドを選び、**{{apiClient.grpc.useTemplate}}** で JSON メッセージの雛形を作ります。単項呼び出しとサーバーストリーミング呼び出しでは **{{apiClient.grpc.invoke}}** を使います。クライアントストリーミングまたは双方向ストリーミングでは、**{{apiClient.grpc.start}}**、**{{apiClient.grpc.send}}**、**{{apiClient.grpc.end}}** を使います。メッセージ、メタデータ、ステータスはイベント一覧に表示されます。

### モニター

モニターは、コレクションの実行を数分ごとに繰り返し、何かが失敗したとき(および再び成功したとき)にシステム通知を送ります。コレクションを右クリックして **{{apiClient.col.monitor}}**(または **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiMonitor}}**)を選び、間隔、環境、リクエストを設定して保存します。グラフには各実行の時間が表示され、失敗は赤で示されます。**{{apiClient.monitor.runNow}}** で、すぐに実行できます。モニターはアプリが開いている間だけ実行され、再び開くと自動的に再開します。

### スクリプト

**{{apiClient.tab.tests}}** タブのアサーションの下には、2 つの任意の JavaScript スクリプトがあります。**{{apiClient.scripts.pre}}**(URL、ヘッダー、ボディを変更できます)と **{{apiClient.scripts.post}}**(<code>test</code> と <code>expect</code> でレスポンスを確認し、<code>env.set</code> で値を保持できます)です。<code>pm</code> エイリアスは、Postman スクリプトの基本をサポートします。スクリプトは、ネットワーク、ファイル、コンピューターへのアクセスなしで隔離されて実行され、時間とメモリの制限があります。<code>console.log</code> で書き込んだ内容は、レスポンスの **{{apiClient.scripts.console}}** ブロックに表示されます。

ご自身で書いていないスクリプト(インポートしたものや他の人から受け取ったもの)は自動では実行されません。リクエストには **{{apiClient.scripts.trustCollection}}** を含む通知が表示されます。信頼はこのコンピューターでのみ有効で、スクリプトが変更されると取り消されます。

### API クライアントでの AI

レスポンスパネルでは、**{{ai.api.explain}}** がアシスタントにレスポンスの説明を依頼し、**{{ai.api.suggestTests}}** が **{{apiClient.tab.tests}}** タブ用のアサーションを提案します。コレクションを右クリックして **{{ai.api.document}}** を選ぶと、そのドキュメントを作成します。認証ヘッダーとシークレットの値はモデルに送信されません。

スクリプトでは、<code>pm.sendRequest</code> が補助リクエスト(たとえば、トークンの取得)を行います。通常のリクエストと同じシークレットのルールが適用され、1 つのスクリプトにつき最大 10 件です。

### セキュリティ

- すべてのリクエストは、アプリを通じて、お使いのコンピューターから送信されます。当社のサーバーを経由するものはありません。
- パスワード、トークン、シークレットの値は、オペレーティングシステムのコンテナー(暗号化)に保存されます。システムにコンテナーがない場合は、メモリにのみ保持され、アプリを閉じると失われます。
- これらの値は、ファイル(.apireq、.apienv、.apicol)、エクスポート、生成されたコード、ログ、クラウドに**決して**入りません。履歴と Cookie も、このコンピューターにのみ保存されます。
- クラウドに同期できるのは、コレクションの保存済みレスポンスとレポートだけで、**{{apiClient.col.syncResponses}}** をオンにした場合に限られます。

## 9. ファイル内検索

![ファイルごとにグループ化された結果を表示する検索パネル](img/s06-search.png)

フォルダーを開き、**{{menu.search}} → {{menu.search.findInFiles}}**(**Ctrl+Shift+F**)を選びます。下部パネルが開きます。

1. テキストを入力して **{{search.run}}** をクリックします(または Enter を押します)。
2. 横にある 3 つのボタンで検索を絞り込みます。**{{search.caseSensitive}}**、**{{search.wholeWord}}**、**{{search.regex}}** です。
3. ファイルを絞り込むには、`*.md, docs/**` のようなフィルターを書きます。
4. 結果はファイルごとにグループ化され、行と列が表示されます。結果をクリックすると、ファイルが開いて一致箇所が選択されます。

テキストを置換するには、置換フィールドに新しいテキストを入力して **{{search.replaceAll}}** をクリックします。変更したくないファイルは、チェックを外してください。**置換はファイルに直接書き込まれ、エディターから元に戻すことはできない**ため、アプリは確認を求めます。未保存の変更がある開いているファイルはスキップされるので、作業が失われることはありません。

検索は、`node_modules` や `.git` などのフォルダー、バイナリファイル、5 MB を超えるファイルには入りません。一度に表示される一致は最大 5,000 件です。

### 複数置換、移動、シンボル

- **{{menu.search.multiReplace}}**(**Ctrl+Shift+H**)は、ルールの一覧を順番にドキュメント(または選択範囲のみ)に適用します。各ルールには、通常のテキストまたは正規表現、大文字小文字の区別、単語単位の指定ができます。**{{multiReplace.count}}** は、**{{multiReplace.replaceAll}}** を使う前に各ルールが行う置換の件数を表示し、1 回の Ctrl+Z ですべてが元に戻ります。
- **{{menu.search.findNext}}**(**F3**)と **{{menu.search.findPrevious}}**(**Shift+F3**)は、最後の検索を繰り返します。
- **{{menu.search.goTo}}**(**Ctrl+Alt+G**)は、行と列(`120:5`)または文字位置に移動します。
- **{{menu.search.symbols}}** では、**{{menu.symbols.find}}**(**Ctrl+T**)が関数、クラス、見出しを一覧表示します。**{{menu.symbols.definition}}**(**F12**)と **{{menu.symbols.references}}**(**Shift+F12**)は、TypeScript と JavaScript ではエディター自身の機能を使い、他の言語では、開いているドキュメントと **{{menu.symbols.index}}** で作成されたインデックスを使います。

### コード分析と問題パネル

![CSV を分析した警告を表示する問題パネル](img/s38-problems.png)

**{{menu.tools}} → {{menu.tools.codeAnalysis}} → {{menu.lint.document}}**(**Ctrl+Alt+L**)は、JSON、XML、CSV の構文、エディターの診断(TypeScript、JavaScript、CSS、HTML)、行末の空白、インデントの混在、TODO コメントをチェックします。**{{menu.lint.project}}** は、開いているフォルダー内のすべてのファイルを分析します。結果は、検索の隣にある **{{bottom.problems}}** パネルに表示され、重大度とテキストによるフィルターが使えます。項目をクリックするとその場所に移動します。**Alt+F8** と **Alt+Shift+F8** も使えます。**{{menu.lint.config}}** で、各ルールのオン / オフを切り替えます。
## 10. 言語、エンコード、改行コード

![エンコードメニュー](img/s09-menu-encoding.png)

- **{{menu.language}}:** アプリはファイルの拡張子から言語を判断し、読みやすいように色を付けます。ドキュメントの言語を変更するには、メニューを開いて別の言語を選びます。

![言語メニュー](img/s10-menu-language.png)

- **{{menu.encoding}}:** 最初の 5 つのオプション(**UTF-8**、**{{menu.encoding.utf8bom}}**、**ANSI**、**{{menu.encoding.ucs2be}}**、**{{menu.encoding.ucs2le}}**)は、そのエンコードでファイルを再読み込みします。誤ったエンコードで開いたファイルの文字化けを直すためのものです。チェックが付いているものが現在のエンコードです。BOM がなく、有効な UTF-8 でないファイルは **ANSI**(Windows-1252)として開きます。**変換**オプションは、テキストを保持したまま、次回の保存で使うエンコードを変更します。ANSI に存在しない文字は「?」になります(事前にアプリが警告します)。**Windows(CRLF)**、**Unix(LF)**、**Mac(CR)** の改行コードも選べます。変換するとドキュメントは変更済みになるので、保存すると反映されます。
  - **{{menu.encoding.autoFormat}}**(Alt+Shift+F)は、ドキュメントから連続スペースを取り除き(行頭のインデントは保持されます)、その言語の標準的なスタイルで整形します。Python は Python(PEP 8)、C と C++ は LLVM スタイル、Java は Google スタイル、C# は Microsoft スタイル、Go は gofmt、JavaScript、TypeScript、JSON、CSS、HTML、Markdown、YAML、PHP、XML は Prettier を使います。Lua、Shell、SQL にも対応しています。オフラインで動作します。整形ツールのない言語(Rust、PowerShell、Batch、LaTeX、INI、TOML、テキスト)では、連続スペースの削除のみが行われ、ステータスバーにその旨が表示されます。コードに構文エラーがある場合は、ウィンドウにエラーの行が表示されます。
  - Python でインデントがない場合は、推測されます。`:` で終わる行の後ではブロックが 1 レベル開き、`if`、`for`、`while`、`try`、`with` のブロックは次の行を取り込み、`def` の本体は空行または `return` まで続きます。Python ではインデントがプログラムの動作を変えるため、結果を確認してください。引用符は書いたとおりに保たれます。注意: 引用符で囲まれた文字列内の連続スペースも削除されます。Ctrl+Z で、すべてを一度に元に戻せます。
  - **{{menu.encoding.url}}**(Alt+Shift+E)は、選択したテキストを Web アドレス(URL)の形式にエンコードします(`my page` は `my%20page` になります)。すでにエンコードされている場合は、デコードします。完全なアドレス(`https://…`)では、`: / ? & = #` の区切り文字は保持されます。

現在のエンコードと改行コードは、ステータスバーに表示されます。

## 11. スニペットとマクロ

![スニペットウィンドウ](img/s12-snippets.png)

**スニペット**は、あらかじめ用意されたテキストの断片です。**{{menu.tools}} → {{menu.tools.snippets}}** を開きます。アプリにはいくつか最初から含まれています。`data`、`hora`、`codigo`、`tarefa`、`tabela`、`link`、`cabecalho` です。使うには、エディターでそのショートカットを入力して候補を選ぶか(または Ctrl+Space を押す)、ウィンドウで **{{snippets.insert}}** をクリックします。独自のものを作るには、**{{snippets.new}}** をクリックして、名前、ショートカット、テキストを指定します。テキスト内では、`$1` と `${2:default}` がカーソルの停止位置を示し、`$0` は最終位置です。アプリ標準のスニペットは編集できませんが、複製できます。

![マクロウィンドウ](img/s13-macros.png)

**マクロ**は、実行した一連の操作を繰り返します。**Ctrl+Shift+R** で記録を開始し、好きなように入力や編集をして、もう一度 **Ctrl+Shift+R** で停止します。その後、**Ctrl+Shift+M** で最後の記録を実行します。**{{menu.tools}} → {{menu.tools.macroSubmenu}} → {{menu.tools.macros}}** では、繰り返す回数を選び、名前を付けてマクロを保存できます。記録されるのは、入力したテキスト、貼り付けたテキスト、矢印キー、Home、End、Backspace、Delete、Tab、Enter、メニューのコマンドです。マウスのクリックと Ctrl+Z は記録されません。

## 12. ソース管理(Git、GitHub、GitLab)

![変更されたファイルとコミットメッセージを表示するソース管理の領域](img/s28-git-panel.png)

アプリは、お使いのコンピューターにインストールされた Git と連携します。プロジェクトのフォルダーを開きます(**{{menu.file}} → {{menu.file.openFolder}}**)。Git リポジトリであれば、サイドバーの **{{sidebar.git}}** 領域に現在のブランチ、変更されたファイル、コミットメッセージの入力欄が表示され、フッターにはブランチと変更の数が表示されます(クリックすると領域が表示されます)。ローカルの操作はすべてインターネットなしで動作し、アプリがリポジトリを定期的に確認することはありません。領域は、各操作の後、リポジトリのファイルを保存したとき、または **{{sidebar.refresh}}** ボタンで更新されます。

![ツール → Git を使用 サブメニュー](img/s29-git-menu.png)

### Git

コマンドは **{{menu.tools}} → {{menu.tools.git}}** にあります。

- **{{menu.git.init}}**、**{{menu.git.clone}}**、**{{menu.git.open}}** は、リポジトリを開始します。それぞれ、開いているフォルダー(または選んだフォルダー)で、HTTPS または SSH のアドレスから、すでにリポジトリになっているフォルダーで行います。
- **{{sidebar.git}}** 領域では、ファイルは **{{git.group.staged}}**、**{{git.group.changes}}**、**{{git.group.untracked}}** に表示されます。各行のボタンで、変更をステージ(+)、ステージ解除(−)、または破棄できます。名前をクリックすると差分が表示されます。破棄は元に戻せないため、常に確認が表示されます。
- メッセージを書いて **{{git.action.commit}}** をクリックします(または入力欄で **Ctrl+Enter**)。**{{git.amend}}** は、直前のコミットを置き換えます。
- **{{menu.git.branches}}** は、ブランチの作成、切り替え、削除を行います。**{{menu.git.history}}** は、コミットと各コミットの差分を表示します。**{{menu.git.compare}}** は、2 つのコミット、ブランチ、タグを比較します。
- **{{menu.git.fetch}}**、**{{menu.git.pull}}**、**{{menu.git.push}}** は、リモートと同期します(領域のタイトルにあるボタンでも可能です)。時間のかかる操作はキャンセルできます。
- **{{menu.git.stash}}** は、変更を後のために退避し、**{{menu.git.tags}}** はタグを作成します(リモートへのプッシュは任意です)。
- マージの競合が起きると、領域にファイルが一覧表示されます。ファイルを開いて印の付いた箇所を解決するか、**{{git.conflicts.ours}}** または **{{git.conflicts.theirs}}** を選び、解決済みにしてコミットします。**{{git.conflicts.abort}}** はマージを取り消します。
- **{{menu.git.settings}}** では、リポジトリ単位またはグローバルに、名前、メールアドレス、その他のオプションを設定できます(グローバルな設定は確認を求められます)。別の Git 実行ファイルを選ぶこともできます。

Git がインストールされていない場合、領域に **{{git.install.title}}** が表示されます。Windows では winget のコマンドがアプリのターミナルに入力されます(または公式のダウンロードページが開きます)。Linux では、ディストリビューションのパッケージマネージャー(apt、dnf、pacman、zypper)のコマンドです。コマンドは自動では実行されません。内容を確認して Enter を押し、その後 **{{git.install.recheck}}** を使ってください。

### GitHub

**{{menu.tools}} → {{menu.tools.github}}** の **{{menu.github.connect}}** は、GitHub App を通じてアプリをアカウントに連携します。アプリがコードを表示するので、github.com/login/device を開いてサインインし、コードを入力します。パスワードがアプリを経由することはなく、アクセス情報はシステムのパスワードコンテナーに保存されます(コンテナーがない場合は、アプリを閉じるまでの間のみ)。**{{menu.github.disconnect}}** で接続を終了します。GitHub App のクライアント ID は **{{menu.github.settings}}** にあります。

接続すると、同じメニューに次の項目が表示されます。

- **{{menu.github.repositories}}**: 自分のリポジトリ。クローンしたり、ブラウザーで開いたりできます。**{{menu.github.createRepository}}** は、リポジトリを作成します。開いているフォルダーがリモートのないリポジトリの場合は、現在のブランチをそこに公開します。
- 開いているリポジトリの **{{menu.github.pullRequests}}** と **{{menu.github.issues}}**: 一覧表示、作成、コメント、クローズ、再オープン。
- **{{menu.github.releases}}**: リリースと各リリースのファイル。リリースの作成と削除には、リポジトリへの書き込み権限が必要です。
- **{{menu.github.actions}}**: ワークフローとその実行。手動のワークフローは実行できます(確認あり)。

リポジトリのメンテナーと管理者は、リリースで **{{github.installers.title}}** も使えます。アプリは、選んだタグに対する Windows と Linux のインストーラーのワークフローを起動し、実行を追跡して、チェックサムファイルを確認します。リリースのファイルは、すべてが成功した場合にのみ置き換えられ、失敗した場合は現在のファイルがそのまま残ります。

### GitLab

![プロジェクトのパイプライン、そのジョブ、ジョブのログを表示する GitLab ウィンドウ](img/s46-gitlab.png)

**{{menu.tools}} → {{menu.tools.gitlab}}** の **{{menu.gitlab.connect}}** は、インスタンスを一覧表示します。GitLab.com はあらかじめ設定されており、**{{gitlab.instance.add}}** で GitLab Self-Managed インスタンスを追加できます(名前、https アドレス、インスタンス上で作成した OAuth アプリケーションのアプリケーション ID)。接続には、インスタンスが対応していればデバイスコードを使い、そうでなければブラウザーの認可ページを使います。トークンはシステムのパスワードコンテナーに保存され、メインプロセスだけが使用します(クローン時には、Git のリクエストヘッダーにのみ入り、`.git/config` には決して入りません)。http アドレスは、テスト用ネットワークで **{{gitlab.instance.allowHttp}}** を使った場合にのみ受け付けられます。

接続すると、ウィンドウのタブに次の項目が表示されます。

- **{{menu.gitlab.projects}}**: アクセスできるプロジェクトを検索し、クローンしたり、他のタブで使うプロジェクトを選んだりします(リモートが GitLab にあるフォルダーを開いている場合は、自動的に選択されます)。
- **{{menu.gitlab.mergeRequests}}** と **{{menu.gitlab.issues}}**: 一覧表示、作成、コメント、承認、マージ(確認あり)、クローズ、再オープン。
- **{{menu.gitlab.releases}}**: プロジェクトのリリース。作成と削除(確認あり)には、デベロッパー権限が必要です。
- **{{menu.gitlab.pipelines}}**: パイプライン、そのジョブ、ジョブのログ。再試行、キャンセル、手動ジョブの開始、パイプラインの実行(確認あり)。

## 13. ファイル転送(FTP、FTPS、SFTP)

![SFTP サーバーに接続し、リモートファイルを編集用に開いているファイル転送の領域](img/s33-transfer-panel.png)

アプリは、**SFTP**(SSH)、**FTPS**(TLS 上の FTP、明示的または暗黙的)、**FTP** のサーバーとの間でファイルをアップロードおよびダウンロードします。コマンドは **{{menu.tools}} → {{menu.tools.transfer}}** にあります。初回の使用時には、サイドバー上部のリストに **{{sidebar.transfer}}** 領域が表示されます(セクションは X で取り除け、**{{menu.view}} → {{menu.view.sidebarAreas}}** から元に戻せます)。アプリは、指示したときにだけ接続し、サーバーを定期的に確認することはありません。

### 接続

**{{menu.transfer.connections}}** は保存済みの接続を一覧表示し、**{{transfer.connections.new}}** はフォームを開きます。名前、プロトコル、ホスト、ポート、ユーザー名、認証(パスワード、または SFTP の場合はパスフレーズ任意の秘密鍵)、初期のリモートフォルダー、既定のローカルフォルダー、タイムアウト、同時転送数を指定します。**{{transfer.form.test}}** は、ウィンドウを閉じずに設定内容を確認します。

- パスワードと秘密鍵は、システムのパスワードストアに保存されるか(**{{transfer.form.remember}}** を使った場合)、アプリを閉じるまでの間のみ保持されます。接続ファイル、クラウド、ログには決して入りません。パスワードを保存していない場合は、接続時に尋ねられます。
- **SFTP**: 初回接続時に、アプリはサーバーキーのフィンガープリントを表示し、信頼するかどうかを尋ねます。後でキーが変わった場合、接続はブロックされます。変更が正当なものであれば、フォームの **{{transfer.form.forgetIdentity}}** を使います。
- **FTPS**: 証明書は通常どおり検証されます。信頼されていない場合(たとえば自己署名)、アプリは証明書の詳細を表示し、その特定の証明書を受け入れることができます。証明書が変わった場合、接続はブロックされます。
- **FTP** には暗号化がありません。ユーザー名、パスワード、ファイルが平文で送信されます。フォームで警告が表示され、各セッションの最初の接続時には、アプリが確認を求めます。SFTP または FTPS を使うことをお勧めします。

**{{menu.transfer.connect}}** は現在の接続に接続し(または一覧を表示し)、**{{menu.transfer.disconnect}}** は接続を終了します。アイドル状態の接続は数分後に自動的に閉じ、次の操作で再び開きます。

### 参照、アップロード、ダウンロード

接続すると、サイドバー領域にリモートフォルダーが表示されます。ダブルクリックでフォルダーを開きます。右クリックメニューには、編集用に開く、ダウンロード、名前の変更、削除があります(削除は確認が表示されます)。タイトルのボタンで、フォルダーの作成や、表示中のフォルダーへのファイルのアップロードができます。

![左にコンピューター、右にサーバー、下にキューを表示する転送マネージャー](img/s34-transfer-manager.png)

**{{menu.transfer.manager}}** は、**{{transfer.manager.local}}** と **{{transfer.manager.remote}}** を並べて表示します。ファイルまたはフォルダーを選択し(複数選択は Ctrl+クリック)、**{{transfer.manager.send}}** または **{{transfer.manager.receive}}** を使います。メニューには **{{menu.transfer.uploadCurrent}}**、**{{menu.transfer.uploadFiles}}**、**{{menu.transfer.downloadFiles}}** もあり、タブの右クリックメニューには **{{transfer.doc.uploadTo}}** / **{{transfer.doc.uploadToLast}}** があります。

転送はキューに入り、進行状況、速度、各転送のキャンセルボタンが表示されます。1 つをキャンセルしても、他の転送や参照は止まりません。転送先がすでに存在する場合は、置き換える前にアプリが確認します。ダウンロードは一時ファイルに書き込まれ、完了したときに最終的な名前が付きます。**{{menu.transfer.settings}}** では、同時に実行する転送の数、一覧に残す完了済みの転送の数、アイドル状態の接続を閉じるまでの分数を設定します。

### サーバー上のファイルの編集

**{{transfer.remote.openEdit}}**(またはファイルのダブルクリック)は、作業用コピーをダウンロードして、エディターで開きます。ステータスバーにはサーバーとリモートのパスが表示されます。**保存はお使いのコンピューターにのみ書き込まれます**。**{{transfer.doc.publish}}**(ステータスバー、タブまたはエディターの右クリックメニュー、あるいは **{{menu.transfer.uploadCurrent}}**)を使うまで、ステータスバーには **{{transfer.remoteEdit.unpublished}}** と表示されます。公開の前に、アプリは、ファイルを開いてからサーバー上で変更されていないかを確認します。変更されていた場合は、**{{transfer.conflict.compare}}**、**{{transfer.conflict.download}}**、**{{transfer.conflict.overwrite}}** から選びます。**{{transfer.doc.refresh}}** と **{{transfer.doc.compare}}** も、タブの右クリックメニューにあります。

## 14. アカウントとクラウドファイル

![初回アクセス: サーバーアドレス](img/s16a-account-server.png)

アカウントがあれば、ファイルをクラウドに保存し、他のコンピューターで開けます。**{{menu.preferences}}** メニューを開きます。

1. **サーバーアドレス:** 初回は、会社または管理者から提供されたアドレスを入力します。`https://` で始まります。
2. **アカウントの作成:** **{{account.link.register}}** をクリックします。アプリは、同じ言語で、Web サイトのクラウドプランのページを開きます。プラン(Gratuito または有料)を選び、メールアドレス、名前、10 文字以上のパスワードを入力します。アカウントはアプリ内では作成されません。

![サインイン画面](img/s16-account-login.png)

3. **サインイン:** メールアドレスとパスワードを使います。パスワードを忘れた場合は **{{account.link.forgot}}** をクリックします。メールでコードが届き、新しいパスワードを設定できます。

![ユーザープロフィール](img/s18-account-profile.png)

4. **プロフィール:** **{{menu.preferences}}** でプロフィールを開くと、名前の変更、パスワードの変更、サインアウトができます。パスワードを変更すると、他のコンピューターは再度サインインする必要があります。

![クラウド上のファイル一覧](img/s17-cloud-open.png)

5. **クラウドに保存:** **{{menu.file}} → {{menu.file.saveCloud}}**。パスを選びます(例: `work/minutes.md`)。
6. **クラウドから開く:** **{{menu.file}} → {{menu.file.openCloud}}**(Ctrl+Shift+O)。上部には、保存しているファイルの数、合計サイズ、プランの上限が表示されます。ファイルは、サイドバーと同じようにフォルダーごとに整理され、バージョン、サイズ、最終更新日が灰色で表示されます。ファイルをダブルクリックすると開きます。ファイルやフォルダーを別のフォルダー(または **{{cloud.root}}**)にドラッグでき、サイドバーと同様に、右クリックで **{{sidebar.rename}}**、**{{sidebar.folderColor}}**、**{{common.delete}}** ができます。クラウドから開いたドキュメントでは、**Ctrl+S** でクラウドに保存し直します。

前回の同期以降にクラウド上でファイルが変更されている場合、アプリは警告し、上書きするかどうかを尋ねます。各ファイルは最大 10 MB です。システムに資格情報のコンテナーがない場合、アプリを開くたびにサインインが必要になることが警告されます。

サインインしている間、ステータスバーのクラウドアイコンの左に、保存しているファイルの数と使用しているクラウドの容量が、小数点以下 2 桁の MB で表示されます(例: `Files: 3   Storage: 1.25 MB`)。各値は、プランの上限の 90% でオレンジ色、100% で赤色になります。ファイル数の上限に達すると、クラウドは新しいファイルを受け付けません。容量の上限に達すると、新しいファイルと、使用容量が増える変更を受け付けません。その場合は **{{cloud.limit.title}}** メッセージが表示され、何も保存されません。大きくならない更新は引き続き可能で、ファイルを削除するとプランの空きが増えます。この値は、クラウド上のすべてのファイルと、別のコンピューターで続きの作業ができるように保持されている未保存ドキュメントのテキストの合計です。値は保存や削除のたびに変わります。変更なしでクラウドから開いたファイルは、追加の容量を使いません。保持されるのは未保存のテキストだけです。

同じドキュメントが 2 台のコンピューターで同期前に変更された場合、各コンピューターは自分のテキストを保持し、もう一方のバージョンは、名前に「(conflict – other computer)」が付いた新しいタブで開くため、何も失われません。

## 15. 言語

![設定 → Meu Editor de Arquivos の言語 サブメニュー](img/s08-language-menu.png)

このアプリケーションは、**ドイツ語、スペイン語、フランス語、英語、ポルトガル語(ブラジル)、ポルトガル語(ポルトガル)** で利用できます。システムの言語で開き、翻訳がない場合は英語で開きます。切り替えるには、**{{menu.preferences}} → {{menu.prefs.language}}** を使います。言語はアルファベット順に並び、現在の言語にチェックが付きます。変更はすぐに反映され、次回のために保存されます。このマニュアルは、現在使用中の言語で開きます。

### 新しい言語のインストール

![言語ウィンドウ](img/s70-languages.png)

その他の言語は、アプリの Web サイトからダウンロードできます。**{{menu.preferences}} → {{menu.prefs.language}} → {{menu.prefs.installLanguage}}** の **{{languages.title}}** ウィンドウに、インストール済みの言語と Web サイトで入手できる言語が一覧表示されます。**{{languages.install}}** はパックをダウンロードし、整合性を確認して、インターフェイスを新しい言語に切り替えます。Web サイトにより新しいバージョンがある場合は **{{languages.update}}** が表示されます。各パックには、インターフェイスのテキストと翻訳されたマニュアルが含まれます。**{{languages.uninstall}}** はパックを削除します。使用中だった場合、アプリはシステムの言語に戻り、その翻訳がなければ英語に戻ります。パックに含まれないテキストは、そのパックの基準言語(通常は英語)で表示されます。

## 16. 設定

![設定メニュー](img/s28-menu-preferences.png)

**{{menu.preferences}}** メニューには、アプリの設定とクラウドアカウントがまとめられています。変更はすべてすぐに反映され、次回のために保存されます。

### 環境設定

![環境設定ウィンドウ](img/s29-preferences.png)

**{{menu.preferences}} → {{menu.prefs.preferences}}** では次の設定ができます。

- **{{prefs.language}}:** アプリの言語(**{{menu.preferences}} → {{menu.prefs.language}}** と同じです)。
- **{{prefs.statusBar}}:** **{{prefs.statusBar.hide}}** をオンにすると、ステータスバーを非表示にします(**{{menu.view}} → {{menu.view.statusBar}}** と同じです)。
- **{{prefs.iconColor}}:** ツールバーのアイコンの色。
- **{{prefs.dir}}:** 「開く」と「保存」のウィンドウが最初に表示するフォルダー。**{{prefs.dir.document}}** は現在のドキュメントのフォルダー、**{{prefs.dir.remember}}** は最後に使ったフォルダー、**{{prefs.dir.custom}}** は **{{prefs.dir.choose}}** で選んだフォルダーを常に使います。
- **{{prefs.recent}}:** 最近使ったファイルに表示するファイルの数(0 〜 20)。
- **{{prefs.autocomplete}}:** オフにすると、コードエディターは単語の候補表示や入力の補完を行いません。

### スタイル設定

![スタイル設定ウィンドウ](img/s30-styles.png)

**{{menu.preferences}} → {{menu.prefs.styles}}** では、エディターの文字色と背景色(48 色、またはライトテーマ / ダークテーマに従う **{{styles.default}}**)、フォント(コンピューターにインストールされているもの)、フォントサイズ(8 〜 28)、タブの色(未選択と選択中)を選びます。サンプルボックスに結果が表示されます。**{{styles.reset}}** で、すべて元に戻ります。

### キーボードショートカットのマッパー

![キーボードショートカットのマッパーウィンドウ](img/s31-keymap.png)

**{{menu.preferences}} → {{menu.prefs.keymap}}** には、ショートカットを割り当てられるすべてのコマンドが、まだ割り当てのないものも含めて一覧表示されます。

1. 検索ボックスで、名前またはショートカットからコマンドを探します。
2. ショートカット(または **{{keymap.none}}**)をクリックして、新しいキーを押します。**Esc** でキャンセルします。
3. そのキーがすでに別のコマンドに割り当てられている場合は、アプリが警告します。**{{keymap.replace}}** で、ショートカットがこのコマンドに移ります。

**×** はショートカットを削除し、円形の矢印は既定のショートカットに戻します。**{{keymap.resetAll}}** は、すべての変更を元に戻します。メニュー、ツールバーのヒント、ショートカットのウィンドウには、常に使用中のショートカットが表示されます。

## 17. キーボードショートカット

![キーボードショートカットのウィンドウ](img/s14-shortcuts.png)

アプリ内で一覧を表示するには、**{{menu.help}} → {{menu.help.shortcuts}}** を開きます。ショートカットを変更するには、**{{menu.preferences}} → {{menu.prefs.keymap}}** を使います。既定のショートカットは次のとおりです。

{{shortcuts}}

## 18. よくある質問

**保存せずにアプリを閉じてしまいました。テキストは失われましたか?**
いいえ。未保存のテキストは自動的に保持され、アプリを再び開くと戻ります。

**Markdown が書式付きで開き、入力できないのはなぜですか?**
それは閲覧モードです。**{{toolbar.editText}}**(または Ctrl+Shift+E)をクリックして編集してください。

**JSON にエラーが表示されますが、他のプログラムでは開けます。**
ビューアーは厳密な JSON 標準に従います。末尾のカンマ、コメント、シングルクォートは受け付けません。エラーのボタンを使うと、問題の箇所に直接移動できます。

**ファイルが大きくて開けません。**
上限は 1 ファイルあたり 50 MB です。

**サインインできない、またはクラウドに保存できません。**
サーバーアドレスとインターネット接続を確認してください。セッションの有効期限が切れたというメッセージが表示された場合は、再度サインインしてください。

**アプリケーションのバージョンはどこで確認できますか?**
**{{menu.help}} → {{menu.help.about}}** です。

## 19. バージョン情報とサポート

![バージョン情報ウィンドウ](img/s15-about.png)

![ヘルプメニュー](img/s19-menu-help.png)

**Meu Editor de Arquivos** は Diego Mendes Rodrigues によって開発されました。ヘルプメニューの **{{menu.help.support}}** 項目は、このバージョンではまだ利用できません。
