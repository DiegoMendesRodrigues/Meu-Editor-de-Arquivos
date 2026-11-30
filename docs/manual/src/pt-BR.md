# Meu Editor de Arquivos — Manual do usuário

Versão {{version}}

## 1. Bem-vindo

O **Meu Editor de Arquivos** é um editor leve para quem trabalha com textos, anotações, scripts, arquivos de configuração, logs e código. Ele funciona no Windows 11, no Debian 12 e 13 e no Ubuntu 22.04 ou mais novo, e **não precisa de internet** para editar.

O que você encontra nele:

- abas para vários arquivos ao mesmo tempo, com recuperação automática do que você escreveu;
- Markdown que abre **formatado**, com um botão para editar o texto;
- um **visualizador de JSON** em que você abre e fecha as partes do arquivo;
- busca e substituição em um arquivo ou em uma pasta inteira;
- realce de cores para dezenas de linguagens, snippets e macros;
- conta de usuário para guardar arquivos na nuvem e abri-los em outros computadores;
- tela em seis idiomas.

## 2. Conhecendo a tela

![Tela principal do aplicativo com uma pasta aberta e um documento Markdown](img/s01-main.png)

1. **Barra de menus** (no alto): {{menu.file}}, {{menu.edit}}, {{menu.search}}, {{menu.view}}, {{menu.encoding}}, {{menu.language}}, {{menu.tools}}, {{menu.preferences}} e {{menu.help}}.
2. **Barra superior**: logo abaixo dos menus, com os comandos do aplicativo. Por padrão é a **{{menu.view.topBarRibbon}}**, com abas; a outra opção é a barra **{{menu.view.topBarSimple}}**, que mostra os ícones adequados ao tipo de documento aberto (veja a seção abaixo). A barra pode ser escondida em **{{menu.view}} → {{menu.view.toolbar}}**. No lado direito fica o botão que alterna entre visualizar e editar.
3. **Barra lateral** (à esquerda): no topo, uma lista escolhe a área do aplicativo exibida — **{{sidebar.area.files}}** (documentos abertos, explorador da pasta aberta e, com a conta, a nuvem), **{{sidebar.area.api}}**, **{{sidebar.area.git}}** e **{{sidebar.area.transfer}}** — e a seta ao lado oculta a barra. Com a barra oculta, a seta na borda esquerda a exibe de novo; **Ctrl+Shift+B** faz o mesmo.
4. **Abas**: cada documento tem uma aba. Um ponto (●) ao lado do nome indica que há alterações ainda não gravadas no arquivo. **Ctrl+Tab** passa para a próxima aba e **Ctrl+Shift+Tab** volta para a anterior.
5. **Área de edição**: onde você lê e escreve.
6. **Painel inferior**: mostra os resultados da busca em arquivos. Ele se abre sozinho quando você usa a busca.
7. **Barra de status** (embaixo): linha e coluna do cursor, tamanho do arquivo, codificação, tipo de quebra de linha e linguagem do documento.

### Barra superior: faixa de opções ou barra simples

![Faixa de opções na aba {{ribbon.tab.home}}, com o grupo de formatação de um documento Markdown](img/s39-ribbon.png)

A **{{menu.view.topBarRibbon}}** reúne praticamente todas as funções do aplicativo em abas: **{{ribbon.tab.home}}**, **{{ribbon.tab.insert}}**, **{{ribbon.tab.edit}}**, **{{ribbon.tab.search}}**, **{{ribbon.tab.view}}**, **{{ribbon.tab.data}}**, **{{ribbon.tab.code}}** e **{{ribbon.tab.integrations}}**. Cada aba tem grupos com o nome embaixo; os botões grandes são os mais usados e os botões com seta abrem uma lista. Passe o mouse sobre um botão para ver o nome completo e o atalho.

Algumas abas só aparecem quando servem para o documento ativo e ficam destacadas em azul: **{{ribbon.tab.markdown}}**, **{{ribbon.tab.json}}**, **{{ribbon.tab.csv}}**, **{{ribbon.tab.api}}**, **{{ribbon.tab.hex}}**, **{{ribbon.tab.html}}** e **{{ribbon.tab.remote}}** (arquivo aberto de um servidor das Transferências).

![Aba contextual {{ribbon.tab.csv}} da faixa de opções](img/s40-ribbon-csv.png)

Na aba **{{ribbon.tab.api}}**, **{{apiRun.send}}**, **{{apiRun.cancel}}** e **{{apiRun.code}}** agem sobre a requisição, a conexão WebSocket ou a chamada gRPC aberta, como Ctrl+Enter e Esc na tela dela (no WebSocket, {{apiRun.send}} conecta e, já conectado, envia a mensagem; {{apiRun.cancel}} desconecta). Os menus seguem as mesmas regras da barra: o que fica indisponível num também fica no outro.

