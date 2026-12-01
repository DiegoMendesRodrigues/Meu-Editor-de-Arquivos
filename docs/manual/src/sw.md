# Meu Editor de Arquivos — Mwongozo wa Mtumiaji

Toleo {{version}}

## 1. Karibu

**Meu Editor de Arquivos** ni kihariri chepesi kwa kila mtu anayefanya kazi na maandishi, madokezo, skripti, faili za usanidi, kumbukumbu (logs) na msimbo. Kinafanya kazi kwenye Windows 11, Debian 12 na 13, na Ubuntu 22.04 au mpya zaidi, na **hakihitaji muunganisho wa intaneti** kwa uhariri.

Utakachopata ndani yake:

- vichupo vya faili kadhaa kwa wakati mmoja, vyenye urejeshaji wa kiotomatiki wa ulichoandika;
- Markdown inayofunguka **ikiwa imeumbizwa**, pamoja na kitufe cha kuhariri maandishi;
- **kitazamaji cha JSON** ambapo unaweza kufungua na kufunga sehemu za faili;
- kutafuta na kubadilisha katika faili moja au katika folda nzima;
- rangi za sintaksia kwa lugha kadhaa, vijisehemu (snippets) na makro;
- akaunti ya mtumiaji ya kuhifadhi faili kwenye wingu na kuzifungua kwenye kompyuta nyingine;
- kiolesura katika lugha sita.

## 2. Kuifahamu skrini

![Skrini kuu yenye folda iliyofunguliwa na hati ya Markdown](img/s01-main.png)

1. **Upau wa menyu** (juu): {{menu.file}}, {{menu.edit}}, {{menu.search}}, {{menu.view}}, {{menu.encoding}}, {{menu.language}}, {{menu.tools}}, {{menu.preferences}} na {{menu.help}}.
2. **Upau wa juu**: chini ya menyu, wenye amri za programu. Kwa chaguo-msingi ni **{{menu.view.topBarRibbon}}**, wenye vichupo; chaguo jingine ni upau **{{menu.view.topBarSimple}}**, unaoonyesha aikoni zinazofaa aina ya hati iliyofunguliwa (tazama sehemu iliyo hapa chini). Upau unaweza kufichwa kwenye **{{menu.view}} → {{menu.view.toolbar}}**. Upande wa kulia kuna kitufe kinachobadilisha kati ya kutazama na kuhariri.
3. **Utepe wa pembeni** (kushoto): juu yake, orodha huchagua eneo la programu linaloonyeshwa — **{{sidebar.area.files}}** (hati zilizofunguliwa, kichunguzi cha folda iliyofunguliwa na, ukiwa na akaunti, wingu), **{{sidebar.area.api}}**, **{{sidebar.area.git}}** na **{{sidebar.area.transfer}}** — na mshale ulio kando yake huficha utepe wa pembeni. Utepe ukiwa umefichwa, mshale ulio ukingoni kushoto huuonyesha tena; **Ctrl+Shift+B** hufanya vivyo hivyo.
4. **Vichupo**: kila hati ina kichupo chake. Nukta (●) kando ya jina inamaanisha kuna mabadiliko ambayo bado hayajaandikwa kwenye faili. **Ctrl+Tab** huenda kwenye kichupo kinachofuata na **Ctrl+Shift+Tab** hurudi kwenye kilichotangulia.
5. **Eneo la uhariri**: mahali unaposoma na kuandika.
6. **Paneli ya chini**: huonyesha matokeo ya kutafuta ndani ya faili. Hufunguka yenyewe unapotumia utafutaji.
7. **Upau wa hali** (chini): mstari na safuwima ya kielekezi, ukubwa wa faili, usimbaji, aina ya mwisho wa mstari na lugha ya hati.

### Upau wa juu: utepe wa amri au upau rahisi

![Utepe wa amri kwenye kichupo cha {{ribbon.tab.home}}, ukiwa na kikundi cha uumbizaji cha hati ya Markdown](img/s39-ribbon.png)

**{{menu.view.topBarRibbon}}** hukusanya karibu kila kipengele cha programu katika vichupo: **{{ribbon.tab.home}}**, **{{ribbon.tab.insert}}**, **{{ribbon.tab.edit}}**, **{{ribbon.tab.search}}**, **{{ribbon.tab.view}}**, **{{ribbon.tab.data}}**, **{{ribbon.tab.code}}** na **{{ribbon.tab.integrations}}**. Kila kichupo kina vikundi vyenye jina lao chini; vitufe vikubwa ndivyo vinavyotumika zaidi, na vitufe vyenye mshale hufungua orodha. Elea juu ya kitufe ili kuona jina lake kamili na njia ya mkato.

Baadhi ya vichupo huonekana tu vinapohusu hati inayotumika na huangaziwa kwa rangi ya samawati: **{{ribbon.tab.markdown}}**, **{{ribbon.tab.json}}**, **{{ribbon.tab.csv}}**, **{{ribbon.tab.api}}**, **{{ribbon.tab.hex}}**, **{{ribbon.tab.html}}** na **{{ribbon.tab.remote}}** (faili iliyofunguliwa kutoka seva ya Uhamishaji).

![Kichupo cha muktadha cha {{ribbon.tab.csv}} cha utepe wa amri](img/s40-ribbon-csv.png)

Kwenye kichupo cha **{{ribbon.tab.api}}**, **{{apiRun.send}}**, **{{apiRun.cancel}}** na **{{apiRun.code}}** hufanya kazi kwenye ombi, muunganisho wa WebSocket au simu ya gRPC iliyofunguliwa, kama Ctrl+Enter na Esc kwenye skrini yake (kwenye WebSocket, {{apiRun.send}} huunganisha na, ukishaunganishwa, hutuma ujumbe; {{apiRun.cancel}} hukata muunganisho). Menyu hufuata sheria zilezile za upau: kinachopatikana kwenye moja hakipatikani kwenye nyingine endapo hakipatikani.

