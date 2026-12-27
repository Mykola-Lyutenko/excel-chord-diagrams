# Excel Chord Diagrams

**[Українська (головна)](../../README.md)** | **[English](README.en.md)** | **Bahasa Melayu** | [Semua 85 bahasa](../../README.md)

Tambahan Microsoft Excel yang menukar notasi kord, progresi dan tanda bentuk muzik kepada **rajah kord yang terbenam terus di dalam sel** — lengkap dengan **Vector PDF Studio 100% Vektor Berbilang Julat** kendiri (sifar rasterisasi, sifar artifak JPEG, tanpa bahagian belakang), **tab Audio** terbina dalam untuk main balik realistik dan eksport **WAV / MP3 / MIDI**, **85 bahasa antara muka** dan **kemas kini automatik**.

---

## Ciri-ciri

- **Terbenam terus di dalam sel**: rajah menggantikan teks terus di dalam sel (`LocalImage` / *Place in Cell*) dengan sandaran OOXML automatik.
- **Dua hala Notasi ⇄ Rajah**: teks asal, voicing dipilih, kunci, alat muzik dan penalaan disimpan dalam `altText` imej — kembalikan kepada teks, transpos rajah secara langsung atau tukar voicing pada bila-bila masa.
- **15 alat muzik + penalaan tersuai**: gitar 6/7/8 tali, guitalele, ukulele, mandolin, banjo 4/5 tali, bes 4/5 tali, domra, balalaika dan piano 2 oktaf. Sunting mana-mana tali secara berasingan atau anjak keseluruhan penalaan sebanyak ±½ langkah.
- **Pengoptimuman peralihan global (algoritma Viterbi)**: memilih urutan penjarian paling lancar merentasi keseluruhan julat yang dipilih mengikut arah bacaan bahasa antara muka yang aktif (LTR / RTL), termasuk kord pembukaan.
- **Ibu jari (`0`) pada tali ke-6**: cengkaman ibu jari di atas leher pada tali ke-6 secara pilihan (didayakan secara lalai) untuk voicing gitar 6 tali yang ergonomik (cth. `D/F#`: `6→0`, `5–4` terbuka, `3→1`, `2→3`, `1→2`).
- **Nota bes ketat untuk kord slash**: dalam `C/G`, `D/F#`, `Am/F#`, nota bes dijamin menjadi pic paling rendah yang berbunyi.
- **Ulangan, volta, coda dan segno**: tanda vektor tajam (`|:`, `:|`, `:|:`, `x2`, `[1.]`, `[2.]`, `[1-2.]`, `[3.]`, `Segno`, `Coda`, `To Coda`, `D.S.`, `D.S. con rep.`, `D.C.`, `D.C. con rep.`, `Fine`). Baris dengan tanda atas meluas secara automatik dan kord bersebelahan menerima pelapik atas lut sinar agar semua grid kord kekal sama saiz.
- **Main balik & eksport audio (tab Audio)**: memainkan sel Excel yang dipilih (`1 cell = 1 measure`) dengan mematuhi semua ulangan dan lompatan, dengan 10 bank sampel studio `48 kHz` terbina dalam, gaya permainan alat muzik bertali (*strum*, *fingerpicking*, *single hit*, *arpeggio*), gaya piano (*chord*, *arpeggio*, *broken chord* sekali atau berulang), tanda masa & tempoh kord boleh laras, 3 mod kadar sampel serta eksport luar talian ke **WAV (`16-bit` / `24-bit`)**, **MP3** dan **MIDI**.
- **Vector PDF Studio 100% Vektor Berbilang Julat**: pralihat langsung halaman demi halaman, 0% hingar raster/JPEG, tambah **berbilang julat Excel** pada helaian sama atau berasingan, **jajarkan julat relatif antara satu sama lain** atau jidar halaman, semua format ISO / US / ANSI / ARCH, saiz helaian padan pilihan, format tersuai & gabungan, jidar 4 sisi dan sempadan sel.
- **85 bahasa antara muka**: ikut **bahasa Excel**, **bahasa OS** secara automatik atau pilih secara **manual** (sandaran bahasa Inggeris automatik untuk bahasa tidak disokong).
- **Kemas kini automatik**: menyemak `version.json` di latar belakang dan memasang kemas kini dengan satu klik (atau memaut ke pemasang terkini apabila manifest berubah).
- **Buat Asal terbina dalam**: sejarah 15 langkah yang memulihkan kandungan sel, ketinggian baris dan lebar lajur.

