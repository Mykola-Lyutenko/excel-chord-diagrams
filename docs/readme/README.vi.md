# Excel Chord Diagrams

**[Українська (головна)](../../README.md)** | **[English](README.en.md)** | **Tiếng Việt** | [Tất cả 85 ngôn ngữ](../../README.md)

Tiện ích bổ sung cho Microsoft Excel giúp chuyển đổi ký hiệu hợp âm, tiến trình hợp âm và ký hiệu cấu trúc âm nhạc thành **biểu đồ hợp âm nhúng trực tiếp trong ô** — tích hợp **Vector PDF Studio 100% vector đa vùng độc lập** (không raster hóa, không nhiễu JPEG, không cần backend), tab **Audio** tích hợp để phát lại chân thực và xuất **WAV / MP3 / MIDI**, **85 ngôn ngữ giao diện** và **tự động cập nhật**.

---

## Tính năng nổi bật

- **Nhúng trực tiếp trong ô**: biểu đồ thay thế văn bản ngay bên trong ô (`LocalImage` / *Place in Cell*) kèm cơ chế dự phòng OOXML tự động.
- **Hai chiều Ký hiệu ⇄ Biểu đồ**: văn bản gốc, thế bấm đã chọn, khóa thế bấm, nhạc cụ và cách lên dây được lưu trong `altText` của ảnh — dễ dàng khôi phục về văn bản, dịch giọng trực tiếp trên biểu đồ hoặc đổi thế bấm bất cứ lúc nào.
- **15 nhạc cụ + lên dây tùy chỉnh**: guitar 6/7/8 dây, guitalele, ukulele, mandolin, banjo 4/5 dây, bass 4/5 dây, domra, balalaika và piano 2 quãng tám. Chỉnh riêng từng dây hoặc dịch toàn bộ cách lên dây ±½ cung.
- **Tối ưu chuyển đổi toàn cục (thuật toán Viterbi)**: tự động chọn chuỗi thế bấm mượt mà nhất trên toàn bộ vùng đã chọn theo thứ tự đọc của ngôn ngữ giao diện đang bật (LTR / RTL), kể cả hợp âm mở đầu.
- **Ngón cái (`0`) trên dây 6**: tùy chọn bấm ngón cái vòng qua cần đàn trên dây 6 (bật theo mặc định) cho các thế bấm guitar 6 dây thuận tay hơn (ví dụ `D/F#`: `6→0`, dây `5–4` buông, `3→1`, `2→3`, `1→2`).
- **Nốt trầm chuẩn xác cho hợp âm đảo (slash chords)**: trong `C/G`, `D/F#`, `Am/F#`, nốt bass luôn được đảm bảo là cao độ trầm nhất.
- **Dấu lặp, khung volta, coda và segno**: ký hiệu vector sắc nét (`|:`, `:|`, `:|:`, `x2`, `[1.]`, `[2.]`, `[1-2.]`, `[3.]`, `Segno`, `Coda`, `To Coda`, `D.S.`, `D.S. con rep.`, `D.C.`, `D.C. con rep.`, `Fine`). Các hàng có ký hiệu phía trên tự động giãn cao hơn và các hợp âm cùng hàng nhận khoảng đệm trong suốt phía trên để mọi khung hợp âm giữ nguyên kích thước đồng đều.
- **Phát lại & xuất âm thanh (tab Audio)**: phát các ô Excel đã chọn (`1 cell = 1 measure`) tuân theo đầy đủ dấu lặp và bước nhảy, với 10 ngân hàng mẫu âm thanh phòng thu `48 kHz` tích hợp sẵn, các kiểu chơi đàn phím bấm (*quạt chả / strum*, *rải ngón / fingerpicking*, *đánh đơn / single hit*, *rải / arpeggio*), các kiểu chơi piano (*hợp âm*, *rải*, *hợp âm tách nốt* một lần hoặc lặp lại), tùy chỉnh nhịp và trường độ hợp âm, 3 chế độ tần số lấy mẫu và xuất ngoại tuyến sang **WAV (16/24-bit)**, **MP3** và **MIDI**.
- **Vector PDF Studio 100% vector đa vùng**: xem trước trực tiếp từng trang, 0% nhiễu raster/JPEG, thêm **nhiều vùng Excel** lên cùng một trang hoặc nhiều trang riêng, **căn chỉnh các vùng tương đối với nhau** hoặc theo lề trang, hỗ trợ đầy đủ khổ giấy ISO / US / ANSI / ARCH, khổ khớp theo vùng chọn, khổ tùy chỉnh & kết hợp, lề 4 cạnh và đường viền ô.
- **85 ngôn ngữ giao diện**: tự động theo **ngôn ngữ Excel**, **ngôn ngữ hệ điều hành** hoặc chọn **thủ công** (tự động chuyển về tiếng Anh với các ngôn ngữ chưa hỗ trợ).
- **Tự động cập nhật**: kiểm tra `version.json` ở chế độ nền và áp dụng bản cập nhật chỉ với một cú nhấp (hoặc dẫn tới trình cài đặt mới nhất khi manifest thay đổi).
- **Hoàn tác tích hợp**: lịch sử 15 bước khôi phục đầy đủ nội dung ô, chiều cao hàng và độ rộng cột.

