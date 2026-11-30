# Meu Editor de Arquivos — Manual del usuario

Versión {{version}}

## 1. Bienvenida

**Meu Editor de Arquivos** es un editor ligero para quienes trabajan con textos, notas, scripts, archivos de configuración, registros y código. Funciona en Windows 11, Debian 12 y 13 y Ubuntu 22.04 o posterior, y **no necesita conexión a internet** para editar.

Lo que encontrarás en él:

- pestañas para varios archivos a la vez, con recuperación automática de lo que has escrito;
- Markdown que se abre **con formato**, con un botón para editar el texto;
- un **visor de JSON** en el que puedes abrir y cerrar partes del archivo;
- búsqueda y reemplazo en un archivo o en una carpeta entera;
- colores de sintaxis para decenas de lenguajes, fragmentos (snippets) y macros;
- una cuenta de usuario para guardar archivos en la nube y abrirlos en otros equipos;
- la interfaz en seis idiomas.

## 2. Conoce la pantalla

![Pantalla principal con una carpeta abierta y un documento Markdown](img/s01-main.png)

1. **Barra de menús** (arriba): {{menu.file}}, {{menu.edit}}, {{menu.search}}, {{menu.view}}, {{menu.encoding}}, {{menu.language}}, {{menu.tools}}, {{menu.preferences}} y {{menu.help}}.
2. **Barra superior**: justo debajo de los menús, con los comandos de la aplicación. De forma predeterminada es la **{{menu.view.topBarRibbon}}**, con pestañas; la otra opción es la barra **{{menu.view.topBarSimple}}**, que muestra los iconos adecuados al tipo de documento abierto (consulta la sección siguiente). La barra se puede ocultar en **{{menu.view}} → {{menu.view.toolbar}}**. A la derecha está el botón que alterna entre ver y editar.
3. **Barra lateral** (a la izquierda): arriba, una lista elige el área de la aplicación que se muestra — **{{sidebar.area.files}}** (documentos abiertos, explorador de la carpeta abierta y, con la cuenta, la nube), **{{sidebar.area.api}}**, **{{sidebar.area.git}}** y **{{sidebar.area.transfer}}** — y la flecha de al lado oculta la barra. Con la barra oculta, la flecha del borde izquierdo la muestra de nuevo; **Ctrl+Shift+B** hace lo mismo.
4. **Pestañas**: cada documento tiene la suya. Un punto (●) junto al nombre indica que hay cambios que aún no se han escrito en el archivo. **Ctrl+Tab** pasa a la pestaña siguiente y **Ctrl+Shift+Tab** vuelve a la anterior.
5. **Área de edición**: donde lees y escribes.
6. **Panel inferior**: muestra los resultados de la búsqueda en archivos. Se abre solo cuando usas la búsqueda.
7. **Barra de estado** (abajo): línea y columna del cursor, tamaño del archivo, codificación, tipo de fin de línea y lenguaje del documento.

### Barra superior: cinta de opciones o barra simple

![Cinta de opciones en la pestaña {{ribbon.tab.home}}, con el grupo de formato de un documento Markdown](img/s39-ribbon.png)

La **{{menu.view.topBarRibbon}}** reúne casi todas las funciones de la aplicación en pestañas: **{{ribbon.tab.home}}**, **{{ribbon.tab.insert}}**, **{{ribbon.tab.edit}}**, **{{ribbon.tab.search}}**, **{{ribbon.tab.view}}**, **{{ribbon.tab.data}}**, **{{ribbon.tab.code}}** y **{{ribbon.tab.integrations}}**. Cada pestaña tiene grupos con el nombre debajo; los botones grandes son los más usados y los botones con flecha abren una lista. Pasa el ratón sobre un botón para ver el nombre completo y el atajo.

Algunas pestañas solo aparecen cuando sirven para el documento activo y se destacan en azul: **{{ribbon.tab.markdown}}**, **{{ribbon.tab.json}}**, **{{ribbon.tab.csv}}**, **{{ribbon.tab.api}}**, **{{ribbon.tab.hex}}**, **{{ribbon.tab.html}}** y **{{ribbon.tab.remote}}** (archivo abierto desde un servidor de Transferencias).

![Pestaña contextual {{ribbon.tab.csv}} de la cinta de opciones](img/s40-ribbon-csv.png)

En la pestaña **{{ribbon.tab.api}}**, **{{apiRun.send}}**, **{{apiRun.cancel}}** y **{{apiRun.code}}** actúan sobre la solicitud, la conexión WebSocket o la llamada gRPC abierta, como Ctrl+Enter y Esc en su pantalla (en WebSocket, {{apiRun.send}} conecta y, ya conectado, envía el mensaje; {{apiRun.cancel}} desconecta). Los menús siguen las mismas reglas que la barra: lo que no está disponible en uno tampoco lo está en el otro.

