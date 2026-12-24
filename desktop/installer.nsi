Unicode true
!include "MUI2.nsh"
!include "x64.nsh"
!include "LogicLib.nsh"
!include "FileFunc.nsh"
!include "..\tmp\version.nsh"
Var CheckMode
!define PRODUCT "梦隙之书"
!define EXE "梦隙之书.exe"
!define UNINST "Software\Microsoft\Windows\CurrentVersion\Uninstall\BookOfReverie"
!define ICONFILE "..\tmp\win-x64\resources\app\game.ico"
Name "梦隙之书"
Caption "梦隙之书 · 安装"
OutFile "..\dist\梦隙之书-安装包.exe"
InstallDir "E:\梦隙之书"
; NormalizeGameDirectory adds a dedicated game subfolder to disk roots.
AllowRootDirInstall true
RequestExecutionLevel user
!include "GameFiles.nsh"
CRCCheck on
ShowInstDetails nevershow
ShowUninstDetails nevershow
VIProductVersion "${GAME_VERSION_QUAD}"
VIAddVersionKey /LANG=2052 "ProductName" "梦隙之书"
VIAddVersionKey /LANG=2052 "FileDescription" "梦隙之书 · 安装程序"
VIAddVersionKey /LANG=2052 "FileVersion" "${GAME_VERSION_QUAD}"
VIAddVersionKey /LANG=2052 "ProductVersion" "${GAME_VERSION_QUAD}"
VIAddVersionKey /LANG=2052 "LegalCopyright" "梦隙之书 · 第三方许可随附"
!define MUI_ICON "${ICONFILE}"
!define MUI_UNICON "${ICONFILE}"
!define MUI_ABORTWARNING
!define MUI_WELCOMEPAGE_TITLE "欢迎来到梦隙之书"
!define MUI_WELCOMEPAGE_TEXT "一场从自己的卧室开始的第一人称解谜旅程。$\r$\n$\r$\nv${GAME_VERSION} 正式版　包含完整的渡河旅程与通关短片《留两个座》。$\r$\n更新会保留已有的游戏存档。$\r$\n$\r$\n点击「下一步」选择安装磁盘和文件夹。安装后可从桌面或开始菜单启动游戏。$\r$\n$\r$\n安装前，请退出正在运行的《梦隙之书》。"
!define MUI_FINISHPAGE_RUN "$INSTDIR\${EXE}"
!define MUI_FINISHPAGE_RUN_TEXT "启动梦隙之书"
!define MUI_FINISHPAGE_RUN_NOTCHECKED
!define MUI_FINISHPAGE_TITLE "梦境已准备好"
!define MUI_FINISHPAGE_TEXT "从桌面或开始菜单启动游戏。$\r$\n首次启动默认全屏，按 F11 切换窗口。$\r$\n$\r$\n已点亮远帆的玩家可从「选择关卡」重游渡河。"
!insertmacro MUI_PAGE_WELCOME
!define MUI_DIRECTORYPAGE_TEXT_TOP "点击「浏览」选择磁盘和文件夹，也可以直接输入路径，例如 E:\Games\梦隙之书。只选盘符会自动添加游戏子目录。$\r$\n$\r$\n首次安装请选择空文件夹。更新时沿用原安装目录，存档将保留。"
!define MUI_DIRECTORYPAGE_TEXT_DESTINATION "游戏安装位置"
!define MUI_PAGE_CUSTOMFUNCTION_LEAVE ConfirmGameDirectory
!insertmacro MUI_PAGE_DIRECTORY
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "SimpChinese"
!include "InstallLocation.nsh"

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
    StrCpy $INSTDIR "$PLUGINSDIR\ReverieCheck\中文 目录"
    Return
  ${EndIf}
  ${IfNot} ${FileExists} "E:\*.*"
  ${AndIf} $INSTDIR == "E:\梦隙之书"
    StrCpy $INSTDIR "$LOCALAPPDATA\Programs\BookOfReverie"
  ${EndIf}
  SetRegView 64
  ReadRegStr $0 HKCU "${UNINST}" "InstallLocation"
  Call RestoreGameDirectory
FunctionEnd

Section "游戏"
  SetShellVarContext current
  SetRegView 64
  ; Check again immediately before extraction, including /S and self-tests.
  Call ValidateGameDirectory
  ${If} $LocationError != ""
    MessageBox MB_ICONSTOP|MB_OK "$LocationError" /SD IDOK
    SetErrorLevel 43
    Abort
  ${EndIf}
  ClearErrors
  !insertmacro WriteGameFiles "$INSTDIR"
  ${If} ${Errors}
    SetErrorLevel 44
    Abort "无法写入游戏文件，请检查磁盘空间和写入权限。"
  ${EndIf}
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
  WriteRegStr HKCU "${UNINST}" "DisplayVersion" "${GAME_VERSION}"
  WriteRegStr HKCU "${UNINST}" "DisplayIcon" "$INSTDIR\梦隙之书.exe"
  WriteRegStr HKCU "${UNINST}" "InstallLocation" "$INSTDIR"
  WriteRegStr HKCU "${UNINST}" "UninstallString" '"$INSTDIR\卸载梦隙之书.exe"'
  WriteRegDWORD HKCU "${UNINST}" "NoModify" 1
  WriteRegDWORD HKCU "${UNINST}" "NoRepair" 1
SectionEnd

Section "Uninstall"
  SetShellVarContext current
  SetRegView 64
  ReadRegStr $0 HKCU "${UNINST}" "InstallLocation"
  ${If} $0 != "$INSTDIR"
    MessageBox MB_ICONEXCLAMATION|MB_OK "此处不是当前登记的游戏安装位置。请从 Windows「已安装的应用」中卸载游戏。" /SD IDOK
    SetErrorLevel 45
    Abort
  ${EndIf}
  !insertmacro CheckGameClosed
  ${If} $LocationError != ""
    MessageBox MB_ICONEXCLAMATION|MB_OK "$LocationError" /SD IDOK
    SetErrorLevel 43
    Abort
  ${EndIf}
  SetOutPath "$TEMP"
  !include "..\tmp\removeFiles.nsh"
  Delete "$DESKTOP\梦隙之书.lnk"
  Delete "$SMPROGRAMS\梦隙之书.lnk"
  DeleteRegKey HKCU "${UNINST}"
  Delete "$INSTDIR\卸载梦隙之书.exe"
  RMDir "$INSTDIR"
SectionEnd