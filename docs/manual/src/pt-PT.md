# Meu Editor de Arquivos — Manual do utilizador

Versão {{version}}

## 1. Bem-vindo

O **Meu Editor de Arquivos** é um editor leve para quem trabalha com textos, notas, scripts, ficheiros de configuração, registos e código. Funciona no Windows 11, no Debian 12 e 13 e no Ubuntu 22.04 ou mais recente, e **não precisa de internet** para editar.

O que vai encontrar:

- separadores para vários ficheiros em simultâneo, com recuperação automática do que escreveu;
- Markdown que abre **formatado**, com um botão para editar o texto;
- um **visualizador de JSON** onde pode abrir e fechar partes do ficheiro;
- pesquisa e substituição num ficheiro ou numa pasta inteira;
- realce de cores para dezenas de linguagens, snippets e macros;
- uma conta de utilizador para guardar ficheiros na nuvem e abri-los noutros computadores;
- interface em seis idiomas.

## 2. Conhecer o ecrã

![Ecrã principal com uma pasta aberta e um documento Markdown](img/s01-main.png)

1. **Barra de menus** (no topo): {{menu.file}}, {{menu.edit}}, {{menu.search}}, {{menu.view}}, {{menu.encoding}}, {{menu.language}}, {{menu.tools}}, {{menu.preferences}} e {{menu.help}}.
2. **Barra superior**: logo abaixo dos menus, com os comandos da aplicação. Por predefinição é o **{{menu.view.topBarRibbon}}**, com separadores; a outra opção é a barra **{{menu.view.topBarSimple}}**, que mostra os ícones adequados ao tipo de documento aberto (veja a secção abaixo). A barra pode ser ocultada em **{{menu.view}} → {{menu.view.toolbar}}**. Do lado direito fica o botão que alterna entre visualizar e editar.
3. **Barra lateral** (à esquerda): no topo, uma lista escolhe a área da aplicação mostrada — **{{sidebar.area.files}}** (documentos abertos, explorador da pasta aberta e, com a conta, a nuvem), **{{sidebar.area.api}}**, **{{sidebar.area.git}}** e **{{sidebar.area.transfer}}** — e a seta ao lado oculta a barra. Com a barra oculta, a seta na margem esquerda volta a mostrá-la; **Ctrl+Shift+B** faz o mesmo.
4. **Separadores**: cada documento tem o seu. Um ponto (●) junto ao nome indica que há alterações ainda não gravadas no ficheiro. **Ctrl+Tab** passa para o separador seguinte e **Ctrl+Shift+Tab** volta ao anterior.
5. **Área de edição**: onde lê e escreve.
6. **Painel inferior**: mostra os resultados da pesquisa em ficheiros. Abre-se sozinho quando usa a pesquisa.
7. **Barra de estado** (em baixo): linha e coluna do cursor, tamanho do ficheiro, codificação, tipo de fim de linha e linguagem do documento.

### Barra superior: friso ou barra simples

![Friso no separador {{ribbon.tab.home}}, com o grupo de formatação de um documento Markdown](img/s39-ribbon.png)

O **{{menu.view.topBarRibbon}}** reúne praticamente todas as funções da aplicação em separadores: **{{ribbon.tab.home}}**, **{{ribbon.tab.insert}}**, **{{ribbon.tab.edit}}**, **{{ribbon.tab.search}}**, **{{ribbon.tab.view}}**, **{{ribbon.tab.data}}**, **{{ribbon.tab.code}}** e **{{ribbon.tab.integrations}}**. Cada separador tem grupos com o nome por baixo; os botões grandes são os mais usados e os botões com seta abrem uma lista. Passe o rato sobre um botão para ver o nome completo e o atalho.

Alguns separadores só aparecem quando servem para o documento ativo e ficam destacados a azul: **{{ribbon.tab.markdown}}**, **{{ribbon.tab.json}}**, **{{ribbon.tab.csv}}**, **{{ribbon.tab.api}}**, **{{ribbon.tab.hex}}**, **{{ribbon.tab.html}}** e **{{ribbon.tab.remote}}** (ficheiro aberto a partir de um servidor das Transferências).

![Separador contextual {{ribbon.tab.csv}} do friso](img/s40-ribbon-csv.png)

No separador **{{ribbon.tab.api}}**, **{{apiRun.send}}**, **{{apiRun.cancel}}** e **{{apiRun.code}}** atuam sobre o pedido, a ligação WebSocket ou a chamada gRPC aberta, como Ctrl+Enter e Esc no respetivo ecrã (no WebSocket, {{apiRun.send}} liga e, já ligado, envia a mensagem; {{apiRun.cancel}} desliga). Os menus seguem as mesmas regras da barra: o que fica indisponível num também fica no outro.

