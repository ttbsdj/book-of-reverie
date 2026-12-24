; The page and silent setup share one destination policy. Only the selected
; directory may be probed. Never remove an existing directory or move its files.
Var PreviousDir
Var LocationError

; $0 is the InstallLocation from the current user's uninstall entry. Check
; both installation markers before allowing an update into a nonempty folder.
Function RestoreGameDirectory
  StrCpy $PreviousDir ""
  ${If} $0 != ""
  ${AndIf} ${FileExists} "$0\卸载梦隙之书.exe"
  ${AndIf} ${FileExists} "$0\resources\app\package.json"
    GetFullPathName $PreviousDir "$0"
    ${If} $INSTDIR == "$LOCALAPPDATA\Programs\BookOfReverie"
    ${OrIf} $INSTDIR == "E:\梦隙之书"
      StrCpy $INSTDIR $PreviousDir
    ${EndIf}
  ${EndIf}
FunctionEnd

!macro CheckGameClosed
  ; OPEN_EXISTING, GENERIC_WRITE and exclusive sharing. This only asks for a
  ; handle. It never alters the file, enumerates processes or terminates a game.
  StrCpy $LocationError ""
  ${If} ${FileExists} "$INSTDIR\${EXE}"
    System::Call 'kernel32::CreateFileW(w "$INSTDIR\${EXE}", i 0x40000000, i 0, p 0, i 3, i 128, p 0) p.r1'
    ${If} $1 = -1
      StrCpy $LocationError "游戏仍在运行，或安装文件被占用。请退出《梦隙之书》，确认有权限修改此文件夹后重试。"
    ${Else}
      System::Call 'kernel32::CloseHandle(p r1)'
    ${EndIf}
  ${EndIf}
!macroend

Function NormalizeGameDirectory
  StrCpy $LocationError "请指定磁盘上的游戏文件夹，例如 D:\Games\梦隙之书。"
  ${GetRoot} "$INSTDIR" $0
  ${If} $0 == ""
    Return
  ${EndIf}
  ; NSIS strips a trailing backslash when assigning to $INSTDIR.
  ${If} $INSTDIR == "$0"
    StrCpy $INSTDIR "$0\梦隙之书"
  ${EndIf}
  ; C:relative must not be resolved using the current working directory.
  StrLen $1 $0
  StrCpy $1 "$INSTDIR" 1 $1
  ${If} $1 != "\"
    Return
  ${EndIf}
  ; NSIS GetFullPathName fails on a not-yet-created folder. Resolve dot
  ; segments with Windows first so validation never has to create the root.
  System::Call 'kernel32::GetFullPathNameW(w "$INSTDIR", i ${NSIS_MAX_STRLEN}, w .r2, p 0) i.r1'
  ${If} $1 = 0
  ${OrIf} $1 >= ${NSIS_MAX_STRLEN}
    Return
  ${EndIf}
  ${GetRoot} "$2" $0
  ${If} $2 == "$0"
  ${OrIf} $2 == "$0\"
    StrCpy $2 "$0\梦隙之书"
  ${EndIf}
  StrCpy $1 "$2" 1 -1
  ${If} $1 == "\"
    StrCpy $2 "$2" -1
  ${EndIf}
  StrCpy $INSTDIR $2
  StrCpy $LocationError ""
FunctionEnd

Function ValidateGameDirectory
  Call NormalizeGameDirectory
  ${If} $LocationError != ""
    Return
  ${EndIf}

  ${If} $PreviousDir != ""
  ${AndIf} $INSTDIR != $PreviousDir
    ; The existing uninstaller shares the installed shortcuts and registration.
    StrCpy $LocationError "游戏已安装在 $PreviousDir。$\r$\n$\r$\n如需更换磁盘或文件夹，请前往 Windows 设置中的「已安装的应用」卸载原版本，再重新安装到新位置。卸载会保留游戏存档。"
    Return
  ${EndIf}

  ${If} $INSTDIR != $PreviousDir
    ; Ignore only the two navigation entries. This includes hidden files.
    ClearErrors
    FindFirst $0 $1 "$INSTDIR\*"
    ${DoWhile} $1 != ""
      ${If} $1 != "."
      ${AndIf} $1 != ".."
        FindClose $0
        StrCpy $LocationError "此文件夹中已有其他文件。请选择一个空文件夹，或在路径末尾添加 \梦隙之书。"
        Return
      ${EndIf}
      FindNext $0 $1
    ${Loop}
    FindClose $0
  ${EndIf}

  StrCpy $LocationError "无法写入所选文件夹。请检查磁盘空间和写入权限，或选择其他位置。"
  ClearErrors
  CreateDirectory "$INSTDIR"
  ${If} ${Errors}
    Return
  ${EndIf}
  GetTempFileName $1 "$INSTDIR"
  ${If} ${Errors}
    Return
  ${EndIf}
  Delete "$1"
  ${If} ${Errors}
    Return
  ${EndIf}
  !insertmacro CheckGameClosed
FunctionEnd

Function ConfirmGameDirectory
  Call ValidateGameDirectory
  ${If} $LocationError != ""
    MessageBox MB_ICONEXCLAMATION|MB_OK "$LocationError" /SD IDOK
    Abort
  ${EndIf}
FunctionEnd