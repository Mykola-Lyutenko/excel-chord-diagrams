# Excel Chord Diagrams

**[Українська (головна)](../../README.md)** | **[English](README.en.md)** | **繁體中文** | [全部 85 種語言](../../README.md)

一款 Microsoft Excel 增益集，可將和弦記號、和弦進行與曲式記號轉換為**直接嵌入儲存格內的和弦圖**——內建獨立的 **100% 向量多範圍 PDF 工作室**（零點陣化、零 JPEG 壓縮失真、無需後端）、支援 **85 種介面語言**與**自動更新**。

---

## 功能特色

- **直接嵌入儲存格**：和弦圖直接取代儲存格中的文字（`LocalImage` / *置於儲存格中*），並自動支援 OOXML 備援機制。
- **記號 ⇄ 圖示雙向轉換**：原始文字、選用指法、鎖定狀態、樂器與調弦皆儲存在圖片的 `altText` 中——隨時可還原為文字、直接移調圖示或切換指法。
- **15 種樂器 + 自訂調弦**：6/7/8 弦吉他、吉他麗麗、烏克麗麗、曼陀林、4/5 弦班卓琴、4/5 弦貝斯、多姆拉、巴拉萊卡與 2 個八度鋼琴。可單獨微調每根弦，或將整組調弦升降 ±½ 音。
- **全域銜接最佳化（Viterbi 演算法）**：在整段和弦進行中（包含單一儲存格內及同列相鄰儲存格之間，含起始和弦）挑選最流暢的指法銜接。
- **斜線和弦嚴格低音**：針對 `C/G`、`D/F#`、`Am/F#`，保證低音音符一定為最低發聲音高。
- **反覆記號、跳房子（Volta）、Coda 與 Segno**：清晰銳利的向量記號（`|:`, `:|`, `:|:`, `x2`, `[1.]`, `[2.]`, `Segno`, `Coda`, `To Coda`, `D.S.`, `D.C.`, `Fine`）。含有頂部記號的列會自動增高，同列其餘和弦會自動補上頂部透明留白，確保所有和弦格線尺寸一致。
- **100% 向量多範圍 PDF 工作室**：即時逐頁預覽，0% 點陣/JPEG 雜訊，可在同頁或不同頁加入**多個 Excel 範圍**，支援**範圍間相對對齊**或依頁面邊界對齊，涵蓋所有 ISO / US / ANSI / ARCH 紙張標準、符合選取範圍尺寸、自訂及組合格式、四向邊界與儲存格框線。
- **85 種介面語言**：自動跟隨 **Excel 語言**、**系統語言**或**手動選擇**（不支援的語言自動回退至英文）。
- **自動更新**：於背景檢查 `version.json` 並一鍵套用更新（當清單更新時直接連結至最新安裝程式）。
- **內建復原**：15 步歷史紀錄，完整還原儲存格內容、列高與欄寬。

---

## 安裝方式

