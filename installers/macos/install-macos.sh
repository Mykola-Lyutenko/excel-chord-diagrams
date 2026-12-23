#!/usr/bin/env bash
set -euo pipefail

# Standalone macOS sideload installer (no sudo required)
MANIFEST_URL="https://mykola-lyutenko.github.io/excel-chord-diagrams/manifest.xml"
WEF_DIR="$HOME/Library/Containers/com.microsoft.Excel/Data/Documents/wef"
TARGET="$WEF_DIR/excel-chord-diagrams.xml"

mkdir -p "$WEF_DIR"
if [[ "${1:-}" != "" && -f "$1" ]]; then
  cp "$1" "$TARGET"
else
  curl -fsSL "$MANIFEST_URL" -o "$TARGET"
fi

rm -rf "$HOME/Library/Containers/com.microsoft.Excel/Data/Library/Caches/com.microsoft.Excel" 2>/dev/null || true
echo "Excel Chord Diagrams installed to $TARGET"
echo "Restart Microsoft Excel to load the add-in."
