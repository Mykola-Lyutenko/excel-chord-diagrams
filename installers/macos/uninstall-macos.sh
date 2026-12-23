#!/usr/bin/env bash
set -euo pipefail

TARGET="$HOME/Library/Containers/com.microsoft.Excel/Data/Documents/wef/excel-chord-diagrams.xml"
rm -f "$TARGET"
rm -rf "$HOME/Library/Containers/com.microsoft.Excel/Data/Library/Caches/com.microsoft.Excel" 2>/dev/null || true

echo "Excel Chord Diagrams has been uninstalled from Excel."
echo "Restart Microsoft Excel to finish removal."