前往 [**GitHub Releases**](https://github.com/Mykola-Lyutenko/excel-chord-diagrams/releases/latest) 下載適用於您作業系統的安裝程式。
不需要 Node.js、本機伺服器或系統管理員權限。

### Windows（桌面版 Excel）

1. 下載 **`ExcelChordDiagrams-Setup-win.exe`**。
2. 執行安裝程式（若 Windows SmartScreen 顯示未簽署警告：按 *詳細資訊 → 仍要執行*）。
3. 重新啟動 Microsoft Excel。
4. 在 **常用** 索引標籤點擊 **Chord Diagrams**（或由 *插入 → 增益集 → 開發人員增益集* 開啟）。

**解除安裝**：*Windows 設定 → 應用程式 → Excel Chord Diagrams (Excel Add-in) → 解除安裝*。

### macOS（桌面版 Excel）

1. 下載 **`ExcelChordDiagrams-Installer-macos.dmg`**。
2. 開啟 `.dmg`，右鍵點擊 **`Install Excel Chord Diagrams.app`** → **打開**。
3. 重新啟動 Microsoft Excel。
4. 開啟 **插入 → 增益集 → 我的增益集**（或 **常用 → Chord Diagrams**）。

**解除安裝**：開啟 `.dmg` 並執行 **`Uninstall Excel Chord Diagrams.app`**（或刪除 `~/Library/Containers/com.microsoft.Excel/Data/Documents/wef/excel-chord-diagrams.xml`），再重新啟動 Excel。

### Excel 網頁版 / Linux

1. 從最新發行版下載 **`manifest.xml`**（或直接從 `https://mykola-lyutenko.github.io/excel-chord-diagrams/manifest.xml` 取得）。
2. 在網頁版 Excel 中開啟活頁簿。
3. 前往 **常用 → 增益集 → 更多增益集 → 我的增益集 → 上傳我的增益集** 並選取 `manifest.xml`。

---

## 快速開始

1. 在 Excel 儲存格中輸入和弦或和弦進行（單一和弦或同一儲存格內多個小節）。
2. 開啟 **Chord Diagrams** 工作窗格並選擇樂器與調弦。
3. 選取目標儲存格或整張譜表（如 `INTRO`、`VERSE` 等純標題會自動略過），點擊 **將選取範圍轉換為和弦圖**。
4. 點擊任一和弦儲存格即可於 **儲存格檢視器** 中切換指法、移調選取範圍（`-2`、`-1`、`+1`、`+2`），或開啟 **向量 PDF 工作室**。

---

## 記譜語法

### 和弦與進行

| 語法 | 意義 |
| --- | --- |
| `Am`, `C`, `G7`, `Cmaj9`, `Dsus4`, `F#m7b5`, `Bdim7` | 單一和弦（預設國際記譜 `B`/`Bb`；可於設定切換歐洲記譜 `H`/`B`） |
| `D/F#`, `C/G`, `Cadd9/E`, `Am/G` | 斜線和弦（低音嚴格為最低音） |
| `Am F C G` 或 `\| Am \| F \| C \| G \|` | 單一儲存格內的和弦進行（`\|` 繪製虛線小節線） |

### 反覆、跳房子、Coda 與跳轉記號（國際記譜法）

| 語法 | 顯示記號 |
| --- | --- |
| `\|:` / `:\|` / `:\|:` | 反覆開始 / 結束 / 雙向反覆小節線 |
| `:\| x2` / `:\| ×3` / `:\| 4x` | 附重複次數的反覆結束線 |
| `[1.]`, `[2.]`, `[1-2.]`, `1. Am7` | 和弦上方的跳房子（Volta）括號 |
| `Segno` 或 `𝄋` | Segno 記號 |
| `Coda` 或 `𝄌` 或 `⊕` | 附標籤的 Coda 記號 |
| `To Coda` / `al Coda` / `→ Coda` | 跳至 Coda 提示 |
| `D.S.`, `D.S. al Coda`, `D.S. al Fine` | 回到 Segno |
| `D.C.`, `D.C. al Coda`, `D.C. al Fine`, `Fine` | 從頭反覆與結束 |

記號既可**與和弦並列使用**（`Segno |: Cmaj9 C`、`[1.] Am7`、`G/B :| x2`、`G/B (To Coda)`），也可置於**獨立儲存格**（`Coda`、`D.S. al Coda`、`|:`）。

### Excel 歌曲和弦譜範例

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

## 支援的樂器

| 分類 | 樂器 |
| --- | --- |
| **吉他** | 6 弦吉他（Standard、Eb、D、Drop D、Double Drop D、Drop C、DADGAD、Open G/D/E）、7 弦古典吉他（Open G）、7 弦電吉他、8 弦吉他、吉他麗麗 |
| **民謠 / 小型樂器** | 烏克麗麗（High-G、Low-G、D-tuning、Baritone）、曼陀林 / 4 弦多姆拉、4 弦次中音班卓琴 / 布祖基琴、5 弦班卓琴、3 弦多姆拉、3 弦巴拉萊卡 |
| **貝斯** | 4 弦貝斯、5 弦貝斯 |
| **鍵盤樂器** | 鋼琴 / 合成器（2 個八度鍵盤，支援轉位與聲部導向） |

可於工作窗格中直接微調個別琴弦，或將整組調弦升降 ±½ 音。

---

## 向量 PDF 工作室（多範圍）

Excel 內建的 PDF 匯出與 *Microsoft Print to PDF* 會將儲存格圖片重新壓縮為失真 JPEG，導致線條周圍出現明顯鋸齒與雜訊。
**向量 PDF 工作室**直接從 SVG 向量圖元與嵌入 TrueType 字型產生 **100% 向量 PDF**（零點陣影像、零 JPEG）：

- **單頁或多頁中的多個範圍**：
  - **+ 新增選取範圍** 與 **+ 新增工作表** 直接從 Excel 擷取其他範圍到目前頁或新 PDF 頁面。
  - 每個範圍皆可獨立設定對齊、縮放、框線、主題與目標頁面。
- **範圍間相對對齊**：
  - 同一頁有 2 個以上範圍時，可將任一範圍錨定於另一範圍的**下方**、**上方**、**右側**、**左側**，或僅**重疊 / 軸向對齊**。
  - 交叉軸對齊：**起點**、**置中**、**終點**或**符合錨點尺寸**。
  - 可調間距、精細 `X / Y` 偏移與快速操作：**垂直堆疊**、**水平並排**、**垂直 / 水平均分**。
- **紙張格式**：
  - **符合選取範圍**（自動包覆頁內所有範圍並加上邊界）
  - **全部 ISO 標準**：`A0–A10`、`B0–B10`、`C0–C10`、`RA0–RA4`、`SRA0–SRA4`
  - **US 標準**：`US Letter`、`Legal`、`Tabloid/Ledger`、`Half Letter`、`Junior Legal`、`Executive`、`Government Letter`、`Folio`、`ANSI A–E`、`ARCH A–E / E1`
  - **自訂與組合格式**：`mm / cm / in / pt`、多張拼接（`A4×3`）、異形拼接（`A4 + A5`）、混合寬高以及各頁獨立覆寫
- **邊界、框線與對齊**：四向邊界、每個區塊獨立的 `3×3` 頁內對齊、框線（無框線 / 淡色格線 / Excel 框線 / 兩者皆有）。

---

## 介面語言與自動更新

- **語言來源**（*設定 → 介面語言*）：
  - **跟隨 Excel 語言**（預設）、**跟隨系統語言**或**手動選擇**（85 種語言）。
  - 不支援的 Excel/系統語言將自動回退至**英文**。
  - 偵測到 Excel/系統語言為俄語時，提示視窗將提供**烏克蘭語**、**英文**或**使用者所在國家/地區語言**（若支援）。
- **自動更新**（*設定 → 自動更新*）：
  - 啟動時自動檢查 `version.json`。
  - 無縫套用網頁更新（或點擊**立即更新**）；當清單有異動時直接連結至最新安裝程式。

---

## 本機開發與發佈

需要 **Node.js 20+**。

```bash
npm install
npm test              # 執行全部 Vitest 測試
npm run dev           # 啟動本機 HTTPS 開發伺服器 https://localhost:3443
npm run build:pages   # 建置靜態 GitHub Pages 套件 + manifest.xml + version.json
```

### 發佈新版本

1. 更新 `package.json` 中的版本號，提交並推送至 `main` — GitHub Pages 將自動部署。
2. 建立標籤並推送，自動建置並將 `ExcelChordDiagrams-Setup-win.exe`、`ExcelChordDiagrams-Installer-macos.dmg`、`manifest.xml` 與 `SHA256SUMS.txt` 附加至 **GitHub Releases**：

```bash
git tag v1.1.0
git push origin v1.1.0
```

---

## 授權條款

程式碼：[MIT License](../../LICENSE)。
內嵌 PDF 字型（`Liberation Sans`）：[SIL Open Font License 1.1](../../assets/fonts/OFL.txt)。
