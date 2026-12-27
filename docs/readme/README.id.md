# Excel Chord Diagrams

**[Українська (головна)](../../README.md)** | **[English](README.en.md)** | **Bahasa Indonesia** | [Semua 85 bahasa](../../README.md)

Add-in Microsoft Excel yang mengubah notasi akor, progresi, dan tanda bentuk musik menjadi **diagram akor yang tertanam langsung di dalam sel** — dilengkapi **Vector PDF Studio 100% Vektor Multi-Rentang** mandiri (tanpa rasterisasi, tanpa artefak JPEG, tanpa backend), **tab Audio** bawaan untuk pemutaran realistis dan ekspor **WAV / MP3 / MIDI**, **85 bahasa antarmuka**, dan **pembaruan otomatis**.

---

## Fitur

- **Tertanam langsung di dalam sel**: diagram menggantikan teks langsung di dalam sel (`LocalImage` / *Place in Cell*) dengan fallback OOXML otomatis.
- **Dua arah Notasi ⇄ Diagram**: teks asli, voicing terpilih, kunci, instrumen, dan stem disimpan di `altText` gambar — kembalikan ke teks, transposisi diagram secara langsung, atau ganti voicing kapan saja.
- **15 instrumen + stem kustom**: gitar 6/7/8 senar, guitalele, ukulele, mandolin, banjo 4/5 senar, bass 4/5 senar, domra, balalaika, dan piano 2 oktaf. Ubah tiap senar secara terpisah atau geser seluruh stem sebesar ±½ nada.
- **Optimasi transisi global (algoritma Viterbi)**: memilih urutan penjarian paling mulus di seluruh rentang terpilih sesuai arah baca bahasa antarmuka yang aktif (LTR / RTL), termasuk akor pembuka.
- **Ibu jari (`0`) pada senar ke-6**: pegangan ibu jari di atas leher pada senar ke-6 bersifat opsional (aktif secara bawaan) untuk voicing gitar 6 senar yang ergonomis (mis. `D/F#`: `6→0`, `5–4` lepas, `3→1`, `2→3`, `1→2`).
- **Nada bass ketat untuk slash chord**: pada `C/G`, `D/F#`, `Am/F#`, nada bass dijamin menjadi nada terendah yang berbunyi.
- **Tanda ulang, volta, coda, dan segno**: tanda vektor tajam (`|:`, `:|`, `:|:`, `x2`, `[1.]`, `[2.]`, `[1-2.]`, `[3.]`, `Segno`, `Coda`, `To Coda`, `D.S.`, `D.S. con rep.`, `D.C.`, `D.C. con rep.`, `Fine`). Baris bertanda di atas otomatis dipertinggi dan akor sejajar mendapat ruang atas transparan agar ukuran semua kisi akor tetap seragam.
- **Pemutaran & ekspor audio (tab Audio)**: memutar sel Excel terpilih (`1 sel = 1 birama`) mengikuti semua pengulangan dan lompatan, dengan 10 bank sampel studio 48 kHz bawaan, gaya permainan instrumen petik (*strum*, *fingerpicking*, *single hit*, *arpeggio*), gaya piano (*chord*, *arpeggio*, *broken chord* sekali atau berulang), tanda birama & durasi akor yang dapat diatur, 3 mode laju sampel, serta ekspor offline ke **WAV (16/24-bit)**, **MP3**, dan **MIDI**.
- **Vector PDF Studio 100% Vektor Multi-Rentang**: pratinjau langsung halaman demi halaman, 0% noise raster/JPEG, tambahkan **beberapa rentang Excel** pada halaman yang sama atau terpisah, **ratakan rentang relatif terhadap satu sama lain** atau margin halaman, semua format ISO / US / ANSI / ARCH, ukuran halaman sesuai pilihan, format kustom & gabungan, margin 4 sisi, serta batas sel.
- **85 bahasa antarmuka**: mengikuti **bahasa Excel**, **bahasa OS**, atau dipilih **manual** secara otomatis (fallback otomatis ke bahasa Inggris untuk bahasa yang tidak didukung).
- **Pembaruan otomatis**: memeriksa `version.json` di latar belakang dan menerapkan pembaruan dalam satu klik (atau menautkan ke penginstal terbaru saat manifest berubah).
- **Undo bawaan**: riwayat 15 langkah yang memulihkan isi sel, tinggi baris, dan lebar kolom.

---

## Instalasi

