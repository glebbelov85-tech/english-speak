; Установщик English Speak (собирается makensis на Linux или Windows)
Unicode true
!include "MUI2.nsh"
!define APPNAME "English Speak"
!define VERSION "1.0.3"
!define PUBLISHER "Naumov.soft"
!define EXE "English Speak.exe"
!define UNKEY "Software\Microsoft\Windows\CurrentVersion\Uninstall\ru.naumov.englishspeak"
!define SRC "..\build\windows\win-unpacked"

Name "${APPNAME}"
OutFile "..\build\windows\EnglishSpeak-Setup-${VERSION}.exe"
InstallDir "$LOCALAPPDATA\Programs\English Speak"
InstallDirRegKey HKCU "${UNKEY}" "InstallLocation"
RequestExecutionLevel user
SetCompressor /SOLID lzma
SetCompressorDictSize 64
BrandingText "Наумов.soft"
VIProductVersion "${VERSION}.0"
VIAddVersionKey /LANG=1049 "ProductName" "${APPNAME}"
VIAddVersionKey /LANG=1049 "CompanyName" "${PUBLISHER}"
VIAddVersionKey /LANG=1049 "FileDescription" "Установка ${APPNAME}"
VIAddVersionKey /LANG=1049 "FileVersion" "${VERSION}"
VIAddVersionKey /LANG=1049 "LegalCopyright" "(c) 2026 Наумов А.А."

!define MUI_ICON "res\icon.ico"
!define MUI_UNICON "res\icon.ico"
!define MUI_ABORTWARNING
!define MUI_WELCOMEPAGE_TITLE "Установка English Speak"
!define MUI_WELCOMEPAGE_TEXT "Английский с нуля за 28 дней.$\r$\n$\r$\nПервые 14 дней - бесплатно со всеми возможностями.$\r$\n$\r$\nНажмите $\"Далее$\", чтобы продолжить."
!define MUI_FINISHPAGE_RUN "$INSTDIR\${EXE}"
!define MUI_FINISHPAGE_RUN_TEXT "Запустить English Speak"

!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_LICENSE "res\license.txt"
!insertmacro MUI_PAGE_DIRECTORY
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "Russian"

Function .onInit
  System::Call 'kernel32::CreateMutex(p 0, i 0, t "EnglishSpeakSetup") p .r1 ?e'
  Pop $R0
  StrCmp $R0 0 +3
    MessageBox MB_OK|MB_ICONEXCLAMATION "Установка уже запущена."
    Abort
FunctionEnd

Section "Install"
  ; закрыть запущенную программу, чтобы обновить файлы
  nsExec::Exec 'taskkill /F /IM "${EXE}"'
  SetOutPath "$INSTDIR"
  RMDir /r "$INSTDIR\resources"
  File /r "${SRC}\*.*"
  WriteUninstaller "$INSTDIR\Uninstall English Speak.exe"
  CreateShortcut "$DESKTOP\English Speak.lnk" "$INSTDIR\${EXE}"
  CreateShortcut "$SMPROGRAMS\English Speak.lnk" "$INSTDIR\${EXE}"
  WriteRegStr HKCU "${UNKEY}" "DisplayName" "${APPNAME}"
  WriteRegStr HKCU "${UNKEY}" "DisplayVersion" "${VERSION}"
  WriteRegStr HKCU "${UNKEY}" "Publisher" "${PUBLISHER}"
  WriteRegStr HKCU "${UNKEY}" "DisplayIcon" "$INSTDIR\${EXE}"
  WriteRegStr HKCU "${UNKEY}" "InstallLocation" "$INSTDIR"
  WriteRegStr HKCU "${UNKEY}" "URLInfoAbout" "https://glebbelov85.gitverse.site/soft/"
  WriteRegStr HKCU "${UNKEY}" "HelpLink" "mailto:g_belov85@mail.ru"
  WriteRegStr HKCU "${UNKEY}" "UninstallString" '"$INSTDIR\Uninstall English Speak.exe"'
  WriteRegDWORD HKCU "${UNKEY}" "NoModify" 1
  WriteRegDWORD HKCU "${UNKEY}" "NoRepair" 1
  WriteRegDWORD HKCU "${UNKEY}" "EstimatedSize" 390000
SectionEnd

Section "Uninstall"
  nsExec::Exec 'taskkill /F /IM "${EXE}"'
  Delete "$DESKTOP\English Speak.lnk"
  Delete "$SMPROGRAMS\English Speak.lnk"
  RMDir /r "$INSTDIR"
  DeleteRegKey HKCU "${UNKEY}"
  ; прогресс и ключ (папка AppData\Roaming\English Speak) не удаляем - они пригодятся при переустановке
SectionEnd
