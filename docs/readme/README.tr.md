# Excel Chord Diagrams

**[Українська (головна)](../../README.md)** | **[English](README.en.md)** | **Türkçe** | [Tüm 85 dil](../../README.md)

Akor notasyonlarını, yürüyüşleri ve müzik formu işaretlerini **doğrudan hücrelerin içine gömülü akor diyagramlarına** dönüştüren bir Microsoft Excel eklentisi — bağımsız **%100 Vektör Çoklu Aralık PDF Stüdyosu** (sıfır rasterleştirme, sıfır JPEG bozulması, sunucu gerektirmez), gerçekçi çalma ve **WAV / MP3 / MIDI** dışa aktarma için yerleşik **Audio sekmesi**, **85 arayüz dili** ve **otomatik güncelleme** özellikleriyle.

---

## Özellikler

- **Doğrudan hücre içine gömülür**: diyagramlar, otomatik OOXML yedek moduyla hücrelerin içindeki metnin yerini alır (`LocalImage` / *Place in Cell*).
- **Çift yönlü Notasyon ⇄ Diyagram**: orijinal metin, seçili pozisyonlar, kilitler, enstrüman ve akort bilgileri görselin `altText` alanında saklanır — istediğiniz zaman metne geri dönün, diyagramları doğrudan transpoze edin veya pozisyonları değiştirin.
- **15 enstrüman + özel akortlar**: 6/7/8 telli gitarlar, gitalele, ukulele, mandolin, 4/5 telli banjo, 4/5 telli bas, domra, balalayka ve 2 oktavlı piyano. Herhangi bir teli tek tek düzenleyin veya tüm akordu ±½ ton kaydırın.
- **Global geçiş optimizasyonu (Viterbi algoritması)**: açılış akoru da dahil olmak üzere, seçili aralığın tamamı boyunca etkin arayüz dilinin okuma yönünde (LTR / RTL) en akıcı parmak dizilimini seçer.
- **6. telde başparmak (`0`)**: ergonomik 6 telli gitar pozisyonları için 6. telde sap üzerinden başparmak tutuşu seçeneği (varsayılan olarak etkindir; örn. `D/F#`: `6→0`, `5–4` açık, `3→1`, `2→3`, `1→2`).
- **Slash akorlar için kesin bas notası**: `C/G`, `D/F#`, `Am/F#` akorlarında bas notasının en pes tınlayan ses olması garanti edilir.
- **Röprizler, voltalar, kodalar ve senyö**: keskin vektör işaretleri (`|:`, `:|`, `:|:`, `x2`, `[1.]`, `[2.]`, `[1-2.]`, `[3.]`, `Segno`, `Coda`, `To Coda`, `D.S.`, `D.S. con rep.`, `D.C.`, `D.C. con rep.`, `Fine`). Üst işaretli satırlar otomatik genişler ve aynı satırdaki diğer akorlar şeffaf üst boşluk alır; böylece tüm akor ızgaraları aynı boyutta kalır.
- **Ses çalma ve dışa aktarma (Audio sekmesi)**: seçili Excel hücrelerini (`1 cell = 1 measure`) tüm tekrar ve atlamalara uyarak çalar; 10 yerleşik `48 kHz` stüdyo örnek bankası, perdeli enstrüman çalma stilleri (*ritim / strum*, *arpej parmak stili / fingerpicking*, *tek vuruş / single hit*, *arpeggio*), piyano stilleri (*akor*, *arpej*, *kırık akor* tek seferlik veya tekrarlı), ayarlanabilir ölçü birimleri ve akor süreleri, 3 örnekleme hızı modu ve **WAV (16/24-bit)**, **MP3** ve **MIDI** formatlarına çevrimdışı dışa aktarma sunar.
- **%100 Vektör Çoklu Aralık PDF Stüdyosu**: sayfa sayfa canlı önizleme, %0 raster/JPEG gürültüsü, aynı sayfaya veya ayrı sayfalara **birden çok Excel aralığı** ekleme, **aralıkları birbirine** veya sayfa kenar boşluklarına **göre hizalama**, tüm ISO / US / ANSI / ARCH formatları, seçime sığdırılan sayfa boyutu, özel ve birleşik formatlar, 4 yönlü kenar boşlukları ve hücre kenarlıkları.
- **85 arayüz dili**: **Excel dilini**, **işletim sistemi dilini** otomatik takip eder veya **manuel** seçilir (desteklenmeyen diller için otomatik İngilizce yedek).
- **Otomatik güncelleme**: arka planda `version.json` dosyasını denetler ve güncellemeleri tek tıkla uygular (veya manifest değiştiğinde en son yükleyiciye bağlantı verir).
- **Yerleşik Geri Al (Undo)**: hücre içeriklerini, satır yüksekliklerini ve sütun genişliklerini geri yükleyen 15 adımlık geçmiş.