---

## Pemasangan

Muat turun pemasang untuk OS anda daripada [**GitHub Releases**](https://github.com/Mykola-Lyutenko/excel-chord-diagrams/releases/latest).
Tiada Node.js, pelayan setempat atau hak pentadbir diperlukan.

### Windows (Excel Desktop)

1. Muat turun **`ExcelChordDiagrams-Setup-win.exe`**.
2. Jalankan pemasang (jika Windows SmartScreen memberi amaran tentang fail tidak ditandatangani: *More info → Run anyway*).
3. Mulakan semula Microsoft Excel.
4. Klik **Chord Diagrams** pada tab **Home** (atau *Insert → Add-ins → Developer Add-ins*).

**Nyahpasang**: *Windows Settings → Apps → Excel Chord Diagrams (Excel Add-in) → Uninstall*.

### macOS (Excel Desktop)

1. Muat turun **`ExcelChordDiagrams-Installer-macos.dmg`**.
2. Buka `.dmg`, klik kanan **`Install Excel Chord Diagrams.app`** → **Open**.
3. Mulakan semula Microsoft Excel.
4. Buka **Insert → Add-ins → My Add-ins** (atau **Home → Chord Diagrams**).

**Nyahpasang**: buka `.dmg` dan jalankan **`Uninstall Excel Chord Diagrams.app`** (atau padam `~/Library/Containers/com.microsoft.Excel/Data/Documents/wef/excel-chord-diagrams.xml`) lalu mulakan semula Excel.

### Excel untuk Web / Linux

1. Muat turun **`manifest.xml`** daripada keluaran terkini (atau terus dari `https://mykola-lyutenko.github.io/excel-chord-diagrams/manifest.xml`).
2. Buka buku kerja dalam Excel di web.
3. Pergi ke **Home → Add-ins → More Add-ins → My Add-ins → Upload My Add-in** dan pilih `manifest.xml`.

---

## Mula Pantas

1. Taip kord atau progresi ke dalam sel Excel (satu kord atau beberapa bar bagi setiap sel).
2. Buka anak tetingkap tugas **Chord Diagrams** dan pilih alat muzik serta penalaan anda.
3. Pilih sel atau keseluruhan carta lagu (tajuk biasa seperti `INTRO` atau `VERSE` diabaikan secara automatik) dan klik **Tukar pilihan kepada rajah**.
4. Klik mana-mana sel kord untuk menukar voicing dalam **Pemeriksa Sel**, mentranspos pilihan (`-2`, `-1`, `+1`, `+2`) atau membuka **Vector PDF Studio**.
5. Tukar ke tab **Audio** untuk mendengar julat yang dipilih, memilih iringan petikan (*strumming*), petikan jari (*fingerpicking*) atau piano, melaraskan tanda masa dan tempoh kord setiap sel, serta mengeksport ke **WAV**, **MP3** atau **MIDI**.

---

## Sintaks Notasi

### Kord & Progresi

| Sintaks | Maksud |
| --- | --- |
| `Am`, `C`, `G7`, `Cmaj9`, `Dsus4`, `F#m7b5`, `Bdim7` | Kord tunggal (lalai Antarabangsa `B`/`Bb`; Eropah `H`/`B` dalam Tetapan) |
| `D/F#`, `C/G`, `Cadd9/E`, `Am/G` | Kord slash (nota bes mutlak paling rendah) |
| `Am F C G` atau `\| Am \| F \| C \| G \|` | Progresi dalam satu sel (`\|` melukis garis bar putus-putus) |
| `N.C.` / `%` (atau `𝄎`) | Rehat tanpa kord / ulang bar sebelumnya dalam tab Audio |

### Ulangan, Volta, Coda & Navigasi (Notasi Antarabangsa)

| Sintaks | Tanda Dipaparkan |
| --- | --- |
| `\|:` / `:\|` / `:\|:` | Garis bar ulangan mula / tamat / berganda |
| `:\| x2` / `:\| ×3` / `:\| 4x` | Tamat ulangan dengan bilangan ulangan |
| `[1.]`, `[2.]`, `[1-2.]`, `[3.]`, `1. Am7` | Kurungan volta di atas kord (termasuk berbilang penamat & volta bersarang) |
| `Segno` atau `𝄋` | Tanda Segno |
| `Coda` atau `𝄌` atau `⊕` | Tanda Coda dengan label |
| `To Coda` / `al Coda` / `→ Coda` | Petunjuk lompat ke Coda |
| `D.S.`, `D.S. con rep.`, `D.S. al Coda`, `D.S. al Fine` | Kembali ke Segno (`con rep.` memainkan semula ulangan dalaman semasa kembali) |
| `D.C.`, `D.C. con rep.`, `D.C. al Coda`, `D.C. al Fine`, `Fine` | Kembali ke permulaan (`con rep.` dengan ulangan) dan penamat |

Tanda berfungsi bersama **kord** (`Segno |: Cmaj9 C`, `[1.] Am7`, `G/B :| x2`, `G/B (To Coda)`) dan dalam **sel kendiri** (`Coda`, `D.S. al Coda`, `|:`).

### Contoh Helaian Lagu dalam Excel

| | A | B | C | D |
| --- | --- | --- | --- | --- |
| **1** | `INTRO` | | | |
| **2** | `G` | `D/F#` | `Cadd9/E` | `Dsus4 D` |
| **3** | `VERSES` | | | |
| **4** | `Segno \|: Cmaj9 C` | `Dsus4 D` | `G` | `G/B (To Coda)` |
| **5** | `[1.] Am7` | `C/G` | `D/F#` | `G/B :\| x2` |
| **6** | `[2.] Am7` | `C/G` | `B7sus4/F#` | `B7` |
| **7** | `Coda` | `Em7` | `G/D` | `G Fine` |

---

## Alat Muzik Disokong

| Kategori | Alat Muzik |
| --- | --- |
| **Gitar** | Gitar 6 Tali (Standard, Eb, D, Drop D, Double Drop D, Drop C, DADGAD, Open G/D/E), Gitar Klasik 7 Tali (Open G), Gitar Elektrik 7 Tali, Gitar 8 Tali, Guitalele |
| **Rakyat / Kecil** | Ukulele (High-G, Low-G, D-tuning, Baritone), Mandolin / Domra 4 Tali, Tenor Banjo 4 Tali / Bouzouki, Banjo 5 Tali, Domra 3 Tali, Balalaika 3 Tali |
| **Bes** | Bes 4 Tali, Bes 5 Tali |
| **Papan Kekunci** | Piano / Synth (papan kekunci 2 oktaf terapung berpaut pada `C/F`, voicing 1 tangan sehingga 5 nota dalam julat ke-9, songsangan slash tulen dan panduan suara) |

Tala setiap tali secara individu atau transpos keseluruhan penalaan sebanyak ±½ langkah terus dalam anak tetingkap tugas.

---

## Vector PDF Studio (Berbilang Julat)

Eksport PDF terbina dalam Excel dan *Microsoft Print to PDF* memampatkan semula imej sel menjadi JPEG berkerugian, menghasilkan artifak ketara di sekeliling garisan.
**Vector PDF Studio** menjana **PDF 100% vektor** terus daripada primitif SVG dan fon TrueType terbenam (sifar imej raster, sifar JPEG):

- **Berbilang julat pada satu atau beberapa helaian**:
  - **+ Tambah Pilihan** dan **+ Tambah Helaian** menangkap julat tambahan terus daripada Excel ke halaman PDF semasa atau baharu.
  - Setiap julat mempunyai penjajaran, skala, sempadan, tema dan halaman sasaran tersendiri.
- **Penjajaran relatif antara julat**:
  - Apabila 2+ julat berkongsi satu halaman, sauhkan mana-mana julat relatif kepada julat lain: **di bawah**, **di atas**, **di kanan**, **di kiri** atau **tindih / penjajaran paksi**.
  - Penjajaran paksi silang: **mula**, **tengah**, **hujung** atau **padankan saiz sauh**.
  - Jurang boleh laras, anjakan halus `X / Y` dan tindakan pantas: **Susun menegak**, **Bersebelahan**, **Agih menegak / mendatar**.
- **Format kertas**:
  - **Padankan dengan pilihan** (membungkus semua julat pada halaman + jidar secara automatik)
  - **Semua piawaian ISO**: `A0–A10`, `B0–B10`, `C0–C10`, `RA0–RA4`, `SRA0–SRA4`
  - **Piawaian US**: `US Letter`, `Legal`, `Tabloid/Ledger`, `Half Letter`, `Junior Legal`, `Executive`, `Government Letter`, `Folio`, `ANSI A–E`, `ARCH A–E / E1`
  - **Format tersuai & gabungan**: `mm / cm / in / pt`, helaian berjubin (`A4×3`), helaian bercantum (`A4 + A5`), paksi campuran dan penggantian mengikut halaman
- **Jidar, sempadan & penjajaran**: jidar 4 sisi, penjajaran helaian `3×3` setiap blok, sempadan (tiada / garisan grid halus / sempadan Excel / kedua-duanya).

---

## Main Balik & Eksport Audio (Tab Audio)

Tab **Audio** khusus memainkan sel Excel yang dipilih (kedua-dua rajah yang telah ditukar menggunakan voicing dan penalaan tepat yang disimpan, serta teks kord biasa) dan mengeksport fail audio sepenuhnya di luar talian tanpa bahagian belakang:

- **1 sel = 1 bar, penggayaan setiap sel & perincian bentuk muzik**:
  - **Tempo & Tanda Masa** dan **Gaya Permainan** berfungsi seperti pemformatan sel Excel: ia terpakai pada keseluruhan pilihan, satu sel tunggal, atau mana-mana subset bar (dalam Excel atau pada garis masa melalui klik, `Shift`, `Ctrl`, atau klik tajuk bahagian), dan setiap sel mengekalkan BPM, tanda masa, pembahagian tempoh kord (`3 + 1`, dsb.), serta gaya permainannya sendiri.
  - Membentangkan ulangan (`|: ... :|`, `xN`), volta berbilang penamat dan bersarang (`[1-2.]`, `[1.]`, `[2.] :|`, `[3.]`), `Segno`, `Coda`, `To Coda`, `D.S.` / `D.S. con rep.`, `D.C.` / `D.C. con rep.`, `Fine`, rehat (`N.C.`) dan ulangan bar simile (`%`) secara automatik.
  - Menyokong tanda masa boleh laras (`4/4`, `3/4`, `2/4`, `6/8`, `12/8`, `5/4`, `7/8`, tersuai), tempo (`BPM`), metronom dan penyerlahan bar semasa secara langsung.
- **Gaya permainan alat muzik bertali**:
  - **Strum** — praset terbina dalam dan editor grid langkah (`↓`, `↓s`, `↑`, `✕`, `B`, senyap).
  - **Fingerpicking** — editor matriks peranan tali (`1`, `2`, `3`, `B2`, `B`).
  - **Pukulan** atau **Arpeggio** — dimainkan sekali pada permulaan kord **atau berulang mengikut tempoh irama yang dipilih** (`1/1`, `1/2.`, `1/2`, `1/4.`, `1/4`, `1/8.`, `1/8`, `1/8T`, `1/16`), dengan arah dan masa gulungan yang boleh dilaraskan.
- **Gaya permainan piano**:
  - **Block chord**, **Arpeggio**, atau **Broken chord** (editor matriks suara).
  - Setiap mod dimainkan sama ada **sekali pada permulaan setiap kord** atau **berulang mengikut tempoh irama yang dipilih** (tempoh penuh, setengah, suku, perlapan, bertitik dan triplet).
- **Sampel studio `48 kHz` & kadar sampel boleh laras**:
  - 10 bank sampel studio `48 kHz` terbina dalam (gitar akustik bertali keluli & nilon, gitar elektrik, ukulele, bes, piano besar, piano elektrik, hap/petikan) + pensintesis sandaran tanpa kependaman.
  - **3 mod kadar sampel langsung**: **Auto** (`48 kHz` dengan sandaran automatik kepada kadar sistem pemacu OS), **System**, dan **Manual** (dengan sandaran selamat kepada kadar sistem jika pemacu audio OS menolak kadar yang diminta).
- **Eksport fail audio luar talian**:
  - Eksport satu klik ke **WAV** (`16-bit` / `24-bit PCM` dengan kadar sampel boleh pilih), **MP3** (`128 / 192 / 256 / 320 kbps`), dan **MIDI** (`.mid`).

---

## Bahasa Antara Muka & Kemas Kini Automatik

- **Sumber bahasa** (*Tetapan → Bahasa Antara Muka*):
  - **Ikut bahasa Excel** (lalai), **Ikut bahasa OS** atau **Manual** (85 bahasa).
  - Bahasa Excel/OS yang tidak disokong beralih secara automatik ke **Bahasa Inggeris**.
  - Apabila bahasa Rusia dikesan sebagai bahasa Excel/OS, gesaan menawarkan **Bahasa Ukraine**, **Bahasa Inggeris** atau **bahasa negara pengguna** (jika disokong).
- **Kemas kini automatik** (*Tetapan → Kemas Kini Automatik*):
  - Menyemak `version.json` secara automatik semasa permulaan.
  - Memasang kemas kini web dengan lancar (atau melalui **Kemas kini sekarang**); memaut terus ke pemasang terkini apabila manifest dikemas kini.

---

## Pembangunan Setempat & Keluaran

Memerlukan **Node.js 20+**.

```bash
npm install
npm test              # Jalankan semua ujian Vitest
npm run dev           # Pelayan pembangunan HTTPS setempat di https://localhost:3443
npm run build:pages   # Bina berkas statik GitHub Pages + manifest.xml + version.json
```

### Menerbitkan Keluaran Baharu

1. Naikkan versi dalam `package.json`, komit dan tolak ke `main` — GitHub Pages digunakan secara automatik.
2. Tag dan tolak untuk membina serta melampirkan `ExcelChordDiagrams-Setup-win.exe`, `ExcelChordDiagrams-Installer-macos.dmg`, `manifest.xml` dan `SHA256SUMS.txt` ke **GitHub Releases**:

```bash
git tag v1.4.0
git push origin v1.4.0
```

---

## Lesen

Kod: [MIT License](../../LICENSE).
Fon PDF terbenam (`Liberation Sans`): [SIL Open Font License 1.1](../../assets/fonts/OFL.txt).
Sampel audio studio: CC0 1.0 Public Domain & `jlearman.jRhodes3c` (CC BY 4.0) — lihat [assets/samples/LICENSES.md](../../assets/samples/LICENSES.md).
