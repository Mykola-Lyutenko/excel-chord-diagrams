; Excel Chord Diagrams — Windows Installer (Inno Setup 6)
; Compiles into a standalone ExcelChordDiagrams-Setup-win.exe with zero admin privileges required.

#ifndef AppVersion
  #define AppVersion "1.0.0"
#endif

#ifndef ManifestSource
  #define ManifestSource "..\..\dist\manifest.xml"
#endif

#define AppName "Excel Chord Diagrams"
#define AppPublisher "Mykola Lyutenko"
#define AppURL "https://github.com/Mykola-Lyutenko/excel-chord-diagrams"
#define AddinId "9c4e18f2-6b3a-4d71-8e95-2a7c4f0d81b3"

[Setup]
AppId={{9C4E18F2-6B3A-4D71-8E95-2A7C4F0D81B3}
AppName={#AppName}
AppVersion={#AppVersion}
AppVerName={#AppName} {#AppVersion}
AppPublisher={#AppPublisher}
AppPublisherURL={#AppURL}
AppSupportURL={#AppURL}/issues
AppUpdatesURL={#AppURL}/releases
DefaultDirName={localappdata}\ExcelChordDiagrams
DisableDirPage=yes
DisableProgramGroupPage=yes
PrivilegesRequired=lowest
PrivilegesRequiredOverridesAllowed=commandline
OutputDir=..\..\release-artifacts
OutputBaseFilename=ExcelChordDiagrams-Setup-win
SetupIconFile=..\..\assets\icon.ico
UninstallDisplayIcon={app}\icon.ico
UninstallDisplayName={#AppName} (Excel Add-in)
Compression=lzma2/ultra64
SolidCompression=yes
WizardStyle=modern
ArchitecturesAllowed=x64compatible x86compatible arm64

[Languages]
Name: "ukrainian"; MessagesFile: "compiler:Languages\Ukrainian.isl"
Name: "english"; MessagesFile: "compiler:Default.isl"

[CustomMessages]
ukrainian.FinishNote=Надбудову «Excel Chord Diagrams» успішно встановлено!%n%nПерезапустіть Microsoft Excel — кнопка «Сітки акордів» з'явиться на вкладці «Основне» (або у Вставлення → Надбудови → Надбудови розробника).
english.FinishNote=Excel Chord Diagrams has been installed!%n%nRestart Microsoft Excel — the "Chord Diagrams" button will appear on the Home ribbon (or under Insert → Add-ins → Developer Add-ins).

[Files]
Source: "{#ManifestSource}"; DestDir: "{app}"; DestName: "manifest.xml"; Flags: ignoreversion
Source: "..\..\assets\icon.ico"; DestDir: "{app}"; Flags: ignoreversion
Source: "..\..\LICENSE"; DestDir: "{app}"; Flags: ignoreversion

[Registry]
; Official Microsoft Office Desktop sideload registry key (HKCU — no admin or SMB share required)
Root: HKCU; Subkey: "SOFTWARE\Microsoft\Office\16.0\Wef\Developer"; ValueType: string; ValueName: "{#AddinId}"; ValueData: "{app}\manifest.xml"; Flags: uninsdeletevalue

[Code]
procedure ClearOfficeWefCache;
var
  WefCacheDir: String;
begin
  WefCacheDir := ExpandConstant('{localappdata}\Microsoft\Office\16.0\Wef');
  if DirExists(WefCacheDir) then
  begin
    DelTree(WefCacheDir, True, True, True);
  end;
end;

procedure CurStepChanged(CurStep: TSetupStep);
begin
  if CurStep = ssPostInstall then
  begin
    ClearOfficeWefCache;
  end;
end;

procedure CurUninstallStepChanged(CurUninstallStep: TUninstallStep);
begin
  if CurUninstallStep = usPostUninstall then
  begin
    ClearOfficeWefCache;
  end;
end;

procedure InitializeWizard;
begin
  WizardForm.FinishedLabel.Caption := ExpandConstant('{cm:FinishNote}');
end;
