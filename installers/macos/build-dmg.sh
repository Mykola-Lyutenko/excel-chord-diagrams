#!/usr/bin/env bash
set -euo pipefail

# Builds a native macOS disk image (ExcelChordDiagrams-Installer-macos.dmg) on Linux/macOS
# containing double-clickable GUI apps:
#   - Install Excel Chord Diagrams.app
#   - Uninstall Excel Chord Diagrams.app
# Works universally on both Apple Silicon (arm64) and Intel (x86_64) Macs with zero admin rights.

VERSION="${1:-1.0.0}"
MANIFEST_SRC="${2:-dist/manifest.xml}"
OUT_DIR="${3:-release-artifacts}"

if [[ ! -f "$MANIFEST_SRC" ]]; then
  echo "Error: production manifest not found at $MANIFEST_SRC" >&2
  exit 1
fi

WORK_DIR="$(mktemp -d)"
trap 'rm -rf "$WORK_DIR"' EXIT

STAGE="$WORK_DIR/stage"
INSTALL_APP="$STAGE/Install Excel Chord Diagrams.app"
UNINSTALL_APP="$STAGE/Uninstall Excel Chord Diagrams.app"

mkdir -p \
  "$INSTALL_APP/Contents/MacOS" \
  "$INSTALL_APP/Contents/Resources" \
  "$UNINSTALL_APP/Contents/MacOS" \
  "$UNINSTALL_APP/Contents/Resources" \
  "$OUT_DIR"

cp "$MANIFEST_SRC" "$INSTALL_APP/Contents/Resources/manifest.xml"
cp "LICENSE" "$STAGE/LICENSE.txt"

cat > "$INSTALL_APP/Contents/Info.plist" << EOF
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>CFBundleExecutable</key>
  <string>install</string>
  <key>CFBundleIdentifier</key>
  <string>io.github.mykola-lyutenko.excel-chord-diagrams.installer</string>
  <key>CFBundleName</key>
  <string>Install Excel Chord Diagrams</string>
  <key>CFBundlePackageType</key>
  <string>APPL</string>
  <key>CFBundleShortVersionString</key>
  <string>${VERSION}</string>
  <key>LSUIElement</key>
  <true/>
</dict>
</plist>
EOF

cat > "$INSTALL_APP/Contents/MacOS/install" << 'EOF'
#!/usr/bin/env bash
set -euo pipefail

RES_DIR="$(cd "$(dirname "$0")/../Resources" && pwd)"
WEF_DIR="$HOME/Library/Containers/com.microsoft.Excel/Data/Documents/wef"
TARGET="$WEF_DIR/excel-chord-diagrams.xml"

mkdir -p "$WEF_DIR"
cp "$RES_DIR/manifest.xml" "$TARGET"
rm -rf "$HOME/Library/Containers/com.microsoft.Excel/Data/Library/Caches/com.microsoft.Excel" 2>/dev/null || true

osascript -e 'display dialog "Excel Chord Diagrams встановлено!\n\nПерезапустіть Microsoft Excel — кнопка «Сітки акордів» з'\''явиться у Вставлення → Надбудови → Мої надбудови (або на вкладці Основне).\n\nExcel Chord Diagrams has been installed! Restart Microsoft Excel to use it." with title "Excel Chord Diagrams" buttons {"OK"} default button "OK"' >/dev/null 2>&1 || true
EOF
chmod +x "$INSTALL_APP/Contents/MacOS/install"

cat > "$UNINSTALL_APP/Contents/Info.plist" << EOF
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>CFBundleExecutable</key>
  <string>uninstall</string>
  <key>CFBundleIdentifier</key>
  <string>io.github.mykola-lyutenko.excel-chord-diagrams.uninstaller</string>
  <key>CFBundleName</key>
  <string>Uninstall Excel Chord Diagrams</string>
  <key>CFBundlePackageType</key>
  <string>APPL</string>
  <key>CFBundleShortVersionString</key>
  <string>${VERSION}</string>
  <key>LSUIElement</key>
  <true/>
</dict>
</plist>
EOF

cat > "$UNINSTALL_APP/Contents/MacOS/uninstall" << 'EOF'
#!/usr/bin/env bash
set -euo pipefail

TARGET="$HOME/Library/Containers/com.microsoft.Excel/Data/Documents/wef/excel-chord-diagrams.xml"
rm -f "$TARGET"
rm -rf "$HOME/Library/Containers/com.microsoft.Excel/Data/Library/Caches/com.microsoft.Excel" 2>/dev/null || true

osascript -e 'display dialog "Excel Chord Diagrams видалено з Microsoft Excel.\nПерезапустіть Excel для завершення видалення.\n\nExcel Chord Diagrams has been uninstalled. Restart Microsoft Excel." with title "Excel Chord Diagrams" buttons {"OK"} default button "OK"' >/dev/null 2>&1 || true
EOF
chmod +x "$UNINSTALL_APP/Contents/MacOS/uninstall"

FINAL_DMG="$OUT_DIR/ExcelChordDiagrams-Installer-macos.dmg"
genisoimage \
  -D \
  -V "Excel Chord Diagrams ${VERSION}" \
  -no-pad \
  -R \
  -apple \
  -o "$FINAL_DMG" \
  "$STAGE"

echo "Built macOS DMG installer -> $FINAL_DMG"
