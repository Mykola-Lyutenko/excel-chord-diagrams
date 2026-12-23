#!/usr/bin/env bash
set -euo pipefail

# Builds a native macOS .pkg installer (ExcelChordDiagrams-Installer-macos.pkg)
# using Apple's built-in pkgbuild & productbuild tools.

VERSION="${1:-1.0.0}"
MANIFEST_SRC="${2:-dist/manifest.xml}"
OUT_DIR="${3:-release-artifacts}"

if [[ ! -f "$MANIFEST_SRC" ]]; then
  echo "Error: production manifest not found at $MANIFEST_SRC" >&2
  exit 1
fi

WORK_DIR="$(mktemp -d)"
trap 'rm -rf "$WORK_DIR"' EXIT

PKG_ROOT="$WORK_DIR/root"
SCRIPTS_DIR="$WORK_DIR/scripts"
mkdir -p "$PKG_ROOT/Library/Application Support/ExcelChordDiagrams" "$SCRIPTS_DIR" "$OUT_DIR"

cp "$MANIFEST_SRC" "$PKG_ROOT/Library/Application Support/ExcelChordDiagrams/manifest.xml"
cp "LICENSE" "$PKG_ROOT/Library/Application Support/ExcelChordDiagrams/LICENSE"
cp "installers/macos/uninstall-macos.sh" "$PKG_ROOT/Library/Application Support/ExcelChordDiagrams/Uninstall Excel Chord Diagrams.command"
chmod +x "$PKG_ROOT/Library/Application Support/ExcelChordDiagrams/Uninstall Excel Chord Diagrams.command"

cat > "$SCRIPTS_DIR/postinstall" << 'EOF'
#!/usr/bin/env bash
set -euo pipefail

CONSOLE_USER="$(stat -f '%Su' /dev/console || echo "${USER:-}")"
if [[ -z "$CONSOLE_USER" || "$CONSOLE_USER" == "root" ]]; then
  CONSOLE_USER="${USER:-}"
fi

USER_HOME="$(dscl . -read "/Users/$CONSOLE_USER" NFSHomeDirectory 2>/dev/null | awk '{print $2}' || true)"
if [[ -z "$USER_HOME" ]]; then
  USER_HOME="/Users/$CONSOLE_USER"
fi

WEF_DIR="$USER_HOME/Library/Containers/com.microsoft.Excel/Data/Documents/wef"
mkdir -p "$WEF_DIR"
cp "/Library/Application Support/ExcelChordDiagrams/manifest.xml" "$WEF_DIR/excel-chord-diagrams.xml"
chown -R "$CONSOLE_USER:staff" "$WEF_DIR" 2>/dev/null || true

# Clear Excel macOS WEF cache so the add-in updates cleanly on next launch
CACHE_DIR="$USER_HOME/Library/Containers/com.microsoft.Excel/Data/Library/Caches/com.microsoft.Excel"
rm -rf "$CACHE_DIR" 2>/dev/null || true
exit 0
EOF
chmod +x "$SCRIPTS_DIR/postinstall"

COMPONENT_PKG="$WORK_DIR/ExcelChordDiagrams-component.pkg"
FINAL_PKG="$OUT_DIR/ExcelChordDiagrams-Installer-macos.pkg"

pkgbuild \
  --root "$PKG_ROOT" \
  --scripts "$SCRIPTS_DIR" \
  --identifier "io.github.mykola-lyutenko.excel-chord-diagrams" \
  --version "$VERSION" \
  --install-location "/" \
  "$COMPONENT_PKG"

cat > "$WORK_DIR/distribution.xml" << EOF
<?xml version="1.0" encoding="utf-8"?>
<installer-gui-script minSpecVersion="2">
  <title>Excel Chord Diagrams ${VERSION}</title>
  <options customize="never" require-scripts="false" hostArchitectures="x86_64,arm64"/>
  <choices-outline>
    <line choice="default">
      <line choice="io.github.mykola-lyutenko.excel-chord-diagrams"/>
    </line>
  </choices-outline>
  <choice id="default"/>
  <choice id="io.github.mykola-lyutenko.excel-chord-diagrams" visible="false">
    <pkg-ref id="io.github.mykola-lyutenko.excel-chord-diagrams"/>
  </choice>
  <pkg-ref id="io.github.mykola-lyutenko.excel-chord-diagrams" version="${VERSION}" onConclusion="none">ExcelChordDiagrams-component.pkg</pkg-ref>
</installer-gui-script>
EOF

productbuild \
  --distribution "$WORK_DIR/distribution.xml" \
  --package-path "$WORK_DIR" \
  "$FINAL_PKG"

echo "Built macOS installer -> $FINAL_PKG"
