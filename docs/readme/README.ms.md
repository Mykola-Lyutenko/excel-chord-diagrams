# Excel Chord Diagrams

**[Українська (головна)](../../README.md)** | **[English](README.en.md)** | **Bahasa Melayu** | [Semua 85 bahasa](../../README.md)

Tambahan Microsoft Excel yang menukar notasi kord, progresi dan tanda bentuk muzik kepada **rajah kord yang terbenam terus di dalam sel** — lengkap dengan **Vector PDF Studio 100% Vektor Berbilang Julat** kendiri (sifar rasterisasi, sifar artifak JPEG, tanpa bahagian belakang), **85 bahasa antara muka** dan **kemas kini automatik**.

---

## Ciri-ciri

- **Terbenam terus di dalam sel**: rajah menggantikan teks terus di dalam sel (`LocalImage` / *Place in Cell*) dengan sandaran OOXML automatik.
- **Dua hala Notasi ⇄ Rajah**: teks asal, voicing dipilih, kunci, alat muzik dan penalaan disimpan dalam `altText` imej — kembalikan kepada teks, transpos rajah secara langsung atau tukar voicing pada bila-bila masa.
- **15 alat muzik + penalaan tersuai**: gitar 6/7/8 tali, guitalele, ukulele, mandolin, banjo 4/5 tali, bes 4/5 tali, domra, balalaika dan piano 2 oktaf. Sunting mana-mana tali secara berasingan atau anjak keseluruhan penalaan sebanyak ±½ langkah.
- **Pengoptimuman peralihan global (algoritma Viterbi)**: memilih urutan penjarian paling lancar sepanjang progresi (di dalam satu sel dan merentasi sel bersebelahan dalam baris), termasuk kord pembukaan.
- **Nota bes ketat untuk kord slash**: dalam `C/G`, `D/F#`, `Am/F#`, nota bes dijamin menjadi pic paling rendah yang berbunyi.
- **Ulangan, volta, coda dan segno**: tanda vektor tajam (`|:`, `:|`, `:|:`, `x2`, `[1.]`, `[2.]`, `Segno`, `Coda`, `To Coda`, `D.S.`, `D.C.`, `Fine`). Baris dengan tanda atas meluas secara automatik dan kord bersebelahan menerima pelapik atas lut sinar agar semua grid kord kekal sama saiz.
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

---

## Sintaks Notasi

### Kord & Progresi

| Sintaks | Maksud |
| --- | --- |
| `Am`, `C`, `G7`, `Cmaj9`, `Dsus4`, `F#m7b5`, `Bdim7` | Kord tunggal (lalai Antarabangsa `B`/`Bb`; Eropah `H`/`B` dalam Tetapan) |
| `D/F#`, `C/G`, `Cadd9/E`, `Am/G` | Kord slash (nota bes mutlak paling rendah) |
| `Am F C G` atau `\| Am \| F \| C \| G \|` | Progresi dalam satu sel (`\|` melukis garis bar putus-putus) |

### Ulangan, Volta, Coda & Navigasi (Notasi Antarabangsa)

| Sintaks | Tanda Dipaparkan |
| --- | --- |
| `\|:` / `:\|` / `:\|:` | Garis bar ulangan mula / tamat / berganda |
| `:\| x2` / `:\| ×3` / `:\| 4x` | Tamat ulangan dengan bilangan ulangan |
| `[1.]`, `[2.]`, `[1-2.]`, `1. Am7` | Kurungan volta di atas kord |
| `Segno` atau `𝄋` | Tanda Segno |
| `Coda` atau `𝄌` atau `⊕` | Tanda Coda dengan label |
| `To Coda` / `al Coda` / `→ Coda` | Petunjuk lompat ke Coda |
| `D.S.`, `D.S. al Coda`, `D.S. al Fine` | Kembali ke Segno |
| `D.C.`, `D.C. al Coda`, `D.C. al Fine`, `Fine` | Kembali ke permulaan dan penamat |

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
| **Papan Kekunci** | Piano / Synth (papan kekunci 2 oktaf dengan songsangan dan panduan suara) |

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
git tag v1.1.0
git push origin v1.1.0
```

---

## Lesen

Kod: [MIT License](../../LICENSE).
Fon PDF terbenam (`Liberation Sans`): [SIL Open Font License 1.1](../../assets/fonts/OFL.txt).