Algunas áreas solo están disponibles cuando sirven para el documento: **{{ribbon.group.html}}** (en {{ribbon.tab.insert}}) solo en HTML; **{{ribbon.group.align}}** en texto, código, configuración, SQL, CSV, LaTeX y Markdown; en **{{ribbon.group.bookmarks}}**, solo **{{menu.bookmarks.toggle}}** hasta que exista un marcador; **{{ribbon.group.symbols}}** solo en lenguajes con símbolos (funciones, clases...); **{{ribbon.group.json}}** y **{{ribbon.group.xml}}** (en {{ribbon.tab.data}}) solo en documentos JSON y XML, o en texto cuyo contenido parece JSON o XML (un .txt que empieza con { o [, o con <).

En ventanas estrechas la cinta se reduce poco a poco: los botones pequeños pierden el texto, después los grandes pasan a pequeños y, por último, los grupos de la derecha se convierten en un botón con la lista de comandos. Para ganar espacio, haz doble clic en una pestaña, usa **Ctrl+F1** o la flecha de la esquina derecha: la cinta queda contraída, solo con las pestañas, y al hacer clic en una pestaña el panel se abre sobre el editor. La elección se guarda.

En **{{menu.view}} → {{menu.view.topBar}}** (o en **{{menu.preferences}} → {{prefs.title}}**) puedes cambiar a la barra **{{menu.view.topBarSimple}}**: solo iconos, en una línea. Siempre empieza con nuevo, abrir, guardar, guardar todo, deshacer, rehacer, buscar y reemplazar, y después muestra los iconos del tipo de documento abierto: formato en Markdown, herramientas de JSON, de CSV, de código, de XML, de HTML, etc. Lo que no quepa en el ancho de la ventana pasa al botón **⋯** ({{bar.more}}).

![Barra simple con los iconos de un documento Markdown](img/s41-simple-bar.png)

En **{{menu.view}} → {{menu.view.topBar}} → {{menu.view.customizeBar}}** eliges los iconos de cada tipo de documento: elige el tipo, añade o quita iconos con las flechas, cambia el orden y añade separadores. **{{customizeBar.restore}}** vuelve a la lista original de ese tipo.

![Ventana {{customizeBar.title}}](img/s42-customize-bar.png)

## 3. Crear y abrir archivos

![El botón Nuevo con la flecha que muestra los tipos de documento](img/s02-new-menu.png)

- **Documento nuevo:** haz clic en **{{toolbar.new}}** o pulsa **Ctrl+N**. Un documento nuevo es Markdown (.md). Con la **flecha junto al botón** creas otro tipo: los más usados están en el propio menú y los demás en las secciones {{newGroup.code}}, {{newGroup.scripts}}, {{newGroup.web}} y {{newGroup.data}}. El menú **{{menu.file}}** tiene las mismas opciones: **{{menu.file.newMd}}**, **{{menu.file.newTxt}}** y los submenús **Nuevo - {{newGroup.code}}**, **Nuevo - {{newGroup.scripts}}**, **Nuevo - {{newGroup.web}}**, **Nuevo - {{newGroup.data}}** y **Nuevo - {{newGroup.api}}**.
- **Abrir archivos:** **{{menu.file}} → {{menu.file.open}}** o **Ctrl+O**. Puedes elegir varios archivos a la vez. El límite es de 50 MB por archivo.
- **Abrir una carpeta:** **{{menu.file}} → {{menu.file.openFolder}}** o **Ctrl+Shift+K**. La carpeta aparece en el explorador de la barra lateral, y al hacer clic en un archivo se abre. Usa **{{menu.file.closeFolder}}** para cerrarla.
- **Archivos recientes:** en **{{menu.file}} → {{menu.file.recent}}**, justo debajo de **{{menu.file.open}}**, están los últimos archivos que usó (la cantidad se define en **{{menu.preferences}} → {{menu.prefs.preferences}}**). Haga clic en uno para abrirlo de nuevo; **{{sidebar.clearList}}** vacía la lista.

![Submenú Archivo → Archivos recientes](img/s36-menu-recent.png)

Si otro programa modifica un archivo que tienes abierto, la aplicación lo vuelve a cargar sola. Si en ese documento tienes cambios tuyos sin guardar, te pregunta antes. Si el archivo se elimina o se mueve, el nombre de la pestaña se pone en rojo y tachado.

![Menú Archivo](img/s07-menu-file.png)

### Organizar desde la barra lateral

Haga clic con el botón derecho en una carpeta o archivo de la barra lateral, del equipo o de la nube:

- **{{sidebar.rename}}** (carpetas y archivos): abre la ventana **{{rename.folderTitle}}** o **{{rename.fileTitle}}** con el nombre actual. Escriba el nuevo nombre y haga clic en **{{rename.submit}}**. El nombre no puede quedar vacío ni contener `\ / : * ? " < > |`. Las pestañas abiertas de ese archivo, o de los archivos dentro de la carpeta, pasan a usar el nuevo nombre.
- **{{sidebar.folderColor}}** (carpetas): abre la ventana **{{folderColor.title}}** con doce colores, con el actual marcado. Elija otro y haga clic en **{{folderColor.submit}}**. Los colores se guardan en este equipo.
- **{{common.delete}}** (carpetas): solo está disponible cuando la carpeta está vacía.

La carpeta abierta en el explorador no se puede renombrar ni eliminar desde aquí.

Cada archivo tiene un icono según su tipo: documentos (.md, .txt, .tex), logs, programación, scripts, web, datos y configuración (las mismas secciones del botón **+**) y un icono genérico para los demás.

La barra lateral muestra un área de la aplicación a la vez: elíjala en la lista de arriba (**{{sidebar.area.files}}**, **{{sidebar.area.api}}**, **{{sidebar.area.git}}** y, después del primer uso, **{{sidebar.area.transfer}}**). La elección se guarda en este equipo, y los comandos del menú **{{menu.tools}}** (cliente de API, Git, Transferencias) cambian el área solos. Las secciones de cada área ({{sidebar.openDocs}}, {{sidebar.explorer}}, las del cliente de API y las demás) tienen un triángulo a la izquierda del nombre: haga clic en él, o en el nombre, para abrir o cerrar la sección. Para cambiar el orden, arrastre el nombre de la sección hacia arriba o hacia abajo (con el teclado, Alt+↑ y Alt+↓ con el nombre seleccionado). El orden y las secciones cerradas se guardan en este equipo. Para quitar una sección de la barra lateral, haga clic en la X a la derecha de su nombre, o desmárquela en **{{menu.view}} → {{menu.view.sidebarAreas}}**, en el submenú del área; márquela de nuevo para que vuelva a su lugar.

![Submenú Ver → Áreas de la barra lateral, con las secciones del área Archivos](img/s35-sidebar-areas.png)

## 4. Guardar y documentos temporales

- **{{menu.file.save}}** (**Ctrl+S**) escribe el documento en su archivo. En un documento nuevo, la aplicación pide el nombre y la ubicación.
- **{{menu.file.saveAs}}** (**Ctrl+Alt+S**) escribe una copia con otro nombre o en otro lugar.
- **{{menu.file.saveAll}}** (**Ctrl+Shift+S**) escribe todos los documentos que tienen cambios.
- **{{menu.file.reopenClosed}}** (**Ctrl+Shift+T**) vuelve a abrir el último archivo cerrado con Ctrl+W.

**No pierdes lo que escribiste.** Unos segundos después de cada cambio, la aplicación guarda automáticamente todos los documentos abiertos, incluso los que nunca se guardaron. Esto ocurre te acuerdes de guardar o no.

Al **cerrar la aplicación**, no pregunta nada y no descarta nada. La próxima vez que la abras, las pestañas, la carpeta y el texto sin guardar vuelven como estaban. Guarda cuando quieras escribir en el archivo de verdad.

Al **cerrar una pestaña** con cambios, la aplicación pregunta si quieres guardar, no guardar o cancelar. Dos observaciones: el historial de deshacer (Ctrl+Z) no se conserva entre sesiones, y la recuperación automática guarda hasta 100 MB de texto sin guardar.

### Imprimir

**{{menu.file}} → {{menu.file.print}}** (**Ctrl+P**) abre la ventana de impresión del sistema, donde eliges la impresora (o un PDF), las páginas, la orientación y los márgenes. Un documento Markdown en la vista formateada se imprime formateado, como aparece en pantalla; los demás documentos, y el Markdown en el modo de edición de texto, se imprimen con resaltado de sintaxis y números de línea. La impresión siempre usa el tema claro, con el nombre del archivo arriba de la primera página y el número de página en el pie (por ejemplo, 2 / 5).

### Exportar

**{{menu.file}} → {{menu.file.export}}** guarda el documento en otro formato: **{{menu.export.html}}**, **{{menu.export.rtf}}** (se abre en Word y LibreOffice), **{{menu.export.pdf}}** y **{{menu.export.txt}}**. En la ventana, elija si quiere **{{export.syntax}}** y **{{export.lineNumbers}}**; un Markdown en la vista con formato se exporta con formato. **{{menu.export.copyHtml}}** copia el texto con colores para pegarlo en un correo o un documento. La exportación usa siempre el tema claro y no necesita internet.

## 5. Editar texto

![Caracteres invisibles: espacios, tabulaciones y fin de línea](img/s11-invisibles.png)

Los comandos de edición están en **{{menu.edit}}** y las opciones de visualización en **{{menu.view}}**.

- **Deshacer y rehacer:** Ctrl+Z y Ctrl+Y.
- **Buscar y reemplazar** en el documento: Ctrl+F y Ctrl+H. Para ir a una línea, usa Ctrl+G.
- **Varios cursores:** mantén pulsada Ctrl y haz clic donde quieras otro cursor.
- **{{menu.edit.columnSelection}}:** mantén pulsadas Mayús+Ctrl y arrastra el ratón para editar varias líneas en la misma columna.
- **Líneas:** Ctrl+D duplica la línea (o la selección); Ctrl+L elimina la línea; Ctrl+Shift+↑ y Ctrl+Shift+↓ (o Alt+↑ y Alt+↓) mueven la línea; Ctrl+Q (o Ctrl+/) comenta o descomenta la línea o el bloque; Tab y Shift+Tab aplican y quitan la sangría.
- **Mayúsculas y minúsculas:** Ctrl+U convierte la selección a minúsculas y Ctrl+Shift+U a MAYÚSCULAS.
- **Tamaño del texto:** Ctrl + rueda del ratón (o Ctrl++ y Ctrl+-) aumenta o reduce el texto.
- **{{menu.edit.lines}}:** {{menu.edit.splitLines}} (Ctrl+I, corta las líneas largas en 80 columnas; en Markdown, Ctrl+I sigue siendo cursiva), {{menu.edit.joinLines}} (Ctrl+J), {{menu.edit.moveLineUp}} (Ctrl+Shift+↑), {{menu.edit.moveLineDown}} (Ctrl+Shift+↓), {{menu.edit.insertLineAbove}} (Ctrl+Alt+Enter), {{menu.edit.insertLineBelow}} (Ctrl+Alt+Shift+Enter), {{menu.edit.sortAsc}} (F9), {{menu.edit.sortDesc}} (Shift+F9), {{menu.edit.removeDuplicates}} (Alt+Shift+D), {{menu.edit.removeEmpty}} (Alt+Shift+L), {{menu.edit.removeEmptyBlank}} y {{menu.edit.trimWhitespace}}. Sin selección, la eliminación de líneas vacías se aplica a todo el documento.
- **{{menu.edit.indentation}}:** {{menu.edit.indentSpaces}} y el tamaño de la tabulación (2, 4 u 8 columnas).
- **{{menu.view.invisibles}} (Alt+Shift+V):** muestra los espacios (·), las tabulaciones (→) y el final de cada línea (¶). Es muy útil para encontrar espacios de más.
- **{{menu.view.wordWrap}}** (Alt+Z) y **{{menu.view.foldAll}} / {{menu.view.unfoldAll}}** ayudan a leer archivos largos.
- **{{menu.view.toolbar}}**, **{{menu.view.statusBar}}** y **{{menu.view.minimap}}** muestran u ocultan la barra de herramientas, la barra de estado y el minimapa (la vista reducida del documento a la derecha del editor). La elección se guarda.
- **Tamaño de la letra:** Ctrl++ la agranda, Ctrl+- la reduce y Ctrl+0 vuelve al tamaño predeterminado.
- **Sangría:** en **{{menu.edit}}**, elige entre espacios o tabulación y el tamaño (2, 4 u 8 columnas).
- **{{menu.view.fullScreen}}** (F11, en **{{menu.view}}**): muestra solo el documento, ocupando toda la pantalla. Pulsa F11 de nuevo, o haz clic en el botón de la esquina superior derecha, para salir.
- **{{menu.view.toggleTheme}}** (en **{{menu.preferences}}**, justo debajo de **{{menu.prefs.styles}}**): cambia entre el modo claro y el oscuro. Mientras no elija, la aplicación sigue el tema del sistema operativo; la elección se guarda para la próxima vez.

Tus preferencias de visualización se guardan para la próxima vez. Los textos propios del editor, como el cuadro de búsqueda (Ctrl+F) y la paleta de comandos (F1), aparecen en inglés.

![La aplicación en modo oscuro](img/s22-dark-mode.png)

### Letras, espacios y finales de línea

![Menú Editar con el submenú Convertir letras a abierto](img/s20-menu-edit.png)

Al final del menú **{{menu.edit}}** hay tres submenús:

- **{{menu.edit.eol}}:** convierte los finales de línea del documento al formato Windows (CRLF), Unix (LF) o Mac (CR). La conversión marca el documento como modificado; basta con guardar para que surta efecto.
- **{{menu.edit.case}}:** con un texto seleccionado, elige {{menu.edit.caseUpper}} (Ctrl+Shift+U), {{menu.edit.caseLower}} (Ctrl+U), {{menu.edit.caseTitle}} (Alt+U, inicial mayúscula en cada palabra), {{menu.edit.caseSentence}} (Ctrl+Alt+U, solo la primera letra de cada frase en mayúscula) o las versiones "mezclar": {{menu.edit.caseTitleBlend}} (Alt+Shift+U) y {{menu.edit.caseSentenceBlend}} (Ctrl+Alt+Shift+U), que solo ponen las iniciales en mayúscula y dejan las demás letras como están (siglas como API siguen en mayúsculas).
- **{{menu.edit.spaces}}:** {{menu.edit.trimRight}}, {{menu.edit.trimLeft}} y {{menu.edit.trimBoth}} (Alt+Shift+T) se aplican a la línea del cursor (o a las líneas seleccionadas). {{menu.edit.collapseSpaces}} (Alt+Shift+W) reemplaza dos o más espacios seguidos por uno solo en todo el documento, sin tocar la sangría del comienzo de las líneas.

### MD5, SHA-1, SHA-256 y SHA-512

![Ventana para generar el SHA-256 de un texto](img/s21-hash.png)

En **{{menu.tools}} → {{menu.tools.hashSubmenu}}**, cada algoritmo tiene dos opciones:

- **{{menu.tools.hashGenerate}}:** abre una ventana; escribe o pega el texto y el resultado aparece al instante, justo debajo. **{{hash.copy}}** lleva el resultado al portapapeles.
- **{{menu.tools.hashSelection}}:** calcula el resultado a partir del texto seleccionado en el documento y lo deja en el portapapeles, listo para pegar. Aparece un aviso en la barra de estado.

### Selección y columnas

En **{{menu.edit}} → {{menu.edit.selectionColumns}}**:

- **{{menu.edit.columnEditor}}** (**Ctrl+Alt+K**) trabaja sobre el bloque rectangular seleccionado (con **Alt+Shift** y el ratón, o **Alt+Shift+C**): inserta o reemplaza texto en todas las líneas, elimina el bloque, añade prefijo o sufijo y numera las líneas, con inicio, incremento y ceros a la izquierda.
- **{{menu.edit.splitSelection}}** pone un cursor en cada línea de la selección; **{{menu.edit.cursorAbove}}** y **{{menu.edit.cursorBelow}}** añaden cursores.
- **{{menu.edit.selectOccurrences}}** y **{{menu.edit.nextOccurrence}}** seleccionan las demás apariciones de la palabra, para editarlas todas a la vez.

### Alineación y delimitadores

**{{menu.edit}} → {{menu.edit.alignment}}** ordena las líneas seleccionadas: **{{menu.align.equals}}** alinea asignaciones (`=`, `+=`, `:=`) sin confundirlas con comparaciones; **{{menu.align.separator}}** usa la primera aparición de un carácter que usted elige; **{{menu.align.delimiters}}** forma columnas en todas las apariciones, como en una tabla; **{{menu.align.left}}**, **{{menu.align.right}}** y **{{menu.align.remove}}** completan el menú.

En **{{menu.edit}} → {{menu.edit.brackets}}**, **{{menu.brackets.match}}** salta entre `(` y `)`, `[` y `]`, `{` y `}`; **{{menu.brackets.selectInside}}** (**Ctrl+Alt+B**) selecciona el contenido entre ellos; **{{menu.brackets.remove}}** borra el par más cercano; y elementos como **{{menu.brackets.wrapParentheses}}** envuelven la selección. Los delimitadores dentro de textos entre comillas y de comentarios se ignoran.

### Insertar HTML

En documentos HTML, PHP y plantillas (Handlebars, Twig, Razor, Liquid), **{{menu.edit}} → {{menu.edit.html}}** crea enlaces, imágenes, tablas, listas, títulos y otros elementos en una pequeña ventana, ya con la sangría de la línea. El texto seleccionado va dentro del elemento. Las direcciones `javascript:` y `vbscript:` se rechazan.

### Ver HTML

![Página HTML con el código a la izquierda y la vista previa a la derecha](img/s44-html-preview.png)

Con un documento **.html** o **.htm** activo, **{{menu.view}} → {{menu.view.htmlPreview}}** (**Ctrl+Shift+V**) muestra la página junto al código. La vista acompaña lo que escribe (**{{htmlPreview.auto}}**, con un pequeño retraso ajustable en **{{menu.preferences}} → {{prefs.title}}**); desactivada, el panel avisa cuando queda desactualizada y **{{menu.view.htmlRefresh}}** la actualiza al momento. **{{menu.view.htmlSplit}}** alterna entre código y página lado a lado y solo la página. El mismo comando cierra la vista.

La página se ejecuta aislada de la aplicación. CSS, imágenes y fuentes con ruta relativa se cargan desde la carpeta del documento (o desde la carpeta abierta en el Explorador que lo contiene); no se lee nada fuera de ella, y la barra inferior del panel cuenta los recursos no encontrados o bloqueados. Los recursos de internet quedan bloqueados: cuando la página usa alguno, el panel ofrece **{{htmlPreview.allowRemote}}** (solo imágenes, estilos, fuentes y multimedia, y solo hasta cerrar la vista). Un documento aún no guardado muestra solo su propio HTML.

De forma predeterminada, los scripts no se ejecutan. **{{menu.view.htmlInteractive}}** activa el JavaScript de la página, con una franja de aviso permanente y el botón **{{htmlPreview.backToSafe}}**; aun así la página no accede a internet, a sus archivos ni a la aplicación. Use este modo solo con páginas de confianza.

### Archivos grandes

![Registro de 1 millón de líneas abierto como archivo grande, con la búsqueda en todo el archivo](img/s43-large-file.png)

Los archivos de hasta **4 GB** se abren sin bloquear la aplicación:

- **De 10 a 50 MB — {{large.status.light}}:** el documento completo queda en el editor y se puede editar normalmente; el minimapa, el plegado, el corrector ortográfico y la vista formateada se desactivan para mantener el editor rápido.
- **De 50 MB a 4 GB — {{large.status.large}}:** el texto se carga por partes (algunos MB cada vez) y se edita en el mismo editor, con resaltado de sintaxis, varios cursores y selección por columna. Los números de línea son los del archivo. Al desplazarse más allá de la parte cargada, usar las flechas en la primera o la última línea, **Ctrl+Inicio**/**Ctrl+Fin** o la barra de posición a la derecha, la aplicación carga la parte vecina. Mientras se indexa el archivo (la barra de estado muestra el progreso), queda de solo lectura.

En un archivo grande, **Ctrl+F** y **Ctrl+H** abren la barra **{{large.find.find}}**: siguiente y anterior (**Enter**, **Shift+Enter**, **F3**), **{{large.find.all}}** y **{{large.find.replaceAll}}** recorren todo el archivo en una tarea aparte, con progreso y **{{large.op.cancel}}**. **Ctrl+G** va a cualquier línea. Convertir los saltos de línea, cambiar la codificación, **{{menu.tools.hashSubmenu}} → {{large.hashFile}}** y guardar también se aplican a todo el archivo; **{{menu.edit}} → {{large.undoAll}}** deshace un reemplazo o una conversión. Al guardar, primero se graba un archivo temporal en la misma carpeta y solo después se reemplaza el original; si otro programa modificó el archivo, la aplicación pregunta antes.

Las herramientas que necesitan todo el texto en memoria (vista formateada, árbol del JSON, comparar, imprimir, exportar, formatear y enviar a la nube) no están disponibles para archivos de más de 50 MB. Los cambios de un archivo grande no se guardan en la sesión: al cerrar, la aplicación pregunta si debe guardarlos.

### Vista hexadecimal

**{{menu.view}} → {{menu.view.hex}}** (**Ctrl+Alt+H**) muestra los bytes del archivo guardado: desplazamiento, valores hexadecimales y caracteres ASCII. Los archivos grandes se leen por partes. Escriba sobre los valores para cambiarlos (**Tab** alterna entre la columna hexadecimal y la ASCII), busque secuencias de bytes o texto y vaya a un desplazamiento. Los cambios solo llegan al disco con **{{hex.save}}**; si otro programa modificó el archivo, la aplicación pregunta antes. **{{hex.backToText}}** vuelve al editor.

### Comparar archivos

![Dos versiones de un archivo de configuración comparadas lado a lado](img/s32-compare.png)

En **{{menu.view}} → {{menu.view.compare}} → {{menu.tools.compare}}**, elige qué va en cada lado: **{{compare.original}}** a la izquierda y **{{compare.modified}}** a la derecha. Cada lado puede ser un documento abierto (con el texto actual, aunque no esté guardado) o un archivo del equipo, elegido en **{{compare.openFile}}**; si eliges dos archivos a la vez, cada uno va a un lado. El archivo elegido no abre una pestaña.

Las líneas eliminadas aparecen en rojo y las añadidas en verde, con las partes cambiadas resaltadas dentro de la línea. Arriba, la aplicación muestra cuántas diferencias encontró (o que los archivos son iguales); las flechas **{{compare.previous}}** y **{{compare.next}}** llevan de una diferencia a otra. **{{compare.swap}}** cambia los lados, **{{compare.inline}}** lo muestra todo en un solo panel e **{{compare.ignoreWhitespace}}** deja de contar la sangría y los espacios al final de las líneas. La comparación es solo de lectura: para cambiar algo, edita el documento.

En **{{menu.view}} → {{menu.view.compare}}** también están **{{menu.compare.withFile}}**, que compara el documento actual con un archivo del equipo, y **{{menu.compare.withSaved}}**, que muestra lo que cambió desde la última vez que se guardó. **{{compare.onlyChanges}}** oculta las partes iguales. Con la ventana abierta, **Alt+F5** y **Alt+Shift+F5** llevan a la diferencia siguiente y a la anterior.

### Terminal

En **{{menu.tools}} → {{menu.tools.openTerminal}}** (Ctrl+Shift+Y), se abre un terminal justo debajo del documento, en su carpeta personal: PowerShell en Windows y su shell (normalmente bash) en Linux. Escriba los comandos y vea los resultados ahí mismo; el documento sigue abierto arriba, y el divisor entre ambos se puede arrastrar.

- Cada clic abre otro terminal, en su propia pestaña (Terminal 1, Terminal 2…). La **×** de la pestaña cierra el terminal; el comando `exit` también.
- Con texto seleccionado en el terminal, Ctrl+C lo copia; sin selección, Ctrl+C interrumpe el comando en ejecución. Ctrl+V pega.
- Mientras el cursor está en el terminal, las teclas van a él (Ctrl+W, Ctrl+R…) y no a los atajos de la aplicación.
- Los terminales no vuelven la próxima vez que abra la aplicación.

### Consola SSH/Telnet

En **{{menu.tools}} → {{menu.tools.sshConsole}}** (Ctrl+Shift+J), se abre una consola debajo del documento para trabajar en servidores remotos por SSH. Haga clic en **{{remote.newConnection}}**, indique nombre, servidor, puerto y usuario y elija la autenticación: contraseña, clave privada (elegida en el equipo, con o sin frase de contraseña) o agente SSH. También se puede pasar por un proxy HTTP, SOCKS4 o SOCKS5.

![Consola SSH con una sesión abierta debajo del documento](img/s45-ssh-console.png)

- En la primera conexión con un servidor, la aplicación muestra la huella de su clave y pregunta si confía en ella; si la clave cambia después, la conexión se bloquea (puede ser un ataque). Para aceptar una clave nueva a propósito, olvide la identidad anterior en **{{menu.remote.settings}}**.
- Sin contraseña guardada, se pide al conectar. Marque la opción de recordar para guardarla en el almacén protegido del sistema; sin marcarla, queda solo en memoria hasta cerrar la aplicación.
- **{{remote.newSession}}** abre otra sesión en su propia pestaña; **{{menu.remote.reconnect}}** reabre la sesión caída. Pegar varias líneas pide confirmación antes de enviar.
- **{{menu.remote.toggleLog}}** graba en un archivo local lo que aparece en pantalla (puede contener datos sensibles, por eso hay un aviso la primera vez). La carpeta y la retención están en la configuración de la consola.
- **{{menu.remote.sftp}}** crea (o reutiliza) una conexión SFTP en Transferencias con los mismos datos y abre el gestor de archivos del servidor. Los archivos abiertos por ella se envían al servidor al guardar (Ctrl+S), comprobando antes si cambiaron allí.
- Telnet, sin cifrado, viene desactivado. Para equipos antiguos, actívelo en **{{menu.remote.settings}}** (hay una confirmación); la contraseña de una conexión Telnet nunca se guarda.

### Corrector ortográfico

![Palabra subrayada y las sugerencias de corrección](img/s11a-spelling.png)

En los documentos Markdown, de texto (.txt) y LaTeX, las palabras que no están en el diccionario aparecen subrayadas en rojo. El código, los enlaces, las direcciones, las siglas y el texto entre comillas invertidas no se revisan, y los archivos de registro y CSV quedan fuera.

- Coloque el cursor en la palabra y pulse **Ctrl+.** (o haga clic derecho y elija **{{spell.suggestions}}**) para ver las sugerencias. Elija una para reemplazar la palabra.
- **{{spell.addToDictionary}}** hace que la palabra se acepte a partir de entonces, en cualquier idioma.
- **{{menu.tools}} → {{menu.tools.spellCheck}}** (o **F7**) activa y desactiva la revisión.
- El corrector usa el idioma de la interfaz. Para revisar en otro idioma, elija en **{{menu.tools}} → {{menu.tools.spellSubmenu}}** una de las opciones **{{spell.source}}: Deutsch**, **{{spell.source}}: English**…: hay diccionarios de alemán, español, francés, inglés, portugués de Brasil y portugués de Portugal. **{{menu.tools.spellAuto}}** vuelve a seguir la interfaz.

Los diccionarios vienen con la aplicación: el corrector funciona sin internet.

### Asistente de IA (Ollama)

El **{{ai.title}}** usa un modelo de IA que se ejecuta en su propio equipo mediante Ollama (ollama.com): nada sale a internet. Abra el panel en **{{menu.tools}} → {{menu.tools.ai}}** o con **Ctrl+Shift+I**. Si Ollama aún no está en el equipo, el propio panel guía la instalación: en Windows, **{{ai.install.button}}** descarga el instalador oficial, comprueba la firma digital y abre su ventana para que la termine; en Linux, **{{ai.install.openTerminal}}** escribe el comando oficial en el terminal de la aplicación para que lo revise y confirme (necesita sudo). Con Ollama detenido, use **{{ai.install.start}}**. Después, elija un modelo en **{{ai.install.pullTitle}}** y siga la descarga; **{{ai.install.delete}}** libera espacio.

- Elija el modelo, escriba la pregunta y siga la respuesta mientras se genera; **{{ai.stop}}** la interrumpe y **{{ai.newChat}}** empieza de cero.
- Las **{{ai.quick.label}}** actúan sobre la selección (o el documento entero): **{{ai.quick.explain}}**, **{{ai.quick.improve}}**, **{{ai.quick.fix}}**, **{{ai.quick.summarize}}**, **{{ai.quick.translate}}**, **{{ai.quick.document}}** y **{{ai.quick.tests}}**.
- En los bloques de código de la respuesta, use **{{ai.code.copy}}**, **{{ai.code.insert}}** o **{{ai.code.replace}}**.
- La conversación queda solo en memoria y desaparece al cerrar la aplicación. De forma predeterminada, el asistente solo habla con un Ollama de este equipo.

## 6. Markdown

![Documento Markdown en modo de edición, con la barra de formato](img/s03-markdown-edit.png)

Los archivos Markdown (.md) se abren **formateados** y puede seguir escribiendo directamente en el texto formateado. La barra de herramientas aplica el formato en el cursor o en la selección: títulos, lista con viñetas, lista numerada, sangría, **negrita** (Ctrl+B), *cursiva* (Ctrl+I), ~~tachado~~ (Ctrl+Shift+X), enlace, tabla y quitar formato. Ctrl+Z y Ctrl+Y deshacen y rehacen.

Para ver y editar el código Markdown, haga clic en **{{toolbar.editText}}** (o pulse **Ctrl+Shift+E**); para volver al texto formateado, haga clic en **{{toolbar.preview}}**. La barra de formato funciona en los dos modos.

Al editar el texto formateado, el Markdown se reescribe en un estilo estándar (por ejemplo, listas con `-`). Los documentos que contienen HTML quedan de solo lectura en este modo para no perder el HTML: edítelos con **{{toolbar.editText}}**. Para abrir un enlace en el navegador, use Ctrl+clic. Las imágenes aparecen como una etiqueta con su nombre, y su dirección se conserva en el archivo.

## 7. Archivos JSON

![Archivo JSON en árbol, con un elemento seleccionado](img/s04-json-tree.png)

Los archivos .json se abren en **árbol**. Haz clic en la flecha de un elemento para abrir o cerrar esa parte. Usa **{{menu.view.unfoldAll}}** y **{{menu.view.foldAll}}** para abrir o cerrar todo. Al hacer clic en un elemento, la barra muestra su ruta y puedes copiar la **{{json.path}}** o el **{{json.value}}**. Las listas muy grandes se muestran poco a poco, con un botón para ver más.

Para editar, haz clic en **{{toolbar.editText}}**. En modo de edición, el botón **{{toolbar.formatJson}}** (Shift+Alt+F) ordena el archivo.

![Mensaje de error de un JSON no válido, con línea y columna](img/s05-json-error.png)

Si el archivo tiene un error, la aplicación explica el problema e indica la línea y la columna. El botón **{{json.editGoToError}}** abre el editor justo en el punto del error.

### Herramientas de JSON y XML

En **{{menu.tools}} → {{menu.tools.structured}}**, el submenú **JSON** da formato (**Ctrl+Alt+J**), minimiza, ordena las claves, valida (incluidas las claves repetidas) y valida con un **JSON Schema** elegido entre los documentos abiertos o en el disco, sin descargar nada de internet. También escapa y quita el escape de textos para usarlos dentro de una cadena JSON. El submenú **XML** da formato (**Ctrl+Alt+X**), minimiza, valida y comprueba la estructura (elemento raíz, recuentos, profundidad y espacios de nombres). Las entidades y DTD externas nunca se resuelven. Los errores aparecen en el panel **{{bottom.problems}}** y subrayados en el editor.

### Datos tabulares (CSV)

![Consulta SQL sobre un archivo CSV, con el resultado agrupado](img/s37-csv-query.png)

En **{{menu.tools}} → {{menu.tools.tabular}}**, **{{menu.csv.validate}}** (**Ctrl+Alt+V**) detecta el delimitador, comprueba que todas las líneas tengan el mismo número de campos, señala comillas sin cerrar y encabezados vacíos o repetidos y sugiere el tipo de cada columna. **{{menu.csv.query}}** consulta los datos con SQL (la tabla se llama `data`) o creando la consulta en la pestaña **{{csvQuery.tab.visual}}**: columnas, filtros, agrupación, orden y límite. **Ctrl+Enter** la ejecuta y **{{csvQuery.toDocument}}** abre el resultado en una pestaña nueva.

## 8. Cliente de API

![Cliente de API con una solicitud enviada y la respuesta en árbol](img/s23-api-request.png)

El Cliente de API sirve para probar servicios en internet (APIs): montas una solicitud, la envías y compruebas la respuesta sin salir del editor. Cada solicitud es un archivo **.apireq**, que puedes guardar, copiar y versionar como cualquier otro.

### Abrir

- Pulsa **Ctrl+Shift+A**, o usa **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiClient}}**.
- O usa **{{menu.file}} → Nuevo - {{newGroup.api}} → .apireq ({{newType.apireq}})**.

El documento se abre en el **{{apiClient.builder}}**. Para ver y editar el archivo como texto (JSON), haz clic en **{{toolbar.editText}}**.

### Montar la solicitud

Elige el **{{apiClient.method}}** (GET, POST…) y escribe la dirección en **{{apiClient.url}}**. Los datos están en pestañas:

- **{{apiClient.tab.params}}**: los parámetros de la query. Lo que escribes en la URL aparece aquí, y al revés.
- **{{apiClient.tab.auth}}**: cómo identificarte ante el servicio (ver más abajo).
- **{{apiClient.tab.headers}}**: las cabeceras de la solicitud.
- **{{apiClient.tab.body}}**: el contenido que se envía. En **{{apiClient.body.type}}** eliges entre JSON, XML, texto, HTML, formulario, formulario con archivos, archivo binario, GraphQL, SOAP o ningún cuerpo.
- **{{apiClient.tab.settings}}**: tiempo límite, redirecciones, proxy, certificados y **{{apiClient.settings.verifyTls}}**. Desactiva la verificación solo en entornos de prueba.

En cualquier campo, usa <code>&#123;&#123;nombre&#125;&#125;</code> para insertar una variable del entorno activo.

### Enviar y ver la respuesta

Haz clic en **{{apiClient.send}}** o pulsa **Ctrl+Enter**. Mientras la solicitud está en curso, **Esc** cancela el envío. El botón de flecha de al lado ofrece **{{apiClient.sendDownload}}**, que guarda el cuerpo directamente en un archivo (útil para respuestas grandes o binarias).

La respuesta muestra el estado, el tiempo y el tamaño, y tiene las pestañas **{{apiClient.response.tab.body}}**, **{{apiClient.response.tab.headers}}**, **{{apiClient.response.tab.cookies}}**, **{{apiClient.response.tab.tests}}** y **{{apiClient.response.tab.timings}}**. El cuerpo se puede ver como **{{apiClient.response.view.tree}}** (para abrir y cerrar partes del JSON), **{{apiClient.response.view.pretty}}** o **{{apiClient.response.view.raw}}**. Usa **{{apiClient.response.saveResponse}}** para guardar la respuesta en un archivo .apiresp, y **{{apiClient.response.openBody}}** para editarla como un documento normal.

### Autorización

En la pestaña **{{apiClient.tab.auth}}**, elige en **{{apiClient.auth.type}}**: API Key, Basic Auth, Bearer Token, OAuth 1.0 u OAuth 2.0. En OAuth 2.0 hay los flujos **{{apiClient.oauth.flow.authorizationCode}}**, **{{apiClient.oauth.flow.clientCredentials}}**, **{{apiClient.oauth.flow.deviceCode}}** y **{{apiClient.oauth.flow.password}}**; haz clic en **{{apiClient.oauth.getToken}}** y, si hace falta, se abre el navegador del sistema para que autorices el acceso. Con **{{apiClient.auth.inherit}}**, la solicitud usa la autorización definida en la colección.

Para contraseñas y tokens, usa una variable secreta (ver "Entornos y secretos"): así el valor nunca se guarda en el archivo de la solicitud.

### Pruebas y extracciones

En la pestaña **{{apiClient.tab.tests}}**:

- **{{apiClient.tests.assertions}}**: reglas que se comprueban en cada envío, como "el estado es igual a 200", "el cuerpo contiene un texto" o "el JSONPath existe". El resultado aparece en la pestaña **{{apiClient.response.tab.tests}}** de la respuesta.
- **{{apiClient.tests.extractions}}**: guardan un valor de la respuesta (por ejemplo, un token) en una variable del entorno, para usarlo en las siguientes solicitudes.

### Entornos y secretos

![Entorno de API con una variable común y una secreta](img/s24-api-environment.png)

Un entorno reúne variables, como la dirección del servidor de pruebas y la de producción. Usa **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiEnvironments}}** para crear uno (archivo **.apienv**) y elige el activo en el selector **{{apiClient.env.select}}**.

- Marca **{{apiClient.env.secret}}** en las variables confidenciales. El valor se guarda cifrado en este equipo y **no va al archivo .apienv**.
- Marca **{{apiClient.env.production}}** en un entorno de producción: la aplicación pide confirmación antes de enviar POST, PUT, PATCH y DELETE.
- Las cookies recibidas se guardan separadas por entorno; consúltalas o bórralas en **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiCookies}}**.

### Colecciones e historial

Una colección es una carpeta con las solicitudes y el archivo **.apicol**, que guarda la autorización y las variables comunes. En la barra lateral, la sección **{{apiClient.col.section}}** muestra las colecciones de las carpetas abiertas; con el botón derecho puedes crear solicitudes y carpetas, **{{apiClient.col.run}}**, **{{apiClient.col.export}}**, **{{apiClient.col.document}}** (genera la documentación de la colección) y **{{apiClient.col.settings}}**.

El **{{apiClient.history.section}}** (también en **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiHistory}}**) lista las últimas solicitudes enviadas, y puedes borrarlo cuando quieras.

### Importar, exportar y generar código

- **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiImport}}** trae solicitudes de curl, Postman, OpenAPI/Swagger, Insomnia, HAR y archivos .http. Haz clic en **{{apiClient.import.analyze}}** para ver qué se importará y elige **{{apiClient.import.asCollection}}** o **{{apiClient.import.openInTabs}}**. Pegar un comando curl en la URL también ofrece la importación.
- **{{apiClient.col.export}}** guarda la colección como Postman, OpenAPI, HAR, .http o curl. Los valores de las variables secretas nunca se exportan.
- El botón **{{apiClient.code}}** abre **{{apiClient.codegen.title}}** y muestra la solicitud en varios lenguajes, lista para copiar.

### Ejecutar una colección

En **{{apiClient.col.run}}**, elige las solicitudes, el entorno, el número de iteraciones y el retraso entre ellas. Un archivo de datos (CSV o JSON) repite la ejecución con los valores de cada fila, y **{{apiClient.runner.stopOnFailure}}** se detiene en el primer error. Haz clic en **{{apiClient.runner.start}}**: el resultado se abre como informe (**.apirun**), con totales, tiempos y las pruebas de cada solicitud. Con **{{apiClient.report.export}}** el informe se guarda en JUnit XML, HTML o Markdown.

### GraphQL

En **{{apiClient.body.type}}**, elige GraphQL para escribir la **{{apiClient.graphql.query}}** y las **{{apiClient.graphql.variables}}**. Con **{{apiClient.graphql.loadSchema}}**, la aplicación lee el schema del servidor, muestra la documentación de los tipos y ofrece autocompletado.

Cuando la operación elegida es una **subscription**, aparece el botón **{{apiClient.graphql.subscribe}}**: la aplicación abre un WebSocket (protocolo graphql-transport-ws) en la dirección de la solicitud y muestra los eventos recibidos debajo del editor. Haga clic en **{{apiClient.mock.stop}}** para terminar.

### SOAP y WSDL

En **{{apiClient.body.type}}**, elija SOAP, la **{{apiClient.soap.version}}** (1.1 o 1.2) y la SOAPAction; **{{apiClient.soap.template}}** rellena un sobre vacío. Para crear las solicitudes a partir de un servicio, use **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiImport}}** con el archivo WSDL: cada operación se convierte en una solicitud, ya con el sobre de ejemplo. En las pruebas y extracciones, el destino XPath lee respuestas XML (por ejemplo, <code>//*[local-name()='Resultado']</code>).

### WebSocket

Use **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiWebSocket}}** para crear una conexión (archivo **.apiws**). Escriba la **{{apiClient.ws.url}}** (ws:// o wss://), los encabezados y los subprotocolos y haga clic en **{{apiClient.ws.connect}}**. Escriba el mensaje (texto, JSON o binario en base64) y envíelo con **Ctrl+Enter**. El **{{apiClient.ws.log}}** muestra los mensajes enviados y recibidos, con hora y tamaño; se puede filtrar, pausar y limpiar. Use **{{apiClient.ws.saveMessage}}** para guardar los mensajes que envía a menudo.

### Servidor mock

Un servidor mock responde en lugar de la API real, con respuestas que ya conoce. En la respuesta de una solicitud guardada, haga clic en **{{apiClient.response.saveExample}}**: la aplicación guarda el ejemplo junto a la solicitud. Después, con el botón derecho en la colección, elija **{{apiClient.col.mock}}** (o **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiMock}}**). Las rutas vienen de los ejemplos guardados o de un archivo OpenAPI; ajuste el estado y el retraso de cada una y haga clic en **{{apiClient.mock.start}}**. El servidor solo atiende en este equipo, salvo que marque **{{apiClient.mock.lan}}**, y se detiene solo tras 8 horas sin llamadas.

### gRPC

Use **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiGrpc}}** para crear una llamada (archivo **.apigrpc**). Indique la **{{apiClient.grpc.address}}**, marque **{{apiClient.grpc.tls}}** si el servidor lo exige y elija el **{{apiClient.grpc.source}}**: **{{apiClient.grpc.source.reflection}}** o **{{apiClient.grpc.source.proto}}**. Haga clic en **{{apiClient.grpc.load}}**, elija el servicio y el método y use **{{apiClient.grpc.useTemplate}}** para empezar el mensaje en JSON. Las llamadas simples y con streaming del servidor usan **{{apiClient.grpc.invoke}}**; con streaming del cliente o bidireccional, use **{{apiClient.grpc.start}}**, **{{apiClient.grpc.send}}** y **{{apiClient.grpc.end}}**. Los mensajes, los metadatos y el estado aparecen en la lista de eventos.

### Monitores

Un monitor repite la ejecución de una colección cada cierto número de minutos y avisa con una notificación del sistema cuando algo falla (y otra vez cuando vuelve a pasar). Con el botón derecho en la colección, elija **{{apiClient.col.monitor}}** (o **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiMonitor}}**), defina el intervalo, el entorno y las solicitudes, y guarde. El gráfico muestra el tiempo de cada ejecución, con los fallos en rojo; **{{apiClient.monitor.runNow}}** la ejecuta al momento. Los monitores solo funcionan con la aplicación abierta y se reanudan solos al volver a abrirla.

### Scripts

En la pestaña **{{apiClient.tab.tests}}**, debajo de las aserciones, hay dos scripts opcionales en JavaScript: **{{apiClient.scripts.pre}}** (puede cambiar la URL, los encabezados y el cuerpo) y **{{apiClient.scripts.post}}** (puede comprobar la respuesta con <code>test</code> y <code>expect</code> y guardar valores con <code>env.set</code>). El alias <code>pm</code> acepta lo básico de los scripts de Postman. Los scripts se ejecutan aislados, sin red, archivos ni acceso al equipo, con límite de tiempo y de memoria; lo que escriben con <code>console.log</code> aparece en el bloque **{{apiClient.scripts.console}}** de la respuesta.

Los scripts que usted no escribió (importados o recibidos de otra persona) no se ejecutan solos: la solicitud muestra un aviso con **{{apiClient.scripts.trustCollection}}**. La confianza vale solo en este equipo y se pierde si los scripts cambian.

### IA en el Cliente de API

En el panel de la respuesta, **{{ai.api.explain}}** pide al asistente que explique la respuesta y **{{ai.api.suggestTests}}** sugiere aserciones para la pestaña **{{apiClient.tab.tests}}**. Con el botón derecho en la colección, **{{ai.api.document}}** escribe su documentación. Los encabezados de autenticación y los valores secretos no se envían al modelo.

En los scripts, <code>pm.sendRequest</code> hace solicitudes auxiliares (por ejemplo, para obtener un token), con las mismas reglas de secretos que las solicitudes normales y un máximo de 10 por script.

### Seguridad

- Todas las solicitudes salen de tu propio equipo, a través de la aplicación; nada pasa por servidores nuestros.
- Las contraseñas, los tokens y los valores secretos se guardan en el almacén seguro del sistema operativo (cifrados). Si el sistema no tiene almacén, solo quedan en la memoria y se pierden al cerrar la aplicación.
- Estos valores **nunca** van a los archivos (.apireq, .apienv, .apicol), ni a las exportaciones, la generación de código, los registros o la nube. El historial y las cookies también quedan solo en este equipo.
- Solo las respuestas guardadas y los informes de una colección pueden sincronizarse con la nube, y solo si activas **{{apiClient.col.syncResponses}}**.

## 9. Búsqueda en archivos

![Panel de búsqueda con los resultados agrupados por archivo](img/s06-search.png)

Abre una carpeta y elige **{{menu.search}} → {{menu.search.findInFiles}}** (**Ctrl+Shift+F**). Se abre el panel inferior.

1. Escribe el texto y haz clic en **{{search.run}}** (o pulsa Intro).
2. Ajusta la búsqueda con los tres botones de al lado: **{{search.caseSensitive}}**, **{{search.wholeWord}}** y **{{search.regex}}**.
3. Para limitar los archivos, escribe un filtro, como `*.md, docs/**`.
4. Los resultados aparecen agrupados por archivo, con línea y columna. Haz clic en un resultado para abrir el archivo y seleccionar el fragmento.

Para sustituir el texto, escribe el nuevo en el campo de reemplazo y haz clic en **{{search.replaceAll}}**. Desmarca los archivos que no deben cambiar. La aplicación pide confirmación, porque **el reemplazo se escribe directamente en los archivos y no se puede deshacer desde el editor**. Los archivos abiertos con cambios sin guardar se omiten, para que no pierdas trabajo.

La búsqueda no entra en carpetas como `node_modules` y `.git`, ni en archivos binarios o de más de 5 MB. Muestra como máximo 5.000 coincidencias cada vez.

### Reemplazo múltiple, Ir a y símbolos

- **{{menu.search.multiReplace}}** (**Ctrl+Shift+H**) aplica una lista de reglas en orden al documento (o solo a la selección), cada una con texto o expresión regular, mayúsculas y palabra completa. **{{multiReplace.count}}** muestra cuántos reemplazos hará cada regla antes de usar **{{multiReplace.replaceAll}}**, y un Ctrl+Z lo deshace todo.
- **{{menu.search.findNext}}** (**F3**) y **{{menu.search.findPrevious}}** (**Shift+F3**) repiten la última búsqueda.
- **{{menu.search.goTo}}** (**Ctrl+Alt+G**) va a una línea y columna (`120:5`) o a una posición en caracteres.
- En **{{menu.search.symbols}}**, **{{menu.symbols.find}}** (**Ctrl+T**) lista funciones, clases y títulos; **{{menu.symbols.definition}}** (**F12**) y **{{menu.symbols.references}}** (**Shift+F12**) usan el propio editor en TypeScript y JavaScript y, en los demás lenguajes, los documentos abiertos y el índice creado con **{{menu.symbols.index}}**.

### Análisis de código y panel Problemas

![Panel Problemas con los avisos del análisis de un CSV](img/s38-problems.png)

**{{menu.tools}} → {{menu.tools.codeAnalysis}} → {{menu.lint.document}}** (**Ctrl+Alt+L**) comprueba la sintaxis de JSON, XML y CSV, los diagnósticos del editor (TypeScript, JavaScript, CSS y HTML), los espacios al final de las líneas, la sangría mezclada y los comentarios TODO. **{{menu.lint.project}}** analiza todos los archivos de la carpeta abierta. Los resultados quedan en el panel **{{bottom.problems}}**, junto a la búsqueda, con filtros por gravedad y por texto; haga clic en un elemento para ir a él, o use **Alt+F8** y **Alt+Shift+F8**. **{{menu.lint.config}}** activa y desactiva cada regla.

## 10. Lenguaje, codificación y fines de línea

![Menú Codificación](img/s09-menu-encoding.png)

- **{{menu.language}}:** la aplicación elige el lenguaje por la extensión del archivo y usa colores para facilitar la lectura. Para cambiar el lenguaje de un documento, abre el menú y elige otro.

![Menú Lenguaje](img/s10-menu-language.png)

- **{{menu.encoding}}:** las cinco primeras opciones (**UTF-8**, **{{menu.encoding.utf8bom}}**, **ANSI**, **{{menu.encoding.ucs2be}}** y **{{menu.encoding.ucs2le}}**) vuelven a leer el archivo en esa codificación, para corregir los acentos de un archivo abierto con la codificación equivocada; la marcada es la actual. Los archivos sin BOM que no son UTF-8 válido se abren como **ANSI** (Windows-1252). Las opciones **Convertir a** mantienen el texto y cambian la codificación del próximo guardado; los caracteres que no existen en ANSI se convierten en "?" (la aplicación avisa antes). Elige también el fin de línea de **Windows (CRLF)**, de **Unix (LF)** o de **Mac (CR)**. La conversión marca el documento como modificado; basta con guardar para que surta efecto.
  - **{{menu.encoding.autoFormat}}** (Alt+Shift+F) elimina los espacios dobles del documento (la sangría de las líneas se mantiene) y lo formatea según el estándar del lenguaje: Python como Python (PEP 8), C y C++ en estilo LLVM, Java en estilo Google, C# en estilo Microsoft, Go con gofmt, y JavaScript, TypeScript, JSON, CSS, HTML, Markdown, YAML, PHP y XML con Prettier; también Lua, Shell y SQL. Funciona sin internet. En los lenguajes sin formateador (Rust, PowerShell, Batch, LaTeX, INI, TOML y texto), solo se eliminan los espacios dobles, y la barra de estado lo indica. Si el código tiene un error de sintaxis, una ventana muestra la línea del error.
  - En Python, si falta la sangría, se deduce: después de una línea que termina en `:` el bloque abre un nivel; los bloques `if`, `for`, `while`, `try` y `with` se quedan con la línea siguiente; el cuerpo de un `def` llega hasta una línea en blanco o un `return`. Revise el resultado, porque en Python la sangría cambia lo que hace el programa. Las comillas quedan como las escribió. Atención: también se eliminan los espacios dobles dentro de textos entre comillas. Ctrl+Z lo deshace todo de una vez.
  - **{{menu.encoding.url}}** (Alt+Shift+E) codifica el texto seleccionado en formato de direcciones web (`mi página` se convierte en `mi%20p%C3%A1gina`); si el texto ya está codificado, lo decodifica. En una dirección completa (`https://…`), se mantienen los separadores `: / ? & = #`.

La codificación y el fin de línea actuales aparecen en la barra de estado.

## 11. Snippets y macros

![Ventana de snippets](img/s12-snippets.png)

Los **snippets** son fragmentos de texto ya preparados. Abre **{{menu.tools}} → {{menu.tools.snippets}}**. La aplicación ya incluye algunos: `data`, `hora`, `codigo`, `tarefa`, `tabela`, `link` y `cabecalho`. Para usarlos, escribe el atajo en el editor y elige la sugerencia (o pulsa Ctrl+Espacio), o haz clic en **{{snippets.insert}}** en la ventana. Para crear el tuyo, haz clic en **{{snippets.new}}** y dale un nombre, un atajo y el texto. En el texto, `$1` y `${2:predeterminado}` marcan los lugares donde se detiene el cursor, y `$0` es la posición final. Los snippets de la aplicación no se pueden editar, pero sí duplicar.

![Ventana de macros](img/s13-macros.png)

Las **macros** repiten una secuencia que hiciste. Pulsa **Ctrl+Shift+R** para empezar a grabar, escribe o edita lo que quieras y pulsa **Ctrl+Shift+R** otra vez para detener. Después, **Ctrl+Shift+M** ejecuta la última grabación. En **{{menu.tools}} → {{menu.tools.macroSubmenu}} → {{menu.tools.macros}}** eliges cuántas veces repetirla y puedes guardar la macro con un nombre. Se graba el texto escrito, el texto pegado, las teclas de flecha, Inicio, Fin, Retroceso, Supr, Tab, Intro y los comandos de los menús. No se graban los clics del ratón ni Ctrl+Z.

## 12. Control de versiones (Git, GitHub y GitLab)

![Área Control de versiones con un archivo modificado y el mensaje del commit](img/s28-git-panel.png)

La aplicación trabaja con el Git instalado en el equipo. Abra la carpeta del proyecto (**{{menu.file}} → {{menu.file.openFolder}}**): si es un repositorio Git, el área **{{sidebar.git}}** de la barra lateral muestra el branch actual, los archivos modificados y el campo del mensaje del commit, y el pie muestra el branch y la cantidad de cambios (un clic en él muestra el área). Todo lo local funciona sin internet, y la aplicación no consulta el repositorio continuamente: el área se actualiza después de cada operación, al guardar un archivo del repositorio o con el botón **{{sidebar.refresh}}**.

![Submenú Herramientas → Utilizar Git](img/s29-git-menu.png)

### Git

Los comandos están en **{{menu.tools}} → {{menu.tools.git}}**:

- **{{menu.git.init}}**, **{{menu.git.clone}}** y **{{menu.git.open}}** inician un repositorio: en la carpeta abierta (o en una elegida), desde una dirección HTTPS o SSH, o en una carpeta que ya es un repositorio.
- En el área **{{sidebar.git}}**, los archivos aparecen en **{{git.group.staged}}**, **{{git.group.changes}}** y **{{git.group.untracked}}**. Los botones de cada fila preparan (+), quitan de la preparación (−) o descartan los cambios; un clic en el nombre muestra las diferencias. Descartar siempre pide confirmación, porque no se puede deshacer.
- Escriba el mensaje y haga clic en **{{git.action.commit}}** (o **Ctrl+Enter** en el campo). **{{git.amend}}** reemplaza el último commit.
- **{{menu.git.branches}}** crea, cambia y elimina branches; **{{menu.git.history}}** muestra los commits y las diferencias de cada uno; **{{menu.git.compare}}** compara dos commits, branches o tags.
- **{{menu.git.fetch}}**, **{{menu.git.pull}}** y **{{menu.git.push}}** sincronizan con el remoto (también con los botones del título del área). Las operaciones largas se pueden cancelar.
- **{{menu.git.stash}}** guarda cambios para después y **{{menu.git.tags}}** crea tags (con envío opcional al remoto).
- En un conflicto de merge, el área lista los archivos: ábralos y resuelva los fragmentos marcados, o quédese con **{{git.conflicts.ours}}** o **{{git.conflicts.theirs}}**, márquelo como resuelto y haga el commit; **{{git.conflicts.abort}}** deshace el merge.
- **{{menu.git.settings}}** define el nombre, el correo y otras opciones del repositorio o globales (la configuración global pide confirmación), y permite elegir otro ejecutable de Git.

Si Git no está instalado, el área muestra **{{git.install.title}}**: en Windows, el comando de winget se escribe en el terminal de la aplicación (o se abre la página oficial de descarga); en Linux, el comando del gestor de paquetes de la distribución (apt, dnf, pacman o zypper). El comando no se ejecuta solo: revíselo, pulse Enter y, después, **{{git.install.recheck}}**.

### GitHub

En **{{menu.tools}} → {{menu.tools.github}}**, **{{menu.github.connect}}** vincula la aplicación a su cuenta mediante la GitHub App: la aplicación muestra un código, usted abre github.com/login/device, inicia sesión en la cuenta y escribe el código. La contraseña nunca pasa por la aplicación, y el acceso se guarda en el almacén de contraseñas del sistema (sin almacén, solo hasta cerrar la aplicación). **{{menu.github.disconnect}}** finaliza la conexión. El Client ID de la GitHub App está en **{{menu.github.settings}}**.

Una vez conectado, el mismo menú ofrece:

- **{{menu.github.repositories}}**: sus repositorios, para clonar o abrir en el navegador. **{{menu.github.createRepository}}** crea un repositorio y, si la carpeta abierta es un repositorio sin remoto, publica en él el branch actual.
- **{{menu.github.pullRequests}}** e **{{menu.github.issues}}** del repositorio abierto: listar, crear, comentar, cerrar y reabrir.
- **{{menu.github.releases}}**: los releases y los archivos de cada uno. Crear y eliminar releases exige permiso de escritura en el repositorio.
- **{{menu.github.actions}}**: los workflows y las ejecuciones; un workflow manual se puede ejecutar (con confirmación).

Los mantenedores y administradores del repositorio también pueden, en los releases, usar **{{github.installers.title}}**: la aplicación lanza los workflows de instaladores de Windows y de Linux para el tag elegido, sigue las ejecuciones y comprueba los archivos de checksums. Los archivos del release solo se reemplazan si todo sale bien; si falla, los actuales se mantienen.

### GitLab

![Ventana de GitLab con el pipeline de un proyecto, sus jobs y el registro de un job](img/s46-gitlab.png)

En **{{menu.tools}} → {{menu.tools.gitlab}}**, **{{menu.gitlab.connect}}** muestra las instancias: GitLab.com ya viene registrado y **{{gitlab.instance.add}}** registra un GitLab Self-Managed (nombre, dirección https y el Application ID de una aplicación OAuth creada en la instancia). La conexión usa el código de dispositivo, cuando la instancia lo ofrece, o la página de autorización en el navegador; el token queda en el almacén de contraseñas del sistema y solo lo usa el proceso principal (al clonar, va solo en la cabecera de la solicitud de Git, nunca en `.git/config`). Las direcciones http solo se aceptan con **{{gitlab.instance.allowHttp}}**, en redes de prueba.

Una vez conectado, las pestañas de la ventana ofrecen:

- **{{menu.gitlab.projects}}**: busca los proyectos a los que tiene acceso, para clonarlos o elegir el proyecto de las otras pestañas (con una carpeta abierta cuyo remoto es de GitLab, se elige automáticamente).
- **{{menu.gitlab.mergeRequests}}** e **{{menu.gitlab.issues}}**: listar, crear, comentar, aprobar, fusionar (con confirmación), cerrar y reabrir.
- **{{menu.gitlab.releases}}**: las releases del proyecto; crear y eliminar (con confirmación) requiere permiso de desarrollador.
- **{{menu.gitlab.pipelines}}**: los pipelines, sus jobs y el registro de un job; reintentar, cancelar o iniciar jobs manuales y ejecutar un pipeline (con confirmación).

## 13. Transferencia de archivos (FTP, FTPS y SFTP)

![Área Transferencia de archivos conectada a un servidor SFTP, con un archivo remoto abierto para editar](img/s33-transfer-panel.png)

La aplicación envía y descarga archivos de servidores **SFTP** (SSH), **FTPS** (FTP con TLS, explícito o implícito) y **FTP**. Los comandos están en **{{menu.tools}} → {{menu.tools.transfer}}**; en el primer uso, el área **{{sidebar.transfer}}** aparece en la barra lateral (se puede quitar con la X y volver desde **{{menu.view}} → {{menu.view.sidebarAreas}}**). La aplicación solo se conecta cuando usted lo pide y no consulta el servidor periódicamente.

### Conexiones

**{{menu.transfer.connections}}** muestra las conexiones guardadas; **{{transfer.connections.new}}** abre el formulario: nombre, protocolo, servidor, puerto, usuario, autenticación (contraseña o, en SFTP, clave privada con frase de contraseña opcional), carpeta remota inicial, carpeta local predeterminada, tiempo límite y transferencias simultáneas. **{{transfer.form.test}}** comprueba los datos sin cerrar la ventana.

- La contraseña y la clave privada se guardan en el almacén de contraseñas del sistema (con **{{transfer.form.remember}}**) o solo hasta cerrar la aplicación; nunca van al archivo de conexiones, a la nube ni a los registros. Sin contraseña guardada, la aplicación la pide al conectar.
- **SFTP**: en la primera conexión, la aplicación muestra la huella digital de la clave del servidor y pregunta si confía en ella. Si la clave cambia después, la conexión se bloquea; si el cambio es legítimo, use **{{transfer.form.forgetIdentity}}** en el formulario.
- **FTPS**: el certificado se valida normalmente. Si no es de confianza (por ejemplo, autofirmado), la aplicación muestra los datos del certificado y puede aceptar ese certificado concreto; si cambia, la conexión se bloquea.
- **FTP** no tiene cifrado: el usuario, la contraseña y los archivos viajan sin protección. El formulario lo advierte y, en la primera conexión de cada sesión, la aplicación pide confirmación. Prefiera SFTP o FTPS.

**{{menu.transfer.connect}}** conecta con la conexión en uso (o muestra la lista) y **{{menu.transfer.disconnect}}** la cierra. Una conexión inactiva se cierra sola después de unos minutos y se reabre en la siguiente operación.

### Navegar, enviar y descargar

Conectado, el área de la barra lateral muestra la carpeta remota: doble clic entra en una carpeta; el botón derecho tiene abrir para editar, descargar, cambiar nombre y eliminar (eliminar pide confirmación). Los botones del título crean carpetas y envían archivos a la carpeta mostrada.

![Administrador de transferencias con el equipo a la izquierda, el servidor a la derecha y la cola abajo](img/s34-transfer-manager.png)

**{{menu.transfer.manager}}** muestra lado a lado **{{transfer.manager.local}}** y **{{transfer.manager.remote}}**: seleccione archivos o carpetas (Ctrl+clic para varios) y use **{{transfer.manager.send}}** o **{{transfer.manager.receive}}**. También están **{{menu.transfer.uploadCurrent}}**, **{{menu.transfer.uploadFiles}}** y **{{menu.transfer.downloadFiles}}** en el menú, y **{{transfer.doc.uploadTo}}** / **{{transfer.doc.uploadToLast}}** en el botón derecho de la pestaña.

Las transferencias entran en una cola con progreso, velocidad y un botón para cancelar cada una; cancelar una no detiene las demás ni la navegación. Si el destino ya existe, la aplicación pregunta antes de reemplazarlo. Las descargas se escriben en un archivo temporal y solo reciben el nombre final al terminar. **{{menu.transfer.settings}}** define cuántas transferencias se ejecutan a la vez, cuántas terminadas quedan en la lista y tras cuántos minutos se cierra una conexión inactiva.

### Editar archivos del servidor

**{{transfer.remote.openEdit}}** (o doble clic en un archivo) descarga una copia de trabajo y la abre en el editor; la barra de estado muestra el servidor y la ruta remota. **Guardar escribe solo en el equipo**: la barra de estado indica **{{transfer.remoteEdit.unpublished}}** hasta que use **{{transfer.doc.publish}}** (en la barra de estado, en el botón derecho de la pestaña o del editor, o en **{{menu.transfer.uploadCurrent}}**). Antes de publicar, la aplicación comprueba si el archivo cambió en el servidor desde que se abrió; si cambió, elija entre **{{transfer.conflict.compare}}**, **{{transfer.conflict.download}}** o **{{transfer.conflict.overwrite}}**. **{{transfer.doc.refresh}}** y **{{transfer.doc.compare}}** también están en el botón derecho de la pestaña.

## 14. Cuenta y archivos en la nube

![Primer acceso: dirección del servidor](img/s16a-account-server.png)

Con una cuenta guardas archivos en la nube y los abres en otros equipos. Abre el menú **{{menu.preferences}}**.

1. **Dirección del servidor:** la primera vez, escribe la dirección que te dio tu empresa o el administrador. Empieza por `https://`.
2. **Crear cuenta:** haz clic en **{{account.link.register}}**. La aplicación abre la página de planes de la nube en el sitio web, en el mismo idioma; elige el plan (Gratuito o de pago) y registra el correo, el nombre y una contraseña de al menos 10 caracteres. La cuenta no se crea dentro de la aplicación.

![Pantalla de inicio de sesión](img/s16-account-login.png)

3. **Iniciar sesión:** usa tu correo y tu contraseña. Si olvidas la contraseña, haz clic en **{{account.link.forgot}}**: recibirás un código por correo y podrás elegir una contraseña nueva.

![Perfil del usuario](img/s18-account-profile.png)

4. **Perfil:** en **{{menu.preferences}}**, abre tu perfil para cambiar el nombre, cambiar la contraseña o cerrar sesión. Al cambiar la contraseña, tus otros equipos tendrán que iniciar sesión de nuevo.

![Lista de archivos en la nube](img/s17-cloud-open.png)

5. **Guardar en la nube:** **{{menu.file}} → {{menu.file.saveCloud}}**. Elige la ruta, por ejemplo `trabajo/acta.md`.
6. **Abrir desde la nube:** **{{menu.file}} → {{menu.file.openCloud}}** (Ctrl+Shift+O). Arriba aparecen cuántos archivos guarda, el tamaño total y los límites de su plan. Los archivos se organizan por carpeta, como en la barra lateral, con la versión, el tamaño y la fecha de la última modificación en gris. Haga doble clic en un archivo para abrirlo; arrastre archivos y carpetas a otra carpeta (o a **{{cloud.root}}**), como en la barra lateral, y use el botón derecho para **{{sidebar.rename}}**, **{{sidebar.folderColor}}** y **{{common.delete}}**. En un documento abierto desde la nube, **Ctrl+S** vuelve a guardar en la nube.

Si el archivo ha cambiado en la nube desde la última vez, la aplicación te avisa y pregunta si quieres sobrescribirlo. Cada archivo puede tener hasta 10 MB. Si tu sistema no tiene almacén de credenciales, la aplicación te avisa de que tendrás que iniciar sesión cada vez que la abras.

Con la cuenta conectada, la barra de estado muestra, a la izquierda del icono de la nube, cuántos archivos guarda y cuánto espacio usa en la nube, en MB con dos decimales (por ejemplo, `Archivos: 3   Almacenamiento: 1.25 MB`). Cada valor se pone naranja al llegar al 90% del límite de su plan y rojo al llegar al 100%. Al llegar al límite de archivos, la nube no acepta archivos nuevos; al llegar al límite de almacenamiento, no acepta archivos nuevos ni cambios que aumenten el espacio usado. En esos casos aparece el aviso **{{cloud.limit.title}}** y no se guarda nada; actualizar un archivo sin aumentar su tamaño sigue permitido, y eliminar archivos libera el plan. La cuenta suma todos sus archivos en la nube y los textos de los documentos aún no guardados, que se conservan para continuar en otro equipo. El valor cambia con cada guardado o eliminación. Un archivo de la nube abierto sin cambios no ocupa espacio adicional; solo se conserva el texto aún no guardado.

Si el mismo documento se modifica en dos equipos antes de sincronizar, cada equipo conserva su texto, y la versión del otro se abre en una pestaña nueva con "(conflicto – otro equipo)" en el nombre, para que nada se pierda.

## 15. Idiomas

![Submenú Preferencias → Idioma de Meu Editor de Arquivos](img/s08-language-menu.png)

La aplicación está disponible en **alemán, español, francés, inglés, portugués (Brasil) y portugués (Portugal)**. Se abre en el idioma de tu sistema; si no hay traducción, se abre en inglés. Para cambiarlo, use **{{menu.preferences}} → {{menu.prefs.language}}**: los idiomas aparecen en orden alfabético y el actual queda marcado. El cambio es inmediato y se guarda para la próxima vez. Este manual se abre en el idioma que estés usando.

### Instalar un nuevo idioma

![Ventana de idiomas](img/s70-languages.png)

Puede descargar otros idiomas desde el sitio web de la aplicación. En **{{menu.preferences}} → {{menu.prefs.language}} → {{menu.prefs.installLanguage}}**, la ventana **{{languages.title}}** muestra los idiomas instalados y los disponibles en el sitio. **{{languages.install}}** descarga el paquete, comprueba su integridad y cambia la interfaz al nuevo idioma; **{{languages.update}}** aparece cuando el sitio tiene una versión más reciente. Cada paquete trae los textos de la interfaz y el manual traducido. **{{languages.uninstall}}** elimina el paquete; si estaba en uso, la aplicación vuelve al idioma del sistema o, si no hay traducción, al inglés. Los textos que falten en un paquete aparecen en su idioma base (normalmente el inglés).

## 16. Preferencias

![Menú Preferencias](img/s28-menu-preferences.png)

El menú **{{menu.preferences}}** reúne la configuración de la aplicación y la cuenta en la nube. Todo lo que cambias vale al momento y queda guardado para la próxima vez.

### Preferencias

![Ventana Preferencias](img/s29-preferences.png)

En **{{menu.preferences}} → {{menu.prefs.preferences}}**:

- **{{prefs.language}}:** el idioma de la aplicación (el mismo de **{{menu.preferences}} → {{menu.prefs.language}}**).
- **{{prefs.statusBar}}:** marca **{{prefs.statusBar.hide}}** para esconder la barra de estado (lo mismo que **{{menu.view}} → {{menu.view.statusBar}}**).
- **{{prefs.iconColor}}:** el color de los iconos de la barra de herramientas.
- **{{prefs.dir}}:** la carpeta en la que empiezan las ventanas Abrir y Guardar. **{{prefs.dir.document}}** usa la carpeta del documento actual; **{{prefs.dir.remember}}** vuelve a la última carpeta usada; **{{prefs.dir.custom}}** usa siempre la carpeta elegida con **{{prefs.dir.choose}}**.
- **{{prefs.recent}}:** cuántos archivos aparecen en Archivos recientes (de 0 a 20).
- **{{prefs.autocomplete}}:** desmárcalo para que el editor de código no sugiera palabras ni complete lo que escribes.

### Configuración de estilos

![Ventana Configuración de estilos](img/s30-styles.png)

En **{{menu.preferences}} → {{menu.prefs.styles}}** eliges el color de la fuente y el color de fondo del editor (48 colores, o **{{styles.default}}** para seguir el tema claro u oscuro), la fuente (las instaladas en el equipo), el tamaño de la fuente (de 8 a 28) y los colores de las pestañas: la no seleccionada y la seleccionada. El cuadro de ejemplo muestra el resultado. **{{styles.reset}}** lo deja todo como al principio.

### Asignador de atajos de teclado

![Ventana Asignador de atajos de teclado](img/s31-keymap.png)

En **{{menu.preferences}} → {{menu.prefs.keymap}}** están todos los comandos que pueden tener atajo, incluso los que todavía no lo tienen.

1. Busca el comando por el nombre o por el atajo en el cuadro de búsqueda.
2. Haz clic en el atajo (o en **{{keymap.none}}**) y pulsa las nuevas teclas. **Esc** cancela.
3. Si las teclas ya son de otro comando, la aplicación avisa: **{{keymap.replace}}** pasa el atajo a este comando.

La **×** quita el atajo y la flecha circular vuelve al atajo predeterminado. **{{keymap.resetAll}}** deshace todos los cambios. Los menús, las sugerencias de la barra de herramientas y la ventana de atajos muestran siempre los atajos en uso.

## 17. Atajos de teclado

![Ventana de atajos de teclado](img/s14-shortcuts.png)

Para ver la lista dentro de la aplicación, abre **{{menu.help}} → {{menu.help.shortcuts}}**; para cambiar un atajo, usa **{{menu.preferences}} → {{menu.prefs.keymap}}**. Los atajos predeterminados:

{{shortcuts}}

## 18. Preguntas frecuentes

**Cerré la aplicación sin guardar. ¿He perdido mi texto?**
No. El texto sin guardar se conserva automáticamente y vuelve cuando abres la aplicación de nuevo.

**¿Por qué el Markdown se abre con formato y no puedo escribir?**
Es el modo de lectura. Haz clic en **{{toolbar.editText}}** (o Ctrl+Shift+E) para editar.

**Mi JSON muestra un error, pero se abre en otro programa.**
El visor sigue el estándar estricto de JSON: no acepta una coma sobrante al final, comentarios ni comillas simples. Usa el botón del error para ir directamente al problema.

**El archivo es grande y no se abre.**
El límite es de 50 MB por archivo.

**No puedo iniciar sesión ni guardar en la nube.**
Comprueba la dirección del servidor y la conexión a internet. Si el mensaje dice que la sesión ha caducado, inicia sesión de nuevo.

**¿Cómo veo la versión de la aplicación?**
En **{{menu.help}} → {{menu.help.about}}**.

## 19. Acerca de y soporte

![Ventana Acerca de](img/s15-about.png)

![Menú Ayuda](img/s19-menu-help.png)

**Meu Editor de Arquivos** ha sido desarrollado por Diego Mendes Rodrigues. La opción **{{menu.help.support}}** del menú Ayuda aún no está disponible en esta versión.
