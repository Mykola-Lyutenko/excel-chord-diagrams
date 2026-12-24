# Excel Chord Diagrams

**[Українська (головна)](../../README.md)** | **[English](README.en.md)** | **Azərbaycan** | [Bütün 85 dil](../../README.md)

Akkord notasiyasını, ardıcıllıqları və musiqi forması işarələrini **birbaşa xanaların daxilinə yerləşdirilmiş akkord diaqramlarına** çevirən Microsoft Excel əlavəsi — müstəqil **100% Vektor Çoxdiapazonlu PDF Studiyası** (rastrlaşdırma yoxdur, JPEG artefaktları yoxdur, server tələb olunmur), **85 interfeys dili** və **avtomatik yeniləmə** ilə.

---

## İmkanlar

- **Birbaşa xanaların daxilində**: diaqramlar avtomatik OOXML ehtiyat rejimi ilə xanalar daxilində mətni əvəz edir (`LocalImage` / *Place in Cell*).
- **İkitərəfli Notasiya ⇄ Diaqram**: orijinal mətn, seçilmiş applikasiyalar, kilidlər, alət və kökləmə şəklin `altText` sahəsində saxlanılır — istənilən vaxt mətnə qayıdın, diaqramları birbaşa transpozisiya edin və ya applikasiyaları dəyişin.
- **15 alət + fərdi kökləmələr**: 6/7/8-simli gitaralar, gitalele, ukulele, mandolina, 4/5-simli banco, 4/5-simli bas, domra, balalayka və 2-oktavalı fortepiano. İstənilən simi ayrıca redaktə edin və ya bütün kökləməni ±½ ton sürüşdürün.
- **Qlobal keçid optimallaşdırması (Viterbi alqoritmi)**: başlanğıc akkord da daxil olmaqla ardıcıllıq boyunca (xana daxilində və sətirdəki qonşu xanalarda) ən rəvan barmaq düzülüşünü seçir.
- **Sleş-akkordlar üçün dəqiq bas notu**: `C/G`, `D/F#`, `Am/F#` akkordlarında bas notunun ən aşağı səslənən səs olması təmin edilir.
- **Reprizlər, voltalar, kodalar və senyo**: kəskin vektor işarələri (`|:`, `:|`, `:|:`, `x2`, `[1.]`, `[2.]`, `Segno`, `Coda`, `To Coda`, `D.S.`, `D.C.`, `Fine`). Üst işarəli sətirlər avtomatik genişlənir və qonşu akkordlar şəffaf üst boşluq alır ki, bütün akkord torları eyni ölçüdə qalsın.
- **100% Vektor Çoxdiapazonlu PDF Studiyası**: səhifəbəsəhifə canlı önizləmə, 0% rastr/JPEG səs-küyü, eyni və ya fərqli vərəqlərə **çoxlu Excel diapazonları** əlavə etmək, **diapazonları bir-birinə** və ya səhifə kənarlarına **görə düzləndirmək**, bütün ISO / US / ANSI / ARCH formatları, seçimə uyğun səhifə ölçüsü, fərdi və birləşdirilmiş formatlar, 4 tərəfli kənar boşluqlar və xana sərhədləri.
- **85 interfeys dili**: avtomatik olaraq **Excel dilini**, **ƏS dilini** izləyir və ya **əl ilə** seçilir (dəstəklənməyən dillər üçün avtomatik ingilis dilinə keçid).
- **Avtomatik yeniləmə**: arxa planda `version.json` faylını yoxlayır və yeniləmələri bir kliklə tətbiq edir (və ya manifest dəyişdikdə ən son quraşdırıcıya keçid verir).
- **Daxili Geri al (Undo)**: xana məzmununu, sətir hündürlüklərini və sütun enlərini bərpa edən 15 addımlıq tarixçə.

---

## Quraşdırma

