<#
.SYNOPSIS
  Installs the production Excel Chord Diagrams Office Add-in for the current Windows user
  (no administrator rights or local server required).
#>
[CmdletBinding()]
param(
  [string]$ManifestPath = (Join-Path $PSScriptRoot "..\..\dist\manifest.xml"),
  [string]$Version = "1.0.0",
  [switch]$RemoveDevCatalog
)

$ErrorActionPreference = "Stop"

$addinId = "9c4e18f2-6b3a-4d71-8e95-2a7c4f0d81b3"
$installDir = Join-Path $env:LOCALAPPDATA "ExcelChordDiagrams"
$targetManifest = Join-Path $installDir "manifest.xml"
$uninstallScriptDest = Join-Path $installDir "uninstall.ps1"
$iconSrc = Join-Path $PSScriptRoot "..\..\assets\icon.ico"
$iconDest = Join-Path $installDir "icon.ico"

if (-not (Test-Path $ManifestPath)) {
  throw "Production manifest.xml not found at: $ManifestPath. Run 'npm run build:pages' first."
}

New-Item -ItemType Directory -Path $installDir -Force | Out-Null
Copy-Item -Path $ManifestPath -Destination $targetManifest -Force
Copy-Item -Path (Join-Path $PSScriptRoot "uninstall.ps1") -Destination $uninstallScriptDest -Force
if (Test-Path $iconSrc) {
  Copy-Item -Path $iconSrc -Destination $iconDest -Force
}

# Register add-in in Microsoft Office Desktop WEF Developer key (HKCU, zero admin rights)
$devKey = "HKCU:\SOFTWARE\Microsoft\Office\16.0\Wef\Developer"
if (-not (Test-Path $devKey)) {
  New-Item -Path $devKey -Force | Out-Null
}
New-ItemProperty -Path $devKey -Name $addinId -Value $targetManifest -PropertyType String -Force | Out-Null

# Optionally remove old local development TrustedCatalog pointing to excel-chord-diagrams
if ($RemoveDevCatalog) {
  $catalogsRoot = "HKCU:\SOFTWARE\Microsoft\Office\16.0\WEF\TrustedCatalogs"
  if (Test-Path $catalogsRoot) {
    Get-ChildItem -Path $catalogsRoot | ForEach-Object {
      $url = (Get-ItemProperty -Path $_.PSPath -ErrorAction SilentlyContinue).Url
      if ($url -and $url -like "*excel-chord-diagrams*") {
        Remove-Item -Path $_.PSPath -Recurse -Force
        Write-Host "Removed old dev TrustedCatalog: $url"
      }
    }
  }
}

# Register clean Windows Settings -> Apps uninstaller entry (HKCU)
$uninstKey = "HKCU:\Software\Microsoft\Windows\CurrentVersion\Uninstall\{9C4E18F2-6B3A-4D71-8E95-2A7C4F0D81B3}"
New-Item -Path $uninstKey -Force | Out-Null
New-ItemProperty -Path $uninstKey -Name "DisplayName" -Value "Excel Chord Diagrams (Excel Add-in)" -PropertyType String -Force | Out-Null
New-ItemProperty -Path $uninstKey -Name "DisplayVersion" -Value $Version -PropertyType String -Force | Out-Null
New-ItemProperty -Path $uninstKey -Name "Publisher" -Value "Mykola Lyutenko" -PropertyType String -Force | Out-Null
New-ItemProperty -Path $uninstKey -Name "InstallLocation" -Value $installDir -PropertyType String -Force | Out-Null
New-ItemProperty -Path $uninstKey -Name "URLInfoAbout" -Value "https://github.com/Mykola-Lyutenko/excel-chord-diagrams" -PropertyType String -Force | Out-Null
if (Test-Path $iconDest) {
  New-ItemProperty -Path $uninstKey -Name "DisplayIcon" -Value $iconDest -PropertyType String -Force | Out-Null
}
New-ItemProperty -Path $uninstKey -Name "UninstallString" -Value "powershell.exe -NoProfile -ExecutionPolicy Bypass -File `"$uninstallScriptDest`"" -PropertyType String -Force | Out-Null
New-ItemProperty -Path $uninstKey -Name "NoModify" -Value 1 -PropertyType DWord -Force | Out-Null
New-ItemProperty -Path $uninstKey -Name "NoRepair" -Value 1 -PropertyType DWord -Force | Out-Null

# Clear Office WEF cache so Excel loads the fresh production manifest cleanly
$wefCache = Join-Path $env:LOCALAPPDATA "Microsoft\Office\16.0\Wef"
if (Test-Path $wefCache) {
  Remove-Item -Path $wefCache -Recurse -Force -ErrorAction SilentlyContinue
}

Write-Host "Installed Excel Chord Diagrams ($Version) -> $targetManifest"