Algumas áreas só ficam disponíveis quando servem para o documento: **{{ribbon.group.html}}** (em {{ribbon.tab.insert}}) só em HTML; **{{ribbon.group.align}}** em texto, código, configuração, SQL, CSV, LaTeX e Markdown; em **{{ribbon.group.bookmarks}}**, só **{{menu.bookmarks.toggle}}** até existir um marcador; **{{ribbon.group.symbols}}** só em linguagens com símbolos (funções, classes...); **{{ribbon.group.json}}** e **{{ribbon.group.xml}}** (em {{ribbon.tab.data}}) só em documentos JSON e XML, ou em texto cujo conteúdo parece JSON ou XML (um .txt que começa com { ou [, ou com <).

Em janelas estreitas o friso encolhe aos poucos: os botões pequenos perdem o texto, depois os grandes ficam pequenos e, por fim, os grupos da direita passam a um botão com a lista dos comandos. Para ganhar espaço, faça duplo clique num separador, use **Ctrl+F1** ou a seta no canto direito: o friso fica fechado, só com os separadores, e clicar num separador abre o painel por cima do editor. A escolha fica guardada.

Em **{{menu.view}} → {{menu.view.topBar}}** (ou em **{{menu.preferences}} → {{prefs.title}}**) pode mudar para a barra **{{menu.view.topBarSimple}}**: apenas ícones, numa linha. Começa sempre com novo, abrir, guardar, guardar todos, anular, refazer, procurar e substituir e depois mostra os ícones do tipo de documento aberto: formatação no Markdown, ferramentas de JSON, de CSV, de código, de XML, de HTML e assim por diante. O que não couber na largura da janela passa para o botão **⋯** ({{bar.more}}).

![Barra simples com os ícones de um documento Markdown](img/s41-simple-bar.png)

Em **{{menu.view}} → {{menu.view.topBar}} → {{menu.view.customizeBar}}** escolhe os ícones de cada tipo de documento: escolha o tipo, inclua ou retire ícones com as setas, mude a ordem e inclua separadores. **{{customizeBar.restore}}** volta à lista original desse tipo.

![Janela {{customizeBar.title}}](img/s42-customize-bar.png)

## 3. Criar e abrir ficheiros

![O botão Novo com a seta que lista os tipos de documento](img/s02-new-menu.png)

- **Novo documento:** clique em **{{toolbar.new}}** ou use **Ctrl+N**. Um documento novo é Markdown (.md). Clique na **seta ao lado do botão** para criar outro tipo: os mais usados ficam no próprio menu e os restantes nas secções {{newGroup.code}}, {{newGroup.scripts}}, {{newGroup.web}} e {{newGroup.data}}. O menu **{{menu.file}}** tem as mesmas opções: **{{menu.file.newMd}}**, **{{menu.file.newTxt}}** e os submenus **Novo - {{newGroup.code}}**, **Novo - {{newGroup.scripts}}**, **Novo - {{newGroup.web}}**, **Novo - {{newGroup.data}}** e **Novo - {{newGroup.api}}**.
- **Abrir ficheiros:** **{{menu.file}} → {{menu.file.open}}** ou **Ctrl+O**. Pode escolher vários ficheiros de uma só vez. O limite é de 50 MB por ficheiro.
- **Abrir uma pasta:** **{{menu.file}} → {{menu.file.openFolder}}** ou **Ctrl+Shift+K**. A pasta aparece no explorador, na barra lateral, e um clique num ficheiro abre-o. Use **{{menu.file.closeFolder}}** para a fechar.
- **Ficheiros recentes:** em **{{menu.file}} → {{menu.file.recent}}**, logo abaixo de **{{menu.file.open}}**, ficam os últimos ficheiros que usou (a quantidade é definida em **{{menu.preferences}} → {{menu.prefs.preferences}}**). Clique num deles para o abrir de novo; **{{sidebar.clearList}}** esvazia a lista.

![Submenu Ficheiro → Ficheiros recentes](img/s36-menu-recent.png)

Se outro programa alterar um ficheiro que tem aberto, a aplicação recarrega-o sozinha. Se tiver alterações suas ainda não gravadas nesse documento, pergunta primeiro. Se o ficheiro for eliminado ou movido, o nome do separador fica a vermelho e riscado.

![Menu Ficheiro](img/s07-menu-file.png)

### Organizar pela barra lateral

Clique com o botão direito numa pasta ou ficheiro da barra lateral, do computador ou da nuvem:

- **{{sidebar.rename}}** (pastas e ficheiros): abre a janela **{{rename.folderTitle}}** ou **{{rename.fileTitle}}** com o nome atual. Escreva o novo nome e clique em **{{rename.submit}}**. O nome não pode ficar vazio nem ter `\ / : * ? " < > |`. Os separadores abertos desse ficheiro, ou dos ficheiros dentro da pasta, passam a usar o novo nome.
- **{{sidebar.folderColor}}** (pastas): abre a janela **{{folderColor.title}}** com doze cores, com a atual marcada. Escolha outra e clique em **{{folderColor.submit}}**. As cores ficam guardadas neste computador.
- **{{common.delete}}** (pastas): só fica disponível quando a pasta está vazia.

A pasta aberta no explorador não pode ser mudada de nome nem eliminada por aqui.

Cada ficheiro tem um ícone conforme o tipo: documentos (.md, .txt, .tex), logs, programação, scripts, web, dados e configuração (as mesmas secções do botão **+**) e um ícone genérico para os restantes.

A barra lateral mostra uma área da aplicação de cada vez: escolha a área na lista do topo (**{{sidebar.area.files}}**, **{{sidebar.area.api}}**, **{{sidebar.area.git}}** e, depois da primeira utilização, **{{sidebar.area.transfer}}**). A escolha fica guardada neste computador, e os comandos do menu **{{menu.tools}}** (Cliente de API, Git, Transferências) mudam a área sozinhos. As secções de cada área ({{sidebar.openDocs}}, {{sidebar.explorer}}, as do Cliente de API e as outras) têm um triângulo à esquerda do nome: clique nele, ou no nome, para abrir ou fechar a secção. Para mudar a ordem, arraste o nome da secção para cima ou para baixo (pelo teclado, Alt+↑ e Alt+↓ com o nome selecionado). A ordem e as secções fechadas ficam guardadas neste computador. Para tirar uma secção da barra lateral, clique no X à direita do nome dela, ou desmarque-a em **{{menu.view}} → {{menu.view.sidebarAreas}}**, no submenu da área; volte a marcá-la para ela regressar ao lugar de antes.

![Submenu Ver → Áreas da barra lateral, com as secções da área Ficheiros](img/s35-sidebar-areas.png)

## 4. Guardar e documentos temporários

- **{{menu.file.save}}** (**Ctrl+S**) grava o documento no ficheiro. Num documento novo, a aplicação pede o nome e a localização.
- **{{menu.file.saveAs}}** (**Ctrl+Alt+S**) grava uma cópia com outro nome ou noutro local.
- **{{menu.file.saveAll}}** (**Ctrl+Shift+S**) grava todos os documentos com alterações.
- **{{menu.file.reopenClosed}}** (**Ctrl+Shift+T**) abre de novo o último ficheiro fechado com Ctrl+W.

**Não perde o que escreveu.** Alguns segundos depois de cada alteração, a aplicação guarda automaticamente todos os documentos abertos, incluindo os que nunca foram guardados. Isto acontece quer guarde, quer não.

Ao **fechar a aplicação**, não é perguntado nada e nada é descartado. Quando a abrir de novo, os separadores, a pasta e o texto ainda não guardado regressam como estavam. Guarde quando quiser gravar no ficheiro propriamente dito.

Ao **fechar um separador** que tem alterações, a aplicação pergunta se quer guardar, não guardar ou cancelar. Duas notas: o histórico de anular (Ctrl+Z) não é guardado entre sessões, e a recuperação automática guarda até 100 MB de texto por guardar.

### Imprimir

**{{menu.file}} → {{menu.file.print}}** (**Ctrl+P**) abre a janela de impressão do sistema, onde escolhe a impressora (ou um PDF), as páginas, a orientação e as margens. Um documento Markdown na visualização formatada sai formatado, tal como aparece no ecrã; os restantes documentos, e o Markdown no modo de edição do texto, saem com o realce de sintaxe e os números de linha. A impressão é sempre no tema claro, com o nome do ficheiro no topo da primeira página e o número da página no rodapé (por exemplo, 2 / 5).

### Exportar

**{{menu.file}} → {{menu.file.export}}** grava o documento noutro formato: **{{menu.export.html}}**, **{{menu.export.rtf}}** (abre no Word e no LibreOffice), **{{menu.export.pdf}}** e **{{menu.export.txt}}**. Na janela, escolha se quer o **{{export.syntax}}** e os **{{export.lineNumbers}}**; um Markdown na visualização formatada sai formatado. **{{menu.export.copyHtml}}** copia o texto colorido para colar num e-mail ou num documento. A exportação usa sempre o tema claro e não depende da internet.

## 5. Editar texto

![Caracteres invisíveis: espaços, tabulações e fim de linha](img/s11-invisibles.png)

Os comandos de edição ficam em **{{menu.edit}}** e as opções de visualização em **{{menu.view}}**.

- **Anular e refazer:** Ctrl+Z e Ctrl+Y.
- **Localizar e substituir** no documento: Ctrl+F e Ctrl+H. Para ir para uma linha, use Ctrl+G.
- **Vários cursores:** mantenha Ctrl premido e clique onde quiser outro cursor.
- **{{menu.edit.columnSelection}}:** mantenha Shift+Ctrl premido e arraste o rato para editar várias linhas na mesma coluna.
- **Linhas:** Ctrl+D duplica a linha (ou a seleção); Ctrl+L elimina a linha; Ctrl+Shift+↑ e Ctrl+Shift+↓ (ou Alt+↑ e Alt+↓) movem a linha; Ctrl+Q (ou Ctrl+/) comenta ou descomenta a linha ou o bloco; Tab e Shift+Tab indentam e removem a indentação.
- **Maiúsculas e minúsculas:** Ctrl+U converte a seleção para minúsculas e Ctrl+Shift+U para MAIÚSCULAS.
- **Tamanho do texto:** Ctrl + roda do rato (ou Ctrl++ e Ctrl+-) aumenta ou diminui o texto.
- **{{menu.edit.lines}}:** {{menu.edit.splitLines}} (Ctrl+I, quebra as linhas longas em até 80 colunas; no Markdown, Ctrl+I continua a ser itálico), {{menu.edit.joinLines}} (Ctrl+J), {{menu.edit.moveLineUp}} (Ctrl+Shift+↑), {{menu.edit.moveLineDown}} (Ctrl+Shift+↓), {{menu.edit.insertLineAbove}} (Ctrl+Alt+Enter), {{menu.edit.insertLineBelow}} (Ctrl+Alt+Shift+Enter), {{menu.edit.sortAsc}} (F9), {{menu.edit.sortDesc}} (Shift+F9), {{menu.edit.removeDuplicates}} (Alt+Shift+D), {{menu.edit.removeEmpty}} (Alt+Shift+L), {{menu.edit.removeEmptyBlank}} e {{menu.edit.trimWhitespace}}. Sem seleção, a remoção de linhas vazias aplica-se a todo o documento.
- **{{menu.edit.indentation}}:** {{menu.edit.indentSpaces}} e o tamanho da tabulação (2, 4 ou 8 colunas).
- **{{menu.view.invisibles}} (Alt+Shift+V):** mostra os espaços (·), as tabulações (→) e o fim de cada linha (¶). É ótimo para encontrar espaços a mais.
- **{{menu.view.wordWrap}}** (Alt+Z) e **{{menu.view.foldAll}} / {{menu.view.unfoldAll}}** ajudam a ler ficheiros compridos.
- **{{menu.view.toolbar}}**, **{{menu.view.statusBar}}** e **{{menu.view.minimap}}** mostram ou escondem a barra de ferramentas, a barra de estado e o minimapa (a vista reduzida do documento à direita do editor). A escolha fica guardada.
- **Tamanho do tipo de letra:** Ctrl++ aumenta, Ctrl+- diminui e Ctrl+0 repõe o tamanho predefinido.
- **Indentação:** em **{{menu.edit}}**, escolha entre espaços ou tabulação e o tamanho (2, 4 ou 8 colunas).
- **{{menu.view.fullScreen}}** (F11, em **{{menu.view}}**): mostra só o documento, a ocupar o ecrã todo. Prima F11 outra vez, ou clique no botão do canto superior direito, para sair.
- **{{menu.view.toggleTheme}}** (em **{{menu.preferences}}**, logo abaixo de **{{menu.prefs.styles}}**): alterna entre o modo claro e o escuro. Enquanto não escolher, a aplicação segue o tema do sistema operativo; a escolha fica guardada para as próximas vezes.

As suas preferências de visualização ficam guardadas para a próxima vez. Os textos internos do editor, como a caixa de pesquisa (Ctrl+F) e a paleta de comandos (F1), aparecem em inglês.

![A aplicação no modo escuro](img/s22-dark-mode.png)

### Letras, espaços e quebras de linha

![Menu Editar com o submenu Converter letras para aberto](img/s20-menu-edit.png)

No fim do menu **{{menu.edit}}** há três submenus:

- **{{menu.edit.eol}}:** converte as quebras de linha do documento para o formato Windows (CRLF), Unix (LF) ou Mac (CR). A conversão marca o documento como alterado; basta guardar para ter efeito.
- **{{menu.edit.case}}:** com um texto selecionado, escolha {{menu.edit.caseUpper}} (Ctrl+Shift+U), {{menu.edit.caseLower}} (Ctrl+U), {{menu.edit.caseTitle}} (Alt+U, inicial maiúscula em cada palavra), {{menu.edit.caseSentence}} (Ctrl+Alt+U, só a primeira letra de cada frase fica maiúscula) ou as versões "misturar": {{menu.edit.caseTitleBlend}} (Alt+Shift+U) e {{menu.edit.caseSentenceBlend}} (Ctrl+Alt+Shift+U), que só põem as iniciais em maiúscula e deixam as outras letras como estão (siglas como API continuam em maiúsculas).
- **{{menu.edit.spaces}}:** {{menu.edit.trimRight}}, {{menu.edit.trimLeft}} e {{menu.edit.trimBoth}} (Alt+Shift+T) aplicam-se à linha do cursor (ou às linhas selecionadas). {{menu.edit.collapseSpaces}} (Alt+Shift+W) troca dois ou mais espaços seguidos por um só no documento inteiro, sem mexer na indentação do início das linhas.

### MD5, SHA-1, SHA-256 e SHA-512

![Janela para gerar o SHA-256 de um texto](img/s21-hash.png)

Em **{{menu.tools}} → {{menu.tools.hashSubmenu}}**, cada algoritmo tem duas opções:

- **{{menu.tools.hashGenerate}}:** abre uma janela; escreva ou cole o texto e o resultado aparece de imediato, logo abaixo. **{{hash.copy}}** leva o resultado para a área de transferência.
- **{{menu.tools.hashSelection}}:** calcula o resultado a partir do texto selecionado no documento e deixa-o na área de transferência, pronto a colar. Aparece um aviso na barra de estado.

### Seleção e colunas

Em **{{menu.edit}} → {{menu.edit.selectionColumns}}**:

- **{{menu.edit.columnEditor}}** (**Ctrl+Alt+K**) trabalha no bloco retangular selecionado (com **Alt+Shift** e o rato, ou **Alt+Shift+C**): insere ou substitui texto em todas as linhas, elimina o bloco, coloca prefixo ou sufixo e numera as linhas, com início, passo e zeros à esquerda.
- **{{menu.edit.splitSelection}}** põe um cursor em cada linha da seleção; **{{menu.edit.cursorAbove}}** e **{{menu.edit.cursorBelow}}** acrescentam cursores.
- **{{menu.edit.selectOccurrences}}** e **{{menu.edit.nextOccurrence}}** selecionam as outras ocorrências da palavra, para editar todas de uma vez.

### Alinhamento e delimitadores

**{{menu.edit}} → {{menu.edit.alignment}}** organiza as linhas selecionadas: **{{menu.align.equals}}** alinha atribuições (`=`, `+=`, `:=`) sem as confundir com comparações; **{{menu.align.separator}}** usa a primeira ocorrência de um carácter à sua escolha; **{{menu.align.delimiters}}** forma colunas em todas as ocorrências, como numa tabela; **{{menu.align.left}}**, **{{menu.align.right}}** e **{{menu.align.remove}}** completam o menu.

Em **{{menu.edit}} → {{menu.edit.brackets}}**, **{{menu.brackets.match}}** salta entre `(` e `)`, `[` e `]`, `{` e `}`; **{{menu.brackets.selectInside}}** (**Ctrl+Alt+B**) seleciona o conteúdo entre eles; **{{menu.brackets.remove}}** apaga o par mais próximo; e itens como **{{menu.brackets.wrapParentheses}}** envolvem a seleção. Delimitadores dentro de textos entre aspas e de comentários são ignorados.

### Inserir HTML

Em documentos HTML, PHP e modelos (Handlebars, Twig, Razor, Liquid), **{{menu.edit}} → {{menu.edit.html}}** monta ligações, imagens, tabelas, listas, títulos e outros elementos numa pequena janela, já com o recuo da linha. O texto selecionado vai para dentro do elemento. Endereços `javascript:` e `vbscript:` são recusados.

### Exibir HTML

![Página HTML com o código à esquerda e a visualização à direita](img/s44-html-preview.png)

Com um documento **.html** ou **.htm** ativo, **{{menu.view}} → {{menu.view.htmlPreview}}** (**Ctrl+Shift+V**) mostra a página ao lado do código. A visualização acompanha a escrita (**{{htmlPreview.auto}}**, com um pequeno atraso ajustável em **{{menu.preferences}} → {{prefs.title}}**); desligada, o painel avisa quando fica desatualizado e **{{menu.view.htmlRefresh}}** atualiza de imediato. **{{menu.view.htmlSplit}}** alterna entre código e página lado a lado e só a página. O mesmo comando fecha a visualização.

A página corre isolada da aplicação. CSS, imagens e tipos de letra com caminho relativo são carregados da pasta do documento (ou da pasta aberta no Explorador que o contém); nada fora dela é lido, e a barra inferior do painel conta os recursos não encontrados ou bloqueados. Recursos da Internet ficam bloqueados: quando a página usa algum, o painel oferece **{{htmlPreview.allowRemote}}** (só imagens, estilos, tipos de letra e multimédia, e só até fechar a visualização). Um documento ainda não guardado mostra só o próprio HTML.

Por predefinição os scripts não correm. **{{menu.view.htmlInteractive}}** liga o JavaScript da página, com uma faixa de aviso permanente e o botão **{{htmlPreview.backToSafe}}**; mesmo assim a página não acede à Internet, aos ficheiros nem à aplicação. Use este modo só com páginas em que confia.

### Ficheiros grandes

![Registo de 1 milhão de linhas aberto como ficheiro grande, com a pesquisa no ficheiro inteiro](img/s43-large-file.png)

Ficheiros de até **4 GB** abrem sem bloquear a aplicação:

- **De 10 a 50 MB — {{large.status.light}}:** o documento inteiro fica no editor e pode ser editado normalmente; o minimapa, a dobragem, o corretor ortográfico e a visualização formatada ficam desativados para manter o editor rápido.
- **De 50 MB a 4 GB — {{large.status.large}}:** o texto é carregado por partes (alguns MB de cada vez) e editado no mesmo editor, com realce de sintaxe, vários cursores e seleção por coluna. Os números de linha são os do ficheiro. Ao deslocar além da parte carregada, usar as setas na primeira ou na última linha, **Ctrl+Home**/**Ctrl+End** ou a barra de posição à direita, a aplicação carrega a parte vizinha. Enquanto o ficheiro é indexado (a barra de estado mostra o progresso), fica só de leitura.

No ficheiro grande, **Ctrl+F** e **Ctrl+H** abrem a barra **{{large.find.find}}**: seguinte e anterior (**Enter**, **Shift+Enter**, **F3**), **{{large.find.all}}** e **{{large.find.replaceAll}}** percorrem o ficheiro inteiro numa tarefa separada, com progresso e **{{large.op.cancel}}**. **Ctrl+G** vai para qualquer linha. Converter a quebra de linha, mudar a codificação, **{{menu.tools.hashSubmenu}} → {{large.hashFile}}** e guardar também valem para o ficheiro inteiro; **{{menu.edit}} → {{large.undoAll}}** anula uma substituição ou conversão. Guardar grava primeiro um ficheiro temporário na mesma pasta e só depois substitui o original; se outro programa tiver alterado o ficheiro, a aplicação pergunta antes.

As ferramentas que precisam do texto inteiro em memória (visualização formatada, árvore do JSON, comparar, imprimir, exportar, formatar e enviar para a nuvem) não estão disponíveis para ficheiros acima de 50 MB. As alterações de um ficheiro grande não são guardadas na sessão: ao fechar, a aplicação pergunta se as deve guardar.

### Visualização hexadecimal

**{{menu.view}} → {{menu.view.hex}}** (**Ctrl+Alt+H**) mostra os bytes do ficheiro guardado: deslocamento, valores hexadecimais e caracteres ASCII. Ficheiros grandes são lidos aos poucos. Escreva sobre os valores para os alterar (**Tab** alterna entre a coluna hexadecimal e a ASCII), procure sequências de bytes ou texto e vá para um deslocamento. As alterações só vão para o disco em **{{hex.save}}**; se outro programa tiver mudado o ficheiro, a aplicação pergunta antes. **{{hex.backToText}}** volta ao editor.

### Comparar ficheiros

![Duas versões de um ficheiro de configuração comparadas lado a lado](img/s32-compare.png)

Em **{{menu.view}} → {{menu.view.compare}} → {{menu.tools.compare}}**, escolha o que fica em cada lado: **{{compare.original}}** à esquerda e **{{compare.modified}}** à direita. Cada lado pode ser um documento aberto (com o texto atual, mesmo sem guardar) ou um ficheiro do computador, escolhido em **{{compare.openFile}}**; escolhendo dois ficheiros de uma vez, cada um vai para um lado. O ficheiro escolhido não abre um separador.

As linhas removidas aparecem a vermelho e as adicionadas a verde, com os trechos alterados destacados dentro da linha. No topo, a aplicação mostra quantas diferenças encontrou (ou que os ficheiros são iguais); as setas **{{compare.previous}}** e **{{compare.next}}** levam de uma diferença a outra. **{{compare.swap}}** troca os lados, **{{compare.inline}}** mostra tudo num só painel e **{{compare.ignoreWhitespace}}** deixa de contar a indentação e os espaços no fim das linhas. A comparação é só de leitura: para alterar, edite o documento.

Em **{{menu.view}} → {{menu.view.compare}}** encontra também **{{menu.compare.withFile}}**, que compara o documento atual com um ficheiro do computador, e **{{menu.compare.withSaved}}**, que mostra o que mudou desde a última gravação. **{{compare.onlyChanges}}** esconde os trechos iguais. Com a janela aberta, **Alt+F5** e **Alt+Shift+F5** levam à diferença seguinte e à anterior.

### Terminal

Em **{{menu.tools}} → {{menu.tools.openTerminal}}** (Ctrl+Shift+Y), abre-se um terminal logo abaixo do documento, na sua pasta pessoal: o PowerShell no Windows e o seu shell (normalmente o bash) no Linux. Escreva os comandos e veja os resultados aí mesmo; o documento continua aberto acima, e o divisor entre os dois pode ser arrastado.

- Cada clique abre mais um terminal, num separador próprio (Terminal 1, Terminal 2…). O **×** do separador fecha o terminal; o comando `exit` também.
- Com texto selecionado no terminal, Ctrl+C copia; sem seleção, Ctrl+C interrompe o comando em execução. Ctrl+V cola.
- Enquanto o cursor está no terminal, as teclas vão para ele (Ctrl+W, Ctrl+R…), e não para os atalhos da aplicação.
- Os terminais não regressam na abertura seguinte da aplicação.

### Consola SSH/Telnet

Em **{{menu.tools}} → {{menu.tools.sshConsole}}** (Ctrl+Shift+J), abre-se uma consola por baixo do documento para trabalhar em servidores remotos por SSH. Clique em **{{remote.newConnection}}**, indique nome, servidor, porta e utilizador e escolha a autenticação: palavra-passe, chave privada (escolhida no computador, com ou sem frase secreta) ou agente SSH. Também é possível passar por um proxy HTTP, SOCKS4 ou SOCKS5.

![Consola SSH com uma sessão aberta por baixo do documento](img/s45-ssh-console.png)

- Na primeira ligação a um servidor, a aplicação mostra a impressão digital da chave dele e pergunta se confia; se a chave mudar depois, a ligação é bloqueada (pode ser um ataque). Para aceitar uma chave nova de propósito, esqueça a identidade antiga em **{{menu.remote.settings}}**.
- Sem palavra-passe guardada, ela é pedida ao ligar. Marque a opção de lembrar para a guardar no cofre protegido do sistema; sem marcar, fica só na memória até fechar a aplicação.
- **{{remote.newSession}}** abre mais uma sessão, num separador próprio; **{{menu.remote.reconnect}}** reabre a sessão caída. Colar várias linhas pede confirmação antes de enviar.
- **{{menu.remote.toggleLog}}** grava num ficheiro local o que aparece no ecrã (pode conter dados sensíveis, por isso há um aviso na primeira vez). A pasta e a retenção ficam nas configurações da consola.
- **{{menu.remote.sftp}}** cria (ou reaproveita) uma ligação SFTP nas Transferências com os mesmos dados e abre o gestor de ficheiros do servidor. Os ficheiros abertos por ela são enviados ao servidor ao guardar (Ctrl+S), verificando antes se mudaram lá.
- O Telnet, sem cifragem, vem desligado. Para equipamentos antigos, ligue-o em **{{menu.remote.settings}}** (há uma confirmação); a palavra-passe de uma ligação Telnet nunca é guardada.

### Corretor ortográfico

![Palavra sublinhada e as sugestões de correção](img/s11a-spelling.png)

Em documentos Markdown, de texto (.txt) e LaTeX, as palavras que não estão no dicionário ficam sublinhadas a vermelho. Código, ligações, endereços, siglas e trechos entre acentos graves não são verificados, e ficheiros de registo e CSV ficam de fora.

- Coloque o cursor na palavra e prima **Ctrl+.** (ou clique com o botão direito e escolha **{{spell.suggestions}}**) para ver as sugestões. Escolha uma para trocar a palavra.
- **{{spell.addToDictionary}}** faz com que a palavra passe a ser aceite, em qualquer idioma.
- **{{menu.tools}} → {{menu.tools.spellCheck}}** (ou **F7**) liga e desliga a verificação.
- O corretor usa o idioma da interface. Para verificar noutro idioma, escolha em **{{menu.tools}} → {{menu.tools.spellSubmenu}}** uma das opções **{{spell.source}}: Deutsch**, **{{spell.source}}: English**… — há dicionários de alemão, espanhol, francês, inglês, português do Brasil e português de Portugal (Acordo Ortográfico de 1990). **{{menu.tools.spellAuto}}** volta a seguir a interface.

Os dicionários vêm com a aplicação: o corretor funciona sem internet.

### Assistente de IA (Ollama)

O **{{ai.title}}** usa um modelo de IA que corre no seu próprio computador, através do Ollama (ollama.com): nada sai para a internet. Abra o painel em **{{menu.tools}} → {{menu.tools.ai}}** ou com **Ctrl+Shift+I**. Se o Ollama ainda não estiver no computador, o próprio painel guia a instalação: no Windows, **{{ai.install.button}}** transfere o instalador oficial, verifica a assinatura digital e abre a janela dele para concluir; no Linux, **{{ai.install.openTerminal}}** escreve o comando oficial no terminal da aplicação para o rever e confirmar (precisa de sudo). Com o Ollama parado, use **{{ai.install.start}}**. Depois, escolha um modelo em **{{ai.install.pullTitle}}** e acompanhe a transferência; **{{ai.install.delete}}** liberta espaço.

- Escolha o modelo, escreva a pergunta e acompanhe a resposta enquanto é gerada; **{{ai.stop}}** interrompe e **{{ai.newChat}}** começa do zero.
- As **{{ai.quick.label}}** trabalham sobre a seleção (ou o documento inteiro): **{{ai.quick.explain}}**, **{{ai.quick.improve}}**, **{{ai.quick.fix}}**, **{{ai.quick.summarize}}**, **{{ai.quick.translate}}**, **{{ai.quick.document}}** e **{{ai.quick.tests}}**.
- Nos blocos de código da resposta, use **{{ai.code.copy}}**, **{{ai.code.insert}}** ou **{{ai.code.replace}}**.
- A conversa fica só na memória e desaparece ao fechar a aplicação. Por omissão, o assistente só comunica com um Ollama deste computador.

## 6. Markdown

![Documento Markdown em modo de edição, com a barra de formatação](img/s03-markdown-edit.png)

Os ficheiros Markdown (.md) abrem **formatados** e pode continuar a escrever diretamente no texto formatado. A barra de ferramentas aplica a formatação no lugar do cursor ou na seleção: títulos, lista com marcadores, lista numerada, recuo, **negrito** (Ctrl+B), *itálico* (Ctrl+I), ~~rasurado~~ (Ctrl+Shift+X), ligação, tabela e remover formatação. Ctrl+Z e Ctrl+Y anulam e refazem.

Para ver e editar o código Markdown, clique em **{{toolbar.editText}}** (ou use **Ctrl+Shift+E**); para voltar ao texto formatado, clique em **{{toolbar.preview}}**. A barra de formatação funciona nos dois modos.

Ao editar no texto formatado, o Markdown é regravado num formato padronizado (por exemplo, listas com `-`). Documentos que têm HTML ficam só de leitura nesse modo, para o HTML não se perder: edite-os em **{{toolbar.editText}}**. Para abrir uma ligação no navegador, use Ctrl+clique. As imagens aparecem como uma etiqueta com o nome, e o endereço é mantido no ficheiro.

## 7. Ficheiros JSON

![Ficheiro JSON em árvore, com um item selecionado](img/s04-json-tree.png)

Os ficheiros .json abrem em **árvore**. Clique na seta de um item para abrir ou fechar essa parte. Use **{{menu.view.unfoldAll}}** e **{{menu.view.foldAll}}** para abrir ou fechar tudo. Ao clicar num item, a barra mostra o respetivo caminho, e pode copiar o **{{json.path}}** ou o **{{json.value}}**. As listas muito grandes são apresentadas aos poucos, com um botão para ver mais.

Para editar, clique em **{{toolbar.editText}}**. No modo de edição, o botão **{{toolbar.formatJson}}** (Shift+Alt+F) organiza o ficheiro.

![Mensagem de erro de um JSON inválido, com linha e coluna](img/s05-json-error.png)

Se o ficheiro tiver um erro, a aplicação explica o problema e indica a linha e a coluna. O botão **{{json.editGoToError}}** abre o editor já no ponto do erro.

### Ferramentas de JSON e XML

Em **{{menu.tools}} → {{menu.tools.structured}}**, o submenu **JSON** formata (**Ctrl+Alt+J**), minimiza, ordena as chaves, valida (incluindo chaves repetidas) e valida com um **JSON Schema** escolhido entre os documentos abertos ou no disco, sem descarregar nada da internet. Também escapa e desfaz o escape de textos para usar dentro de uma string JSON. O submenu **XML** formata (**Ctrl+Alt+X**), minimiza, valida e verifica a estrutura (elemento raiz, contagens, profundidade e namespaces). Entidades e DTDs externos nunca são resolvidos. Os erros aparecem no painel **{{bottom.problems}}** e sublinhados no editor.

### Dados tabulares (CSV)

![Consulta SQL sobre um ficheiro CSV, com o resultado agrupado](img/s37-csv-query.png)

Em **{{menu.tools}} → {{menu.tools.tabular}}**, **{{menu.csv.validate}}** (**Ctrl+Alt+V**) descobre o delimitador, confere se todas as linhas têm o mesmo número de campos, aponta aspas sem fecho e cabeçalhos vazios ou repetidos e sugere o tipo de cada coluna. **{{menu.csv.query}}** consulta os dados com SQL (a tabela chama-se `data`) ou montando a consulta no separador **{{csvQuery.tab.visual}}**: colunas, filtros, agrupamento, ordenação e limite. **Ctrl+Enter** executa e **{{csvQuery.toDocument}}** abre o resultado num separador novo.

## 8. Cliente de API

![Cliente de API com um pedido enviado e a resposta em árvore](img/s23-api-request.png)

O Cliente de API serve para testar serviços na internet (APIs): monta um pedido, envia-o e confere a resposta, sem sair do editor. Cada pedido é um ficheiro **.apireq**, que pode guardar, copiar e versionar como qualquer outro.

### Abrir

- Prima **Ctrl+Shift+A**, ou use **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiClient}}**.
- Ou use **{{menu.file}} → Novo - {{newGroup.api}} → .apireq ({{newType.apireq}})**.

O documento abre no **{{apiClient.builder}}**. Para ver e editar o ficheiro como texto (JSON), clique em **{{toolbar.editText}}**.

### Montar o pedido

Escolha o **{{apiClient.method}}** (GET, POST…) e escreva o endereço em **{{apiClient.url}}**. Os dados ficam em separadores:

- **{{apiClient.tab.params}}**: os parâmetros da query. O que escreve na URL aparece aqui, e vice-versa.
- **{{apiClient.tab.auth}}**: como se identificar no serviço (veja abaixo).
- **{{apiClient.tab.headers}}**: os cabeçalhos do pedido.
- **{{apiClient.tab.body}}**: o conteúdo enviado. Em **{{apiClient.body.type}}** escolhe entre JSON, XML, texto, HTML, formulário, formulário com ficheiros, ficheiro binário, GraphQL, SOAP ou nenhum corpo.
- **{{apiClient.tab.settings}}**: tempo limite, redirecionamentos, proxy, certificados e **{{apiClient.settings.verifyTls}}**. Desligue a verificação apenas em ambientes de teste.

Em qualquer campo, use <code>&#123;&#123;nome&#125;&#125;</code> para inserir uma variável do ambiente ativo.

### Enviar e ver a resposta

Clique em **{{apiClient.send}}** ou prima **Ctrl+Enter**. Enquanto o pedido está em curso, **Esc** cancela o envio. O botão de seta ao lado oferece **{{apiClient.sendDownload}}**, que grava o corpo diretamente num ficheiro (útil para respostas grandes ou binárias).

A resposta mostra o estado, o tempo e o tamanho, e tem os separadores **{{apiClient.response.tab.body}}**, **{{apiClient.response.tab.headers}}**, **{{apiClient.response.tab.cookies}}**, **{{apiClient.response.tab.tests}}** e **{{apiClient.response.tab.timings}}**. O corpo pode ser visto como **{{apiClient.response.view.tree}}** (para abrir e fechar as partes do JSON), **{{apiClient.response.view.pretty}}** ou **{{apiClient.response.view.raw}}**. Use **{{apiClient.response.saveResponse}}** para guardar a resposta num ficheiro .apiresp, e **{{apiClient.response.openBody}}** para a editar como um documento comum.

### Autorização

No separador **{{apiClient.tab.auth}}**, escolha em **{{apiClient.auth.type}}**: API Key, Basic Auth, Bearer Token, OAuth 1.0 ou OAuth 2.0. No OAuth 2.0 existem os fluxos **{{apiClient.oauth.flow.authorizationCode}}**, **{{apiClient.oauth.flow.clientCredentials}}**, **{{apiClient.oauth.flow.deviceCode}}** e **{{apiClient.oauth.flow.password}}**; clique em **{{apiClient.oauth.getToken}}** e, se for preciso, o navegador do sistema abre para autorizar o acesso. Com **{{apiClient.auth.inherit}}**, o pedido usa a autorização definida na coleção.

Para palavras-passe e tokens, use uma variável secreta (veja "Ambientes e segredos"): assim o valor nunca é gravado no ficheiro do pedido.

### Testes e extrações

No separador **{{apiClient.tab.tests}}**:

- **{{apiClient.tests.assertions}}**: regras verificadas a cada envio, como "o estado é igual a 200", "o corpo contém um texto" ou "o JSONPath existe". O resultado aparece no separador **{{apiClient.response.tab.tests}}** da resposta.
- **{{apiClient.tests.extractions}}**: guardam um valor da resposta (por exemplo, um token) numa variável do ambiente, para usar nos pedidos seguintes.

### Ambientes e segredos

![Ambiente de API com uma variável comum e uma secreta](img/s24-api-environment.png)

Um ambiente reúne variáveis, como o endereço do servidor de testes e o de produção. Use **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiEnvironments}}** para criar um (ficheiro **.apienv**) e escolha o ativo no seletor **{{apiClient.env.select}}**.

- Marque **{{apiClient.env.secret}}** nas variáveis sigilosas. O valor fica cifrado neste computador e **não vai para o ficheiro .apienv**.
- Marque **{{apiClient.env.production}}** num ambiente de produção: a aplicação pede confirmação antes de enviar POST, PUT, PATCH e DELETE.
- Os cookies recebidos ficam separados por ambiente; veja-os ou apague-os em **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiCookies}}**.

### Coleções e histórico

Uma coleção é uma pasta com os pedidos e o ficheiro **.apicol**, que guarda a autorização e as variáveis comuns. Na barra lateral, a secção **{{apiClient.col.section}}** mostra as coleções das pastas abertas; use o botão direito para criar pedidos e pastas, **{{apiClient.col.run}}**, **{{apiClient.col.export}}**, **{{apiClient.col.document}}** (gera a documentação da coleção) e **{{apiClient.col.settings}}**.

O **{{apiClient.history.section}}** (também em **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiHistory}}**) lista os últimos pedidos enviados, e pode limpá-lo quando quiser.

### Importar, exportar e gerar código

- **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiImport}}** traz pedidos de curl, Postman, OpenAPI/Swagger, Insomnia, HAR e ficheiros .http. Clique em **{{apiClient.import.analyze}}** para ver o que será importado e escolha **{{apiClient.import.asCollection}}** ou **{{apiClient.import.openInTabs}}**. Colar um comando curl na URL também oferece a importação.
- **{{apiClient.col.export}}** grava a coleção como Postman, OpenAPI, HAR, .http ou curl. Os valores de variáveis secretas nunca são exportados.
- O botão **{{apiClient.code}}** abre **{{apiClient.codegen.title}}** e mostra o pedido em várias linguagens, pronto a copiar.

### Executar uma coleção

Em **{{apiClient.col.run}}**, escolha os pedidos, o ambiente, o número de iterações e o atraso entre eles. Um ficheiro de dados (CSV ou JSON) repete a execução com os valores de cada linha, e **{{apiClient.runner.stopOnFailure}}** interrompe no primeiro erro. Clique em **{{apiClient.runner.start}}**: o resultado abre como relatório (**.apirun**), com totais, tempos e os testes de cada pedido. Em **{{apiClient.report.export}}** o relatório sai em JUnit XML, HTML ou Markdown.

### GraphQL

Em **{{apiClient.body.type}}**, escolha GraphQL para escrever a **{{apiClient.graphql.query}}** e as **{{apiClient.graphql.variables}}**. Com **{{apiClient.graphql.loadSchema}}**, a aplicação lê o schema do servidor, mostra a documentação dos tipos e oferece o preenchimento automático.

Quando a operação escolhida é uma **subscription**, aparece o botão **{{apiClient.graphql.subscribe}}**: a aplicação abre um WebSocket (protocolo graphql-transport-ws) no endereço do pedido e mostra os eventos recebidos logo abaixo do editor. Clique em **{{apiClient.mock.stop}}** para terminar.

### SOAP e WSDL

Em **{{apiClient.body.type}}**, escolha SOAP, a **{{apiClient.soap.version}}** (1.1 ou 1.2) e a SOAPAction; **{{apiClient.soap.template}}** preenche um envelope vazio. Para criar os pedidos a partir de um serviço, use **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiImport}}** com o ficheiro WSDL: cada operação dá origem a um pedido, já com o envelope de exemplo. Nos testes e extrações, o alvo XPath lê respostas XML (por exemplo, <code>//*[local-name()='Resultado']</code>).

### WebSocket

Use **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiWebSocket}}** para criar uma ligação (ficheiro **.apiws**). Escreva o **{{apiClient.ws.url}}** (ws:// ou wss://), os cabeçalhos e os subprotocolos e clique em **{{apiClient.ws.connect}}**. Escreva a mensagem (texto, JSON ou binário em base64) e envie com **Ctrl+Enter**. O **{{apiClient.ws.log}}** mostra as mensagens enviadas e recebidas, com hora e tamanho; é possível filtrar, pausar e limpar. Use **{{apiClient.ws.saveMessage}}** para guardar mensagens que envia com frequência.

### Servidor mock

Um servidor mock responde no lugar da API real, com respostas que já conhece. Na resposta de um pedido guardado, clique em **{{apiClient.response.saveExample}}**: a aplicação guarda o exemplo junto do pedido. Depois, no botão direito da coleção, escolha **{{apiClient.col.mock}}** (ou **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiMock}}**). As rotas vêm dos exemplos guardados ou de um ficheiro OpenAPI; ajuste o estado e o atraso de cada uma e clique em **{{apiClient.mock.start}}**. O servidor só atende neste computador, a menos que marque **{{apiClient.mock.lan}}**, e para sozinho ao fim de 8 horas sem chamadas.

### gRPC

Use **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiGrpc}}** para criar uma chamada (ficheiro **.apigrpc**). Indique o **{{apiClient.grpc.address}}**, marque **{{apiClient.grpc.tls}}** se o servidor o exigir e escolha a **{{apiClient.grpc.source}}**: **{{apiClient.grpc.source.reflection}}** ou **{{apiClient.grpc.source.proto}}**. Clique em **{{apiClient.grpc.load}}**, escolha o serviço e o método e use **{{apiClient.grpc.useTemplate}}** para começar a mensagem em JSON. Chamadas simples e com streaming do servidor usam **{{apiClient.grpc.invoke}}**; com streaming do cliente ou nos dois sentidos, use **{{apiClient.grpc.start}}**, **{{apiClient.grpc.send}}** e **{{apiClient.grpc.end}}**. As mensagens, os metadados e o estado aparecem na lista de eventos.

### Monitores

Um monitor repete a execução de uma coleção a cada tantos minutos e avisa por notificação do sistema quando algo falha (e de novo quando volta a passar). No botão direito da coleção, escolha **{{apiClient.col.monitor}}** (ou **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiMonitor}}**), defina o intervalo, o ambiente e os pedidos e guarde. O gráfico mostra o tempo de cada execução, com as falhas a vermelho; **{{apiClient.monitor.runNow}}** executa de imediato. Os monitores só funcionam com a aplicação aberta e retomam sozinhos quando a volta a abrir.

### Scripts

No separador **{{apiClient.tab.tests}}**, abaixo das asserções, há dois scripts opcionais em JavaScript: **{{apiClient.scripts.pre}}** (pode alterar o URL, os cabeçalhos e o corpo) e **{{apiClient.scripts.post}}** (pode verificar a resposta com <code>test</code> e <code>expect</code> e guardar valores com <code>env.set</code>). O alias <code>pm</code> aceita o básico dos scripts do Postman. Os scripts correm isolados, sem rede, ficheiros nem acesso ao computador, com limite de tempo e de memória; o que escrevem com <code>console.log</code> aparece no bloco **{{apiClient.scripts.console}}** da resposta.

Scripts que não escreveu (importados ou recebidos de outra pessoa) não correm sozinhos: o pedido mostra um aviso com **{{apiClient.scripts.trustCollection}}**. A confiança vale só neste computador e cai se os scripts mudarem.

### IA no Cliente de API

No painel da resposta, **{{ai.api.explain}}** pede ao assistente uma explicação da resposta e **{{ai.api.suggestTests}}** sugere asserções para o separador **{{apiClient.tab.tests}}**. No botão direito da coleção, **{{ai.api.document}}** escreve a documentação. Os cabeçalhos de autenticação e os valores secretos não são enviados ao modelo.

Nos scripts, <code>pm.sendRequest</code> faz pedidos auxiliares (por exemplo, para obter um token), com as mesmas regras de segredos dos pedidos comuns e no máximo 10 por script.

### Segurança

- Todos os pedidos saem do próprio computador, pela aplicação; nada passa por servidores nossos.
- Palavras-passe, tokens e valores secretos ficam no cofre do sistema operativo (cifrados). Se o sistema não tiver cofre, ficam apenas na memória e perdem-se ao fechar a aplicação.
- Estes valores **nunca** vão para os ficheiros (.apireq, .apienv, .apicol), nem para exportações, geração de código, registos ou para a nuvem. O histórico e os cookies também ficam apenas neste computador.
- Apenas as respostas guardadas e os relatórios de uma coleção podem ser sincronizados com a nuvem, e só se ligar **{{apiClient.col.syncResponses}}**.

## 9. Pesquisa em ficheiros

![Painel de pesquisa com os resultados agrupados por ficheiro](img/s06-search.png)

Abra uma pasta e use **{{menu.search}} → {{menu.search.findInFiles}}** (**Ctrl+Shift+F**). O painel inferior abre-se.

1. Escreva o texto e clique em **{{search.run}}** (ou prima Enter).
2. Ajuste a pesquisa com os três botões ao lado: **{{search.caseSensitive}}**, **{{search.wholeWord}}** e **{{search.regex}}**.
3. Para limitar os ficheiros, escreva um filtro, como `*.md, docs/**`.
4. Os resultados aparecem agrupados por ficheiro, com linha e coluna. Clique num resultado para abrir o ficheiro e selecionar o excerto.

Para substituir o texto, escreva o novo no campo de substituição e clique em **{{search.replaceAll}}**. Desmarque os ficheiros que não devem mudar. A aplicação pede confirmação, porque **a substituição é gravada diretamente nos ficheiros e não pode ser anulada pelo editor**. Os ficheiros abertos com alterações por guardar são ignorados, para não perder trabalho.

A pesquisa não entra em pastas como `node_modules` e `.git`, nem em ficheiros binários ou com mais de 5 MB. Mostra, no máximo, 5.000 ocorrências de cada vez.

### Substituição múltipla, Ir para e símbolos

- **{{menu.search.multiReplace}}** (**Ctrl+Shift+H**) aplica uma lista de regras por ordem no documento (ou só na seleção), cada uma com texto ou expressão regular, maiúsculas e palavra inteira. **{{multiReplace.count}}** mostra quantas trocas cada regra fará antes de usar **{{multiReplace.replaceAll}}**, e um Ctrl+Z desfaz tudo.
- **{{menu.search.findNext}}** (**F3**) e **{{menu.search.findPrevious}}** (**Shift+F3**) repetem a última pesquisa.
- **{{menu.search.goTo}}** (**Ctrl+Alt+G**) vai para uma linha e coluna (`120:5`) ou para uma posição em caracteres.
- Em **{{menu.search.symbols}}**, **{{menu.symbols.find}}** (**Ctrl+T**) lista funções, classes e títulos; **{{menu.symbols.definition}}** (**F12**) e **{{menu.symbols.references}}** (**Shift+F12**) usam o próprio editor em TypeScript e JavaScript e, nas restantes linguagens, os documentos abertos e o índice criado por **{{menu.symbols.index}}**.

### Análise de código e painel Problemas

![Painel Problemas com os avisos da análise de um CSV](img/s38-problems.png)

**{{menu.tools}} → {{menu.tools.codeAnalysis}} → {{menu.lint.document}}** (**Ctrl+Alt+L**) confere a sintaxe de JSON, XML e CSV, os diagnósticos do editor (TypeScript, JavaScript, CSS e HTML), espaços no fim das linhas, recuo misturado e comentários TODO. **{{menu.lint.project}}** analisa todos os ficheiros da pasta aberta. Os resultados ficam no painel **{{bottom.problems}}**, ao lado da pesquisa, com filtros por gravidade e por texto; clique num item para ir até ele, ou use **Alt+F8** e **Alt+Shift+F8**. **{{menu.lint.config}}** liga e desliga cada regra.

## 10. Linguagem, codificação e fins de linha

![Menu Codificação](img/s09-menu-encoding.png)

- **{{menu.language}}:** a aplicação escolhe a linguagem pela extensão do ficheiro e usa cores para facilitar a leitura. Para mudar a linguagem de um documento, abra o menu e escolha outra.

![Menu Linguagem](img/s10-menu-language.png)

- **{{menu.encoding}}:** as cinco primeiras opções (**UTF-8**, **{{menu.encoding.utf8bom}}**, **ANSI**, **{{menu.encoding.ucs2be}}** e **{{menu.encoding.ucs2le}}**) releem o ficheiro nessa codificação, para corrigir acentos de um ficheiro aberto na codificação errada; a marcada é a atual. Ficheiros sem BOM que não são UTF-8 válido abrem como **ANSI** (Windows-1252). As opções **Converter para** mantêm o texto e trocam a codificação da próxima gravação; caracteres que não existem em ANSI passam a "?" (a aplicação avisa antes). Escolha também a quebra de linha do **Windows (CRLF)**, do **Unix (LF)** ou do **Mac (CR)**. A conversão marca o documento como alterado; basta guardar para ter efeito.
  - **{{menu.encoding.autoFormat}}** (Alt+Shift+F) remove os espaços duplos do documento (a indentação das linhas mantém-se) e formata-o no padrão da linguagem: Python como Python (PEP 8), C e C++ no estilo LLVM, Java no estilo Google, C# no estilo Microsoft, Go com o gofmt, e JavaScript, TypeScript, JSON, CSS, HTML, Markdown, YAML, PHP e XML com o Prettier; também Lua, Shell e SQL. Funciona sem internet. Nas linguagens sem formatador (Rust, PowerShell, Batch, LaTeX, INI, TOML e texto), só os espaços duplos são removidos, e a barra de estado avisa. Se o código tiver erro de sintaxe, uma janela indica a linha do erro.
  - No Python, se a indentação estiver em falta, é deduzida: depois de uma linha terminada em `:` o bloco abre um nível; blocos de `if`, `for`, `while`, `try` e `with` ficam com a linha seguinte; o corpo de um `def` vai até uma linha em branco ou um `return`. Confirme o resultado, porque em Python a indentação muda o que o programa faz. As aspas ficam como as escreveu. Atenção: espaços duplos dentro de textos entre aspas também são removidos. Ctrl+Z anula tudo de uma vez.
  - **{{menu.encoding.url}}** (Alt+Shift+E) codifica o texto selecionado no formato de endereços web (`minha página` passa a `minha%20p%C3%A1gina`); se o texto já estiver codificado, descodifica. Num endereço completo (`https://…`), os separadores `: / ? & = #` são mantidos.

A codificação e a quebra de linha atuais aparecem na barra de estado.

## 11. Snippets e macros

![Janela de snippets](img/s12-snippets.png)

Os **snippets** são excertos de texto já prontos. Abra **{{menu.tools}} → {{menu.tools.snippets}}**. A aplicação já traz alguns: `data`, `hora`, `codigo`, `tarefa`, `tabela`, `link` e `cabecalho`. Para usar, escreva o atalho no editor e escolha a sugestão (ou prima Ctrl+Espaço), ou clique em **{{snippets.insert}}** na janela. Para criar o seu, clique em **{{snippets.new}}** e dê-lhe um nome, um atalho e o texto. No texto, `$1` e `${2:predefinição}` marcam os locais onde o cursor pára, e `$0` é a posição final. Os snippets da aplicação não podem ser editados, mas pode duplicá-los.

![Janela de macros](img/s13-macros.png)

As **macros** repetem uma sequência que fez. Prima **Ctrl+Shift+R** para começar a gravar, escreva ou edite o que quiser e prima **Ctrl+Shift+R** de novo para parar. Depois, **Ctrl+Shift+M** executa a última gravação. Em **{{menu.tools}} → {{menu.tools.macroSubmenu}} → {{menu.tools.macros}}** escolhe quantas vezes repetir e pode guardar a macro com um nome. É gravado o texto escrito, o texto colado, as teclas de seta, Início, Fim, Retrocesso, Delete, Tab, Enter e os comandos dos menus. Os cliques do rato e o Ctrl+Z não são gravados.

## 12. Controlo de versões (Git, GitHub e GitLab)

![Área Controlo de versões com um ficheiro alterado e a mensagem do commit](img/s28-git-panel.png)

A aplicação trabalha com o Git instalado no computador. Abra a pasta do projeto (**{{menu.file}} → {{menu.file.openFolder}}**): se for um repositório Git, a área **{{sidebar.git}}** da barra lateral mostra o branch atual, os ficheiros alterados e o campo da mensagem do commit, e o rodapé mostra o branch e o número de alterações (um clique nele mostra a área). Tudo o que é local funciona sem internet, e a aplicação não fica a consultar o repositório: a área atualiza-se depois de cada operação, ao guardar um ficheiro do repositório ou com o botão **{{sidebar.refresh}}**.

![Submenu Ferramentas → Utilizar Git](img/s29-git-menu.png)

### Git

Os comandos estão em **{{menu.tools}} → {{menu.tools.git}}**:

- **{{menu.git.init}}**, **{{menu.git.clone}}** e **{{menu.git.open}}** iniciam um repositório: na pasta aberta (ou numa escolhida), a partir de um endereço HTTPS ou SSH, ou numa pasta que já é um repositório.
- Na área **{{sidebar.git}}**, os ficheiros aparecem em **{{git.group.staged}}**, **{{git.group.changes}}** e **{{git.group.untracked}}**. Os botões de cada linha preparam (+), retiram da preparação (−) ou descartam as alterações; um clique no nome mostra as diferenças. Descartar pede sempre confirmação, porque não pode ser desfeito.
- Escreva a mensagem e clique em **{{git.action.commit}}** (ou **Ctrl+Enter** no campo). **{{git.amend}}** substitui o último commit.
- **{{menu.git.branches}}** cria, troca e elimina branches; **{{menu.git.history}}** mostra os commits e as diferenças de cada um; **{{menu.git.compare}}** compara dois commits, branches ou tags.
- **{{menu.git.fetch}}**, **{{menu.git.pull}}** e **{{menu.git.push}}** sincronizam com o remoto (também pelos botões do título da área). As operações demoradas podem ser canceladas.
- **{{menu.git.stash}}** guarda alterações para mais tarde e **{{menu.git.tags}}** cria tags (com envio opcional para o remoto).
- Num conflito de merge, a área lista os ficheiros: abra-os e resolva os trechos marcados, ou fique com **{{git.conflicts.ours}}** ou **{{git.conflicts.theirs}}**, marque como resolvido e faça o commit; **{{git.conflicts.abort}}** desfaz o merge.
- **{{menu.git.settings}}** define o nome, o e-mail e outras opções do repositório ou globais (a configuração global pede confirmação), e permite escolher outro executável do Git.

Se o Git não estiver instalado, a área mostra **{{git.install.title}}**: no Windows, o comando do winget é escrito no terminal da aplicação (ou abre a página oficial de transferência); no Linux, o comando do gestor de pacotes da distribuição (apt, dnf, pacman ou zypper). O comando não é executado sozinho: verifique-o, prima Enter e, depois, **{{git.install.recheck}}**.

### GitHub

Em **{{menu.tools}} → {{menu.tools.github}}**, **{{menu.github.connect}}** liga a aplicação à sua conta através do GitHub App: a aplicação mostra um código, abra github.com/login/device, inicie sessão na conta e escreva o código. A palavra-passe nunca passa pela aplicação, e o acesso fica guardado no cofre de palavras-passe do sistema (sem cofre, só até fechar a aplicação). **{{menu.github.disconnect}}** termina a ligação. O Client ID do GitHub App está em **{{menu.github.settings}}**.

Depois de ligar, o mesmo menu oferece:

- **{{menu.github.repositories}}**: os seus repositórios, para clonar ou abrir no navegador. **{{menu.github.createRepository}}** cria um repositório e, se a pasta aberta for um repositório sem remoto, publica nele o branch atual.
- **{{menu.github.pullRequests}}** e **{{menu.github.issues}}** do repositório aberto: listar, criar, comentar, fechar e reabrir.
- **{{menu.github.releases}}**: os releases e os ficheiros de cada um. Criar e eliminar releases exige permissão de escrita no repositório.
- **{{menu.github.actions}}**: os workflows e as execuções; um workflow manual pode ser executado (com confirmação).

Os mantenedores e administradores do repositório também podem, nos releases, usar **{{github.installers.title}}**: a aplicação dispara os workflows de instaladores do Windows e do Linux para a tag escolhida, acompanha as execuções e verifica os ficheiros de checksums. Os ficheiros do release só são substituídos se tudo correr bem; em caso de falha, os atuais mantêm-se.

### GitLab

![Janela do GitLab com o pipeline de um projeto, os jobs e o registo de um job](img/s46-gitlab.png)

Em **{{menu.tools}} → {{menu.tools.gitlab}}**, **{{menu.gitlab.connect}}** mostra as instâncias: o GitLab.com já vem registado e **{{gitlab.instance.add}}** regista um GitLab Self-Managed (nome, endereço https e o Application ID de uma aplicação OAuth criada na instância). Ligar usa o código de dispositivo, quando a instância o oferece, ou a página de autorização no navegador; o token fica no cofre de palavras-passe do sistema e só é usado pelo processo principal (na clonagem, vai apenas no cabeçalho do pedido do Git, nunca no `.git/config`). Endereços http só são aceites com **{{gitlab.instance.allowHttp}}**, em redes de teste.

Ligado, os separadores da janela oferecem:

- **{{menu.gitlab.projects}}**: pesquisa os projetos a que tem acesso, para clonar ou escolher o projeto dos outros separadores (com uma pasta aberta cujo remoto é do GitLab, este é escolhido automaticamente).
- **{{menu.gitlab.mergeRequests}}** e **{{menu.gitlab.issues}}**: listar, criar, comentar, aprovar, integrar (com confirmação), fechar e reabrir.
- **{{menu.gitlab.releases}}**: as releases do projeto; criar e eliminar (com confirmação) exige permissão de programador.
- **{{menu.gitlab.pipelines}}**: os pipelines, os jobs de cada um e o registo de um job; repetir, cancelar ou iniciar jobs manuais e executar um pipeline (com confirmação).

## 13. Transferência de Ficheiros (FTP, FTPS e SFTP)

![Área Transferência de Ficheiros ligada a um servidor SFTP, com um ficheiro remoto aberto para editar](img/s33-transfer-panel.png)

A aplicação envia e transfere ficheiros de servidores **SFTP** (SSH), **FTPS** (FTP com TLS, explícito ou implícito) e **FTP**. Os comandos estão em **{{menu.tools}} → {{menu.tools.transfer}}**; na primeira utilização, a área **{{sidebar.transfer}}** aparece na lista do topo da barra lateral (pode ser retirada pelo X e voltar por **{{menu.view}} → {{menu.view.sidebarAreas}}**). A aplicação só se liga quando o pede e não fica a consultar o servidor.

### Ligações

**{{menu.transfer.connections}}** lista as ligações registadas; **{{transfer.connections.new}}** abre o registo: nome, protocolo, servidor, porta, utilizador, autenticação (palavra-passe ou, no SFTP, chave privada com frase secreta opcional), pasta remota inicial, pasta local predefinida, tempo limite e transferências simultâneas. **{{transfer.form.test}}** verifica os dados sem fechar a janela.

- A palavra-passe e a chave privada ficam no cofre de palavras-passe do sistema (com **{{transfer.form.remember}}**) ou só até fechar a aplicação; nunca vão para o ficheiro das ligações, para a nuvem nem para os registos. Sem palavra-passe guardada, a aplicação pergunta ao ligar.
- **SFTP**: na primeira ligação, a aplicação mostra a impressão digital da chave do servidor e pergunta se confia nela. Se a chave mudar depois, a ligação é bloqueada; se a mudança for legítima, use **{{transfer.form.forgetIdentity}}** no registo.
- **FTPS**: o certificado é validado normalmente. Se não for fidedigno (por exemplo, autoassinado), a aplicação mostra os dados do certificado e pode aceitar esse certificado específico; se mudar, a ligação é bloqueada.
- **FTP** não tem cifragem: o utilizador, a palavra-passe e os ficheiros passam abertos pela rede. O registo avisa e, na primeira ligação de cada sessão, a aplicação pede confirmação. Prefira SFTP ou FTPS.

**{{menu.transfer.connect}}** liga à ligação em uso (ou mostra a lista) e **{{menu.transfer.disconnect}}** termina. Uma ligação parada fecha sozinha após alguns minutos e reabre na operação seguinte.

### Navegar, enviar e transferir

Ligado, a área da barra lateral mostra a pasta remota: duplo clique entra numa pasta; o botão direito tem abrir para editar, transferir, mudar o nome e eliminar (eliminar pede confirmação). Os botões do título criam pastas e enviam ficheiros para a pasta mostrada.

![Gestor de transferências com o computador à esquerda, o servidor à direita e a fila em baixo](img/s34-transfer-manager.png)

**{{menu.transfer.manager}}** mostra lado a lado **{{transfer.manager.local}}** e **{{transfer.manager.remote}}**: selecione ficheiros ou pastas (Ctrl+clique para vários) e use **{{transfer.manager.send}}** ou **{{transfer.manager.receive}}**. Também há **{{menu.transfer.uploadCurrent}}**, **{{menu.transfer.uploadFiles}}** e **{{menu.transfer.downloadFiles}}** no menu, e **{{transfer.doc.uploadTo}}** / **{{transfer.doc.uploadToLast}}** no botão direito do separador.

As transferências entram numa fila com progresso, velocidade e o botão para cancelar cada uma; cancelar uma não interrompe as outras nem a navegação. Se o destino já existir, a aplicação pergunta antes de substituir. As transferências para o computador são gravadas num ficheiro temporário e só recebem o nome final quando terminam. **{{menu.transfer.settings}}** define quantas transferências correm ao mesmo tempo, quantas concluídas ficam na lista e após quantos minutos a ligação parada fecha.

### Editar ficheiros do servidor

**{{transfer.remote.openEdit}}** (ou duplo clique num ficheiro) transfere uma cópia de trabalho e abre-a no editor; o rodapé mostra o servidor e o caminho remoto. **Guardar grava só no computador**: o rodapé marca **{{transfer.remoteEdit.unpublished}}** até usar **{{transfer.doc.publish}}** (no rodapé, no botão direito do separador ou do editor, ou em **{{menu.transfer.uploadCurrent}}**). Antes de publicar, a aplicação verifica se o ficheiro mudou no servidor desde que foi aberto; se mudou, escolhe entre **{{transfer.conflict.compare}}**, **{{transfer.conflict.download}}** ou **{{transfer.conflict.overwrite}}**. **{{transfer.doc.refresh}}** e **{{transfer.doc.compare}}** também estão no botão direito do separador.

## 14. Conta e ficheiros na nuvem

![Primeiro acesso: endereço do servidor](img/s16a-account-server.png)

Com uma conta, guarda ficheiros na nuvem e abre-os noutros computadores. Abra o menu **{{menu.preferences}}**.

1. **Endereço do servidor:** na primeira vez, indique o endereço que a sua empresa ou o administrador lhe forneceu. Começa por `https://`.
2. **Criar conta:** clique em **{{account.link.register}}**. A aplicação abre a página de planos da nuvem no site, no mesmo idioma; escolha o plano (Gratuito ou pago) e registe o e-mail, o nome e uma palavra-passe com pelo menos 10 caracteres. A conta não é criada dentro da aplicação.

![Ecrã de início de sessão](img/s16-account-login.png)

3. **Iniciar sessão:** use o e-mail e a palavra-passe. Se se esquecer da palavra-passe, clique em **{{account.link.forgot}}**: recebe um código por e-mail e escolhe uma nova palavra-passe.

![Perfil do utilizador](img/s18-account-profile.png)

4. **Perfil:** em **{{menu.preferences}}**, abra o seu perfil para mudar o nome, alterar a palavra-passe ou terminar a sessão. Ao alterar a palavra-passe, os outros computadores têm de iniciar sessão de novo.

![Lista de ficheiros na nuvem](img/s17-cloud-open.png)

5. **Guardar na nuvem:** **{{menu.file}} → {{menu.file.saveCloud}}**. Escolha o caminho, por exemplo `trabalho/ata.md`.
6. **Abrir da nuvem:** **{{menu.file}} → {{menu.file.openCloud}}** (Ctrl+Shift+O). No topo aparecem quantos ficheiros guarda, o tamanho total e os limites do seu plano. Os ficheiros ficam organizados por pasta, como na barra lateral, com a versão, o tamanho e a data da última alteração a cinzento. Faça duplo clique num ficheiro para o abrir; arraste ficheiros e pastas para outra pasta (ou para **{{cloud.root}}**), como na barra lateral, e use o botão direito para **{{sidebar.rename}}**, **{{sidebar.folderColor}}** e **{{common.delete}}**. Num documento aberto da nuvem, **Ctrl+S** volta a guardar na nuvem.

Se o ficheiro tiver mudado na nuvem desde a última vez, a aplicação avisa e pergunta se quer substituí-lo. Cada ficheiro pode ter até 10 MB. Se o seu sistema não tiver cofre de credenciais, a aplicação avisa que terá de iniciar sessão sempre que a abrir.

Com a conta ligada, o rodapé mostra, à esquerda do ícone da nuvem, quantos ficheiros guarda e quanto espaço usa na nuvem, em MB com duas casas decimais (por exemplo, `Ficheiros: 3   Armazenamento: 1.25 MB`). Cada valor fica laranja ao chegar a 90% do limite do seu plano e vermelho ao chegar a 100%. Ao chegar ao limite de ficheiros, a nuvem não aceita ficheiros novos; ao chegar ao limite de armazenamento, não aceita ficheiros novos nem alterações que aumentem o espaço usado. Nesses casos aparece o aviso **{{cloud.limit.title}}** e nada é guardado; atualizar um ficheiro sem aumentar o tamanho continua permitido, e eliminar ficheiros liberta o plano. A conta soma todos os seus ficheiros na nuvem e os textos dos documentos ainda não guardados, que ficam guardados para continuar noutro computador. O valor muda a cada gravação ou eliminação. Um ficheiro da nuvem aberto sem alterações não ocupa espaço a mais; só o texto ainda não guardado é guardado.

Se o mesmo documento for alterado em dois computadores antes de sincronizar, cada computador fica com o seu texto, e a versão do outro abre num separador novo, com "(conflito – outro computador)" no nome, para nada se perder.

## 15. Idiomas

![Submenu Preferências → Idioma do Meu Editor de Arquivos](img/s08-language-menu.png)

A aplicação está disponível em **alemão, espanhol, francês, inglês, português (Brasil) e português (Portugal)**. Abre no idioma do seu sistema; se não existir tradução, abre em inglês. Para mudar, utilize **{{menu.preferences}} → {{menu.prefs.language}}**: os idiomas aparecem por ordem alfabética e o atual fica marcado. A escolha tem efeito de imediato e fica guardada para a próxima vez. Este manual abre no idioma que estiver em uso.

### Instalar um novo idioma

![Janela de idiomas](img/s70-languages.png)

Pode transferir outros idiomas do site da aplicação. Em **{{menu.preferences}} → {{menu.prefs.language}} → {{menu.prefs.installLanguage}}**, a janela **{{languages.title}}** mostra os idiomas instalados e os disponíveis no site. **{{languages.install}}** transfere o pacote, verifica a integridade e muda logo a interface para o novo idioma; **{{languages.update}}** aparece quando o site tiver uma versão mais recente. Cada pacote traz os textos da interface e o manual traduzido. **{{languages.uninstall}}** remove o pacote; se estava em uso, a aplicação volta ao idioma do sistema ou, se não houver tradução, ao inglês. Os textos que faltarem num pacote aparecem no idioma base dele (normalmente o inglês).

## 16. Preferências

![Menu Preferências](img/s28-menu-preferences.png)

O menu **{{menu.preferences}}** reúne as definições da aplicação e a conta na nuvem. Tudo o que alterar vale de imediato e fica guardado para a próxima vez.

### Preferências

![Janela Preferências](img/s29-preferences.png)

Em **{{menu.preferences}} → {{menu.prefs.preferences}}**:

- **{{prefs.language}}:** o idioma da aplicação (o mesmo de **{{menu.preferences}} → {{menu.prefs.language}}**).
- **{{prefs.statusBar}}:** marque **{{prefs.statusBar.hide}}** para esconder a barra de estado (o mesmo que **{{menu.view}} → {{menu.view.statusBar}}**).
- **{{prefs.iconColor}}:** a cor dos ícones da barra de ferramentas.
- **{{prefs.dir}}:** a pasta em que as janelas Abrir e Guardar começam. **{{prefs.dir.document}}** usa a pasta do documento em uso; **{{prefs.dir.remember}}** volta à última pasta usada; **{{prefs.dir.custom}}** usa sempre a pasta escolhida em **{{prefs.dir.choose}}**.
- **{{prefs.recent}}:** quantos ficheiros aparecem nos ficheiros recentes (de 0 a 20).
- **{{prefs.autocomplete}}:** desmarque para o editor de código não sugerir palavras nem completar o que escreve.

### Definições de estilos

![Janela Definições de estilos](img/s30-styles.png)

Em **{{menu.preferences}} → {{menu.prefs.styles}}** escolhe a cor do texto e a cor de fundo do editor (48 cores, ou **{{styles.default}}** para seguir o tema claro ou escuro), o tipo de letra (os instalados no computador), o tamanho (de 8 a 28) e as cores dos separadores: o não selecionado e o selecionado. O quadro de exemplo mostra o resultado. **{{styles.reset}}** volta tudo ao original.

### Mapeador de atalhos do teclado

![Janela Mapeador de atalhos do teclado](img/s31-keymap.png)

Em **{{menu.preferences}} → {{menu.prefs.keymap}}** estão todos os comandos que podem ter atalho, incluindo os que ainda não têm.

1. Procure o comando pelo nome ou pelo atalho na caixa de pesquisa.
2. Clique no atalho (ou em **{{keymap.none}}**) e prima as novas teclas. **Esc** cancela.
3. Se as teclas já forem de outro comando, a aplicação avisa: **{{keymap.replace}}** passa o atalho para este comando.

O **×** remove o atalho e a seta circular repõe o atalho padrão. **{{keymap.resetAll}}** desfaz todas as alterações. Os menus, as dicas da barra de ferramentas e a janela de atalhos mostram sempre os atalhos em uso.

## 17. Atalhos de teclado

![Janela de atalhos de teclado](img/s14-shortcuts.png)

Para ver a lista dentro da aplicação, abra **{{menu.help}} → {{menu.help.shortcuts}}**; para alterar um atalho, use **{{menu.preferences}} → {{menu.prefs.keymap}}**. Os atalhos padrão:

{{shortcuts}}

## 18. Perguntas frequentes

**Fechei a aplicação sem guardar. Perdi o meu texto?**
Não. O texto por guardar é conservado automaticamente e regressa quando abrir a aplicação de novo.

**Porque é que o Markdown abre formatado e não consigo escrever?**
É o modo de leitura. Clique em **{{toolbar.editText}}** (ou Ctrl+Shift+E) para editar.

**O meu JSON mostra um erro, mas abre noutro programa.**
O visualizador segue o padrão rigoroso do JSON: não aceita vírgula a mais no fim, comentários nem aspas simples. Use o botão do erro para ir diretamente ao problema.

**O ficheiro é grande e não abre.**
O limite é de 50 MB por ficheiro.

**Não consigo iniciar sessão nem guardar na nuvem.**
Verifique o endereço do servidor e a ligação à internet. Se a mensagem disser que a sessão expirou, inicie sessão de novo.

**Como vejo a versão da aplicação?**
Em **{{menu.help}} → {{menu.help.about}}**.

## 19. Sobre e suporte

![Janela Sobre](img/s15-about.png)

![Menu Ajuda](img/s19-menu-help.png)

O **Meu Editor de Arquivos** foi desenvolvido por Diego Mendes Rodrigues. O item **{{menu.help.support}}** do menu Ajuda ainda não está disponível nesta versão.
