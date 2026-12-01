# Meu Editor de Arquivos — Hướng dẫn sử dụng

Phiên bản {{version}}

## 1. Chào mừng

**Meu Editor de Arquivos** là một trình soạn thảo gọn nhẹ dành cho bất kỳ ai làm việc với văn bản, ghi chú, tập lệnh, tệp cấu hình, nhật ký và mã nguồn. Ứng dụng chạy trên Windows 11, Debian 12 và 13, Ubuntu 22.04 trở lên, và **không cần kết nối internet** để soạn thảo.

Những gì bạn sẽ có:

- các tab cho nhiều tệp cùng lúc, với tính năng tự động khôi phục nội dung bạn đã gõ;
- Markdown mở ra ở dạng **đã định dạng**, kèm một nút để chỉnh sửa văn bản;
- một **trình xem JSON** để bạn mở và đóng từng phần của tệp;
- tìm kiếm và thay thế trong một tệp hoặc trong cả thư mục;
- tô màu cú pháp cho hàng chục ngôn ngữ, đoạn mã mẫu (snippet) và macro;
- một tài khoản người dùng để lưu tệp trên đám mây và mở chúng trên các máy tính khác;
- giao diện có sáu ngôn ngữ.

## 2. Làm quen với màn hình

![Màn hình chính với một thư mục đang mở và một tài liệu Markdown](img/s01-main.png)

1. **Thanh menu** (ở trên cùng): {{menu.file}}, {{menu.edit}}, {{menu.search}}, {{menu.view}}, {{menu.encoding}}, {{menu.language}}, {{menu.tools}}, {{menu.preferences}} và {{menu.help}}.
2. **Thanh trên cùng**: ngay bên dưới các menu, chứa các lệnh của ứng dụng. Mặc định đó là **{{menu.view.topBarRibbon}}**, có các tab; tùy chọn còn lại là thanh **{{menu.view.topBarSimple}}**, hiển thị các biểu tượng phù hợp với loại tài liệu đang mở (xem phần bên dưới). Có thể ẩn thanh này tại **{{menu.view}} → {{menu.view.toolbar}}**. Bên phải là nút chuyển đổi giữa xem và chỉnh sửa.
3. **Thanh bên** (ở bên trái): ở trên cùng, một danh sách cho phép chọn khu vực của ứng dụng được hiển thị — **{{sidebar.area.files}}** (tài liệu đang mở, trình khám phá của thư mục đang mở và, khi có tài khoản, đám mây), **{{sidebar.area.api}}**, **{{sidebar.area.git}}** và **{{sidebar.area.transfer}}** — và mũi tên bên cạnh dùng để ẩn thanh bên. Khi thanh bên bị ẩn, mũi tên ở cạnh trái sẽ hiện lại thanh này; **Ctrl+Shift+B** cũng làm được như vậy.
4. **Các tab**: mỗi tài liệu có một tab riêng. Dấu chấm (●) cạnh tên nghĩa là có thay đổi chưa được ghi vào tệp. **Ctrl+Tab** chuyển sang tab kế tiếp và **Ctrl+Shift+Tab** quay lại tab trước.
5. **Vùng soạn thảo**: nơi bạn đọc và viết.
6. **Bảng điều khiển phía dưới**: hiển thị kết quả tìm kiếm trong tệp. Bảng tự mở khi bạn dùng tìm kiếm.
7. **Thanh trạng thái** (ở dưới cùng): dòng và cột của con trỏ, kích thước tệp, mã hóa, kiểu kết thúc dòng và ngôn ngữ của tài liệu.

### Thanh trên cùng: ribbon hoặc thanh đơn giản

![Ribbon ở tab {{ribbon.tab.home}}, với nhóm định dạng của một tài liệu Markdown](img/s39-ribbon.png)

**{{menu.view.topBarRibbon}}** tập hợp gần như mọi tính năng của ứng dụng vào các tab: **{{ribbon.tab.home}}**, **{{ribbon.tab.insert}}**, **{{ribbon.tab.edit}}**, **{{ribbon.tab.search}}**, **{{ribbon.tab.view}}**, **{{ribbon.tab.data}}**, **{{ribbon.tab.code}}** và **{{ribbon.tab.integrations}}**. Mỗi tab có các nhóm với tên nằm bên dưới; các nút lớn là những nút dùng nhiều nhất, và các nút có mũi tên sẽ mở ra một danh sách. Di chuột lên một nút để xem tên đầy đủ và phím tắt của nó.

Một số tab chỉ xuất hiện khi chúng phù hợp với tài liệu đang hoạt động và được làm nổi bật bằng màu xanh dương: **{{ribbon.tab.markdown}}**, **{{ribbon.tab.json}}**, **{{ribbon.tab.csv}}**, **{{ribbon.tab.api}}**, **{{ribbon.tab.hex}}**, **{{ribbon.tab.html}}** và **{{ribbon.tab.remote}}** (tệp được mở từ một máy chủ Chuyển tệp).

![Tab ngữ cảnh {{ribbon.tab.csv}} của ribbon](img/s40-ribbon-csv.png)

Ở tab **{{ribbon.tab.api}}**, **{{apiRun.send}}**, **{{apiRun.cancel}}** và **{{apiRun.code}}** tác động lên yêu cầu, kết nối WebSocket hoặc lệnh gọi gRPC đang mở, giống như Ctrl+Enter và Esc trong màn hình của nó (với WebSocket, {{apiRun.send}} sẽ kết nối và, sau khi đã kết nối, gửi tin nhắn; {{apiRun.cancel}} sẽ ngắt kết nối). Các menu tuân theo cùng quy tắc với thanh: cái gì không khả dụng ở bên này thì cũng không khả dụng ở bên kia.