---

## Cài đặt

Tải trình cài đặt cho hệ điều hành của bạn từ [**GitHub Releases**](https://github.com/Mykola-Lyutenko/excel-chord-diagrams/releases/latest).
Không cần Node.js, máy chủ cục bộ hay quyền quản trị viên.

### Windows (Excel trên máy tính)

1. Tải xuống **`ExcelChordDiagrams-Setup-win.exe`**.
2. Chạy trình cài đặt (nếu Windows SmartScreen cảnh báo tệp chưa ký số: chọn *More info → Run anyway*).
3. Khởi động lại Microsoft Excel.
4. Nhấp **Chord Diagrams** trên thẻ **Home** (hoặc *Insert → Add-ins → Developer Add-ins*).

**Gỡ cài đặt**: *Windows Settings → Apps → Excel Chord Diagrams (Excel Add-in) → Uninstall*.

### macOS (Excel trên máy tính)

1. Tải xuống **`ExcelChordDiagrams-Installer-macos.dmg`**.
2. Mở tệp `.dmg`, nhấp chuột phải vào **`Install Excel Chord Diagrams.app`** → **Open**.
3. Khởi động lại Microsoft Excel.
4. Mở **Insert → Add-ins → My Add-ins** (hoặc **Home → Chord Diagrams**).

**Gỡ cài đặt**: mở `.dmg` và chạy **`Uninstall Excel Chord Diagrams.app`** (hoặc xóa `~/Library/Containers/com.microsoft.Excel/Data/Documents/wef/excel-chord-diagrams.xml`) rồi khởi động lại Excel.

### Excel trên Web / Linux

1. Tải **`manifest.xml`** từ bản phát hành mới nhất (hoặc trực tiếp tại `https://mykola-lyutenko.github.io/excel-chord-diagrams/manifest.xml`).
2. Mở bảng tính trên Excel for the Web.
3. Vào **Home → Add-ins → More Add-ins → My Add-ins → Upload My Add-in** và chọn `manifest.xml`.

---

## Hướng dẫn nhanh

1. Nhập hợp âm hoặc tiến trình hợp âm vào các ô Excel (một hợp âm hoặc nhiều ô nhịp trong một ô).
2. Mở ngăn tác vụ **Chord Diagrams**, chọn nhạc cụ và cách lên dây.
3. Chọn các ô hoặc toàn bộ bảng hợp âm (các tiêu đề thường như `INTRO` hay `VERSE` sẽ tự động được bỏ qua) và nhấp **Chuyển vùng chọn thành biểu đồ**.
4. Nhấp vào bất kỳ ô hợp âm nào để đổi thế bấm trong **Trình kiểm tra ô**, dịch giọng vùng chọn (`-2`, `-1`, `+1`, `+2`) hoặc mở **Vector PDF Studio**.
5. Chuyển sang tab **Audio** để nghe thử vùng đã chọn, chọn kiểu quạt chả, rải ngón hoặc đệm piano, điều chỉnh nhịp và trường độ hợp âm cho từng ô, rồi xuất ra **WAV**, **MP3** hoặc **MIDI**.

---

## Cú pháp ký hiệu

### Hợp âm & Tiến trình hợp âm

| Cú pháp | Ý nghĩa |
| --- | --- |
| `Am`, `C`, `G7`, `Cmaj9`, `Dsus4`, `F#m7b5`, `Bdim7` | Hợp âm đơn (mặc định hệ Quốc tế `B`/`Bb`; có thể chọn hệ Châu Âu `H`/`B` trong Cài đặt) |
| `D/F#`, `C/G`, `Cadd9/E`, `Am/G` | Hợp âm đảo / slash chord (nốt bass luôn là nốt thấp nhất) |
| `Am F C G` hoặc `\| Am \| F \| C \| G \|` | Tiến trình trong một ô (`\|` vẽ vạch nhịp nét đứt) |
| `N.C.` / `%` (hoặc `𝄎`) | Nghỉ không hợp âm / lặp lại ô nhịp trước trong tab Audio |

### Dấu lặp, Khung Volta, Coda & Điều hướng (Ký hiệu Quốc tế)

| Cú pháp | Ký hiệu hiển thị |
| --- | --- |
| `\|:` / `:\|` / `:\|:` | Vạch lặp mở / đóng / lặp kép |
| `:\| x2` / `:\| ×3` / `:\| 4x` | Vạch đóng lặp kèm số lần lặp |
| `[1.]`, `[2.]`, `[1-2.]`, `[3.]`, `1. Am7` | Khung volta phía trên hợp âm (bao gồm volta nhiều lần kết & lồng nhau) |
| `Segno` hoặc `𝄋` | Dấu Segno |
| `Coda` hoặc `𝄌` hoặc `⊕` | Dấu Coda kèm nhãn |
| `To Coda` / `al Coda` / `→ Coda` | Chỉ dẫn nhảy tới Coda |
| `D.S.`, `D.S. con rep.`, `D.S. al Coda`, `D.S. al Fine` | Quay lại Segno (`con rep.` phát lại các dấu lặp bên trong khi quay lại) |
| `D.C.`, `D.C. con rep.`, `D.C. al Coda`, `D.C. al Fine`, `Fine` | Quay lại đầu bài (`con rep.` kèm lặp lại) và kết thúc |

Các ký hiệu hoạt động cả khi **đi kèm hợp âm** (`Segno |: Cmaj9 C`, `[1.] Am7`, `G/B :| x2`, `G/B (To Coda)`) lẫn trong **ô độc lập** (`Coda`, `D.S. al Coda`, `|:`).

### Ví dụ bảng hợp âm bài hát trong Excel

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

## Nhạc cụ được hỗ trợ

| Danh mục | Nhạc cụ |
| --- | --- |
| **Đàn Guitar** | Guitar 6 dây (Standard, Eb, D, Drop D, Double Drop D, Drop C, DADGAD, Open G/D/E), Guitar cổ điển 7 dây (Open G), Guitar điện 7 dây, Guitar 8 dây, Guitalele |
| **Dân gian / Cỡ nhỏ** | Ukulele (High-G, Low-G, D-tuning, Baritone), Mandolin / Domra 4 dây, Tenor Banjo 4 dây / Bouzouki, Banjo 5 dây, Domra 3 dây, Balalaika 3 dây |
| **Bass** | Bass 4 dây, Bass 5 dây |
| **Đàn phím** | Piano / Synth (bàn phím 2 quãng tám trượt neo theo `C/F`, thế bấm 1 tay tối đa 5 nốt trong quãng 9, hợp âm đảo bass chuẩn và dẫn giọng) |

Bạn có thể chỉnh riêng từng dây hoặc dịch toàn bộ dây lên/xuống ±½ cung ngay trong ngăn tác vụ.

---

## Vector PDF Studio (Đa vùng)

Tính năng xuất PDF tích hợp của Excel và *Microsoft Print to PDF* nén lại hình ảnh trong ô sang JPEG suy hao, gây nhiễu rõ quanh các đường kẻ.
**Vector PDF Studio** xuất **PDF 100% vector** trực tiếp từ hình học SVG và phông chữ TrueType nhúng sẵn (0 ảnh raster, 0 JPEG):

- **Nhiều vùng trên một hoặc nhiều trang**:
  - **+ Thêm vùng chọn** và **+ Thêm trang tính** chụp thêm các vùng trực tiếp từ Excel đưa vào trang PDF hiện tại hoặc trang mới.
  - Mỗi vùng có thiết lập riêng cho căn chỉnh, tỷ lệ, đường viền, chủ đề và trang đích.
- **Căn chỉnh tương đối giữa các vùng**:
  - Khi có từ 2 vùng trở lên trên một trang, bạn có thể neo bất kỳ vùng nào theo vùng khác: **bên dưới**, **bên trên**, **bên phải**, **bên trái**, hoặc **chồng lấp / căn trục**.
  - Căn chỉnh trục vuông góc: **đầu**, **giữa**, **cuối** hoặc **khớp kích thước vùng neo**.
  - Tùy chỉnh khoảng cách, độ dịch `X / Y` chính xác và các nút sắp xếp nhanh: **Xếp dọc**, **Xếp ngang cạnh nhau**, **Phân bổ dọc / ngang**.
- **Khổ giấy**:
  - **Khớp theo vùng chọn** (tự động ôm sát tất cả các vùng trên trang cộng với lề)
  - **Đầy đủ chuẩn ISO**: `A0–A10`, `B0–B10`, `C0–C10`, `RA0–RA4`, `SRA0–SRA4`
  - **Chuẩn US**: `US Letter`, `Legal`, `Tabloid/Ledger`, `Half Letter`, `Junior Legal`, `Executive`, `Government Letter`, `Folio`, `ANSI A–E`, `ARCH A–E / E1`
  - **Khổ tùy chỉnh & kết hợp**: `mm / cm / in / pt`, ghép nhiều tờ (`A4×3`), nối hai khổ giấy (`A4 + A5`), trộn trục và ghi đè riêng từng trang
- **Lề, đường viền & căn chỉnh**: lề 4 cạnh, căn chỉnh trang `3×3` cho từng khối, đường viền (không viền / đường lưới mờ / đường viền Excel / cả hai).

---

## Phát lại & Xuất âm thanh (Tab Audio)

Tab **Audio** chuyên biệt phát các ô Excel đã chọn (cả biểu đồ đã chuyển đổi sử dụng đúng thế bấm và cách lên dây đã lưu, lẫn văn bản hợp âm thuần) và xuất tệp âm thanh hoàn toàn ngoại tuyến mà không cần backend:

- **1 ô = 1 ô nhịp, định dạng theo từng ô & triển khai cấu trúc bản nhạc**:
  - **Nhịp độ & Số chỉ nhịp** và **Kiểu chơi** hoạt động giống như định dạng ô trong Excel: áp dụng cho toàn bộ vùng chọn, một ô đơn lẻ hoặc bất kỳ nhóm ô nhịp nào (trong Excel hoặc trên dòng thời gian bằng cách nhấp chuột, giữ `Shift`, `Ctrl` hay nhấp vào tiêu đề đoạn), và mỗi ô đều lưu riêng BPM, số chỉ nhịp, tỷ lệ chia thời lượng hợp âm (`3 + 1`, v.v.) và kiểu chơi của chính nó.
  - Tự động triển khai dấu lặp (`|: ... :|`, `xN`), khung volta nhiều lần kết và lồng nhau (`[1-2.]`, `[1.]`, `[2.] :|`, `[3.]`), `Segno`, `Coda`, `To Coda`, `D.S.` / `D.S. con rep.`, `D.C.` / `D.C. con rep.`, `Fine`, dấu nghỉ (`N.C.`) và dấu lặp ô nhịp simile (`%`).
  - Hỗ trợ tùy chỉnh nhịp (`4/4`, `3/4`, `2/4`, `6/8`, `12/8`, `5/4`, `7/8`, tùy chỉnh), tốc độ (`BPM`), máy đếm nhịp và đánh dấu trực tiếp ô nhịp đang phát.
- **Kiểu chơi cho nhạc cụ có phím đàn**:
  - **Quạt chả (Strum)** — các mẫu có sẵn và trình chỉnh sửa lưới bước (`↓`, `↓s`, `↑`, `✕`, `B`, ngắt tiếng).
  - **Rải ngón (Fingerpicking)** — trình chỉnh sửa ma trận vai trò dây (`1`, `2`, `3`, `B2`, `B`).
  - **Đánh đơn** hoặc **Rải hợp âm (Arpeggio)** — phát một lần ở đầu mỗi hợp âm **hoặc lặp lại theo trường độ tiết tấu đã chọn** (`1/1`, `1/2.`, `1/2`, `1/4.`, `1/4`, `1/8.`, `1/8`, `1/8T`, `1/16`), với hướng đánh và thời gian lướt dây tùy chỉnh.
- **Kiểu chơi cho Piano**:
  - **Hợp âm khối (Block chord)**, **Rải (Arpeggio)** hoặc **Hợp âm tách nốt (Broken chord)** (trình chỉnh sửa ma trận bè).
  - Mỗi chế độ có thể phát **một lần ở đầu mỗi hợp âm** hoặc **lặp lại theo trường độ tiết tấu đã chọn** (tròn, trắng, đen, móc đơn, nốt chấm dôi và liên ba).
- **Mẫu âm thanh phòng thu `48 kHz` & tùy chỉnh tần số lấy mẫu**:
  - 10 ngân hàng mẫu phòng thu `48 kHz` tích hợp sẵn (guitar acoustic dây sắt & dây nilon, guitar điện, ukulele, bass, đại dương cầm, piano điện, đàn hạc/gảy) + bộ tổng hợp dự phòng độ trễ bằng không.
  - **3 chế độ tần số lấy mẫu trực tiếp**: **Tự động (Auto)** (`48 kHz` tự động chuyển về tần số hệ thống của trình điều khiển OS khi cần), **Hệ thống (System)** và **Thủ công (Manual)** (tự động lùi về tần số hệ thống an toàn nếu trình điều khiển âm thanh OS từ chối tần số đã yêu cầu).
- **Xuất tệp âm thanh ngoại tuyến**:
  - Xuất một cú nhấp sang **WAV** (`16-bit` / `24-bit PCM` với tần số lấy mẫu tùy chọn), **MP3** (`128 / 192 / 256 / 320 kbps`) và **MIDI** (`.mid`).

---

## Ngôn ngữ giao diện & Tự động cập nhật

- **Nguồn ngôn ngữ** (*Cài đặt → Ngôn ngữ giao diện*):
  - **Theo ngôn ngữ của Excel** (mặc định), **Theo ngôn ngữ hệ điều hành** hoặc **Thủ công** (85 ngôn ngữ).
  - Ngôn ngữ Excel/OS không được hỗ trợ sẽ tự động chuyển sang **tiếng Anh**.
  - Khi phát hiện tiếng Nga là ngôn ngữ Excel/OS, hộp thoại sẽ đề xuất chọn **tiếng Ukraina**, **tiếng Anh** hoặc **ngôn ngữ quốc gia của người dùng** (nếu được hỗ trợ).
- **Tự động cập nhật** (*Cài đặt → Tự động cập nhật*):
  - Tự động kiểm tra `version.json` khi khởi động.
  - Áp dụng bản cập nhật web mượt mà (hoặc qua nút **Cập nhật ngay**); liên kết trực tiếp tới trình cài đặt mới nhất khi manifest thay đổi.

---

## Phát triển cục bộ & Phát hành

Yêu cầu **Node.js 20+**.

```bash
npm install
npm test              # Chạy toàn bộ bộ kiểm thử Vitest
npm run dev           # Máy chủ phát triển HTTPS cục bộ tại https://localhost:3443
npm run build:pages   # Đóng gói tĩnh cho GitHub Pages + manifest.xml + version.json
```

### Phát hành phiên bản mới

1. Tăng số phiên bản trong `package.json`, commit và push lên `main` — GitHub Pages sẽ tự động triển khai.
2. Tạo tag và push để xây dựng và đính kèm `ExcelChordDiagrams-Setup-win.exe`, `ExcelChordDiagrams-Installer-macos.dmg`, `manifest.xml` và `SHA256SUMS.txt` vào **GitHub Releases**:

```bash
git tag v1.4.0
git push origin v1.4.0
```

---

## Giấy phép

Mã nguồn: [MIT License](../../LICENSE).
Phông chữ PDF nhúng sẵn (`Liberation Sans`): [SIL Open Font License 1.1](../../assets/fonts/OFL.txt).
Mẫu âm thanh phòng thu: CC0 1.0 Public Domain & `jlearman.jRhodes3c` (CC BY 4.0) — xem [assets/samples/LICENSES.md](../../assets/samples/LICENSES.md).
