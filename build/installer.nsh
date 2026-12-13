
; ================================================================
; ZEROXION PRIVATE AI - CUSTOM NSIS INSTALLER
; ================================================================

!ifndef MUI_BGCOLOR
!define MUI_BGCOLOR "101014"
!endif

!ifndef MUI_TEXTCOLOR
!define MUI_TEXTCOLOR "F4F4F6"
!endif

!ifndef MUI_HEADER_TRANSPARENT_TEXT
!define MUI_HEADER_TRANSPARENT_TEXT
!endif

!ifndef MUI_WELCOMEFINISHPAGE_BITMAP
!define MUI_WELCOMEFINISHPAGE_BITMAP "build/installerSidebar.bmp"
!endif

!ifndef MUI_UNWELCOMEFINISHPAGE_BITMAP
!define MUI_UNWELCOMEFINISHPAGE_BITMAP "build/installerSidebar.bmp"
!endif

!ifndef MUI_UNFINISHPAGE_BITMAP
!define MUI_UNFINISHPAGE_BITMAP "build/installerSidebar.bmp"
!endif

!ifndef MUI_WELCOMEPAGE_TITLE
!define MUI_WELCOMEPAGE_TITLE "Welcome to Zeroxion Private AI"
!endif

!ifndef MUI_WELCOMEPAGE_TEXT
!define MUI_WELCOMEPAGE_TEXT "A focused AI workspace for Windows.$\r$\n$\r$\nThis setup will guide you through installing Zeroxion Private AI.$\r$\n$\r$\nClick Next to continue."
!endif

!ifndef MUI_DIRECTORYPAGE_TEXT_TOP
!define MUI_DIRECTORYPAGE_TEXT_TOP "Choose the folder where Zeroxion Private AI will be installed."
!endif

!ifndef MUI_DIRECTORYPAGE_TEXT_DESTINATION
!define MUI_DIRECTORYPAGE_TEXT_DESTINATION "Installation folder"
!endif

!ifndef MUI_DIRECTORYPAGE_TEXT_BROWSE
!define MUI_DIRECTORYPAGE_TEXT_BROWSE "Browse..."
!endif

!ifndef MUI_INSTFILESPAGE_HEADER_TEXT
!define MUI_INSTFILESPAGE_HEADER_TEXT "Installing Zeroxion Private AI"
!endif

!ifndef MUI_INSTFILESPAGE_HEADER_SUBTEXT
!define MUI_INSTFILESPAGE_HEADER_SUBTEXT "Please wait while setup copies the application files."
!endif

!ifndef MUI_FINISHPAGE_TITLE
!define MUI_FINISHPAGE_TITLE "Zeroxion is ready"
!endif

!ifndef MUI_FINISHPAGE_TEXT
!define MUI_FINISHPAGE_TEXT "Zeroxion Private AI has been installed successfully.$\r$\n$\r$\nClick Finish to close setup."
!endif

!ifndef MUI_FINISHPAGE_RUN_TEXT
!define MUI_FINISHPAGE_RUN_TEXT "Launch Zeroxion Private AI"
!endif

!ifndef MUI_UNWELCOMEPAGE_TITLE
!define MUI_UNWELCOMEPAGE_TITLE "Uninstall Zeroxion Private AI"
!endif

!ifndef MUI_UNWELCOMEPAGE_TEXT
!define MUI_UNWELCOMEPAGE_TEXT "This wizard will remove Zeroxion Private AI from this computer."
!endif

!ifndef MUI_UNCONFIRMPAGE_TEXT_TOP
!define MUI_UNCONFIRMPAGE_TEXT_TOP "The following application will be removed from this computer."
!endif

!ifndef MUI_UNFINISHPAGE_TITLE
!define MUI_UNFINISHPAGE_TITLE "Uninstallation complete"
!endif

!ifndef MUI_UNFINISHPAGE_TEXT
!define MUI_UNFINISHPAGE_TEXT "Zeroxion Private AI has been removed. Your local data is kept according to the uninstall settings."
!endif

!include "MUI2.nsh"
!include "nsDialogs.nsh"
!include "LogicLib.nsh"

!define ZX_BG "101014"
!define ZX_RED "E02D35"
!define ZX_WHITE "F4F4F6"
!define ZX_MUTED "B5B5BE"

; ================================================================
; INSTALLER ONLY
; ================================================================

