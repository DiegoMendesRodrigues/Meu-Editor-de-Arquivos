# Meu Editor de Arquivos — Panduan Pengguna

Versi {{version}}

## 1. Selamat datang

**Meu Editor de Arquivos** adalah editor ringan untuk siapa pun yang bekerja dengan teks, catatan, skrip, file konfigurasi, log, dan kode. Aplikasi ini berjalan di Windows 11, Debian 12 dan 13, serta Ubuntu 22.04 atau yang lebih baru, dan **tidak memerlukan koneksi internet** untuk mengedit.

Yang akan Anda temukan di dalamnya:

- tab untuk beberapa file sekaligus, dengan pemulihan otomatis atas apa yang telah Anda ketik;
- Markdown yang terbuka dalam tampilan **terformat**, dengan tombol untuk mengedit teksnya;
- **penampil JSON** tempat Anda dapat membuka dan menutup bagian-bagian file;
- cari dan ganti dalam satu file atau dalam seluruh folder;
- pewarnaan sintaks untuk puluhan bahasa, snippet, dan makro;
- akun pengguna untuk menyimpan file di cloud dan membukanya di komputer lain;
- antarmuka dalam enam bahasa.

## 2. Mengenal tampilan layar

![Layar utama dengan folder terbuka dan dokumen Markdown](img/s01-main.png)

1. **Bilah menu** (di bagian atas): {{menu.file}}, {{menu.edit}}, {{menu.search}}, {{menu.view}}, {{menu.encoding}}, {{menu.language}}, {{menu.tools}}, {{menu.preferences}}, dan {{menu.help}}.
2. **Bilah atas**: tepat di bawah menu, berisi perintah-perintah aplikasi. Secara default berupa **{{menu.view.topBarRibbon}}**, dengan tab; pilihan lainnya adalah bilah **{{menu.view.topBarSimple}}**, yang menampilkan ikon sesuai jenis dokumen yang terbuka (lihat bagian di bawah). Bilah ini dapat disembunyikan di **{{menu.view}} → {{menu.view.toolbar}}**. Di sisi kanan terdapat tombol yang beralih antara tampilan dan pengeditan.
3. **Bilah samping** (di sebelah kiri): di bagian atas, sebuah daftar memilih area aplikasi yang ditampilkan — **{{sidebar.area.files}}** (dokumen terbuka, penjelajah untuk folder yang terbuka dan, jika memiliki akun, cloud), **{{sidebar.area.api}}**, **{{sidebar.area.git}}**, dan **{{sidebar.area.transfer}}** — dan panah di sebelahnya menyembunyikan bilah samping. Saat bilah samping tersembunyi, panah di tepi kiri menampilkannya kembali; **Ctrl+Shift+B** melakukan hal yang sama.
4. **Tab**: setiap dokumen memiliki tabnya sendiri. Titik (●) di samping nama berarti ada perubahan yang belum ditulis ke file. **Ctrl+Tab** berpindah ke tab berikutnya dan **Ctrl+Shift+Tab** kembali ke tab sebelumnya.
5. **Area pengeditan**: tempat Anda membaca dan menulis.
6. **Panel bawah**: menampilkan hasil pencarian di file. Panel ini terbuka sendiri saat Anda menggunakan pencarian.
7. **Bilah status** (di bagian bawah): baris dan kolom kursor, ukuran file, pengodean, jenis akhir baris, dan bahasa dokumen.

### Bilah atas: ribbon atau bilah sederhana

![Ribbon pada tab {{ribbon.tab.home}}, dengan grup pemformatan dokumen Markdown](img/s39-ribbon.png)

**{{menu.view.topBarRibbon}}** menghimpun hampir semua fitur aplikasi dalam tab: **{{ribbon.tab.home}}**, **{{ribbon.tab.insert}}**, **{{ribbon.tab.edit}}**, **{{ribbon.tab.search}}**, **{{ribbon.tab.view}}**, **{{ribbon.tab.data}}**, **{{ribbon.tab.code}}**, dan **{{ribbon.tab.integrations}}**. Setiap tab memiliki grup dengan namanya di bagian bawah; tombol besar adalah yang paling sering digunakan, dan tombol dengan panah membuka sebuah daftar. Arahkan kursor ke tombol untuk melihat nama lengkap dan pintasannya.

Beberapa tab hanya muncul saat sesuai dengan dokumen aktif dan disorot dengan warna biru: **{{ribbon.tab.markdown}}**, **{{ribbon.tab.json}}**, **{{ribbon.tab.csv}}**, **{{ribbon.tab.api}}**, **{{ribbon.tab.hex}}**, **{{ribbon.tab.html}}**, dan **{{ribbon.tab.remote}}** (file yang dibuka dari server Transfer).

![Tab kontekstual {{ribbon.tab.csv}} pada ribbon](img/s40-ribbon-csv.png)

Pada tab **{{ribbon.tab.api}}**, **{{apiRun.send}}**, **{{apiRun.cancel}}**, dan **{{apiRun.code}}** bekerja pada permintaan, koneksi WebSocket, atau panggilan gRPC yang terbuka, seperti Ctrl+Enter dan Esc pada layarnya (pada WebSocket, {{apiRun.send}} menyambungkan dan, setelah tersambung, mengirim pesan; {{apiRun.cancel}} memutuskan koneksi). Menu mengikuti aturan yang sama dengan bilah: apa pun yang tidak tersedia di salah satunya juga tidak tersedia di yang lain.