Əməliyyat sisteminiz üçün quraşdırıcını [**GitHub Releases**](https://github.com/Mykola-Lyutenko/excel-chord-diagrams/releases/latest) səhifəsindən yükləyin.
Node.js, lokal server və ya administrator hüquqları tələb olunmur.

### Windows (Masaüstü Excel)

1. **`ExcelChordDiagrams-Setup-win.exe`** faylını yükləyin.
2. Quraşdırıcını işə salın (Windows SmartScreen imzasız fayl barədə xəbərdarlıq göstərərsə: *More info → Run anyway*).
3. Microsoft Excel-i yenidən başladın.
4. **Home** tabında **Chord Diagrams** düyməsini klikləyin (və ya *Insert → Add-ins → Developer Add-ins*).

**Silmə**: *Windows Settings → Apps → Excel Chord Diagrams (Excel Add-in) → Uninstall*.

### macOS (Masaüstü Excel)

1. **`ExcelChordDiagrams-Installer-macos.dmg`** faylını yükləyin.
2. `.dmg` faylını açın, **`Install Excel Chord Diagrams.app`** üzərinə sağ klik edin → **Open**.
3. Microsoft Excel-i yenidən başladın.
4. **Insert → Add-ins → My Add-ins** (və ya **Home → Chord Diagrams**) bölməsini açın.

**Silmə**: `.dmg` faylını açın və **`Uninstall Excel Chord Diagrams.app`** tətbiqini işə salın (və ya `~/Library/Containers/com.microsoft.Excel/Data/Documents/wef/excel-chord-diagrams.xml` faylını silin) və Excel-i yenidən başladın.

### Excel for the Web / Linux

1. Son buraxılışdan **`manifest.xml`** faylını yükləyin (və ya birbaşa `https://mykola-lyutenko.github.io/excel-chord-diagrams/manifest.xml` ünvanından).
2. Veb Excel-də iş kitabını açın.
3. **Home → Add-ins → More Add-ins → My Add-ins → Upload My Add-in** bölməsinə keçin və `manifest.xml` faylını seçin.

---

## Sürətli başlanğıc

1. Excel xanalarına akkordlar və ya ardıcıllıqlar yazın (bir xanada bir akkord və ya bir neçə takt).
2. **Chord Diagrams** panelini açın, aləti və kökləməni seçin.
3. Xanaları və ya bütün cədvəli seçin (`INTRO` və ya `VERSE` kimi adi başlıqlar avtomatik nəzərə alınmır) və **Seçimi diaqramlara çevir** düyməsini klikləyin.
4. **Xana inspektorunda** applikasiyanı dəyişmək, seçimi transpozisiya etmək (`-2`, `-1`, `+1`, `+2`) və ya **Vektor PDF Studiyasını** açmaq üçün istənilən akkord xanasına klikləyin.

---

## Notasiya sintaksisi

### Akkordlar və ardıcıllıqlar

| Sintaksis | Mənası |
| --- | --- |
| `Am`, `C`, `G7`, `Cmaj9`, `Dsus4`, `F#m7b5`, `Bdim7` | Tək akkord (susmaya görə Beynəlxalq `B`/`Bb`; Parametrlərdə Avropa `H`/`B`) |
| `D/F#`, `C/G`, `Cadd9/E`, `Am/G` | Sleş-akkord (bas notu mütləq ən aşağıdır) |
| `Am F C G` və ya `\| Am \| F \| C \| G \|` | Bir xanada ardıcıllıq (`\|` qırıq takt xətti çəkir) |

### Reprizlər, voltalar, kodalar və naviqasiya (Beynəlxalq notasiya)

| Sintaksis | Göstərilən işarə |
| --- | --- |
| `\|:` / `:\|` / `:\|:` | Təkrarın başlanğıc / son / qoşa xətti |
| `:\| x2` / `:\| ×3` / `:\| 4x` | Təkrar sayı ilə təkrarın sonu |
| `[1.]`, `[2.]`, `[1-2.]`, `1. Am7` | Akkordun üstündə volta mötərizəsi |
| `Segno` və ya `𝄋` | Senyo işarəsi |
| `Coda` və ya `𝄌` və ya `⊕` | Etiketli koda işarəsi |
| `To Coda` / `al Coda` / `→ Coda` | Kodaya keçid göstərişi |
| `D.S.`, `D.S. al Coda`, `D.S. al Fine` | Senyoya qayıdış |
| `D.C.`, `D.C. al Coda`, `D.C. al Fine`, `Fine` | Başlanğıca qayıdış və sonluq |

İşarələr həm **akkordlarla birlikdə** (`Segno |: Cmaj9 C`, `[1.] Am7`, `G/B :| x2`, `G/B (To Coda)`), həm də **ayrıca xanalarda** (`Coda`, `D.S. al Coda`, `|:`) işləyir.

### Excel-də mahnı vərəqi nümunəsi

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

## Dəstəklənən alətlər

| Kateqoriya | Alətlər |
| --- | --- |
| **Gitaralar** | 6-simli gitara (Standard, Eb, D, Drop D, Double Drop D, Drop C, DADGAD, Open G/D/E), 7-simli klassik (Open G), 7-simli elektro, 8-simli gitara, gitalele |
| **Xalq / kiçik** | Ukulele (High-G, Low-G, D-kökləmə, Bariton), Mandolina / 4-simli domra, 4-simli tenor banco / buzuki, 5-simli banco, 3-simli domra, 3-simli balalayka |
| **Bas** | 4-simli bas, 5-simli bas |
| **Klavişlilər** | Fortepiano / Sintezator (dönmələr və səs aparma ilə 2-oktavalı klaviatura) |

Paneldə birbaşa ayrı-ayrı simləri kökləyin və ya bütün kökləməni ±½ ton transpozisiya edin.

---

## Vektor PDF Studiyası (Çoxdiapazonlu)

Excel-in daxili PDF ixracı və *Microsoft Print to PDF* xana şəkillərini itkili JPEG formatında yenidən sıxır, bu da xətlər ətrafında görünən artefaktlar yaradır.
**Vektor PDF Studiyası** birbaşa SVG primitivlərindən və daxili TrueType şriftlərindən **100% vektor PDF-lər** yaradır (sıfır rastr şəkil, sıfır JPEG):

- **Bir və ya bir neçə vərəqdə çoxlu diapazon**:
  - **+ Seçimi əlavə et** və **+ Vərəqi əlavə et** əlavə diapazonları birbaşa Excel-dən cari və ya yeni PDF səhifəsinə götürür.
  - Hər diapazonun müstəqil düzləndirməsi, miqyası, sərhədləri, mövzusu və hədəf səhifəsi var.
- **Diapazonlar arası nisbi düzləndirmə**:
  - Bir səhifədə 2 və daha çox diapazon olduqda, istənilən diapazonu digərinə nisbətən bağlayın: **altında**, **üstündə**, **sağında**, **solunda** və ya **üst-üstə / ox üzrə düzləndirmə**.
  - Eninə ox üzrə düzləndirmə: **başlanğıcla**, **mərkəzlə**, **sonla** və ya **istinad ölçüsünə uyğunlaşdır**.
  - Tənzimlənən boşluq, dəqiq `X / Y` sürüşməsi və sürətli əməliyyatlar: **Şaquli düz**, **Yan-yana**, **Şaq. / Üfüq. payla**.
- **Kağız formatları**:
  - **Seçimə uyğun** (səhifədəki bütün diapazonları və kənar boşluqları avtomatik əhatə edir)
  - **Bütün ISO standartları**: `A0–A10`, `B0–B10`, `C0–C10`, `RA0–RA4`, `SRA0–SRA4`
  - **US standartları**: `US Letter`, `Legal`, `Tabloid/Ledger`, `Half Letter`, `Junior Legal`, `Executive`, `Government Letter`, `Folio`, `ANSI A–E`, `ARCH A–E / E1`
  - **Fərdi və birləşdirilmiş formatlar**: `mm / cm / in / pt`, çoxlu vərəq (`A4×3`), birləşdirilmiş vərəqlər (`A4 + A5`), qarışıq oxlar və səhifə üzrə fərdi parametrlər
- **Kənar boşluqlar, sərhədlər və düzləndirmə**: 4 tərəfli kənar boşluqlar, hər blok üçün `3×3` səhifə düzləndirməsi, sərhədlər (sərhədsiz / zərif tor xətləri / yalnız Excel sərhədləri / hər ikisi).

---

## İnterfeys dili və avtomatik yeniləmə

- **Dil mənbəyi** (*Parametrlər → İnterfeys dili*):
  - **Excel dilini izlə** (susmaya görə), **ƏS dilini izlə** və ya **Əl ilə** (85 dil).
  - Dəstəklənməyən Excel/ƏS dilləri avtomatik olaraq **ingilis dilinə** keçir.
  - Excel/ƏS dili kimi rus dili aşkarlandıqda dialoq **ukrayna**, **ingilis** və ya **istifadəçinin ölkə dilini** (dəstəkləndikdə) təklif edir.
- **Avtomatik yeniləmə** (*Parametrlər → Avtoyükləmə və yeniləmə*):
  - Başlanğıcda avtomatik olaraq `version.json` faylını yoxlayır.
  - Veb yeniləmələrini problemsiz tətbiq edir (və ya **İndi yenilə** düyməsi ilə); manifest yeniləndikdə birbaşa son quraşdırıcıya keçid göstərir.

---

## Lokal tərtibat və buraxılışlar

**Node.js 20+** tələb olunur.

```bash
npm install
npm test              # Bütün Vitest testlərini işə salmaq
npm run dev           # https://localhost:3443 ünvanında lokal HTTPS serveri
npm run build:pages   # Statik GitHub Pages paketi + manifest.xml + version.json yığmaq
```

### Yeni buraxılışın dərc edilməsi

1. `package.json` faylında versiyanı artırın, commit edin və `main` filialına göndərin — GitHub Pages avtomatik yenilənir.
2. `ExcelChordDiagrams-Setup-win.exe`, `ExcelChordDiagrams-Installer-macos.dmg`, `manifest.xml` və `SHA256SUMS.txt` fayllarını yığıb **GitHub Releases**-ə əlavə etmək üçün teq yaradın və göndərin:

```bash
git tag v1.1.0
git push origin v1.1.0
```

---

## Lisenziya

Kod: [MIT License](../../LICENSE).
Daxili PDF şriftləri (`Liberation Sans`): [SIL Open Font License 1.1](../../assets/fonts/OFL.txt).