Unduh penginstal untuk OS Anda dari [**GitHub Releases**](https://github.com/Mykola-Lyutenko/excel-chord-diagrams/releases/latest).
Tidak memerlukan Node.js, server lokal, atau hak administrator.

### Windows (Excel Desktop)

1. Unduh **`ExcelChordDiagrams-Setup-win.exe`**.
2. Jalankan penginstal (jika Windows SmartScreen menampilkan peringatan file tanpa tanda tangan: *More info → Run anyway*).
3. Mulai ulang Microsoft Excel.
4. Klik **Chord Diagrams** di tab **Home** (atau *Insert → Add-ins → Developer Add-ins*).

**Copot pemasangan**: *Windows Settings → Apps → Excel Chord Diagrams (Excel Add-in) → Uninstall*.

### macOS (Excel Desktop)

1. Unduh **`ExcelChordDiagrams-Installer-macos.dmg`**.
2. Buka `.dmg`, klik kanan **`Install Excel Chord Diagrams.app`** → **Open**.
3. Mulai ulang Microsoft Excel.
4. Buka **Insert → Add-ins → My Add-ins** (atau **Home → Chord Diagrams**).

**Copot pemasangan**: buka `.dmg` lalu jalankan **`Uninstall Excel Chord Diagrams.app`** (atau hapus `~/Library/Containers/com.microsoft.Excel/Data/Documents/wef/excel-chord-diagrams.xml`) dan mulai ulang Excel.

### Excel untuk Web / Linux

1. Unduh **`manifest.xml`** dari rilis terbaru (atau langsung dari `https://mykola-lyutenko.github.io/excel-chord-diagrams/manifest.xml`).
2. Buka buku kerja di Excel web.
3. Pilih **Home → Add-ins → More Add-ins → My Add-ins → Upload My Add-in** lalu pilih `manifest.xml`.

---

## Mulai Cepat

1. Ketik akor atau progresi ke dalam sel Excel (satu akor atau beberapa birama per sel).
2. Buka panel tugas **Chord Diagrams** lalu pilih instrumen dan stem Anda.
3. Pilih sel atau seluruh bagan lagu (judul biasa seperti `INTRO` atau `VERSE` diabaikan otomatis) lalu klik **Konversi pilihan ke diagram**.
4. Klik sel akor mana saja untuk mengganti voicing di **Inspektor Sel**, melakukan transposisi pilihan (`-2`, `-1`, `+1`, `+2`), atau membuka **Vector PDF Studio**.
5. Beralih ke tab **Audio** untuk mendengarkan rentang terpilih, memilih iringan strumming, fingerpicking, atau piano, mengatur tanda birama dan durasi akor per sel, lalu mengekspor ke **WAV**, **MP3**, atau **MIDI**.

---

## Sintaks Notasi

### Akor & Progresi

| Sintaks | Arti |
| --- | --- |
| `Am`, `C`, `G7`, `Cmaj9`, `Dsus4`, `F#m7b5`, `Bdim7` | Akor tunggal (standar Internasional `B`/`Bb`; Eropa `H`/`B` tersedia di Pengaturan) |
| `D/F#`, `C/G`, `Cadd9/E`, `Am/G` | Slash chord (nada bass mutlak paling rendah) |
| `Am F C G` atau `\| Am \| F \| C \| G \|` | Progresi dalam satu sel (`\|` menggambar garis birama putus-putus) |
| `N.C.` / `%` (atau `𝄎`) | Jeda tanpa akor / ulangi birama sebelumnya di tab Audio |

### Tanda Ulang, Volta, Coda & Navigasi (Notasi Internasional)

| Sintaks | Tanda yang Ditampilkan |
| --- | --- |
| `\|:` / `:\|` / `:\|:` | Garis ulang awal / akhir / ganda |
| `:\| x2` / `:\| ×3` / `:\| 4x` | Akhir ulang dengan jumlah pengulangan |
| `[1.]`, `[2.]`, `[1-2.]`, `[3.]`, `1. Am7` | Kurung volta di atas akor (termasuk volta multi-akhiran & bersarang) |
| `Segno` atau `𝄋` | Tanda Segno |
| `Coda` atau `𝄌` atau `⊕` | Tanda Coda dengan label |
| `To Coda` / `al Coda` / `→ Coda` | Petunjuk lompat ke Coda |
| `D.S.`, `D.S. con rep.`, `D.S. al Coda`, `D.S. al Fine` | Kembali ke Segno (`con rep.` memutar ulang pengulangan di dalamnya saat kembali) |
| `D.C.`, `D.C. con rep.`, `D.C. al Coda`, `D.C. al Fine`, `Fine` | Kembali ke awal (`con rep.` dengan pengulangan) dan penutup |

Tanda dapat digunakan **bersama akor** (`Segno |: Cmaj9 C`, `[1.] Am7`, `G/B :| x2`, `G/B (To Coda)`) maupun di **sel tersendiri** (`Coda`, `D.S. al Coda`, `|:`).

### Contoh Lembar Lagu di Excel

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

## Instrumen yang Didukung

| Kategori | Instrumen |
| --- | --- |
| **Gitar** | Gitar 6 Senar (Standard, Eb, D, Drop D, Double Drop D, Drop C, DADGAD, Open G/D/E), Gitar Klasik 7 Senar (Open G), Gitar Elektrik 7 Senar, Gitar 8 Senar, Guitalele |
| **Folk / Kecil** | Ukulele (High-G, Low-G, D-tuning, Baritone), Mandolin / Domra 4 Senar, Tenor Banjo 4 Senar / Bouzouki, Banjo 5 Senar, Domra 3 Senar, Balalaika 3 Senar |
| **Bass** | Bass 4 Senar, Bass 5 Senar |
| **Keyboard** | Piano / Synth (keyboard 2 oktaf mengambang berjangkar `C/F`, voicing satu tangan hingga 5 nada dalam rentang nona, inversi slash sejati, dan voice leading) |

Atur tiap senar atau geser seluruh stem sebesar ±½ nada langsung dari panel tugas.

---

## Vector PDF Studio (Multi-Rentang)

Ekspor PDF bawaan Excel dan *Microsoft Print to PDF* mengompresi ulang gambar sel menjadi JPEG lossy, sehingga memunculkan artefak di sekitar garis.
**Vector PDF Studio** menghasilkan **PDF 100% vektor** langsung dari primitif SVG dan font TrueType tertanam (nol gambar raster, nol JPEG):

- **Multi-rentang dalam satu atau beberapa halaman**:
  - **+ Tambah Pilihan** dan **+ Tambah Lembar** mengambil rentang tambahan langsung dari Excel ke halaman PDF saat ini atau halaman baru.
  - Setiap rentang memiliki perataan, skala, batas, tema, dan halaman tujuan masing-masing.
- **Perataan relatif antar rentang**:
  - Saat 2+ rentang berada di satu halaman, jangkarkan rentang mana pun relatif terhadap rentang lain: **di bawah**, **di atas**, **di kanan**, **di kiri**, atau **tumpang tindih / sejajar sumbu**.
  - Perataan sumbu silang: **awal**, **tengah**, **akhir**, atau **samakan ukuran acuan**.
  - Jarak dapat diatur, geser presisi `X / Y`, serta aksi cepat: **Tumpuk vertikal**, **Berdampingan**, **Sebar vertikal / horizontal**.
- **Format kertas**:
  - **Sesuai pilihan** (membungkus semua rentang di halaman + margin secara otomatis)
  - **Semua standar ISO**: `A0–A10`, `B0–B10`, `C0–C10`, `RA0–RA4`, `SRA0–SRA4`
  - **Standar US**: `US Letter`, `Legal`, `Tabloid/Ledger`, `Half Letter`, `Junior Legal`, `Executive`, `Government Letter`, `Folio`, `ANSI A–E`, `ARCH A–E / E1`
  - **Format kustom & gabungan**: `mm / cm / in / pt`, lembar ubin (`A4×3`), lembar gabungan (`A4 + A5`), sumbu campuran, dan penimpaan per halaman
- **Margin, batas & perataan**: margin 4 sisi, perataan halaman `3×3` per blok, batas sel (tanpa batas / garis kisi halus / batas Excel / keduanya).

---

## Pemutaran & Ekspor Audio (Tab Audio)

Tab **Audio** khusus memutar sel Excel yang dipilih (baik diagram yang telah dikonversi dengan voicing dan stem tersimpan secara persis, maupun teks akor biasa) serta mengekspor berkas audio sepenuhnya secara offline tanpa backend:

- **1 sel = 1 birama, gaya per sel & penguraian bentuk musik**:
  - **Tempo & Tanda Birama** dan **Gaya Permainan** bekerja seperti pemformatan sel Excel: berlaku untuk seluruh pilihan, satu sel, atau subkumpulan birama mana pun (di Excel maupun di linimasa melalui klik, `Shift`, `Ctrl`, atau dengan mengeklik judul bagian), dan setiap sel menyimpan BPM, tanda birama, pembagian durasi akor (`3 + 1`, dll.), serta gaya permainannya sendiri.
  - Menguraikan pengulangan (`|: ... :|`, `xN`), volta multi-akhiran & bersarang (`[1-2.]`, `[1.]`, `[2.] :|`, `[3.]`), `Segno`, `Coda`, `To Coda`, `D.S.` / `D.S. con rep.`, `D.C.` / `D.C. con rep.`, `Fine`, jeda (`N.C.`), dan pengulangan birama simile (`%`) secara otomatis.
  - Mendukung tanda birama yang dapat dikonfigurasi (`4/4`, `3/4`, `2/4`, `6/8`, `12/8`, `5/4`, `7/8`, kustom), tempo (`BPM`), metronom, dan penyorotan birama aktif secara langsung.
- **Gaya permainan instrumen berfret**:
  - **Strum** — preset bawaan dan editor kisi langkah (`↓`, `↓s`, `↑`, `✕`, `B`, mute).
  - **Fingerpicking** — editor matriks peran senar (`1`, `2`, `3`, `B2`, `B`).
  - **Pukul** atau **Arpeggio** — dimainkan sekali di awal akor **atau berulang pada durasi ritmis pilihan** (`1/1`, `1/2.`, `1/2`, `1/4.`, `1/4`, `1/8.`, `1/8`, `1/8T`, `1/16`), dengan arah dan waktu petikan beruntun yang dapat diatur.
- **Gaya permainan piano**:
  - **Block chord**, **Arpeggio**, atau **Broken chord** (editor matriks suara).
  - Setiap mode dimainkan baik **sekali di awal setiap akor** maupun **berulang pada durasi ritmis pilihan** (penuh, setengah, seperempat, seperdelapan, bertitik, dan triplet).
- **Sampel studio 48 kHz & laju sampel yang dapat diatur**:
  - 10 bank sampel studio 48 kHz bawaan (gitar akustik senar baja & nilon, gitar elektrik, ukulele, bass, grand piano, electric piano, harpa/petik) + synthesizer cadangan tanpa latensi.
  - **3 mode laju sampel langsung**: **Auto** (`48 kHz` dengan fallback otomatis ke laju sistem driver OS), **System**, dan **Manual** (dengan fallback aman ke laju sistem jika driver audio OS menolak laju yang diminta).
- **Ekspor berkas audio offline**:
  - Ekspor satu klik ke **WAV** (`16-bit` / `24-bit PCM` dengan laju sampel yang dapat dipilih), **MP3** (`128 / 192 / 256 / 320 kbps`), dan **MIDI** (`.mid`).

---

## Bahasa Antarmuka & Pembaruan Otomatis

- **Sumber bahasa** (*Pengaturan → Bahasa Antarmuka*):
  - **Ikuti bahasa Excel** (bawaan), **Ikuti bahasa OS**, atau **Manual** (85 bahasa).
  - Bahasa Excel/OS yang tidak didukung otomatis kembali ke **Bahasa Inggris**.
  - Saat bahasa Rusia terdeteksi sebagai bahasa Excel/OS, dialog menawarkan pilihan **Bahasa Ukraina**, **Bahasa Inggris**, atau **bahasa negara pengguna** (jika didukung).
- **Pembaruan otomatis** (*Pengaturan → Pembaruan Otomatis*):
  - Memeriksa `version.json` otomatis saat dimulai.
  - Menerapkan pembaruan web dengan mulus (atau melalui **Perbarui sekarang**); menautkan langsung ke penginstal terbaru saat manifest diperbarui.

---

## Pengembangan Lokal & Rilis

Membutuhkan **Node.js 20+**.

```bash
npm install
npm test              # Jalankan semua pengujian Vitest
npm run dev           # Server pengembangan HTTPS lokal di https://localhost:3443
npm run build:pages   # Bangun bundel statis GitHub Pages + manifest.xml + version.json
```

### Menerbitkan Rilis Baru

1. Naikkan versi di `package.json`, commit, lalu push ke `main` — GitHub Pages otomatis diterapkan.
2. Buat tag dan push untuk membangun serta melampirkan `ExcelChordDiagrams-Setup-win.exe`, `ExcelChordDiagrams-Installer-macos.dmg`, `manifest.xml`, dan `SHA256SUMS.txt` ke **GitHub Releases**:

```bash
git tag v1.4.0
git push origin v1.4.0
```

---

## Lisensi

Kode: [MIT License](../../LICENSE).
Font PDF tertanam (`Liberation Sans`): [SIL Open Font License 1.1](../../assets/fonts/OFL.txt).
Sampel audio studio: CC0 1.0 Public Domain & `jlearman.jRhodes3c` (CC BY 4.0) — lihat [assets/samples/LICENSES.md](../../assets/samples/LICENSES.md).