Một số khu vực chỉ khả dụng khi chúng phù hợp với tài liệu: **{{ribbon.group.html}}** (trong {{ribbon.tab.insert}}) chỉ có ở HTML; **{{ribbon.group.align}}** có ở văn bản, mã, cấu hình, SQL, CSV, LaTeX và Markdown; ở **{{ribbon.group.bookmarks}}**, chỉ có **{{menu.bookmarks.toggle}}** cho đến khi có một dấu trang; **{{ribbon.group.symbols}}** chỉ có ở các ngôn ngữ có ký hiệu (hàm, lớp...); **{{ribbon.group.json}}** và **{{ribbon.group.xml}}** (trong {{ribbon.tab.data}}) chỉ có ở tài liệu JSON và XML, hoặc ở văn bản có nội dung trông giống JSON hoặc XML (một tệp .txt bắt đầu bằng { hoặc [, hoặc bằng <).

Trong cửa sổ hẹp, ribbon thu nhỏ dần từng bước: các nút nhỏ mất chữ, sau đó các nút lớn trở thành nút nhỏ và cuối cùng, các nhóm bên phải biến thành một nút chứa danh sách lệnh. Để tiết kiệm không gian, hãy nhấp đúp vào một tab, nhấn **Ctrl+F1** hoặc dùng mũi tên ở góc phải: ribbon sẽ được thu gọn chỉ còn các tab, và nhấp vào một tab sẽ mở bảng điều khiển đè lên trình soạn thảo. Lựa chọn của bạn được ghi nhớ.

Tại **{{menu.view}} → {{menu.view.topBar}}** (hoặc tại **{{menu.preferences}} → {{prefs.title}}**), bạn có thể chuyển sang thanh **{{menu.view.topBarSimple}}**: chỉ có biểu tượng, trên một dòng. Thanh luôn bắt đầu bằng mới, mở, lưu, lưu tất cả, hoàn tác, làm lại, tìm và thay thế, tiếp theo là các biểu tượng cho loại tài liệu đang mở: định dạng cho Markdown, công cụ JSON, công cụ CSV, công cụ mã, XML, HTML, v.v. Những gì không vừa trong cửa sổ sẽ chuyển vào nút **⋯** ({{bar.more}}).

![Thanh đơn giản với các biểu tượng của một tài liệu Markdown](img/s41-simple-bar.png)

Tại **{{menu.view}} → {{menu.view.topBar}} → {{menu.view.customizeBar}}**, bạn chọn các biểu tượng cho từng loại tài liệu: chọn loại, thêm hoặc xóa biểu tượng bằng các mũi tên, thay đổi thứ tự và thêm dấu phân cách. **{{customizeBar.restore}}** quay về danh sách ban đầu của loại đó.

![Cửa sổ {{customizeBar.title}}](img/s42-customize-bar.png)

## 3. Tạo và mở tệp

![Nút Mới với mũi tên liệt kê các loại tài liệu](img/s02-new-menu.png)

- **Tài liệu mới:** nhấp **{{toolbar.new}}** hoặc nhấn **Ctrl+N**. Tài liệu mới là Markdown (.md). Nhấp vào **mũi tên bên cạnh nút** để tạo loại khác: các loại dùng nhiều nhất nằm ngay trong menu và những loại còn lại nằm ở các mục {{newGroup.code}}, {{newGroup.scripts}}, {{newGroup.web}} và {{newGroup.data}}. Menu **{{menu.file}}** có các tùy chọn tương tự: **{{menu.file.newMd}}**, **{{menu.file.newTxt}}** và các menu con **Mới - {{newGroup.code}}**, **Mới - {{newGroup.scripts}}**, **Mới - {{newGroup.web}}**, **Mới - {{newGroup.data}}** và **Mới - {{newGroup.api}}**.
- **Mở tệp:** **{{menu.file}} → {{menu.file.open}}** hoặc **Ctrl+O**. Bạn có thể chọn nhiều tệp cùng lúc. Giới hạn là 50 MB cho mỗi tệp.
- **Mở thư mục:** **{{menu.file}} → {{menu.file.openFolder}}** hoặc **Ctrl+Shift+K**. Thư mục xuất hiện trong trình khám phá trên thanh bên, và nhấp vào một tệp sẽ mở tệp đó. Dùng **{{menu.file.closeFolder}}** để đóng thư mục.
- **Tệp gần đây:** **{{menu.file}} → {{menu.file.recent}}**, ngay bên dưới **{{menu.file.open}}**, liệt kê các tệp bạn đã dùng gần nhất (số lượng được đặt tại **{{menu.preferences}} → {{menu.prefs.preferences}}**). Nhấp vào một tệp để mở lại; **{{sidebar.clearList}}** làm trống danh sách.

![Menu con Tệp → Tệp gần đây](img/s36-menu-recent.png)

Nếu một chương trình khác thay đổi tệp bạn đang mở, ứng dụng sẽ tự tải lại tệp. Nếu bạn có thay đổi riêng trong tài liệu đó chưa được lưu, ứng dụng sẽ hỏi bạn trước. Nếu tệp bị xóa hoặc di chuyển, tên tab chuyển sang màu đỏ và bị gạch ngang.

![Menu Tệp](img/s07-menu-file.png)

### Sắp xếp từ thanh bên

Nhấp chuột phải vào một thư mục hoặc tệp trên thanh bên, trên máy tính hoặc trên đám mây:

- **{{sidebar.rename}}** (thư mục và tệp): mở cửa sổ **{{rename.folderTitle}}** hoặc **{{rename.fileTitle}}** với tên hiện tại. Nhập tên mới và nhấp **{{rename.submit}}**. Tên không được để trống hoặc chứa `\ / : * ? " < > |`. Các tab đang mở của tệp đó, hoặc của các tệp bên trong thư mục, sẽ chuyển sang tên mới.
- **{{sidebar.folderColor}}** (thư mục): mở cửa sổ **{{folderColor.title}}** với mười hai màu, màu hiện tại được chọn sẵn. Chọn màu khác và nhấp **{{folderColor.submit}}**. Các màu được lưu trên máy tính này.
- **{{common.delete}}** (thư mục): chỉ khả dụng khi thư mục trống.

Không thể đổi tên hoặc xóa thư mục đang mở trong trình khám phá từ đây.

Mỗi tệp có một biểu tượng theo loại của nó: tài liệu (.md, .txt, .tex), nhật ký, lập trình, tập lệnh, web, dữ liệu và cấu hình (cùng các mục như nút **+**) và một biểu tượng chung cho phần còn lại.

Thanh bên hiển thị một khu vực của ứng dụng mỗi lần: chọn khu vực trong danh sách ở trên cùng (**{{sidebar.area.files}}**, **{{sidebar.area.api}}**, **{{sidebar.area.git}}** và, sau lần dùng đầu tiên, **{{sidebar.area.transfer}}**). Lựa chọn của bạn được lưu trên máy tính này, và các lệnh trong **{{menu.tools}}** (Ứng dụng khách API, Git, Chuyển tệp) sẽ tự chuyển khu vực cho bạn. Các mục của mỗi khu vực ({{sidebar.openDocs}}, {{sidebar.explorer}}, các mục của ứng dụng khách API và những mục khác) có một hình tam giác ở bên trái tên: nhấp vào đó, hoặc vào tên, để mở rộng hoặc thu gọn mục. Để đổi thứ tự, kéo tên mục lên hoặc xuống (với bàn phím, dùng Alt+↑ và Alt+↓ khi tên đang được chọn). Thứ tự và các mục đã thu gọn được lưu trên máy tính này. Để gỡ một mục khỏi thanh bên, nhấp vào X ở bên phải tên mục, hoặc bỏ chọn nó tại **{{menu.view}} → {{menu.view.sidebarAreas}}**, trong menu con của khu vực; chọn lại để đưa nó về chỗ cũ.

![Menu con Xem → Khu vực thanh bên, với các mục của khu vực Tệp](img/s35-sidebar-areas.png)

## 4. Lưu và tài liệu tạm

- **{{menu.file.save}}** (**Ctrl+S**) ghi tài liệu vào tệp của nó. Với tài liệu mới, ứng dụng sẽ hỏi tên và vị trí.
- **{{menu.file.saveAs}}** (**Ctrl+Alt+S**) ghi một bản sao dưới tên khác hoặc ở nơi khác.
- **{{menu.file.saveAll}}** (**Ctrl+Shift+S**) ghi mọi tài liệu có thay đổi.
- **{{menu.file.reopenClosed}}** (**Ctrl+Shift+T**) mở lại tệp cuối cùng bạn đã đóng bằng Ctrl+W.

**Bạn không mất những gì đã gõ.** Vài giây sau mỗi thay đổi, ứng dụng tự động giữ lại tất cả tài liệu đang mở, kể cả những tài liệu chưa từng được lưu. Điều này hoạt động dù bạn có lưu hay không.

Khi bạn **đóng ứng dụng**, ứng dụng không hỏi gì và không bỏ gì. Lần sau khi bạn mở lại, các tab, thư mục và văn bản chưa lưu của bạn trở lại như cũ. Hãy lưu bất cứ khi nào bạn muốn ghi vào tệp thực tế.

Khi bạn **đóng một tab** có thay đổi, ứng dụng hỏi có lưu, không lưu hay hủy. Hai lưu ý: lịch sử hoàn tác (Ctrl+Z) không được giữ giữa các phiên, và tính năng tự động khôi phục giữ tối đa 100 MB văn bản chưa lưu.

### In

**{{menu.file}} → {{menu.file.print}}** (**Ctrl+P**) mở hộp thoại in của hệ thống, nơi bạn chọn máy in (hoặc PDF), các trang, hướng giấy và lề. Tài liệu Markdown ở dạng xem đã định dạng sẽ được in có định dạng, như hiển thị trên màn hình; các tài liệu khác, và Markdown ở chế độ soạn thảo văn bản, được in kèm tô sáng cú pháp và số dòng. Việc in luôn dùng giao diện sáng, với tên tệp ở đầu trang đầu tiên và số trang ở chân trang (ví dụ, 2 / 5).

### Xuất

**{{menu.file}} → {{menu.file.export}}** lưu tài liệu sang một định dạng khác: **{{menu.export.html}}**, **{{menu.export.rtf}}** (mở được trong Word và LibreOffice), **{{menu.export.pdf}}** và **{{menu.export.txt}}**. Trong cửa sổ, chọn có muốn **{{export.syntax}}** và **{{export.lineNumbers}}** hay không; Markdown ở dạng xem đã định dạng được xuất có định dạng. **{{menu.export.copyHtml}}** sao chép văn bản có màu để bạn dán vào email hoặc tài liệu. Việc xuất luôn dùng giao diện sáng và không cần internet.

## 5. Soạn thảo văn bản

![Ký tự ẩn: khoảng trắng, tab và kết thúc dòng](img/s11-invisibles.png)

Các lệnh soạn thảo nằm trong **{{menu.edit}}** và các tùy chọn hiển thị nằm trong **{{menu.view}}**.

- **Hoàn tác và làm lại:** Ctrl+Z và Ctrl+Y.
- **Tìm và thay thế** trong tài liệu: Ctrl+F và Ctrl+H. Để nhảy đến một dòng, dùng Ctrl+G.
- **Nhiều con trỏ:** giữ Ctrl và nhấp vào nơi bạn muốn có thêm một con trỏ.
- **{{menu.edit.columnSelection}}:** giữ Shift+Ctrl và kéo chuột để chỉnh sửa nhiều dòng trong cùng một cột.
- **Dòng:** Ctrl+D nhân đôi dòng (hoặc vùng chọn); Ctrl+L xóa dòng; Ctrl+Shift+↑ và Ctrl+Shift+↓ (hoặc Alt+↑ và Alt+↓) di chuyển dòng; Ctrl+Q (hoặc Ctrl+/) chú thích hoặc bỏ chú thích dòng hay khối; Tab và Shift+Tab thụt vào và lùi ra.
- **Chữ hoa và chữ thường:** Ctrl+U chuyển vùng chọn sang chữ thường và Ctrl+Shift+U sang CHỮ HOA.
- **Cỡ chữ:** Ctrl + con lăn chuột (hoặc Ctrl++ và Ctrl+-) phóng to hoặc thu nhỏ văn bản.
- **{{menu.edit.lines}}:** {{menu.edit.splitLines}} (Ctrl+I, ngắt các dòng dài ở cột 80; trong Markdown, Ctrl+I vẫn là chữ nghiêng), {{menu.edit.joinLines}} (Ctrl+J), {{menu.edit.moveLineUp}} (Ctrl+Shift+↑), {{menu.edit.moveLineDown}} (Ctrl+Shift+↓), {{menu.edit.insertLineAbove}} (Ctrl+Alt+Enter), {{menu.edit.insertLineBelow}} (Ctrl+Alt+Shift+Enter), {{menu.edit.sortAsc}} (F9), {{menu.edit.sortDesc}} (Shift+F9), {{menu.edit.removeDuplicates}} (Alt+Shift+D), {{menu.edit.removeEmpty}} (Alt+Shift+L), {{menu.edit.removeEmptyBlank}} và {{menu.edit.trimWhitespace}}. Khi không chọn gì, việc xóa dòng trống áp dụng cho toàn bộ tài liệu.
- **{{menu.edit.indentation}}:** {{menu.edit.indentSpaces}} và kích thước tab (2, 4 hoặc 8 cột).
- **{{menu.view.invisibles}} (Alt+Shift+V):** hiển thị khoảng trắng (·), tab (→) và phần cuối mỗi dòng (¶). Rất hữu ích để tìm các khoảng trắng thừa.
- **{{menu.view.wordWrap}}** (Alt+Z) và **{{menu.view.foldAll}} / {{menu.view.unfoldAll}}** giúp bạn đọc các tệp dài.
- **{{menu.view.toolbar}}**, **{{menu.view.statusBar}}** và **{{menu.view.minimap}}** hiện hoặc ẩn thanh công cụ, thanh trạng thái và bản đồ thu nhỏ (bản xem thu nhỏ của tài liệu ở bên phải trình soạn thảo). Lựa chọn của bạn được giữ lại.
- **Cỡ phông chữ:** Ctrl++ làm lớn hơn, Ctrl+- làm nhỏ hơn và Ctrl+0 khôi phục mặc định.
- **Thụt lề:** trong **{{menu.edit}}**, chọn giữa khoảng trắng và tab cùng kích thước (2, 4 hoặc 8 cột).
- **{{menu.view.fullScreen}}** (F11, trong **{{menu.view}}**): chỉ hiển thị tài liệu, lấp đầy toàn màn hình. Nhấn F11 lần nữa, hoặc nhấp vào nút ở góc trên bên phải, để thoát.
- **{{menu.view.toggleTheme}}** (trong **{{menu.preferences}}**, ngay bên dưới **{{menu.prefs.styles}}**): chuyển giữa chế độ sáng và tối. Cho đến khi bạn chọn, ứng dụng theo giao diện của hệ điều hành; lựa chọn của bạn được ghi nhớ cho lần sau.

Các tùy chọn hiển thị của bạn được ghi nhớ cho lần sau. Các văn bản riêng của trình soạn thảo, như hộp tìm kiếm (Ctrl+F) và bảng lệnh (F1), hiển thị bằng tiếng Anh.

![Ứng dụng ở chế độ tối](img/s22-dark-mode.png)

### Chữ hoa/thường, khoảng trắng và kết thúc dòng

![Menu Chỉnh sửa với menu con Chuyển đổi kiểu chữ đang mở](img/s20-menu-edit.png)

Ở cuối menu **{{menu.edit}}** có ba menu con:

- **{{menu.edit.eol}}:** chuyển kết thúc dòng của tài liệu sang định dạng Windows (CRLF), Unix (LF) hoặc Mac (CR). Việc chuyển đổi đánh dấu tài liệu là đã thay đổi; chỉ cần lưu để nó có hiệu lực.
- **{{menu.edit.case}}:** khi đã chọn một đoạn văn bản, chọn {{menu.edit.caseUpper}} (Ctrl+Shift+U), {{menu.edit.caseLower}} (Ctrl+U), {{menu.edit.caseTitle}} (Alt+U, viết hoa đầu mỗi từ), {{menu.edit.caseSentence}} (Ctrl+Alt+U, chỉ viết hoa chữ cái đầu mỗi câu) hoặc các phiên bản "trộn", {{menu.edit.caseTitleBlend}} (Alt+Shift+U) và {{menu.edit.caseSentenceBlend}} (Ctrl+Alt+Shift+U), chỉ viết hoa các chữ cái đầu và giữ nguyên các chữ cái còn lại (các từ viết tắt như API vẫn là chữ hoa).
- **{{menu.edit.spaces}}:** {{menu.edit.trimRight}}, {{menu.edit.trimLeft}} và {{menu.edit.trimBoth}} (Alt+Shift+T) áp dụng cho dòng của con trỏ (hoặc các dòng được chọn). {{menu.edit.collapseSpaces}} (Alt+Shift+W) thay hai hoặc nhiều khoảng trắng liên tiếp bằng một khoảng trắng duy nhất trong toàn bộ tài liệu, không đụng đến phần thụt lề ở đầu dòng.

### MD5, SHA-1, SHA-256 và SHA-512

![Cửa sổ tạo SHA-256 của một văn bản](img/s21-hash.png)

Trong **{{menu.tools}} → {{menu.tools.hashSubmenu}}**, mỗi thuật toán có hai tùy chọn:

- **{{menu.tools.hashGenerate}}:** mở một cửa sổ; nhập hoặc dán văn bản và kết quả xuất hiện ngay bên dưới. **{{hash.copy}}** đưa kết quả vào bảng nhớ tạm.
- **{{menu.tools.hashSelection}}:** tính kết quả từ văn bản được chọn trong tài liệu và đưa vào bảng nhớ tạm, sẵn sàng để dán. Một thông báo xuất hiện trên thanh trạng thái.

### Vùng chọn và cột

Trong **{{menu.edit}} → {{menu.edit.selectionColumns}}**:

- **{{menu.edit.columnEditor}}** (**Ctrl+Alt+K**) làm việc trên khối chữ nhật được chọn (bằng **Alt+Shift** và chuột, hoặc **Alt+Shift+C**): nó chèn hoặc thay thế văn bản trên mọi dòng, xóa khối, thêm tiền tố hoặc hậu tố, và đánh số các dòng với giá trị bắt đầu, bước nhảy và số 0 đứng đầu.
- **{{menu.edit.splitSelection}}** đặt một con trỏ trên mỗi dòng của vùng chọn; **{{menu.edit.cursorAbove}}** và **{{menu.edit.cursorBelow}}** thêm con trỏ.
- **{{menu.edit.selectOccurrences}}** và **{{menu.edit.nextOccurrence}}** chọn các lần xuất hiện khác của từ, để bạn có thể chỉnh sửa tất cả cùng lúc.

### Căn chỉnh và dấu phân cách

**{{menu.edit}} → {{menu.edit.alignment}}** căn thẳng hàng các dòng được chọn: **{{menu.align.equals}}** căn các phép gán (`=`, `+=`, `:=`) mà không nhầm với phép so sánh; **{{menu.align.separator}}** dùng lần xuất hiện đầu tiên của một ký tự bạn chọn; **{{menu.align.delimiters}}** tạo cột ở mọi lần xuất hiện, như một bảng; **{{menu.align.left}}**, **{{menu.align.right}}** và **{{menu.align.remove}}** hoàn tất menu.

Trong **{{menu.edit}} → {{menu.edit.brackets}}**, **{{menu.brackets.match}}** nhảy giữa `(` và `)`, `[` và `]`, `{` và `}`; **{{menu.brackets.selectInside}}** (**Ctrl+Alt+B**) chọn phần nằm giữa chúng; **{{menu.brackets.remove}}** xóa cặp gần nhất; và các mục như **{{menu.brackets.wrapParentheses}}** bao quanh vùng chọn. Các dấu phân cách bên trong chuỗi trong ngoặc kép và chú thích bị bỏ qua.

### Chèn HTML

Trong các tài liệu HTML, PHP và mẫu (Handlebars, Twig, Razor, Liquid), **{{menu.edit}} → {{menu.edit.html}}** tạo liên kết, hình ảnh, bảng, danh sách, tiêu đề và các phần tử khác trong một cửa sổ nhỏ, đã được thụt lề giống dòng hiện tại. Văn bản được chọn nằm bên trong phần tử. Các địa chỉ `javascript:` và `vbscript:` bị từ chối.

### Xem HTML

![Trang HTML với mã ở bên trái và bản xem trước ở bên phải](img/s44-html-preview.png)

Khi một tài liệu **.html** hoặc **.htm** đang hoạt động, **{{menu.view}} → {{menu.view.htmlPreview}}** (**Ctrl+Shift+V**) hiển thị trang bên cạnh mã. Bản xem trước theo dõi những gì bạn gõ (**{{htmlPreview.auto}}**, với độ trễ ngắn mà bạn có thể điều chỉnh tại **{{menu.preferences}} → {{prefs.title}}**); khi tắt, bảng cho biết khi nào nó đã lỗi thời và **{{menu.view.htmlRefresh}}** cập nhật ngay lập tức. **{{menu.view.htmlSplit}}** chuyển giữa mã và trang đặt cạnh nhau và chỉ riêng trang. Cùng lệnh đó đóng bản xem trước.

Trang chạy tách biệt khỏi ứng dụng. CSS, hình ảnh và phông chữ có đường dẫn tương đối được tải từ thư mục của tài liệu (hoặc từ thư mục đang mở trong Trình khám phá có chứa nó); không có gì bên ngoài được đọc, và thanh ở cuối bảng đếm các tài nguyên không tìm thấy hoặc bị chặn. Tài nguyên từ internet bị chặn: khi trang dùng bất kỳ tài nguyên nào, bảng đề xuất **{{htmlPreview.allowRemote}}** (chỉ hình ảnh, kiểu, phông chữ và phương tiện, và chỉ cho đến khi bạn đóng bản xem trước). Tài liệu chưa được lưu chỉ hiển thị HTML của chính nó.

Theo mặc định, các tập lệnh không chạy. **{{menu.view.htmlInteractive}}** bật JavaScript của trang, kèm một dải cảnh báo thường trực và nút **{{htmlPreview.backToSafe}}**; ngay cả khi đó trang cũng không thể truy cập internet, tệp của bạn hay ứng dụng. Chỉ dùng chế độ này với các trang bạn tin cậy.

### Tệp lớn

![Nhật ký 1 triệu dòng được mở như một tệp lớn, với tìm kiếm trong toàn bộ tệp](img/s43-large-file.png)

Các tệp lên đến **4 GB** mở ra mà không làm treo ứng dụng:

- **10 đến 50 MB — {{large.status.light}}:** toàn bộ tài liệu nằm trong trình soạn thảo và có thể chỉnh sửa bình thường; bản đồ thu nhỏ, thu gọn mã, trình kiểm tra chính tả và dạng xem đã định dạng bị tắt để giữ trình soạn thảo nhanh.
- **50 MB đến 4 GB — {{large.status.large}}:** văn bản được tải theo từng phần (vài MB mỗi lần) và chỉnh sửa trong cùng trình soạn thảo, với tô sáng cú pháp, nhiều con trỏ và chọn theo cột. Số dòng là số dòng của tệp. Cuộn qua phần đã tải, dùng phím mũi tên ở dòng đầu hoặc dòng cuối, **Ctrl+Home**/**Ctrl+End** hoặc thanh vị trí bên phải sẽ tải phần lân cận. Trong khi tệp đang được lập chỉ mục (thanh trạng thái hiển thị tiến trình), tệp ở chế độ chỉ đọc.

Trong một tệp lớn, **Ctrl+F** và **Ctrl+H** mở thanh **{{large.find.find}}**: tiếp theo và trước đó (**Enter**, **Shift+Enter**, **F3**), **{{large.find.all}}** và **{{large.find.replaceAll}}** xử lý toàn bộ tệp trong một tác vụ riêng, có tiến trình và **{{large.op.cancel}}**. **Ctrl+G** đi đến một dòng bất kỳ. Chuyển đổi kết thúc dòng, đổi mã hóa, **{{menu.tools.hashSubmenu}} → {{large.hashFile}}** và lưu cũng áp dụng cho toàn bộ tệp; **{{menu.edit}} → {{large.undoAll}}** hoàn tác một lần thay thế hoặc chuyển đổi. Khi lưu, trước tiên ứng dụng ghi một tệp tạm trong cùng thư mục rồi mới thay thế bản gốc; nếu một chương trình khác đã thay đổi tệp, ứng dụng sẽ hỏi trước.

Các công cụ cần toàn bộ văn bản trong bộ nhớ (dạng xem đã định dạng, cây JSON, so sánh, in, xuất, định dạng mã và gửi lên đám mây) không khả dụng với các tệp trên 50 MB. Các thay đổi trong tệp lớn không được giữ trong phiên: khi đóng, ứng dụng hỏi có lưu chúng hay không.

### Dạng xem thập lục phân

**{{menu.view}} → {{menu.view.hex}}** (**Ctrl+Alt+H**) hiển thị các byte của tệp đã lưu: độ lệch, giá trị thập lục phân và ký tự ASCII. Tệp lớn được đọc từng phần một. Gõ đè lên các giá trị để thay đổi chúng (**Tab** chuyển giữa cột thập lục phân và cột ASCII), tìm kiếm chuỗi byte hoặc văn bản, và đi đến một độ lệch. Các thay đổi chỉ được ghi xuống đĩa bằng **{{hex.save}}**; nếu một chương trình khác đã thay đổi tệp, ứng dụng sẽ hỏi trước. **{{hex.backToText}}** quay về trình soạn thảo.

### So sánh tệp

![Hai phiên bản của một tệp cấu hình được so sánh cạnh nhau](img/s32-compare.png)

Trong **{{menu.view}} → {{menu.view.compare}} → {{menu.tools.compare}}**, chọn nội dung ở mỗi bên: **{{compare.original}}** ở bên trái và **{{compare.modified}}** ở bên phải. Mỗi bên có thể là một tài liệu đang mở (với văn bản hiện tại, kể cả khi chưa lưu) hoặc một tệp trên máy tính của bạn, được chọn bằng **{{compare.openFile}}**; nếu bạn chọn hai tệp cùng lúc, mỗi tệp sẽ vào một bên. Tệp được chọn không mở tab.

Các dòng bị xóa được hiển thị màu đỏ và các dòng được thêm màu xanh lá, với các phần thay đổi được làm nổi bật trong dòng. Ở trên cùng, ứng dụng cho biết đã tìm thấy bao nhiêu điểm khác biệt (hoặc các tệp giống hệt nhau); các mũi tên **{{compare.previous}}** và **{{compare.next}}** di chuyển từ điểm khác biệt này sang điểm khác biệt kế tiếp. **{{compare.swap}}** đổi chỗ hai bên, **{{compare.inline}}** hiển thị mọi thứ trong một ngăn duy nhất và **{{compare.ignoreWhitespace}}** ngừng tính phần thụt lề và khoảng trắng ở cuối dòng. Việc so sánh ở chế độ chỉ đọc: để thực hiện thay đổi, hãy chỉnh sửa tài liệu.

**{{menu.view}} → {{menu.view.compare}}** còn có **{{menu.compare.withFile}}**, so sánh tài liệu hiện tại với một tệp trên máy tính của bạn, và **{{menu.compare.withSaved}}**, cho thấy những gì đã thay đổi kể từ lần lưu cuối. **{{compare.onlyChanges}}** ẩn các phần giống hệt nhau. Khi cửa sổ đang mở, **Alt+F5** và **Alt+Shift+F5** đi đến điểm khác biệt kế tiếp và trước đó.

### Terminal

Trong **{{menu.tools}} → {{menu.tools.openTerminal}}** (Ctrl+Shift+Y), một terminal mở ngay bên dưới tài liệu, trong thư mục chính của bạn: PowerShell trên Windows và shell của bạn (thường là bash) trên Linux. Gõ lệnh và xem kết quả ngay tại đó; tài liệu vẫn mở ở phía trên, và bạn có thể kéo thanh chia giữa chúng.

- Mỗi lần nhấp mở một terminal khác trong tab riêng (Terminal 1, Terminal 2…). Nút **×** của tab đóng terminal; lệnh `exit` cũng vậy.
- Khi có văn bản được chọn trong terminal, Ctrl+C sao chép nó; khi không có vùng chọn, Ctrl+C ngắt lệnh đang chạy. Ctrl+V dán.
- Khi con trỏ đang ở trong terminal, các phím được gửi đến nó (Ctrl+W, Ctrl+R…) thay vì các phím tắt của ứng dụng.
- Các terminal không trở lại vào lần sau khi bạn mở ứng dụng.

### Bảng điều khiển SSH/Telnet

Trong **{{menu.tools}} → {{menu.tools.sshConsole}}** (Ctrl+Shift+J), một bảng điều khiển mở bên dưới tài liệu để làm việc trên các máy chủ từ xa qua SSH. Nhấp **{{remote.newConnection}}**, nhập tên, máy chủ, cổng và người dùng rồi chọn cách xác thực: mật khẩu, khóa riêng tư (chọn trên máy tính, có hoặc không có cụm mật khẩu) hoặc SSH agent. Bạn cũng có thể đi qua proxy HTTP, SOCKS4 hoặc SOCKS5.

![Bảng điều khiển SSH với một phiên đang mở bên dưới tài liệu](img/s45-ssh-console.png)

- Ở lần kết nối đầu tiên tới một máy chủ, ứng dụng hiển thị dấu vân tay khóa của nó và hỏi bạn có tin cậy không; nếu sau này khóa thay đổi, kết nối bị chặn (có thể là một cuộc tấn công). Để chấp nhận khóa mới một cách có chủ ý, hãy quên danh tính cũ trong **{{menu.remote.settings}}**.
- Khi chưa lưu mật khẩu, mật khẩu được hỏi khi kết nối. Đánh dấu tùy chọn ghi nhớ để giữ nó trong kho bảo vệ của hệ thống; nếu không, nó chỉ nằm trong bộ nhớ cho đến khi ứng dụng đóng.
- **{{remote.newSession}}** mở một phiên khác trong tab riêng; **{{menu.remote.reconnect}}** mở lại phiên bị ngắt. Dán nhiều dòng sẽ yêu cầu xác nhận trước khi gửi.
- **{{menu.remote.toggleLog}}** ghi những gì hiện trên màn hình vào một tệp cục bộ (có thể chứa dữ liệu nhạy cảm, nên có cảnh báo ở lần đầu tiên). Thư mục và thời gian lưu giữ nằm trong cài đặt của bảng điều khiển.
- **{{menu.remote.sftp}}** tạo (hoặc dùng lại) một kết nối SFTP trong Chuyển tệp với cùng thông tin và mở trình quản lý tệp của máy chủ. Các tệp mở qua đó được gửi lên máy chủ khi lưu (Ctrl+S), sau khi kiểm tra xem chúng có thay đổi ở đó hay không.
- Telnet, không được mã hóa, được tắt theo mặc định. Với thiết bị cũ, hãy bật nó trong **{{menu.remote.settings}}** (có bước xác nhận); mật khẩu của kết nối Telnet không bao giờ được lưu.

### Kiểm tra chính tả

![Từ được gạch chân và các cách sửa được gợi ý](img/s11a-spelling.png)

Trong các tài liệu Markdown, văn bản (.txt) và LaTeX, những từ không có trong từ điển được gạch chân màu đỏ. Mã, liên kết, địa chỉ, từ viết tắt và văn bản nằm giữa các dấu backtick không được kiểm tra, và các tệp nhật ký và CSV được bỏ qua.

- Đặt con trỏ lên từ và nhấn **Ctrl+.** (hoặc nhấp chuột phải và chọn **{{spell.suggestions}}**) để xem các gợi ý. Chọn một gợi ý để thay thế từ.
- **{{spell.addToDictionary}}** làm cho từ được chấp nhận từ đó về sau, trong mọi ngôn ngữ.
- **{{menu.tools}} → {{menu.tools.spellCheck}}** (hoặc **F7**) bật và tắt việc kiểm tra.
- Trình kiểm tra dùng ngôn ngữ giao diện. Để kiểm tra bằng ngôn ngữ khác, chọn một trong các tùy chọn **{{spell.source}}: Deutsch**, **{{spell.source}}: English**… trong **{{menu.tools}} → {{menu.tools.spellSubmenu}}** — có các từ điển tiếng Đức, Tây Ban Nha, Pháp, Anh, Bồ Đào Nha (Brazil) và Bồ Đào Nha (châu Âu). **{{menu.tools.spellAuto}}** quay về việc theo ngôn ngữ giao diện.

Các từ điển được đi kèm với ứng dụng, nên trình kiểm tra hoạt động ngoại tuyến.

### Trợ lý AI (Ollama)

**{{ai.title}}** dùng một mô hình AI chạy ngay trên máy tính của bạn thông qua Ollama (ollama.com): không có gì được gửi ra internet. Mở bảng bằng **{{menu.tools}} → {{menu.tools.ai}}** hoặc **Ctrl+Shift+I**. Nếu Ollama chưa có trên máy tính, bảng sẽ hướng dẫn cài đặt: trên Windows, **{{ai.install.button}}** tải trình cài đặt chính thức, kiểm tra chữ ký số của nó và mở cửa sổ của nó để bạn hoàn tất; trên Linux, **{{ai.install.openTerminal}}** gõ lệnh chính thức vào terminal của ứng dụng để bạn xem lại và xác nhận (cần sudo). Nếu Ollama đang dừng, dùng **{{ai.install.start}}**. Sau đó chọn một mô hình trong **{{ai.install.pullTitle}}** và theo dõi quá trình tải; **{{ai.install.delete}}** giải phóng dung lượng.

- Chọn mô hình, gõ câu hỏi và xem câu trả lời được tạo ra; **{{ai.stop}}** ngắt nó và **{{ai.newChat}}** bắt đầu lại.
- **{{ai.quick.label}}** làm việc trên vùng chọn (hoặc toàn bộ tài liệu): **{{ai.quick.explain}}**, **{{ai.quick.improve}}**, **{{ai.quick.fix}}**, **{{ai.quick.summarize}}**, **{{ai.quick.translate}}**, **{{ai.quick.document}}** và **{{ai.quick.tests}}**.
- Trong các khối mã của câu trả lời, dùng **{{ai.code.copy}}**, **{{ai.code.insert}}** hoặc **{{ai.code.replace}}**.
- Cuộc trò chuyện chỉ nằm trong bộ nhớ và mất khi bạn đóng ứng dụng. Theo mặc định, trợ lý chỉ giao tiếp với Ollama trên máy tính này.

## 6. Markdown

![Tài liệu Markdown ở chế độ chỉnh sửa, với thanh công cụ định dạng](img/s03-markdown-edit.png)

Các tệp Markdown (.md) mở ra ở dạng **đã định dạng**, và bạn có thể tiếp tục viết trực tiếp trong văn bản đã định dạng. Thanh công cụ áp dụng định dạng tại con trỏ hoặc cho vùng chọn: tiêu đề, danh sách dấu đầu dòng, danh sách đánh số, thụt lề, **đậm** (Ctrl+B), *nghiêng* (Ctrl+I), ~~gạch ngang~~ (Ctrl+Shift+X), liên kết, bảng và xóa định dạng. Ctrl+Z và Ctrl+Y hoàn tác và làm lại.

Để xem và chỉnh sửa mã nguồn Markdown, nhấp **{{toolbar.editText}}** (hoặc nhấn **Ctrl+Shift+E**); để quay lại văn bản đã định dạng, nhấp **{{toolbar.preview}}**. Thanh công cụ định dạng hoạt động ở cả hai chế độ.

Khi bạn chỉnh sửa văn bản đã định dạng, Markdown được viết lại theo kiểu chuẩn (ví dụ, danh sách dùng `-`). Các tài liệu chứa HTML ở chế độ chỉ đọc trong chế độ này để HTML không bị mất: hãy chỉnh sửa chúng bằng **{{toolbar.editText}}**. Để mở một liên kết trong trình duyệt, dùng Ctrl+nhấp. Hình ảnh xuất hiện dưới dạng một nhãn với tên của chúng, và địa chỉ của chúng được giữ trong tệp.

## 7. Tệp JSON

![Một tệp JSON dạng cây, với một mục được chọn](img/s04-json-tree.png)

Các tệp .json mở ra dưới dạng **cây**. Nhấp vào mũi tên của một mục để mở hoặc đóng phần đó. Dùng **{{menu.view.unfoldAll}}** và **{{menu.view.foldAll}}** để mở hoặc đóng tất cả. Khi bạn nhấp vào một mục, thanh hiển thị đường dẫn của nó, và bạn có thể sao chép **{{json.path}}** hoặc **{{json.value}}**. Các danh sách rất lớn được hiển thị từng chút một, với một nút để hiện thêm.

Để chỉnh sửa, nhấp **{{toolbar.editText}}**. Ở chế độ chỉnh sửa, nút **{{toolbar.formatJson}}** (Shift+Alt+F) làm gọn tệp.

![Thông báo lỗi cho JSON không hợp lệ, kèm dòng và cột](img/s05-json-error.png)

Nếu tệp có lỗi, ứng dụng giải thích vấn đề và cho biết dòng và cột. Nút **{{json.editGoToError}}** mở trình soạn thảo ngay tại chỗ lỗi.

### Công cụ JSON và XML

Trong **{{menu.tools}} → {{menu.tools.structured}}**, menu con **JSON** định dạng (**Ctrl+Alt+J**), thu nhỏ, sắp xếp khóa, xác thực (bao gồm các khóa lặp lại) và xác thực theo một **JSON Schema** được chọn từ các tài liệu đang mở hoặc từ đĩa, mà không tải xuống gì. Nó cũng thoát và bỏ thoát văn bản để dùng bên trong một chuỗi JSON. Menu con **XML** định dạng (**Ctrl+Alt+X**), thu nhỏ, xác thực và kiểm tra cấu trúc (phần tử gốc, số lượng, độ sâu và không gian tên). Các thực thể bên ngoài và DTD không bao giờ được phân giải. Các lỗi xuất hiện trong bảng **{{bottom.problems}}** và được gạch chân trong trình soạn thảo.

### Dữ liệu dạng bảng (CSV)

![Truy vấn SQL trên một tệp CSV, với kết quả được nhóm](img/s37-csv-query.png)

Trong **{{menu.tools}} → {{menu.tools.tabular}}**, **{{menu.csv.validate}}** (**Ctrl+Alt+V**) phát hiện dấu phân cách, kiểm tra mọi dòng có cùng số trường, chỉ ra các dấu ngoặc kép chưa đóng và các tiêu đề trống hoặc lặp lại, và gợi ý kiểu của từng cột. **{{menu.csv.query}}** truy vấn dữ liệu bằng SQL (bảng có tên `data`) hoặc bằng cách xây dựng truy vấn trên tab **{{csvQuery.tab.visual}}**: cột, bộ lọc, nhóm, sắp xếp và giới hạn. **Ctrl+Enter** chạy truy vấn và **{{csvQuery.toDocument}}** mở kết quả trong một tab mới.

## 8. Ứng dụng khách API

![Ứng dụng khách API với một yêu cầu đã gửi và phản hồi dạng cây](img/s23-api-request.png)

Ứng dụng khách API cho phép bạn kiểm thử các dịch vụ web (API): bạn xây dựng một yêu cầu, gửi đi và kiểm tra phản hồi mà không rời khỏi trình soạn thảo. Mỗi yêu cầu là một tệp **.apireq** mà bạn có thể lưu, sao chép và quản lý phiên bản như bất kỳ tệp nào khác.

### Mở ứng dụng

- Nhấn **Ctrl+Shift+A**, hoặc dùng **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiClient}}**.
- Hoặc dùng **{{menu.file}} → Mới - {{newGroup.api}} → .apireq ({{newType.apireq}})**.

Tài liệu mở ra trong **{{apiClient.builder}}**. Để xem và chỉnh sửa tệp dưới dạng văn bản (JSON), nhấp **{{toolbar.editText}}**.

### Xây dựng yêu cầu

Chọn **{{apiClient.method}}** (GET, POST…) và nhập địa chỉ vào **{{apiClient.url}}**. Các chi tiết nằm trong các tab:

- **{{apiClient.tab.params}}**: các tham số truy vấn. Những gì bạn nhập vào URL xuất hiện ở đây, và ngược lại.
- **{{apiClient.tab.auth}}**: cách xác định danh tính của bạn với dịch vụ (xem bên dưới).
- **{{apiClient.tab.headers}}**: các tiêu đề của yêu cầu.
- **{{apiClient.tab.body}}**: nội dung bạn gửi. Trong **{{apiClient.body.type}}**, bạn chọn JSON, XML, văn bản, HTML, một biểu mẫu, một biểu mẫu có tệp, một tệp nhị phân, GraphQL, SOAP hoặc không có nội dung.
- **{{apiClient.tab.settings}}**: thời gian chờ, chuyển hướng, proxy, chứng chỉ và **{{apiClient.settings.verifyTls}}**. Chỉ tắt việc kiểm tra trong môi trường thử nghiệm.

Ở bất kỳ trường nào, dùng <code>&#123;&#123;name&#125;&#125;</code> để chèn một biến từ môi trường đang hoạt động.

### Gửi và đọc phản hồi

Nhấp **{{apiClient.send}}** hoặc nhấn **Ctrl+Enter**. Trong khi yêu cầu đang chạy, **Esc** hủy nó. Nút mũi tên bên cạnh cung cấp **{{apiClient.sendDownload}}**, ghi nội dung thẳng vào một tệp (hữu ích cho phản hồi lớn hoặc nhị phân).

Phản hồi hiển thị trạng thái, thời gian và kích thước, với các tab **{{apiClient.response.tab.body}}**, **{{apiClient.response.tab.headers}}**, **{{apiClient.response.tab.cookies}}**, **{{apiClient.response.tab.tests}}** và **{{apiClient.response.tab.timings}}**. Nội dung có thể được hiển thị dưới dạng **{{apiClient.response.view.tree}}** (để mở và đóng các phần của JSON), **{{apiClient.response.view.pretty}}** hoặc **{{apiClient.response.view.raw}}**. Dùng **{{apiClient.response.saveResponse}}** để giữ phản hồi trong một tệp .apiresp, và **{{apiClient.response.openBody}}** để chỉnh sửa nó như một tài liệu thông thường.

### Ủy quyền

Trong tab **{{apiClient.tab.auth}}**, chọn **{{apiClient.auth.type}}**: API Key, Basic Auth, Bearer Token, OAuth 1.0 hoặc OAuth 2.0. OAuth 2.0 cung cấp các luồng **{{apiClient.oauth.flow.authorizationCode}}**, **{{apiClient.oauth.flow.clientCredentials}}**, **{{apiClient.oauth.flow.deviceCode}}** và **{{apiClient.oauth.flow.password}}**; nhấp **{{apiClient.oauth.getToken}}** và, khi cần, trình duyệt hệ thống mở ra để bạn cấp quyền truy cập. Với **{{apiClient.auth.inherit}}**, yêu cầu dùng ủy quyền được đặt trên bộ sưu tập.

Với mật khẩu và token, hãy dùng một biến bí mật (xem "Môi trường và bí mật"): như vậy giá trị không bao giờ được ghi vào tệp yêu cầu.

### Kiểm thử và trích xuất

Trong tab **{{apiClient.tab.tests}}**:

- **{{apiClient.tests.assertions}}**: các quy tắc được kiểm tra mỗi lần gửi, như "trạng thái bằng 200", "nội dung chứa một văn bản" hoặc "JSONPath tồn tại". Kết quả xuất hiện trong tab **{{apiClient.response.tab.tests}}** của phản hồi.
- **{{apiClient.tests.extractions}}**: lưu một giá trị từ phản hồi (ví dụ một token) vào một biến môi trường, để dùng trong các yêu cầu tiếp theo.

### Môi trường và bí mật

![Môi trường API với một biến thông thường và một biến bí mật](img/s24-api-environment.png)

Một môi trường nhóm các biến lại, như địa chỉ của máy chủ thử nghiệm và của môi trường sản xuất. Dùng **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiEnvironments}}** để tạo một môi trường (một tệp **.apienv**) và chọn môi trường đang hoạt động trong bộ chọn **{{apiClient.env.select}}**.

- Đánh dấu **{{apiClient.env.secret}}** trên các biến nhạy cảm. Giá trị được mã hóa trên máy tính này và **không đi vào tệp .apienv**.
- Đánh dấu **{{apiClient.env.production}}** trên môi trường sản xuất: ứng dụng yêu cầu xác nhận trước khi gửi POST, PUT, PATCH và DELETE.
- Cookie nhận được được giữ riêng theo từng môi trường; xem hoặc xóa chúng trong **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiCookies}}**.

### Bộ sưu tập và lịch sử

Một bộ sưu tập là một thư mục chứa các yêu cầu và tệp **.apicol**, nơi lưu ủy quyền và biến dùng chung. Trên thanh bên, mục **{{apiClient.col.section}}** liệt kê các bộ sưu tập trong các thư mục đang mở của bạn; nhấp chuột phải để tạo yêu cầu và thư mục, **{{apiClient.col.run}}**, **{{apiClient.col.export}}**, **{{apiClient.col.document}}** (tạo tài liệu cho bộ sưu tập) và **{{apiClient.col.settings}}**.

**{{apiClient.history.section}}** (cũng nằm trong **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiHistory}}**) liệt kê các yêu cầu gần nhất bạn đã gửi, và bạn có thể xóa nó bất cứ lúc nào.

### Nhập, xuất và tạo mã

- **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiImport}}** đưa vào các yêu cầu từ curl, Postman, OpenAPI/Swagger, Insomnia, HAR và các tệp .http. Nhấp **{{apiClient.import.analyze}}** để xem những gì sẽ được nhập và chọn **{{apiClient.import.asCollection}}** hoặc **{{apiClient.import.openInTabs}}**. Dán một lệnh curl vào URL cũng đề xuất nhập nó.
- **{{apiClient.col.export}}** lưu bộ sưu tập dưới dạng Postman, OpenAPI, HAR, .http hoặc curl. Giá trị của các biến bí mật không bao giờ được xuất.
- Nút **{{apiClient.code}}** mở **{{apiClient.codegen.title}}** và hiển thị yêu cầu bằng nhiều ngôn ngữ, sẵn sàng để sao chép.

### Chạy một bộ sưu tập

Trong **{{apiClient.col.run}}**, chọn các yêu cầu, môi trường, số lần lặp và độ trễ giữa chúng. Một tệp dữ liệu (CSV hoặc JSON) lặp lại lần chạy với các giá trị của từng hàng, và **{{apiClient.runner.stopOnFailure}}** dừng ở lỗi đầu tiên. Nhấp **{{apiClient.runner.start}}**: kết quả mở ra dưới dạng một báo cáo (**.apirun**) với tổng số, thời gian và các kiểm thử của từng yêu cầu. Với **{{apiClient.report.export}}**, báo cáo có thể được lưu dưới dạng JUnit XML, HTML hoặc Markdown.

### GraphQL

Trong **{{apiClient.body.type}}**, chọn GraphQL để viết **{{apiClient.graphql.query}}** và **{{apiClient.graphql.variables}}**. Với **{{apiClient.graphql.loadSchema}}**, ứng dụng đọc lược đồ của máy chủ, hiển thị tài liệu về các kiểu và cung cấp tự động hoàn thành.

Khi thao tác được chọn là một **subscription**, nút **{{apiClient.graphql.subscribe}}** xuất hiện: ứng dụng mở một WebSocket (giao thức graphql-transport-ws) tới địa chỉ của yêu cầu và liệt kê các sự kiện nhận được bên dưới trình soạn thảo. Nhấp **{{apiClient.mock.stop}}** để kết thúc.

### SOAP và WSDL

Trong **{{apiClient.body.type}}**, chọn SOAP, **{{apiClient.soap.version}}** (1.1 hoặc 1.2) và SOAPAction; **{{apiClient.soap.template}}** điền sẵn một phong bì trống. Để tạo các yêu cầu từ một dịch vụ, dùng **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiImport}}** với tệp WSDL: mỗi thao tác trở thành một yêu cầu với một phong bì mẫu. Trong kiểm thử và trích xuất, đích XPath đọc các phản hồi XML (ví dụ, <code>//*[local-name()='Result']</code>).

### WebSocket

Dùng **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiWebSocket}}** để tạo một kết nối (một tệp **.apiws**). Nhập **{{apiClient.ws.url}}** (ws:// hoặc wss://), các tiêu đề và các giao thức con, rồi nhấp **{{apiClient.ws.connect}}**. Viết tin nhắn (văn bản, JSON hoặc nhị phân base64) và gửi bằng **Ctrl+Enter**. **{{apiClient.ws.log}}** hiển thị các tin nhắn đã gửi và đã nhận kèm thời gian và kích thước; bạn có thể lọc, tạm dừng và xóa nó. Dùng **{{apiClient.ws.saveMessage}}** để giữ các tin nhắn bạn gửi thường xuyên.

### Máy chủ mô phỏng

Một máy chủ mô phỏng (mock) trả lời thay cho API thật, với các phản hồi bạn đã biết. Trong phản hồi của một yêu cầu đã lưu, nhấp **{{apiClient.response.saveExample}}**: ứng dụng lưu ví dụ bên cạnh yêu cầu. Sau đó nhấp chuột phải vào bộ sưu tập và chọn **{{apiClient.col.mock}}** (hoặc **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiMock}}**). Các tuyến đường đến từ các ví dụ đã lưu hoặc từ một tệp OpenAPI; điều chỉnh trạng thái và độ trễ của từng tuyến và nhấp **{{apiClient.mock.start}}**. Máy chủ chỉ trả lời trên máy tính này trừ khi bạn đánh dấu **{{apiClient.mock.lan}}**, và nó tự dừng sau 8 giờ không có lệnh gọi.

### gRPC

Dùng **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiGrpc}}** để tạo một lệnh gọi (một tệp **.apigrpc**). Nhập **{{apiClient.grpc.address}}**, đánh dấu **{{apiClient.grpc.tls}}** nếu máy chủ yêu cầu, và chọn **{{apiClient.grpc.source}}**: **{{apiClient.grpc.source.reflection}}** hoặc **{{apiClient.grpc.source.proto}}**. Nhấp **{{apiClient.grpc.load}}**, chọn dịch vụ và phương thức, và dùng **{{apiClient.grpc.useTemplate}}** để bắt đầu tin nhắn JSON. Các lệnh gọi một chiều (unary) và truyền luồng từ máy chủ dùng **{{apiClient.grpc.invoke}}**; với truyền luồng từ máy khách hoặc hai chiều, dùng **{{apiClient.grpc.start}}**, **{{apiClient.grpc.send}}** và **{{apiClient.grpc.end}}**. Tin nhắn, siêu dữ liệu và trạng thái xuất hiện trong danh sách sự kiện.

### Trình giám sát

Một trình giám sát lặp lại lần chạy một bộ sưu tập cứ vài phút một lần và gửi thông báo hệ thống khi có lỗi (và lại gửi khi nó đạt). Nhấp chuột phải vào bộ sưu tập và chọn **{{apiClient.col.monitor}}** (hoặc **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiMonitor}}**), đặt khoảng thời gian, môi trường và các yêu cầu, rồi lưu. Biểu đồ hiển thị thời gian của mỗi lần chạy, với các lỗi màu đỏ; **{{apiClient.monitor.runNow}}** chạy ngay lập tức. Các trình giám sát chỉ chạy khi ứng dụng đang mở và tự tiếp tục khi bạn mở lại.

### Tập lệnh

Trong tab **{{apiClient.tab.tests}}**, bên dưới các xác nhận, có hai tập lệnh JavaScript tùy chọn: **{{apiClient.scripts.pre}}** (có thể thay đổi URL, tiêu đề và nội dung) và **{{apiClient.scripts.post}}** (có thể kiểm tra phản hồi bằng <code>test</code> và <code>expect</code> và giữ các giá trị bằng <code>env.set</code>). Bí danh <code>pm</code> chấp nhận những điều cơ bản của các tập lệnh Postman. Các tập lệnh chạy tách biệt, không có mạng, tệp hay quyền truy cập vào máy tính, và có giới hạn về thời gian và bộ nhớ; những gì chúng ghi bằng <code>console.log</code> xuất hiện trong khối **{{apiClient.scripts.console}}** của phản hồi.

Các tập lệnh do bạn không viết (được nhập vào hoặc nhận từ người khác) không tự chạy: yêu cầu hiển thị một thông báo với **{{apiClient.scripts.trustCollection}}**. Sự tin cậy chỉ áp dụng trên máy tính này và bị bỏ nếu các tập lệnh thay đổi.

### AI trong ứng dụng khách API

Trong bảng phản hồi, **{{ai.api.explain}}** yêu cầu trợ lý giải thích phản hồi và **{{ai.api.suggestTests}}** gợi ý các xác nhận cho tab **{{apiClient.tab.tests}}**. Nhấp chuột phải vào một bộ sưu tập và chọn **{{ai.api.document}}** để viết tài liệu cho nó. Các tiêu đề xác thực và giá trị bí mật không được gửi đến mô hình.

Trong tập lệnh, <code>pm.sendRequest</code> tạo các yêu cầu phụ trợ (ví dụ, để lấy một token), với cùng quy tắc bí mật như các yêu cầu thông thường và tối đa 10 yêu cầu cho mỗi tập lệnh.

### Bảo mật

- Mọi yêu cầu đều xuất phát từ máy tính của chính bạn, thông qua ứng dụng; không có gì đi qua máy chủ của chúng tôi.
- Mật khẩu, token và giá trị bí mật được giữ trong kho của hệ điều hành (được mã hóa). Nếu hệ thống không có kho, chúng chỉ nằm trong bộ nhớ và mất khi bạn đóng ứng dụng.
- Các giá trị này **không bao giờ** đi vào tệp (.apireq, .apienv, .apicol), bản xuất, mã được tạo, nhật ký hay đám mây. Lịch sử và cookie cũng chỉ nằm trên máy tính này.
- Chỉ các phản hồi và báo cáo đã lưu của một bộ sưu tập mới có thể được đồng bộ lên đám mây, và chỉ khi bạn bật **{{apiClient.col.syncResponses}}**.

## 9. Tìm kiếm trong tệp

![Bảng tìm kiếm với kết quả được nhóm theo tệp](img/s06-search.png)

Mở một thư mục và chọn **{{menu.search}} → {{menu.search.findInFiles}}** (**Ctrl+Shift+F**). Bảng điều khiển phía dưới mở ra.

1. Nhập văn bản và nhấp **{{search.run}}** (hoặc nhấn Enter).
2. Tinh chỉnh tìm kiếm bằng ba nút bên cạnh: **{{search.caseSensitive}}**, **{{search.wholeWord}}** và **{{search.regex}}**.
3. Để giới hạn các tệp, viết một bộ lọc như `*.md, docs/**`.
4. Kết quả xuất hiện được nhóm theo tệp, kèm dòng và cột. Nhấp vào một kết quả để mở tệp và chọn phần khớp.

Để thay thế văn bản, nhập văn bản mới vào trường thay thế và nhấp **{{search.replaceAll}}**. Bỏ chọn các tệp không được thay đổi. Ứng dụng yêu cầu xác nhận, vì **việc thay thế được ghi thẳng vào các tệp và không thể hoàn tác từ trình soạn thảo**. Các tệp đang mở có thay đổi chưa lưu sẽ được bỏ qua, để bạn không mất công việc.

Việc tìm kiếm không đi vào các thư mục như `node_modules` và `.git`, cũng không đi vào các tệp nhị phân hay tệp lớn hơn 5 MB. Nó hiển thị tối đa 5.000 kết quả khớp mỗi lần.

### Thay thế nhiều quy tắc, Đi tới và ký hiệu

- **{{menu.search.multiReplace}}** (**Ctrl+Shift+H**) áp dụng một danh sách quy tắc theo thứ tự lên tài liệu (hoặc chỉ lên vùng chọn), mỗi quy tắc dùng văn bản thuần hoặc biểu thức chính quy, phân biệt chữ hoa/thường và khớp cả từ. **{{multiReplace.count}}** cho biết mỗi quy tắc sẽ thay thế bao nhiêu chỗ trước khi bạn dùng **{{multiReplace.replaceAll}}**, và một lần Ctrl+Z hoàn tác tất cả.
- **{{menu.search.findNext}}** (**F3**) và **{{menu.search.findPrevious}}** (**Shift+F3**) lặp lại lần tìm kiếm cuối.
- **{{menu.search.goTo}}** (**Ctrl+Alt+G**) đi đến một dòng và cột (`120:5`) hoặc một vị trí ký tự.
- Trong **{{menu.search.symbols}}**, **{{menu.symbols.find}}** (**Ctrl+T**) liệt kê hàm, lớp và tiêu đề; **{{menu.symbols.definition}}** (**F12**) và **{{menu.symbols.references}}** (**Shift+F12**) dùng chính trình soạn thảo cho TypeScript và JavaScript và, với các ngôn ngữ khác, dùng các tài liệu đang mở và chỉ mục được tạo bởi **{{menu.symbols.index}}**.

### Phân tích mã và bảng Vấn đề

![Bảng Vấn đề với các cảnh báo từ việc phân tích một tệp CSV](img/s38-problems.png)

**{{menu.tools}} → {{menu.tools.codeAnalysis}} → {{menu.lint.document}}** (**Ctrl+Alt+L**) kiểm tra cú pháp JSON, XML và CSV, các chẩn đoán của trình soạn thảo (TypeScript, JavaScript, CSS và HTML), khoảng trắng ở cuối dòng, thụt lề lẫn lộn và các chú thích TODO. **{{menu.lint.project}}** phân tích mọi tệp trong thư mục đang mở. Kết quả đi vào bảng **{{bottom.problems}}**, cạnh phần tìm kiếm, với các bộ lọc theo mức độ nghiêm trọng và theo văn bản; nhấp vào một mục để đi đến đó, hoặc dùng **Alt+F8** và **Alt+Shift+F8**. **{{menu.lint.config}}** bật hoặc tắt từng quy tắc.

## 10. Ngôn ngữ, mã hóa và kết thúc dòng

![Menu Mã hóa](img/s09-menu-encoding.png)

- **{{menu.language}}:** ứng dụng chọn ngôn ngữ dựa trên phần mở rộng của tệp và dùng màu sắc để dễ đọc hơn. Để đổi ngôn ngữ của một tài liệu, mở menu và chọn ngôn ngữ khác.

![Menu Ngôn ngữ](img/s10-menu-language.png)

- **{{menu.encoding}}:** năm tùy chọn đầu tiên (**UTF-8**, **{{menu.encoding.utf8bom}}**, **ANSI**, **{{menu.encoding.ucs2be}}** và **{{menu.encoding.ucs2le}}**) đọc lại tệp theo mã hóa đó, để sửa dấu trong một tệp được mở với mã hóa sai; tùy chọn được đánh dấu là mã hóa hiện tại. Các tệp không có BOM và không phải UTF-8 hợp lệ sẽ mở dưới dạng **ANSI** (Windows-1252). Các tùy chọn **Chuyển đổi sang** giữ nguyên văn bản và thay đổi mã hóa dùng cho lần lưu kế tiếp; các ký tự không tồn tại trong ANSI sẽ thành "?" (ứng dụng cảnh báo trước). Cũng có thể chọn kết thúc dòng **Windows (CRLF)**, **Unix (LF)** hoặc **Mac (CR)**. Việc chuyển đổi đánh dấu tài liệu là đã thay đổi; chỉ cần lưu để nó có hiệu lực.
  - **{{menu.encoding.autoFormat}}** (Alt+Shift+F) xóa các khoảng trắng đôi trong tài liệu (phần thụt lề của dòng được giữ) và định dạng nó theo kiểu chuẩn của ngôn ngữ: Python theo Python (PEP 8), C và C++ theo kiểu LLVM, Java theo kiểu Google, C# theo kiểu Microsoft, Go bằng gofmt, và JavaScript, TypeScript, JSON, CSS, HTML, Markdown, YAML, PHP và XML bằng Prettier; cũng có Lua, Shell và SQL. Hoạt động ngoại tuyến. Với các ngôn ngữ không có trình định dạng (Rust, PowerShell, Batch, LaTeX, INI, TOML và văn bản), chỉ các khoảng trắng đôi bị xóa, và thanh trạng thái cho biết điều đó. Nếu mã có lỗi cú pháp, một cửa sổ hiển thị dòng bị lỗi.
  - Trong Python, nếu thiếu thụt lề, ứng dụng sẽ đoán: sau một dòng kết thúc bằng `:` khối mở ra một cấp; các khối `if`, `for`, `while`, `try` và `with` lấy dòng kế tiếp; thân của `def` kéo dài đến một dòng trống hoặc một `return`. Hãy kiểm tra kết quả, vì trong Python thụt lề thay đổi cách chương trình hoạt động. Dấu ngoặc kép được giữ như bạn đã viết. Lưu ý: các khoảng trắng đôi bên trong chuỗi trong ngoặc kép cũng bị xóa. Ctrl+Z hoàn tác tất cả cùng một lúc.
  - **{{menu.encoding.url}}** (Alt+Shift+E) mã hóa văn bản được chọn theo định dạng địa chỉ web (URL) (`my page` trở thành `my%20page`); nếu văn bản đã được mã hóa, nó sẽ giải mã. Trong một địa chỉ đầy đủ (`https://…`), các dấu phân cách `: / ? & = #` được giữ nguyên.

Mã hóa và kết thúc dòng hiện tại xuất hiện trên thanh trạng thái.

## 11. Đoạn mã mẫu và macro

![Cửa sổ Đoạn mã mẫu](img/s12-snippets.png)

**Đoạn mã mẫu (snippet)** là các đoạn văn bản làm sẵn. Mở **{{menu.tools}} → {{menu.tools.snippets}}**. Ứng dụng đã có sẵn một vài đoạn: `data`, `hora`, `codigo`, `tarefa`, `tabela`, `link` và `cabecalho`. Để dùng một đoạn, gõ lối tắt của nó trong trình soạn thảo và chọn gợi ý (hoặc nhấn Ctrl+Space), hoặc nhấp **{{snippets.insert}}** trong cửa sổ. Để tạo đoạn của riêng bạn, nhấp **{{snippets.new}}** và đặt tên, lối tắt và văn bản. Trong văn bản, `$1` và `${2:default}` đánh dấu những nơi con trỏ dừng lại, và `$0` là vị trí cuối cùng. Các đoạn mã có sẵn của ứng dụng không thể chỉnh sửa, nhưng bạn có thể nhân bản chúng.

![Cửa sổ Macro](img/s13-macros.png)

**Macro** lặp lại một chuỗi thao tác bạn đã thực hiện. Nhấn **Ctrl+Shift+R** để bắt đầu ghi, gõ hoặc chỉnh sửa tùy ý, và nhấn **Ctrl+Shift+R** lần nữa để dừng. Sau đó, **Ctrl+Shift+M** chạy bản ghi cuối cùng. Trong **{{menu.tools}} → {{menu.tools.macroSubmenu}} → {{menu.tools.macros}}**, bạn chọn số lần lặp lại và có thể lưu macro với một cái tên. Những gì được ghi: văn bản đã gõ, văn bản đã dán, các phím mũi tên, Home, End, Backspace, Delete, Tab, Enter và các lệnh menu. Các lần nhấp chuột và Ctrl+Z không được ghi.

## 12. Quản lý mã nguồn (Git, GitHub và GitLab)

![Khu vực quản lý mã nguồn với một tệp đã thay đổi và thông điệp commit](img/s28-git-panel.png)

Ứng dụng làm việc với Git được cài trên máy tính của bạn. Mở thư mục dự án (**{{menu.file}} → {{menu.file.openFolder}}**): nếu đó là một kho Git, khu vực **{{sidebar.git}}** của thanh bên hiển thị nhánh hiện tại, các tệp đã thay đổi và trường thông điệp commit, và chân trang hiển thị nhánh và số thay đổi (nhấp vào đó sẽ hiện khu vực). Mọi thứ cục bộ đều hoạt động không cần internet, và ứng dụng không thăm dò kho liên tục: khu vực được làm mới sau mỗi thao tác, khi bạn lưu một tệp của kho, hoặc bằng nút **{{sidebar.refresh}}**.

![Menu con Công cụ → Sử dụng Git](img/s29-git-menu.png)

### Git

Các lệnh nằm trong **{{menu.tools}} → {{menu.tools.git}}**:

- **{{menu.git.init}}**, **{{menu.git.clone}}** và **{{menu.git.open}}** bắt đầu một kho: trong thư mục đang mở (hoặc một thư mục bạn chọn), từ một địa chỉ HTTPS hoặc SSH, hoặc trong một thư mục đã là kho.
- Trong khu vực **{{sidebar.git}}**, các tệp xuất hiện dưới **{{git.group.staged}}**, **{{git.group.changes}}** và **{{git.group.untracked}}**. Các nút trên mỗi hàng đưa vào vùng chờ (+), bỏ khỏi vùng chờ (−) hoặc hủy các thay đổi; nhấp vào tên sẽ hiển thị các điểm khác biệt. Việc hủy luôn yêu cầu xác nhận, vì không thể hoàn tác.
- Viết thông điệp và nhấp **{{git.action.commit}}** (hoặc **Ctrl+Enter** trong trường). **{{git.amend}}** thay thế commit cuối cùng.
- **{{menu.git.branches}}** tạo, chuyển và xóa nhánh; **{{menu.git.history}}** hiển thị các commit và các điểm khác biệt của từng commit; **{{menu.git.compare}}** so sánh hai commit, nhánh hoặc thẻ.
- **{{menu.git.fetch}}**, **{{menu.git.pull}}** và **{{menu.git.push}}** đồng bộ với kho từ xa (cũng qua các nút ở tiêu đề khu vực). Các thao tác dài có thể được hủy.
- **{{menu.git.stash}}** cất các thay đổi sang một bên để dùng sau và **{{menu.git.tags}}** tạo thẻ (có thể đẩy lên kho từ xa).
- Khi có xung đột hợp nhất, khu vực liệt kê các tệp: mở chúng và giải quyết các đoạn được đánh dấu, hoặc giữ **{{git.conflicts.ours}}** hay **{{git.conflicts.theirs}}**, đánh dấu là đã giải quyết và commit; **{{git.conflicts.abort}}** hoàn tác việc hợp nhất.
- **{{menu.git.settings}}** đặt tên, email và các tùy chọn khác cho kho hoặc toàn cục (cấu hình toàn cục yêu cầu xác nhận), và cho phép bạn chọn một tệp thực thi Git khác.

Nếu Git chưa được cài, khu vực hiển thị **{{git.install.title}}**: trên Windows, lệnh winget được gõ vào terminal của ứng dụng (hoặc trang tải xuống chính thức mở ra); trên Linux, lệnh của trình quản lý gói của bản phân phối (apt, dnf, pacman hoặc zypper). Lệnh không tự chạy: hãy kiểm tra nó, nhấn Enter rồi **{{git.install.recheck}}**.

### GitHub

Trong **{{menu.tools}} → {{menu.tools.github}}**, **{{menu.github.connect}}** liên kết ứng dụng với tài khoản của bạn thông qua GitHub App: ứng dụng hiển thị một mã, bạn mở github.com/login/device, đăng nhập và nhập mã. Mật khẩu của bạn không bao giờ đi qua ứng dụng, và quyền truy cập được giữ trong kho mật khẩu của hệ thống (nếu không có kho, chỉ cho đến khi bạn đóng ứng dụng). **{{menu.github.disconnect}}** kết thúc kết nối. Client ID của GitHub App nằm trong **{{menu.github.settings}}**.

Sau khi đã kết nối, cùng menu đó cung cấp:

- **{{menu.github.repositories}}**: các kho của bạn, để sao chép (clone) hoặc mở trong trình duyệt. **{{menu.github.createRepository}}** tạo một kho và, nếu thư mục đang mở là một kho chưa có remote, đăng nhánh hiện tại lên đó.
- **{{menu.github.pullRequests}}** và **{{menu.github.issues}}** của kho đang mở: liệt kê, tạo, bình luận, đóng và mở lại.
- **{{menu.github.releases}}**: các bản phát hành và các tệp của từng bản. Việc tạo và xóa bản phát hành yêu cầu quyền ghi trên kho.
- **{{menu.github.actions}}**: các workflow và các lần chạy của chúng; một workflow thủ công có thể được chạy (có xác nhận).

Người bảo trì và quản trị viên kho cũng có thể, trong phần bản phát hành, dùng **{{github.installers.title}}**: ứng dụng kích hoạt các workflow trình cài đặt Windows và Linux cho thẻ đã chọn, theo dõi các lần chạy và kiểm tra các tệp checksum. Các tệp của bản phát hành chỉ được thay thế nếu mọi thứ thành công; khi thất bại, các tệp hiện tại được giữ nguyên.

### GitLab

![Cửa sổ GitLab với pipeline của một dự án, các job của nó và nhật ký của một job](img/s46-gitlab.png)

Trong **{{menu.tools}} → {{menu.tools.gitlab}}**, **{{menu.gitlab.connect}}** liệt kê các phiên bản: GitLab.com được cấu hình sẵn và **{{gitlab.instance.add}}** thêm một phiên bản GitLab Self-Managed (tên, địa chỉ https và Application ID của một ứng dụng OAuth được tạo trên phiên bản đó). Việc kết nối dùng mã thiết bị khi phiên bản hỗ trợ, hoặc trang ủy quyền trong trình duyệt; token được giữ trong kho mật khẩu của hệ thống và chỉ được tiến trình chính sử dụng (khi sao chép, nó chỉ nằm trong tiêu đề yêu cầu của Git, không bao giờ trong `.git/config`). Địa chỉ http chỉ được chấp nhận với **{{gitlab.instance.allowHttp}}**, trên các mạng thử nghiệm.

Sau khi đã kết nối, các tab của cửa sổ cung cấp:

- **{{menu.gitlab.projects}}**: tìm kiếm các dự án bạn có thể truy cập, để sao chép chúng hoặc chọn dự án cho các tab khác (với một thư mục đang mở có remote trên GitLab, dự án được chọn tự động).
- **{{menu.gitlab.mergeRequests}}** và **{{menu.gitlab.issues}}**: liệt kê, tạo, bình luận, phê duyệt, hợp nhất (có xác nhận), đóng và mở lại.
- **{{menu.gitlab.releases}}**: các bản phát hành của dự án; việc tạo và xóa (có xác nhận) yêu cầu quyền developer.
- **{{menu.gitlab.pipelines}}**: các pipeline, các job của chúng và nhật ký của một job; thử lại, hủy hoặc khởi chạy các job thủ công và chạy một pipeline (có xác nhận).

## 13. Chuyển tệp (FTP, FTPS và SFTP)

![Khu vực Chuyển tệp được kết nối với một máy chủ SFTP, với một tệp từ xa đang mở để chỉnh sửa](img/s33-transfer-panel.png)

Ứng dụng tải lên và tải xuống tệp trên các máy chủ **SFTP** (SSH), **FTPS** (FTP qua TLS, tường minh hoặc ngầm định) và **FTP**. Các lệnh nằm trong **{{menu.tools}} → {{menu.tools.transfer}}**; ở lần dùng đầu tiên, khu vực **{{sidebar.transfer}}** xuất hiện trong danh sách ở đầu thanh bên (gỡ mục bằng X và đưa nó trở lại từ **{{menu.view}} → {{menu.view.sidebarAreas}}**). Ứng dụng chỉ kết nối khi bạn yêu cầu và không bao giờ thăm dò máy chủ.

### Kết nối

**{{menu.transfer.connections}}** liệt kê các kết nối đã lưu; **{{transfer.connections.new}}** mở biểu mẫu: tên, giao thức, máy chủ, cổng, tên người dùng, xác thực (mật khẩu hoặc, với SFTP, một khóa riêng tư kèm cụm mật khẩu tùy chọn), thư mục từ xa ban đầu, thư mục cục bộ mặc định, thời gian chờ và số lần chuyển đồng thời. **{{transfer.form.test}}** kiểm tra thông tin mà không đóng cửa sổ.

- Mật khẩu và khóa riêng tư được giữ trong kho mật khẩu của hệ thống (với **{{transfer.form.remember}}**) hoặc chỉ cho đến khi ứng dụng đóng; chúng không bao giờ vào tệp kết nối, đám mây hay nhật ký. Khi không có mật khẩu được lưu, ứng dụng hỏi khi kết nối.
- **SFTP**: ở lần kết nối đầu tiên, ứng dụng hiển thị dấu vân tay khóa của máy chủ và hỏi bạn có tin cậy không. Nếu sau này khóa thay đổi, kết nối bị chặn; nếu thay đổi là hợp lệ, dùng **{{transfer.form.forgetIdentity}}** trong biểu mẫu.
- **FTPS**: chứng chỉ được xác thực bình thường. Nếu nó không đáng tin cậy (ví dụ, tự ký), ứng dụng hiển thị chi tiết chứng chỉ và bạn có thể chấp nhận chính chứng chỉ đó; nếu nó thay đổi, kết nối bị chặn.
- **FTP** không có mã hóa: tên người dùng, mật khẩu và tệp được truyền ở dạng rõ. Biểu mẫu cảnh báo bạn và, ở lần kết nối đầu tiên của mỗi phiên, ứng dụng yêu cầu xác nhận. Nên ưu tiên SFTP hoặc FTPS.

**{{menu.transfer.connect}}** kết nối tới kết nối hiện tại (hoặc hiển thị danh sách) và **{{menu.transfer.disconnect}}** kết thúc nó. Một kết nối nhàn rỗi tự đóng sau vài phút và mở lại ở thao tác kế tiếp.

### Duyệt, tải lên và tải xuống

Sau khi đã kết nối, khu vực thanh bên hiển thị thư mục từ xa: nhấp đúp để mở một thư mục; menu nhấp chuột phải có mở để chỉnh sửa, tải xuống, đổi tên và xóa (xóa yêu cầu xác nhận). Các nút trên tiêu đề tạo thư mục và tải tệp lên thư mục đang hiển thị.

![Trình quản lý chuyển tệp với máy tính ở bên trái, máy chủ ở bên phải và hàng đợi bên dưới](img/s34-transfer-manager.png)

**{{menu.transfer.manager}}** hiển thị **{{transfer.manager.local}}** và **{{transfer.manager.remote}}** cạnh nhau: chọn tệp hoặc thư mục (Ctrl+nhấp để chọn nhiều) và dùng **{{transfer.manager.send}}** hoặc **{{transfer.manager.receive}}**. Menu cũng có **{{menu.transfer.uploadCurrent}}**, **{{menu.transfer.uploadFiles}}** và **{{menu.transfer.downloadFiles}}**, và menu nhấp chuột phải của tab có **{{transfer.doc.uploadTo}}** / **{{transfer.doc.uploadToLast}}**.

Các lần chuyển đi vào một hàng đợi với tiến trình, tốc độ và một nút để hủy từng lần; hủy một lần không dừng các lần khác hay việc duyệt. Nếu đích đã tồn tại, ứng dụng hỏi trước khi thay thế. Các lần tải xuống được ghi vào một tệp tạm và chỉ nhận tên cuối cùng khi hoàn tất. **{{menu.transfer.settings}}** đặt số lần chuyển chạy cùng lúc, số lần đã hoàn tất được giữ trong danh sách và sau bao nhiêu phút thì một kết nối nhàn rỗi đóng lại.

### Chỉnh sửa tệp trên máy chủ

**{{transfer.remote.openEdit}}** (hoặc nhấp đúp vào một tệp) tải xuống một bản sao làm việc và mở nó trong trình soạn thảo; thanh trạng thái hiển thị máy chủ và đường dẫn từ xa. **Lưu chỉ ghi vào máy tính của bạn**: thanh trạng thái hiển thị **{{transfer.remoteEdit.unpublished}}** cho đến khi bạn dùng **{{transfer.doc.publish}}** (trong thanh trạng thái, menu nhấp chuột phải của tab hoặc của trình soạn thảo, hoặc **{{menu.transfer.uploadCurrent}}**). Trước khi xuất bản, ứng dụng kiểm tra xem tệp có thay đổi trên máy chủ kể từ khi được mở hay không; nếu có, bạn chọn giữa **{{transfer.conflict.compare}}**, **{{transfer.conflict.download}}** hoặc **{{transfer.conflict.overwrite}}**. **{{transfer.doc.refresh}}** và **{{transfer.doc.compare}}** cũng nằm trong menu nhấp chuột phải của tab.

## 14. Tài khoản và tệp trên đám mây

![Lần truy cập đầu tiên: địa chỉ máy chủ](img/s16a-account-server.png)

Với một tài khoản, bạn có thể lưu tệp trên đám mây và mở chúng trên các máy tính khác. Mở menu **{{menu.preferences}}**.

1. **Địa chỉ máy chủ:** lần đầu tiên, nhập địa chỉ do công ty hoặc quản trị viên của bạn cung cấp. Nó bắt đầu bằng `https://`.
2. **Tạo tài khoản:** nhấp **{{account.link.register}}**. Ứng dụng mở trang các gói đám mây trên trang web, bằng cùng ngôn ngữ; chọn một gói (Gratuito hoặc trả phí) và nhập email, tên và mật khẩu ít nhất 10 ký tự. Tài khoản không được tạo bên trong ứng dụng.

![Màn hình đăng nhập](img/s16-account-login.png)

3. **Đăng nhập:** dùng email và mật khẩu của bạn. Nếu quên mật khẩu, nhấp **{{account.link.forgot}}**: bạn sẽ nhận một mã qua email và có thể chọn mật khẩu mới.

![Hồ sơ người dùng](img/s18-account-profile.png)

4. **Hồ sơ:** trong **{{menu.preferences}}**, mở hồ sơ của bạn để đổi tên, đổi mật khẩu hoặc đăng xuất. Khi bạn đổi mật khẩu, các máy tính khác của bạn phải đăng nhập lại.

![Danh sách tệp trên đám mây](img/s17-cloud-open.png)

5. **Lưu lên đám mây:** **{{menu.file}} → {{menu.file.saveCloud}}**. Chọn đường dẫn, ví dụ `work/minutes.md`.
6. **Mở từ đám mây:** **{{menu.file}} → {{menu.file.openCloud}}** (Ctrl+Shift+O). Phần trên cùng hiển thị số tệp bạn lưu trữ, tổng dung lượng và các giới hạn của gói. Các tệp được sắp xếp theo thư mục, như trên thanh bên, với phiên bản, kích thước và ngày sửa đổi cuối cùng màu xám. Nhấp đúp vào một tệp để mở; kéo tệp và thư mục sang thư mục khác (hoặc sang **{{cloud.root}}**), như trên thanh bên, và nhấp chuột phải để **{{sidebar.rename}}**, **{{sidebar.folderColor}}** hoặc **{{common.delete}}**. Trong một tài liệu được mở từ đám mây, **Ctrl+S** lưu ngược lại lên đám mây.

Nếu tệp đã thay đổi trên đám mây kể từ lần đồng bộ cuối của bạn, ứng dụng cảnh báo và hỏi có ghi đè hay không. Mỗi tệp có thể lên đến 10 MB. Nếu hệ thống của bạn không có kho thông tin xác thực, ứng dụng cảnh báo rằng bạn sẽ phải đăng nhập mỗi lần mở ứng dụng.

Khi bạn đang đăng nhập, thanh trạng thái hiển thị, bên trái biểu tượng đám mây, số tệp bạn lưu trữ và dung lượng đám mây bạn dùng, tính bằng MB với hai chữ số thập phân (ví dụ, `Files: 3   Storage: 1.25 MB`). Mỗi giá trị chuyển sang màu cam ở 90% giới hạn của gói và màu đỏ ở 100%. Khi đạt giới hạn tệp, đám mây không nhận tệp mới; khi đạt giới hạn dung lượng, nó không nhận tệp mới cũng như thay đổi nào làm tăng dung lượng đã dùng. Trong các trường hợp đó, thông báo **{{cloud.limit.title}}** xuất hiện và không có gì được lưu; việc cập nhật một tệp mà không làm nó lớn hơn vẫn được phép, và xóa tệp giải phóng dung lượng của gói. Con số này cộng tất cả tệp của bạn trên đám mây và văn bản của các tài liệu chưa lưu, được giữ để bạn tiếp tục trên máy tính khác. Giá trị thay đổi theo mỗi lần lưu hoặc xóa. Một tệp đám mây được mở mà không có thay đổi không chiếm thêm dung lượng; chỉ văn bản chưa lưu được giữ.

Nếu cùng một tài liệu được thay đổi trên hai máy tính trước khi chúng đồng bộ, mỗi máy tính giữ văn bản của riêng nó, và phiên bản kia mở trong một tab mới với "(conflict – other computer)" trong tên, để không có gì bị mất.

## 15. Ngôn ngữ

![Menu con Tùy chọn → Ngôn ngữ của Meu Editor de Arquivos](img/s08-language-menu.png)

Ứng dụng có sẵn bằng **tiếng Đức, tiếng Tây Ban Nha, tiếng Pháp, tiếng Anh, tiếng Bồ Đào Nha (Brazil) và tiếng Bồ Đào Nha (Bồ Đào Nha)**. Ứng dụng mở bằng ngôn ngữ của hệ thống; nếu không có bản dịch, nó mở bằng tiếng Anh. Để chuyển đổi, dùng **{{menu.preferences}} → {{menu.prefs.language}}**: các ngôn ngữ được liệt kê theo thứ tự bảng chữ cái và ngôn ngữ hiện tại được đánh dấu. Thay đổi có hiệu lực ngay lập tức và được ghi nhớ cho lần sau. Hướng dẫn này mở bằng ngôn ngữ đang dùng.

### Cài đặt một ngôn ngữ mới

![Cửa sổ Ngôn ngữ](img/s70-languages.png)

Các ngôn ngữ khác có thể được tải xuống từ trang web của ứng dụng. Trong **{{menu.preferences}} → {{menu.prefs.language}} → {{menu.prefs.installLanguage}}**, cửa sổ **{{languages.title}}** liệt kê các ngôn ngữ đã cài và những ngôn ngữ có trên trang web. **{{languages.install}}** tải gói xuống, kiểm tra tính toàn vẹn và chuyển giao diện sang ngôn ngữ mới; **{{languages.update}}** xuất hiện khi trang web có phiên bản mới hơn. Mỗi gói chứa các văn bản giao diện và hướng dẫn đã dịch. **{{languages.uninstall}}** gỡ gói; nếu nó đang được dùng, ứng dụng quay về ngôn ngữ của hệ thống hoặc, nếu không có bản dịch cho ngôn ngữ đó, quay về tiếng Anh. Các văn bản thiếu trong một gói xuất hiện bằng ngôn ngữ cơ sở của nó (thường là tiếng Anh).

## 16. Tùy chọn

![Menu Tùy chọn](img/s28-menu-preferences.png)

Menu **{{menu.preferences}}** tập hợp các cài đặt của ứng dụng và tài khoản đám mây. Mọi thay đổi có hiệu lực ngay lập tức và được giữ cho lần sau.

### Tùy chọn

![Cửa sổ Tùy chọn](img/s29-preferences.png)

Trong **{{menu.preferences}} → {{menu.prefs.preferences}}**:

- **{{prefs.language}}:** ngôn ngữ của ứng dụng (giống như **{{menu.preferences}} → {{menu.prefs.language}}**).
- **{{prefs.statusBar}}:** đánh dấu **{{prefs.statusBar.hide}}** để ẩn thanh trạng thái (giống như **{{menu.view}} → {{menu.view.statusBar}}**).
- **{{prefs.iconColor}}:** màu của các biểu tượng trên thanh công cụ.
- **{{prefs.dir}}:** thư mục nơi các cửa sổ Mở và Lưu bắt đầu. **{{prefs.dir.document}}** dùng thư mục của tài liệu hiện tại; **{{prefs.dir.remember}}** quay về thư mục đã dùng lần cuối; **{{prefs.dir.custom}}** luôn dùng thư mục được chọn bằng **{{prefs.dir.choose}}**.
- **{{prefs.recent}}:** số tệp xuất hiện trong Tệp gần đây (0 đến 20).
- **{{prefs.autocomplete}}:** bỏ đánh dấu để trình soạn thảo mã không gợi ý từ cũng không hoàn thành những gì bạn gõ.

### Cài đặt kiểu dáng

![Cửa sổ Cài đặt kiểu dáng](img/s30-styles.png)

Trong **{{menu.preferences}} → {{menu.prefs.styles}}**, bạn chọn màu chữ và màu nền của trình soạn thảo (48 màu, hoặc **{{styles.default}}** để theo giao diện sáng hoặc tối), phông chữ (những phông được cài trên máy tính), cỡ chữ (8 đến 28) và màu của các tab: chưa chọn và đã chọn. Hộp mẫu hiển thị kết quả. **{{styles.reset}}** đưa mọi thứ về như cũ.

### Trình ánh xạ phím tắt

![Cửa sổ Trình ánh xạ phím tắt](img/s31-keymap.png)

**{{menu.preferences}} → {{menu.prefs.keymap}}** liệt kê mọi lệnh có thể có phím tắt, bao gồm cả những lệnh chưa có.

1. Tìm lệnh theo tên hoặc theo phím tắt trong ô tìm kiếm.
2. Nhấp vào phím tắt (hoặc **{{keymap.none}}**) và nhấn các phím mới. **Esc** hủy.
3. Nếu các phím đó đã thuộc về một lệnh khác, ứng dụng cảnh báo bạn: **{{keymap.replace}}** chuyển phím tắt sang lệnh này.

Nút **×** xóa phím tắt và mũi tên tròn khôi phục phím tắt mặc định. **{{keymap.resetAll}}** hoàn tác mọi thay đổi. Các menu, mẹo trên thanh công cụ và cửa sổ phím tắt luôn hiển thị các phím tắt đang dùng.

## 17. Phím tắt

![Cửa sổ Phím tắt](img/s14-shortcuts.png)

Để xem danh sách trong ứng dụng, mở **{{menu.help}} → {{menu.help.shortcuts}}**; để thay đổi một phím tắt, dùng **{{menu.preferences}} → {{menu.prefs.keymap}}**. Các phím tắt mặc định:

{{shortcuts}}

## 18. Câu hỏi thường gặp

**Tôi đã đóng ứng dụng mà không lưu. Tôi có mất văn bản không?**
Không. Văn bản chưa lưu được giữ tự động và trở lại khi bạn mở lại ứng dụng.

**Tại sao Markdown mở ra ở dạng đã định dạng và tôi không gõ được?**
Đó là chế độ đọc. Nhấp **{{toolbar.editText}}** (hoặc Ctrl+Shift+E) để chỉnh sửa.

**JSON của tôi hiển thị lỗi, nhưng nó mở được trong chương trình khác.**
Trình xem tuân theo chuẩn JSON nghiêm ngặt: nó không chấp nhận dấu phẩy thừa ở cuối, chú thích hay dấu nháy đơn. Dùng nút lỗi để đi thẳng đến vấn đề.

**Tệp lớn và không mở được.**
Giới hạn là 50 MB cho mỗi tệp.

**Tôi không thể đăng nhập hoặc lưu lên đám mây.**
Kiểm tra địa chỉ máy chủ và kết nối internet của bạn. Nếu thông báo cho biết phiên đã hết hạn, hãy đăng nhập lại.

**Làm thế nào để xem phiên bản của ứng dụng?**
Trong **{{menu.help}} → {{menu.help.about}}**.

## 19. Giới thiệu và hỗ trợ

![Cửa sổ Giới thiệu](img/s15-about.png)

![Menu Trợ giúp](img/s19-menu-help.png)

**Meu Editor de Arquivos** được phát triển bởi Diego Mendes Rodrigues. Mục **{{menu.help.support}}** trong menu Trợ giúp chưa khả dụng trong phiên bản này.