!ifndef BUILD_UNINSTALLER

Var ZX_WelcomeTag
Var ZX_WelcomeTitle
Var ZX_WelcomeBody

!macro customWelcomePage
  Page custom ZX_WelcomeCreate ZX_WelcomeLeave
!macroend

Function ZX_WelcomeCreate
  nsDialogs::Create 1018
  Pop $0

  ${If} $0 == error
    Abort
  ${EndIf}

  SetCtlColors $HWNDPARENT "${ZX_WHITE}" "${ZX_BG}"

  ${NSD_CreateLabel} 12u 10u 190u 12u "ZEROXION / PRIVATE AI"
  Pop $ZX_WelcomeTag
  SetCtlColors $ZX_WelcomeTag "${ZX_RED}" "${ZX_BG}"

  ${NSD_CreateLabel} 12u 30u 190u 24u "Your AI workspace. Reimagined."
  Pop $ZX_WelcomeTitle
  SetCtlColors $ZX_WelcomeTitle "${ZX_WHITE}" "${ZX_BG}"

  ${NSD_CreateLabel} 12u 59u 190u 42u "A private, focused desktop workspace. This setup will install Zeroxion Private AI and guide you through the remaining steps."
  Pop $ZX_WelcomeBody
  SetCtlColors $ZX_WelcomeBody "${ZX_MUTED}" "${ZX_BG}"

  ${NSD_CreateGroupBox} 10u 108u 194u 65u "INCLUDED IN THIS SETUP"
  Pop $0
  SetCtlColors $0 "${ZX_WHITE}" "${ZX_BG}"

  ${NSD_CreateLabel} 19u 125u 178u 40u "[+] Zeroxion Private AI desktop app$\r$\n[+] Start Menu and Desktop shortcuts$\r$\n[+] Choose your installation folder"
  Pop $0
  SetCtlColors $0 "${ZX_WHITE}" "${ZX_BG}"

  ${NSD_CreateLabel} 12u 181u 190u 12u "SECURE SETUP | WINDOWS x64"
  Pop $0
  SetCtlColors $0 "${ZX_RED}" "${ZX_BG}"

  nsDialogs::Show
FunctionEnd

Function ZX_WelcomeLeave
FunctionEnd

; ================================================================
; UNINSTALLER ONLY
; ================================================================

!else

Var ZX_UnTitle
Var ZX_UnBody

!macro customUnWelcomePage
  UninstPage custom un.ZX_UnWelcomeCreate un.ZX_UnWelcomeLeave
!macroend

Function un.ZX_UnWelcomeCreate
  nsDialogs::Create 1018
  Pop $0

  ${If} $0 == error
    Abort
  ${EndIf}

  SetCtlColors $HWNDPARENT "${ZX_WHITE}" "${ZX_BG}"

  ${NSD_CreateLabel} 12u 12u 190u 12u "ZEROXION / UNINSTALLER"
  Pop $ZX_UnTitle
  SetCtlColors $ZX_UnTitle "${ZX_RED}" "${ZX_BG}"

  ${NSD_CreateLabel} 12u 36u 190u 25u "Remove Zeroxion from this PC?"
  Pop $0
  SetCtlColors $0 "${ZX_WHITE}" "${ZX_BG}"

  ${NSD_CreateLabel} 12u 69u 190u 44u "This wizard removes the Zeroxion Private AI application. Your local settings and app data are configured to remain on this PC."
  Pop $ZX_UnBody
  SetCtlColors $ZX_UnBody "${ZX_MUTED}" "${ZX_BG}"

  ${NSD_CreateGroupBox} 10u 124u 194u 49u "BEFORE YOU CONTINUE"
  Pop $0
  SetCtlColors $0 "${ZX_WHITE}" "${ZX_BG}"

  ${NSD_CreateLabel} 19u 141u 178u 24u "Close Zeroxion before continuing. You can reinstall it later."
  Pop $0
  SetCtlColors $0 "${ZX_WHITE}" "${ZX_BG}"

  ${NSD_CreateLabel} 12u 181u 190u 12u "ZEROXION PRIVATE AI"
  Pop $0
  SetCtlColors $0 "${ZX_RED}" "${ZX_BG}"

  nsDialogs::Show
FunctionEnd

Function un.ZX_UnWelcomeLeave
FunctionEnd

!endif
