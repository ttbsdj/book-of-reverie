Unicode true
!include "MUI2.nsh"
!include "x64.nsh"
!include "LogicLib.nsh"
!include "FileFunc.nsh"
Var CheckMode
!define PRODUCT "梦隙之书"
!define EXE "梦隙之书.exe"
!define UNINST "Software\Microsoft\Windows\CurrentVersion\Uninstall\BookOfReverie"
!define ICONFILE "..\tmp\win-x64\resources\app\game.ico"
Name "梦隙之书"
Caption "梦隙之书 · 安装"
OutFile "..\dist\梦隙之书-安装包.exe"
InstallDir "$LOCALAPPDATA\Programs\BookOfReverie"
RequestExecutionLevel user
SetCompressor /SOLID lzma
SetCompressorDictSize 32
CRCCheck on
ShowInstDetails nevershow
ShowUninstDetails nevershow
VIProductVersion "1.0.0.0"
VIAddVersionKey /LANG=2052 "ProductName" "梦隙之书"
VIAddVersionKey /LANG=2052 "FileDescription" "梦隙之书 · 安装程序"
VIAddVersionKey /LANG=2052 "FileVersion" "1.0.0.0"
VIAddVersionKey /LANG=2052 "ProductVersion" "1.0.0.0"
VIAddVersionKey /LANG=2052 "LegalCopyright" "梦隙之书 · 第三方许可随附"
!define MUI_ICON "${ICONFILE}"
!define MUI_UNICON "${ICONFILE}"
!define MUI_ABORTWARNING
!define MUI_WELCOMEPAGE_TITLE "欢迎来到梦隙之书"
!define MUI_WELCOMEPAGE_TEXT "一场从自己的卧室开始的第一人称解谜旅程。$\r$\n$\r$\n序章　晨光卧室 · 云上花庭$\r$\n第一关　萤光秘林 · 树心阁$\r$\n$\r$\n游戏将安装到当前用户的本地程序文件夹，并在桌面和开始菜单中创建快捷方式。$\r$\n$\r$\n更新已有版本前，请先退出游戏。"
!define MUI_FINISHPAGE_RUN "$INSTDIR\${EXE}"
!define MUI_FINISHPAGE_RUN_TEXT "启动梦隙之书"
!define MUI_FINISHPAGE_RUN_NOTCHECKED
!define MUI_FINISHPAGE_TITLE "梦境已准备好"
!define MUI_FINISHPAGE_TEXT "从桌面或开始菜单启动游戏。$\r$\n首次启动默认全屏，按 F11 切换窗口。$\r$\n$\r$\n在标题画面选择「第一关试玩」可直接进入森林。"
!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "SimpChinese"

Function .onInit
  ${IfNot} ${RunningX64}
    MessageBox MB_OK|MB_ICONSTOP "梦隙之书需要 64 位 Windows。"
    Abort
  ${EndIf}
  ${GetParameters} $0
  ${If} $0 == "--reverie-check"
    StrCpy $CheckMode "yes"
    SetSilent silent
    InitPluginsDir
    StrCpy $INSTDIR "$PLUGINSDIR\ReverieCheck"
  ${EndIf}
FunctionEnd

Section "游戏"
  SetShellVarContext current
  SetRegView 64
  SetOutPath "$INSTDIR"
  File /r "..\tmp\win-x64\*.*"
  ${If} $CheckMode == "yes"
    ExecWait '"$INSTDIR\梦隙之书.exe" --reverie-check' $1
    ${If} ${Errors}
      SetErrorLevel 41
    ${Else}
      SetErrorLevel $1
    ${EndIf}
    SetOutPath "$TEMP"
    Quit
  ${EndIf}
  WriteUninstaller "$INSTDIR\卸载梦隙之书.exe"
  CreateShortCut "$DESKTOP\梦隙之书.lnk" "$INSTDIR\梦隙之书.exe"
  CreateShortCut "$SMPROGRAMS\梦隙之书.lnk" "$INSTDIR\梦隙之书.exe"
  WriteRegStr HKCU "${UNINST}" "DisplayName" "梦隙之书"
  WriteRegStr HKCU "${UNINST}" "DisplayVersion" "1.0.0"
  WriteRegStr HKCU "${UNINST}" "DisplayIcon" "$INSTDIR\梦隙之书.exe"
  WriteRegStr HKCU "${UNINST}" "InstallLocation" "$INSTDIR"
  WriteRegStr HKCU "${UNINST}" "UninstallString" '"$INSTDIR\卸载梦隙之书.exe"'
  WriteRegDWORD HKCU "${UNINST}" "NoModify" 1
  WriteRegDWORD HKCU "${UNINST}" "NoRepair" 1
SectionEnd

Section "Uninstall"
  SetShellVarContext current
  SetRegView 64
  Delete "$DESKTOP\梦隙之书.lnk"
  Delete "$SMPROGRAMS\梦隙之书.lnk"
  !include "..\tmp\removeFiles.nsh"
  Delete "$INSTDIR\卸载梦隙之书.exe"
  RMDir "$INSTDIR"
  DeleteRegKey HKCU "${UNINST}"
SectionEnd
