Unicode true
Name "梦隙之书"
OutFile "..\dist\梦隙之书.exe"
RequestExecutionLevel user
Caption "梦隙之书"
Icon "..\tmp\win-x64\resources\app\game.ico"
SilentInstall silent
AutoCloseWindow true
SetCompressor /SOLID lzma
SetCompressorDictSize 32
SetDatablockOptimize on
CRCCheck on
!include "..\tmp\version.nsh"
VIProductVersion "${GAME_VERSION_QUAD}"
VIAddVersionKey /LANG=2052 "ProductName" "梦隙之书"
VIAddVersionKey /LANG=2052 "FileDescription" "梦隙之书 · 第一人称解谜冒险（免安装）"
VIAddVersionKey /LANG=2052 "FileVersion" "${GAME_VERSION_QUAD}"
VIAddVersionKey /LANG=2052 "ProductVersion" "${GAME_VERSION}"
VIAddVersionKey /LANG=2052 "LegalCopyright" "梦隙之书 · 附带第三方许可说明"
VIAddVersionKey /LANG=2052 "OriginalFilename" "梦隙之书.exe"
!include "FileFunc.nsh"
!include "x64.nsh"
!include "LogicLib.nsh"
LoadLanguageFile "${NSISDIR}\Contrib\Language files\SimpChinese.nlf"

Section
  ${GetParameters} $0
  ${If} ${RunningX64}
    InitPluginsDir
    ${If} $0 != "--reverie-check"
      Banner::show /NOUNLOAD "梦隙之书" "正在准备梦境，请稍候…"
    ${EndIf}
    SetOutPath "$PLUGINSDIR\Reverie"
    File /r "..\tmp\win-x64\*.*"
    ${If} $0 == "--reverie-check"
      ExecWait '"$PLUGINSDIR\Reverie\梦隙之书.exe" --reverie-check' $1
    ${Else}
      Banner::destroy
      ExecWait '"$PLUGINSDIR\Reverie\梦隙之书.exe" --portable' $1
    ${EndIf}
    ${If} ${Errors}
      SetErrorLevel 41
    ${Else}
      SetErrorLevel $1
    ${EndIf}
    SetOutPath "$TEMP"
  ${Else}
    MessageBox MB_OK|MB_ICONSTOP "梦隙之书需要 64 位 Windows。"
    SetErrorLevel 42
  ${EndIf}
SectionEnd
