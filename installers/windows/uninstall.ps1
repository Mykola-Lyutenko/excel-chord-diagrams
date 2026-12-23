<#
.SYNOPSIS
  Cleanly removes the Excel Chord Diagrams Office Add-in for the current Windows user.
#>
$ErrorActionPreference = "SilentlyContinue"

$addinId = "9c4e18f2-6b3a-4d71-8e95-2a7c4f0d81b3"
$installDir = Join-Path $env:LOCALAPPDATA "ExcelChordDiagrams"
$devKey = "HKCU:\SOFTWARE\Microsoft\Office\16.0\Wef\Developer"
$uninstKey = "HKCU:\Software\Microsoft\Windows\CurrentVersion\Uninstall\{9C4E18F2-6B3A-4D71-8E95-2A7C4F0D81B3}"

if (Test-Path $devKey) {
  Remove-ItemProperty -Path $devKey -Name $addinId -Force
}
if (Test-Path $uninstKey) {
  Remove-Item -Path $uninstKey -Recurse -Force
}

$wefCache = Join-Path $env:LOCALAPPDATA "Microsoft\Office\16.0\Wef"
if (Test-Path $wefCache) {
  Remove-Item -Path $wefCache -Recurse -Force
}

if (Test-Path $installDir) {
  # Remove manifest & icon immediately; directory itself may be cleaned after script exits
  Remove-Item -Path (Join-Path $installDir "manifest.xml") -Force
  Remove-Item -Path (Join-Path $installDir "icon.ico") -Force
}

Write-Host "Excel Chord Diagrams has been uninstalled. Restart Excel to complete removal."
