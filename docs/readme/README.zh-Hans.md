# Excel Chord Diagrams

**[Українська (головна)](../../README.md)** | **[English](README.en.md)** | **简体中文** | [全部 85 种语言](../../README.md)

一款 Microsoft Excel 加载项，可将和弦记号、和弦进行与曲式记号转换为**直接嵌入单元格内的和弦图**——内置独立的 **100% 矢量多区域 PDF 工作室**（零栅格化、零 JPEG 伪影、无需后端）、支持 **85 种界面语言**与**自动更新**。

---

## 核心特性

- **直接嵌入单元格**：和弦图直接替换单元格内的文本（`LocalImage` / *放置在单元格中*），并自动提供 OOXML 回退机制。
- **记号 ⇄ 图示双向转换**：原始文本、所选指法、锁定状态、乐器与调弦均保存在图片的 `altText` 中——可随时还原为文本、直接移调图示或切换指法。
- **15 种乐器 + 自定义调弦**：6/7/8 弦吉他、吉他丽丽、尤克里里、曼陀林、4/5 弦班卓琴、4/5 弦贝斯、多姆拉、巴拉莱卡以及 2 个八度钢琴。支持逐弦微调或整体升降 ±½ 音。
- **全局过渡优化（Viterbi 算法）**：在整段和弦进行中（包括单个单元格内以及同行相邻单元格之间，涵盖起始和弦）自动挑选最顺滑的指法衔接路径。
- **斜杠和弦严格低音**：对于 `C/G`、`D/F#`、`Am/F#`，严格保证低音音符为最低发声音高。
- **反复记号、跳房子（Volta）、Coda 与 Segno**：清晰锐利的矢量记号（`|:`, `:|`, `:|:`, `x2`, `[1.]`, `[2.]`, `Segno`, `Coda`, `To Coda`, `D.S.`, `D.C.`, `Fine`）。带顶部记号的行会自动增高，同行的其余和弦会自动添加顶部透明留白，保证所有和弦网格大小一致。
- **100% 矢量多区域 PDF 工作室**：实时分页预览，0% 栅格/JPEG 噪点，可在同一页或不同页添加**多个 Excel 区域**，支持**区域间相对对齐**或按页边距对齐，涵盖全部 ISO / US / ANSI / ARCH 纸张标准、适应选区尺寸、自定义及组合格式、四向页边距和单元格边框。
- **85 种界面语言**：可自动跟随 **Excel 语言**、**操作系统语言**或**手动选择**（不支持的语言自动回退至英语）。
- **自动更新**：后台检查 `version.json` 并一键应用更新（清单变更时直接提供最新安装程序链接）。
- **内置撤销**：15 步历史记录，完整恢复单元格内容、行高与列宽。

---

## 安装指南