---

## Kurulum

İşletim sisteminiz için yükleyiciyi [**GitHub Releases**](https://github.com/Mykola-Lyutenko/excel-chord-diagrams/releases/latest) sayfasından indirin.
Node.js, yerel sunucu veya yönetici izni gerekmez.

### Windows (Masaüstü Excel)

1. **`ExcelChordDiagrams-Setup-win.exe`** dosyasını indirin.
2. Yükleyiciyi çalıştırın (Windows SmartScreen imzasız dosya uyarısı verirse: *More info → Run anyway*).
3. Microsoft Excel'i yeniden başlatın.
4. **Home** sekmesinde **Chord Diagrams** düğmesine tıklayın (veya *Insert → Add-ins → Developer Add-ins*).

**Kaldırma**: *Windows Settings → Apps → Excel Chord Diagrams (Excel Add-in) → Uninstall*.

### macOS (Masaüstü Excel)

1. **`ExcelChordDiagrams-Installer-macos.dmg`** dosyasını indirin.
2. `.dmg` dosyasını açın, **`Install Excel Chord Diagrams.app`** üzerine sağ tıklayın → **Open**.
3. Microsoft Excel'i yeniden başlatın.
4. **Insert → Add-ins → My Add-ins** (veya **Home → Chord Diagrams**) menüsünü açın.

**Kaldırma**: `.dmg` dosyasını açıp **`Uninstall Excel Chord Diagrams.app`** uygulamasını çalıştırın (veya `~/Library/Containers/com.microsoft.Excel/Data/Documents/wef/excel-chord-diagrams.xml` dosyasını silin) ve Excel'i yeniden başlatın.

### Excel for the Web / Linux

1. En son sürümden **`manifest.xml`** dosyasını indirin (veya doğrudan `https://mykola-lyutenko.github.io/excel-chord-diagrams/manifest.xml` adresinden).
2. Web üzerinde Excel'de bir çalışma kitabı açın.
3. **Home → Add-ins → More Add-ins → My Add-ins → Upload My Add-in** yolunu izleyin ve `manifest.xml` dosyasını seçin.

---

## Hızlı Başlangıç

1. Excel hücrelerine akorlar veya yürüyüşler yazın (hücre başına tek akor veya birden çok ölçü).
2. **Chord Diagrams** görev bölmesini açın ve enstrüman ile akordu seçin.
3. Hücreleri veya tüm tabloyu seçin (`INTRO` veya `VERSE` gibi düz başlıklar otomatik yok sayılır) ve **Seçimi diyagramlara dönüştür** düğmesine tıklayın.
4. **Hücre Denetçisi**'nde pozisyon değiştirmek, seçimi transpoze etmek (`-2`, `-1`, `+1`, `+2`) veya **Vektör PDF Stüdyosu**'nu açmak için herhangi bir akor hücresine tıklayın.
5. Seçili aralığı dinlemek, ritim, parmak stili veya piyano eşliği seçmek, ölçü birimi ile hücre başına akor sürelerini ayarlamak ve **WAV**, **MP3** veya **MIDI** olarak dışa aktarmak için **Audio** sekmesine geçin.

---

## Notasyon Söz Dizimi

### Akorlar ve Yürüyüşler

| Söz Dizimi | Anlam |
| --- | --- |
| `Am`, `C`, `G7`, `Cmaj9`, `Dsus4`, `F#m7b5`, `Bdim7` | Tek akor (varsayılan Uluslararası `B`/`Bb`; Ayarlar'da Avrupa `H`/`B`) |
| `D/F#`, `C/G`, `Cadd9/E`, `Am/G` | Slash akor (bas notası kesinlikle en pes ses) |
| `Am F C G` veya `\| Am \| F \| C \| G \|` | Tek hücrede yürüyüş (`\|` kesikli ölçü çizgisi çizer) |
| `N.C.` / `%` (veya `𝄎`) | Audio sekmesinde akorsuz es / önceki ölçüyü tekrarla |

### Röprizler, Voltalar, Kodalar ve Gezinme (Uluslararası Notasyon)

| Söz Dizimi | Çizilen İşaret |
| --- | --- |
| `\|:` / `:\|` / `:\|:` | Tekrar başlangıç / bitiş / çift ölçü çizgisi |
| `:\| x2` / `:\| ×3` / `:\| 4x` | Tekrar sayısıyla bitiş röprizi |
| `[1.]`, `[2.]`, `[1-2.]`, `[3.]`, `1. Am7` | Akor üzerinde volta parantezi (çoklu bitiş ve iç içe voltalar dahil) |
| `Segno` veya `𝄋` | Senyö işareti |
| `Coda` veya `𝄌` veya `⊕` | Etiketli koda işareti |
| `To Coda` / `al Coda` / `→ Coda` | Kodaya atlama işareti |
| `D.S.`, `D.S. con rep.`, `D.S. al Coda`, `D.S. al Fine` | Senyöye dönüş (`con rep.` dönüşte iç tekrarları yeniden çalar) |
| `D.C.`, `D.C. con rep.`, `D.C. al Coda`, `D.C. al Fine`, `Fine` | Başa dönüş (`con rep.` tekrarlarla birlikte) ve bitiş |

İşaretler hem **akorlarla birlikte** (`Segno |: Cmaj9 C`, `[1.] Am7`, `G/B :| x2`, `G/B (To Coda)`) hem de **tek başına hücrelerde** (`Coda`, `D.S. al Coda`, `|:`) çalışır.

### Excel'de Örnek Şarkı Sayfası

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

## Desteklenen Enstrümanlar

| Kategori | Enstrümanlar |
| --- | --- |
| **Gitarlar** | 6 Telli Gitar (Standard, Eb, D, Drop D, Double Drop D, Drop C, DADGAD, Open G/D/E), 7 Telli Klasik (Open G), 7 Telli Elektro, 8 Telli Gitar, Gitalele |
| **Halk / Küçük** | Ukulele (High-G, Low-G, D-akort, Bariton), Mandolin / 4 Telli Domra, 4 Telli Tenor Banjo / Buzuki, 5 Telli Banjo, 3 Telli Domra, 3 Telli Balalayka |
| **Bas** | 4 Telli Bas, 5 Telli Bas |
| **Klavyeliler** | Piyano / Synth (`C/F` referanslı kayan 2 oktavlı klavye, 9'lu aralık içinde 5 notaya kadar tek el pozisyonları, gerçek slash çevrimleri ve ses yürütme) |

Doğrudan görev bölmesinden tek tek telleri akort edin veya tüm akordu ±½ ton transpoze edin.

---

## Vektör PDF Stüdyosu (Çoklu Aralık)

Excel'in yerleşik PDF dışa aktarımı ve *Microsoft Print to PDF*, hücre görsellerini kayıplı JPEG olarak yeniden sıkıştırır ve çizgilerin çevresinde belirgin bozulmalar oluşturur.
**Vektör PDF Stüdyosu**, doğrudan SVG temel şekillerinden ve gömülü TrueType yazı tiplerinden **%100 vektör PDF'ler** üretir (sıfır raster görsel, sıfır JPEG):

- **Tek veya birden çok sayfada çoklu aralıklar**:
  - **+ Seçim Ekle** ve **+ Sayfa Ekle**, ek aralıkları doğrudan Excel'den mevcut veya yeni bir PDF sayfasına alır.
  - Her aralığın bağımsız hizalama, ölçek, kenarlık, tema ve hedef sayfa ayarları vardır.
- **Aralıklar arası göreceli hizalama**:
  - Bir sayfada 2 veya daha fazla aralık olduğunda, herhangi bir aralığı diğerine göre sabitleyin: **altında**, **üstünde**, **sağında**, **solunda** veya **üst üste / eksen hizalama**.
  - Çapraz eksen hizalama: **başlangıç**, **orta**, **son** veya **referans boyutuna eşitle**.
  - Ayarlanabilir boşluk, hassas `X / Y` kaydırma ve hızlı eylemler: **Dikey diz**, **Yan yana diz**, **Dikey / Yatay dağıt**.
- **Kağıt formatları**:
  - **Seçime sığdır** (sayfadaki tüm aralıkları ve kenar boşluklarını otomatik sarar)
  - **Tüm ISO standartları**: `A0–A10`, `B0–B10`, `C0–C10`, `RA0–RA4`, `SRA0–SRA4`
  - **US standartları**: `US Letter`, `Legal`, `Tabloid/Ledger`, `Half Letter`, `Junior Legal`, `Executive`, `Government Letter`, `Folio`, `ANSI A–E`, `ARCH A–E / E1`
  - **Özel ve birleşik formatlar**: `mm / cm / in / pt`, çoklu sayfa (`A4×3`), birleştirilmiş sayfalar (`A4 + A5`), karma eksenler ve sayfa bazlı geçersiz kılmalar
- **Kenar boşlukları, kenarlıklar ve hizalama**: 4 yönlü kenar boşlukları, her blok için `3×3` sayfa hizalama, kenarlıklar (kenarlık yok / hafif kılavuz çizgileri / yalnızca Excel kenarlıkları / her ikisi).

---

## Ses Çalma ve Dışa Aktarma (Audio Sekmesi)

Özel **Audio** sekmesi, seçili Excel hücrelerini (kayıtlı tam pozisyon ve akort bilgilerini kullanan dönüştürülmüş diyagramları ve düz akor metinlerini) çalar ve hiçbir arka uç olmadan tamamen çevrimdışı olarak ses dosyalarını dışa aktarır:

- **1 hücre = 1 ölçü, hücre bazlı stil ve müzik formu açılımı**:
  - **Tempo ve Ölçü Birimi** ile **Çalma Stili**, Excel hücre biçimlendirmesi gibi çalışır: tüm seçime, tek bir hücreye veya ölçülerin herhangi bir alt kümesine (Excel'de veya zaman çizelgesinde tıklama, `Shift`, `Ctrl` ya da bölüm başlığına tıklayarak) uygulanır ve her hücre kendi BPM değerini, ölçü birimini, akor süresi dağılımını (`3 + 1` vb.) ve çalma stilini korur.
  - Tekrarları (`|: ... :|`, `xN`), çoklu bitişli ve iç içe voltaları (`[1-2.]`, `[1.]`, `[2.] :|`, `[3.]`), `Segno`, `Coda`, `To Coda`, `D.S.` / `D.S. con rep.`, `D.C.` / `D.C. con rep.`, `Fine`, esleri (`N.C.`) ve simile ölçü tekrarlarını (`%`) otomatik açar.
  - Ayarlanabilir ölçü birimlerini (`4/4`, `3/4`, `2/4`, `6/8`, `12/8`, `5/4`, `7/8`, özel), tempoyu (`BPM`), metronomu ve canlı geçerli ölçü vurgulamayı destekler.
- **Perdeli enstrüman çalma stilleri**:
  - **Strum (Ritim)** — yerleşik ön ayarlar ve adım-ızgara düzenleyici (`↓`, `↓s`, `↑`, `✕`, `B`, susturma).
  - **Fingerpicking (Parmak stili)** — tel-rol matrisi düzenleyici (`1`, `2`, `3`, `B2`, `B`).
  - **Vuruş** veya **Arpeggio** — akor başlangıcında bir kez **veya seçilen ritmik sürede tekrarlanarak** (`1/1`, `1/2.`, `1/2`, `1/4.`, `1/4`, `1/8.`, `1/8`, `1/8T`, `1/16`), ayarlanabilir yön ve süpürme süresiyle çalar.
- **Piyano çalma stilleri**:
  - **Blok akor (Block chord)**, **Arpeggio** veya **Kırık akor (Broken chord)** (ses-matrisi düzenleyici).
  - Her mod **her akorun başında bir kez** çalar veya **seçilen ritmik sürede tekrarlanır** (birlik, ikilik, dörtlük, sekizlik, noktalı ve üçleme süreleri).
- **`48 kHz` stüdyo örnekleri ve ayarlanabilir örnekleme hızı**:
  - 10 yerleşik `48 kHz` stüdyo örnek bankası (çelik ve naylon akustik gitarlar, elektro gitar, ukulele, bas, kuyruklu piyano, elektrik piyano, arp/mızraplı) + sıfır gecikmeli yedek sentezleyici.
  - **3 canlı örnekleme hızı modu**: **Otomatik (Auto)** (`48 kHz`, işletim sistemi sürücüsünün sistem hızına otomatik geçişle), **Sistem (System)** ve **Manuel (Manual)** (işletim sistemi ses sürücüsü istenen hızı reddederse sistem hızına güvenli geçişle).
- **Çevrimdışı ses dosyası dışa aktarma**:
  - **WAV** (seçilebilir örnekleme hızıyla `16-bit` / `24-bit PCM`), **MP3** (`128 / 192 / 256 / 320 kbps`) ve **MIDI** (`.mid`) formatlarına tek tıkla dışa aktarma.

---

## Arayüz Dili ve Otomatik Güncelleme

- **Dil kaynağı** (*Ayarlar → Arayüz Dili*):
  - **Excel dilini takip et** (varsayılan), **İşletim sistemi dilini takip et** veya **Manuel** (85 dil).
  - Desteklenmeyen Excel/İşletim sistemi dilleri otomatik olarak **İngilizce**ye döner.
  - Excel/İşletim sistemi dili olarak Rusça algılandığında açılan istem **Ukraynaca**, **İngilizce** veya **kullanıcının ülke dilini** (destekleniyorsa) sunar.
- **Otomatik Güncelleme** (*Ayarlar → Otomatik Güncelleme*):
  - Başlangıçta `version.json` dosyasını otomatik kontrol eder.
  - Web güncellemelerini sorunsuz uygular (veya **Şimdi güncelle** ile); manifest güncellendiğinde doğrudan en son yükleyiciye bağlantı verir.

---

## Yerel Geliştirme ve Sürümler

**Node.js 20+** gerektirir.

```bash
npm install
npm test              # Tüm Vitest testlerini çalıştır
npm run dev           # https://localhost:3443 adresinde yerel HTTPS geliştirme sunucusu
npm run build:pages   # Statik GitHub Pages paketi + manifest.xml + version.json oluştur
```

### Yeni Sürüm Yayınlama

1. `package.json` içindeki sürümü artırın, commit edin ve `main` dalına gönderin — GitHub Pages otomatik olarak dağıtılır.
2. `ExcelChordDiagrams-Setup-win.exe`, `ExcelChordDiagrams-Installer-macos.dmg`, `manifest.xml` ve `SHA256SUMS.txt` dosyalarını oluşturup **GitHub Releases**'e eklemek için etiket oluşturun ve gönderin:

```bash
git tag v1.4.0
git push origin v1.4.0
```

---

## Lisans

Kod: [MIT License](../../LICENSE).
Gömülü PDF yazı tipleri (`Liberation Sans`): [SIL Open Font License 1.1](../../assets/fonts/OFL.txt).
Stüdyo ses örnekleri: CC0 1.0 Public Domain & `jlearman.jRhodes3c` (CC BY 4.0) — bkz. [assets/samples/LICENSES.md](../../assets/samples/LICENSES.md).