Beberapa area hanya tersedia jika sesuai dengan dokumen: **{{ribbon.group.html}}** (di {{ribbon.tab.insert}}) hanya di HTML; **{{ribbon.group.align}}** di teks, kode, konfigurasi, SQL, CSV, LaTeX, dan Markdown; di **{{ribbon.group.bookmarks}}**, hanya **{{menu.bookmarks.toggle}}** sampai ada penanda; **{{ribbon.group.symbols}}** hanya di bahasa yang memiliki simbol (fungsi, kelas...); **{{ribbon.group.json}}** dan **{{ribbon.group.xml}}** (di {{ribbon.tab.data}}) hanya di dokumen JSON dan XML, atau di teks yang isinya menyerupai JSON atau XML (file .txt yang diawali dengan { atau [, atau dengan <).

Di jendela yang sempit, ribbon mengecil secara bertahap: tombol kecil kehilangan teksnya, lalu tombol besar menjadi kecil dan, terakhir, grup di sebelah kanan berubah menjadi sebuah tombol dengan daftar perintah. Untuk menghemat ruang, klik dua kali sebuah tab, tekan **Ctrl+F1**, atau gunakan panah di sudut kanan: ribbon diciutkan hingga hanya tersisa tab, dan mengklik sebuah tab membuka panelnya di atas editor. Pilihan Anda akan diingat.

Di **{{menu.view}} → {{menu.view.topBar}}** (atau di **{{menu.preferences}} → {{prefs.title}}**) Anda dapat beralih ke bilah **{{menu.view.topBarSimple}}**: hanya ikon, dalam satu baris. Bilah ini selalu diawali dengan baru, buka, simpan, simpan semua, urungkan, ulangi, cari, dan ganti, diikuti ikon untuk jenis dokumen yang terbuka: pemformatan untuk Markdown, alat JSON, alat CSV, alat kode, XML, HTML, dan seterusnya. Apa pun yang tidak muat di jendela dipindahkan ke tombol **⋯** ({{bar.more}}).

![Bilah sederhana dengan ikon dokumen Markdown](img/s41-simple-bar.png)

Di **{{menu.view}} → {{menu.view.topBar}} → {{menu.view.customizeBar}}** Anda memilih ikon untuk setiap jenis dokumen: pilih jenisnya, tambah atau hapus ikon dengan panah, ubah urutannya, dan tambahkan pemisah. **{{customizeBar.restore}}** mengembalikan ke daftar asli jenis tersebut.

![Jendela {{customizeBar.title}}](img/s42-customize-bar.png)

## 3. Membuat dan membuka file

![Tombol Baru dengan panah yang mencantumkan jenis dokumen](img/s02-new-menu.png)

- **Dokumen baru:** klik **{{toolbar.new}}** atau tekan **Ctrl+N**. Dokumen baru berformat Markdown (.md). Klik **panah di samping tombol** untuk membuat jenis lain: yang paling sering digunakan ada di menu itu sendiri dan yang lainnya di bagian {{newGroup.code}}, {{newGroup.scripts}}, {{newGroup.web}}, dan {{newGroup.data}}. Menu **{{menu.file}}** memiliki opsi yang sama: **{{menu.file.newMd}}**, **{{menu.file.newTxt}}**, dan submenu **Baru - {{newGroup.code}}**, **Baru - {{newGroup.scripts}}**, **Baru - {{newGroup.web}}**, **Baru - {{newGroup.data}}**, dan **Baru - {{newGroup.api}}**.
- **Membuka file:** **{{menu.file}} → {{menu.file.open}}** atau **Ctrl+O**. Anda dapat memilih beberapa file sekaligus. Batasnya 50 MB per file.
- **Membuka folder:** **{{menu.file}} → {{menu.file.openFolder}}** atau **Ctrl+Shift+K**. Folder muncul di penjelajah pada bilah samping, dan satu klik pada file akan membukanya. Gunakan **{{menu.file.closeFolder}}** untuk menutupnya.
- **File terbaru:** **{{menu.file}} → {{menu.file.recent}}**, tepat di bawah **{{menu.file.open}}**, mencantumkan file terakhir yang Anda gunakan (jumlahnya diatur di **{{menu.preferences}} → {{menu.prefs.preferences}}**). Klik salah satunya untuk membukanya lagi; **{{sidebar.clearList}}** mengosongkan daftar.

![Submenu File → File terbaru](img/s36-menu-recent.png)

Jika program lain mengubah file yang sedang Anda buka, aplikasi memuatnya ulang dengan sendirinya. Jika Anda memiliki perubahan sendiri di dokumen itu yang belum disimpan, aplikasi bertanya terlebih dahulu. Jika file dihapus atau dipindahkan, nama tab berubah menjadi merah dan dicoret.

![Menu File](img/s07-menu-file.png)

### Mengatur dari bilah samping

Klik kanan sebuah folder atau file di bilah samping, di komputer atau di cloud:

- **{{sidebar.rename}}** (folder dan file): membuka jendela **{{rename.folderTitle}}** atau **{{rename.fileTitle}}** dengan nama saat ini. Ketik nama baru dan klik **{{rename.submit}}**. Nama tidak boleh kosong atau mengandung `\ / : * ? " < > |`. Tab terbuka dari file tersebut, atau dari file di dalam folder, beralih ke nama baru.
- **{{sidebar.folderColor}}** (folder): membuka jendela **{{folderColor.title}}** dengan dua belas warna, dengan warna saat ini terpilih. Pilih warna lain dan klik **{{folderColor.submit}}**. Warna disimpan di komputer ini.
- **{{common.delete}}** (folder): hanya tersedia jika folder kosong.

Folder yang terbuka di penjelajah tidak dapat diganti namanya atau dihapus dari sini.

Setiap file memiliki ikon sesuai jenisnya: dokumen (.md, .txt, .tex), log, pemrograman, skrip, web, data, dan konfigurasi (bagian yang sama dengan tombol **+**) serta ikon umum untuk sisanya.

Bilah samping menampilkan satu area aplikasi dalam satu waktu: pilih di daftar di bagian atas (**{{sidebar.area.files}}**, **{{sidebar.area.api}}**, **{{sidebar.area.git}}** dan, setelah penggunaan pertama, **{{sidebar.area.transfer}}**). Pilihan Anda disimpan di komputer ini, dan perintah **{{menu.tools}}** (Klien API, Git, Transfer) mengganti area untuk Anda. Bagian-bagian dari setiap area ({{sidebar.openDocs}}, {{sidebar.explorer}}, bagian Klien API, dan lainnya) memiliki segitiga di sebelah kiri nama: klik segitiga itu, atau namanya, untuk memperluas atau menciutkan bagian. Untuk mengubah urutan, seret nama bagian ke atas atau ke bawah (dengan keyboard, Alt+↑ dan Alt+↓ saat namanya difokuskan). Urutan dan bagian yang diciutkan disimpan di komputer ini. Untuk menghapus sebuah bagian dari bilah samping, klik X di sebelah kanan namanya, atau hapus centangnya di **{{menu.view}} → {{menu.view.sidebarAreas}}**, pada submenu area tersebut; pilih lagi untuk mengembalikannya ke tempat semula.

![Submenu Tampilan → Area bilah samping, dengan bagian-bagian area File](img/s35-sidebar-areas.png)

## 4. Menyimpan dan dokumen sementara

- **{{menu.file.save}}** (**Ctrl+S**) menulis dokumen ke filenya. Untuk dokumen baru, aplikasi meminta nama dan lokasi.
- **{{menu.file.saveAs}}** (**Ctrl+Alt+S**) menulis salinan dengan nama lain atau di tempat lain.
- **{{menu.file.saveAll}}** (**Ctrl+Shift+S**) menulis setiap dokumen yang memiliki perubahan.
- **{{menu.file.reopenClosed}}** (**Ctrl+Shift+T**) membuka kembali file terakhir yang Anda tutup dengan Ctrl+W.

**Anda tidak kehilangan apa yang telah diketik.** Beberapa detik setelah setiap perubahan, aplikasi secara otomatis menyimpan semua dokumen yang terbuka, termasuk yang belum pernah disimpan. Ini berlaku baik Anda menyimpan maupun tidak.

Saat Anda **menutup aplikasi**, aplikasi tidak menanyakan apa pun dan tidak membuang apa pun. Saat Anda membukanya lagi, tab, folder, dan teks yang belum disimpan kembali seperti semula. Simpanlah kapan pun Anda ingin menulis ke file yang sebenarnya.

Saat Anda **menutup tab** yang memiliki perubahan, aplikasi bertanya apakah akan menyimpan, tidak menyimpan, atau membatalkan. Dua catatan: riwayat urungkan (Ctrl+Z) tidak dipertahankan antarsesi, dan pemulihan otomatis menyimpan hingga 100 MB teks yang belum disimpan.

### Mencetak

**{{menu.file}} → {{menu.file.print}}** (**Ctrl+P**) membuka dialog cetak sistem, tempat Anda memilih printer (atau PDF), halaman, orientasi, dan margin. Dokumen Markdown dalam tampilan terformat dicetak terformat, seperti yang tampil di layar; dokumen lain, dan Markdown dalam mode pengeditan teks, dicetak dengan pewarnaan sintaks dan nomor baris. Pencetakan selalu menggunakan tema terang, dengan nama file di bagian atas halaman pertama dan nomor halaman di footer (misalnya, 2 / 5).

### Ekspor

**{{menu.file}} → {{menu.file.export}}** menyimpan dokumen dalam format lain: **{{menu.export.html}}**, **{{menu.export.rtf}}** (terbuka di Word dan LibreOffice), **{{menu.export.pdf}}**, dan **{{menu.export.txt}}**. Di jendelanya, pilih apakah Anda menginginkan **{{export.syntax}}** dan **{{export.lineNumbers}}**; Markdown dalam tampilan terformat diekspor dalam bentuk terformat. **{{menu.export.copyHtml}}** menyalin teks berwarna agar dapat Anda tempel ke email atau dokumen. Ekspor selalu menggunakan tema terang dan tidak memerlukan internet.

## 5. Mengedit teks

![Karakter tak terlihat: spasi, tab, dan akhir baris](img/s11-invisibles.png)

Perintah pengeditan ada di **{{menu.edit}}** dan opsi tampilan ada di **{{menu.view}}**.

- **Urungkan dan ulangi:** Ctrl+Z dan Ctrl+Y.
- **Cari dan ganti** di dokumen: Ctrl+F dan Ctrl+H. Untuk melompat ke sebuah baris, gunakan Ctrl+G.
- **Beberapa kursor:** tahan Ctrl dan klik di mana pun Anda menginginkan kursor tambahan.
- **{{menu.edit.columnSelection}}:** tahan Shift+Ctrl dan seret mouse untuk mengedit beberapa baris di kolom yang sama.
- **Baris:** Ctrl+D menggandakan baris (atau pilihan); Ctrl+L menghapus baris; Ctrl+Shift+↑ dan Ctrl+Shift+↓ (atau Alt+↑ dan Alt+↓) memindahkan baris; Ctrl+Q (atau Ctrl+/) menjadikan baris atau blok sebagai komentar atau membatalkannya; Tab dan Shift+Tab menambah dan mengurangi indentasi.
- **Huruf besar dan kecil:** Ctrl+U mengubah pilihan menjadi huruf kecil dan Ctrl+Shift+U menjadi HURUF BESAR.
- **Ukuran teks:** Ctrl + roda mouse (atau Ctrl++ dan Ctrl+-) memperbesar atau memperkecil teks.
- **{{menu.edit.lines}}:** {{menu.edit.splitLines}} (Ctrl+I, membungkus baris panjang pada kolom ke-80; di Markdown, Ctrl+I tetap untuk huruf miring), {{menu.edit.joinLines}} (Ctrl+J), {{menu.edit.moveLineUp}} (Ctrl+Shift+↑), {{menu.edit.moveLineDown}} (Ctrl+Shift+↓), {{menu.edit.insertLineAbove}} (Ctrl+Alt+Enter), {{menu.edit.insertLineBelow}} (Ctrl+Alt+Shift+Enter), {{menu.edit.sortAsc}} (F9), {{menu.edit.sortDesc}} (Shift+F9), {{menu.edit.removeDuplicates}} (Alt+Shift+D), {{menu.edit.removeEmpty}} (Alt+Shift+L), {{menu.edit.removeEmptyBlank}}, dan {{menu.edit.trimWhitespace}}. Jika tidak ada yang dipilih, penghapusan baris kosong berlaku untuk seluruh dokumen.
- **{{menu.edit.indentation}}:** {{menu.edit.indentSpaces}} dan ukuran tab (2, 4, atau 8 kolom).
- **{{menu.view.invisibles}} (Alt+Shift+V):** menampilkan spasi (·), tab (→), dan akhir setiap baris (¶). Sangat berguna untuk menemukan spasi yang tersasar.
- **{{menu.view.wordWrap}}** (Alt+Z) dan **{{menu.view.foldAll}} / {{menu.view.unfoldAll}}** membantu Anda membaca file yang panjang.
- **{{menu.view.toolbar}}**, **{{menu.view.statusBar}}**, dan **{{menu.view.minimap}}** menampilkan atau menyembunyikan bilah alat, bilah status, dan peta mini (tampilan dokumen yang diperkecil di sebelah kanan editor). Pilihan Anda dipertahankan.
- **Ukuran font:** Ctrl++ memperbesar, Ctrl+- memperkecil, dan Ctrl+0 mengembalikan ke default.
- **Indentasi:** di **{{menu.edit}}**, pilih antara spasi dan tab serta ukurannya (2, 4, atau 8 kolom).
- **{{menu.view.fullScreen}}** (F11, di **{{menu.view}}**): hanya menampilkan dokumen, memenuhi seluruh layar. Tekan F11 lagi, atau klik tombol di sudut kanan atas, untuk keluar.
- **{{menu.view.toggleTheme}}** (di **{{menu.preferences}}**, tepat di bawah **{{menu.prefs.styles}}**): beralih antara mode terang dan gelap. Sampai Anda memilih, aplikasi mengikuti tema sistem operasi; pilihan Anda diingat untuk lain kali.

Preferensi tampilan Anda diingat untuk lain kali. Teks bawaan editor, seperti kotak cari (Ctrl+F) dan palet perintah (F1), muncul dalam bahasa Inggris.

![Aplikasi dalam mode gelap](img/s22-dark-mode.png)

### Huruf besar/kecil, spasi, dan akhir baris

![Menu Edit dengan submenu Ubah Huruf Menjadi terbuka](img/s20-menu-edit.png)

Di bagian akhir menu **{{menu.edit}}** terdapat tiga submenu:

- **{{menu.edit.eol}}:** mengubah akhir baris dokumen ke format Windows (CRLF), Unix (LF), atau Mac (CR). Konversi menandai dokumen sebagai berubah; cukup simpan agar berlaku.
- **{{menu.edit.case}}:** dengan sebagian teks terpilih, pilih {{menu.edit.caseUpper}} (Ctrl+Shift+U), {{menu.edit.caseLower}} (Ctrl+U), {{menu.edit.caseTitle}} (Alt+U, huruf kapital di awal setiap kata), {{menu.edit.caseSentence}} (Ctrl+Alt+U, hanya huruf pertama setiap kalimat yang dikapitalkan), atau versi "campuran", {{menu.edit.caseTitleBlend}} (Alt+Shift+U) dan {{menu.edit.caseSentenceBlend}} (Ctrl+Alt+Shift+U), yang hanya mengkapitalkan huruf awal dan membiarkan huruf lainnya apa adanya (akronim seperti API tetap dalam huruf kapital).
- **{{menu.edit.spaces}}:** {{menu.edit.trimRight}}, {{menu.edit.trimLeft}}, dan {{menu.edit.trimBoth}} (Alt+Shift+T) berlaku untuk baris tempat kursor berada (atau baris yang dipilih). {{menu.edit.collapseSpaces}} (Alt+Shift+W) mengganti dua spasi berurutan atau lebih dengan satu spasi di seluruh dokumen, tanpa menyentuh indentasi di awal baris.

### MD5, SHA-1, SHA-256, dan SHA-512

![Jendela yang menghasilkan SHA-256 dari sebuah teks](img/s21-hash.png)

Di **{{menu.tools}} → {{menu.tools.hashSubmenu}}**, setiap algoritma memiliki dua opsi:

- **{{menu.tools.hashGenerate}}:** membuka sebuah jendela; ketik atau tempel teks dan hasilnya langsung muncul tepat di bawahnya. **{{hash.copy}}** menaruh hasilnya di clipboard.
- **{{menu.tools.hashSelection}}:** menghitung hasil dari teks yang dipilih di dokumen dan menaruhnya di clipboard, siap ditempel. Pemberitahuan muncul di bilah status.

### Pilihan dan kolom

Di **{{menu.edit}} → {{menu.edit.selectionColumns}}**:

- **{{menu.edit.columnEditor}}** (**Ctrl+Alt+K**) bekerja pada blok persegi panjang yang dipilih (dengan **Alt+Shift** dan mouse, atau **Alt+Shift+C**): menyisipkan atau mengganti teks di setiap baris, menghapus blok, menambahkan awalan atau akhiran, dan menomori baris dengan nilai awal, langkah, dan angka nol di depan.
- **{{menu.edit.splitSelection}}** menaruh satu kursor di setiap baris pilihan; **{{menu.edit.cursorAbove}}** dan **{{menu.edit.cursorBelow}}** menambahkan kursor.
- **{{menu.edit.selectOccurrences}}** dan **{{menu.edit.nextOccurrence}}** memilih kemunculan lain dari kata tersebut, sehingga Anda dapat mengeditnya sekaligus.

### Perataan dan pembatas

**{{menu.edit}} → {{menu.edit.alignment}}** meluruskan baris yang dipilih: **{{menu.align.equals}}** meratakan penugasan (`=`, `+=`, `:=`) tanpa salah mengira sebagai perbandingan; **{{menu.align.separator}}** menggunakan kemunculan pertama dari karakter yang Anda pilih; **{{menu.align.delimiters}}** membuat kolom di setiap kemunculan, seperti tabel; **{{menu.align.left}}**, **{{menu.align.right}}**, dan **{{menu.align.remove}}** melengkapi menu.

Di **{{menu.edit}} → {{menu.edit.brackets}}**, **{{menu.brackets.match}}** melompat antara `(` dan `)`, `[` dan `]`, `{` dan `}`; **{{menu.brackets.selectInside}}** (**Ctrl+Alt+B**) memilih apa yang ada di antaranya; **{{menu.brackets.remove}}** menghapus pasangan terdekat; dan item seperti **{{menu.brackets.wrapParentheses}}** membungkus pilihan. Pembatas di dalam string yang diberi tanda kutip dan di dalam komentar diabaikan.

### Menyisipkan HTML

Di dokumen HTML, PHP, dan templat (Handlebars, Twig, Razor, Liquid), **{{menu.edit}} → {{menu.edit.html}}** membuat tautan, gambar, tabel, daftar, judul, dan elemen lain dalam jendela kecil, sudah diberi indentasi seperti baris saat ini. Teks yang dipilih masuk ke dalam elemen. Alamat `javascript:` dan `vbscript:` ditolak.

### Menampilkan HTML

![Halaman HTML dengan kode di kiri dan pratinjau di kanan](img/s44-html-preview.png)

Dengan dokumen **.html** atau **.htm** aktif, **{{menu.view}} → {{menu.view.htmlPreview}}** (**Ctrl+Shift+V**) menampilkan halaman di samping kode. Pratinjau mengikuti ketikan Anda (**{{htmlPreview.auto}}**, dengan jeda singkat yang dapat Anda atur di **{{menu.preferences}} → {{prefs.title}}**); saat dimatikan, panel menyatakan kapan pratinjau sudah usang dan **{{menu.view.htmlRefresh}}** langsung memperbaruinya. **{{menu.view.htmlSplit}}** beralih antara kode dan halaman berdampingan dengan halaman saja. Perintah yang sama menutup pratinjau.

Halaman berjalan terisolasi dari aplikasi. CSS, gambar, dan font dengan jalur relatif dimuat dari folder dokumen (atau dari folder yang terbuka di Penjelajah yang memuatnya); tidak ada yang di luarnya yang dibaca, dan bilah di bagian bawah panel menghitung sumber daya yang tidak ditemukan atau diblokir. Sumber daya internet diblokir: saat halaman menggunakannya, panel menawarkan **{{htmlPreview.allowRemote}}** (hanya gambar, gaya, font, dan media, dan hanya hingga Anda menutup pratinjau). Dokumen yang belum disimpan hanya menampilkan HTML-nya sendiri.

Secara default, skrip tidak dijalankan. **{{menu.view.htmlInteractive}}** mengaktifkan JavaScript halaman, dengan strip peringatan permanen dan tombol **{{htmlPreview.backToSafe}}**; bahkan dalam kondisi itu halaman tidak dapat menjangkau internet, file Anda, atau aplikasi. Gunakan mode ini hanya dengan halaman yang Anda percaya.

### File besar

![Log 1 juta baris yang dibuka sebagai file besar, dengan pencarian di seluruh file](img/s43-large-file.png)

File hingga **4 GB** terbuka tanpa membuat aplikasi macet:

- **10 hingga 50 MB — {{large.status.light}}:** seluruh dokumen tetap berada di editor dan dapat diedit seperti biasa; peta mini, pelipatan, pemeriksa ejaan, dan tampilan terformat dimatikan agar editor tetap cepat.
- **50 MB hingga 4 GB — {{large.status.large}}:** teks dimuat bagian demi bagian (beberapa MB sekaligus) dan diedit di editor yang sama, dengan pewarnaan sintaks, beberapa kursor, dan pemilihan kolom. Nomor baris adalah nomor baris file. Menggulir melewati bagian yang dimuat, menggunakan tombol panah pada baris pertama atau terakhir, **Ctrl+Home**/**Ctrl+End**, atau bilah posisi di sebelah kanan akan memuat bagian di sebelahnya. Selama file diindeks (bilah status menampilkan kemajuannya), file bersifat hanya-baca.

Dalam file besar, **Ctrl+F** dan **Ctrl+H** membuka bilah **{{large.find.find}}**: berikutnya dan sebelumnya (**Enter**, **Shift+Enter**, **F3**), **{{large.find.all}}** dan **{{large.find.replaceAll}}** menelusuri seluruh file dalam tugas terpisah, dengan kemajuan dan **{{large.op.cancel}}**. **Ctrl+G** menuju baris mana pun. Mengonversi akhir baris, mengubah pengodean, **{{menu.tools.hashSubmenu}} → {{large.hashFile}}**, dan menyimpan juga berlaku untuk seluruh file; **{{menu.edit}} → {{large.undoAll}}** membatalkan penggantian atau konversi. Penyimpanan terlebih dahulu menulis file sementara di folder yang sama dan baru kemudian menggantikan yang asli; jika program lain mengubah file, aplikasi bertanya terlebih dahulu.

Alat yang memerlukan seluruh teks di memori (tampilan terformat, pohon JSON, bandingkan, cetak, ekspor, format, dan kirim ke cloud) tidak tersedia untuk file di atas 50 MB. Perubahan pada file besar tidak disimpan dalam sesi: saat menutup, aplikasi bertanya apakah akan menyimpannya.

### Tampilan heksadesimal

**{{menu.view}} → {{menu.view.hex}}** (**Ctrl+Alt+H**) menampilkan byte file yang tersimpan: offset, nilai heksadesimal, dan karakter ASCII. File besar dibaca sepotong demi sepotong. Ketik di atas nilai untuk mengubahnya (**Tab** beralih antara kolom heksadesimal dan ASCII), cari urutan byte atau teks, dan menuju ke sebuah offset. Perubahan hanya sampai ke disk dengan **{{hex.save}}**; jika program lain mengubah file, aplikasi bertanya terlebih dahulu. **{{hex.backToText}}** kembali ke editor.

### Membandingkan file

![Dua versi file konfigurasi dibandingkan berdampingan](img/s32-compare.png)

Di **{{menu.view}} → {{menu.view.compare}} → {{menu.tools.compare}}**, pilih apa yang ditempatkan di setiap sisi: **{{compare.original}}** di kiri dan **{{compare.modified}}** di kanan. Setiap sisi dapat berupa dokumen yang terbuka (dengan teksnya saat ini, meskipun belum disimpan) atau file dari komputer Anda, dipilih dengan **{{compare.openFile}}**; jika Anda memilih dua file sekaligus, masing-masing masuk ke satu sisi. File yang dipilih tidak membuka tab.

Baris yang dihapus ditampilkan dengan warna merah dan baris yang ditambahkan dengan warna hijau, dengan bagian yang berubah disorot di dalam baris. Di bagian atas, aplikasi menunjukkan berapa banyak perbedaan yang ditemukan (atau bahwa file identik); panah **{{compare.previous}}** dan **{{compare.next}}** berpindah dari satu perbedaan ke perbedaan berikutnya. **{{compare.swap}}** menukar sisi, **{{compare.inline}}** menampilkan semuanya dalam satu panel, dan **{{compare.ignoreWhitespace}}** berhenti menghitung indentasi dan spasi di akhir baris. Perbandingan bersifat hanya-baca: untuk membuat perubahan, edit dokumennya.

**{{menu.view}} → {{menu.view.compare}}** juga memiliki **{{menu.compare.withFile}}**, yang membandingkan dokumen saat ini dengan file di komputer Anda, dan **{{menu.compare.withSaved}}**, yang menampilkan apa yang berubah sejak penyimpanan terakhir. **{{compare.onlyChanges}}** menyembunyikan bagian yang identik. Selama jendela terbuka, **Alt+F5** dan **Alt+Shift+F5** menuju ke perbedaan berikutnya dan sebelumnya.

### Terminal

Di **{{menu.tools}} → {{menu.tools.openTerminal}}** (Ctrl+Shift+Y), sebuah terminal terbuka tepat di bawah dokumen, di folder rumah Anda: PowerShell di Windows dan shell Anda (biasanya bash) di Linux. Ketik perintah dan lihat hasilnya langsung di sana; dokumen tetap terbuka di atas, dan Anda dapat menyeret pembatas di antara keduanya.

- Setiap klik membuka terminal lain di tabnya sendiri (Terminal 1, Terminal 2…). **×** pada tab menutup terminal; perintah `exit` juga melakukannya.
- Dengan teks terpilih di terminal, Ctrl+C menyalinnya; tanpa pilihan, Ctrl+C menghentikan perintah yang sedang berjalan. Ctrl+V menempel.
- Selama kursor berada di terminal, tombol diarahkan ke terminal (Ctrl+W, Ctrl+R…) alih-alih ke pintasan aplikasi.
- Terminal tidak kembali saat Anda membuka aplikasi lagi.

### Konsol SSH/Telnet

Di **{{menu.tools}} → {{menu.tools.sshConsole}}** (Ctrl+Shift+J), sebuah konsol terbuka di bawah dokumen untuk bekerja di server jarak jauh melalui SSH. Klik **{{remote.newConnection}}**, masukkan nama, server, port, dan pengguna, lalu pilih autentikasi: kata sandi, kunci privat (dipilih di komputer, dengan atau tanpa frasa sandi), atau agen SSH. Anda juga dapat melewati proksi HTTP, SOCKS4, atau SOCKS5.

![Konsol SSH dengan sesi terbuka di bawah dokumen](img/s45-ssh-console.png)

- Pada koneksi pertama ke sebuah server, aplikasi menampilkan sidik jari kuncinya dan bertanya apakah Anda memercayainya; jika kuncinya berubah kemudian, koneksi diblokir (mungkin sebuah serangan). Untuk menerima kunci baru dengan sengaja, lupakan identitas lama di **{{menu.remote.settings}}**.
- Tanpa kata sandi tersimpan, kata sandi diminta saat menyambung. Centang opsi ingat untuk menyimpannya di brankas terlindungi milik sistem; jika tidak, kata sandi hanya berada di memori hingga aplikasi ditutup.
- **{{remote.newSession}}** membuka sesi lain di tabnya sendiri; **{{menu.remote.reconnect}}** membuka kembali sesi yang terputus. Menempel beberapa baris meminta konfirmasi sebelum dikirim.
- **{{menu.remote.toggleLog}}** menulis apa yang muncul di layar ke file lokal (mungkin berisi data sensitif, sehingga ada peringatan pada pertama kalinya). Folder dan masa penyimpanannya ada di pengaturan konsol.
- **{{menu.remote.sftp}}** membuat (atau menggunakan kembali) koneksi SFTP di Transfer dengan detail yang sama dan membuka pengelola file server. File yang dibuka melaluinya dikirim ke server saat disimpan (Ctrl+S), setelah memeriksa apakah file tersebut berubah di sana.
- Telnet, yang tidak terenkripsi, dimatikan secara default. Untuk perangkat lama, aktifkan di **{{menu.remote.settings}}** (ada konfirmasi); kata sandi koneksi Telnet tidak pernah disimpan.

### Pemeriksa ejaan

![Kata bergaris bawah dan koreksi yang disarankan](img/s11a-spelling.png)

Di dokumen Markdown, teks (.txt), dan LaTeX, kata-kata yang tidak ada di kamus diberi garis bawah merah. Kode, tautan, alamat, akronim, dan teks di antara tanda backtick tidak diperiksa, dan file log dan CSV dikecualikan.

- Letakkan kursor pada kata dan tekan **Ctrl+.** (atau klik kanan dan pilih **{{spell.suggestions}}**) untuk melihat saran. Pilih salah satu untuk mengganti kata.
- **{{spell.addToDictionary}}** membuat kata tersebut diterima mulai saat itu, di semua bahasa.
- **{{menu.tools}} → {{menu.tools.spellCheck}}** (atau **F7**) mengaktifkan dan menonaktifkan pemeriksaan.
- Pemeriksa menggunakan bahasa antarmuka. Untuk memeriksa dalam bahasa lain, pilih salah satu opsi **{{spell.source}}: Deutsch**, **{{spell.source}}: English**… di **{{menu.tools}} → {{menu.tools.spellSubmenu}}** — tersedia kamus bahasa Jerman, Spanyol, Prancis, Inggris, Portugis Brasil, dan Portugis Eropa. **{{menu.tools.spellAuto}}** kembali mengikuti antarmuka.

Kamus disertakan bersama aplikasi, sehingga pemeriksa bekerja secara luring.

### Asisten AI (Ollama)

**{{ai.title}}** menggunakan model AI yang berjalan di komputer Anda sendiri melalui Ollama (ollama.com): tidak ada yang keluar ke internet. Buka panel dengan **{{menu.tools}} → {{menu.tools.ai}}** atau **Ctrl+Shift+I**. Jika Ollama belum ada di komputer, panel memandu penginstalan: di Windows, **{{ai.install.button}}** mengunduh penginstal resmi, memeriksa tanda tangan digitalnya, dan membuka jendelanya agar Anda menyelesaikannya; di Linux, **{{ai.install.openTerminal}}** mengetikkan perintah resmi di terminal aplikasi agar Anda tinjau dan konfirmasi (memerlukan sudo). Jika Ollama berhenti, gunakan **{{ai.install.start}}**. Lalu pilih model di **{{ai.install.pullTitle}}** dan ikuti pengunduhannya; **{{ai.install.delete}}** membebaskan ruang.

- Pilih model, ketik pertanyaan Anda, dan saksikan jawaban saat dihasilkan; **{{ai.stop}}** menghentikannya dan **{{ai.newChat}}** memulai dari awal.
- **{{ai.quick.label}}** bekerja pada pilihan (atau seluruh dokumen): **{{ai.quick.explain}}**, **{{ai.quick.improve}}**, **{{ai.quick.fix}}**, **{{ai.quick.summarize}}**, **{{ai.quick.translate}}**, **{{ai.quick.document}}**, dan **{{ai.quick.tests}}**.
- Di blok kode pada jawaban, gunakan **{{ai.code.copy}}**, **{{ai.code.insert}}**, atau **{{ai.code.replace}}**.
- Percakapan hanya berada di memori dan hilang saat Anda menutup aplikasi. Secara default, asisten hanya berbicara dengan Ollama di komputer ini.
## 6. Markdown

![Dokumen Markdown dalam mode pengeditan, dengan bilah alat pemformatan](img/s03-markdown-edit.png)

File Markdown (.md) terbuka dalam tampilan **terformat**, dan Anda dapat terus menulis langsung di teks terformat. Bilah alat menerapkan pemformatan pada kursor atau pilihan: judul, daftar berpoin, daftar bernomor, indentasi, **tebal** (Ctrl+B), *miring* (Ctrl+I), ~~coret~~ (Ctrl+Shift+X), tautan, tabel, dan hapus pemformatan. Ctrl+Z dan Ctrl+Y mengurungkan dan mengulangi.

Untuk melihat dan mengedit sumber Markdown, klik **{{toolbar.editText}}** (atau tekan **Ctrl+Shift+E**); untuk kembali ke teks terformat, klik **{{toolbar.preview}}**. Bilah alat pemformatan bekerja di kedua mode.

Saat Anda mengedit teks terformat, Markdown ditulis ulang dalam gaya standar (misalnya, daftar dengan `-`). Dokumen yang berisi HTML bersifat hanya-baca dalam mode ini agar HTML tidak hilang: edit dengan **{{toolbar.editText}}**. Untuk membuka tautan di browser, gunakan Ctrl+klik. Gambar muncul sebagai label dengan namanya, dan alamatnya tetap tersimpan di file.

## 7. File JSON

![File JSON sebagai pohon, dengan satu item terpilih](img/s04-json-tree.png)

File .json terbuka sebagai **pohon**. Klik panah sebuah item untuk membuka atau menutup bagian tersebut. Gunakan **{{menu.view.unfoldAll}}** dan **{{menu.view.foldAll}}** untuk membuka atau menutup semuanya. Saat Anda mengklik sebuah item, bilah menampilkan jalurnya, dan Anda dapat menyalin **{{json.path}}** atau **{{json.value}}**. Daftar yang sangat besar ditampilkan sedikit demi sedikit, dengan tombol untuk menampilkan lebih banyak.

Untuk mengedit, klik **{{toolbar.editText}}**. Dalam mode pengeditan, tombol **{{toolbar.formatJson}}** (Shift+Alt+F) merapikan file.

![Pesan kesalahan untuk JSON yang tidak valid, dengan baris dan kolom](img/s05-json-error.png)

Jika file memiliki kesalahan, aplikasi menjelaskan masalahnya dan menyebutkan baris dan kolomnya. Tombol **{{json.editGoToError}}** membuka editor tepat di lokasi kesalahan.

### Alat JSON dan XML

Di **{{menu.tools}} → {{menu.tools.structured}}**, submenu **JSON** memformat (**Ctrl+Alt+J**), meminifikasi, mengurutkan kunci, memvalidasi (termasuk kunci yang berulang), dan memvalidasi terhadap **JSON Schema** yang dipilih dari dokumen terbuka atau dari disk, tanpa mengunduh apa pun. Submenu ini juga melakukan escape dan unescape teks untuk digunakan di dalam string JSON. Submenu **XML** memformat (**Ctrl+Alt+X**), meminifikasi, memvalidasi, dan memeriksa struktur (elemen akar, jumlah, kedalaman, dan namespace). Entitas eksternal dan DTD tidak pernah diselesaikan. Kesalahan muncul di panel **{{bottom.problems}}** dan digarisbawahi di editor.

### Data tabular (CSV)

![Kueri SQL pada file CSV, dengan hasil yang dikelompokkan](img/s37-csv-query.png)

Di **{{menu.tools}} → {{menu.tools.tabular}}**, **{{menu.csv.validate}}** (**Ctrl+Alt+V**) mendeteksi pembatas, memeriksa bahwa setiap baris memiliki jumlah bidang yang sama, menunjukkan tanda kutip yang tidak ditutup serta header yang kosong atau berulang, dan menyarankan jenis setiap kolom. **{{menu.csv.query}}** mengkueri data dengan SQL (tabelnya bernama `data`) atau dengan membangun kueri pada tab **{{csvQuery.tab.visual}}**: kolom, filter, pengelompokan, pengurutan, dan batas. **Ctrl+Enter** menjalankannya dan **{{csvQuery.toDocument}}** membuka hasilnya di tab baru.

## 8. Klien API

![Klien API dengan permintaan yang terkirim dan respons sebagai pohon](img/s23-api-request.png)

Klien API memungkinkan Anda menguji layanan web (API): Anda membuat permintaan, mengirimnya, dan memeriksa responsnya tanpa meninggalkan editor. Setiap permintaan adalah file **.apireq** yang dapat Anda simpan, salin, dan versikan seperti file lainnya.

### Membukanya

- Tekan **Ctrl+Shift+A**, atau gunakan **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiClient}}**.
- Atau gunakan **{{menu.file}} → Baru - {{newGroup.api}} → .apireq ({{newType.apireq}})**.

Dokumen terbuka di **{{apiClient.builder}}**. Untuk melihat dan mengedit file sebagai teks (JSON), klik **{{toolbar.editText}}**.

### Membangun permintaan

Pilih **{{apiClient.method}}** (GET, POST…) dan ketik alamat di **{{apiClient.url}}**. Detailnya ada di tab:

- **{{apiClient.tab.params}}**: parameter kueri. Apa yang Anda ketik di URL muncul di sini, dan sebaliknya.
- **{{apiClient.tab.auth}}**: cara mengidentifikasi diri Anda ke layanan (lihat di bawah).
- **{{apiClient.tab.headers}}**: header permintaan.
- **{{apiClient.tab.body}}**: konten yang Anda kirim. Di **{{apiClient.body.type}}** Anda memilih JSON, XML, teks, HTML, formulir, formulir dengan file, file biner, GraphQL, SOAP, atau tanpa isi.
- **{{apiClient.tab.settings}}**: batas waktu, pengalihan, proksi, sertifikat, dan **{{apiClient.settings.verifyTls}}**. Matikan pemeriksaan hanya di lingkungan pengujian.

Di bidang mana pun, gunakan <code>&#123;&#123;name&#125;&#125;</code> untuk menyisipkan variabel dari lingkungan aktif.

### Mengirim dan membaca respons

Klik **{{apiClient.send}}** atau tekan **Ctrl+Enter**. Selama permintaan berjalan, **Esc** membatalkannya. Tombol panah di sebelahnya menawarkan **{{apiClient.sendDownload}}**, yang menulis isi langsung ke sebuah file (berguna untuk respons besar atau biner).

Respons menampilkan status, waktu, dan ukuran, dengan tab **{{apiClient.response.tab.body}}**, **{{apiClient.response.tab.headers}}**, **{{apiClient.response.tab.cookies}}**, **{{apiClient.response.tab.tests}}**, dan **{{apiClient.response.tab.timings}}**. Isi dapat ditampilkan sebagai **{{apiClient.response.view.tree}}** (untuk membuka dan menutup bagian JSON), **{{apiClient.response.view.pretty}}**, atau **{{apiClient.response.view.raw}}**. Gunakan **{{apiClient.response.saveResponse}}** untuk menyimpan respons dalam file .apiresp, dan **{{apiClient.response.openBody}}** untuk mengeditnya sebagai dokumen biasa.

### Otorisasi

Di tab **{{apiClient.tab.auth}}**, pilih **{{apiClient.auth.type}}**: API Key, Basic Auth, Bearer Token, OAuth 1.0, atau OAuth 2.0. OAuth 2.0 menawarkan alur **{{apiClient.oauth.flow.authorizationCode}}**, **{{apiClient.oauth.flow.clientCredentials}}**, **{{apiClient.oauth.flow.deviceCode}}**, dan **{{apiClient.oauth.flow.password}}**; klik **{{apiClient.oauth.getToken}}** dan, bila perlu, browser sistem terbuka agar Anda dapat memberi otorisasi akses. Dengan **{{apiClient.auth.inherit}}**, permintaan menggunakan otorisasi yang ditetapkan pada koleksi.

Untuk kata sandi dan token, gunakan variabel rahasia (lihat "Lingkungan dan rahasia"): dengan begitu nilainya tidak pernah ditulis ke file permintaan.

### Pengujian dan ekstraksi

Di tab **{{apiClient.tab.tests}}**:

- **{{apiClient.tests.assertions}}**: aturan yang diperiksa pada setiap pengiriman, seperti "status sama dengan 200", "isi mengandung sebuah teks", atau "JSONPath ada". Hasilnya muncul di tab **{{apiClient.response.tab.tests}}** pada respons.
- **{{apiClient.tests.extractions}}**: simpan nilai dari respons (misalnya token) dalam variabel lingkungan, untuk digunakan pada permintaan berikutnya.

### Lingkungan dan rahasia

![Lingkungan API dengan variabel biasa dan variabel rahasia](img/s24-api-environment.png)

Lingkungan mengelompokkan variabel, seperti alamat server pengujian dan produksi. Gunakan **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiEnvironments}}** untuk membuatnya (file **.apienv**) dan pilih yang aktif di pemilih **{{apiClient.env.select}}**.

- Centang **{{apiClient.env.secret}}** pada variabel yang sensitif. Nilainya dienkripsi di komputer ini dan **tidak masuk ke file .apienv**.
- Centang **{{apiClient.env.production}}** pada lingkungan produksi: aplikasi meminta konfirmasi sebelum mengirim POST, PUT, PATCH, dan DELETE.
- Cookie yang diterima disimpan terpisah untuk setiap lingkungan; lihat atau hapus di **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiCookies}}**.

### Koleksi dan riwayat

Koleksi adalah folder berisi permintaan dan file **.apicol**, yang menyimpan otorisasi dan variabel bersama. Di bilah samping, bagian **{{apiClient.col.section}}** mencantumkan koleksi di folder terbuka Anda; klik kanan untuk membuat permintaan dan folder, **{{apiClient.col.run}}**, **{{apiClient.col.export}}**, **{{apiClient.col.document}}** (menghasilkan dokumentasi koleksi), dan **{{apiClient.col.settings}}**.

**{{apiClient.history.section}}** (juga di **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiHistory}}**) mencantumkan permintaan terakhir yang Anda kirim, dan Anda dapat menghapusnya kapan saja.

### Mengimpor, mengekspor, dan menghasilkan kode

- **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiImport}}** membawa masuk permintaan dari file curl, Postman, OpenAPI/Swagger, Insomnia, HAR, dan .http. Klik **{{apiClient.import.analyze}}** untuk melihat apa yang akan diimpor dan pilih **{{apiClient.import.asCollection}}** atau **{{apiClient.import.openInTabs}}**. Menempel perintah curl ke URL juga menawarkan untuk mengimpornya.
- **{{apiClient.col.export}}** menyimpan koleksi sebagai Postman, OpenAPI, HAR, .http, atau curl. Nilai variabel rahasia tidak pernah diekspor.
- Tombol **{{apiClient.code}}** membuka **{{apiClient.codegen.title}}** dan menampilkan permintaan dalam beberapa bahasa, siap disalin.

### Menjalankan koleksi

Di **{{apiClient.col.run}}**, pilih permintaan, lingkungan, jumlah iterasi, dan jeda di antaranya. File data (CSV atau JSON) mengulang eksekusi dengan nilai dari setiap baris, dan **{{apiClient.runner.stopOnFailure}}** berhenti pada kegagalan pertama. Klik **{{apiClient.runner.start}}**: hasilnya terbuka sebagai laporan (**.apirun**) dengan total, waktu, dan pengujian setiap permintaan. Dengan **{{apiClient.report.export}}**, laporan dapat disimpan sebagai JUnit XML, HTML, atau Markdown.

### GraphQL

Di **{{apiClient.body.type}}**, pilih GraphQL untuk menulis **{{apiClient.graphql.query}}** dan **{{apiClient.graphql.variables}}**. Dengan **{{apiClient.graphql.loadSchema}}**, aplikasi membaca skema server, menampilkan dokumentasi jenis-jenisnya, dan menawarkan pelengkapan otomatis.

Saat operasi yang dipilih adalah **subscription**, tombol **{{apiClient.graphql.subscribe}}** muncul: aplikasi membuka WebSocket (protokol graphql-transport-ws) ke alamat permintaan dan mencantumkan peristiwa yang diterimanya di bawah editor. Klik **{{apiClient.mock.stop}}** untuk mengakhirinya.

### SOAP dan WSDL

Di **{{apiClient.body.type}}**, pilih SOAP, **{{apiClient.soap.version}}** (1.1 atau 1.2), dan SOAPAction; **{{apiClient.soap.template}}** mengisi amplop kosong. Untuk membuat permintaan dari sebuah layanan, gunakan **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiImport}}** dengan file WSDL: setiap operasi menjadi permintaan dengan contoh amplop. Dalam pengujian dan ekstraksi, target XPath membaca respons XML (misalnya, <code>//*[local-name()='Result']</code>).

### WebSocket

Gunakan **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiWebSocket}}** untuk membuat koneksi (file **.apiws**). Ketik **{{apiClient.ws.url}}** (ws:// atau wss://), header, dan subprotokol, lalu klik **{{apiClient.ws.connect}}**. Tulis pesan (teks, JSON, atau biner base64) dan kirim dengan **Ctrl+Enter**. **{{apiClient.ws.log}}** menampilkan pesan yang dikirim dan diterima beserta waktu dan ukurannya; Anda dapat memfilter, menjeda, dan menghapusnya. Gunakan **{{apiClient.ws.saveMessage}}** untuk menyimpan pesan yang sering Anda kirim.

### Server mock

Server mock menjawab menggantikan API yang sebenarnya, dengan respons yang sudah Anda ketahui. Pada respons dari permintaan yang tersimpan, klik **{{apiClient.response.saveExample}}**: aplikasi menyimpan contoh di sebelah permintaan. Lalu klik kanan koleksi dan pilih **{{apiClient.col.mock}}** (atau **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiMock}}**). Rute berasal dari contoh tersimpan atau dari file OpenAPI; atur status dan jeda masing-masing, lalu klik **{{apiClient.mock.start}}**. Server hanya menjawab di komputer ini kecuali Anda mencentang **{{apiClient.mock.lan}}**, dan berhenti dengan sendirinya setelah 8 jam tanpa panggilan.

### gRPC

Gunakan **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiGrpc}}** untuk membuat panggilan (file **.apigrpc**). Masukkan **{{apiClient.grpc.address}}**, centang **{{apiClient.grpc.tls}}** jika server mengharuskannya, dan pilih **{{apiClient.grpc.source}}**: **{{apiClient.grpc.source.reflection}}** atau **{{apiClient.grpc.source.proto}}**. Klik **{{apiClient.grpc.load}}**, pilih layanan dan metode, lalu gunakan **{{apiClient.grpc.useTemplate}}** untuk memulai pesan JSON. Panggilan unary dan server-streaming menggunakan **{{apiClient.grpc.invoke}}**; untuk streaming klien atau dua arah, gunakan **{{apiClient.grpc.start}}**, **{{apiClient.grpc.send}}**, dan **{{apiClient.grpc.end}}**. Pesan, metadata, dan status muncul di daftar peristiwa.

### Monitor

Monitor mengulang eksekusi koleksi setiap beberapa menit dan mengirim notifikasi sistem saat ada yang gagal (dan lagi saat berhasil). Klik kanan koleksi dan pilih **{{apiClient.col.monitor}}** (atau **{{menu.tools}} → {{menu.tools.apiSubmenu}} → {{menu.tools.apiMonitor}}**), atur interval, lingkungan, dan permintaan, lalu simpan. Grafik menampilkan waktu setiap eksekusi, dengan kegagalan berwarna merah; **{{apiClient.monitor.runNow}}** menjalankannya langsung. Monitor hanya berjalan selama aplikasi terbuka dan melanjutkan dengan sendirinya saat Anda membukanya lagi.

### Skrip

Di tab **{{apiClient.tab.tests}}**, di bawah assertion, terdapat dua skrip JavaScript opsional: **{{apiClient.scripts.pre}}** (dapat mengubah URL, header, dan isi) dan **{{apiClient.scripts.post}}** (dapat memeriksa respons dengan <code>test</code> dan <code>expect</code> dan menyimpan nilai dengan <code>env.set</code>). Alias <code>pm</code> menerima dasar-dasar skrip Postman. Skrip berjalan terisolasi, tanpa jaringan, file, atau akses ke komputer, dan dengan batas waktu dan memori; apa yang mereka tulis dengan <code>console.log</code> muncul di blok **{{apiClient.scripts.console}}** pada respons.

Skrip yang tidak Anda tulis sendiri (diimpor atau diterima dari orang lain) tidak berjalan dengan sendirinya: permintaan menampilkan pemberitahuan dengan **{{apiClient.scripts.trustCollection}}**. Kepercayaan hanya berlaku di komputer ini dan dicabut jika skrip berubah.

### AI di Klien API

Di panel respons, **{{ai.api.explain}}** meminta asisten menjelaskan respons dan **{{ai.api.suggestTests}}** menyarankan assertion untuk tab **{{apiClient.tab.tests}}**. Klik kanan koleksi dan pilih **{{ai.api.document}}** untuk menulis dokumentasinya. Header autentikasi dan nilai rahasia tidak dikirim ke model.

Dalam skrip, <code>pm.sendRequest</code> membuat permintaan bantu (misalnya, untuk mengambil token), dengan aturan rahasia yang sama seperti permintaan biasa dan paling banyak 10 per skrip.

### Keamanan

- Setiap permintaan berangkat dari komputer Anda sendiri, melalui aplikasi; tidak ada yang melewati server kami.
- Kata sandi, token, dan nilai rahasia disimpan di brankas sistem operasi (terenkripsi). Jika sistem tidak memiliki brankas, semuanya hanya berada di memori dan hilang saat Anda menutup aplikasi.
- Nilai-nilai ini **tidak pernah** masuk ke file (.apireq, .apienv, .apicol), ekspor, kode yang dihasilkan, log, atau cloud. Riwayat dan cookie juga hanya berada di komputer ini.
- Hanya respons dan laporan tersimpan dari sebuah koleksi yang dapat disinkronkan ke cloud, dan hanya jika Anda mengaktifkan **{{apiClient.col.syncResponses}}**.

## 9. Mencari di file

![Panel pencarian dengan hasil yang dikelompokkan per file](img/s06-search.png)

Buka folder dan pilih **{{menu.search}} → {{menu.search.findInFiles}}** (**Ctrl+Shift+F**). Panel bawah terbuka.

1. Ketik teksnya dan klik **{{search.run}}** (atau tekan Enter).
2. Sempurnakan pencarian dengan tiga tombol di sebelahnya: **{{search.caseSensitive}}**, **{{search.wholeWord}}**, dan **{{search.regex}}**.
3. Untuk membatasi file, tulis filter seperti `*.md, docs/**`.
4. Hasil muncul dikelompokkan per file, dengan baris dan kolom. Klik sebuah hasil untuk membuka file dan memilih kecocokannya.

Untuk mengganti teks, ketik teks baru di bidang penggantian dan klik **{{search.replaceAll}}**. Hapus centang file yang tidak boleh berubah. Aplikasi meminta konfirmasi, karena **penggantian ditulis langsung ke file dan tidak dapat diurungkan dari editor**. File terbuka yang memiliki perubahan belum tersimpan dilewati, sehingga Anda tidak kehilangan pekerjaan.

Pencarian tidak masuk ke folder seperti `node_modules` dan `.git`, juga tidak ke file biner atau file yang lebih besar dari 5 MB. Pencarian menampilkan paling banyak 5.000 kecocokan sekaligus.

### Ganti berganda, Menuju ke, dan simbol

- **{{menu.search.multiReplace}}** (**Ctrl+Shift+H**) menerapkan daftar aturan secara berurutan pada dokumen (atau hanya pada pilihan), masing-masing dengan teks biasa atau ekspresi reguler, pencocokan huruf besar/kecil, dan kata utuh. **{{multiReplace.count}}** menunjukkan berapa banyak penggantian yang akan dilakukan setiap aturan sebelum Anda menggunakan **{{multiReplace.replaceAll}}**, dan satu Ctrl+Z mengurungkan semuanya.
- **{{menu.search.findNext}}** (**F3**) dan **{{menu.search.findPrevious}}** (**Shift+F3**) mengulang pencarian terakhir.
- **{{menu.search.goTo}}** (**Ctrl+Alt+G**) menuju ke baris dan kolom (`120:5`) atau ke posisi karakter.
- Di **{{menu.search.symbols}}**, **{{menu.symbols.find}}** (**Ctrl+T**) mencantumkan fungsi, kelas, dan judul; **{{menu.symbols.definition}}** (**F12**) dan **{{menu.symbols.references}}** (**Shift+F12**) menggunakan editor itu sendiri untuk TypeScript dan JavaScript dan, untuk bahasa lain, dokumen terbuka dan indeks yang dibuat oleh **{{menu.symbols.index}}**.

### Analisis kode dan panel Masalah

![Panel Masalah dengan peringatan dari analisis sebuah CSV](img/s38-problems.png)

**{{menu.tools}} → {{menu.tools.codeAnalysis}} → {{menu.lint.document}}** (**Ctrl+Alt+L**) memeriksa sintaks JSON, XML, dan CSV, diagnostik editor (TypeScript, JavaScript, CSS, dan HTML), spasi di akhir baris, indentasi campuran, dan komentar TODO. **{{menu.lint.project}}** menganalisis setiap file di folder yang terbuka. Hasilnya masuk ke panel **{{bottom.problems}}**, di samping pencarian, dengan filter menurut tingkat keparahan dan menurut teks; klik sebuah item untuk menuju ke sana, atau gunakan **Alt+F8** dan **Alt+Shift+F8**. **{{menu.lint.config}}** mengaktifkan atau menonaktifkan setiap aturan.
## 10. Bahasa, pengodean, dan akhir baris

![Menu Pengodean](img/s09-menu-encoding.png)

- **{{menu.language}}:** aplikasi memilih bahasa dari ekstensi file dan menggunakan warna agar lebih mudah dibaca. Untuk mengubah bahasa sebuah dokumen, buka menu dan pilih bahasa lain.

![Menu Bahasa](img/s10-menu-language.png)

- **{{menu.encoding}}:** lima opsi pertama (**UTF-8**, **{{menu.encoding.utf8bom}}**, **ANSI**, **{{menu.encoding.ucs2be}}**, dan **{{menu.encoding.ucs2le}}**) membaca ulang file dalam pengodean tersebut, untuk memperbaiki huruf beraksen pada file yang dibuka dengan pengodean yang salah; yang bertanda centang adalah pengodean saat ini. File tanpa BOM yang bukan UTF-8 valid terbuka sebagai **ANSI** (Windows-1252). Opsi **Konversi ke** mempertahankan teks dan mengubah pengodean yang dipakai pada penyimpanan berikutnya; karakter yang tidak ada di ANSI menjadi "?" (aplikasi memperingatkan terlebih dahulu). Pilih juga akhir baris **Windows (CRLF)**, **Unix (LF)**, atau **Mac (CR)**. Konversi menandai dokumen sebagai berubah; cukup simpan agar berlaku.
  - **{{menu.encoding.autoFormat}}** (Alt+Shift+F) menghapus spasi ganda dari dokumen (indentasi baris dipertahankan) dan memformatnya dalam gaya standar bahasanya: Python sebagai Python (PEP 8), C dan C++ dalam gaya LLVM, Java dalam gaya Google, C# dalam gaya Microsoft, Go dengan gofmt, serta JavaScript, TypeScript, JSON, CSS, HTML, Markdown, YAML, PHP, dan XML dengan Prettier; Lua, Shell, dan SQL juga. Fitur ini bekerja secara luring. Untuk bahasa tanpa pemformat (Rust, PowerShell, Batch, LaTeX, INI, TOML, dan teks), hanya spasi ganda yang dihapus, dan bilah status menyatakannya. Jika kode memiliki kesalahan sintaks, sebuah jendela menampilkan baris yang salah.
  - Di Python, jika indentasi tidak ada, indentasi diperkirakan: setelah baris yang diakhiri `:` blok dibuka satu tingkat; blok `if`, `for`, `while`, `try`, dan `with` mengambil baris berikutnya; isi `def` berlangsung hingga baris kosong atau `return`. Periksa hasilnya, karena di Python indentasi mengubah apa yang dilakukan program. Tanda kutip tetap seperti yang Anda tulis. Catatan: spasi ganda di dalam string yang diberi tanda kutip juga dihapus. Ctrl+Z membatalkan semuanya sekaligus.
  - **{{menu.encoding.url}}** (Alt+Shift+E) mengodekan teks yang dipilih dalam format alamat web (URL) (`my page` menjadi `my%20page`); jika teks sudah dikodekan, teks didekode. Pada alamat lengkap (`https://…`), pemisah `: / ? & = #` dipertahankan.

Pengodean dan akhir baris saat ini muncul di bilah status.

## 11. Snippet dan makro

![Jendela snippet](img/s12-snippets.png)

**Snippet** adalah potongan teks siap pakai. Buka **{{menu.tools}} → {{menu.tools.snippets}}**. Aplikasi sudah menyertakan beberapa: `data`, `hora`, `codigo`, `tarefa`, `tabela`, `link`, dan `cabecalho`. Untuk menggunakannya, ketik pintasannya di editor dan pilih sarannya (atau tekan Ctrl+Space), atau klik **{{snippets.insert}}** di jendela. Untuk membuat milik Anda sendiri, klik **{{snippets.new}}** dan beri nama, pintasan, dan teksnya. Dalam teks, `$1` dan `${2:default}` menandai tempat kursor berhenti, dan `$0` adalah posisi akhir. Snippet bawaan aplikasi tidak dapat diedit, tetapi Anda dapat menggandakannya.

![Jendela makro](img/s13-macros.png)

**Makro** mengulang urutan yang telah Anda lakukan. Tekan **Ctrl+Shift+R** untuk mulai merekam, ketik atau edit apa pun yang Anda mau, dan tekan **Ctrl+Shift+R** lagi untuk berhenti. Setelah itu, **Ctrl+Shift+M** menjalankan rekaman terakhir. Di **{{menu.tools}} → {{menu.tools.macroSubmenu}} → {{menu.tools.macros}}** Anda memilih berapa kali mengulanginya dan dapat menyimpan makro dengan nama. Yang direkam: teks yang diketik, teks yang ditempel, tombol panah, Home, End, Backspace, Delete, Tab, Enter, dan perintah menu. Klik mouse dan Ctrl+Z tidak direkam.

## 12. Kontrol versi (Git, GitHub, dan GitLab)

![Area kontrol versi dengan file yang berubah dan pesan commit](img/s28-git-panel.png)

Aplikasi bekerja dengan Git yang terpasang di komputer Anda. Buka folder proyek (**{{menu.file}} → {{menu.file.openFolder}}**): jika berupa repositori Git, area **{{sidebar.git}}** pada bilah samping menampilkan cabang saat ini, file yang berubah, dan kolom pesan commit, dan footer menampilkan cabang serta jumlah perubahan (satu klik di sana menampilkan areanya). Semua yang bersifat lokal bekerja tanpa internet, dan aplikasi tidak terus-menerus memeriksa repositori: area diperbarui setelah setiap operasi, saat Anda menyimpan file repositori, atau dengan tombol **{{sidebar.refresh}}**.

![Submenu Alat → Gunakan Git](img/s29-git-menu.png)

### Git

Perintahnya ada di **{{menu.tools}} → {{menu.tools.git}}**:

- **{{menu.git.init}}**, **{{menu.git.clone}}**, dan **{{menu.git.open}}** memulai repositori: di folder yang terbuka (atau yang Anda pilih), dari alamat HTTPS atau SSH, atau di folder yang sudah menjadi repositori.
- Di area **{{sidebar.git}}**, file muncul di bawah **{{git.group.staged}}**, **{{git.group.changes}}**, dan **{{git.group.untracked}}**. Tombol pada setiap baris melakukan stage (+), unstage (−), atau membuang perubahan; satu klik pada nama menampilkan perbedaannya. Membuang selalu meminta konfirmasi, karena tidak dapat diurungkan.
- Tulis pesan dan klik **{{git.action.commit}}** (atau **Ctrl+Enter** di kolomnya). **{{git.amend}}** menggantikan commit terakhir.
- **{{menu.git.branches}}** membuat, berpindah, dan menghapus cabang; **{{menu.git.history}}** menampilkan commit dan perbedaan masing-masing; **{{menu.git.compare}}** membandingkan dua commit, cabang, atau tag.
- **{{menu.git.fetch}}**, **{{menu.git.pull}}**, dan **{{menu.git.push}}** menyinkronkan dengan remote (juga lewat tombol di judul area). Operasi yang lama dapat dibatalkan.
- **{{menu.git.stash}}** menyisihkan perubahan untuk nanti dan **{{menu.git.tags}}** membuat tag (dengan push opsional ke remote).
- Pada konflik merge, area mencantumkan file-filenya: buka file tersebut dan selesaikan bagian yang ditandai, atau pertahankan **{{git.conflicts.ours}}** atau **{{git.conflicts.theirs}}**, tandai sebagai terselesaikan dan commit; **{{git.conflicts.abort}}** membatalkan merge.
- **{{menu.git.settings}}** mengatur nama, e-mail, dan opsi lain untuk repositori atau secara global (konfigurasi global meminta konfirmasi), dan memungkinkan Anda memilih file eksekusi Git lain.

Jika Git tidak terpasang, area menampilkan **{{git.install.title}}**: di Windows, perintah winget diketikkan di terminal aplikasi (atau halaman unduhan resmi terbuka); di Linux, perintah pengelola paket distribusi (apt, dnf, pacman, atau zypper). Perintah tidak dijalankan dengan sendirinya: periksa, tekan Enter, lalu **{{git.install.recheck}}**.

### GitHub

Di **{{menu.tools}} → {{menu.tools.github}}**, **{{menu.github.connect}}** menautkan aplikasi ke akun Anda melalui GitHub App: aplikasi menampilkan sebuah kode, Anda membuka github.com/login/device, masuk, dan mengetikkan kodenya. Kata sandi Anda tidak pernah melewati aplikasi, dan aksesnya disimpan di brankas kata sandi sistem (tanpa brankas, hanya hingga Anda menutup aplikasi). **{{menu.github.disconnect}}** mengakhiri koneksi. Client ID GitHub App ada di **{{menu.github.settings}}**.

Setelah tersambung, menu yang sama menawarkan:

- **{{menu.github.repositories}}**: repositori Anda, untuk di-clone atau dibuka di browser. **{{menu.github.createRepository}}** membuat repositori dan, jika folder yang terbuka adalah repositori tanpa remote, memublikasikan cabang saat ini ke sana.
- **{{menu.github.pullRequests}}** dan **{{menu.github.issues}}** dari repositori yang terbuka: daftar, buat, komentari, tutup, dan buka kembali.
- **{{menu.github.releases}}**: rilis dan file masing-masing. Membuat dan menghapus rilis memerlukan izin tulis pada repositori.
- **{{menu.github.actions}}**: workflow dan eksekusinya; workflow manual dapat dijalankan (dengan konfirmasi).

Pengelola dan administrator repositori juga dapat, di rilis, menggunakan **{{github.installers.title}}**: aplikasi memicu workflow penginstal Windows dan Linux untuk tag yang dipilih, mengikuti eksekusinya, dan memeriksa file checksum. File rilis hanya diganti jika semuanya berhasil; jika gagal, file yang ada tetap di tempatnya.

### GitLab

![Jendela GitLab dengan pipeline sebuah proyek, job-nya, dan log sebuah job](img/s46-gitlab.png)

Di **{{menu.tools}} → {{menu.tools.gitlab}}**, **{{menu.gitlab.connect}}** mencantumkan instans: GitLab.com sudah dikonfigurasi sebelumnya dan **{{gitlab.instance.add}}** menambahkan instans GitLab Self-Managed (nama, alamat https, dan Application ID dari aplikasi OAuth yang dibuat di instans tersebut). Penyambungan menggunakan kode perangkat saat instans menawarkannya, atau halaman otorisasi di browser; token disimpan di brankas kata sandi sistem dan hanya digunakan oleh proses utama (saat clone, token hanya masuk ke header permintaan Git, tidak pernah ke `.git/config`). Alamat http hanya diterima dengan **{{gitlab.instance.allowHttp}}**, di jaringan pengujian.

Setelah tersambung, tab jendela menawarkan:

- **{{menu.gitlab.projects}}**: cari proyek yang dapat Anda akses, untuk di-clone atau memilih proyek bagi tab lainnya (dengan folder terbuka yang remote-nya ada di GitLab, proyek dipilih secara otomatis).
- **{{menu.gitlab.mergeRequests}}** dan **{{menu.gitlab.issues}}**: daftar, buat, komentari, setujui, merge (dengan konfirmasi), tutup, dan buka kembali.
- **{{menu.gitlab.releases}}**: rilis proyek; membuat dan menghapus (dengan konfirmasi) memerlukan izin developer.
- **{{menu.gitlab.pipelines}}**: pipeline, job-nya, dan log sebuah job; coba ulang, batalkan, atau mulai job manual dan jalankan pipeline (dengan konfirmasi).

## 13. Transfer File (FTP, FTPS, dan SFTP)

![Area Transfer File tersambung ke server SFTP, dengan file jarak jauh terbuka untuk diedit](img/s33-transfer-panel.png)

Aplikasi mengunggah dan mengunduh file di server **SFTP** (SSH), **FTPS** (FTP melalui TLS, eksplisit atau implisit), dan **FTP**. Perintahnya ada di **{{menu.tools}} → {{menu.tools.transfer}}**; pada penggunaan pertama, area **{{sidebar.transfer}}** muncul di daftar di bagian atas bilah samping (hapus bagian dengan X dan kembalikan dari **{{menu.view}} → {{menu.view.sidebarAreas}}**). Aplikasi hanya menyambung saat Anda memintanya dan tidak pernah memeriksa server secara berkala.

### Koneksi

**{{menu.transfer.connections}}** mencantumkan koneksi tersimpan; **{{transfer.connections.new}}** membuka formulir: nama, protokol, host, port, nama pengguna, autentikasi (kata sandi atau, untuk SFTP, kunci privat dengan frasa sandi opsional), folder jarak jauh awal, folder lokal default, batas waktu, dan transfer bersamaan. **{{transfer.form.test}}** memeriksa detailnya tanpa menutup jendela.

- Kata sandi dan kunci privat disimpan di penyimpanan kata sandi sistem (dengan **{{transfer.form.remember}}**) atau hanya hingga aplikasi ditutup; keduanya tidak pernah masuk ke file koneksi, cloud, atau log. Tanpa kata sandi tersimpan, aplikasi bertanya saat menyambung.
- **SFTP**: pada koneksi pertama, aplikasi menampilkan sidik jari kunci server dan bertanya apakah Anda memercayainya. Jika kunci berubah kemudian, koneksi diblokir; jika perubahannya sah, gunakan **{{transfer.form.forgetIdentity}}** di formulir.
- **FTPS**: sertifikat divalidasi seperti biasa. Jika tidak tepercaya (misalnya, ditandatangani sendiri), aplikasi menampilkan detail sertifikat dan Anda dapat menerima sertifikat tertentu itu; jika berubah, koneksi diblokir.
- **FTP** tidak memiliki enkripsi: nama pengguna, kata sandi, dan file dikirim dalam bentuk terbuka. Formulir memperingatkan Anda dan, pada koneksi pertama setiap sesi, aplikasi meminta konfirmasi. Pilih SFTP atau FTPS.

**{{menu.transfer.connect}}** menyambung ke koneksi saat ini (atau menampilkan daftar) dan **{{menu.transfer.disconnect}}** mengakhirinya. Koneksi yang menganggur menutup sendiri setelah beberapa menit dan dibuka kembali pada operasi berikutnya.

### Menjelajah, mengunggah, dan mengunduh

Setelah tersambung, area bilah samping menampilkan folder jarak jauh: klik dua kali membuka folder; menu klik kanan memiliki buka untuk diedit, unduh, ganti nama, dan hapus (hapus meminta konfirmasi). Tombol di judul membuat folder dan mengunggah file ke folder yang ditampilkan.

![Pengelola transfer dengan komputer di kiri, server di kanan, dan antrean di bawah](img/s34-transfer-manager.png)

**{{menu.transfer.manager}}** menampilkan **{{transfer.manager.local}}** dan **{{transfer.manager.remote}}** berdampingan: pilih file atau folder (Ctrl+klik untuk beberapa) dan gunakan **{{transfer.manager.send}}** atau **{{transfer.manager.receive}}**. Menu juga memiliki **{{menu.transfer.uploadCurrent}}**, **{{menu.transfer.uploadFiles}}**, dan **{{menu.transfer.downloadFiles}}**, dan menu klik kanan tab memiliki **{{transfer.doc.uploadTo}}** / **{{transfer.doc.uploadToLast}}**.

Transfer masuk ke antrean dengan kemajuan, kecepatan, dan tombol untuk membatalkan masing-masing; membatalkan satu tidak menghentikan yang lain atau penjelajahan. Jika tujuan sudah ada, aplikasi bertanya sebelum menggantinya. Unduhan ditulis ke file sementara dan baru mendapat nama akhirnya saat selesai. **{{menu.transfer.settings}}** mengatur berapa transfer yang berjalan sekaligus, berapa yang sudah selesai tetap ada di daftar, dan setelah berapa menit koneksi yang menganggur ditutup.

### Mengedit file di server

**{{transfer.remote.openEdit}}** (atau klik dua kali pada file) mengunduh salinan kerja dan membukanya di editor; bilah status menampilkan server dan jalur jarak jauhnya. **Menyimpan hanya menulis ke komputer Anda**: bilah status menampilkan **{{transfer.remoteEdit.unpublished}}** hingga Anda menggunakan **{{transfer.doc.publish}}** (di bilah status, menu klik kanan tab atau editor, atau **{{menu.transfer.uploadCurrent}}**). Sebelum memublikasikan, aplikasi memeriksa apakah file berubah di server sejak dibuka; jika ya, Anda memilih antara **{{transfer.conflict.compare}}**, **{{transfer.conflict.download}}**, atau **{{transfer.conflict.overwrite}}**. **{{transfer.doc.refresh}}** dan **{{transfer.doc.compare}}** juga ada di menu klik kanan tab.

## 14. Akun dan file cloud

![Akses pertama: alamat server](img/s16a-account-server.png)

Dengan akun, Anda dapat menyimpan file di cloud dan membukanya di komputer lain. Buka menu **{{menu.preferences}}**.

1. **Alamat server:** pertama kali, masukkan alamat yang diberikan oleh perusahaan atau administrator Anda. Diawali dengan `https://`.
2. **Membuat akun:** klik **{{account.link.register}}**. Aplikasi membuka halaman paket cloud di situs web, dalam bahasa yang sama; pilih paket (Gratuito atau berbayar) dan masukkan email, nama, serta kata sandi minimal 10 karakter. Akun tidak dibuat di dalam aplikasi.

![Layar masuk](img/s16-account-login.png)

3. **Masuk:** gunakan email dan kata sandi Anda. Jika lupa kata sandi, klik **{{account.link.forgot}}**: Anda akan menerima kode melalui email dan dapat memilih kata sandi baru.

![Profil pengguna](img/s18-account-profile.png)

4. **Profil:** di **{{menu.preferences}}**, buka profil Anda untuk mengubah nama, mengganti kata sandi, atau keluar. Saat Anda mengganti kata sandi, komputer Anda yang lain harus masuk lagi.

![Daftar file di cloud](img/s17-cloud-open.png)

5. **Simpan ke cloud:** **{{menu.file}} → {{menu.file.saveCloud}}**. Pilih jalurnya, misalnya `work/minutes.md`.
6. **Buka dari cloud:** **{{menu.file}} → {{menu.file.openCloud}}** (Ctrl+Shift+O). Bagian atas menampilkan berapa banyak file yang Anda simpan, ukuran totalnya, dan batas paket Anda. File diatur menurut folder, seperti di bilah samping, dengan versi, ukuran, dan tanggal modifikasi terakhir dalam warna abu-abu. Klik dua kali sebuah file untuk membukanya; seret file dan folder ke folder lain (atau ke **{{cloud.root}}**), seperti di bilah samping, dan klik kanan untuk **{{sidebar.rename}}**, **{{sidebar.folderColor}}**, atau **{{common.delete}}**. Pada dokumen yang dibuka dari cloud, **Ctrl+S** menyimpan kembali ke cloud.

Jika file telah berubah di cloud sejak sinkronisasi terakhir Anda, aplikasi memperingatkan Anda dan bertanya apakah akan menimpanya. Setiap file dapat berukuran hingga 10 MB. Jika sistem Anda tidak memiliki brankas kredensial, aplikasi memperingatkan bahwa Anda perlu masuk setiap kali membukanya.

Selama Anda masuk, bilah status menampilkan, di sebelah kiri ikon cloud, berapa banyak file yang Anda simpan dan berapa banyak ruang cloud yang Anda gunakan, dalam MB dengan dua angka desimal (misalnya, `Files: 3   Storage: 1.25 MB`). Setiap nilai berubah menjadi oranye pada 90% batas paket Anda dan merah pada 100%. Pada batas file, cloud tidak menerima file baru; pada batas penyimpanan, cloud tidak menerima file baru maupun perubahan yang menambah ruang yang digunakan. Dalam kasus itu pesan **{{cloud.limit.title}}** muncul dan tidak ada yang disimpan; memperbarui file tanpa membuatnya lebih besar tetap diperbolehkan, dan menghapus file membebaskan paket. Nilai ini menjumlahkan semua file Anda di cloud dan teks dokumen yang belum disimpan, yang disimpan agar Anda dapat melanjutkan di komputer lain. Nilainya berubah pada setiap penyimpanan atau penghapusan. File cloud yang dibuka tanpa perubahan tidak memakan ruang tambahan; hanya teks yang belum disimpan yang dipertahankan.

Jika dokumen yang sama diubah di dua komputer sebelum disinkronkan, setiap komputer mempertahankan teksnya sendiri, dan versi yang lain terbuka di tab baru dengan "(conflict – other computer)" pada namanya, sehingga tidak ada yang hilang.

## 15. Bahasa

![Preferensi → submenu bahasa Meu Editor de Arquivos](img/s08-language-menu.png)

Aplikasi tersedia dalam **bahasa Jerman, Spanyol, Prancis, Inggris, Portugis (Brasil), dan Portugis (Portugal)**. Aplikasi terbuka dalam bahasa sistem Anda; jika tidak ada terjemahan, aplikasi terbuka dalam bahasa Inggris. Untuk beralih, gunakan **{{menu.preferences}} → {{menu.prefs.language}}**: bahasa dicantumkan menurut urutan abjad dan yang saat ini dipakai diberi centang. Perubahan berlaku seketika dan diingat untuk lain kali. Panduan ini terbuka dalam bahasa yang sedang digunakan.

### Memasang bahasa baru

![Jendela Bahasa](img/s70-languages.png)

Bahasa lain dapat diunduh dari situs web aplikasi. Di **{{menu.preferences}} → {{menu.prefs.language}} → {{menu.prefs.installLanguage}}**, jendela **{{languages.title}}** mencantumkan bahasa yang terpasang dan yang tersedia di situs web. **{{languages.install}}** mengunduh paket, memeriksa integritasnya, dan mengalihkan antarmuka ke bahasa baru; **{{languages.update}}** muncul saat situs web memiliki versi yang lebih baru. Setiap paket berisi teks antarmuka dan panduan yang diterjemahkan. **{{languages.uninstall}}** menghapus paket; jika sedang digunakan, aplikasi kembali ke bahasa sistem atau, jika tidak ada terjemahannya, ke bahasa Inggris. Teks yang tidak ada dalam sebuah paket muncul dalam bahasa dasarnya (biasanya bahasa Inggris).

## 16. Preferensi

![Menu Preferensi](img/s28-menu-preferences.png)

Menu **{{menu.preferences}}** menghimpun pengaturan aplikasi dan akun cloud. Setiap perubahan langsung berlaku dan diingat untuk lain kali.

### Preferensi

![Jendela Preferensi](img/s29-preferences.png)

Di **{{menu.preferences}} → {{menu.prefs.preferences}}**:

- **{{prefs.language}}:** bahasa aplikasi (sama dengan **{{menu.preferences}} → {{menu.prefs.language}}**).
- **{{prefs.statusBar}}:** centang **{{prefs.statusBar.hide}}** untuk menyembunyikan bilah status (sama dengan **{{menu.view}} → {{menu.view.statusBar}}**).
- **{{prefs.iconColor}}:** warna ikon bilah alat.
- **{{prefs.dir}}:** folder tempat jendela Buka dan Simpan dimulai. **{{prefs.dir.document}}** menggunakan folder dokumen saat ini; **{{prefs.dir.remember}}** kembali ke folder yang terakhir digunakan; **{{prefs.dir.custom}}** selalu menggunakan folder yang dipilih dengan **{{prefs.dir.choose}}**.
- **{{prefs.recent}}:** berapa banyak file yang muncul di File terbaru (0 hingga 20).
- **{{prefs.autocomplete}}:** hapus centangnya agar editor kode tidak menyarankan kata maupun melengkapi apa yang Anda ketik.

### Pengaturan gaya

![Jendela Pengaturan gaya](img/s30-styles.png)

Di **{{menu.preferences}} → {{menu.prefs.styles}}** Anda memilih warna font dan warna latar editor (48 warna, atau **{{styles.default}}** untuk mengikuti tema terang atau gelap), font (yang terpasang di komputer), ukuran font (8 hingga 28), dan warna tab: yang tidak dipilih dan yang dipilih. Kotak contoh menampilkan hasilnya. **{{styles.reset}}** mengembalikan semuanya.

### Pemeta pintasan keyboard

![Jendela Pemeta pintasan keyboard](img/s31-keymap.png)

**{{menu.preferences}} → {{menu.prefs.keymap}}** mencantumkan setiap perintah yang dapat memiliki pintasan, termasuk yang belum memilikinya.

1. Temukan perintah menurut nama atau pintasan di kotak cari.
2. Klik pintasan (atau **{{keymap.none}}**) dan tekan tombol baru. **Esc** membatalkan.
3. Jika tombol itu sudah dimiliki perintah lain, aplikasi memperingatkan Anda: **{{keymap.replace}}** memindahkan pintasan ke perintah ini.

**×** menghapus pintasan dan panah melingkar mengembalikan yang default. **{{keymap.resetAll}}** mengurungkan semua perubahan. Menu, tip bilah alat, dan jendela pintasan selalu menampilkan pintasan yang sedang digunakan.

## 17. Pintasan keyboard

![Jendela Pintasan keyboard](img/s14-shortcuts.png)

Untuk melihat daftarnya di dalam aplikasi, buka **{{menu.help}} → {{menu.help.shortcuts}}**; untuk mengubah pintasan, gunakan **{{menu.preferences}} → {{menu.prefs.keymap}}**. Pintasan default:

{{shortcuts}}

## 18. Pertanyaan yang sering diajukan

**Saya menutup aplikasi tanpa menyimpan. Apakah teks saya hilang?**
Tidak. Teks yang belum disimpan dipertahankan secara otomatis dan kembali saat Anda membuka aplikasi lagi.

**Mengapa Markdown terbuka terformat dan saya tidak bisa mengetik?**
Itu mode baca. Klik **{{toolbar.editText}}** (atau Ctrl+Shift+E) untuk mengedit.

**JSON saya menampilkan kesalahan, tetapi terbuka di program lain.**
Penampil mengikuti standar JSON yang ketat: tidak menerima koma di akhir, komentar, atau tanda kutip tunggal. Gunakan tombol kesalahan untuk langsung menuju masalahnya.

**File besar dan tidak mau terbuka.**
Batasnya 50 MB per file.

**Saya tidak bisa masuk atau menyimpan ke cloud.**
Periksa alamat server dan koneksi internet Anda. Jika pesan menyatakan sesi telah kedaluwarsa, masuk lagi.

**Bagaimana cara melihat versi aplikasi?**
Di **{{menu.help}} → {{menu.help.about}}**.

## 19. Tentang dan dukungan

![Jendela Tentang](img/s15-about.png)

![Menu Bantuan](img/s19-menu-help.png)

**Meu Editor de Arquivos** dikembangkan oleh Diego Mendes Rodrigues. Item **{{menu.help.support}}** di menu Bantuan belum tersedia pada versi ini.
