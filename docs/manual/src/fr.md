# Meu Editor de Arquivos — Manuel d'utilisation

Version {{version}}

## 1. Bienvenue

**Meu Editor de Arquivos** est un éditeur léger pour tous ceux qui travaillent avec des textes, des notes, des scripts, des fichiers de configuration, des journaux et du code. Il fonctionne sous Windows 11, Debian 12 et 13 et Ubuntu 22.04 ou plus récent, et **n'a pas besoin d'internet** pour modifier vos fichiers.

Ce que vous y trouverez :

- des onglets pour plusieurs fichiers à la fois, avec récupération automatique de ce que vous avez saisi ;
- du Markdown qui s'ouvre **mis en forme**, avec un bouton pour modifier le texte ;
- un **visionneur JSON** dans lequel vous ouvrez et refermez des parties du fichier ;
- la recherche et le remplacement dans un fichier ou dans un dossier entier ;
- la coloration syntaxique de dizaines de langages, des extraits de texte (snippets) et des macros ;
- un compte utilisateur pour conserver des fichiers dans le cloud et les ouvrir sur d'autres ordinateurs ;
- une interface en six langues.

## 2. Découvrir l'écran

![Écran principal avec un dossier ouvert et un document Markdown](img/s01-main.png)

1. **Barre de menus** (en haut) : {{menu.file}}, {{menu.edit}}, {{menu.search}}, {{menu.view}}, {{menu.encoding}}, {{menu.language}}, {{menu.tools}}, {{menu.preferences}} et {{menu.help}}.
2. **Barre supérieure** : juste sous les menus, avec les commandes de l'application. Par défaut, c'est le **{{menu.view.topBarRibbon}}**, avec des onglets ; l'autre option est la barre **{{menu.view.topBarSimple}}**, qui affiche les icônes adaptées au type du document ouvert (voir la section ci-dessous). La barre peut être masquée dans **{{menu.view}} → {{menu.view.toolbar}}**. À droite se trouve le bouton qui bascule entre l'aperçu et l'édition.
3. **Barre latérale** (à gauche) : en haut, une liste choisit la zone de l'application affichée — **{{sidebar.area.files}}** (documents ouverts, explorateur du dossier ouvert et, avec un compte, le cloud), **{{sidebar.area.api}}**, **{{sidebar.area.git}}** et **{{sidebar.area.transfer}}** — et la flèche à côté masque la barre. Barre masquée, la flèche du bord gauche la réaffiche ; **Ctrl+Shift+B** fait de même.
4. **Onglets** : chaque document a le sien. Un point (●) à côté du nom indique des modifications pas encore écrites dans le fichier. **Ctrl+Tab** passe à l'onglet suivant et **Ctrl+Shift+Tab** revient au précédent.
5. **Zone d'édition** : c'est là que vous lisez et écrivez.
6. **Panneau inférieur** : affiche les résultats de la recherche dans les fichiers. Il s'ouvre tout seul quand vous utilisez la recherche.
7. **Barre d'état** (en bas) : ligne et colonne du curseur, taille du fichier, encodage, type de fin de ligne et langage du document.

### Barre supérieure : ruban ou barre simple

![Ruban sur l'onglet {{ribbon.tab.home}}, avec le groupe de mise en forme d'un document Markdown](img/s39-ribbon.png)

Le **{{menu.view.topBarRibbon}}** rassemble presque toutes les fonctions de l'application dans des onglets : **{{ribbon.tab.home}}**, **{{ribbon.tab.insert}}**, **{{ribbon.tab.edit}}**, **{{ribbon.tab.search}}**, **{{ribbon.tab.view}}**, **{{ribbon.tab.data}}**, **{{ribbon.tab.code}}** et **{{ribbon.tab.integrations}}**. Chaque onglet contient des groupes dont le nom figure en dessous ; les grands boutons sont les plus utilisés et les boutons avec une flèche ouvrent une liste. Survolez un bouton pour voir son nom complet et son raccourci.

Certains onglets n'apparaissent que lorsqu'ils s'appliquent au document actif et sont mis en évidence en bleu : **{{ribbon.tab.markdown}}**, **{{ribbon.tab.json}}**, **{{ribbon.tab.csv}}**, **{{ribbon.tab.api}}**, **{{ribbon.tab.hex}}**, **{{ribbon.tab.html}}** et **{{ribbon.tab.remote}}** (fichier ouvert depuis un serveur des Transferts).

![Onglet contextuel {{ribbon.tab.csv}} du ruban](img/s40-ribbon-csv.png)

Dans l'onglet **{{ribbon.tab.api}}**, **{{apiRun.send}}**, **{{apiRun.cancel}}** et **{{apiRun.code}}** agissent sur la requête, la connexion WebSocket ou l'appel gRPC ouvert, comme Ctrl+Entrée et Échap dans son écran (en WebSocket, {{apiRun.send}} se connecte puis, une fois connecté, envoie le message ; {{apiRun.cancel}} se déconnecte). Les menus suivent les mêmes règles que la barre : ce qui est indisponible dans l'un l'est aussi dans l'autre.

