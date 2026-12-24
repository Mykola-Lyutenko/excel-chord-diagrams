# Excel Chord Diagrams

**[Українська (головна)](../../README.md)** | **[English](README.en.md)** | **Tiếng Việt** | [Tất cả 85 ngôn ngữ](../../README.md)

Tiện ích bổ sung cho Microsoft Excel giúp chuyển đổi ký hiệu hợp âm, tiến trình hợp âm và ký hiệu cấu trúc âm nhạc thành **biểu đồ hợp âm nhúng trực tiếp trong ô** — tích hợp **Vector PDF Studio 100% vector đa vùng độc lập** (không raster hóa, không nhiễu JPEG, không cần backend), **85 ngôn ngữ giao diện** và **tự động cập nhật**.

---

## Tính năng nổi bật

- **Nhúng trực tiếp trong ô**: biểu đồ thay thế văn bản ngay bên trong ô (`LocalImage` / *Place in Cell*) kèm cơ chế dự phòng OOXML tự động.
- **Hai chiều Ký hiệu ⇄ Biểu đồ**: văn bản gốc, thế bấm đã chọn, khóa thế bấm, nhạc cụ và cách lên dây được lưu trong `altText` của ảnh — dễ dàng khôi phục về văn bản, dịch giọng trực tiếp trên biểu đồ hoặc đổi thế bấm bất cứ lúc nào.
- **15 nhạc cụ + lên dây tùy chỉnh**: guitar 6/7/8 dây, guitalele, ukulele, mandolin, banjo 4/5 dây, bass 4/5 dây, domra, balalaika và piano 2 quãng tám. Chỉnh riêng từng dây hoặc dịch toàn bộ cách lên dây ±½ cung.
- **Tối ưu chuyển đổi toàn cục (thuật toán Viterbi)**: tự động chọn chuỗi thế bấm mượt mà nhất xuyên suốt tiến trình hợp âm (trong cùng một ô và giữa các ô lân cận trên cùng hàng), kể cả hợp âm mở đầu.
- **Nốt trầm chuẩn xác cho hợp âm đảo (slash chords)**: trong `C/G`, `D/F#`, `Am/F#`, nốt bass luôn được đảm bảo là cao độ trầm nhất.
- **Dấu lặp, khung volta, coda và segno**: ký hiệu vector sắc nét (`|:`, `:|`, `:|:`, `x2`, `[1.]`, `[2.]`, `Segno`, `Coda`, `To Coda`, `D.S.`, `D.C.`, `Fine`). Các hàng có ký hiệu phía trên tự động giãn cao hơn và các hợp âm cùng hàng nhận khoảng đệm trong suốt phía trên để mọi khung hợp âm giữ nguyên kích thước đồng đều.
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

---

## Cú pháp ký hiệu

### Hợp âm & Tiến trình hợp âm

| Cú pháp | Ý nghĩa |
| --- | --- |
| `Am`, `C`, `G7`, `Cmaj9`, `Dsus4`, `F#m7b5`, `Bdim7` | Hợp âm đơn (mặc định hệ Quốc tế `B`/`Bb`; có thể chọn hệ Châu Âu `H`/`B` trong Cài đặt) |
| `D/F#`, `C/G`, `Cadd9/E`, `Am/G` | Hợp âm đảo / slash chord (nốt bass luôn là nốt thấp nhất) |
| `Am F C G` hoặc `\| Am \| F \| C \| G \|` | Tiến trình trong một ô (`\|` vẽ vạch nhịp nét đứt) |

### Dấu lặp, Khung Volta, Coda & Điều hướng (Ký hiệu Quốc tế)

| Cú pháp | Ký hiệu hiển thị |
| --- | --- |
| `\|:` / `:\|` / `:\|:` | Vạch lặp mở / đóng / lặp kép |
| `:\| x2` / `:\| ×3` / `:\| 4x` | Vạch đóng lặp kèm số lần lặp |
| `[1.]`, `[2.]`, `[1-2.]`, `1. Am7` | Khung volta phía trên hợp âm |
| `Segno` hoặc `𝄋` | Dấu Segno |
| `Coda` hoặc `𝄌` hoặc `⊕` | Dấu Coda kèm nhãn |
| `To Coda` / `al Coda` / `→ Coda` | Chỉ dẫn nhảy tới Coda |
| `D.S.`, `D.S. al Coda`, `D.S. al Fine` | Quay lại Segno |
| `D.C.`, `D.C. al Coda`, `D.C. al Fine`, `Fine` | Quay lại đầu bài và kết thúc |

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
| **Đàn phím** | Piano / Synth (bàn phím 2 quãng tám có hợp âm đảo và dẫn giọng) |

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
git tag v1.1.0
git push origin v1.1.0
```

---

## Giấy phép

Mã nguồn: [MIT License](../../LICENSE).
Phông chữ PDF nhúng sẵn (`Liberation Sans`): [SIL Open Font License 1.1](../../assets/fonts/OFL.txt).
