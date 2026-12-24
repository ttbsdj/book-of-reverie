; Launched only from the miniature test installer's temporary directory.
Unicode true
!include "LogicLib.nsh"
!include "FileFunc.nsh"
!define EXE "梦隙之书.exe"
Name "验证游戏安装目录"
OutFile "fixture-game.exe"
RequestExecutionLevel user
SilentInstall silent
!include "InstallLocation.nsh"

!macro ExpectLocationError code
  Call ValidateGameDirectory
  ${If} $LocationError == ""
    SetErrorLevel ${code}
    Quit
  ${EndIf}
!macroend

Section
  ${GetParameters} $0
  ${If} $0 != "--reverie-check"
    SetErrorLevel 50
    Quit
  ${EndIf}
  IfFileExists "$EXEDIR\resources\app\media\last-show.mp4" +3
  SetErrorLevel 60
  Quit
  InitPluginsDir
  ${GetRoot} "$PLUGINSDIR" $5
  StrCpy $INSTDIR "$5\"
  ; Normalise only. Never write files at an actual drive root.
  Call NormalizeGameDirectory
  ${If} $INSTDIR != "$5\梦隙之书"
    SetErrorLevel 51
    Quit
  ${EndIf}
  StrCpy $INSTDIR "$5relative"
  !insertmacro ExpectLocationError 52
  StrCpy $INSTDIR "$PLUGINSDIR\Games\中文 空格\"
  Call ConfirmGameDirectory
  Call ConfirmGameDirectory
  FileOpen $7 "$INSTDIR\保留文件.txt" w
  FileWrite $7 "preserved"
  FileClose $7
  !insertmacro ExpectLocationError 53
  StrCpy $INSTDIR "$INSTDIR\保留文件.txt\not-a-folder"
  !insertmacro ExpectLocationError 54
  StrCpy $INSTDIR "$PLUGINSDIR\Games\中文 空格"
  ; A stale registry location without game files is not an upgrade.
  StrCpy $0 "$INSTDIR"
  Call RestoreGameDirectory
  !insertmacro ExpectLocationError 57
  FileOpen $7 "$INSTDIR\卸载梦隙之书.exe" w
  FileClose $7
  CreateDirectory "$INSTDIR\resources\app"
  FileOpen $7 "$INSTDIR\resources\app\package.json" w
  FileClose $7
  StrCpy $0 "$INSTDIR"
  StrCpy $INSTDIR "E:\梦隙之书"
  Call RestoreGameDirectory
  ${If} $INSTDIR != "$PLUGINSDIR\Games\中文 空格"
    SetErrorLevel 58
    Quit
  ${EndIf}
  Call ConfirmGameDirectory
  FileOpen $7 "$INSTDIR\保留文件.txt" r
  FileRead $7 $8
  FileClose $7
  ${If} $8 != "preserved"
    SetErrorLevel 55
    Quit
  ${EndIf}
  FileOpen $7 "$INSTDIR\${EXE}" w
  FileWrite $7 "fixture"
  !insertmacro ExpectLocationError 56
  FileClose $7
  Call ConfirmGameDirectory
  StrCpy $INSTDIR "$PLUGINSDIR\Other"
  !insertmacro ExpectLocationError 59
  SetErrorLevel 0
SectionEnd