从 [**GitHub Releases**](https://github.com/Mykola-Lyutenko/excel-chord-diagrams/releases/latest) 下载适用于您操作系统的安装程序。
无需 Node.js、本地服务器或管理员权限。

### Windows（桌面版 Excel）

1. 下载 **`ExcelChordDiagrams-Setup-win.exe`**。
2. 运行安装程序（若 Windows SmartScreen 提示未签名文件：点击 *更多信息 → 仍要运行*）。
3. 重启 Microsoft Excel。
4. 在 **开始** 选项卡中点击 **Chord Diagrams**（或通过 *插入 → 加载项 → 开发人员加载项* 打开）。

**卸载**：*Windows 设置 → 应用 → Excel Chord Diagrams (Excel Add-in) → 卸载*。

### macOS（桌面版 Excel）

1. 下载 **`ExcelChordDiagrams-Installer-macos.dmg`**。
2. 打开 `.dmg`，右键点击 **`Install Excel Chord Diagrams.app`** → **打开**。
3. 重启 Microsoft Excel。
4. 打开 **插入 → 加载项 → 我的加载项**（或 **开始 → Chord Diagrams**）。

**卸载**：打开 `.dmg` 并运行 **`Uninstall Excel Chord Diagrams.app`**（或删除 `~/Library/Containers/com.microsoft.Excel/Data/Documents/wef/excel-chord-diagrams.xml`），然后重启 Excel。

### Excel 网页版 / Linux

1. 从最新发布版下载 **`manifest.xml`**（或直接从 `https://mykola-lyutenko.github.io/excel-chord-diagrams/manifest.xml` 获取）。
2. 在网页版 Excel 中打开工作簿。
3. 转到 **开始 → 加载项 → 更多加载项 → 我的加载项 → 上传我的加载项** 并选择 `manifest.xml`。

---

## 快速上手

1. 在 Excel 单元格中输入和弦或和弦进行（每个单元格可放单个和弦或多个小节）。
2. 打开 **Chord Diagrams** 任务窗格并选择乐器与调弦。
3. 选中目标单元格或整张谱表（如 `INTRO`、`VERSE` 等普通标题会自动忽略），点击 **将所选内容转换为和弦图**。
4. 点击任意和弦单元格即可在 **单元格检查器** 中切换指法，对所选内容移调（`-2`、`-1`、`+1`、`+2`），或打开 **矢量 PDF 工作室**。

---

## 记谱语法

### 和弦与进行

| 语法 | 含义 |
| --- | --- |
| `Am`, `C`, `G7`, `Cmaj9`, `Dsus4`, `F#m7b5`, `Bdim7` | 单个和弦（默认国际记谱 `B`/`Bb`；可在设置中切换欧洲记谱 `H`/`B`） |
| `D/F#`, `C/G`, `Cadd9/E`, `Am/G` | 斜杠和弦（低音严格为最低音） |
| `Am F C G` 或 `\| Am \| F \| C \| G \|` | 单个单元格内的和弦进行（`\|` 绘制虚线小节线） |

### 反复、跳房子、Coda 与跳转记号（国际记谱法）

| 语法 | 渲染记号 |
| --- | --- |
| `\|:` / `:\|` / `:\|:` | 反复开始 / 结束 / 双向反复小节线 |
| `:\| x2` / `:\| ×3` / `:\| 4x` | 带重复次数的反复结束线 |
| `[1.]`, `[2.]`, `[1-2.]`, `1. Am7` | 和弦上方的跳房子（Volta）括号 |
| `Segno` 或 `𝄋` | Segno 记号 |
| `Coda` 或 `𝄌` 或 `⊕` | 带标签的 Coda 记号 |
| `To Coda` / `al Coda` / `→ Coda` | 跳转至 Coda 提示 |
| `D.S.`, `D.S. al Coda`, `D.S. al Fine` | 返回 Segno |
| `D.C.`, `D.C. al Coda`, `D.C. al Fine`, `Fine` | 从头反复与终止 |

所有记号既可**与和弦同格使用**（`Segno |: Cmaj9 C`、`[1.] Am7`、`G/B :| x2`、`G/B (To Coda)`），也可放在**独立单元格**中（`Coda`、`D.S. al Coda`、`|:`）。

### Excel 歌曲和弦表示例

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

## 支持的乐器

| 类别 | 乐器 |
| --- | --- |
| **吉他** | 6 弦吉他（Standard、Eb、D、Drop D、Double Drop D、Drop C、DADGAD、Open G/D/E）、7 弦古典吉他（Open G）、7 弦电吉他、8 弦吉他、吉他丽丽 |
| **民谣 / 小型乐器** | 尤克里里（High-G、Low-G、D-tuning、Baritone）、曼陀林 / 4 弦多姆拉、4 弦次中音班卓琴 / 布祖基琴、5 弦班卓琴、3 弦多姆拉、3 弦巴拉莱卡 |
| **贝斯** | 4 弦贝斯、5 弦贝斯 |
| **键盘乐器** | 钢琴 / 合成器（2 个八度键盘，支持转位与声部进行） |

可在任务窗格中直接调整单根琴弦，或将整套调弦升降 ±½ 音。

---

## 矢量 PDF 工作室（多区域）

Excel 内置的 PDF 导出与 *Microsoft Print to PDF* 会将单元格图片重新压缩为有损 JPEG，导致线条周围出现明显伪影。
**矢量 PDF 工作室**直接通过 SVG 矢量图元和嵌入式 TrueType 字体生成 **100% 矢量 PDF**（零栅格图像、零 JPEG）：

- **单页或多页中的多个区域**：
  - **+ 添加选区** 与 **+ 添加工作表** 可直接从 Excel 捕获更多区域至当前页或新 PDF 页面。
  - 每个区域均可独立设置对齐、缩放、边框、主题与目标页面。
- **区域间相对对齐**：
  - 当同一页包含 2 个及以上区域时，可将任意区域锚定到另一区域的**下方**、**上方**、**右侧**、**左侧**，或仅进行**重叠 / 轴向对齐**。
  - 交叉轴对齐：**起点**、**居中**、**终点**或**匹配锚点尺寸**。
  - 支持自定义间距、精细 `X / Y` 偏移以及快速排列：**垂直堆叠**、**水平并排**、**垂直 / 水平均分**。
- **纸张格式**：
  - **适应选区**（自动包裹页内所有区域并加上页边距）
  - **全部 ISO 标准**：`A0–A10`、`B0–B10`、`C0–C10`、`RA0–RA4`、`SRA0–SRA4`
  - **US 标准**：`US Letter`、`Legal`、`Tabloid/Ledger`、`Half Letter`、`Junior Legal`、`Executive`、`Government Letter`、`Folio`、`ANSI A–E`、`ARCH A–E / E1`
  - **自定义与组合格式**：`mm / cm / in / pt`、多张拼接（`A4×3`）、异形拼接（`A4 + A5`）、混合宽高及单页独立覆盖
- **页边距、边框与对齐**：四向页边距、每个区块独立的 `3×3` 页内对齐、边框选项（无边框 / 淡色网格线 / Excel 边框 / 两者同时显示）。

---

## 界面语言与自动更新

- **语言来源**（*设置 → 界面语言*）：
  - **跟随 Excel 语言**（默认）、**跟随系统语言**或**手动选择**（85 种语言）。
  - 不受支持的 Excel/操作系统语言会自动回退至**英语**。
  - 当检测到 Excel/操作系统语言为俄语时，会弹出提示供您选择**乌克兰语**、**英语**或**用户所在国家/地区的语言**（若受支持）。
- **自动更新**（*设置 → 自动更新*）：
  - 启动时自动检查 `version.json`。
  - 无缝应用网页端更新（或点击**立即更新**）；清单更新时直接提供最新安装程序链接。

---

## 本地开发与发布

需要 **Node.js 20+**。

```bash
npm install
npm test              # 运行所有 Vitest 测试
npm run dev           # 启动本地 HTTPS 开发服务器 https://localhost:3443
npm run build:pages   # 构建静态 GitHub Pages 资源包 + manifest.xml + version.json
```

### 发布新版本

1. 在 `package.json` 中更新版本号，提交并推送到 `main` — GitHub Pages 将自动部署。
2. 打标签并推送，自动构建并将 `ExcelChordDiagrams-Setup-win.exe`、`ExcelChordDiagrams-Installer-macos.dmg`、`manifest.xml` 与 `SHA256SUMS.txt` 附加到 **GitHub Releases**：

```bash
git tag v1.1.0
git push origin v1.1.0
```

---

## 许可证

代码：[MIT License](../../LICENSE)。
内置 PDF 字体（`Liberation Sans`）：[SIL Open Font License 1.1](../../assets/fonts/OFL.txt)。