Algumas áreas só ficam liberadas quando servem para o documento: **{{ribbon.group.html}}** (em {{ribbon.tab.insert}}) só em HTML; **{{ribbon.group.align}}** em texto, código, configuração, SQL, CSV, LaTeX e Markdown; em **{{ribbon.group.bookmarks}}**, só **{{menu.bookmarks.toggle}}** até existir um marcador; **{{ribbon.group.symbols}}** só em linguagens com símbolos (funções, classes...); **{{ribbon.group.json}}** e **{{ribbon.group.xml}}** (em {{ribbon.tab.data}}) só em documentos JSON e XML, ou em texto cujo conteúdo parece JSON ou XML (um .txt que começa com { ou [, ou com <).

Em janelas estreitas a faixa encolhe aos poucos: os botões pequenos perdem o texto, depois os grandes ficam pequenos e, por fim, os grupos da direita viram um botão com a lista dos comandos. Para ganhar espaço, dê um duplo clique numa aba, use **Ctrl+F1** ou a seta no canto direito: a faixa fica recolhida, só com as abas, e clicar numa aba abre o painel por cima do editor. A escolha fica guardada.

Em **{{menu.view}} → {{menu.view.topBar}}** (ou em **{{menu.preferences}} → {{prefs.title}}**) você troca para a barra **{{menu.view.topBarSimple}}**: só ícones, numa linha. Ela começa sempre com novo, abrir, salvar, salvar todos, desfazer, refazer, buscar e substituir e depois mostra os ícones do tipo de documento aberto: formatação no Markdown, ferramentas de JSON, de CSV, de código, de XML, de HTML e assim por diante. O que não couber na largura da janela vai para o botão **⋯** ({{bar.more}}).

![Barra simples com os ícones de um documento Markdown](img/s41-simple-bar.png)

Em **{{menu.view}} → {{menu.view.topBar}} → {{menu.view.customizeBar}}** você escolhe os ícones de cada tipo de documento: escolha o tipo, inclua ou tire ícones com as setas, mude a ordem e inclua separadores. **{{customizeBar.restore}}** volta à lista original daquele tipo.

![Janela {{customizeBar.title}}](img/s42-customize-bar.png)

## 3. Criar e abrir arquivos

![Botão Novo com a seta que lista os tipos de documento](img/s02-new-menu.png)

- **Novo documento:** clique em **{{toolbar.new}}** ou use **Ctrl+N**. O documento novo é Markdown (.md). Clique na **seta ao lado do botão** para criar um documento de outro tipo: os mais usados ficam no próprio menu e os demais nas seções {{newGroup.code}}, {{newGroup.scripts}}, {{newGroup.web}} e {{newGroup.data}}. O menu **{{menu.file}}** traz as mesmas opções: **{{menu.file.newMd}}**, **{{menu.file.newTxt}}** e os submenus **Novo - {{newGroup.code}}**, **Novo - {{newGroup.scripts}}**, **Novo - {{newGroup.web}}**, **Novo - {{newGroup.data}}** e **Novo - {{newGroup.api}}**.
- **Abrir arquivos:** **{{menu.file}} → {{menu.file.open}}** ou **Ctrl+O**. Você pode escolher vários arquivos de uma vez. O limite é de 50 MB por arquivo.
- **Abrir uma pasta:** **{{menu.file}} → {{menu.file.openFolder}}** ou **Ctrl+Shift+K**. A pasta aparece no explorador, na barra lateral, e um clique em um arquivo o abre. Use **{{menu.file.closeFolder}}** para fechá-la.
- **Arquivos recentes:** em **{{menu.file}} → {{menu.file.recent}}**, logo abaixo de **{{menu.file.open}}**, ficam os últimos arquivos que você usou (a quantidade é definida em **{{menu.preferences}} → {{menu.prefs.preferences}}**). Clique em um deles para abri-lo de novo; **{{sidebar.clearList}}** esvazia a lista.

![Submenu Arquivo → Arquivos recentes](img/s36-menu-recent.png)

Se outro programa alterar um arquivo que você tem aberto, o aplicativo o recarrega sozinho. Se você tiver alterações suas ainda não gravadas naquele documento, ele pergunta antes. Se o arquivo for apagado ou movido, o nome da aba fica em vermelho e riscado.

![Menu Arquivo](img/s07-menu-file.png)

### Organizar pela barra lateral

Clique com o botão direito em uma pasta ou arquivo da barra lateral, do computador ou da nuvem:

- **{{sidebar.rename}}** (pastas e arquivos): abre a janela **{{rename.folderTitle}}** ou **{{rename.fileTitle}}** com o nome atual. Digite o novo nome e clique em **{{rename.submit}}**. O nome não pode ficar vazio nem ter `\ / : * ? " < > |`. As abas abertas desse arquivo, ou dos arquivos dentro da pasta, passam a usar o novo nome.
- **{{sidebar.folderColor}}** (pastas): abre a janela **{{folderColor.title}}** com doze cores, com a atual marcada. Escolha outra e clique em **{{folderColor.submit}}**. As cores ficam guardadas neste computador.
- **{{common.delete}}** (pastas): só fica disponível quando a pasta está vazia.

A pasta aberta no explorador não pode ser renomeada nem excluída por aqui.

Cada arquivo tem um ícone conforme o tipo: documentos (.md, .txt, .tex), logs, programação, scripts, web, dados e configuração (as mesmas seções do botão **+**) e um ícone genérico para os demais.

A barra lateral mostra uma área do aplicativo por vez: escolha a área na lista do topo (**{{sidebar.area.files}}**, **{{sidebar.area.api}}**, **{{sidebar.area.git}}** e, depois do primeiro uso, **{{sidebar.area.transfer}}**). A escolha fica guardada neste computador, e os comandos do menu **{{menu.tools}}** (Cliente de API, Git, Transferências) trocam a área sozinhos. As seções de cada área ({{sidebar.openDocs}}, {{sidebar.explorer}}, as do Cliente de API e as outras) têm um triângulo à esquerda do nome: clique nele, ou no nome, para abrir ou fechar a seção. Para mudar a ordem, arraste o nome da seção para cima ou para baixo (pelo teclado, Alt+↑ e Alt+↓ com o nome selecionado). A ordem e as seções fechadas ficam guardadas neste computador. Para tirar uma seção da barra lateral, clique no X à direita do nome dela, ou desmarque-a em **{{menu.view}} → {{menu.view.sidebarAreas}}**, no submenu da área; marque-a de novo para ela voltar ao lugar de antes.

![Submenu Exibir → Áreas da barra lateral, com as seções da área Arquivos](img/s35-sidebar-areas.png)

## 4. Salvar e documentos temporários

- **{{menu.file.save}}** (**Ctrl+S**) grava o documento no arquivo. Em um documento novo, o aplicativo pede o nome e o local.
- **{{menu.file.saveAs}}** (**Ctrl+Alt+S**) grava uma cópia com outro nome ou em outro lugar.
- **{{menu.file.saveAll}}** (**Ctrl+Shift+S**) grava todos os documentos com alterações.
- **{{menu.file.reopenClosed}}** (**Ctrl+Shift+T**) abre de novo o último arquivo fechado com Ctrl+W.

**Você não perde o que escreveu.** O aplicativo guarda automaticamente, uns segundos depois de cada alteração, todos os documentos abertos, inclusive os que nunca foram salvos. Isso é independente de você salvar ou não.

Ao **fechar o aplicativo**, nada é perguntado e nada é descartado. Quando você abrir de novo, as abas, a pasta e o texto ainda não salvo voltam como estavam. Salve quando quiser gravar no arquivo de verdade.

Ao **fechar uma aba** que tem alterações, o aplicativo pergunta se você quer salvar, não salvar ou cancelar. Duas observações: o histórico de desfazer (Ctrl+Z) não é guardado entre uma abertura e outra, e a recuperação automática guarda até 100 MB de texto não salvo.

### Imprimir

**{{menu.file}} → {{menu.file.print}}** (**Ctrl+P**) abre a janela de impressão do sistema, onde você escolhe a impressora (ou um PDF), as páginas, a orientação e as margens. Um documento Markdown na visualização formatada sai formatado, como aparece na tela; os demais documentos, e o Markdown no modo de edição do texto, saem com o realce de sintaxe e os números de linha. A impressão é sempre no tema claro, com o nome do arquivo no alto da primeira página e o número da página no rodapé (por exemplo, 2 / 5).

### Exportar

**{{menu.file}} → {{menu.file.export}}** grava o documento em outro formato: **{{menu.export.html}}**, **{{menu.export.rtf}}** (abre no Word e no LibreOffice), **{{menu.export.pdf}}** e **{{menu.export.txt}}**. Na janela, escolha se quer o **{{export.syntax}}** e os **{{export.lineNumbers}}**; um Markdown na visualização formatada sai formatado. **{{menu.export.copyHtml}}** copia o texto colorido para colar num e-mail ou num documento. A exportação usa sempre o tema claro e não depende da internet.

## 5. Editando texto

![Caracteres invisíveis: espaços, tabulações e fim de linha](img/s11-invisibles.png)

Os comandos de edição ficam em **{{menu.edit}}**, e os de exibição em **{{menu.view}}**.

- **Desfazer e refazer:** Ctrl+Z e Ctrl+Y.
- **Localizar e substituir** no documento: Ctrl+F e Ctrl+H. Para ir a uma linha, use Ctrl+G.
- **Vários cursores:** segure Ctrl e clique onde quiser um cursor.
- **{{menu.edit.columnSelection}}:** segure Shift+Ctrl e arraste o mouse para editar várias linhas na mesma coluna.
- **Linhas:** Ctrl+D duplica a linha (ou a seleção); Ctrl+L exclui a linha; Ctrl+Shift+↑ e Ctrl+Shift+↓ (ou Alt+↑ e Alt+↓) movem a linha; Ctrl+Q (ou Ctrl+/) comenta ou descomenta a linha ou o bloco; Tab e Shift+Tab indentam e removem a indentação.
- **Maiúsculas e minúsculas:** Ctrl+U converte a seleção para minúsculas e Ctrl+Shift+U para MAIÚSCULAS.
- **Tamanho do texto:** Ctrl + roda do mouse (ou Ctrl++ e Ctrl+-) aumenta ou diminui o texto.
- **{{menu.edit.lines}}:** {{menu.edit.splitLines}} (Ctrl+I, quebra as linhas longas em até 80 colunas; no Markdown, Ctrl+I continua sendo itálico), {{menu.edit.joinLines}} (Ctrl+J), {{menu.edit.moveLineUp}} (Ctrl+Shift+↑), {{menu.edit.moveLineDown}} (Ctrl+Shift+↓), {{menu.edit.insertLineAbove}} (Ctrl+Alt+Enter), {{menu.edit.insertLineBelow}} (Ctrl+Alt+Shift+Enter), {{menu.edit.sortAsc}} (F9), {{menu.edit.sortDesc}} (Shift+F9), {{menu.edit.removeDuplicates}} (Alt+Shift+D), {{menu.edit.removeEmpty}} (Alt+Shift+L), {{menu.edit.removeEmptyBlank}} e {{menu.edit.trimWhitespace}}. Sem seleção, a remoção de linhas vazias vale para todo o documento.
- **{{menu.edit.indentation}}:** {{menu.edit.indentSpaces}} e o tamanho da tabulação (2, 4 ou 8 colunas).
- **{{menu.view.invisibles}} (Alt+Shift+V):** mostra os espaços (·), as tabulações (→) e o fim de cada linha (¶). É ótimo para achar espaços sobrando.
- **{{menu.view.wordWrap}}** (Alt+Z) e **{{menu.view.foldAll}} / {{menu.view.unfoldAll}}** ajudam a ler arquivos longos.
- **{{menu.view.toolbar}}**, **{{menu.view.statusBar}}** e **{{menu.view.minimap}}** mostram ou escondem a barra de ferramentas, a barra de status e o minimapa (a visão reduzida do documento à direita do editor). A escolha fica guardada.
- **Tamanho da letra:** Ctrl++ aumenta, Ctrl+- diminui e Ctrl+0 volta ao tamanho padrão.
- **Indentação:** em **{{menu.edit}}**, escolha entre espaços ou tabulação e o tamanho (2, 4 ou 8 colunas).
- **{{menu.view.fullScreen}}** (F11, em **{{menu.view}}**): mostra só o documento, ocupando a tela toda. Pressione F11 de novo, ou clique no botão do canto superior direito, para sair.
- **{{menu.view.toggleTheme}}** (em **{{menu.preferences}}**, logo abaixo de **{{menu.prefs.styles}}**): alterna entre o modo claro e o escuro. Enquanto você não escolhe, o aplicativo segue o tema do sistema operacional; a escolha fica guardada para as próximas vezes.

As suas preferências de exibição ficam guardadas para a próxima vez. Os textos internos do editor, como a caixa de busca (Ctrl+F) e a paleta de comandos (F1), aparecem em inglês.

![O aplicativo no modo escuro](img/s22-dark-mode.png)

### Letras, espaços e quebras de linha

![Menu Editar com o submenu Converter letras para aberto](img/s20-menu-edit.png)

No fim do menu **{{menu.edit}}** há três submenus:

- **{{menu.edit.eol}}:** converte as quebras de linha do documento para o formato Windows (CRLF), Unix (LF) ou Mac (CR). A conversão marca o documento como alterado; basta salvar para valer.
- **{{menu.edit.case}}:** com um texto selecionado, escolha {{menu.edit.caseUpper}} (Ctrl+Shift+U), {{menu.edit.caseLower}} (Ctrl+U), {{menu.edit.caseTitle}} (Alt+U, inicial maiúscula em cada palavra), {{menu.edit.caseSentence}} (Ctrl+Alt+U, só a primeira letra de cada frase fica maiúscula) ou as versões "misturar": {{menu.edit.caseTitleBlend}} (Alt+Shift+U) e {{menu.edit.caseSentenceBlend}} (Ctrl+Alt+Shift+U), que só colocam as iniciais em maiúscula e deixam as outras letras como estão (siglas como API continuam em maiúsculas).
- **{{menu.edit.spaces}}:** {{menu.edit.trimRight}}, {{menu.edit.trimLeft}} e {{menu.edit.trimBoth}} (Alt+Shift+T) valem para a linha do cursor (ou para as linhas selecionadas). {{menu.edit.collapseSpaces}} (Alt+Shift+W) troca dois ou mais espaços seguidos por um só no documento inteiro, sem mexer na indentação do começo das linhas.

### MD5, SHA-1, SHA-256 e SHA-512

![Janela para gerar o SHA-256 de um texto](img/s21-hash.png)

Em **{{menu.tools}} → {{menu.tools.hashSubmenu}}**, cada algoritmo tem duas opções:

- **{{menu.tools.hashGenerate}}:** abre uma janela; digite ou cole o texto e o resultado aparece na hora, logo abaixo. **{{hash.copy}}** leva o resultado para a área de transferência.
- **{{menu.tools.hashSelection}}:** calcula o resultado a partir do texto selecionado no documento e o deixa na área de transferência, pronto para colar. Um aviso aparece na barra de status.

### Seleção e colunas

Em **{{menu.edit}} → {{menu.edit.selectionColumns}}**:

- **{{menu.edit.columnEditor}}** (**Ctrl+Alt+K**) trabalha no bloco retangular selecionado (com **Alt+Shift** e o mouse, ou **Alt+Shift+C**): insere ou substitui texto em todas as linhas, exclui o bloco, coloca prefixo ou sufixo e numera as linhas, com início, passo e zeros à esquerda.
- **{{menu.edit.splitSelection}}** põe um cursor em cada linha da seleção; **{{menu.edit.cursorAbove}}** e **{{menu.edit.cursorBelow}}** acrescentam cursores.
- **{{menu.edit.selectOccurrences}}** e **{{menu.edit.nextOccurrence}}** selecionam as outras ocorrências da palavra, para editar todas de uma vez.

### Alinhamento e delimitadores

**{{menu.edit}} → {{menu.edit.alignment}}** organiza as linhas selecionadas: **{{menu.align.equals}}** alinha atribuições (`=`, `+=`, `:=`) sem confundir com comparações; **{{menu.align.separator}}** usa a primeira ocorrência de um caractere à sua escolha; **{{menu.align.delimiters}}** forma colunas em todas as ocorrências, como numa tabela; **{{menu.align.left}}**, **{{menu.align.right}}** e **{{menu.align.remove}}** completam o menu.

Em **{{menu.edit}} → {{menu.edit.brackets}}**, **{{menu.brackets.match}}** salta entre `(` e `)`, `[` e `]`, `{` e `}`; **{{menu.brackets.selectInside}}** (**Ctrl+Alt+B**) seleciona o conteúdo entre eles; **{{menu.brackets.remove}}** apaga o par mais próximo; e itens como **{{menu.brackets.wrapParentheses}}** envolvem a seleção. Delimitadores dentro de textos entre aspas e de comentários são ignorados.

### Inserir HTML

Em documentos HTML, PHP e modelos (Handlebars, Twig, Razor, Liquid), **{{menu.edit}} → {{menu.edit.html}}** monta links, imagens, tabelas, listas, títulos e outros elementos numa pequena janela, já com o recuo da linha. O texto selecionado vai para dentro do elemento. Endereços `javascript:` e `vbscript:` são recusados.

### Exibir HTML

![Página HTML com o código à esquerda e a visualização à direita](img/s44-html-preview.png)

Com um documento **.html** ou **.htm** ativo, **{{menu.view}} → {{menu.view.htmlPreview}}** (**Ctrl+Shift+V**) mostra a página ao lado do código. A visualização acompanha a digitação (**{{htmlPreview.auto}}**, com um pequeno atraso ajustável em **{{menu.preferences}} → {{prefs.title}}**); desligada, o painel avisa quando fica desatualizado e **{{menu.view.htmlRefresh}}** atualiza na hora. **{{menu.view.htmlSplit}}** alterna entre código e página lado a lado e só a página. O mesmo comando fecha a visualização.

A página roda isolada do aplicativo. CSS, imagens e fontes com caminho relativo são carregados da pasta do documento (ou da pasta aberta no Explorador que o contém); nada fora dela é lido, e a barra inferior do painel conta os recursos não encontrados ou bloqueados. Recursos da internet ficam bloqueados: quando a página usa algum, o painel oferece **{{htmlPreview.allowRemote}}** (só imagens, estilos, fontes e mídia, e só até fechar a visualização). Um documento ainda não salvo mostra só o próprio HTML.

Por padrão os scripts não rodam. **{{menu.view.htmlInteractive}}** liga o JavaScript da página, com uma faixa de aviso permanente e o botão **{{htmlPreview.backToSafe}}**; mesmo assim a página não acessa a internet, os arquivos nem o aplicativo. Use esse modo só com páginas em que você confia.

### Arquivos grandes

![Log de 1 milhão de linhas aberto como arquivo grande, com a busca no arquivo inteiro](img/s43-large-file.png)

Arquivos de até **4 GB** abrem sem travar o aplicativo:

- **De 10 a 50 MB — {{large.status.light}}:** o documento inteiro fica no editor e pode ser editado normalmente; minimapa, dobra, corretor ortográfico e visualização formatada ficam desligados para manter o editor rápido.
- **De 50 MB a 4 GB — {{large.status.large}}:** o texto é carregado por partes (alguns MB de cada vez) e editado no mesmo editor, com realce de sintaxe, múltiplos cursores e seleção por coluna. Os números de linha são os do arquivo. Ao rolar além da parte carregada, usar as setas na primeira ou na última linha, **Ctrl+Home**/**Ctrl+End** ou a barra de posição à direita, o aplicativo carrega a parte vizinha. Enquanto o arquivo é indexado (a barra de status mostra o progresso), ele fica só para leitura.

No arquivo grande, **Ctrl+F** e **Ctrl+H** abrem a barra **{{large.find.find}}**: próxima e anterior (**Enter**, **Shift+Enter**, **F3**), **{{large.find.all}}** e **{{large.find.replaceAll}}** percorrem o arquivo inteiro numa tarefa separada, com progresso e **{{large.op.cancel}}**. **Ctrl+G** vai para qualquer linha. Converter a quebra de linha, trocar a codificação, **{{menu.tools.hashSubmenu}} → {{large.hashFile}}** e salvar também valem para o arquivo inteiro; **{{menu.edit}} → {{large.undoAll}}** desfaz uma substituição ou conversão. Salvar grava primeiro um arquivo temporário na mesma pasta e só então substitui o original; se outro programa tiver alterado o arquivo, o aplicativo pergunta antes.

Ferramentas que precisam do texto inteiro na memória (visualização formatada, árvore do JSON, comparar, imprimir, exportar, formatar e enviar para a nuvem) não ficam disponíveis para arquivos acima de 50 MB. As alterações de um arquivo grande não são guardadas na sessão: ao fechar, o aplicativo pergunta se deve salvá-las.

### Visualização hexadecimal

**{{menu.view}} → {{menu.view.hex}}** (**Ctrl+Alt+H**) mostra os bytes do arquivo salvo: deslocamento, valores hexadecimais e caracteres ASCII. Arquivos grandes são lidos aos poucos. Digite sobre os valores para alterá-los (**Tab** alterna entre a coluna hexadecimal e a ASCII), procure sequências de bytes ou texto e vá para um deslocamento. As alterações só vão para o disco em **{{hex.save}}**; se outro programa tiver mudado o arquivo, o aplicativo pergunta antes. **{{hex.backToText}}** volta ao editor.

### Comparar arquivos

![Duas versões de um arquivo de configuração comparadas lado a lado](img/s32-compare.png)

Em **{{menu.view}} → {{menu.view.compare}} → {{menu.tools.compare}}**, escolha o que fica em cada lado: **{{compare.original}}** à esquerda e **{{compare.modified}}** à direita. Cada lado pode ser um documento aberto (com o texto atual, mesmo sem salvar) ou um arquivo do computador, escolhido em **{{compare.openFile}}**; escolhendo dois arquivos de uma vez, cada um vai para um lado. O arquivo escolhido não abre uma aba.

As linhas removidas aparecem em vermelho e as adicionadas em verde, com os trechos alterados destacados dentro da linha. No alto, o aplicativo mostra quantas diferenças encontrou (ou que os arquivos são iguais); as setas **{{compare.previous}}** e **{{compare.next}}** levam de uma diferença a outra. **{{compare.swap}}** troca os lados, **{{compare.inline}}** mostra tudo num painel só e **{{compare.ignoreWhitespace}}** deixa de contar a indentação e os espaços no fim das linhas. A comparação é só para leitura: para alterar, edite o documento.

Em **{{menu.view}} → {{menu.view.compare}}** também estão **{{menu.compare.withFile}}**, que compara o documento atual com um arquivo do computador, e **{{menu.compare.withSaved}}**, que mostra o que mudou desde a última gravação. **{{compare.onlyChanges}}** esconde os trechos iguais. Com a janela aberta, **Alt+F5** e **Alt+Shift+F5** levam à próxima diferença e à anterior.

### Terminal

Em **{{menu.tools}} → {{menu.tools.openTerminal}}** (Ctrl+Shift+Y), um terminal abre logo abaixo do documento, na sua pasta pessoal: o PowerShell no Windows e o seu shell (normalmente o bash) no Linux. Digite os comandos e veja os resultados ali mesmo; o documento continua aberto acima, e o divisor entre os dois pode ser arrastado.

- Cada clique abre mais um terminal, numa aba própria (Terminal 1, Terminal 2…). O **×** da aba fecha o terminal; o comando `exit` também.
- Com um texto selecionado no terminal, Ctrl+C copia; sem seleção, Ctrl+C interrompe o comando em execução. Ctrl+V cola.
- Enquanto o cursor está no terminal, as teclas vão para ele (Ctrl+W, Ctrl+R…), e não para os atalhos do aplicativo.
- Os terminais não voltam na próxima abertura do aplicativo.

### Console SSH/Telnet

Em **{{menu.tools}} → {{menu.tools.sshConsole}}** (Ctrl+Shift+J), um console abre abaixo do documento para trabalhar em servidores remotos por SSH. Clique em **{{remote.newConnection}}**, informe nome, servidor, porta e usuário e escolha a autenticação: senha, chave privada (escolhida no computador, com ou sem frase secreta) ou agente SSH. Também é possível passar por um proxy HTTP, SOCKS4 ou SOCKS5.

![Console SSH com uma sessão aberta abaixo do documento](img/s45-ssh-console.png)

- Na primeira conexão com um servidor, o aplicativo mostra a impressão digital da chave dele e pergunta se você confia; se a chave mudar depois, a conexão é bloqueada (pode ser um ataque). Para aceitar uma chave nova de propósito, esqueça a identidade antiga em **{{menu.remote.settings}}**.
- Sem senha salva, ela é pedida ao conectar. Marque a opção de lembrar para guardá-la no cofre protegido do sistema; sem marcar, ela fica só na memória até fechar o aplicativo.
- **{{remote.newSession}}** abre mais uma sessão, numa aba própria; **{{menu.remote.reconnect}}** reabre a sessão caída. Colar várias linhas pede confirmação antes de enviar.
- **{{menu.remote.toggleLog}}** grava num arquivo local o que aparece na tela (pode conter dados sensíveis, por isso há um aviso na primeira vez). A pasta e a retenção ficam nas configurações do console.
- **{{menu.remote.sftp}}** cria (ou reaproveita) uma conexão SFTP nas Transferências com os mesmos dados e abre o gerenciador de arquivos do servidor. Os arquivos abertos por ela são enviados ao servidor ao salvar (Ctrl+S), conferindo antes se mudaram lá.
- Telnet, sem criptografia, vem desligado. Para equipamentos antigos, ligue-o em **{{menu.remote.settings}}** (há uma confirmação); a senha de uma conexão Telnet nunca é guardada.

### Corretor ortográfico

![Palavra sublinhada e as sugestões de correção](img/s11a-spelling.png)

Em documentos Markdown, de texto (.txt) e LaTeX, as palavras que não estão no dicionário ficam sublinhadas em vermelho. Código, links, endereços, siglas e trechos entre crases não são verificados, e arquivos de log e CSV ficam de fora.

- Coloque o cursor na palavra e aperte **Ctrl+.** (ou clique com o botão direito e escolha **{{spell.suggestions}}**) para ver as sugestões. Escolha uma para trocar a palavra.
- **{{spell.addToDictionary}}** faz a palavra ser aceita dali em diante, em qualquer idioma.
- **{{menu.tools}} → {{menu.tools.spellCheck}}** (ou **F7**) liga e desliga a verificação.
- O corretor usa o idioma da interface. Para verificar em outro idioma, escolha em **{{menu.tools}} → {{menu.tools.spellSubmenu}}** uma das opções **{{spell.source}}: Deutsch**, **{{spell.source}}: English**… — há dicionários de alemão, espanhol, francês, inglês, português do Brasil e português de Portugal. **{{menu.tools.spellAuto}}** volta a seguir a interface.

Os dicionários vêm com o aplicativo: o corretor funciona sem internet.

### Assistente de IA (Ollama)

O **{{ai.title}}** usa um modelo de IA que roda no seu próprio computador, pelo Ollama (ollama.com): nada sai para a internet. Abra o painel em **{{menu.tools}} → {{menu.tools.ai}}** ou com **Ctrl+Shift+I**. Se o Ollama ainda não estiver no computador, o próprio painel guia a instalação: no Windows, **{{ai.install.button}}** baixa o instalador oficial, confere a assinatura digital e abre a janela dele para você concluir; no Linux, **{{ai.install.openTerminal}}** digita o comando oficial no terminal do aplicativo para você revisar e confirmar (ele precisa de sudo). Com o Ollama parado, use **{{ai.install.start}}**. Depois, escolha um modelo em **{{ai.install.pullTitle}}** e acompanhe o download; **{{ai.install.delete}}** libera espaço.

- Escolha o modelo, escreva a pergunta e acompanhe a resposta enquanto ela é gerada; **{{ai.stop}}** interrompe e **{{ai.newChat}}** começa do zero.
- As **{{ai.quick.label}}** trabalham sobre a seleção (ou o documento inteiro): **{{ai.quick.explain}}**, **{{ai.quick.improve}}**, **{{ai.quick.fix}}**, **{{ai.quick.summarize}}**, **{{ai.quick.translate}}**, **{{ai.quick.document}}** e **{{ai.quick.tests}}**.
- Nos blocos de código da resposta, use **{{ai.code.copy}}**, **{{ai.code.insert}}** ou **{{ai.code.replace}}**.
- A conversa fica só na memória e some ao fechar o aplicativo. Por padrão, o assistente só conversa com um Ollama deste computador.

## 6. Markdown

![Documento Markdown em modo de edição, com a barra de formatação](img/s03-markdown-edit.png)

Os arquivos Markdown (.md) abrem **formatados** e você pode continuar escrevendo direto no texto formatado. A barra de ferramentas aplica a formatação no lugar do cursor ou na seleção: títulos, lista com marcadores, lista numerada, recuo, **negrito** (Ctrl+B), *itálico* (Ctrl+I), ~~tachado~~ (Ctrl+Shift+X), link, tabela e remover formatação. Ctrl+Z e Ctrl+Y desfazem e refazem.

Para ver e editar o código Markdown, clique em **{{toolbar.editText}}** (ou use **Ctrl+Shift+E**); para voltar ao texto formatado, clique em **{{toolbar.preview}}**. A barra de formatação funciona nos dois modos.

Ao editar no texto formatado, o Markdown é regravado num formato padronizado (por exemplo, listas com `-`). Documentos que têm HTML ficam só para leitura nesse modo, para o HTML não se perder: edite-os pelo **{{toolbar.editText}}**. Para abrir um link no navegador, use Ctrl+clique. As imagens aparecem como uma etiqueta com o nome, e o endereço é mantido no arquivo.

## 7. Arquivos JSON

![Arquivo JSON em árvore, com um item selecionado](img/s04-json-tree.png)

Os arquivos .json abrem em **árvore**. Clique na seta de um item para abrir ou fechar aquela parte. Use **{{menu.view.unfoldAll}}** e **{{menu.view.foldAll}}** para abrir ou fechar tudo. Ao clicar em um item, a barra mostra o caminho dele, e você pode copiar o **{{json.path}}** ou o **{{json.value}}**. Listas muito grandes são mostradas aos poucos, com um botão para ver mais.

Para editar, clique em **{{toolbar.editText}}**. No modo de edição, o botão **{{toolbar.formatJson}}** (Shift+Alt+F) organiza o arquivo.

![Mensagem de erro de um JSON inválido, com linha e coluna](img/s05-json-error.png)

Se o arquivo tiver um erro, o aplicativo explica o problema e diz a linha e a coluna. O botão **{{json.editGoToError}}** abre o editor já no ponto do erro.

### Ferramentas de JSON e XML

Em **{{menu.tools}} → {{menu.tools.structured}}**, o submenu **JSON** formata (**Ctrl+Alt+J**), minimiza, ordena as chaves, valida (inclusive chaves repetidas) e valida com um **JSON Schema** escolhido entre os documentos abertos ou no disco, sem baixar nada da internet. Também escapa e desfaz o escape de textos para usar dentro de uma string JSON. O submenu **XML** formata (**Ctrl+Alt+X**), minimiza, valida e verifica a estrutura (elemento raiz, contagens, profundidade e namespaces). Entidades e DTDs externos nunca são resolvidos. Os erros aparecem no painel **{{bottom.problems}}** e sublinhados no editor.

### Dados tabulares (CSV)

![Consulta SQL sobre um arquivo CSV, com o resultado agrupado](img/s37-csv-query.png)

Em **{{menu.tools}} → {{menu.tools.tabular}}**, **{{menu.csv.validate}}** (**Ctrl+Alt+V**) descobre o delimitador, confere se todas as linhas têm o mesmo número de campos, aponta aspas sem fechamento e cabeçalhos vazios ou repetidos e sugere o tipo de cada coluna. **{{menu.csv.query}}** consulta os dados com SQL (a tabela se chama `data`) ou montando a consulta na aba **{{csvQuery.tab.visual}}**: colunas, filtros, agrupamento, ordenação e limite. **Ctrl+Enter** executa e **{{csvQuery.toDocument}}** abre o resultado numa aba nova.

## 8. Cliente de API

![Cliente de API com uma requisição enviada e a resposta em árvore](img/s23-api-request.png)

O Cliente de API serve para testar serviços na internet (APIs): você monta uma requisição, envia e confere a resposta, sem sair do editor. Cada requisição é um arquivo **.apireq**, que você guarda, copia e versiona como qualquer outro.

### Abrir

- Aperte **Ctrl+Shift+A**, ou use **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiClient}}**.
- Ou use **{{menu.file}} → Novo - {{newGroup.api}} → .apireq ({{newType.apireq}})**.

O documento abre no **{{apiClient.builder}}**. Para ver e editar o arquivo como texto (JSON), clique em **{{toolbar.editText}}**.

### Montar a requisição

Escolha o **{{apiClient.method}}** (GET, POST…) e digite o endereço em **{{apiClient.url}}**. Os dados ficam em abas:

- **{{apiClient.tab.params}}**: os parâmetros da query. O que você digita na URL aparece aqui, e vice-versa.
- **{{apiClient.tab.auth}}**: como se identificar no serviço (veja abaixo).
- **{{apiClient.tab.headers}}**: os cabeçalhos da requisição.
- **{{apiClient.tab.body}}**: o conteúdo enviado. Em **{{apiClient.body.type}}** você escolhe entre JSON, XML, texto, HTML, formulário, formulário com arquivos, arquivo binário, GraphQL, SOAP ou nenhum corpo.
- **{{apiClient.tab.settings}}**: tempo limite, redirecionamentos, proxy, certificados e **{{apiClient.settings.verifyTls}}**. Desligue a verificação só em ambientes de teste.

Em qualquer campo, use <code>&#123;&#123;nome&#125;&#125;</code> para inserir uma variável do ambiente ativo.

### Enviar e ver a resposta

Clique em **{{apiClient.send}}** ou aperte **Ctrl+Enter**. Enquanto a requisição está em andamento, **Esc** cancela o envio. O botão de seta ao lado oferece **{{apiClient.sendDownload}}**, que grava o corpo direto num arquivo (útil para respostas grandes ou binárias).

A resposta mostra o status, o tempo e o tamanho, e tem as abas **{{apiClient.response.tab.body}}**, **{{apiClient.response.tab.headers}}**, **{{apiClient.response.tab.cookies}}**, **{{apiClient.response.tab.tests}}** e **{{apiClient.response.tab.timings}}**. O corpo pode ser visto como **{{apiClient.response.view.tree}}** (para abrir e fechar as partes do JSON), **{{apiClient.response.view.pretty}}** ou **{{apiClient.response.view.raw}}**. Use **{{apiClient.response.saveResponse}}** para guardar a resposta num arquivo .apiresp, e **{{apiClient.response.openBody}}** para editá-la como um documento comum.

### Autorização

Na aba **{{apiClient.tab.auth}}**, escolha em **{{apiClient.auth.type}}**: API Key, Basic Auth, Bearer Token, OAuth 1.0 ou OAuth 2.0. No OAuth 2.0 há os fluxos **{{apiClient.oauth.flow.authorizationCode}}**, **{{apiClient.oauth.flow.clientCredentials}}**, **{{apiClient.oauth.flow.deviceCode}}** e **{{apiClient.oauth.flow.password}}**; clique em **{{apiClient.oauth.getToken}}** e, se for preciso, o navegador do sistema abre para você autorizar o acesso. Com **{{apiClient.auth.inherit}}**, a requisição usa a autorização definida na coleção.

Para senhas e tokens, use uma variável secreta (veja "Ambientes e segredos"): assim o valor nunca é gravado no arquivo da requisição.

### Testes e extrações

Na aba **{{apiClient.tab.tests}}**:

- **{{apiClient.tests.assertions}}**: regras conferidas a cada envio, como "o status é igual a 200", "o corpo contém um texto" ou "o JSONPath existe". O resultado aparece na aba **{{apiClient.response.tab.tests}}** da resposta.
- **{{apiClient.tests.extractions}}**: guardam um valor da resposta (por exemplo, um token) numa variável do ambiente, para usar nas próximas requisições.

### Ambientes e segredos

![Ambiente de API com uma variável comum e uma secreta](img/s24-api-environment.png)

Um ambiente reúne variáveis, como o endereço do servidor de testes e o de produção. Use **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiEnvironments}}** para criar um (arquivo **.apienv**) e escolha o ativo no seletor **{{apiClient.env.select}}**.

- Marque **{{apiClient.env.secret}}** nas variáveis sigilosas. O valor fica cifrado neste computador e **não vai para o arquivo .apienv**.
- Marque **{{apiClient.env.production}}** num ambiente de produção: o aplicativo pede confirmação antes de enviar POST, PUT, PATCH e DELETE.
- Os cookies recebidos ficam separados por ambiente; veja ou apague em **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiCookies}}**.

### Coleções e histórico

Uma coleção é uma pasta com as requisições e o arquivo **.apicol**, que guarda a autorização e as variáveis comuns. Na barra lateral, a seção **{{apiClient.col.section}}** mostra as coleções das pastas abertas; use o botão direito para criar requisições e pastas, **{{apiClient.col.run}}**, **{{apiClient.col.export}}**, **{{apiClient.col.document}}** (gera a documentação da coleção) e **{{apiClient.col.settings}}**.

O **{{apiClient.history.section}}** (também em **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiHistory}}**) lista as últimas requisições enviadas, e você pode limpá-lo quando quiser.

### Importar, exportar e gerar código

- **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiImport}}** traz requisições de curl, Postman, OpenAPI/Swagger, Insomnia, HAR e arquivos .http. Clique em **{{apiClient.import.analyze}}** para ver o que será importado e escolha **{{apiClient.import.asCollection}}** ou **{{apiClient.import.openInTabs}}**. Colar um comando curl na URL também oferece a importação.
- **{{apiClient.col.export}}** grava a coleção como Postman, OpenAPI, HAR, .http ou curl. Os valores de variáveis secretas nunca são exportados.
- O botão **{{apiClient.code}}** abre **{{apiClient.codegen.title}}** e mostra a requisição em várias linguagens, pronta para copiar.

### Executar uma coleção

Em **{{apiClient.col.run}}**, escolha as requisições, o ambiente, o número de iterações e o atraso entre elas. Um arquivo de dados (CSV ou JSON) repete a execução com os valores de cada linha, e **{{apiClient.runner.stopOnFailure}}** interrompe no primeiro erro. Clique em **{{apiClient.runner.start}}**: o resultado abre como relatório (**.apirun**), com totais, tempos e os testes de cada requisição. Em **{{apiClient.report.export}}** o relatório sai em JUnit XML, HTML ou Markdown.

### GraphQL

Em **{{apiClient.body.type}}**, escolha GraphQL para escrever a **{{apiClient.graphql.query}}** e as **{{apiClient.graphql.variables}}**. Com **{{apiClient.graphql.loadSchema}}**, o aplicativo lê o schema do servidor, mostra a documentação dos tipos e oferece o autocompletar.

Quando a operação escolhida é uma **subscription**, aparece o botão **{{apiClient.graphql.subscribe}}**: o aplicativo abre um WebSocket (protocolo graphql-transport-ws) no endereço da requisição e mostra os eventos recebidos logo abaixo do editor. Clique em **{{apiClient.mock.stop}}** para encerrar.

### SOAP e WSDL

Em **{{apiClient.body.type}}**, escolha SOAP, a **{{apiClient.soap.version}}** (1.1 ou 1.2) e a SOAPAction; **{{apiClient.soap.template}}** preenche um envelope vazio. Para criar as requisições a partir de um serviço, use **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiImport}}** com o arquivo WSDL: cada operação vira uma requisição, já com o envelope de exemplo. Nos testes e extrações, o alvo XPath lê respostas XML (por exemplo, <code>//*[local-name()='Resultado']</code>).

### WebSocket

Use **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiWebSocket}}** para criar uma conexão (arquivo **.apiws**). Digite a **{{apiClient.ws.url}}** (ws:// ou wss://), os cabeçalhos e os subprotocolos e clique em **{{apiClient.ws.connect}}**. Escreva a mensagem (texto, JSON ou binário em base64) e envie com **Ctrl+Enter**. O **{{apiClient.ws.log}}** mostra as mensagens enviadas e recebidas, com hora e tamanho; dá para filtrar, pausar e limpar. Use **{{apiClient.ws.saveMessage}}** para guardar mensagens que você envia sempre.

### Servidor mock

Um servidor mock responde no lugar da API real, com respostas que você já conhece. Na resposta de uma requisição salva, clique em **{{apiClient.response.saveExample}}**: o aplicativo guarda o exemplo junto da requisição. Depois, no botão direito da coleção, escolha **{{apiClient.col.mock}}** (ou **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiMock}}**). As rotas vêm dos exemplos salvos ou de um arquivo OpenAPI; ajuste o status e o atraso de cada uma e clique em **{{apiClient.mock.start}}**. O servidor atende só neste computador, a menos que você marque **{{apiClient.mock.lan}}**, e para sozinho depois de 8 horas sem chamadas.

### gRPC

Use **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiGrpc}}** para criar uma chamada (arquivo **.apigrpc**). Informe o **{{apiClient.grpc.address}}**, marque **{{apiClient.grpc.tls}}** se o servidor exigir, e escolha a **{{apiClient.grpc.source}}**: **{{apiClient.grpc.source.reflection}}** ou **{{apiClient.grpc.source.proto}}**. Clique em **{{apiClient.grpc.load}}**, escolha o serviço e o método, e use **{{apiClient.grpc.useTemplate}}** para começar a mensagem em JSON. Chamadas simples e com streaming do servidor usam **{{apiClient.grpc.invoke}}**; com streaming do cliente ou nos dois sentidos, use **{{apiClient.grpc.start}}**, **{{apiClient.grpc.send}}** e **{{apiClient.grpc.end}}**. As mensagens, os metadados e o status aparecem na lista de eventos.

### Monitores

Um monitor repete a execução de uma coleção a cada tantos minutos e avisa por notificação do sistema quando algo falha (e de novo quando volta a passar). No botão direito da coleção, escolha **{{apiClient.col.monitor}}** (ou **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiMonitor}}**), defina o intervalo, o ambiente e as requisições, e salve. O gráfico mostra o tempo de cada execução, com as falhas em vermelho; **{{apiClient.monitor.runNow}}** roda na hora. Os monitores só rodam com o aplicativo aberto e voltam sozinhos quando você o abre de novo.

### Scripts

Na aba **{{apiClient.tab.tests}}**, abaixo das asserções, há dois scripts opcionais em JavaScript: **{{apiClient.scripts.pre}}** (pode mudar a URL, os cabeçalhos e o corpo) e **{{apiClient.scripts.post}}** (pode conferir a resposta com <code>test</code> e <code>expect</code> e guardar valores com <code>env.set</code>). O alias <code>pm</code> aceita o básico dos scripts do Postman. Os scripts rodam isolados, sem rede, arquivos nem acesso ao computador, com limite de tempo e de memória; o que eles escrevem com <code>console.log</code> aparece no bloco **{{apiClient.scripts.console}}** da resposta.

Scripts que você não escreveu (importados ou recebidos de outra pessoa) não rodam sozinhos: a requisição mostra um aviso com **{{apiClient.scripts.trustCollection}}**. A confiança vale só neste computador e cai se os scripts mudarem.

### IA no Cliente de API

No painel da resposta, **{{ai.api.explain}}** pede ao assistente uma explicação da resposta e **{{ai.api.suggestTests}}** sugere asserções para a aba **{{apiClient.tab.tests}}**. No botão direito da coleção, **{{ai.api.document}}** escreve a documentação. Os cabeçalhos de autenticação e os valores secretos não são enviados ao modelo.

Nos scripts, <code>pm.sendRequest</code> faz requisições auxiliares (por exemplo, para buscar um token), com as mesmas regras de segredos das requisições comuns e no máximo 10 por script.

### Segurança

- Todas as requisições saem do próprio computador, pelo aplicativo; nada passa por servidores nossos.
- Senhas, tokens e valores secretos ficam no cofre do sistema operacional (cifrados). Se o sistema não tiver cofre, ficam só na memória e se perdem ao fechar o aplicativo.
- Esses valores **nunca** vão para os arquivos (.apireq, .apienv, .apicol), nem para exportações, geração de código, registros ou para a nuvem. O histórico e os cookies também ficam só neste computador.
- Só as respostas salvas e os relatórios de uma coleção podem ser sincronizados com a nuvem, e apenas se você ligar **{{apiClient.col.syncResponses}}**.

## 9. Busca em arquivos

![Painel de busca com os resultados agrupados por arquivo](img/s06-search.png)

Abra uma pasta e use **{{menu.search}} → {{menu.search.findInFiles}}** (**Ctrl+Shift+F**). O painel inferior se abre.

1. Digite o texto e clique em **{{search.run}}** (ou aperte Enter).
2. Ajuste a busca com os três botões ao lado: **{{search.caseSensitive}}**, **{{search.wholeWord}}** e **{{search.regex}}**.
3. Para limitar os arquivos, escreva um filtro, como `*.md, docs/**`.
4. Os resultados aparecem agrupados por arquivo, com linha e coluna. Clique em um resultado para abrir o arquivo e selecionar o trecho.

Para trocar o texto, escreva o novo no campo de substituição e clique em **{{search.replaceAll}}**. Desmarque os arquivos que não devem mudar. O aplicativo pede confirmação, porque **a substituição é gravada direto nos arquivos e não pode ser desfeita pelo editor**. Arquivos abertos com alterações não salvas são ignorados, para você não perder trabalho.

A busca não entra em pastas como `node_modules` e `.git`, nem em arquivos binários ou maiores que 5 MB. Ela mostra no máximo 5.000 ocorrências por vez.

### Substituição múltipla, Ir para e símbolos

- **{{menu.search.multiReplace}}** (**Ctrl+Shift+H**) aplica uma lista de regras em ordem no documento (ou só na seleção), cada uma com texto ou expressão regular, maiúsculas e palavra inteira. **{{multiReplace.count}}** mostra quantas trocas cada regra fará antes de você usar **{{multiReplace.replaceAll}}**, e um Ctrl+Z desfaz tudo.
- **{{menu.search.findNext}}** (**F3**) e **{{menu.search.findPrevious}}** (**Shift+F3**) repetem a última busca.
- **{{menu.search.goTo}}** (**Ctrl+Alt+G**) vai para uma linha e coluna (`120:5`) ou para uma posição em caracteres.
- Em **{{menu.search.symbols}}**, **{{menu.symbols.find}}** (**Ctrl+T**) lista funções, classes e títulos; **{{menu.symbols.definition}}** (**F12**) e **{{menu.symbols.references}}** (**Shift+F12**) usam o próprio editor em TypeScript e JavaScript e, nas demais linguagens, os documentos abertos e o índice criado por **{{menu.symbols.index}}**.

### Análise de código e painel Problemas

![Painel Problemas com os avisos da análise de um CSV](img/s38-problems.png)

**{{menu.tools}} → {{menu.tools.codeAnalysis}} → {{menu.lint.document}}** (**Ctrl+Alt+L**) confere a sintaxe de JSON, XML e CSV, os diagnósticos do editor (TypeScript, JavaScript, CSS e HTML), espaços no fim das linhas, recuo misturado e comentários TODO. **{{menu.lint.project}}** analisa todos os arquivos da pasta aberta. Os resultados ficam no painel **{{bottom.problems}}**, ao lado da busca, com filtros por gravidade e por texto; clique num item para ir até ele, ou use **Alt+F8** e **Alt+Shift+F8**. **{{menu.lint.config}}** liga e desliga cada regra.

## 10. Linguagem, codificação e quebras de linha

![Menu Codificação](img/s09-menu-encoding.png)

- **{{menu.language}}:** o aplicativo escolhe a linguagem pela extensão do arquivo e usa cores para facilitar a leitura. Para mudar a de um documento, abra o menu e escolha outra.

![Menu Linguagem](img/s10-menu-language.png)

- **{{menu.encoding}}:** as cinco primeiras opções (**UTF-8**, **{{menu.encoding.utf8bom}}**, **ANSI**, **{{menu.encoding.ucs2be}}** e **{{menu.encoding.ucs2le}}**) releem o arquivo nessa codificação, para corrigir acentos de um arquivo aberto na codificação errada; a marcada é a atual. Arquivos sem BOM que não são UTF-8 válido abrem como **ANSI** (Windows-1252). As opções **Converter para** mantêm o texto e trocam a codificação da próxima gravação; caracteres que não existem em ANSI viram "?" (o aplicativo avisa antes). Escolha também a quebra de linha do **Windows (CRLF)**, do **Unix (LF)** ou do **Mac (CR)**. A conversão marca o documento como alterado; basta salvar para valer.
  - **{{menu.encoding.autoFormat}}** (Alt+Shift+F) remove os espaços duplos do documento (a indentação das linhas fica) e o formata no padrão da linguagem: Python como Python (PEP 8), C e C++ no estilo LLVM, Java no estilo Google, C# no estilo Microsoft, Go com o gofmt, e JavaScript, TypeScript, JSON, CSS, HTML, Markdown, YAML, PHP e XML com o Prettier; também Lua, Shell e SQL. Funciona sem internet. Nas linguagens sem formatador (Rust, PowerShell, Batch, LaTeX, INI, TOML e texto), só os espaços duplos são removidos, e a barra de status avisa. Se o código tiver erro de sintaxe, uma janela informa a linha do erro.
  - No Python, se a indentação estiver faltando, ela é deduzida: depois de uma linha terminada em `:` o bloco abre um nível; blocos de `if`, `for`, `while`, `try` e `with` ficam com a linha seguinte; o corpo de um `def` vai até uma linha em branco ou um `return`. Confira o resultado, porque em Python a indentação muda o que o programa faz. As aspas ficam como você escreveu. Atenção: espaços duplos dentro de textos entre aspas também são removidos. Ctrl+Z desfaz tudo de uma vez.
  - **{{menu.encoding.url}}** (Alt+Shift+E) codifica o texto selecionado no formato de endereços web (`minha página` vira `minha%20p%C3%A1gina`); se o texto já estiver codificado, decodifica. Num endereço completo (`https://…`), os separadores `: / ? & = #` são mantidos.

A codificação e a quebra de linha atuais aparecem na barra de status.

## 11. Snippets e macros

![Janela de snippets](img/s12-snippets.png)

**Snippets** são trechos de texto prontos. Abra **{{menu.tools}} → {{menu.tools.snippets}}**. O aplicativo já traz alguns: `data`, `hora`, `codigo`, `tarefa`, `tabela`, `link` e `cabecalho`. Para usar, digite o atalho no editor e escolha a sugestão (ou aperte Ctrl+Espaço), ou clique em **{{snippets.insert}}** na janela. Para criar o seu, clique em **{{snippets.new}}**, dê um nome, um atalho e o texto. No texto, `$1` e `${2:padrão}` marcam os lugares onde o cursor para, e `$0` é o ponto final. Os snippets do aplicativo não podem ser editados, mas você pode duplicá-los.

![Janela de macros](img/s13-macros.png)

**Macros** repetem uma sequência que você fez. Aperte **Ctrl+Shift+R** para começar a gravar, escreva ou edite o que quiser e aperte **Ctrl+Shift+R** de novo para parar. Depois, **Ctrl+Shift+M** executa a última gravação. Em **{{menu.tools}} → {{menu.tools.macroSubmenu}} → {{menu.tools.macros}}** você escolhe quantas vezes repetir e pode salvar a macro com um nome. São gravados o texto digitado, o que você cola, as teclas de seta, Home, End, Backspace, Delete, Tab, Enter e os comandos dos menus. Cliques do mouse e Ctrl+Z não são gravados.

## 12. Controle de versão (Git, GitHub e GitLab)

![Área Controle de versão com um arquivo alterado e a mensagem do commit](img/s28-git-panel.png)

O aplicativo trabalha com o Git instalado no computador. Abra a pasta do projeto (**{{menu.file}} → {{menu.file.openFolder}}**): se ela for um repositório Git, a área **{{sidebar.git}}** da barra lateral mostra o branch atual, os arquivos alterados e o campo da mensagem do commit, e o rodapé mostra o branch e a quantidade de alterações (um clique nele mostra a área). Tudo o que é local funciona sem internet, e o aplicativo não fica consultando o repositório: a área se atualiza depois de cada operação, ao salvar um arquivo do repositório ou com o botão **{{sidebar.refresh}}**.

![Submenu Ferramentas → Utilizar Git](img/s29-git-menu.png)

### Git

Os comandos ficam em **{{menu.tools}} → {{menu.tools.git}}**:

- **{{menu.git.init}}**, **{{menu.git.clone}}** e **{{menu.git.open}}** começam um repositório: na pasta aberta (ou numa escolhida), a partir de um endereço HTTPS ou SSH, ou numa pasta que já é repositório.
- Na área **{{sidebar.git}}**, os arquivos aparecem em **{{git.group.staged}}**, **{{git.group.changes}}** e **{{git.group.untracked}}**. Os botões de cada linha preparam (+), tiram da preparação (−) ou descartam as alterações; um clique no nome mostra as diferenças. Descartar sempre pede confirmação, porque não pode ser desfeito.
- Escreva a mensagem e clique em **{{git.action.commit}}** (ou **Ctrl+Enter** no campo). **{{git.amend}}** substitui o último commit.
- **{{menu.git.branches}}** cria, troca e exclui branches; **{{menu.git.history}}** mostra os commits e as diferenças de cada um; **{{menu.git.compare}}** compara dois commits, branches ou tags.
- **{{menu.git.fetch}}**, **{{menu.git.pull}}** e **{{menu.git.push}}** sincronizam com o remoto (também pelos botões do título da área). Operações demoradas podem ser canceladas.
- **{{menu.git.stash}}** guarda alterações para depois e **{{menu.git.tags}}** cria tags (com envio opcional ao remoto).
- Num conflito de merge, a área lista os arquivos: abra e resolva os trechos marcados, ou fique com **{{git.conflicts.ours}}** ou **{{git.conflicts.theirs}}**, marque como resolvido e faça o commit; **{{git.conflicts.abort}}** desfaz o merge.
- **{{menu.git.settings}}** define nome, e-mail e outras opções do repositório ou globais (a configuração global pede confirmação), e permite escolher outro executável do Git.

Se o Git não estiver instalado, a área mostra **{{git.install.title}}**: no Windows, o comando do winget é digitado no terminal do aplicativo (ou abre a página oficial de download); no Linux, o comando do gerenciador de pacotes da distribuição (apt, dnf, pacman ou zypper). O comando não é executado sozinho: confira, pressione Enter e, depois, **{{git.install.recheck}}**.

### GitHub

Em **{{menu.tools}} → {{menu.tools.github}}**, **{{menu.github.connect}}** liga o aplicativo à sua conta pelo GitHub App: o aplicativo mostra um código, você abre github.com/login/device, entra na conta e digita o código. A senha nunca passa pelo aplicativo, e o acesso fica guardado no cofre de senhas do sistema (sem cofre, só até fechar o aplicativo). **{{menu.github.disconnect}}** encerra a conexão. O Client ID do GitHub App fica em **{{menu.github.settings}}**.

Conectado, o mesmo menu oferece:

- **{{menu.github.repositories}}**: seus repositórios, para clonar ou abrir no navegador. **{{menu.github.createRepository}}** cria um repositório e, se a pasta aberta for um repositório sem remoto, publica o branch atual nele.
- **{{menu.github.pullRequests}}** e **{{menu.github.issues}}** do repositório aberto: listar, criar, comentar, fechar e reabrir.
- **{{menu.github.releases}}**: os releases e os arquivos de cada um. Criar e excluir releases exige permissão de escrita no repositório.
- **{{menu.github.actions}}**: os workflows e as execuções; um workflow manual pode ser executado (com confirmação).

Os mantenedores e administradores do repositório também podem, nos releases, **{{github.installers.title}}**: o aplicativo dispara os workflows de instaladores do Windows e do Linux para a tag escolhida, acompanha as execuções e confere os arquivos de checksums. Os arquivos do release só são substituídos se tudo der certo; em caso de falha, os atuais continuam lá.

### GitLab

![Janela do GitLab com o pipeline de um projeto, os jobs e o log de um job](img/s46-gitlab.png)

Em **{{menu.tools}} → {{menu.tools.gitlab}}**, **{{menu.gitlab.connect}}** mostra as instâncias: o GitLab.com já vem cadastrado e **{{gitlab.instance.add}}** cadastra um GitLab Self-Managed (nome, endereço https e o Application ID de um aplicativo OAuth criado na instância). Conectar usa o código de dispositivo, quando a instância oferece, ou a página de autorização no navegador; o token fica no cofre de senhas do sistema e só é usado pelo processo principal (no clone, ele vai só no cabeçalho da requisição do Git, nunca no `.git/config`). Endereços http só são aceitos com **{{gitlab.instance.allowHttp}}**, em redes de teste.

Conectado, as abas da janela oferecem:

- **{{menu.gitlab.projects}}**: pesquisa os projetos a que você tem acesso, para clonar ou escolher o projeto das outras abas (com uma pasta aberta cujo remoto é do GitLab, ele é escolhido sozinho).
- **{{menu.gitlab.mergeRequests}}** e **{{menu.gitlab.issues}}**: listar, criar, comentar, aprovar, mesclar (com confirmação), fechar e reabrir.
- **{{menu.gitlab.releases}}**: os releases do projeto; criar e excluir (com confirmação) exige permissão de desenvolvedor.
- **{{menu.gitlab.pipelines}}**: os pipelines, os jobs de cada um e o log de um job; repetir, cancelar ou iniciar jobs manuais e executar um pipeline (com confirmação).

## 13. Transferência de Arquivos (FTP, FTPS e SFTP)

![Área Transferência de Arquivos conectada a um servidor SFTP, com um arquivo remoto aberto para editar](img/s33-transfer-panel.png)

O aplicativo envia e baixa arquivos de servidores **SFTP** (SSH), **FTPS** (FTP com TLS, explícito ou implícito) e **FTP**. Os comandos ficam em **{{menu.tools}} → {{menu.tools.transfer}}**; no primeiro uso, a área **{{sidebar.transfer}}** aparece na lista do topo da barra lateral (a seção pode ser tirada pelo X e voltar por **{{menu.view}} → {{menu.view.sidebarAreas}}**). O aplicativo só se conecta quando você pede e não fica consultando o servidor.

### Conexões

**{{menu.transfer.connections}}** lista as conexões cadastradas; **{{transfer.connections.new}}** abre o cadastro: nome, protocolo, servidor, porta, usuário, autenticação (senha ou, no SFTP, chave privada com frase secreta opcional), pasta remota inicial, pasta local padrão, tempo limite e transferências simultâneas. **{{transfer.form.test}}** confere os dados sem fechar a janela.

- A senha e a chave privada ficam no cofre de senhas do sistema (com **{{transfer.form.remember}}**) ou só até fechar o aplicativo; nunca vão para o arquivo das conexões, para a nuvem nem para os logs. Sem senha guardada, o aplicativo pergunta ao conectar.
- **SFTP**: na primeira conexão, o aplicativo mostra a impressão digital da chave do servidor e pergunta se você confia nela. Se a chave mudar depois, a conexão é bloqueada; se a mudança for legítima, use **{{transfer.form.forgetIdentity}}** no cadastro.
- **FTPS**: o certificado é validado normalmente. Se ele não for confiável (por exemplo, autoassinado), o aplicativo mostra os dados do certificado e você pode aceitar aquele certificado específico; se ele mudar, a conexão é bloqueada.
- **FTP** não tem criptografia: o usuário, a senha e os arquivos passam abertos pela rede. O cadastro avisa e, na primeira conexão de cada sessão, o aplicativo pede confirmação. Prefira SFTP ou FTPS.

**{{menu.transfer.connect}}** conecta à conexão em uso (ou mostra a lista) e **{{menu.transfer.disconnect}}** encerra. Uma conexão parada fecha sozinha depois de alguns minutos e reabre na próxima operação.

### Navegar, enviar e baixar

Conectado, a área da barra lateral mostra a pasta remota: duplo clique entra numa pasta; o botão direito tem abrir para editar, baixar, renomear e excluir (excluir pede confirmação). Os botões do título criam pastas e enviam arquivos para a pasta mostrada.

![Gerenciador de transferências com o computador à esquerda, o servidor à direita e a fila embaixo](img/s34-transfer-manager.png)

**{{menu.transfer.manager}}** mostra lado a lado **{{transfer.manager.local}}** e **{{transfer.manager.remote}}**: selecione arquivos ou pastas (Ctrl+clique para vários) e use **{{transfer.manager.send}}** ou **{{transfer.manager.receive}}**. Também há **{{menu.transfer.uploadCurrent}}**, **{{menu.transfer.uploadFiles}}** e **{{menu.transfer.downloadFiles}}** no menu, e **{{transfer.doc.uploadTo}}** / **{{transfer.doc.uploadToLast}}** no botão direito da aba.

As transferências entram numa fila com progresso, velocidade e o botão para cancelar cada uma; cancelar uma não interrompe as outras nem a navegação. Se o destino já existir, o aplicativo pergunta antes de substituir. Os downloads são gravados num arquivo temporário e só recebem o nome final quando terminam. **{{menu.transfer.settings}}** define quantas transferências rodam ao mesmo tempo, quantas concluídas ficam na lista e depois de quantos minutos a conexão parada fecha.

### Editar arquivos do servidor

**{{transfer.remote.openEdit}}** (ou duplo clique num arquivo) baixa uma cópia de trabalho e abre no editor; o rodapé mostra o servidor e o caminho remoto. **Salvar grava só no computador**: o rodapé marca **{{transfer.remoteEdit.unpublished}}** até você usar **{{transfer.doc.publish}}** (no rodapé, no botão direito da aba ou do editor, ou em **{{menu.transfer.uploadCurrent}}**). Antes de publicar, o aplicativo confere se o arquivo mudou no servidor desde que foi aberto; se mudou, você escolhe entre **{{transfer.conflict.compare}}**, **{{transfer.conflict.download}}** ou **{{transfer.conflict.overwrite}}**. **{{transfer.doc.refresh}}** e **{{transfer.doc.compare}}** também ficam no botão direito da aba.

## 14. Conta e arquivos na nuvem

![Primeiro acesso: endereço do servidor](img/s16a-account-server.png)

Com uma conta, você guarda arquivos na nuvem e os abre em outros computadores. Abra o menu **{{menu.preferences}}**.

1. **Endereço do servidor:** na primeira vez, informe o endereço que sua empresa ou o administrador passou. Ele começa com `https://`.
2. **Criar conta:** clique em **{{account.link.register}}**. O aplicativo abre a página de planos da nuvem no site, no mesmo idioma; escolha o plano (Gratuito ou pago) e cadastre e-mail, nome e uma senha com pelo menos 10 caracteres. A conta não é criada dentro do aplicativo.

![Tela de entrada](img/s16-account-login.png)

3. **Entrar:** use o e-mail e a senha. Se esquecer a senha, clique em **{{account.link.forgot}}**: você recebe um código por e-mail e escolhe uma nova senha.

![Perfil do usuário](img/s18-account-profile.png)

4. **Perfil:** em **{{menu.preferences}}**, abra o seu perfil para mudar o nome, trocar a senha ou sair da conta. Ao trocar a senha, os outros computadores precisam entrar de novo.

![Lista de arquivos na nuvem](img/s17-cloud-open.png)

5. **Salvar na nuvem:** **{{menu.file}} → {{menu.file.saveCloud}}**. Escolha o caminho, por exemplo `trabalho/ata.md`.
6. **Abrir da nuvem:** **{{menu.file}} → {{menu.file.openCloud}}** (Ctrl+Shift+O). No topo aparecem quantos arquivos você guarda, o tamanho total e os limites do seu plano. Os arquivos ficam organizados por pasta, como na barra lateral, com a versão, o tamanho e a data da última alteração em cinza. Clique duas vezes num arquivo para abri-lo; arraste arquivos e pastas para outra pasta (ou para **{{cloud.root}}**), como na barra lateral, e use o botão direito para **{{sidebar.rename}}**, **{{sidebar.folderColor}}** e **{{common.delete}}**. Em um documento aberto da nuvem, **Ctrl+S** grava de volta na nuvem.

Se o arquivo mudou na nuvem desde a última vez, o aplicativo avisa e pergunta se você quer sobrescrever. Cada arquivo pode ter até 10 MB. Se o seu sistema não tem cofre de credenciais, o aplicativo avisa que você precisará entrar a cada abertura.

Com a conta conectada, o rodapé mostra, à esquerda do ícone da nuvem, quantos arquivos você guarda e quanto espaço usa na nuvem, em MB com duas casas decimais (por exemplo, `Arquivos: 3   Armazenamento: 1.25 MB`). Cada valor fica laranja ao chegar a 90% do limite do seu plano e vermelho ao chegar a 100%. Ao chegar ao limite de arquivos, a nuvem não aceita arquivos novos; ao chegar ao limite de armazenamento, não aceita arquivos novos nem alterações que aumentem o espaço usado. Nesses casos aparece o aviso **{{cloud.limit.title}}** e nada é gravado; atualizar um arquivo sem aumentar o tamanho continua permitido, e excluir arquivos libera o plano. A conta soma todos os seus arquivos na nuvem e os textos dos documentos ainda não salvos, guardados para você continuar em outro computador. O valor muda a cada gravação ou exclusão. Um arquivo da nuvem aberto sem alterações não ocupa espaço a mais; só o texto ainda não salvo é guardado.

Se o mesmo documento for alterado em dois computadores antes de sincronizar, cada computador fica com o seu texto, e a versão do outro abre numa aba nova, com "(conflito – outro computador)" no nome, para nada se perder.

## 15. Idiomas

![Submenu Preferências → Idioma do Meu Editor de Arquivos](img/s08-language-menu.png)

O aplicativo está disponível em **alemão, espanhol, francês, inglês, português (Brasil) e português (Portugal)**. Ele abre no idioma do seu sistema; se não houver tradução, abre em inglês. Para trocar, use **{{menu.preferences}} → {{menu.prefs.language}}**: os idiomas aparecem em ordem alfabética e o atual fica marcado. A escolha vale na hora e fica guardada para a próxima vez. Este manual abre no idioma que estiver em uso.

### Instalar um novo idioma

![Janela de idiomas](img/s70-languages.png)

Outros idiomas podem ser baixados do site do aplicativo. Em **{{menu.preferences}} → {{menu.prefs.language}} → {{menu.prefs.installLanguage}}**, a janela **{{languages.title}}** mostra os idiomas instalados e os disponíveis no site. **{{languages.install}}** baixa o pacote, confere a integridade e já troca a interface para o idioma novo; **{{languages.update}}** aparece quando o site tiver uma versão mais nova. Cada pacote traz os textos da interface e o manual traduzido. **{{languages.uninstall}}** remove o pacote; se ele estava em uso, o aplicativo volta para o idioma do sistema ou, se não houver tradução, para o inglês. Textos que faltarem num pacote aparecem no idioma base dele (normalmente o inglês).

## 16. Preferências

![Menu Preferências](img/s28-menu-preferences.png)

O menu **{{menu.preferences}}** reúne as configurações do aplicativo e a conta na nuvem. Tudo o que você muda vale na hora e fica guardado para a próxima vez.

### Preferências

![Janela Preferências](img/s29-preferences.png)

Em **{{menu.preferences}} → {{menu.prefs.preferences}}**:

- **{{prefs.language}}:** o idioma do aplicativo (o mesmo de **{{menu.preferences}} → {{menu.prefs.language}}**).
- **{{prefs.statusBar}}:** marque **{{prefs.statusBar.hide}}** para esconder a barra de status (o mesmo que **{{menu.view}} → {{menu.view.statusBar}}**).
- **{{prefs.iconColor}}:** a cor dos ícones da barra de ferramentas.
- **{{prefs.dir}}:** a pasta em que as janelas Abrir e Salvar começam. **{{prefs.dir.document}}** usa a pasta do documento em uso; **{{prefs.dir.remember}}** volta à última pasta usada; **{{prefs.dir.custom}}** usa sempre a pasta escolhida em **{{prefs.dir.choose}}**.
- **{{prefs.recent}}:** quantos arquivos aparecem em Arquivos recentes (de 0 a 20).
- **{{prefs.autocomplete}}:** desmarque para o editor de código não sugerir palavras nem completar o que você digita.

### Configurações de estilos

![Janela Configurações de estilos](img/s30-styles.png)

Em **{{menu.preferences}} → {{menu.prefs.styles}}** você escolhe a cor da fonte e a cor de fundo do editor (48 cores, ou **{{styles.default}}** para seguir o tema claro ou escuro), a fonte (as instaladas no computador), o tamanho da fonte (de 8 a 28) e as cores das abas: a não selecionada e a selecionada. O quadro de exemplo mostra o resultado. **{{styles.reset}}** volta tudo ao original.

### Mapeador de atalhos do teclado

![Janela Mapeador de atalhos do teclado](img/s31-keymap.png)

Em **{{menu.preferences}} → {{menu.prefs.keymap}}** estão todos os comandos que podem ter atalho, inclusive os que ainda não têm.

1. Procure o comando pelo nome ou pelo atalho na caixa de pesquisa.
2. Clique no atalho (ou em **{{keymap.none}}**) e pressione as novas teclas. **Esc** cancela.
3. Se as teclas já forem de outro comando, o aplicativo avisa: **{{keymap.replace}}** passa o atalho para este comando.

O **×** remove o atalho e a seta circular volta ao atalho padrão. **{{keymap.resetAll}}** desfaz todas as trocas. Os menus, as dicas da barra de ferramentas e a janela de atalhos mostram sempre os atalhos em uso.

## 17. Atalhos de teclado

![Janela de atalhos de teclado](img/s14-shortcuts.png)

Para ver a lista dentro do aplicativo, abra **{{menu.help}} → {{menu.help.shortcuts}}**; para trocar um atalho, use **{{menu.preferences}} → {{menu.prefs.keymap}}**. Os atalhos padrão:

{{shortcuts}}

## 18. Perguntas frequentes

**Fechei o aplicativo sem salvar. Perdi meu texto?**
Não. O texto não salvo é guardado automaticamente e volta quando você abre o aplicativo de novo.

**Por que o Markdown abre formatado e eu não consigo digitar?**
É o modo de leitura. Clique em **{{toolbar.editText}}** (ou Ctrl+Shift+E) para editar.

**Meu JSON mostra um erro, mas ele abre em outro programa.**
O visualizador segue o padrão rigoroso do JSON: não aceita vírgula sobrando no fim, comentários nem aspas simples. Use o botão do erro para ir direto ao problema.

**O arquivo é grande e não abre.**
O limite é de 50 MB por arquivo.

**Não consigo entrar na conta ou salvar na nuvem.**
Confira o endereço do servidor e a conexão com a internet. Se a mensagem disser que a sessão expirou, entre de novo.

**Como vejo a versão do aplicativo?**
Em **{{menu.help}} → {{menu.help.about}}**.

## 19. Sobre e suporte

![Janela Sobre](img/s15-about.png)

![Menu Ajuda](img/s19-menu-help.png)

O **Meu Editor de Arquivos** foi desenvolvido por Diego Mendes Rodrigues. O item **{{menu.help.support}}** do menu Ajuda ainda não está disponível nesta versão.
