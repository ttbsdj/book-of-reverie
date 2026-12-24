; The film is already encoded in H.264/AAC. Keep it out of the solid archive
; so the portable launcher copies it directly on each start.
SetCompressor lzma
SetCompressorDictSize 16
!macro WriteGameFiles base
  SetOutPath "${base}"
  File /r /x last-show.mp4 "..\tmp\win-x64\*.*"
  SetOutPath "${base}\resources\app\media"
  SetCompress off
  File "..\tmp\win-x64\resources\app\media\last-show.mp4"
  SetCompress auto
  SetOutPath "${base}"
!macroend