Certaines zones ne sont disponibles que lorsqu'elles s'appliquent au document : **{{ribbon.group.html}}** (dans {{ribbon.tab.insert}}) uniquement en HTML ; **{{ribbon.group.align}}** dans le texte, le code, la configuration, SQL, CSV, LaTeX et Markdown ; dans **{{ribbon.group.bookmarks}}**, seul **{{menu.bookmarks.toggle}}** tant qu'il n'y a pas de signet ; **{{ribbon.group.symbols}}** uniquement dans les langages avec symboles (fonctions, classes...) ; **{{ribbon.group.json}}** et **{{ribbon.group.xml}}** (dans {{ribbon.tab.data}}) uniquement dans les documents JSON et XML, ou dans un texte dont le contenu ressemble à du JSON ou du XML (un .txt qui commence par { ou [, ou par <).

Dans les fenêtres étroites, le ruban se réduit progressivement : les petits boutons perdent leur texte, puis les grands deviennent petits et, enfin, les groupes de droite deviennent un bouton avec la liste des commandes. Pour gagner de la place, double-cliquez sur un onglet, appuyez sur **Ctrl+F1** ou utilisez la flèche dans le coin droit : le ruban est réduit aux onglets, et un clic sur un onglet ouvre le panneau par-dessus l'éditeur. Votre choix est conservé.

Dans **{{menu.view}} → {{menu.view.topBar}}** (ou dans **{{menu.preferences}} → {{prefs.title}}**), vous pouvez passer à la barre **{{menu.view.topBarSimple}}** : uniquement des icônes, sur une ligne. Elle commence toujours par nouveau, ouvrir, enregistrer, tout enregistrer, annuler, rétablir, rechercher et remplacer, puis affiche les icônes du type de document ouvert : mise en forme pour le Markdown, outils JSON, CSV, de code, XML, HTML, etc. Ce qui ne tient pas dans la largeur de la fenêtre passe dans le bouton **⋯** ({{bar.more}}).

![Barre simple avec les icônes d'un document Markdown](img/s41-simple-bar.png)

Dans **{{menu.view}} → {{menu.view.topBar}} → {{menu.view.customizeBar}}**, vous choisissez les icônes de chaque type de document : choisissez le type, ajoutez ou retirez des icônes avec les flèches, changez l'ordre et ajoutez des séparateurs. **{{customizeBar.restore}}** revient à la liste d'origine de ce type.

![Fenêtre {{customizeBar.title}}](img/s42-customize-bar.png)

## 3. Créer et ouvrir des fichiers

![Le bouton Nouveau avec la flèche qui liste les types de document](img/s02-new-menu.png)

- **Nouveau document :** cliquez sur **{{toolbar.new}}** ou appuyez sur **Ctrl+N**. Un nouveau document est en Markdown (.md). La **flèche à côté du bouton** permet de créer un autre type : les plus utilisés sont dans le menu lui-même et les autres dans les sections {{newGroup.code}}, {{newGroup.scripts}}, {{newGroup.web}} et {{newGroup.data}}. Le menu **{{menu.file}}** propose les mêmes options : **{{menu.file.newMd}}**, **{{menu.file.newTxt}}** et les sous-menus **Nouveau - {{newGroup.code}}**, **Nouveau - {{newGroup.scripts}}**, **Nouveau - {{newGroup.web}}**, **Nouveau - {{newGroup.data}}** et **Nouveau - {{newGroup.api}}**.
- **Ouvrir des fichiers :** **{{menu.file}} → {{menu.file.open}}** ou **Ctrl+O**. Vous pouvez en choisir plusieurs à la fois. La limite est de 50 Mo par fichier.
- **Ouvrir un dossier :** **{{menu.file}} → {{menu.file.openFolder}}** ou **Ctrl+Shift+K**. Le dossier apparaît dans l'explorateur de la barre latérale, et un clic sur un fichier l'ouvre. Utilisez **{{menu.file.closeFolder}}** pour le fermer.
- **Fichiers récents :** **{{menu.file}} → {{menu.file.recent}}**, juste sous **{{menu.file.open}}**, liste les derniers fichiers utilisés (le nombre se règle dans **{{menu.preferences}} → {{menu.prefs.preferences}}**). Cliquez sur l'un d'eux pour le rouvrir ; **{{sidebar.clearList}}** vide la liste.

![Sous-menu Fichier → Fichiers récents](img/s36-menu-recent.png)

Si un autre programme modifie un fichier que vous avez ouvert, l'application le recharge toute seule. Si ce document contient des modifications de votre part non enregistrées, elle vous demande d'abord. Si le fichier est supprimé ou déplacé, le nom de l'onglet devient rouge et barré.

![Menu Fichier](img/s07-menu-file.png)

### Organiser depuis la barre latérale

Faites un clic droit sur un dossier ou un fichier de la barre latérale, sur l'ordinateur ou dans le cloud :

- **{{sidebar.rename}}** (dossiers et fichiers) : ouvre la fenêtre **{{rename.folderTitle}}** ou **{{rename.fileTitle}}** avec le nom actuel. Saisissez le nouveau nom et cliquez sur **{{rename.submit}}**. Le nom ne peut pas être vide ni contenir `\ / : * ? " < > |`. Les onglets ouverts de ce fichier, ou des fichiers du dossier, prennent le nouveau nom.
- **{{sidebar.folderColor}}** (dossiers) : ouvre la fenêtre **{{folderColor.title}}** avec douze couleurs, la couleur actuelle étant cochée. Choisissez-en une autre et cliquez sur **{{folderColor.submit}}**. Les couleurs sont conservées sur cet ordinateur.
- **{{common.delete}}** (dossiers) : disponible uniquement lorsque le dossier est vide.

Le dossier ouvert dans l'explorateur ne peut être ni renommé ni supprimé d'ici.

Chaque fichier a une icône selon son type : documents (.md, .txt, .tex), journaux, programmation, scripts, web, données et configuration (les mêmes sections que le bouton **+**) et une icône générique pour les autres.

La barre latérale affiche une zone de l'application à la fois : choisissez-la dans la liste du haut (**{{sidebar.area.files}}**, **{{sidebar.area.api}}**, **{{sidebar.area.git}}** et, après la première utilisation, **{{sidebar.area.transfer}}**). Le choix est enregistré sur cet ordinateur, et les commandes du menu **{{menu.tools}}** (client d'API, Git, transferts) changent la zone d'elles-mêmes. Les sections de chaque zone ({{sidebar.openDocs}}, {{sidebar.explorer}}, celles du client d'API et les autres) ont un triangle à gauche du nom : cliquez dessus, ou sur le nom, pour ouvrir ou fermer la section. Pour changer l'ordre, faites glisser le nom de la section vers le haut ou vers le bas (au clavier, Alt+↑ et Alt+↓ avec le nom sélectionné). L'ordre et les sections fermées sont enregistrés sur cet ordinateur. Pour retirer une section de la barre latérale, cliquez sur le X à droite de son nom, ou décochez-la dans **{{menu.view}} → {{menu.view.sidebarAreas}}**, dans le sous-menu de la zone ; cochez-la de nouveau pour qu'elle retrouve sa place.

![Sous-menu Affichage → Zones de la barre latérale, avec les sections de la zone Fichiers](img/s35-sidebar-areas.png)

## 4. Enregistrer et documents temporaires

- **{{menu.file.save}}** (**Ctrl+S**) écrit le document dans son fichier. Pour un nouveau document, l'application demande le nom et l'emplacement.
- **{{menu.file.saveAs}}** (**Ctrl+Alt+S**) écrit une copie sous un autre nom ou à un autre endroit.
- **{{menu.file.saveAll}}** (**Ctrl+Shift+S**) écrit tous les documents qui ont des modifications.
- **{{menu.file.reopenClosed}}** (**Ctrl+Shift+T**) rouvre le dernier fichier fermé avec Ctrl+W.

**Vous ne perdez pas ce que vous avez saisi.** Quelques secondes après chaque modification, l'application conserve automatiquement tous les documents ouverts, y compris ceux qui n'ont jamais été enregistrés. Cela se fait que vous enregistriez ou non.

Quand vous **fermez l'application**, elle ne pose aucune question et ne supprime rien. À la prochaine ouverture, les onglets, le dossier et le texte non enregistré reviennent tels quels. Enregistrez quand vous voulez écrire dans le véritable fichier.

Quand vous **fermez un onglet** contenant des modifications, l'application demande s'il faut enregistrer, ne pas enregistrer ou annuler. Deux remarques : l'historique d'annulation (Ctrl+Z) n'est pas conservé d'une session à l'autre, et la récupération automatique conserve jusqu'à 100 Mo de texte non enregistré.

### Imprimer

**{{menu.file}} → {{menu.file.print}}** (**Ctrl+P**) ouvre la fenêtre d'impression du système, où vous choisissez l'imprimante (ou un PDF), les pages, l'orientation et les marges. Un document Markdown dans la vue mise en forme s'imprime mis en forme, comme à l'écran ; les autres documents, et le Markdown en mode d'édition du texte, s'impriment avec la coloration syntaxique et les numéros de ligne. L'impression utilise toujours le thème clair, avec le nom du fichier en haut de la première page et le numéro de page en pied de page (par exemple, 2 / 5).

### Exporter

**{{menu.file}} → {{menu.file.export}}** enregistre le document dans un autre format : **{{menu.export.html}}**, **{{menu.export.rtf}}** (s’ouvre dans Word et LibreOffice), **{{menu.export.pdf}}** et **{{menu.export.txt}}**. Dans la fenêtre, choisissez si vous voulez la **{{export.syntax}}** et les **{{export.lineNumbers}}** ; un Markdown en vue mise en forme est exporté mis en forme. **{{menu.export.copyHtml}}** copie le texte coloré pour le coller dans un e-mail ou un document. L’export utilise toujours le thème clair et ne dépend pas d’Internet.

## 5. Modifier du texte

![Caractères invisibles : espaces, tabulations et fins de ligne](img/s11-invisibles.png)

Les commandes de modification se trouvent dans **{{menu.edit}}** et les options d'affichage dans **{{menu.view}}**.

- **Annuler et rétablir :** Ctrl+Z et Ctrl+Y.
- **Rechercher et remplacer** dans le document : Ctrl+F et Ctrl+H. Pour aller à une ligne, utilisez Ctrl+G.
- **Plusieurs curseurs :** maintenez Ctrl et cliquez là où vous voulez un autre curseur, ou appuyez sur Ctrl+D pour sélectionner l'occurrence suivante du mot.
- **{{menu.edit.columnSelection}} :** maintenez Maj+Ctrl et faites glisser la souris pour modifier plusieurs lignes dans la même colonne.
- **Lignes :** Ctrl+D duplique la ligne (ou la sélection) ; Ctrl+L supprime la ligne ; Ctrl+Shift+↑ et Ctrl+Shift+↓ (ou Alt+↑ et Alt+↓) déplacent la ligne ; Ctrl+Q (ou Ctrl+/) commente ou décommente la ligne ou le bloc ; Tab et Shift+Tab indentent et désindentent.
- **Majuscules et minuscules :** Ctrl+U met la sélection en minuscules et Ctrl+Shift+U en MAJUSCULES.
- **Taille du texte :** Ctrl + molette de la souris (ou Ctrl++ et Ctrl+-) agrandit ou réduit le texte.
- **{{menu.edit.lines}} :** {{menu.edit.splitLines}} (Ctrl+I, coupe les lignes longues à 80 colonnes ; en Markdown, Ctrl+I reste l'italique), {{menu.edit.joinLines}} (Ctrl+J), {{menu.edit.moveLineUp}} (Ctrl+Shift+↑), {{menu.edit.moveLineDown}} (Ctrl+Shift+↓), {{menu.edit.insertLineAbove}} (Ctrl+Alt+Enter), {{menu.edit.insertLineBelow}} (Ctrl+Alt+Shift+Enter), {{menu.edit.sortAsc}} (F9), {{menu.edit.sortDesc}} (Shift+F9), {{menu.edit.removeDuplicates}} (Alt+Shift+D), {{menu.edit.removeEmpty}} (Alt+Shift+L), {{menu.edit.removeEmptyBlank}} et {{menu.edit.trimWhitespace}}. Sans sélection, la suppression des lignes vides s'applique à tout le document.
- **{{menu.edit.indentation}} :** {{menu.edit.indentSpaces}} et la taille de la tabulation (2, 4 ou 8 colonnes).
- **{{menu.view.invisibles}} (Alt+Shift+V) :** affiche les espaces (·), les tabulations (→) et la fin de chaque ligne (¶). Très pratique pour repérer les espaces en trop.
- **{{menu.view.wordWrap}}** (Alt+Z) et **{{menu.view.foldAll}} / {{menu.view.unfoldAll}}** aident à lire les longs fichiers.
- **{{menu.view.toolbar}}**, **{{menu.view.statusBar}}** et **{{menu.view.minimap}}** affichent ou masquent la barre d'outils, la barre d'état et la minimap (la vue réduite du document à droite de l’éditeur). Le choix est conservé.
- **Taille de la police :** Ctrl++ l'agrandit, Ctrl+- la réduit et Ctrl+0 rétablit la taille par défaut.
- **Indentation :** dans **{{menu.edit}}**, choisissez entre espaces et tabulation, ainsi que la taille (2, 4 ou 8 colonnes).
- **{{menu.view.fullScreen}}** (F11, dans **{{menu.view}}**) : affiche uniquement le document, sur tout l’écran. Appuyez de nouveau sur F11, ou cliquez sur le bouton en haut à droite, pour en sortir.
- **{{menu.view.toggleTheme}}** (dans **{{menu.preferences}}**, juste sous **{{menu.prefs.styles}}**) : passe du mode clair au mode sombre et inversement. Tant que vous n’avez pas choisi, l’application suit le thème du système d’exploitation ; votre choix est conservé pour la prochaine fois.

Vos préférences d'affichage sont conservées pour la prochaine fois. Les textes propres à l'éditeur, comme la zone de recherche (Ctrl+F) et la palette de commandes (F1), apparaissent en anglais.

![L’application en mode sombre](img/s22-dark-mode.png)

### Lettres, espaces et fins de ligne

![Menu Édition avec le sous-menu Convertir les lettres en ouvert](img/s20-menu-edit.png)

À la fin du menu **{{menu.edit}}**, trois sous-menus sont proposés :

- **{{menu.edit.eol}} :** convertit les fins de ligne du document au format Windows (CRLF), Unix (LF) ou Mac (CR). Une conversion marque le document comme modifié ; il suffit d’enregistrer pour qu’elle prenne effet.
- **{{menu.edit.case}} :** avec du texte sélectionné, choisissez {{menu.edit.caseUpper}} (Ctrl+Shift+U), {{menu.edit.caseLower}} (Ctrl+U), {{menu.edit.caseTitle}} (Alt+U, une majuscule au début de chaque mot), {{menu.edit.caseSentence}} (Ctrl+Alt+U, seule la première lettre de chaque phrase en majuscule) ou les versions « mélanger », {{menu.edit.caseTitleBlend}} (Alt+Shift+U) et {{menu.edit.caseSentenceBlend}} (Ctrl+Alt+Shift+U), qui mettent seulement les initiales en majuscule et laissent les autres lettres telles quelles (les sigles comme API restent en majuscules).
- **{{menu.edit.spaces}} :** {{menu.edit.trimRight}}, {{menu.edit.trimLeft}} et {{menu.edit.trimBoth}} (Alt+Shift+T) s’appliquent à la ligne du curseur (ou aux lignes sélectionnées). {{menu.edit.collapseSpaces}} (Alt+Shift+W) remplace deux espaces consécutifs ou plus par un seul dans tout le document, sans toucher à l’indentation en début de ligne.

### MD5, SHA-1, SHA-256 et SHA-512

![Fenêtre qui génère le SHA-256 d’un texte](img/s21-hash.png)

Dans **{{menu.tools}} → {{menu.tools.hashSubmenu}}**, chaque algorithme propose deux options :

- **{{menu.tools.hashGenerate}} :** ouvre une fenêtre ; saisissez ou collez le texte et le résultat s’affiche aussitôt, juste en dessous. **{{hash.copy}}** place le résultat dans le presse-papiers.
- **{{menu.tools.hashSelection}} :** calcule le résultat à partir du texte sélectionné dans le document et le place dans le presse-papiers, prêt à être collé. Un message s’affiche dans la barre d’état.

### Sélection et colonnes

Dans **{{menu.edit}} → {{menu.edit.selectionColumns}}** :

- **{{menu.edit.columnEditor}}** (**Ctrl+Alt+K**) agit sur le bloc rectangulaire sélectionné (avec **Alt+Shift** et la souris, ou **Alt+Shift+C**) : il insère ou remplace du texte sur toutes les lignes, supprime le bloc, ajoute un préfixe ou un suffixe et numérote les lignes, avec début, pas et zéros à gauche.
- **{{menu.edit.splitSelection}}** place un curseur sur chaque ligne de la sélection ; **{{menu.edit.cursorAbove}}** et **{{menu.edit.cursorBelow}}** ajoutent des curseurs.
- **{{menu.edit.selectOccurrences}}** et **{{menu.edit.nextOccurrence}}** sélectionnent les autres occurrences du mot, pour toutes les modifier d’un coup.

### Alignement et délimiteurs

**{{menu.edit}} → {{menu.edit.alignment}}** range les lignes sélectionnées : **{{menu.align.equals}}** aligne les affectations (`=`, `+=`, `:=`) sans les confondre avec des comparaisons ; **{{menu.align.separator}}** utilise la première occurrence d’un caractère de votre choix ; **{{menu.align.delimiters}}** forme des colonnes à chaque occurrence, comme un tableau ; **{{menu.align.left}}**, **{{menu.align.right}}** et **{{menu.align.remove}}** complètent le menu.

Dans **{{menu.edit}} → {{menu.edit.brackets}}**, **{{menu.brackets.match}}** saute entre `(` et `)`, `[` et `]`, `{` et `}` ; **{{menu.brackets.selectInside}}** (**Ctrl+Alt+B**) sélectionne ce qui se trouve entre eux ; **{{menu.brackets.remove}}** efface la paire la plus proche ; et des éléments comme **{{menu.brackets.wrapParentheses}}** entourent la sélection. Les délimiteurs dans les textes entre guillemets et dans les commentaires sont ignorés.

### Insérer du HTML

Dans les documents HTML, PHP et les modèles (Handlebars, Twig, Razor, Liquid), **{{menu.edit}} → {{menu.edit.html}}** crée liens, images, tableaux, listes, titres et autres éléments dans une petite fenêtre, déjà à l’indentation de la ligne. Le texte sélectionné va à l’intérieur de l’élément. Les adresses `javascript:` et `vbscript:` sont refusées.

### Afficher le HTML

![Page HTML avec le code à gauche et l'aperçu à droite](img/s44-html-preview.png)

Avec un document **.html** ou **.htm** actif, **{{menu.view}} → {{menu.view.htmlPreview}}** (**Ctrl+Shift+V**) affiche la page à côté du code. L'aperçu suit la saisie (**{{htmlPreview.auto}}**, avec un léger délai réglable dans **{{menu.preferences}} → {{prefs.title}}**) ; désactivé, le panneau signale quand il n'est plus à jour et **{{menu.view.htmlRefresh}}** le met à jour immédiatement. **{{menu.view.htmlSplit}}** bascule entre code et page côte à côte et la page seule. La même commande ferme l'aperçu.

La page s'exécute isolée de l'application. Les CSS, images et polices aux chemins relatifs sont chargées depuis le dossier du document (ou depuis le dossier ouvert dans l'Explorateur qui le contient) ; rien en dehors n'est lu, et la barre en bas du panneau compte les ressources introuvables ou bloquées. Les ressources d'Internet sont bloquées : lorsque la page en utilise, le panneau propose **{{htmlPreview.allowRemote}}** (images, styles, polices et médias uniquement, et seulement jusqu'à la fermeture de l'aperçu). Un document pas encore enregistré n'affiche que son propre HTML.

Par défaut, les scripts ne s'exécutent pas. **{{menu.view.htmlInteractive}}** active le JavaScript de la page, avec un bandeau d'avertissement permanent et le bouton **{{htmlPreview.backToSafe}}** ; même alors, la page n'accède ni à Internet, ni à vos fichiers, ni à l'application. N'utilisez ce mode qu'avec des pages de confiance.

### Fichiers volumineux

![Journal d’un million de lignes ouvert comme fichier volumineux, avec la recherche dans tout le fichier](img/s43-large-file.png)

Les fichiers jusqu’à **4 Go** s’ouvrent sans bloquer l’application :

- **De 10 à 50 Mo — {{large.status.light}} :** tout le document reste dans l’éditeur et se modifie normalement ; la minicarte, le pliage, le correcteur orthographique et la vue mise en forme sont désactivés pour garder l’éditeur rapide.
- **De 50 Mo à 4 Go — {{large.status.large}} :** le texte est chargé par parties (quelques Mo à la fois) et modifié dans le même éditeur, avec la coloration syntaxique, plusieurs curseurs et la sélection en colonne. Les numéros de ligne sont ceux du fichier. Faire défiler au-delà de la partie chargée, utiliser les flèches sur la première ou la dernière ligne, **Ctrl+Origine**/**Ctrl+Fin** ou la barre de position à droite charge la partie voisine. Pendant l’indexation du fichier (la barre d’état affiche la progression), il est en lecture seule.

Dans un fichier volumineux, **Ctrl+F** et **Ctrl+H** ouvrent la barre **{{large.find.find}}** : suivant et précédent (**Entrée**, **Maj+Entrée**, **F3**), **{{large.find.all}}** et **{{large.find.replaceAll}}** parcourent tout le fichier dans une tâche séparée, avec la progression et **{{large.op.cancel}}**. **Ctrl+G** va à n’importe quelle ligne. Convertir les fins de ligne, changer l’encodage, **{{menu.tools.hashSubmenu}} → {{large.hashFile}}** et enregistrer s’appliquent aussi à tout le fichier ; **{{menu.edit}} → {{large.undoAll}}** annule un remplacement ou une conversion. L’enregistrement écrit d’abord un fichier temporaire dans le même dossier, puis remplace l’original ; si un autre programme a modifié le fichier, l’application demande d’abord.

Les outils qui ont besoin de tout le texte en mémoire (vue mise en forme, arbre JSON, comparer, imprimer, exporter, mettre en forme et envoyer dans le cloud) ne sont pas disponibles pour les fichiers de plus de 50 Mo. Les modifications d’un fichier volumineux ne sont pas conservées dans la session : à la fermeture, l’application demande s’il faut les enregistrer.

### Vue hexadécimale

**{{menu.view}} → {{menu.view.hex}}** (**Ctrl+Alt+H**) affiche les octets du fichier enregistré : décalage, valeurs hexadécimales et caractères ASCII. Les gros fichiers sont lus par morceaux. Tapez sur les valeurs pour les modifier (**Tab** passe de la colonne hexadécimale à la colonne ASCII), recherchez des suites d’octets ou du texte et allez à un décalage. Les modifications ne sont écrites sur le disque qu’avec **{{hex.save}}** ; si un autre programme a modifié le fichier, l’application demande d’abord. **{{hex.backToText}}** revient à l’éditeur.

### Comparer des fichiers

![Deux versions d’un fichier de configuration comparées côte à côte](img/s32-compare.png)

Dans **{{menu.view}} → {{menu.view.compare}} → {{menu.tools.compare}}**, choisissez ce qui va de chaque côté : **{{compare.original}}** à gauche et **{{compare.modified}}** à droite. Chaque côté peut être un document ouvert (avec son texte actuel, même non enregistré) ou un fichier de l’ordinateur, choisi avec **{{compare.openFile}}** ; si vous choisissez deux fichiers à la fois, chacun va d’un côté. Le fichier choisi n’ouvre pas d’onglet.

Les lignes supprimées apparaissent en rouge et les lignes ajoutées en vert, avec les parties modifiées mises en évidence dans la ligne. En haut, l’application indique combien de différences elle a trouvées (ou que les fichiers sont identiques) ; les flèches **{{compare.previous}}** et **{{compare.next}}** passent d’une différence à l’autre. **{{compare.swap}}** échange les côtés, **{{compare.inline}}** affiche tout dans un seul panneau et **{{compare.ignoreWhitespace}}** ne tient plus compte de l’indentation ni des espaces en fin de ligne. La comparaison est en lecture seule : pour modifier, éditez le document.

**{{menu.view}} → {{menu.view.compare}}** propose aussi **{{menu.compare.withFile}}**, qui compare le document actuel à un fichier de l’ordinateur, et **{{menu.compare.withSaved}}**, qui montre ce qui a changé depuis le dernier enregistrement. **{{compare.onlyChanges}}** masque les parties identiques. Fenêtre ouverte, **Alt+F5** et **Alt+Shift+F5** mènent à la différence suivante et à la précédente.

### Terminal

Dans **{{menu.tools}} → {{menu.tools.openTerminal}}** (Ctrl+Shift+Y), un terminal s’ouvre juste sous le document, dans votre dossier personnel : PowerShell sous Windows et votre shell (généralement bash) sous Linux. Saisissez les commandes et voyez les résultats sur place ; le document reste ouvert au-dessus, et le séparateur entre les deux peut être déplacé.

- Chaque clic ouvre un autre terminal, dans son propre onglet (Terminal 1, Terminal 2…). Le **×** de l’onglet ferme le terminal ; la commande `exit` aussi.
- Avec du texte sélectionné dans le terminal, Ctrl+C le copie ; sans sélection, Ctrl+C interrompt la commande en cours. Ctrl+V colle.
- Tant que le curseur est dans le terminal, les touches lui sont envoyées (Ctrl+W, Ctrl+R…) au lieu des raccourcis de l’application.
- Les terminaux ne reviennent pas à la prochaine ouverture de l’application.

### Console SSH/Telnet

Dans **{{menu.tools}} → {{menu.tools.sshConsole}}** (Ctrl+Shift+J), une console s'ouvre sous le document pour travailler sur des serveurs distants en SSH. Cliquez sur **{{remote.newConnection}}**, indiquez le nom, le serveur, le port et l'utilisateur et choisissez l'authentification : mot de passe, clé privée (choisie sur l'ordinateur, avec ou sans phrase secrète) ou agent SSH. Il est aussi possible de passer par un proxy HTTP, SOCKS4 ou SOCKS5.

![Console SSH avec une session ouverte sous le document](img/s45-ssh-console.png)

- À la première connexion à un serveur, l'application affiche l'empreinte de sa clé et demande si vous lui faites confiance ; si la clé change ensuite, la connexion est bloquée (ce peut être une attaque). Pour accepter volontairement une nouvelle clé, oubliez l'ancienne identité dans **{{menu.remote.settings}}**.
- Sans mot de passe enregistré, il est demandé à la connexion. Cochez l'option de mémorisation pour le garder dans le coffre protégé du système ; sinon, il reste seulement en mémoire jusqu'à la fermeture de l'application.
- **{{remote.newSession}}** ouvre une autre session dans son propre onglet ; **{{menu.remote.reconnect}}** rouvre une session interrompue. Coller plusieurs lignes demande une confirmation avant l'envoi.
- **{{menu.remote.toggleLog}}** enregistre dans un fichier local ce qui s'affiche à l'écran (il peut contenir des données sensibles, d'où un avertissement la première fois). Le dossier et la durée de conservation sont dans les paramètres de la console.
- **{{menu.remote.sftp}}** crée (ou réutilise) une connexion SFTP dans Transferts avec les mêmes informations et ouvre le gestionnaire de fichiers du serveur. Les fichiers ouverts par elle sont envoyés au serveur à l'enregistrement (Ctrl+S), après avoir vérifié s'ils y ont changé.
- Telnet, non chiffré, est désactivé par défaut. Pour du matériel ancien, activez-le dans **{{menu.remote.settings}}** (une confirmation est demandée) ; le mot de passe d'une connexion Telnet n'est jamais enregistré.

### Correcteur orthographique

![Mot souligné et suggestions de correction](img/s11a-spelling.png)

Dans les documents Markdown, texte (.txt) et LaTeX, les mots absents du dictionnaire sont soulignés en rouge. Le code, les liens, les adresses, les sigles et le texte entre accents graves ne sont pas vérifiés, et les fichiers journaux et CSV sont ignorés.

- Placez le curseur sur le mot et appuyez sur **Ctrl+.** (ou faites un clic droit et choisissez **{{spell.suggestions}}**) pour voir les suggestions. Choisissez-en une pour remplacer le mot.
- **{{spell.addToDictionary}}** fait accepter le mot désormais, dans toutes les langues.
- **{{menu.tools}} → {{menu.tools.spellCheck}}** (ou **F7**) active et désactive la vérification.
- Le correcteur utilise la langue de l’interface. Pour vérifier dans une autre langue, choisissez dans **{{menu.tools}} → {{menu.tools.spellSubmenu}}** l’une des options **{{spell.source}} : Deutsch**, **{{spell.source}} : English**… : il existe des dictionnaires allemand, espagnol, français, anglais, portugais du Brésil et portugais du Portugal. **{{menu.tools.spellAuto}}** revient à la langue de l’interface.

Les dictionnaires sont fournis avec l’application : le correcteur fonctionne sans Internet.

### Assistant IA (Ollama)

L'**{{ai.title}}** utilise un modèle d'IA qui tourne sur votre propre ordinateur grâce à Ollama (ollama.com) : rien ne part sur internet. Ouvrez le panneau avec **{{menu.tools}} → {{menu.tools.ai}}** ou **Ctrl+Maj+I**. Si Ollama n'est pas encore sur l'ordinateur, le panneau guide l'installation : sous Windows, **{{ai.install.button}}** télécharge l'installateur officiel, vérifie sa signature numérique et ouvre sa fenêtre pour que vous terminiez ; sous Linux, **{{ai.install.openTerminal}}** saisit la commande officielle dans le terminal de l'application pour que vous la vérifiiez et la confirmiez (elle nécessite sudo). Si Ollama est arrêté, utilisez **{{ai.install.start}}**. Choisissez ensuite un modèle dans **{{ai.install.pullTitle}}** et suivez le téléchargement ; **{{ai.install.delete}}** libère de l'espace.

- Choisissez le modèle, saisissez votre question et suivez la réponse pendant sa génération ; **{{ai.stop}}** l'interrompt et **{{ai.newChat}}** repart de zéro.
- Les **{{ai.quick.label}}** portent sur la sélection (ou le document entier) : **{{ai.quick.explain}}**, **{{ai.quick.improve}}**, **{{ai.quick.fix}}**, **{{ai.quick.summarize}}**, **{{ai.quick.translate}}**, **{{ai.quick.document}}** et **{{ai.quick.tests}}**.
- Dans les blocs de code de la réponse, utilisez **{{ai.code.copy}}**, **{{ai.code.insert}}** ou **{{ai.code.replace}}**.
- La conversation reste uniquement en mémoire et disparaît à la fermeture de l'application. Par défaut, l'assistant ne communique qu'avec un Ollama de cet ordinateur.

## 6. Markdown

![Document Markdown en mode modification, avec la barre de mise en forme](img/s03-markdown-edit.png)

Les fichiers Markdown (.md) s’ouvrent **mis en forme**, et vous pouvez continuer à écrire directement dans le texte mis en forme. La barre d’outils applique la mise en forme au curseur ou à la sélection : titres, liste à puces, liste numérotée, retrait, **gras** (Ctrl+B), *italique* (Ctrl+I), ~~barré~~ (Ctrl+Shift+X), lien, tableau et effacer la mise en forme. Ctrl+Z et Ctrl+Y annulent et rétablissent.

Pour voir et modifier le code Markdown, cliquez sur **{{toolbar.editText}}** (ou appuyez sur **Ctrl+Shift+E**) ; pour revenir au texte mis en forme, cliquez sur **{{toolbar.preview}}**. La barre de mise en forme fonctionne dans les deux modes.

Quand vous modifiez le texte mis en forme, le Markdown est réécrit dans un style standard (par exemple, des listes avec `-`). Les documents qui contiennent du HTML sont en lecture seule dans ce mode, pour ne pas perdre le HTML : modifiez-les avec **{{toolbar.editText}}**. Pour ouvrir un lien dans le navigateur, utilisez Ctrl+clic. Les images apparaissent sous forme d’étiquette avec leur nom, et leur adresse est conservée dans le fichier.

## 7. Fichiers JSON

![Fichier JSON en arborescence, avec un élément sélectionné](img/s04-json-tree.png)

Les fichiers .json s'ouvrent en **arborescence**. Cliquez sur la flèche d'un élément pour ouvrir ou refermer cette partie. Utilisez **{{menu.view.unfoldAll}}** et **{{menu.view.foldAll}}** pour tout ouvrir ou tout refermer. Quand vous cliquez sur un élément, la barre affiche son chemin, et vous pouvez copier le **{{json.path}}** ou la **{{json.value}}**. Les très longues listes s'affichent par petites parties, avec un bouton pour en voir davantage.

Pour modifier, cliquez sur **{{toolbar.editText}}**. En mode modification, le bouton **{{toolbar.formatJson}}** (Shift+Alt+F) remet le fichier en ordre.

![Message d'erreur d'un JSON invalide, avec ligne et colonne](img/s05-json-error.png)

Si le fichier contient une erreur, l'application explique le problème et indique la ligne et la colonne. Le bouton **{{json.editGoToError}}** ouvre l'éditeur directement à l'endroit de l'erreur.

### Outils JSON et XML

Dans **{{menu.tools}} → {{menu.tools.structured}}**, le sous-menu **JSON** met en forme (**Ctrl+Alt+J**), minifie, trie les clés, valide (y compris les clés répétées) et valide avec un **JSON Schema** choisi parmi les documents ouverts ou sur le disque, sans rien télécharger. Il échappe aussi du texte, et annule l’échappement, pour l’utiliser dans une chaîne JSON. Le sous-menu **XML** met en forme (**Ctrl+Alt+X**), minifie, valide et vérifie la structure (élément racine, nombres, profondeur et espaces de noms). Les entités et DTD externes ne sont jamais résolues. Les erreurs apparaissent dans le panneau **{{bottom.problems}}** et sont soulignées dans l’éditeur.

### Données tabulaires (CSV)

![Requête SQL sur un fichier CSV, avec le résultat regroupé](img/s37-csv-query.png)

Dans **{{menu.tools}} → {{menu.tools.tabular}}**, **{{menu.csv.validate}}** (**Ctrl+Alt+V**) détecte le délimiteur, vérifie que toutes les lignes ont le même nombre de champs, signale les guillemets non fermés et les en-têtes vides ou répétés, et propose le type de chaque colonne. **{{menu.csv.query}}** interroge les données en SQL (la table s’appelle `data`) ou en construisant la requête dans l’onglet **{{csvQuery.tab.visual}}** : colonnes, filtres, regroupement, tri et limite. **Ctrl+Entrée** l’exécute et **{{csvQuery.toDocument}}** ouvre le résultat dans un nouvel onglet.

## 8. Client d'API

![Client d'API avec une requête envoyée et la réponse en arborescence](img/s23-api-request.png)

Le Client d'API sert à tester des services sur internet (API) : vous construisez une requête, vous l'envoyez et vous vérifiez la réponse sans quitter l'éditeur. Chaque requête est un fichier **.apireq**, que vous pouvez enregistrer, copier et versionner comme n'importe quel autre.

### Ouvrir

- Appuyez sur **Ctrl+Shift+A**, ou utilisez **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiClient}}**.
- Ou utilisez **{{menu.file}} → Nouveau - {{newGroup.api}} → .apireq ({{newType.apireq}})**.

Le document s'ouvre dans le **{{apiClient.builder}}**. Pour voir et modifier le fichier sous forme de texte (JSON), cliquez sur **{{toolbar.editText}}**.

### Construire la requête

Choisissez la **{{apiClient.method}}** (GET, POST…) et saisissez l'adresse dans **{{apiClient.url}}**. Les données sont réparties en onglets :

- **{{apiClient.tab.params}}** : les paramètres de la query. Ce que vous saisissez dans l'URL apparaît ici, et inversement.
- **{{apiClient.tab.auth}}** : comment vous identifier auprès du service (voir plus bas).
- **{{apiClient.tab.headers}}** : les en-têtes de la requête.
- **{{apiClient.tab.body}}** : le contenu envoyé. Dans **{{apiClient.body.type}}**, vous choisissez entre JSON, XML, texte, HTML, formulaire, formulaire avec fichiers, fichier binaire, GraphQL, SOAP ou aucun corps.
- **{{apiClient.tab.settings}}** : délai d'attente, redirections, proxy, certificats et **{{apiClient.settings.verifyTls}}**. Ne désactivez la vérification que dans des environnements de test.

Dans n'importe quel champ, utilisez <code>&#123;&#123;nom&#125;&#125;</code> pour insérer une variable de l'environnement actif.

### Envoyer et lire la réponse

Cliquez sur **{{apiClient.send}}** ou appuyez sur **Ctrl+Enter**. Pendant que la requête est en cours, **Échap** annule l'envoi. Le bouton en forme de flèche à côté propose **{{apiClient.sendDownload}}**, qui enregistre le corps directement dans un fichier (utile pour les réponses volumineuses ou binaires).

La réponse affiche le statut, la durée et la taille, avec les onglets **{{apiClient.response.tab.body}}**, **{{apiClient.response.tab.headers}}**, **{{apiClient.response.tab.cookies}}**, **{{apiClient.response.tab.tests}}** et **{{apiClient.response.tab.timings}}**. Le corps peut s'afficher en **{{apiClient.response.view.tree}}** (pour ouvrir et refermer les parties du JSON), **{{apiClient.response.view.pretty}}** ou **{{apiClient.response.view.raw}}**. Utilisez **{{apiClient.response.saveResponse}}** pour conserver la réponse dans un fichier .apiresp, et **{{apiClient.response.openBody}}** pour la modifier comme un document ordinaire.

### Autorisation

Dans l'onglet **{{apiClient.tab.auth}}**, choisissez dans **{{apiClient.auth.type}}** : API Key, Basic Auth, Bearer Token, OAuth 1.0 ou OAuth 2.0. OAuth 2.0 propose les flux **{{apiClient.oauth.flow.authorizationCode}}**, **{{apiClient.oauth.flow.clientCredentials}}**, **{{apiClient.oauth.flow.deviceCode}}** et **{{apiClient.oauth.flow.password}}** ; cliquez sur **{{apiClient.oauth.getToken}}** et, si nécessaire, le navigateur du système s'ouvre pour que vous autorisiez l'accès. Avec **{{apiClient.auth.inherit}}**, la requête utilise l'autorisation définie dans la collection.

Pour les mots de passe et les jetons, utilisez une variable secrète (voir « Environnements et secrets ») : ainsi, la valeur n'est jamais écrite dans le fichier de la requête.

### Tests et extractions

Dans l'onglet **{{apiClient.tab.tests}}** :

- **{{apiClient.tests.assertions}}** : des règles vérifiées à chaque envoi, comme « le statut est égal à 200 », « le corps contient un texte » ou « le JSONPath existe ». Le résultat apparaît dans l'onglet **{{apiClient.response.tab.tests}}** de la réponse.
- **{{apiClient.tests.extractions}}** : elles conservent une valeur de la réponse (un jeton, par exemple) dans une variable de l'environnement, pour l'utiliser dans les requêtes suivantes.

### Environnements et secrets

![Environnement d'API avec une variable ordinaire et une variable secrète](img/s24-api-environment.png)

Un environnement rassemble des variables, comme l'adresse du serveur de test et celle de la production. Utilisez **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiEnvironments}}** pour en créer un (fichier **.apienv**) et choisissez l'environnement actif dans le sélecteur **{{apiClient.env.select}}**.

- Cochez **{{apiClient.env.secret}}** pour les variables sensibles. La valeur est chiffrée sur cet ordinateur et **ne va pas dans le fichier .apienv**.
- Cochez **{{apiClient.env.production}}** pour un environnement de production : l'application demande une confirmation avant d'envoyer POST, PUT, PATCH et DELETE.
- Les cookies reçus sont séparés par environnement ; consultez-les ou supprimez-les dans **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiCookies}}**.

### Collections et historique

Une collection est un dossier contenant les requêtes et le fichier **.apicol**, qui conserve l'autorisation et les variables communes. Dans la barre latérale, la section **{{apiClient.col.section}}** affiche les collections des dossiers ouverts ; avec le clic droit, vous pouvez créer des requêtes et des dossiers, **{{apiClient.col.run}}**, **{{apiClient.col.export}}**, **{{apiClient.col.document}}** (génère la documentation de la collection) et **{{apiClient.col.settings}}**.

L'**{{apiClient.history.section}}** (aussi dans **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiHistory}}**) liste les dernières requêtes envoyées, et vous pouvez l'effacer quand vous le souhaitez.

### Importer, exporter et générer du code

- **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiImport}}** importe des requêtes depuis curl, Postman, OpenAPI/Swagger, Insomnia, HAR et des fichiers .http. Cliquez sur **{{apiClient.import.analyze}}** pour voir ce qui sera importé, puis choisissez **{{apiClient.import.asCollection}}** ou **{{apiClient.import.openInTabs}}**. Coller une commande curl dans l'URL propose aussi l'importation.
- **{{apiClient.col.export}}** enregistre la collection au format Postman, OpenAPI, HAR, .http ou curl. Les valeurs des variables secrètes ne sont jamais exportées.
- Le bouton **{{apiClient.code}}** ouvre **{{apiClient.codegen.title}}** et affiche la requête dans plusieurs langages, prête à copier.

### Exécuter une collection

Dans **{{apiClient.col.run}}**, choisissez les requêtes, l'environnement, le nombre d'itérations et le délai entre elles. Un fichier de données (CSV ou JSON) répète l'exécution avec les valeurs de chaque ligne, et **{{apiClient.runner.stopOnFailure}}** s'arrête à la première erreur. Cliquez sur **{{apiClient.runner.start}}** : le résultat s'ouvre sous forme de rapport (**.apirun**), avec les totaux, les durées et les tests de chaque requête. Avec **{{apiClient.report.export}}**, le rapport peut être enregistré en JUnit XML, HTML ou Markdown.

### GraphQL

Dans **{{apiClient.body.type}}**, choisissez GraphQL pour écrire la **{{apiClient.graphql.query}}** et les **{{apiClient.graphql.variables}}**. Avec **{{apiClient.graphql.loadSchema}}**, l'application lit le schéma du serveur, affiche la documentation des types et propose l'autocomplétion.

Lorsque l'opération choisie est une **subscription**, le bouton **{{apiClient.graphql.subscribe}}** apparaît : l'application ouvre un WebSocket (protocole graphql-transport-ws) vers l'adresse de la requête et affiche les événements reçus sous l'éditeur. Cliquez sur **{{apiClient.mock.stop}}** pour y mettre fin.

### SOAP et WSDL

Dans **{{apiClient.body.type}}**, choisissez SOAP, la **{{apiClient.soap.version}}** (1.1 ou 1.2) et la SOAPAction ; **{{apiClient.soap.template}}** remplit une enveloppe vide. Pour créer les requêtes à partir d'un service, utilisez **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiImport}}** avec le fichier WSDL : chaque opération devient une requête, avec une enveloppe d'exemple. Dans les tests et les extractions, la cible XPath lit les réponses XML (par exemple, <code>//*[local-name()='Resultat']</code>).

### WebSocket

Utilisez **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiWebSocket}}** pour créer une connexion (fichier **.apiws**). Saisissez l'**{{apiClient.ws.url}}** (ws:// ou wss://), les en-têtes et les sous-protocoles, puis cliquez sur **{{apiClient.ws.connect}}**. Rédigez le message (texte, JSON ou binaire en base64) et envoyez-le avec **Ctrl+Entrée**. Le **{{apiClient.ws.log}}** affiche les messages envoyés et reçus, avec l'heure et la taille ; vous pouvez le filtrer, le mettre en pause et le vider. Utilisez **{{apiClient.ws.saveMessage}}** pour garder les messages que vous envoyez souvent.

### Serveur mock

Un serveur mock répond à la place de la vraie API, avec des réponses que vous connaissez déjà. Dans la réponse d'une requête enregistrée, cliquez sur **{{apiClient.response.saveExample}}** : l'application range l'exemple à côté de la requête. Ensuite, d'un clic droit sur la collection, choisissez **{{apiClient.col.mock}}** (ou **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiMock}}**). Les routes viennent des exemples enregistrés ou d'un fichier OpenAPI ; ajustez le statut et le délai de chacune et cliquez sur **{{apiClient.mock.start}}**. Le serveur ne répond que sur cet ordinateur, sauf si vous cochez **{{apiClient.mock.lan}}**, et s'arrête tout seul après 8 heures sans appel.

### gRPC

Utilisez **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiGrpc}}** pour créer un appel (fichier **.apigrpc**). Indiquez l'**{{apiClient.grpc.address}}**, cochez **{{apiClient.grpc.tls}}** si le serveur l'exige, et choisissez la **{{apiClient.grpc.source}}** : **{{apiClient.grpc.source.reflection}}** ou **{{apiClient.grpc.source.proto}}**. Cliquez sur **{{apiClient.grpc.load}}**, choisissez le service et la méthode, puis utilisez **{{apiClient.grpc.useTemplate}}** pour commencer le message JSON. Les appels simples et en streaming serveur utilisent **{{apiClient.grpc.invoke}}** ; en streaming client ou bidirectionnel, utilisez **{{apiClient.grpc.start}}**, **{{apiClient.grpc.send}}** et **{{apiClient.grpc.end}}**. Les messages, les métadonnées et le statut apparaissent dans la liste des événements.

### Moniteurs

Un moniteur relance l'exécution d'une collection toutes les quelques minutes et envoie une notification système en cas d'échec (puis de nouveau quand tout repasse). D'un clic droit sur la collection, choisissez **{{apiClient.col.monitor}}** (ou **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiMonitor}}**), réglez l'intervalle, l'environnement et les requêtes, puis enregistrez. Le graphique montre la durée de chaque exécution, les échecs en rouge ; **{{apiClient.monitor.runNow}}** la lance tout de suite. Les moniteurs ne tournent que lorsque l'application est ouverte et reprennent seuls à sa réouverture.

### Scripts

Dans l'onglet **{{apiClient.tab.tests}}**, sous les assertions, se trouvent deux scripts JavaScript facultatifs : **{{apiClient.scripts.pre}}** (peut modifier l'URL, les en-têtes et le corps) et **{{apiClient.scripts.post}}** (peut vérifier la réponse avec <code>test</code> et <code>expect</code> et garder des valeurs avec <code>env.set</code>). L'alias <code>pm</code> accepte l'essentiel des scripts Postman. Les scripts s'exécutent isolés, sans réseau, fichiers ni accès à l'ordinateur, avec des limites de temps et de mémoire ; ce qu'ils écrivent avec <code>console.log</code> apparaît dans le bloc **{{apiClient.scripts.console}}** de la réponse.

Les scripts que vous n'avez pas écrits (importés ou reçus d'une autre personne) ne s'exécutent pas d'eux-mêmes : la requête affiche un avis avec **{{apiClient.scripts.trustCollection}}**. La confiance ne vaut que sur cet ordinateur et tombe si les scripts changent.

### IA dans le client d'API

Dans le panneau de la réponse, **{{ai.api.explain}}** demande à l'assistant d'expliquer la réponse et **{{ai.api.suggestTests}}** propose des assertions pour l'onglet **{{apiClient.tab.tests}}**. D'un clic droit sur une collection, **{{ai.api.document}}** rédige sa documentation. Les en-têtes d'authentification et les valeurs secrètes ne sont pas envoyés au modèle.

Dans les scripts, <code>pm.sendRequest</code> effectue des requêtes auxiliaires (par exemple pour obtenir un jeton), avec les mêmes règles de secrets que les requêtes normales et au maximum 10 par script.

### Sécurité

- Toutes les requêtes partent de votre propre ordinateur, via l'application ; rien ne passe par nos serveurs.
- Les mots de passe, les jetons et les valeurs secrètes sont conservés dans le coffre du système d'exploitation (chiffrés). Si le système n'a pas de coffre, ils restent uniquement en mémoire et sont perdus à la fermeture de l'application.
- Ces valeurs ne vont **jamais** dans les fichiers (.apireq, .apienv, .apicol), ni dans les exports, la génération de code, les journaux ou le cloud. L'historique et les cookies restent eux aussi uniquement sur cet ordinateur.
- Seuls les réponses enregistrées et les rapports d'une collection peuvent être synchronisés avec le cloud, et uniquement si vous activez **{{apiClient.col.syncResponses}}**.

## 9. Recherche dans les fichiers

![Panneau de recherche avec les résultats regroupés par fichier](img/s06-search.png)

Ouvrez un dossier et choisissez **{{menu.search}} → {{menu.search.findInFiles}}** (**Ctrl+Shift+F**). Le panneau inférieur s'ouvre.

1. Saisissez le texte et cliquez sur **{{search.run}}** (ou appuyez sur Entrée).
2. Affinez la recherche avec les trois boutons voisins : **{{search.caseSensitive}}**, **{{search.wholeWord}}** et **{{search.regex}}**.
3. Pour limiter les fichiers, écrivez un filtre, par exemple `*.md, docs/**`.
4. Les résultats apparaissent regroupés par fichier, avec la ligne et la colonne. Cliquez sur un résultat pour ouvrir le fichier et sélectionner le passage.

Pour remplacer le texte, saisissez le nouveau dans le champ de remplacement et cliquez sur **{{search.replaceAll}}**. Décochez les fichiers qui ne doivent pas changer. L'application demande une confirmation, car **le remplacement est écrit directement dans les fichiers et ne peut pas être annulé depuis l'éditeur**. Les fichiers ouverts qui ont des modifications non enregistrées sont ignorés, pour que vous ne perdiez pas votre travail.

La recherche n'entre pas dans des dossiers comme `node_modules` et `.git`, ni dans les fichiers binaires ou de plus de 5 Mo. Elle affiche au maximum 5 000 occurrences à la fois.

### Remplacement multiple, Aller à et symboles

- **{{menu.search.multiReplace}}** (**Ctrl+Shift+H**) applique une liste de règles dans l’ordre au document (ou à la seule sélection), chacune avec du texte ou une expression régulière, la casse et le mot entier. **{{multiReplace.count}}** indique combien de remplacements chaque règle fera avant d’utiliser **{{multiReplace.replaceAll}}**, et un seul Ctrl+Z annule tout.
- **{{menu.search.findNext}}** (**F3**) et **{{menu.search.findPrevious}}** (**Shift+F3**) répètent la dernière recherche.
- **{{menu.search.goTo}}** (**Ctrl+Alt+G**) va à une ligne et une colonne (`120:5`) ou à une position en caractères.
- Dans **{{menu.search.symbols}}**, **{{menu.symbols.find}}** (**Ctrl+T**) liste fonctions, classes et titres ; **{{menu.symbols.definition}}** (**F12**) et **{{menu.symbols.references}}** (**Shift+F12**) utilisent l’éditeur lui-même en TypeScript et JavaScript et, dans les autres langages, les documents ouverts et l’index créé par **{{menu.symbols.index}}**.

### Analyse du code et panneau Problèmes

![Panneau Problèmes avec les avertissements de l’analyse d’un CSV](img/s38-problems.png)

**{{menu.tools}} → {{menu.tools.codeAnalysis}} → {{menu.lint.document}}** (**Ctrl+Alt+L**) vérifie la syntaxe JSON, XML et CSV, les diagnostics de l’éditeur (TypeScript, JavaScript, CSS et HTML), les espaces en fin de ligne, l’indentation mixte et les commentaires TODO. **{{menu.lint.project}}** analyse tous les fichiers du dossier ouvert. Les résultats vont dans le panneau **{{bottom.problems}}**, à côté de la recherche, avec des filtres par gravité et par texte ; cliquez sur un élément pour y aller, ou utilisez **Alt+F8** et **Alt+Shift+F8**. **{{menu.lint.config}}** active ou désactive chaque règle.

## 10. Langage, encodage et fins de ligne

![Menu Encodage](img/s09-menu-encoding.png)

- **{{menu.language}} :** l'application choisit le langage d'après l'extension du fichier et utilise des couleurs pour faciliter la lecture. Pour changer le langage d'un document, ouvrez le menu et choisissez-en un autre.

![Menu Langage](img/s10-menu-language.png)

- **{{menu.encoding}} :** les cinq premières options (**UTF-8**, **{{menu.encoding.utf8bom}}**, **ANSI**, **{{menu.encoding.ucs2be}}** et **{{menu.encoding.ucs2le}}**) relisent le fichier dans cet encodage, pour corriger les accents d'un fichier ouvert avec le mauvais encodage ; celle qui est cochée est l'encodage actuel. Les fichiers sans BOM qui ne sont pas de l'UTF-8 valide s'ouvrent en **ANSI** (Windows-1252). Les options **Convertir en** gardent le texte et changent l'encodage du prochain enregistrement ; les caractères absents de l'ANSI deviennent « ? » (l'application prévient d'abord). Choisissez aussi les fins de ligne **Windows (CRLF)**, **Unix (LF)** ou **Mac (CR)**. Une conversion marque le document comme modifié ; il suffit d'enregistrer pour qu'elle soit effective.
  - **{{menu.encoding.autoFormat}}** (Alt+Shift+F) supprime les espaces doubles du document (l'indentation des lignes est conservée) et le met en forme selon le standard du langage : Python comme Python (PEP 8), C et C++ en style LLVM, Java en style Google, C# en style Microsoft, Go avec gofmt, et JavaScript, TypeScript, JSON, CSS, HTML, Markdown, YAML, PHP et XML avec Prettier ; Lua, Shell et SQL aussi. Fonctionne sans internet. Pour les langages sans outil de mise en forme (Rust, PowerShell, Batch, LaTeX, INI, TOML et texte), seuls les espaces doubles sont supprimés, et la barre d'état l'indique. Si le code contient une erreur de syntaxe, une fenêtre indique la ligne de l'erreur.
  - En Python, si l'indentation manque, elle est déduite : après une ligne terminée par `:` le bloc ouvre un niveau ; les blocs `if`, `for`, `while`, `try` et `with` prennent la ligne suivante ; le corps d'un `def` va jusqu'à une ligne vide ou un `return`. Vérifiez le résultat, car en Python l'indentation change ce que fait le programme. Les guillemets restent tels que vous les avez écrits. Attention : les espaces doubles à l'intérieur des textes entre guillemets sont aussi supprimés. Ctrl+Z annule tout d'un coup.
  - **{{menu.encoding.url}}** (Alt+Shift+E) encode le texte sélectionné au format des adresses web (`ma page` devient `ma%20page`) ; si le texte est déjà encodé, il le décode. Dans une adresse complète (`https://…`), les séparateurs `: / ? & = #` sont conservés.

L'encodage et la fin de ligne actuels s'affichent dans la barre d'état.

## 11. Snippets et macros

![Fenêtre des snippets](img/s12-snippets.png)

Les **snippets** sont des extraits de texte tout prêts. Ouvrez **{{menu.tools}} → {{menu.tools.snippets}}**. L'application en fournit déjà quelques-uns : `data`, `hora`, `codigo`, `tarefa`, `tabela`, `link` et `cabecalho`. Pour en utiliser un, saisissez son raccourci dans l'éditeur et choisissez la suggestion (ou appuyez sur Ctrl+Espace), ou cliquez sur **{{snippets.insert}}** dans la fenêtre. Pour créer le vôtre, cliquez sur **{{snippets.new}}** et donnez-lui un nom, un raccourci et le texte. Dans le texte, `$1` et `${2:défaut}` marquent les endroits où le curseur s'arrête, et `$0` est la position finale. Les snippets fournis ne peuvent pas être modifiés, mais vous pouvez les dupliquer.

![Fenêtre des macros](img/s13-macros.png)

Les **macros** répètent une séquence que vous avez effectuée. Appuyez sur **Ctrl+Shift+R** pour commencer l'enregistrement, saisissez ou modifiez ce que vous voulez, puis appuyez de nouveau sur **Ctrl+Shift+R** pour l'arrêter. Ensuite, **Ctrl+Shift+M** exécute le dernier enregistrement. Dans **{{menu.tools}} → {{menu.tools.macroSubmenu}} → {{menu.tools.macros}}**, vous choisissez le nombre de répétitions et pouvez enregistrer la macro sous un nom. Sont enregistrés : le texte saisi, le texte collé, les touches fléchées, Début, Fin, Retour arrière, Suppr, Tab, Entrée et les commandes des menus. Les clics de souris et Ctrl+Z ne sont pas enregistrés.

## 12. Contrôle de version (Git, GitHub et GitLab)

![Zone Contrôle de version avec un fichier modifié et le message du commit](img/s28-git-panel.png)

L'application utilise le Git installé sur l'ordinateur. Ouvrez le dossier du projet (**{{menu.file}} → {{menu.file.openFolder}}**) : s'il s'agit d'un dépôt Git, la zone **{{sidebar.git}}** de la barre latérale affiche le branch actuel, les fichiers modifiés et le champ du message du commit, et le pied de page affiche le branch et le nombre de modifications (un clic dessus affiche la zone). Tout ce qui est local fonctionne sans internet, et l'application n'interroge pas le dépôt en permanence : la zone se met à jour après chaque opération, à l'enregistrement d'un fichier du dépôt ou avec le bouton **{{sidebar.refresh}}**.

![Sous-menu Outils → Utiliser Git](img/s29-git-menu.png)

### Git

Les commandes se trouvent dans **{{menu.tools}} → {{menu.tools.git}}** :

- **{{menu.git.init}}**, **{{menu.git.clone}}** et **{{menu.git.open}}** démarrent un dépôt : dans le dossier ouvert (ou dans un dossier choisi), à partir d'une adresse HTTPS ou SSH, ou dans un dossier qui est déjà un dépôt.
- Dans la zone **{{sidebar.git}}**, les fichiers apparaissent sous **{{git.group.staged}}**, **{{git.group.changes}}** et **{{git.group.untracked}}**. Les boutons de chaque ligne préparent (+), retirent de la préparation (−) ou abandonnent les modifications ; un clic sur le nom affiche les différences. Abandonner demande toujours une confirmation, car c'est irréversible.
- Écrivez le message et cliquez sur **{{git.action.commit}}** (ou **Ctrl+Enter** dans le champ). **{{git.amend}}** remplace le dernier commit.
- **{{menu.git.branches}}** crée, change et supprime des branches ; **{{menu.git.history}}** affiche les commits et les différences de chacun ; **{{menu.git.compare}}** compare deux commits, branches ou tags.
- **{{menu.git.fetch}}**, **{{menu.git.pull}}** et **{{menu.git.push}}** synchronisent avec le dépôt distant (aussi avec les boutons du titre de la zone). Les opérations longues peuvent être annulées.
- **{{menu.git.stash}}** met des modifications de côté pour plus tard et **{{menu.git.tags}}** crée des tags (avec envoi facultatif au dépôt distant).
- En cas de conflit de merge, la zone liste les fichiers : ouvrez-les et résolvez les passages marqués, ou conservez **{{git.conflicts.ours}}** ou **{{git.conflicts.theirs}}**, marquez comme résolu et faites le commit ; **{{git.conflicts.abort}}** annule le merge.
- **{{menu.git.settings}}** définit le nom, l'e-mail et d'autres options du dépôt ou globales (la configuration globale demande une confirmation), et permet de choisir un autre exécutable Git.

Si Git n'est pas installé, la zone affiche **{{git.install.title}}** : sous Windows, la commande winget est saisie dans le terminal de l'application (ou la page officielle de téléchargement s'ouvre) ; sous Linux, la commande du gestionnaire de paquets de la distribution (apt, dnf, pacman ou zypper). La commande ne s'exécute pas toute seule : vérifiez-la, appuyez sur Enter, puis sur **{{git.install.recheck}}**.

### GitHub

Dans **{{menu.tools}} → {{menu.tools.github}}**, **{{menu.github.connect}}** relie l'application à votre compte via la GitHub App : l'application affiche un code, vous ouvrez github.com/login/device, vous vous connectez au compte et saisissez le code. Le mot de passe ne passe jamais par l'application, et l'accès est conservé dans le coffre de mots de passe du système (sans coffre, seulement jusqu'à la fermeture de l'application). **{{menu.github.disconnect}}** met fin à la connexion. Le Client ID de la GitHub App se trouve dans **{{menu.github.settings}}**.

Une fois connecté, le même menu propose :

- **{{menu.github.repositories}}** : vos dépôts, à cloner ou à ouvrir dans le navigateur. **{{menu.github.createRepository}}** crée un dépôt et, si le dossier ouvert est un dépôt sans dépôt distant, y publie le branch actuel.
- **{{menu.github.pullRequests}}** et **{{menu.github.issues}}** du dépôt ouvert : lister, créer, commenter, fermer et rouvrir.
- **{{menu.github.releases}}** : les releases et les fichiers de chacune. Créer et supprimer des releases exige une autorisation d'écriture sur le dépôt.
- **{{menu.github.actions}}** : les workflows et leurs exécutions ; un workflow manuel peut être lancé (avec confirmation).

Les mainteneurs et administrateurs du dépôt peuvent aussi, dans les releases, utiliser **{{github.installers.title}}** : l'application déclenche les workflows d'installateurs Windows et Linux pour le tag choisi, suit les exécutions et vérifie les fichiers de checksums. Les fichiers de la release ne sont remplacés que si tout réussit ; en cas d'échec, les fichiers actuels restent en place.

### GitLab

![Fenêtre GitLab avec le pipeline d’un projet, ses jobs et le journal d’un job](img/s46-gitlab.png)

Dans **{{menu.tools}} → {{menu.tools.gitlab}}**, **{{menu.gitlab.connect}}** affiche les instances : GitLab.com est déjà configuré et **{{gitlab.instance.add}}** ajoute un GitLab Self-Managed (nom, adresse https et l’Application ID d’une application OAuth créée sur l’instance). La connexion utilise le code d’appareil, quand l’instance le propose, ou la page d’autorisation dans le navigateur ; le jeton est conservé dans le coffre de mots de passe du système et n’est utilisé que par le processus principal (lors d’un clonage, il passe uniquement dans l’en-tête de la requête Git, jamais dans `.git/config`). Les adresses http ne sont acceptées qu’avec **{{gitlab.instance.allowHttp}}**, sur des réseaux de test.

Une fois connecté, les onglets de la fenêtre proposent :

- **{{menu.gitlab.projects}}** : recherche les projets auxquels vous avez accès, pour les cloner ou choisir le projet des autres onglets (avec un dossier ouvert dont le dépôt distant est sur GitLab, il est choisi automatiquement).
- **{{menu.gitlab.mergeRequests}}** et **{{menu.gitlab.issues}}** : lister, créer, commenter, approuver, fusionner (avec confirmation), fermer et rouvrir.
- **{{menu.gitlab.releases}}** : les releases du projet ; créer et supprimer (avec confirmation) exige la permission de développeur.
- **{{menu.gitlab.pipelines}}** : les pipelines, leurs jobs et le journal d’un job ; relancer, annuler ou démarrer des jobs manuels et exécuter un pipeline (avec confirmation).

## 13. Transfert de fichiers (FTP, FTPS et SFTP)

![Zone Transfert de fichiers connectée à un serveur SFTP, avec un fichier distant ouvert en modification](img/s33-transfer-panel.png)

L’application envoie et télécharge des fichiers sur des serveurs **SFTP** (SSH), **FTPS** (FTP sur TLS, explicite ou implicite) et **FTP**. Les commandes se trouvent dans **{{menu.tools}} → {{menu.tools.transfer}}** ; à la première utilisation, la zone **{{sidebar.transfer}}** apparaît dans la barre latérale (le X la retire et **{{menu.view}} → {{menu.view.sidebarAreas}}** la fait revenir). L’application ne se connecte que sur demande et n’interroge jamais le serveur en continu.

### Connexions

**{{menu.transfer.connections}}** liste les connexions enregistrées ; **{{transfer.connections.new}}** ouvre le formulaire : nom, protocole, hôte, port, nom d’utilisateur, authentification (mot de passe ou, en SFTP, clé privée avec phrase secrète facultative), dossier distant initial, dossier local par défaut, délai et transferts simultanés. **{{transfer.form.test}}** vérifie les informations sans fermer la fenêtre.

- Le mot de passe et la clé privée sont conservés dans le coffre de mots de passe du système (avec **{{transfer.form.remember}}**) ou seulement jusqu’à la fermeture de l’application ; ils ne vont jamais dans le fichier des connexions, dans le cloud ni dans les journaux. Sans mot de passe enregistré, l’application le demande à la connexion.
- **SFTP** : à la première connexion, l’application affiche l’empreinte de la clé du serveur et demande si vous lui faites confiance. Si la clé change ensuite, la connexion est bloquée ; si le changement est légitime, utilisez **{{transfer.form.forgetIdentity}}** dans le formulaire.
- **FTPS** : le certificat est validé normalement. S’il n’est pas approuvé (par exemple auto-signé), l’application affiche ses informations et vous pouvez accepter ce certificat précis ; s’il change, la connexion est bloquée.
- **FTP** n’est pas chiffré : l’identifiant, le mot de passe et les fichiers circulent en clair. Le formulaire vous prévient et, à la première connexion de chaque session, l’application demande confirmation. Préférez SFTP ou FTPS.

**{{menu.transfer.connect}}** se connecte à la connexion en cours (ou affiche la liste) et **{{menu.transfer.disconnect}}** y met fin. Une connexion inactive se ferme d’elle-même après quelques minutes et se rouvre à l’opération suivante.

### Parcourir, envoyer et télécharger

Une fois connecté, la zone de la barre latérale affiche le dossier distant : un double-clic ouvre un dossier ; le clic droit propose ouvrir pour modifier, télécharger, renommer et supprimer (la suppression demande confirmation). Les boutons du titre créent des dossiers et envoient des fichiers dans le dossier affiché.

![Gestionnaire de transferts avec l’ordinateur à gauche, le serveur à droite et la file en bas](img/s34-transfer-manager.png)

**{{menu.transfer.manager}}** affiche côte à côte **{{transfer.manager.local}}** et **{{transfer.manager.remote}}** : sélectionnez des fichiers ou dossiers (Ctrl+clic pour plusieurs) et utilisez **{{transfer.manager.send}}** ou **{{transfer.manager.receive}}**. Le menu propose aussi **{{menu.transfer.uploadCurrent}}**, **{{menu.transfer.uploadFiles}}** et **{{menu.transfer.downloadFiles}}**, et le clic droit sur l’onglet **{{transfer.doc.uploadTo}}** / **{{transfer.doc.uploadToLast}}**.

Les transferts passent par une file avec progression, vitesse et un bouton pour annuler chacun ; en annuler un n’arrête ni les autres ni la navigation. Si la destination existe déjà, l’application demande avant de la remplacer. Les téléchargements sont écrits dans un fichier temporaire et ne reçoivent leur nom définitif qu’à la fin. **{{menu.transfer.settings}}** règle le nombre de transferts simultanés, le nombre de transferts terminés conservés dans la liste et le délai avant la fermeture d’une connexion inactive.

### Modifier des fichiers du serveur

**{{transfer.remote.openEdit}}** (ou un double-clic sur un fichier) télécharge une copie de travail et l’ouvre dans l’éditeur ; la barre d’état indique le serveur et le chemin distant. **Enregistrer n’écrit que sur l’ordinateur** : la barre d’état affiche **{{transfer.remoteEdit.unpublished}}** jusqu’à ce que vous utilisiez **{{transfer.doc.publish}}** (dans la barre d’état, le clic droit de l’onglet ou de l’éditeur, ou **{{menu.transfer.uploadCurrent}}**). Avant de publier, l’application vérifie si le fichier a changé sur le serveur depuis son ouverture ; si c’est le cas, vous choisissez entre **{{transfer.conflict.compare}}**, **{{transfer.conflict.download}}** ou **{{transfer.conflict.overwrite}}**. **{{transfer.doc.refresh}}** et **{{transfer.doc.compare}}** se trouvent aussi dans le clic droit de l’onglet.

## 14. Compte et fichiers dans le cloud

![Premier accès : adresse du serveur](img/s16a-account-server.png)

Avec un compte, vous conservez des fichiers dans le cloud et les ouvrez sur d'autres ordinateurs. Ouvrez le menu **{{menu.preferences}}**.

1. **Adresse du serveur :** la première fois, saisissez l'adresse que votre entreprise ou votre administrateur vous a communiquée. Elle commence par `https://`.
2. **Créer un compte :** cliquez sur **{{account.link.register}}**. L'application ouvre la page des offres cloud du site, dans la même langue ; choisissez l'offre (Gratuito ou payante) et renseignez votre e-mail, votre nom et un mot de passe d'au moins 10 caractères. Le compte n'est pas créé dans l'application.

![Écran de connexion](img/s16-account-login.png)

3. **Se connecter :** utilisez votre e-mail et votre mot de passe. Si vous oubliez le mot de passe, cliquez sur **{{account.link.forgot}}** : vous recevez un code par e-mail et choisissez un nouveau mot de passe.

![Profil de l'utilisateur](img/s18-account-profile.png)

4. **Profil :** dans **{{menu.preferences}}**, ouvrez votre profil pour changer le nom, changer le mot de passe ou vous déconnecter. Quand vous changez le mot de passe, vos autres ordinateurs doivent se reconnecter.

![Liste des fichiers dans le cloud](img/s17-cloud-open.png)

5. **Enregistrer dans le cloud :** **{{menu.file}} → {{menu.file.saveCloud}}**. Choisissez le chemin, par exemple `travail/compte-rendu.md`.
6. **Ouvrir depuis le cloud :** **{{menu.file}} → {{menu.file.openCloud}}** (Ctrl+Shift+O). En haut s'affichent le nombre de fichiers enregistrés, leur taille totale et les limites de votre forfait. Les fichiers sont classés par dossier, comme dans la barre latérale, avec la version, la taille et la date de dernière modification en gris. Double-cliquez sur un fichier pour l'ouvrir ; faites glisser fichiers et dossiers vers un autre dossier (ou vers **{{cloud.root}}**), comme dans la barre latérale, et utilisez le clic droit pour **{{sidebar.rename}}**, **{{sidebar.folderColor}}** et **{{common.delete}}**. Dans un document ouvert depuis le cloud, **Ctrl+S** enregistre de nouveau dans le cloud.

Si le fichier a changé dans le cloud depuis la dernière fois, l'application vous prévient et demande si vous voulez l'écraser. Chaque fichier peut peser jusqu'à 10 Mo. Si votre système n'a pas de coffre d'identifiants, l'application vous prévient que vous devrez vous reconnecter à chaque ouverture.

Lorsque vous êtes connecté, la barre d'état affiche, à gauche de l'icône du cloud, le nombre de fichiers enregistrés et l'espace que vous utilisez dans le cloud, en Mo avec deux décimales (par exemple, `Fichiers : 3   Stockage : 1.25 MB`). Chaque valeur passe à l'orange à 90 % de la limite de votre forfait et au rouge à 100 %. À la limite de fichiers, le cloud n'accepte plus de nouveaux fichiers ; à la limite de stockage, il n'accepte ni nouveaux fichiers ni modifications qui augmentent l'espace utilisé. Dans ces cas, le message **{{cloud.limit.title}}** s'affiche et rien n'est enregistré ; mettre à jour un fichier sans l'agrandir reste possible, et supprimer des fichiers libère le forfait. Le total comprend tous vos fichiers dans le cloud et les textes des documents non encore enregistrés, conservés pour continuer sur un autre ordinateur. La valeur change à chaque enregistrement ou suppression. Un fichier du cloud ouvert sans modifications n'occupe pas d'espace supplémentaire ; seul le texte non enregistré est conservé.

Si le même document est modifié sur deux ordinateurs avant la synchronisation, chaque ordinateur garde son texte, et la version de l'autre s'ouvre dans un nouvel onglet avec « (conflit – autre ordinateur) » dans le nom, pour que rien ne soit perdu.

## 15. Langues

![Sous-menu Préférences → Langue de Meu Editor de Arquivos](img/s08-language-menu.png)

L'application est disponible en **allemand, espagnol, français, anglais, portugais (Brésil) et portugais (Portugal)**. Elle s'ouvre dans la langue de votre système ; s'il n'y a pas de traduction, elle s'ouvre en anglais. Pour en changer, utilisez **{{menu.preferences}} → {{menu.prefs.language}}** : les langues sont classées par ordre alphabétique et la langue actuelle est cochée. Le changement est immédiat et conservé pour la prochaine fois. Ce manuel s'ouvre dans la langue utilisée.

### Installer une nouvelle langue

![Fenêtre des langues](img/s70-languages.png)

D’autres langues peuvent être téléchargées depuis le site de l’application. Dans **{{menu.preferences}} → {{menu.prefs.language}} → {{menu.prefs.installLanguage}}**, la fenêtre **{{languages.title}}** affiche les langues installées et celles disponibles sur le site. **{{languages.install}}** télécharge le pack, vérifie son intégrité et passe l’interface dans la nouvelle langue ; **{{languages.update}}** apparaît lorsque le site propose une version plus récente. Chaque pack contient les textes de l’interface et le manuel traduit. **{{languages.uninstall}}** supprime le pack ; s’il était utilisé, l’application revient à la langue du système ou, à défaut de traduction, à l’anglais. Les textes absents d’un pack s’affichent dans sa langue de base (en général l’anglais).

## 16. Préférences

![Menu Préférences](img/s28-menu-preferences.png)

Le menu **{{menu.preferences}}** regroupe les paramètres de l'application et le compte dans le cloud. Chaque changement s'applique tout de suite et est conservé pour la prochaine fois.

### Préférences

![Fenêtre Préférences](img/s29-preferences.png)

Dans **{{menu.preferences}} → {{menu.prefs.preferences}}** :

- **{{prefs.language}} :** la langue de l'application (la même que **{{menu.preferences}} → {{menu.prefs.language}}**).
- **{{prefs.statusBar}} :** cochez **{{prefs.statusBar.hide}}** pour cacher la barre d'état (comme **{{menu.view}} → {{menu.view.statusBar}}**).
- **{{prefs.iconColor}} :** la couleur des icônes de la barre d'outils.
- **{{prefs.dir}} :** le dossier où s'ouvrent les fenêtres Ouvrir et Enregistrer. **{{prefs.dir.document}}** utilise le dossier du document en cours ; **{{prefs.dir.remember}}** revient au dernier dossier utilisé ; **{{prefs.dir.custom}}** utilise toujours le dossier choisi avec **{{prefs.dir.choose}}**.
- **{{prefs.recent}} :** combien de fichiers apparaissent dans Fichiers récents (de 0 à 20).
- **{{prefs.autocomplete}} :** décochez-la pour que l'éditeur de code ne propose plus de mots et ne complète plus ce que vous tapez.

### Paramètres de style

![Fenêtre Paramètres de style](img/s30-styles.png)

Dans **{{menu.preferences}} → {{menu.prefs.styles}}**, vous choisissez la couleur du texte et la couleur de fond de l'éditeur (48 couleurs, ou **{{styles.default}}** pour suivre le thème clair ou sombre), la police (celles installées sur l'ordinateur), la taille de la police (de 8 à 28) et les couleurs des onglets : non sélectionné et sélectionné. Le cadre d'exemple montre le résultat. **{{styles.reset}}** remet tout comme avant.

### Mappeur de raccourcis clavier

![Fenêtre Mappeur de raccourcis clavier](img/s31-keymap.png)

**{{menu.preferences}} → {{menu.prefs.keymap}}** liste toutes les commandes qui peuvent avoir un raccourci, y compris celles qui n'en ont pas encore.

1. Cherchez la commande par son nom ou par son raccourci dans la zone de recherche.
2. Cliquez sur le raccourci (ou sur **{{keymap.none}}**) et appuyez sur les nouvelles touches. **Échap** annule.
3. Si les touches appartiennent déjà à une autre commande, l'application vous prévient : **{{keymap.replace}}** donne le raccourci à cette commande.

Le **×** supprime le raccourci et la flèche circulaire rétablit celui par défaut. **{{keymap.resetAll}}** annule tous les changements. Les menus, les infobulles de la barre d'outils et la fenêtre des raccourcis affichent toujours les raccourcis en usage.

## 17. Raccourcis clavier

![Fenêtre des raccourcis clavier](img/s14-shortcuts.png)

Pour voir la liste dans l'application, ouvrez **{{menu.help}} → {{menu.help.shortcuts}}** ; pour changer un raccourci, utilisez **{{menu.preferences}} → {{menu.prefs.keymap}}**. Les raccourcis par défaut :

{{shortcuts}}

## 18. Questions fréquentes

**J'ai fermé l'application sans enregistrer. Ai-je perdu mon texte ?**
Non. Le texte non enregistré est conservé automatiquement et revient quand vous rouvrez l'application.

**Pourquoi le Markdown s'ouvre-t-il mis en forme sans que je puisse écrire ?**
C'est le mode lecture. Cliquez sur **{{toolbar.editText}}** (ou Ctrl+Shift+E) pour modifier.

**Mon JSON affiche une erreur, mais il s'ouvre dans un autre programme.**
Le visionneur suit strictement la norme JSON : il n'accepte ni virgule superflue à la fin, ni commentaires, ni apostrophes. Utilisez le bouton de l'erreur pour aller directement au problème.

**Le fichier est volumineux et ne s'ouvre pas.**
La limite est de 50 Mo par fichier.

**Je n'arrive pas à me connecter ni à enregistrer dans le cloud.**
Vérifiez l'adresse du serveur et la connexion internet. Si le message indique que la session a expiré, reconnectez-vous.

**Comment voir la version de l'application ?**
Dans **{{menu.help}} → {{menu.help.about}}**.

## 19. À propos et assistance

![Fenêtre À propos](img/s15-about.png)

![Menu Aide](img/s19-menu-help.png)

**Meu Editor de Arquivos** a été développé par Diego Mendes Rodrigues. L'élément **{{menu.help.support}}** du menu Aide n'est pas encore disponible dans cette version.