Baadhi ya maeneo hupatikana tu yanapohusu hati: **{{ribbon.group.html}}** (kwenye {{ribbon.tab.insert}}) katika HTML pekee; **{{ribbon.group.align}}** katika maandishi, msimbo, usanidi, SQL, CSV, LaTeX na Markdown; kwenye **{{ribbon.group.bookmarks}}**, ni **{{menu.bookmarks.toggle}}** pekee mpaka kuwe na alamisho; **{{ribbon.group.symbols}}** katika lugha zenye alama (vitendakazi, madarasa...) pekee; **{{ribbon.group.json}}** na **{{ribbon.group.xml}}** (kwenye {{ribbon.tab.data}}) katika hati za JSON na XML pekee, au katika maandishi ambayo yaliyomo yanafanana na JSON au XML (faili la .txt linaloanza na { au [, au na <).

Kwenye madirisha membamba utepe hupungua hatua kwa hatua: vitufe vidogo hupoteza maandishi yake, kisha vitufe vikubwa huwa vidogo na, mwishowe, vikundi vya kulia hugeuka kuwa kitufe chenye orodha ya amri. Ili kuokoa nafasi, bofya mara mbili kichupo, bonyeza **Ctrl+F1** au tumia mshale ulio kona ya kulia: utepe hukunjwa hadi vichupo pekee, na kubofya kichupo hufungua paneli juu ya kihariri. Chaguo lako hukumbukwa.

Kwenye **{{menu.view}} → {{menu.view.topBar}}** (au kwenye **{{menu.preferences}} → {{prefs.title}}**) unaweza kubadilisha hadi upau **{{menu.view.topBarSimple}}**: aikoni pekee, kwenye mstari mmoja. Daima huanza na mpya, fungua, hifadhi, hifadhi zote, tendua, rudia, tafuta na badilisha, kisha aikoni za aina ya hati iliyofunguliwa: uumbizaji wa Markdown, zana za JSON, zana za CSV, zana za msimbo, XML, HTML na kadhalika. Kinachotoshea kwenye dirisha huenda kwenye kitufe cha **⋯** ({{bar.more}}).

![Upau rahisi wenye aikoni za hati ya Markdown](img/s41-simple-bar.png)

Kwenye **{{menu.view}} → {{menu.view.topBar}} → {{menu.view.customizeBar}}** unachagua aikoni za kila aina ya hati: chagua aina, ongeza au ondoa aikoni kwa mishale, badilisha mpangilio na ongeza vitenganishi. **{{customizeBar.restore}}** hurudisha orodha ya awali ya aina hiyo.

![Dirisha la {{customizeBar.title}}](img/s42-customize-bar.png)

## 3. Kuunda na kufungua faili

![Kitufe cha Mpya chenye mshale unaoorodhesha aina za hati](img/s02-new-menu.png)

- **Hati mpya:** bofya **{{toolbar.new}}** au bonyeza **Ctrl+N**. Hati mpya ni Markdown (.md). Bofya **mshale ulio kando ya kitufe** ili kuunda aina nyingine: zinazotumika zaidi ziko kwenye menyu yenyewe na nyingine kwenye sehemu za {{newGroup.code}}, {{newGroup.scripts}}, {{newGroup.web}} na {{newGroup.data}}. Menyu ya **{{menu.file}}** ina chaguo zilezile: **{{menu.file.newMd}}**, **{{menu.file.newTxt}}** na menyu ndogo za **New - {{newGroup.code}}**, **New - {{newGroup.scripts}}**, **New - {{newGroup.web}}**, **New - {{newGroup.data}}** na **New - {{newGroup.api}}**.
- **Fungua faili:** **{{menu.file}} → {{menu.file.open}}** au **Ctrl+O**. Unaweza kuchagua faili kadhaa kwa wakati mmoja. Kikomo ni MB 50 kwa faili.
- **Fungua folda:** **{{menu.file}} → {{menu.file.openFolder}}** au **Ctrl+Shift+K**. Folda huonekana kwenye kichunguzi kilicho kwenye utepe wa pembeni, na kubofya faili huifungua. Tumia **{{menu.file.closeFolder}}** kuifunga.
- **Faili za hivi karibuni:** **{{menu.file}} → {{menu.file.recent}}**, chini ya **{{menu.file.open}}**, huorodhesha faili ulizotumia mwisho (idadi huwekwa kwenye **{{menu.preferences}} → {{menu.prefs.preferences}}**). Bofya moja ili kuifungua tena; **{{sidebar.clearList}}** hufuta orodha.

![Menyu ndogo ya Faili → Faili za hivi karibuni](img/s36-menu-recent.png)

Programu nyingine ikibadilisha faili uliyoifungua, programu huipakia upya yenyewe. Ikiwa una mabadiliko yako kwenye hati hiyo ambayo bado hayajahifadhiwa, hukuuliza kwanza. Faili ikifutwa au kuhamishwa, jina la kichupo hubadilika kuwa jekundu na kuvuka mstari.

![Menyu ya Faili](img/s07-menu-file.png)

### Kupanga kutoka kwenye utepe wa pembeni

Bofya kulia folda au faili kwenye utepe wa pembeni, kwenye kompyuta au kwenye wingu:

- **{{sidebar.rename}}** (folda na faili): hufungua dirisha la **{{rename.folderTitle}}** au **{{rename.fileTitle}}** lenye jina la sasa. Andika jina jipya na ubofye **{{rename.submit}}**. Jina haliwezi kuwa tupu wala kuwa na `\ / : * ? " < > |`. Vichupo vilivyofunguliwa vya faili hiyo, au vya faili zilizo ndani ya folda, hubadilika kuwa jina jipya.
- **{{sidebar.folderColor}}** (folda): hufungua dirisha la **{{folderColor.title}}** lenye rangi kumi na mbili, na ya sasa ikiwa imechaguliwa. Chagua nyingine na ubofye **{{folderColor.submit}}**. Rangi huhifadhiwa kwenye kompyuta hii.
- **{{common.delete}}** (folda): inapatikana tu folda ikiwa tupu.

Folda iliyofunguliwa kwenye kichunguzi haiwezi kubadilishwa jina wala kufutwa kutoka hapa.

Kila faili ina aikoni ya aina yake: hati (.md, .txt, .tex), kumbukumbu (logs), programu, skripti, wavuti, data na usanidi (sehemu zilezile za kitufe cha **+**) na aikoni ya jumla kwa nyingine.

Utepe wa pembeni huonyesha eneo moja la programu kwa wakati: lichague kwenye orodha ya juu (**{{sidebar.area.files}}**, **{{sidebar.area.api}}**, **{{sidebar.area.git}}** na, baada ya matumizi ya kwanza, **{{sidebar.area.transfer}}**). Chaguo lako huhifadhiwa kwenye kompyuta hii, na amri za **{{menu.tools}}** (Kiteja cha API, Git, Uhamishaji) hubadilisha eneo kwa ajili yako. Sehemu za kila eneo ({{sidebar.openDocs}}, {{sidebar.explorer}}, sehemu za Kiteja cha API na nyingine) zina pembetatu upande wa kushoto wa jina: ibofye, au bofya jina, ili kupanua au kukunja sehemu. Ili kubadilisha mpangilio, buruta jina la sehemu juu au chini (kwa kibodi, Alt+↑ na Alt+↓ jina likiwa limelengwa). Mpangilio na sehemu zilizokunjwa huhifadhiwa kwenye kompyuta hii. Ili kuondoa sehemu kwenye utepe wa pembeni, bofya X iliyo kulia kwa jina lake, au iondolee alama kwenye **{{menu.view}} → {{menu.view.sidebarAreas}}**, kwenye menyu ndogo ya eneo; ichague tena ili kuirudisha mahali ilipokuwa.

![Menyu ndogo ya Tazama → Maeneo ya utepe wa pembeni, yenye sehemu za eneo la Faili](img/s35-sidebar-areas.png)

## 4. Kuhifadhi na hati za muda

- **{{menu.file.save}}** (**Ctrl+S**) huandika hati kwenye faili yake. Kwa hati mpya, programu huuliza jina na mahali.
- **{{menu.file.saveAs}}** (**Ctrl+Alt+S**) huandika nakala chini ya jina lingine au mahali pengine.
- **{{menu.file.saveAll}}** (**Ctrl+Shift+S**) huandika kila hati yenye mabadiliko.
- **{{menu.file.reopenClosed}}** (**Ctrl+Shift+T**) hufungua tena faili ya mwisho uliyoifunga kwa Ctrl+W.

**Hupotezi ulichoandika.** Sekunde chache baada ya kila badiliko, programu huhifadhi kiotomatiki hati zote zilizofunguliwa, ikiwemo zile ambazo hazijawahi kuhifadhiwa. Hili hufanya kazi ukihifadhi au usipohifadhi.

Unapo **funga programu**, haiulizi chochote wala haitupi chochote. Utakapoifungua tena, vichupo vyako, folda na maandishi ambayo hayajahifadhiwa hurudi kama yalivyokuwa. Hifadhi wakati wowote unapotaka kuandika kwenye faili halisi.

Unapo **funga kichupo** chenye mabadiliko, programu huuliza kama ihifadhi, isihifadhi au ighairi. Maelezo mawili: historia ya kutendua (Ctrl+Z) haihifadhiwi kati ya vipindi, na urejeshaji wa kiotomatiki huhifadhi hadi MB 100 za maandishi ambayo hayajahifadhiwa.

### Kuchapisha

**{{menu.file}} → {{menu.file.print}}** (**Ctrl+P**) hufungua dirisha la kuchapisha la mfumo, ambapo unachagua printa (au PDF), kurasa, mwelekeo na pambizo. Hati ya Markdown kwenye mwonekano ulioumbizwa huchapishwa ikiwa imeumbizwa, kama inavyoonekana kwenye skrini; hati nyingine, na Markdown katika hali ya kuhariri maandishi, huchapishwa zikiwa na uangaziaji wa sintaksia na nambari za mistari. Uchapishaji daima hutumia mandhari meupe, jina la faili juu ya ukurasa wa kwanza na nambari ya ukurasa chini (kwa mfano, 2 / 5).

### Kuhamisha nje (Export)

**{{menu.file}} → {{menu.file.export}}** huhifadhi hati katika umbizo lingine: **{{menu.export.html}}**, **{{menu.export.rtf}}** (hufunguka kwenye Word na LibreOffice), **{{menu.export.pdf}}** na **{{menu.export.txt}}**. Kwenye dirisha, chagua kama unataka **{{export.syntax}}** na **{{export.lineNumbers}}**; Markdown kwenye mwonekano ulioumbizwa huhamishwa ikiwa imeumbizwa. **{{menu.export.copyHtml}}** hunakili maandishi yenye rangi ili uyabandike kwenye barua pepe au hati. Kuhamisha nje daima hutumia mandhari meupe na hakuhitaji intaneti.

## 5. Kuhariri maandishi

![Herufi zisizoonekana: nafasi, tabu na miisho ya mistari](img/s11-invisibles.png)

Amri za uhariri ziko kwenye **{{menu.edit}}** na chaguo za mwonekano ziko kwenye **{{menu.view}}**.

- **Tendua na rudia:** Ctrl+Z na Ctrl+Y.
- **Tafuta na badilisha** kwenye hati: Ctrl+F na Ctrl+H. Ili kuruka hadi mstari, tumia Ctrl+G.
- **Vielekezi vingi:** shikilia Ctrl na ubofye popote unapotaka kielekezi kingine.
- **{{menu.edit.columnSelection}}:** shikilia Shift+Ctrl na uburute kipanya ili kuhariri mistari kadhaa kwenye safuwima ileile.
- **Mistari:** Ctrl+D hunakili mstari (au uteuzi); Ctrl+L hufuta mstari; Ctrl+Shift+↑ na Ctrl+Shift+↓ (au Alt+↑ na Alt+↓) husogeza mstari; Ctrl+Q (au Ctrl+/) huweka au huondoa maoni kwenye mstari au kizuizi; Tab na Shift+Tab huongeza na kupunguza mkato wa ndani.
- **Herufi kubwa na ndogo:** Ctrl+U hubadilisha uteuzi kuwa herufi ndogo na Ctrl+Shift+U kuwa HERUFI KUBWA.
- **Ukubwa wa maandishi:** Ctrl + gurudumu la kipanya (au Ctrl++ na Ctrl+-) hukuza au hupunguza maandishi.
- **{{menu.edit.lines}}:** {{menu.edit.splitLines}} (Ctrl+I, hukunja mistari mirefu kwenye safuwima 80; kwenye Markdown, Ctrl+I bado ni italiki), {{menu.edit.joinLines}} (Ctrl+J), {{menu.edit.moveLineUp}} (Ctrl+Shift+↑), {{menu.edit.moveLineDown}} (Ctrl+Shift+↓), {{menu.edit.insertLineAbove}} (Ctrl+Alt+Enter), {{menu.edit.insertLineBelow}} (Ctrl+Alt+Shift+Enter), {{menu.edit.sortAsc}} (F9), {{menu.edit.sortDesc}} (Shift+F9), {{menu.edit.removeDuplicates}} (Alt+Shift+D), {{menu.edit.removeEmpty}} (Alt+Shift+L), {{menu.edit.removeEmptyBlank}} na {{menu.edit.trimWhitespace}}. Bila uteuzi, kuondoa mistari mitupu hutumika kwa hati nzima.
- **{{menu.edit.indentation}}:** {{menu.edit.indentSpaces}} na ukubwa wa tabu (safuwima 2, 4 au 8).
- **{{menu.view.invisibles}} (Alt+Shift+V):** huonyesha nafasi (·), tabu (→) na mwisho wa kila mstari (¶). Ni nzuri kwa kutafuta nafasi zilizopotea.
- **{{menu.view.wordWrap}}** (Alt+Z) na **{{menu.view.foldAll}} / {{menu.view.unfoldAll}}** hukusaidia kusoma faili ndefu.
- **{{menu.view.toolbar}}**, **{{menu.view.statusBar}}** na **{{menu.view.minimap}}** huonyesha au huficha upau wa zana, upau wa hali na ramani ndogo (mwonekano uliopunguzwa wa hati ulio upande wa kulia wa kihariri). Chaguo lako hukumbukwa.
- **Ukubwa wa fonti:** Ctrl++ huikuza, Ctrl+- huipunguza na Ctrl+0 hurudisha chaguo-msingi.
- **Mkato wa ndani:** kwenye **{{menu.edit}}**, chagua kati ya nafasi na tabu na ukubwa (safuwima 2, 4 au 8).
- **{{menu.view.fullScreen}}** (F11, kwenye **{{menu.view}}**): huonyesha hati pekee, ikijaza skrini nzima. Bonyeza F11 tena, au bofya kitufe kilicho kona ya juu kulia, ili kutoka.
- **{{menu.view.toggleTheme}}** (kwenye **{{menu.preferences}}**, chini ya **{{menu.prefs.styles}}**): hubadilisha kati ya hali ya mwanga na ya giza. Hadi uchague, programu hufuata mandhari ya mfumo wa uendeshaji; chaguo lako hukumbukwa kwa mara inayofuata.

Mapendeleo yako ya mwonekano hukumbukwa kwa mara inayofuata. Maandishi ya kihariri chenyewe, kama kisanduku cha kutafuta (Ctrl+F) na paleti ya amri (F1), huonekana kwa Kiingereza.

![Programu katika hali ya giza](img/s22-dark-mode.png)

### Herufi kubwa/ndogo, nafasi na miisho ya mistari

![Menyu ya Hariri ikiwa na menyu ndogo ya Badilisha herufi kuwa imefunguliwa](img/s20-menu-edit.png)

Mwishoni mwa menyu ya **{{menu.edit}}** kuna menyu ndogo tatu:

- **{{menu.edit.eol}}:** hubadilisha miisho ya mistari ya hati kuwa umbizo la Windows (CRLF), Unix (LF) au Mac (CR). Ubadilishaji huiweka alama hati kuwa imebadilika; hifadhi tu ili utekelezwe.
- **{{menu.edit.case}}:** ukiwa na maandishi yaliyochaguliwa, chagua {{menu.edit.caseUpper}} (Ctrl+Shift+U), {{menu.edit.caseLower}} (Ctrl+U), {{menu.edit.caseTitle}} (Alt+U, herufi kubwa mwanzoni mwa kila neno), {{menu.edit.caseSentence}} (Ctrl+Alt+U, herufi ya kwanza ya kila sentensi pekee huwa kubwa) au matoleo ya "mchanganyiko", {{menu.edit.caseTitleBlend}} (Alt+Shift+U) na {{menu.edit.caseSentenceBlend}} (Ctrl+Alt+Shift+U), ambayo hufanya herufi za mwanzo tu kuwa kubwa na kuacha herufi nyingine kama zilivyo (vifupisho kama API hubaki kwa herufi kubwa).
- **{{menu.edit.spaces}}:** {{menu.edit.trimRight}}, {{menu.edit.trimLeft}} na {{menu.edit.trimBoth}} (Alt+Shift+T) hutumika kwa mstari wa kielekezi (au kwa mistari iliyochaguliwa). {{menu.edit.collapseSpaces}} (Alt+Shift+W) hubadilisha nafasi mbili au zaidi mfululizo kuwa nafasi moja katika hati nzima, bila kugusa mkato wa ndani mwanzoni mwa mistari.

### MD5, SHA-1, SHA-256 na SHA-512

![Dirisha linalozalisha SHA-256 ya maandishi](img/s21-hash.png)

Kwenye **{{menu.tools}} → {{menu.tools.hashSubmenu}}**, kila algoriti ina chaguo mbili:

- **{{menu.tools.hashGenerate}}:** hufungua dirisha; andika au bandika maandishi na matokeo huonekana mara moja, chini yake. **{{hash.copy}}** huweka matokeo kwenye ubao wa kunakili.
- **{{menu.tools.hashSelection}}:** hukokotoa matokeo kutoka kwa maandishi yaliyochaguliwa kwenye hati na kuyaweka kwenye ubao wa kunakili, tayari kubandikwa. Arifa huonekana kwenye upau wa hali.

### Uteuzi na safuwima

Kwenye **{{menu.edit}} → {{menu.edit.selectionColumns}}**:

- **{{menu.edit.columnEditor}}** (**Ctrl+Alt+K**) hufanya kazi kwenye kizuizi cha mstatili kilichochaguliwa (kwa **Alt+Shift** na kipanya, au **Alt+Shift+C**): huingiza au hubadilisha maandishi kwenye kila mstari, hufuta kizuizi, huongeza kiambishi awali au tamati, na huhesabu mistari kwa thamani ya kuanzia, hatua na sifuri za mwanzo.
- **{{menu.edit.splitSelection}}** huweka kielekezi kwenye kila mstari wa uteuzi; **{{menu.edit.cursorAbove}}** na **{{menu.edit.cursorBelow}}** huongeza vielekezi.
- **{{menu.edit.selectOccurrences}}** na **{{menu.edit.nextOccurrence}}** huchagua matukio mengine ya neno, ili uyahariri yote kwa wakati mmoja.

### Mpangilio na vitenganishi

**{{menu.edit}} → {{menu.edit.alignment}}** hupanga mistari iliyochaguliwa katika safu: **{{menu.align.equals}}** hupanga migawo (`=`, `+=`, `:=`) bila kuichanganya na ulinganisho; **{{menu.align.separator}}** hutumia tukio la kwanza la herufi unayochagua; **{{menu.align.delimiters}}** hujenga safuwima kwenye kila tukio, kama jedwali; **{{menu.align.left}}**, **{{menu.align.right}}** na **{{menu.align.remove}}** hukamilisha menyu.

Kwenye **{{menu.edit}} → {{menu.edit.brackets}}**, **{{menu.brackets.match}}** huruka kati ya `(` na `)`, `[` na `]`, `{` na `}`; **{{menu.brackets.selectInside}}** (**Ctrl+Alt+B**) huchagua kilicho kati yake; **{{menu.brackets.remove}}** hufuta jozi iliyo karibu zaidi; na vipengee kama **{{menu.brackets.wrapParentheses}}** huzungushia uteuzi. Vitenganishi vilivyo ndani ya mifuatano ya nukuu na maoni hupuuzwa.

### Ingiza HTML

Kwenye hati za HTML, PHP na violezo (Handlebars, Twig, Razor, Liquid), **{{menu.edit}} → {{menu.edit.html}}** hujenga viungo, picha, majedwali, orodha, vichwa na vipengee vingine kwenye dirisha dogo, tayari vikiwa na mkato wa ndani kama mstari wa sasa. Maandishi yaliyochaguliwa huingia ndani ya kipengee. Anwani za `javascript:` na `vbscript:` hukataliwa.

### Tazama HTML

![Ukurasa wa HTML wenye msimbo upande wa kushoto na hakikisho upande wa kulia](img/s44-html-preview.png)

Hati ya **.html** au **.htm** ikiwa inatumika, **{{menu.view}} → {{menu.view.htmlPreview}}** (**Ctrl+Shift+V**) huonyesha ukurasa kando ya msimbo. Hakikisho hufuata unachoandika (**{{htmlPreview.auto}}**, kwa ucheleweshaji mfupi unaoweza kurekebisha kwenye **{{menu.preferences}} → {{prefs.title}}**); ikiwa imezimwa, paneli husema inapokuwa imepitwa na wakati na **{{menu.view.htmlRefresh}}** huisasisha mara moja. **{{menu.view.htmlSplit}}** hubadilisha kati ya msimbo na ukurasa kando kwa kando na ukurasa pekee. Amri hiyohiyo hufunga hakikisho.

Ukurasa hufanya kazi ukiwa umetengwa na programu. CSS, picha na fonti zenye njia za jamaa hupakiwa kutoka folda ya hati (au kutoka folda iliyofunguliwa kwenye Kichunguzi inayoijumuisha hati); hakuna kinachosomwa nje yake, na upau ulio chini ya paneli huhesabu rasilimali ambazo hazikupatikana au zilizozuiwa. Rasilimali za intaneti huzuiwa: ukurasa unapotumia yoyote, paneli hutoa **{{htmlPreview.allowRemote}}** (picha, mitindo, fonti na media pekee, na hadi utakapofunga hakikisho tu). Hati ambayo bado haijahifadhiwa huonyesha HTML yake yenyewe pekee.

Kwa chaguo-msingi, skripti hazifanyi kazi. **{{menu.view.htmlInteractive}}** huwasha JavaScript ya ukurasa, kukiwa na utepe wa onyo wa kudumu na kitufe cha **{{htmlPreview.backToSafe}}**; hata hivyo ukurasa hauwezi kufikia intaneti, faili zako wala programu. Tumia hali hii kwa kurasa unazoziamini tu.

### Faili kubwa

![Kumbukumbu ya mistari milioni 1 iliyofunguliwa kama faili kubwa, ikiwa na utafutaji kwenye faili nzima](img/s43-large-file.png)

Faili hadi **GB 4** hufunguka bila kugandisha programu:

- **MB 10 hadi 50 — {{large.status.light}}:** hati nzima hubaki kwenye kihariri na inaweza kuhaririwa kawaida; ramani ndogo, ukunjaji, kikagua tahajia na mwonekano ulioumbizwa huzimwa ili kuweka kihariri kiwe chepesi.
- **MB 50 hadi GB 4 — {{large.status.large}}:** maandishi hupakiwa kwa sehemu (MB chache kwa wakati) na kuhaririwa kwenye kihariri kilekile, kukiwa na uangaziaji wa sintaksia, vielekezi vingi na uteuzi wa safuwima. Nambari za mistari ni zile za faili. Kusogeza zaidi ya sehemu iliyopakiwa, kutumia vitufe vya mishale kwenye mstari wa kwanza au wa mwisho, **Ctrl+Home**/**Ctrl+End** au upau wa nafasi ulio kulia hupakia sehemu jirani. Faili inapoorodheshwa (upau wa hali huonyesha maendeleo), ni ya kusoma tu.

Kwenye faili kubwa, **Ctrl+F** na **Ctrl+H** hufungua upau wa **{{large.find.find}}**: inayofuata na iliyotangulia (**Enter**, **Shift+Enter**, **F3**), **{{large.find.all}}** na **{{large.find.replaceAll}}** hupitia faili nzima kwenye kazi tofauti, zikiwa na maendeleo na **{{large.op.cancel}}**. **Ctrl+G** huenda kwenye mstari wowote. Kubadilisha miisho ya mistari, kubadilisha usimbaji, **{{menu.tools.hashSubmenu}} → {{large.hashFile}}** na kuhifadhi pia hutumika kwa faili nzima; **{{menu.edit}} → {{large.undoAll}}** hutendua ubadilishaji au uongofu. Kuhifadhi huandika kwanza faili ya muda kwenye folda ileile kisha ndipo hubadilisha asili; ikiwa programu nyingine ilibadilisha faili, programu huuliza kwanza.

Zana zinazohitaji maandishi yote kwenye kumbukumbu (mwonekano ulioumbizwa, mti wa JSON, linganisha, chapisha, hamisha nje, umbiza na tuma kwenye wingu) hazipatikani kwa faili zaidi ya MB 50. Mabadiliko kwenye faili kubwa hayahifadhiwi kwenye kipindi: wakati wa kufunga, programu huuliza kama iyahifadhi.

### Mwonekano wa heksadesimali

**{{menu.view}} → {{menu.view.hex}}** (**Ctrl+Alt+H**) huonyesha baiti za faili iliyohifadhiwa: ofseti, thamani za heksadesimali na herufi za ASCII. Faili kubwa husomwa kipande kimoja kwa wakati. Andika juu ya thamani ili kuzibadilisha (**Tab** hubadilisha kati ya safuwima za heksadesimali na ASCII), tafuta mfuatano wa baiti au maandishi, na nenda kwenye ofseti. Mabadiliko hufika kwenye diski kwa **{{hex.save}}** tu; ikiwa programu nyingine ilibadilisha faili, programu huuliza kwanza. **{{hex.backToText}}** hurudi kwenye kihariri.

### Linganisha faili

![Matoleo mawili ya faili ya usanidi yakilinganishwa kando kwa kando](img/s32-compare.png)

Kwenye **{{menu.view}} → {{menu.view.compare}} → {{menu.tools.compare}}**, chagua kinachokwenda kila upande: **{{compare.original}}** kushoto na **{{compare.modified}}** kulia. Kila upande unaweza kuwa hati iliyofunguliwa (ikiwa na maandishi yake ya sasa, hata kama hayajahifadhiwa) au faili kutoka kompyuta yako, iliyochaguliwa kwa **{{compare.openFile}}**; ukichagua faili mbili kwa wakati mmoja, kila moja huenda upande mmoja. Faili iliyochaguliwa haifungui kichupo.

Mistari iliyoondolewa huonyeshwa kwa nyekundu na mistari iliyoongezwa kwa kijani, huku sehemu zilizobadilika zikiangaziwa ndani ya mstari. Juu, programu huonyesha tofauti ngapi ilizopata (au kwamba faili zinafanana); mishale ya **{{compare.previous}}** na **{{compare.next}}** husogea kutoka tofauti moja hadi nyingine. **{{compare.swap}}** hubadilisha pande, **{{compare.inline}}** huonyesha kila kitu kwenye paneli moja na **{{compare.ignoreWhitespace}}** huacha kuhesabu mkato wa ndani na nafasi zilizo mwishoni mwa mistari. Ulinganisho ni wa kusoma tu: ili kufanya mabadiliko, hariri hati.

**{{menu.view}} → {{menu.view.compare}}** pia ina **{{menu.compare.withFile}}**, inayolinganisha hati ya sasa na faili kwenye kompyuta yako, na **{{menu.compare.withSaved}}**, inayoonyesha kilichobadilika tangu kuhifadhi kwa mwisho. **{{compare.onlyChanges}}** huficha sehemu zinazofanana. Dirisha likiwa wazi, **Alt+F5** na **Alt+Shift+F5** huenda kwenye tofauti inayofuata na iliyotangulia.

### Terminal

Kwenye **{{menu.tools}} → {{menu.tools.openTerminal}}** (Ctrl+Shift+Y), terminal hufunguka chini ya hati, kwenye folda yako ya nyumbani: PowerShell kwenye Windows na ganda lako (kwa kawaida bash) kwenye Linux. Andika amri na uone matokeo papo hapo; hati hubaki wazi juu, na unaweza kuburuta kigawanyaji kati yake.

- Kila mbofyo hufungua terminal nyingine kwenye kichupo chake (Terminal 1, Terminal 2…). **×** ya kichupo hufunga terminal; amri ya `exit` pia hufanya hivyo.
- Maandishi yakiwa yamechaguliwa kwenye terminal, Ctrl+C huyanakili; bila uteuzi, Ctrl+C husimamisha amri inayoendeshwa. Ctrl+V hubandika.
- Kielekezi kikiwa kwenye terminal, vitufe huenda kwake (Ctrl+W, Ctrl+R…) badala ya njia za mkato za programu.
- Terminal hazirudi mara inayofuata unapofungua programu.

### Konsoli ya SSH/Telnet

Kwenye **{{menu.tools}} → {{menu.tools.sshConsole}}** (Ctrl+Shift+J), konsoli hufunguka chini ya hati ili kufanya kazi kwenye seva za mbali kupitia SSH. Bofya **{{remote.newConnection}}**, weka jina, seva, mlango na mtumiaji kisha uchague uthibitishaji: nenosiri, ufunguo wa faragha (uliochaguliwa kwenye kompyuta, wenye au bila kaulisiri) au wakala wa SSH. Unaweza pia kupita kwenye proksi ya HTTP, SOCKS4 au SOCKS5.

![Konsoli ya SSH yenye kipindi kilichofunguliwa chini ya hati](img/s45-ssh-console.png)

- Kwenye muunganisho wa kwanza kwa seva, programu huonyesha alama ya kidole ya ufunguo wake na kuuliza kama unaiamini; ufunguo ukibadilika baadaye, muunganisho huzuiwa (huenda ni shambulio). Ili kukubali ufunguo mpya kwa makusudi, sahau utambulisho wa zamani kwenye **{{menu.remote.settings}}**.
- Bila nenosiri lililohifadhiwa, huulizwa wakati wa kuunganisha. Tia alama kwenye chaguo la kukumbuka ili kuliweka kwenye hifadhi iliyolindwa ya mfumo; vinginevyo hubaki kwenye kumbukumbu tu hadi programu ifungwe.
- **{{remote.newSession}}** hufungua kipindi kingine kwenye kichupo chake; **{{menu.remote.reconnect}}** hufungua tena kipindi kilichokatika. Kubandika mistari kadhaa huomba uthibitisho kabla ya kutuma.
- **{{menu.remote.toggleLog}}** huandika kinachoonekana kwenye skrini kwenye faili ya ndani (inaweza kuwa na data nyeti, kwa hivyo kuna onyo mara ya kwanza). Folda na muda wa kuhifadhi ziko kwenye mipangilio ya konsoli.
- **{{menu.remote.sftp}}** huunda (au hutumia tena) muunganisho wa SFTP kwenye Uhamishaji wenye maelezo yaleyale na hufungua kidhibiti cha faili cha seva. Faili zilizofunguliwa kupitia humo hutumwa kwa seva wakati wa kuhifadhi (Ctrl+S), baada ya kukagua kama zilibadilika huko.
- Telnet, isiyosimbwa, imezimwa kwa chaguo-msingi. Kwa vifaa vya zamani, iwashe kwenye **{{menu.remote.settings}}** (kuna uthibitisho); nenosiri la muunganisho wa Telnet halihifadhiwi kamwe.

### Kikagua tahajia

![Neno lililowekewa mstari chini na masahihisho yanayopendekezwa](img/s11a-spelling.png)

Kwenye hati za Markdown, maandishi (.txt) na LaTeX, maneno yasiyo kwenye kamusi huwekewa mstari mwekundu chini. Msimbo, viungo, anwani, vifupisho na maandishi kati ya vistari nyuma (backticks) hayakaguliwi, na faili za kumbukumbu (log) na CSV huachwa.

- Weka kielekezi kwenye neno na ubonyeze **Ctrl+.** (au bofya kulia na uchague **{{spell.suggestions}}**) ili kuona mapendekezo. Chagua moja ili kubadilisha neno.
- **{{spell.addToDictionary}}** hufanya neno likubaliwe kuanzia hapo, katika kila lugha.
- **{{menu.tools}} → {{menu.tools.spellCheck}}** (au **F7**) huwasha na kuzima ukaguzi.
- Kikagua hutumia lugha ya kiolesura. Ili kukagua kwa lugha nyingine, chagua mojawapo ya chaguo za **{{spell.source}}: Deutsch**, **{{spell.source}}: English**… kwenye **{{menu.tools}} → {{menu.tools.spellSubmenu}}** — kuna kamusi za Kijerumani, Kihispania, Kifaransa, Kiingereza, Kireno cha Brazili na Kireno cha Ulaya. **{{menu.tools.spellAuto}}** hurudi kufuata kiolesura.

Kamusi huja na programu, kwa hivyo kikagua hufanya kazi nje ya mtandao.

### Msaidizi wa AI (Ollama)

**{{ai.title}}** hutumia modeli ya AI inayoendeshwa kwenye kompyuta yako mwenyewe kupitia Ollama (ollama.com): hakuna kinachotoka kwenda intaneti. Fungua paneli kwa **{{menu.tools}} → {{menu.tools.ai}}** au **Ctrl+Shift+I**. Ollama ikiwa bado haipo kwenye kompyuta, paneli hukuongoza kuisakinisha: kwenye Windows, **{{ai.install.button}}** hupakua kisakinishi rasmi, hukagua sahihi yake ya dijitali na hufungua dirisha lake ili ukamilishe; kwenye Linux, **{{ai.install.openTerminal}}** huandika amri rasmi kwenye terminal ya programu ili uikague na kuithibitisha (inahitaji sudo). Ollama ikiwa imesimama, tumia **{{ai.install.start}}**. Kisha chagua modeli kwenye **{{ai.install.pullTitle}}** na ufuatilie upakuaji; **{{ai.install.delete}}** hutoa nafasi.

- Chagua modeli, andika swali lako na utazame jibu likizalishwa; **{{ai.stop}}** hulisimamisha na **{{ai.newChat}}** huanza upya.
- **{{ai.quick.label}}** hufanya kazi kwenye uteuzi (au hati nzima): **{{ai.quick.explain}}**, **{{ai.quick.improve}}**, **{{ai.quick.fix}}**, **{{ai.quick.summarize}}**, **{{ai.quick.translate}}**, **{{ai.quick.document}}** na **{{ai.quick.tests}}**.
- Kwenye vizuizi vya msimbo vya jibu, tumia **{{ai.code.copy}}**, **{{ai.code.insert}}** au **{{ai.code.replace}}**.
- Mazungumzo hubaki kwenye kumbukumbu tu na hupotea unapofunga programu. Kwa chaguo-msingi, msaidizi huzungumza tu na Ollama iliyo kwenye kompyuta hii.
## 6. Markdown

![Hati ya Markdown katika hali ya kuhariri, yenye upau wa zana wa uumbizaji](img/s03-markdown-edit.png)

Faili za Markdown (.md) hufunguka **zikiwa zimeumbizwa**, na unaweza kuendelea kuandika moja kwa moja kwenye maandishi yaliyoumbizwa. Upau wa zana hutumia uumbizaji kwenye kielekezi au kwenye uteuzi: vichwa, orodha yenye vitone, orodha yenye nambari, ongeza mkato wa ndani, **herufi nzito** (Ctrl+B), *italiki* (Ctrl+I), ~~mstari katikati~~ (Ctrl+Shift+X), kiungo, jedwali na ondoa uumbizaji. Ctrl+Z na Ctrl+Y hutendua na kurudia.

Ili kuona na kuhariri chanzo cha Markdown, bofya **{{toolbar.editText}}** (au bonyeza **Ctrl+Shift+E**); ili kurudi kwenye maandishi yaliyoumbizwa, bofya **{{toolbar.preview}}**. Upau wa zana wa uumbizaji hufanya kazi katika hali zote mbili.

Unapohariri maandishi yaliyoumbizwa, Markdown huandikwa upya kwa mtindo wa kawaida (kwa mfano, orodha zenye `-`). Hati zenye HTML ni za kusoma tu katika hali hii ili HTML isipotee: zihariri kwa **{{toolbar.editText}}**. Ili kufungua kiungo kwenye kivinjari, tumia Ctrl+bofya. Picha huonekana kama lebo yenye jina lake, na anwani yake hubaki kwenye faili.

## 7. Faili za JSON

![Faili ya JSON kama mti, ikiwa na kipengee kimoja kimechaguliwa](img/s04-json-tree.png)

Faili za .json hufunguka kama **mti**. Bofya mshale wa kipengee ili kufungua au kufunga sehemu hiyo. Tumia **{{menu.view.unfoldAll}}** na **{{menu.view.foldAll}}** kufungua au kufunga kila kitu. Unapobofya kipengee, upau huonyesha njia yake, na unaweza kunakili **{{json.path}}** au **{{json.value}}**. Orodha kubwa sana huonyeshwa kidogo kidogo, kukiwa na kitufe cha kuonyesha zaidi.

Ili kuhariri, bofya **{{toolbar.editText}}**. Katika hali ya kuhariri, kitufe cha **{{toolbar.formatJson}}** (Shift+Alt+F) hupanga faili vizuri.

![Ujumbe wa hitilafu kwa JSON isiyo halali, wenye mstari na safuwima](img/s05-json-error.png)

Faili ikiwa na hitilafu, programu hueleza tatizo na kutoa mstari na safuwima. Kitufe cha **{{json.editGoToError}}** hufungua kihariri moja kwa moja kwenye hitilafu.

### Zana za JSON na XML

Kwenye **{{menu.tools}} → {{menu.tools.structured}}**, menyu ndogo ya **JSON** huumbiza (**Ctrl+Alt+J**), hupunguza ukubwa (minify), hupanga funguo, hukagua usahihi (pamoja na funguo zinazojirudia) na hukagua dhidi ya **JSON Schema** iliyochaguliwa kutoka hati zilizofunguliwa au kutoka diski, bila kupakua chochote. Pia hutoroka na kuondoa utoroshaji wa maandishi kwa matumizi ndani ya mfuatano wa JSON. Menyu ndogo ya **XML** huumbiza (**Ctrl+Alt+X**), hupunguza ukubwa, hukagua usahihi na hukagua muundo (kipengee cha mzizi, hesabu, kina na nafasi za majina). Vyombo vya nje na DTD hazitatuliwi kamwe. Hitilafu huonekana kwenye paneli ya **{{bottom.problems}}** na huwekewa mstari chini kwenye kihariri.

### Data ya jedwali (CSV)

![Hoja ya SQL kwenye faili ya CSV, ikiwa na matokeo yaliyokusanywa kwa vikundi](img/s37-csv-query.png)

Kwenye **{{menu.tools}} → {{menu.tools.tabular}}**, **{{menu.csv.validate}}** (**Ctrl+Alt+V**) hugundua kitenganishi, hukagua kwamba kila mstari una idadi sawa ya sehemu, huonyesha nukuu zisizofungwa na vichwa tupu au vinavyojirudia, na hupendekeza aina ya kila safuwima. **{{menu.csv.query}}** huuliza data kwa SQL (jedwali huitwa `data`) au kwa kujenga hoja kwenye kichupo cha **{{csvQuery.tab.visual}}**: safuwima, vichujio, ukusanyaji kwa vikundi, upangaji na kikomo. **Ctrl+Enter** huiendesha na **{{csvQuery.toDocument}}** hufungua matokeo kwenye kichupo kipya.

## 8. Kiteja cha API

![Kiteja cha API chenye ombi lililotumwa na jibu kama mti](img/s23-api-request.png)

Kiteja cha API hukuwezesha kujaribu huduma za wavuti (API): unajenga ombi, unalituma na unakagua jibu bila kuondoka kwenye kihariri. Kila ombi ni faili ya **.apireq** unayoweza kuhifadhi, kunakili na kuweka matoleo kama faili nyingine yoyote.

### Kukifungua

- Bonyeza **Ctrl+Shift+A**, au tumia **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiClient}}**.
- Au tumia **{{menu.file}} → New - {{newGroup.api}} → .apireq ({{newType.apireq}})**.

Hati hufunguka kwenye **{{apiClient.builder}}**. Ili kuona na kuhariri faili kama maandishi (JSON), bofya **{{toolbar.editText}}**.

### Kujenga ombi

Chagua **{{apiClient.method}}** (GET, POST…) na uandike anwani kwenye **{{apiClient.url}}**. Maelezo yako kwenye vichupo:

- **{{apiClient.tab.params}}**: vigezo vya hoja (query). Unachoandika kwenye URL huonekana hapa, na kinyume chake.
- **{{apiClient.tab.auth}}**: jinsi ya kujitambulisha kwa huduma (tazama hapa chini).
- **{{apiClient.tab.headers}}**: vichwa vya ombi.
- **{{apiClient.tab.body}}**: maudhui unayotuma. Kwenye **{{apiClient.body.type}}** unachagua JSON, XML, maandishi, HTML, fomu, fomu yenye faili, faili ya binary, GraphQL, SOAP au bila mwili.
- **{{apiClient.tab.settings}}**: muda wa kuisha, uelekezaji upya, proksi, vyeti na **{{apiClient.settings.verifyTls}}**. Zima ukaguzi huo kwenye mazingira ya majaribio pekee.

Kwenye sehemu yoyote, tumia <code>&#123;&#123;name&#125;&#125;</code> kuingiza kigeugeu kutoka mazingira yanayotumika.

### Kutuma na kusoma jibu

Bofya **{{apiClient.send}}** au bonyeza **Ctrl+Enter**. Ombi likiwa linaendeshwa, **Esc** hulighairi. Kitufe chenye mshale kando yake hutoa **{{apiClient.sendDownload}}**, ambacho huandika mwili moja kwa moja kwenye faili (muhimu kwa majibu makubwa au ya binary).

Jibu huonyesha hali, muda na ukubwa, pamoja na vichupo vya **{{apiClient.response.tab.body}}**, **{{apiClient.response.tab.headers}}**, **{{apiClient.response.tab.cookies}}**, **{{apiClient.response.tab.tests}}** na **{{apiClient.response.tab.timings}}**. Mwili unaweza kuonyeshwa kama **{{apiClient.response.view.tree}}** (kufungua na kufunga sehemu za JSON), **{{apiClient.response.view.pretty}}** au **{{apiClient.response.view.raw}}**. Tumia **{{apiClient.response.saveResponse}}** kuhifadhi jibu kwenye faili ya .apiresp, na **{{apiClient.response.openBody}}** kulihariri kama hati ya kawaida.

### Idhini (Authorization)

Kwenye kichupo cha **{{apiClient.tab.auth}}**, chagua **{{apiClient.auth.type}}**: API Key, Basic Auth, Bearer Token, OAuth 1.0 au OAuth 2.0. OAuth 2.0 hutoa mtiririko wa **{{apiClient.oauth.flow.authorizationCode}}**, **{{apiClient.oauth.flow.clientCredentials}}**, **{{apiClient.oauth.flow.deviceCode}}** na **{{apiClient.oauth.flow.password}}**; bofya **{{apiClient.oauth.getToken}}** na, inapohitajika, kivinjari cha mfumo hufunguka ili uidhinishe ufikiaji. Kwa **{{apiClient.auth.inherit}}**, ombi hutumia idhini iliyowekwa kwenye mkusanyiko.

Kwa nenosiri na tokeni, tumia kigeugeu cha siri (tazama "Mazingira na siri"): kwa njia hiyo thamani haiandikwi kamwe kwenye faili ya ombi.

### Majaribio na uchimbaji

Kwenye kichupo cha **{{apiClient.tab.tests}}**:

- **{{apiClient.tests.assertions}}**: kanuni zinazokaguliwa kila unapotuma, kama "hali ni sawa na 200", "mwili una maandishi fulani" au "JSONPath ipo". Matokeo huonekana kwenye kichupo cha **{{apiClient.response.tab.tests}}** cha jibu.
- **{{apiClient.tests.extractions}}**: hifadhi thamani kutoka kwa jibu (tokeni, kwa mfano) kwenye kigeugeu cha mazingira, ili kuitumia kwenye maombi yanayofuata.

### Mazingira na siri

![Mazingira ya API yenye kigeugeu cha kawaida na cha siri](img/s24-api-environment.png)

Mazingira hukusanya vigeugeu, kama anwani ya seva ya majaribio na ya uzalishaji. Tumia **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiEnvironments}}** kuunda moja (faili ya **.apienv**) na uchague linalotumika kwenye kichaguzi cha **{{apiClient.env.select}}**.

- Tia alama **{{apiClient.env.secret}}** kwenye vigeugeu nyeti. Thamani husimbwa kwenye kompyuta hii na **haiingii kwenye faili ya .apienv**.
- Tia alama **{{apiClient.env.production}}** kwenye mazingira ya uzalishaji: programu huomba uthibitisho kabla ya kutuma POST, PUT, PATCH na DELETE.
- Vidakuzi vilivyopokelewa huhifadhiwa kando kwa kila mazingira; viangalie au vifute kwenye **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiCookies}}**.

### Makusanyo na historia

Mkusanyo ni folda yenye maombi na faili ya **.apicol**, inayoshikilia idhini na vigeugeu vya pamoja. Kwenye utepe wa pembeni, sehemu ya **{{apiClient.col.section}}** huorodhesha makusanyo yaliyo kwenye folda zako zilizofunguliwa; bofya kulia ili kuunda maombi na folda, **{{apiClient.col.run}}**, **{{apiClient.col.export}}**, **{{apiClient.col.document}}** (huzalisha nyaraka za mkusanyo) na **{{apiClient.col.settings}}**.

**{{apiClient.history.section}}** (pia chini ya **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiHistory}}**) huorodhesha maombi ya hivi karibuni uliyotuma, na unaweza kuifuta wakati wowote.

### Kuingiza, kuhamisha nje na kuzalisha msimbo

- **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiImport}}** huleta maombi kutoka curl, Postman, OpenAPI/Swagger, Insomnia, HAR na faili za .http. Bofya **{{apiClient.import.analyze}}** kuona kitakachoingizwa na uchague **{{apiClient.import.asCollection}}** au **{{apiClient.import.openInTabs}}**. Kubandika amri ya curl kwenye URL pia hutoa kuiingiza.
- **{{apiClient.col.export}}** huhifadhi mkusanyo kama Postman, OpenAPI, HAR, .http au curl. Thamani za vigeugeu vya siri hazihamishwi nje kamwe.
- Kitufe cha **{{apiClient.code}}** hufungua **{{apiClient.codegen.title}}** na huonyesha ombi katika lugha kadhaa, tayari kunakiliwa.

### Kuendesha mkusanyo

Kwenye **{{apiClient.col.run}}**, chagua maombi, mazingira, idadi ya marudio na ucheleweshaji kati yake. Faili ya data (CSV au JSON) hurudia uendeshaji kwa thamani za kila safu, na **{{apiClient.runner.stopOnFailure}}** husimama kwenye kushindwa kwa kwanza. Bofya **{{apiClient.runner.start}}**: matokeo hufunguka kama ripoti (**.apirun**) yenye jumla, nyakati na majaribio ya kila ombi. Kwa **{{apiClient.report.export}}** ripoti inaweza kuhifadhiwa kama JUnit XML, HTML au Markdown.

### GraphQL

Kwenye **{{apiClient.body.type}}**, chagua GraphQL ili kuandika **{{apiClient.graphql.query}}** na **{{apiClient.graphql.variables}}**. Kwa **{{apiClient.graphql.loadSchema}}**, programu husoma skima ya seva, huonyesha nyaraka za aina na hutoa ukamilishaji wa kiotomatiki.

Operesheni iliyochaguliwa ikiwa **subscription**, kitufe cha **{{apiClient.graphql.subscribe}}** huonekana: programu hufungua WebSocket (itifaki ya graphql-transport-ws) kwa anwani ya ombi na huorodhesha matukio inayopokea chini ya kihariri. Bofya **{{apiClient.mock.stop}}** kuimaliza.

### SOAP na WSDL

Kwenye **{{apiClient.body.type}}**, chagua SOAP, **{{apiClient.soap.version}}** (1.1 au 1.2) na SOAPAction; **{{apiClient.soap.template}}** hujaza bahasha tupu. Ili kuunda maombi kutoka kwa huduma, tumia **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiImport}}** na faili ya WSDL: kila operesheni huwa ombi lenye bahasha ya mfano. Kwenye majaribio na uchimbaji, lengo la XPath husoma majibu ya XML (kwa mfano, <code>//*[local-name()='Result']</code>).

### WebSocket

Tumia **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiWebSocket}}** kuunda muunganisho (faili ya **.apiws**). Andika **{{apiClient.ws.url}}** (ws:// au wss://), vichwa na itifaki ndogo, kisha ubofye **{{apiClient.ws.connect}}**. Andika ujumbe (maandishi, JSON au binary ya base64) na uutume kwa **Ctrl+Enter**. **{{apiClient.ws.log}}** huonyesha ujumbe uliotumwa na kupokelewa pamoja na muda na ukubwa; unaweza kuchuja, kusitisha na kufuta. Tumia **{{apiClient.ws.saveMessage}}** kuhifadhi ujumbe unaotuma mara nyingi.

### Seva ya mock

Seva ya mock hujibu badala ya API halisi, kwa majibu unayoyajua tayari. Kwenye jibu la ombi lililohifadhiwa, bofya **{{apiClient.response.saveExample}}**: programu huhifadhi mfano kando ya ombi. Kisha bofya kulia mkusanyo na uchague **{{apiClient.col.mock}}** (au **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiMock}}**). Njia hutoka kwenye mifano iliyohifadhiwa au kwenye faili ya OpenAPI; rekebisha hali na ucheleweshaji wa kila moja na ubofye **{{apiClient.mock.start}}**. Seva hujibu tu kwenye kompyuta hii isipokuwa ukitia alama **{{apiClient.mock.lan}}**, na husimama yenyewe baada ya saa 8 bila simu.

### gRPC

Tumia **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiGrpc}}** kuunda simu (faili ya **.apigrpc**). Weka **{{apiClient.grpc.address}}**, tia alama **{{apiClient.grpc.tls}}** ikiwa seva inahitaji, na uchague **{{apiClient.grpc.source}}**: **{{apiClient.grpc.source.reflection}}** au **{{apiClient.grpc.source.proto}}**. Bofya **{{apiClient.grpc.load}}**, chagua huduma na mbinu, na utumie **{{apiClient.grpc.useTemplate}}** kuanza ujumbe wa JSON. Simu za unary na server-streaming hutumia **{{apiClient.grpc.invoke}}**; kwa client au bidirectional streaming, tumia **{{apiClient.grpc.start}}**, **{{apiClient.grpc.send}}** na **{{apiClient.grpc.end}}**. Ujumbe, metadata na hali huonekana kwenye orodha ya matukio.

### Wachunguzi (Monitors)

Mchunguzi hurudia uendeshaji wa mkusanyo kila dakika chache na hutuma arifa ya mfumo kitu kinaposhindwa (na tena kinapopita). Bofya kulia mkusanyo na uchague **{{apiClient.col.monitor}}** (au **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiMonitor}}**), weka muda, mazingira na maombi, kisha uhifadhi. Chati huonyesha muda wa kila uendeshaji, kukiwa na kushindwa kwa nyekundu; **{{apiClient.monitor.runNow}}** huuendesha mara moja. Wachunguzi hufanya kazi tu programu ikiwa wazi na huendelea wenyewe unapoifungua tena.

### Skripti

Kwenye kichupo cha **{{apiClient.tab.tests}}**, chini ya madai (assertions), kuna skripti mbili za JavaScript za hiari: **{{apiClient.scripts.pre}}** (inaweza kubadilisha URL, vichwa na mwili) na **{{apiClient.scripts.post}}** (inaweza kukagua jibu kwa <code>test</code> na <code>expect</code> na kuhifadhi thamani kwa <code>env.set</code>). Jina mbadala <code>pm</code> hukubali misingi ya skripti za Postman. Skripti hufanya kazi zikiwa zimetengwa, bila mtandao, faili wala ufikiaji wa kompyuta, na zikiwa na vikomo vya muda na kumbukumbu; kinachoandikwa kwa <code>console.log</code> huonekana kwenye kizuizi cha **{{apiClient.scripts.console}}** cha jibu.

Skripti ambazo hukuziandika (zilizoingizwa au zilizopokelewa kutoka kwa mtu mwingine) hazifanyi kazi zenyewe: ombi huonyesha arifa yenye **{{apiClient.scripts.trustCollection}}**. Imani hutumika kwenye kompyuta hii pekee na huondolewa skripti zikibadilika.

### AI kwenye Kiteja cha API

Kwenye paneli ya jibu, **{{ai.api.explain}}** huomba msaidizi aeleze jibu na **{{ai.api.suggestTests}}** hupendekeza madai ya kichupo cha **{{apiClient.tab.tests}}**. Bofya kulia mkusanyo na uchague **{{ai.api.document}}** ili kuandika nyaraka zake. Vichwa vya uthibitishaji na thamani za siri hazitumwi kwa modeli.

Kwenye skripti, <code>pm.sendRequest</code> hufanya maombi ya msaada (kwa mfano, kuchukua tokeni), kwa kanuni zilezile za siri kama maombi ya kawaida na yasiyozidi 10 kwa skripti.

### Usalama

- Kila ombi huondoka kwenye kompyuta yako mwenyewe, kupitia programu; hakuna kinachopita kwenye seva zetu.
- Nenosiri, tokeni na thamani za siri huhifadhiwa kwenye hifadhi ya mfumo wa uendeshaji (zikiwa zimesimbwa). Mfumo ukiwa hauna hifadhi, hubaki kwenye kumbukumbu tu na hupotea unapofunga programu.
- Thamani hizi **hazingii kamwe** kwenye faili (.apireq, .apienv, .apicol), uhamishaji nje, msimbo uliozalishwa, kumbukumbu (logs) wala wingu. Historia na vidakuzi pia hubaki kwenye kompyuta hii pekee.
- Majibu na ripoti zilizohifadhiwa za mkusanyo pekee ndizo zinazoweza kusawazishwa na wingu, na tu ukiwasha **{{apiClient.col.syncResponses}}**.

## 9. Kutafuta ndani ya faili

![Paneli ya utafutaji yenye matokeo yaliyopangwa kwa faili](img/s06-search.png)

Fungua folda na uchague **{{menu.search}} → {{menu.search.findInFiles}}** (**Ctrl+Shift+F**). Paneli ya chini hufunguka.

1. Andika maandishi na ubofye **{{search.run}}** (au bonyeza Enter).
2. Rekebisha utafutaji kwa vitufe vitatu vilivyo kando yake: **{{search.caseSensitive}}**, **{{search.wholeWord}}** na **{{search.regex}}**.
3. Ili kupunguza faili, andika kichujio kama `*.md, docs/**`.
4. Matokeo huonekana yamepangwa kwa faili, yenye mstari na safuwima. Bofya tokeo ili kufungua faili na kuchagua linalolingana.

Ili kubadilisha maandishi, andika maandishi mapya kwenye sehemu ya mbadala na ubofye **{{search.replaceAll}}**. Ondoa alama kwenye faili ambazo hazipaswi kubadilika. Programu huomba uthibitisho, kwa sababu **mabadiliko huandikwa moja kwa moja kwenye faili na hayawezi kutenduliwa kutoka kwenye kihariri**. Faili zilizofunguliwa zenye mabadiliko ambayo hayajahifadhiwa huruka, ili usipoteze kazi.

Utafutaji haingii kwenye folda kama `node_modules` na `.git`, wala faili za binary au faili kubwa kuliko MB 5. Huonyesha upeo wa matokeo 5,000 kwa wakati mmoja.

### Kubadilisha kwa wingi, Nenda kwa na alama

- **{{menu.search.multiReplace}}** (**Ctrl+Shift+H**) hutumia orodha ya kanuni kwa mpangilio kwenye hati (au kwenye uteuzi pekee), kila moja ikiwa na maandishi tupu au usemi wa kawaida, ulinganifu wa herufi kubwa/ndogo na neno zima. **{{multiReplace.count}}** huonyesha mabadiliko mangapi kila kanuni itafanya kabla ya kutumia **{{multiReplace.replaceAll}}**, na Ctrl+Z moja hutendua yote.
- **{{menu.search.findNext}}** (**F3**) na **{{menu.search.findPrevious}}** (**Shift+F3**) hurudia utafutaji wa mwisho.
- **{{menu.search.goTo}}** (**Ctrl+Alt+G**) huenda kwenye mstari na safuwima (`120:5`) au kwenye nafasi ya herufi.
- Kwenye **{{menu.search.symbols}}**, **{{menu.symbols.find}}** (**Ctrl+T**) huorodhesha vitendakazi, madarasa na vichwa; **{{menu.symbols.definition}}** (**F12**) na **{{menu.symbols.references}}** (**Shift+F12**) hutumia kihariri chenyewe kwa TypeScript na JavaScript na, kwa lugha nyingine, hati zilizofunguliwa na faharasa iliyojengwa na **{{menu.symbols.index}}**.

### Uchambuzi wa msimbo na paneli ya Matatizo

![Paneli ya Matatizo yenye maonyo kutokana na kuchambua CSV](img/s38-problems.png)

**{{menu.tools}} → {{menu.tools.codeAnalysis}} → {{menu.lint.document}}** (**Ctrl+Alt+L**) hukagua sintaksia ya JSON, XML na CSV, uchunguzi wa kihariri (TypeScript, JavaScript, CSS na HTML), nafasi za mwishoni mwa mistari, mkato wa ndani uliochanganyika na maoni ya TODO. **{{menu.lint.project}}** huchambua kila faili kwenye folda iliyofunguliwa. Matokeo huenda kwenye paneli ya **{{bottom.problems}}**, kando ya utafutaji, kukiwa na vichujio kwa ukali na kwa maandishi; bofya kipengee ili kwenda kwake, au tumia **Alt+F8** na **Alt+Shift+F8**. **{{menu.lint.config}}** huwasha au huzima kila kanuni.
## 10. Lugha, usimbaji na miisho ya mistari

![Menyu ya Usimbaji](img/s09-menu-encoding.png)

- **{{menu.language}}:** programu huchagua lugha kutoka kwenye kiendelezi cha faili na hutumia rangi kurahisisha usomaji. Ili kubadilisha lugha ya hati, fungua menyu na uchague nyingine.

![Menyu ya Lugha](img/s10-menu-language.png)

- **{{menu.encoding}}:** chaguo tano za kwanza (**UTF-8**, **{{menu.encoding.utf8bom}}**, **ANSI**, **{{menu.encoding.ucs2be}}** na **{{menu.encoding.ucs2le}}**) husoma upya faili kwa usimbaji huo, ili kurekebisha herufi zenye alama katika faili iliyofunguliwa kwa usimbaji usio sahihi; kilichotiwa alama ndicho usimbaji wa sasa. Faili zisizo na BOM ambazo si UTF-8 halali hufunguka kama **ANSI** (Windows-1252). Chaguo za **Convert to** huweka maandishi na hubadilisha usimbaji utakaotumika kwenye uhifadhi unaofuata; herufi zisizopatikana katika ANSI huwa "?" (programu huonya kwanza). Chagua pia miisho ya mistari ya **Windows (CRLF)**, **Unix (LF)** au **Mac (CR)**. Ubadilishaji huiweka alama hati kuwa imebadilika; hifadhi tu ili utekelezwe.
  - **{{menu.encoding.autoFormat}}** (Alt+Shift+F) huondoa nafasi mbili mfululizo kwenye hati (mkato wa ndani wa mistari hubaki) na huiumbiza kwa mtindo wa kawaida wa lugha: Python kama Python (PEP 8), C na C++ kwa mtindo wa LLVM, Java kwa mtindo wa Google, C# kwa mtindo wa Microsoft, Go kwa gofmt, na JavaScript, TypeScript, JSON, CSS, HTML, Markdown, YAML, PHP na XML kwa Prettier; pia Lua, Shell na SQL. Hufanya kazi nje ya mtandao. Kwa lugha zisizo na kiumbizaji (Rust, PowerShell, Batch, LaTeX, INI, TOML na maandishi), nafasi mbili mfululizo pekee huondolewa, na upau wa hali husema hivyo. Msimbo ukiwa na hitilafu ya sintaksia, dirisha huonyesha mstari wa hitilafu.
  - Katika Python, mkato wa ndani ukikosekana, hukisiwa: baada ya mstari unaoishia na `:` kizuizi hufunguka kwa ngazi moja; vizuizi vya `if`, `for`, `while`, `try` na `with` huchukua mstari unaofuata; mwili wa `def` huendelea hadi mstari mtupu au `return`. Kagua matokeo, kwa sababu katika Python mkato wa ndani hubadilisha kile programu inachofanya. Nukuu hubaki kama ulivyoandika. Kumbuka: nafasi mbili ndani ya mifuatano ya nukuu pia huondolewa. Ctrl+Z hutendua yote kwa mara moja.
  - **{{menu.encoding.url}}** (Alt+Shift+E) husimba maandishi yaliyochaguliwa katika umbizo la anwani ya wavuti (URL) (`my page` huwa `my%20page`); maandishi yakiwa yamesimbwa tayari, huyasimbua. Katika anwani kamili (`https://…`), vitenganishi `: / ? & = #` hubaki.

Usimbaji wa sasa na mwisho wa mstari huonekana kwenye upau wa hali.

## 11. Vijisehemu (snippets) na makro

![Dirisha la Vijisehemu](img/s12-snippets.png)

**Vijisehemu** ni vipande vya maandishi vilivyotayarishwa. Fungua **{{menu.tools}} → {{menu.tools.snippets}}**. Programu tayari ina vichache: `data`, `hora`, `codigo`, `tarefa`, `tabela`, `link` na `cabecalho`. Ili kutumia kimoja, andika njia yake ya mkato kwenye kihariri na uchague pendekezo (au bonyeza Ctrl+Space), au bofya **{{snippets.insert}}** kwenye dirisha. Ili kuunda chako, bofya **{{snippets.new}}** na ukipe jina, njia ya mkato na maandishi. Kwenye maandishi, `$1` na `${2:default}` huashiria mahali kielekezi kinaposimama, na `$0` ni nafasi ya mwisho. Vijisehemu vya programu yenyewe haviwezi kuhaririwa, lakini unaweza kuvinakili.

![Dirisha la Makro](img/s13-macros.png)

**Makro** hurudia mfuatano uliofanya. Bonyeza **Ctrl+Shift+R** kuanza kurekodi, andika au hariri chochote upendacho, na ubonyeze **Ctrl+Shift+R** tena kusimamisha. Baada ya hapo, **Ctrl+Shift+M** huendesha rekodi ya mwisho. Kwenye **{{menu.tools}} → {{menu.tools.macroSubmenu}} → {{menu.tools.macros}}** unachagua mara ngapi kuirudia na unaweza kuhifadhi makro kwa jina. Kinachorekodiwa: maandishi yaliyoandikwa, maandishi yaliyobandikwa, vitufe vya mishale, Home, End, Backspace, Delete, Tab, Enter na amri za menyu. Mibofyo ya kipanya na Ctrl+Z hazirekodiwi.

## 12. Udhibiti wa matoleo (Git, GitHub na GitLab)

![Eneo la udhibiti wa matoleo lenye faili iliyobadilika na ujumbe wa commit](img/s28-git-panel.png)

Programu hufanya kazi na Git iliyosakinishwa kwenye kompyuta yako. Fungua folda ya mradi (**{{menu.file}} → {{menu.file.openFolder}}**): ikiwa ni hazina ya Git, eneo la **{{sidebar.git}}** kwenye utepe wa pembeni huonyesha tawi la sasa, faili zilizobadilika na sehemu ya ujumbe wa commit, na kijachini huonyesha tawi na idadi ya mabadiliko (kubofya huonyesha eneo). Kila kitu cha ndani hufanya kazi bila intaneti, na programu haiulizi hazina mara kwa mara: eneo husasishwa baada ya kila operesheni, unapohifadhi faili ya hazina, au kwa kitufe cha **{{sidebar.refresh}}**.

![Menyu ndogo ya Zana → Tumia Git](img/s29-git-menu.png)

### Git

Amri ziko chini ya **{{menu.tools}} → {{menu.tools.git}}**:

- **{{menu.git.init}}**, **{{menu.git.clone}}** na **{{menu.git.open}}** huanzisha hazina: kwenye folda iliyofunguliwa (au uliyochagua), kutoka anwani ya HTTPS au SSH, au kwenye folda ambayo tayari ni hazina.
- Kwenye eneo la **{{sidebar.git}}**, faili huonekana chini ya **{{git.group.staged}}**, **{{git.group.changes}}** na **{{git.group.untracked}}**. Vitufe kwenye kila safu huweka kwenye staging (+), huondoa kwenye staging (−) au hutupa mabadiliko; kubofya jina huonyesha tofauti. Kutupa daima huomba uthibitisho, kwa sababu hakuwezi kutenduliwa.
- Andika ujumbe na ubofye **{{git.action.commit}}** (au **Ctrl+Enter** kwenye sehemu hiyo). **{{git.amend}}** hubadilisha commit ya mwisho.
- **{{menu.git.branches}}** huunda, hubadilisha na hufuta matawi; **{{menu.git.history}}** huonyesha commit na tofauti za kila moja; **{{menu.git.compare}}** hulinganisha commit mbili, matawi au lebo.
- **{{menu.git.fetch}}**, **{{menu.git.pull}}** na **{{menu.git.push}}** husawazisha na hazina ya mbali (pia kupitia vitufe kwenye kichwa cha eneo). Operesheni ndefu zinaweza kughairiwa.
- **{{menu.git.stash}}** huweka mabadiliko kando kwa baadaye na **{{menu.git.tags}}** huunda lebo (zenye push ya hiari kwenda hazina ya mbali).
- Katika mgongano wa merge, eneo huorodhesha faili: zifungue na usuluhishe sehemu zilizowekewa alama, au weka **{{git.conflicts.ours}}** au **{{git.conflicts.theirs}}**, weka alama kuwa imesuluhishwa na ufanye commit; **{{git.conflicts.abort}}** hutendua merge.
- **{{menu.git.settings}}** huweka jina, barua pepe na chaguo nyingine za hazina au za kimataifa (usanidi wa kimataifa huomba uthibitisho), na hukuruhusu kuchagua faili nyingine ya kutekeleza ya Git.

Git isiposakinishwa, eneo huonyesha **{{git.install.title}}**: kwenye Windows, amri ya winget huandikwa kwenye terminal ya programu (au ukurasa rasmi wa kupakua hufunguka); kwenye Linux, amri ya kidhibiti vifurushi cha usambazaji (apt, dnf, pacman au zypper). Amri haiendeshwi yenyewe: ikague, bonyeza Enter kisha **{{git.install.recheck}}**.

### GitHub

Chini ya **{{menu.tools}} → {{menu.tools.github}}**, **{{menu.github.connect}}** huunganisha programu na akaunti yako kupitia GitHub App: programu huonyesha msimbo, unafungua github.com/login/device, unaingia na kuandika msimbo. Nenosiri lako halipiti kwenye programu kamwe, na ufikiaji huhifadhiwa kwenye hifadhi ya nenosiri ya mfumo (bila hifadhi, hadi ufunge programu tu). **{{menu.github.disconnect}}** humaliza muunganisho. Client ID ya GitHub App iko chini ya **{{menu.github.settings}}**.

Ukishaunganishwa, menyu hiyohiyo hutoa:

- **{{menu.github.repositories}}**: hazina zako, za kunakili (clone) au kufungua kwenye kivinjari. **{{menu.github.createRepository}}** huunda hazina na, ikiwa folda iliyofunguliwa ni hazina isiyo na hazina ya mbali, huchapisha tawi la sasa humo.
- **{{menu.github.pullRequests}}** na **{{menu.github.issues}}** za hazina iliyofunguliwa: orodhesha, unda, toa maoni, funga na fungua tena.
- **{{menu.github.releases}}**: matoleo na faili za kila moja. Kuunda na kufuta matoleo kunahitaji ruhusa ya kuandika kwenye hazina.
- **{{menu.github.actions}}**: mtiririko wa kazi (workflows) na uendeshaji wake; mtiririko wa kazi wa mikono unaweza kuendeshwa (kwa uthibitisho).

Wasimamizi na watawala wa hazina wanaweza pia, kwenye matoleo, kutumia **{{github.installers.title}}**: programu huanzisha mtiririko wa kazi wa visakinishi vya Windows na Linux kwa lebo iliyochaguliwa, hufuata uendeshaji na hukagua faili za checksum. Faili za toleo hubadilishwa tu ikiwa kila kitu kimefanikiwa; likishindwa, za sasa hubaki mahali pake.

### GitLab

![Dirisha la GitLab lenye pipeline ya mradi, kazi zake na kumbukumbu ya kazi](img/s46-gitlab.png)

Kwenye **{{menu.tools}} → {{menu.tools.gitlab}}**, **{{menu.gitlab.connect}}** huorodhesha seva (instances): GitLab.com imesanidiwa awali na **{{gitlab.instance.add}}** huongeza seva ya GitLab Self-Managed (jina, anwani ya https na Application ID ya programu ya OAuth iliyoundwa kwenye seva hiyo). Kuunganisha hutumia msimbo wa kifaa seva inapoutoa, au ukurasa wa idhini kwenye kivinjari; tokeni huhifadhiwa kwenye hifadhi ya nenosiri ya mfumo na hutumiwa na mchakato mkuu pekee (wakati wa kunakili, huenda tu kwenye kichwa cha ombi la Git, kamwe si kwenye `.git/config`). Anwani za http hukubaliwa tu kwa **{{gitlab.instance.allowHttp}}**, kwenye mitandao ya majaribio.

Ukishaunganishwa, vichupo vya dirisha hutoa:

- **{{menu.gitlab.projects}}**: tafuta miradi unayoweza kufikia, ili kuinakili au kuchagua mradi kwa vichupo vingine (folda iliyofunguliwa ikiwa na hazina ya mbali kwenye GitLab, huchaguliwa kiotomatiki).
- **{{menu.gitlab.mergeRequests}}** na **{{menu.gitlab.issues}}**: orodhesha, unda, toa maoni, idhinisha, unganisha (kwa uthibitisho), funga na fungua tena.
- **{{menu.gitlab.releases}}**: matoleo ya mradi; kuunda na kufuta (kwa uthibitisho) kunahitaji ruhusa ya msanidi.
- **{{menu.gitlab.pipelines}}**: pipeline, kazi zake na kumbukumbu ya kazi; jaribu tena, ghairi au anza kazi za mikono na uendeshe pipeline (kwa uthibitisho).

## 13. Uhamishaji wa Faili (FTP, FTPS na SFTP)

![Eneo la Uhamishaji wa Faili lililounganishwa na seva ya SFTP, likiwa na faili ya mbali iliyofunguliwa kwa uhariri](img/s33-transfer-panel.png)

Programu hupakia na kupakua faili kwenye seva za **SFTP** (SSH), **FTPS** (FTP juu ya TLS, wazi au fiche) na **FTP**. Amri ziko kwenye **{{menu.tools}} → {{menu.tools.transfer}}**; kwenye matumizi ya kwanza, eneo la **{{sidebar.transfer}}** huonekana kwenye orodha iliyo juu ya utepe wa pembeni (ondoa sehemu kwa X na uirudishe kutoka **{{menu.view}} → {{menu.view.sidebarAreas}}**). Programu huunganisha tu unapoomba na haiulizi seva mara kwa mara.

### Miunganisho

**{{menu.transfer.connections}}** huorodhesha miunganisho iliyohifadhiwa; **{{transfer.connections.new}}** hufungua fomu: jina, itifaki, mwenyeji, mlango, jina la mtumiaji, uthibitishaji (nenosiri au, kwa SFTP, ufunguo wa faragha wenye kaulisiri ya hiari), folda ya mbali ya awali, folda ya ndani ya chaguo-msingi, muda wa kuisha na uhamishaji wa wakati mmoja. **{{transfer.form.test}}** hukagua maelezo bila kufunga dirisha.

- Nenosiri na ufunguo wa faragha huhifadhiwa kwenye hifadhi ya nenosiri ya mfumo (kwa **{{transfer.form.remember}}**) au hadi programu ifungwe tu; havitumwi kamwe kwenye faili ya miunganisho, wingu wala kumbukumbu. Bila nenosiri lililohifadhiwa, programu huuliza wakati wa kuunganisha.
- **SFTP**: kwenye muunganisho wa kwanza, programu huonyesha alama ya kidole ya ufunguo wa seva na kuuliza kama unaiamini. Ufunguo ukibadilika baadaye, muunganisho huzuiwa; ikiwa mabadiliko ni halali, tumia **{{transfer.form.forgetIdentity}}** kwenye fomu.
- **FTPS**: cheti hukaguliwa kawaida. Kisipoaminika (kwa mfano, kilichosainiwa na mwenyewe), programu huonyesha maelezo ya cheti na unaweza kukubali cheti hicho mahususi; kikibadilika, muunganisho huzuiwa.
- **FTP** haina usimbaji: jina la mtumiaji, nenosiri na faili husafiri wazi. Fomu hukuonya na, kwenye muunganisho wa kwanza wa kila kipindi, programu huomba uthibitisho. Pendelea SFTP au FTPS.

**{{menu.transfer.connect}}** huunganisha na muunganisho wa sasa (au huonyesha orodha) na **{{menu.transfer.disconnect}}** huumaliza. Muunganisho usiotumika hufungwa wenyewe baada ya dakika chache na hufunguka tena kwenye operesheni inayofuata.

### Vinjari, pakia na pakua

Ukishaunganishwa, eneo la utepe wa pembeni huonyesha folda ya mbali: kubofya mara mbili hufungua folda; menyu ya kubofya kulia ina kufungua kwa uhariri, kupakua, kubadilisha jina na kufuta (kufuta huomba uthibitisho). Vitufe kwenye kichwa huunda folda na kupakia faili kwenye folda inayoonyeshwa.

![Kidhibiti cha uhamishaji chenye kompyuta upande wa kushoto, seva upande wa kulia na foleni chini](img/s34-transfer-manager.png)

**{{menu.transfer.manager}}** huonyesha **{{transfer.manager.local}}** na **{{transfer.manager.remote}}** kando kwa kando: chagua faili au folda (Ctrl+bofya kwa kadhaa) na utumie **{{transfer.manager.send}}** au **{{transfer.manager.receive}}**. Menyu pia ina **{{menu.transfer.uploadCurrent}}**, **{{menu.transfer.uploadFiles}}** na **{{menu.transfer.downloadFiles}}**, na menyu ya kubofya kulia ya kichupo ina **{{transfer.doc.uploadTo}}** / **{{transfer.doc.uploadToLast}}**.

Uhamishaji huenda kwenye foleni yenye maendeleo, kasi na kitufe cha kughairi kila mmoja; kughairi mmoja hakusimamishi mingine wala kuvinjari. Kama lengwa tayari lipo, programu huuliza kabla ya kubadilisha. Upakuaji huandikwa kwenye faili ya muda na hupata jina lake la mwisho unapokamilika tu. **{{menu.transfer.settings}}** huweka uhamishaji mingapi hufanyika kwa wakati mmoja, mingapi iliyokamilika hubaki kwenye orodha na baada ya dakika ngapi muunganisho usiotumika hufungwa.

### Hariri faili kwenye seva

**{{transfer.remote.openEdit}}** (au kubofya faili mara mbili) hupakua nakala ya kazi na kuifungua kwenye kihariri; upau wa hali huonyesha seva na njia ya mbali. **Kuhifadhi huandika kwenye kompyuta yako pekee**: upau wa hali huonyesha **{{transfer.remoteEdit.unpublished}}** hadi utumie **{{transfer.doc.publish}}** (kwenye upau wa hali, menyu ya kubofya kulia ya kichupo au kihariri, au **{{menu.transfer.uploadCurrent}}**). Kabla ya kuchapisha, programu hukagua kama faili ilibadilika kwenye seva tangu ilipofunguliwa; ikibadilika, unachagua kati ya **{{transfer.conflict.compare}}**, **{{transfer.conflict.download}}** au **{{transfer.conflict.overwrite}}**. **{{transfer.doc.refresh}}** na **{{transfer.doc.compare}}** pia ziko kwenye menyu ya kubofya kulia ya kichupo.

## 14. Akaunti na faili za wingu

![Ufikiaji wa kwanza: anwani ya seva](img/s16a-account-server.png)

Ukiwa na akaunti unaweza kuhifadhi faili kwenye wingu na kuzifungua kwenye kompyuta nyingine. Fungua menyu ya **{{menu.preferences}}**.

1. **Anwani ya seva:** mara ya kwanza, weka anwani uliyopewa na kampuni yako au msimamizi. Huanza na `https://`.
2. **Fungua akaunti:** bofya **{{account.link.register}}**. Programu hufungua ukurasa wa mipango ya wingu kwenye tovuti, kwa lugha ileile; chagua mpango (Gratuito au wa kulipia) na uweke barua pepe yako, jina na nenosiri la angalau herufi 10. Akaunti hazifunguliwi ndani ya programu.

![Skrini ya kuingia](img/s16-account-login.png)

3. **Ingia:** tumia barua pepe na nenosiri lako. Ukisahau nenosiri, bofya **{{account.link.forgot}}**: utapokea msimbo kwa barua pepe na unaweza kuchagua nenosiri jipya.

![Wasifu wa mtumiaji](img/s18-account-profile.png)

4. **Wasifu:** kwenye **{{menu.preferences}}**, fungua wasifu wako ili kubadilisha jina lako, kubadilisha nenosiri au kutoka. Ukibadilisha nenosiri, kompyuta zako nyingine zinapaswa kuingia tena.

![Orodha ya faili kwenye wingu](img/s17-cloud-open.png)

5. **Hifadhi kwenye wingu:** **{{menu.file}} → {{menu.file.saveCloud}}**. Chagua njia, kwa mfano `work/minutes.md`.
6. **Fungua kutoka wingu:** **{{menu.file}} → {{menu.file.openCloud}}** (Ctrl+Shift+O). Juu huonyesha faili ngapi unazohifadhi, ukubwa wao wote na vikomo vya mpango wako. Faili hupangwa kwa folda, kama kwenye utepe wa pembeni, zikiwa na toleo, ukubwa na tarehe ya mwisho ya kubadilishwa kwa rangi ya kijivu. Bofya mara mbili faili ili kuifungua; buruta faili na folda hadi folda nyingine (au hadi **{{cloud.root}}**), kama kwenye utepe wa pembeni, na ubofye kulia ili **{{sidebar.rename}}**, **{{sidebar.folderColor}}** au **{{common.delete}}**. Kwenye hati iliyofunguliwa kutoka wingu, **Ctrl+S** huhifadhi kurudi kwenye wingu.

Faili ikiwa imebadilika kwenye wingu tangu ulipolandanisha mara ya mwisho, programu hukuonya na kuuliza kama ibadilishe. Kila faili inaweza kuwa hadi MB 10. Mfumo wako ukiwa hauna hifadhi ya vitambulisho, programu hukuonya kwamba utahitaji kuingia kila unapoifungua.

Ukiwa umeingia, upau wa hali huonyesha, kushoto mwa aikoni ya wingu, faili ngapi unazohifadhi na nafasi ya wingu unayotumia, kwa MB na desimali mbili (kwa mfano, `Files: 3   Storage: 1.25 MB`). Kila thamani hubadilika kuwa ya machungwa kwa 90% ya kikomo cha mpango wako na nyekundu kwa 100%. Kwenye kikomo cha faili, wingu halikubali faili mpya; kwenye kikomo cha hifadhi, halikubali faili mpya wala mabadiliko yanayoongeza nafasi iliyotumika. Katika hali hizo ujumbe wa **{{cloud.limit.title}}** huonekana na hakuna kinachohifadhiwa; kusasisha faili bila kuiongezea ukubwa bado kunaruhusiwa, na kufuta faili hutoa nafasi ya mpango. Huongeza faili zako zote kwenye wingu na maandishi ya hati ambazo hazijahifadhiwa, yanayohifadhiwa ili uendelee kwenye kompyuta nyingine. Thamani hubadilika kwa kila kuhifadhi au kufuta. Faili ya wingu iliyofunguliwa bila mabadiliko haitumii nafasi ya ziada; maandishi ambayo hayajahifadhiwa pekee ndiyo huhifadhiwa.

Hati ileile ikibadilishwa kwenye kompyuta mbili kabla hazijalandanisha, kila kompyuta huweka maandishi yake, na toleo lingine hufunguka kwenye kichupo kipya chenye "(conflict – other computer)" kwenye jina lake, ili hakuna kinachopotea.

## 15. Lugha

![Preferences → menyu ndogo ya lugha ya Meu Editor de Arquivos](img/s08-language-menu.png)

Programu inapatikana kwa **Kijerumani, Kihispania, Kifaransa, Kiingereza, Kireno (Brazili) na Kireno (Ureno)**. Hufunguka kwa lugha ya mfumo wako; kama hakuna tafsiri, hufunguka kwa Kiingereza. Ili kubadilisha, tumia **{{menu.preferences}} → {{menu.prefs.language}}**: lugha huorodheshwa kwa mpangilio wa alfabeti na ya sasa ina alama. Mabadiliko ni ya papo hapo na hukumbukwa kwa mara inayofuata. Mwongozo huu hufunguka kwa lugha inayotumika sasa.

### Kusakinisha lugha mpya

![Dirisha la Lugha](img/s70-languages.png)

Lugha nyingine zinaweza kupakuliwa kutoka tovuti ya programu. Kwenye **{{menu.preferences}} → {{menu.prefs.language}} → {{menu.prefs.installLanguage}}**, dirisha la **{{languages.title}}** huorodhesha lugha zilizosakinishwa na zinazopatikana kwenye tovuti. **{{languages.install}}** hupakua kifurushi, hukagua uadilifu wake na hubadilisha kiolesura kuwa lugha mpya; **{{languages.update}}** huonekana tovuti ikiwa na toleo jipya zaidi. Kila kifurushi kina maandishi ya kiolesura na mwongozo uliotafsiriwa. **{{languages.uninstall}}** huondoa kifurushi; ikiwa kilikuwa kinatumika, programu hurudi kwenye lugha ya mfumo au, kama haina tafsiri, kwa Kiingereza. Maandishi yanayokosekana kwenye kifurushi huonekana kwa lugha yake ya msingi (kwa kawaida Kiingereza).

## 16. Mapendeleo

![Menyu ya Mapendeleo](img/s28-menu-preferences.png)

Menyu ya **{{menu.preferences}}** hukusanya mipangilio ya programu na akaunti ya wingu. Kila badiliko hutekelezwa mara moja na hukumbukwa kwa mara inayofuata.

### Mapendeleo

![Dirisha la Mapendeleo](img/s29-preferences.png)

Kwenye **{{menu.preferences}} → {{menu.prefs.preferences}}**:

- **{{prefs.language}}:** lugha ya programu (ileile kama **{{menu.preferences}} → {{menu.prefs.language}}**).
- **{{prefs.statusBar}}:** tia alama **{{prefs.statusBar.hide}}** ili kuficha upau wa hali (sawa na **{{menu.view}} → {{menu.view.statusBar}}**).
- **{{prefs.iconColor}}:** rangi ya aikoni za upau wa zana.
- **{{prefs.dir}}:** folda ambayo madirisha ya Fungua na Hifadhi huanzia. **{{prefs.dir.document}}** hutumia folda ya hati ya sasa; **{{prefs.dir.remember}}** hurudi kwenye folda ya mwisho iliyotumika; **{{prefs.dir.custom}}** daima hutumia folda iliyochaguliwa kwa **{{prefs.dir.choose}}**.
- **{{prefs.recent}}:** faili ngapi huonekana kwenye Faili za hivi karibuni (0 hadi 20).
- **{{prefs.autocomplete}}:** iondolee alama ili kihariri cha msimbo kisipendekeze maneno wala kukamilisha unachoandika.

### Mipangilio ya mitindo

![Dirisha la Mipangilio ya mitindo](img/s30-styles.png)

Kwenye **{{menu.preferences}} → {{menu.prefs.styles}}** unachagua rangi ya fonti na rangi ya mandharinyuma ya kihariri (rangi 48, au **{{styles.default}}** ili kufuata mandhari ya mwanga au giza), fonti (zilizosakinishwa kwenye kompyuta), ukubwa wa fonti (8 hadi 28) na rangi za vichupo: visivyochaguliwa na vilivyochaguliwa. Kisanduku cha sampuli huonyesha matokeo. **{{styles.reset}}** hurudisha kila kitu.

### Kidhibiti cha njia za mkato za kibodi

![Dirisha la Kidhibiti cha njia za mkato za kibodi](img/s31-keymap.png)

**{{menu.preferences}} → {{menu.prefs.keymap}}** huorodhesha kila amri inayoweza kuwa na njia ya mkato, ikiwemo zile ambazo bado hazina.

1. Tafuta amri kwa jina au kwa njia ya mkato kwenye kisanduku cha utafutaji.
2. Bofya njia ya mkato (au **{{keymap.none}}**) na ubonyeze vitufe vipya. **Esc** hughairi.
3. Vitufe hivyo vikiwa tayari vya amri nyingine, programu hukuonya: **{{keymap.replace}}** huhamishia njia ya mkato kwenye amri hii.

**×** huondoa njia ya mkato na mshale wa duara hurudisha ya chaguo-msingi. **{{keymap.resetAll}}** hutendua kila badiliko. Menyu, vidokezo vya upau wa zana na dirisha la njia za mkato daima huonyesha njia za mkato zinazotumika.

## 17. Njia za mkato za kibodi

![Dirisha la Njia za mkato za kibodi](img/s14-shortcuts.png)

Ili kuona orodha ndani ya programu, fungua **{{menu.help}} → {{menu.help.shortcuts}}**; ili kubadilisha njia ya mkato, tumia **{{menu.preferences}} → {{menu.prefs.keymap}}**. Njia za mkato za chaguo-msingi:

{{shortcuts}}

## 18. Maswali yanayoulizwa mara kwa mara

**Nilifunga programu bila kuhifadhi. Nimepoteza maandishi yangu?**
Hapana. Maandishi ambayo hayajahifadhiwa huhifadhiwa kiotomatiki na hurudi unapofungua programu tena.

**Kwa nini Markdown hufunguka ikiwa imeumbizwa na siwezi kuandika?**
Hiyo ni hali ya kusoma. Bofya **{{toolbar.editText}}** (au Ctrl+Shift+E) ili kuhariri.

**JSON yangu inaonyesha hitilafu, lakini inafunguka kwenye programu nyingine.**
Kitazamaji hufuata kiwango kali cha JSON: hakikubali koma ya mwishoni, maoni wala nukuu moja. Tumia kitufe cha hitilafu kwenda moja kwa moja kwenye tatizo.

**Faili ni kubwa na haifunguki.**
Kikomo ni MB 50 kwa faili.

**Siwezi kuingia wala kuhifadhi kwenye wingu.**
Kagua anwani ya seva na muunganisho wako wa intaneti. Ujumbe ukisema kipindi kimeisha, ingia tena.

**Ninaonaje toleo la programu?**
Kwenye **{{menu.help}} → {{menu.help.about}}**.

## 19. Kuhusu na usaidizi

![Dirisha la Kuhusu](img/s15-about.png)

![Menyu ya Msaada](img/s19-menu-help.png)

**Meu Editor de Arquivos** ilitengenezwa na Diego Mendes Rodrigues. Kipengee cha **{{menu.help.support}}** kwenye menyu ya Msaada bado hakipatikani katika toleo hili.
