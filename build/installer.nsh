; ================================================================
; ZEROXION PRIVATE AI - BRANDED NSIS THEME (V3)
; Electron Builder remains responsible for installing/removing files.
; This file skins the MUI wizard pages and adds branded welcome pages.
; ================================================================

!define MUI_BGCOLOR "101014"
!define MUI_TEXTCOLOR "F4F4F6"
!define MUI_HEADER_TRANSPARENT_TEXT
!define MUI_HEADERIMAGE
!define MUI_HEADERIMAGE_RIGHT
!define MUI_HEADERIMAGE_BITMAP "build/installerHeader.bmp"
!define MUI_WELCOMEFINISHPAGE_BITMAP "build/installerSidebar.bmp"
!define MUI_UNWELCOMEFINISHPAGE_BITMAP "build/installerSidebar.bmp"
!define MUI_UNFINISHPAGE_BITMAP "build/installerSidebar.bmp"

!define MUI_WELCOMEPAGE_TITLE "Welcome to Zeroxion Private AI"
!define MUI_WELCOMEPAGE_TEXT "A focused AI workspace for Windows.$\r$\n$\r$\nThis setup will guide you through installing Zeroxion Private AI. You can choose the destination folder on the next page.$\r$\n$\r$\nClick Next to continue."
!define MUI_DIRECTORYPAGE_TEXT_TOP "Choose the folder where Zeroxion Private AI will be installed."
!define MUI_DIRECTORYPAGE_TEXT_DESTINATION "Installation folder"
!define MUI_DIRECTORYPAGE_TEXT_BROWSE "Browse..."
!define MUI_INSTFILESPAGE_HEADER_TEXT "Installing Zeroxion Private AI"
!define MUI_INSTFILESPAGE_HEADER_SUBTEXT "Please wait while setup copies the application files."
!define MUI_FINISHPAGE_TITLE "Zeroxion is ready"
!define MUI_FINISHPAGE_TEXT "Zeroxion Private AI has been installed successfully.$\r$\n$\r$\nClick Finish to close setup."
!define MUI_FINISHPAGE_RUN_TEXT "Launch Zeroxion Private AI"
!define MUI_FINISHPAGE_RUN "$INSTDIR\Zeroxion Private AI.exe"
!define MUI_UNWELCOMEPAGE_TITLE "Uninstall Zeroxion Private AI"
!define MUI_UNWELCOMEPAGE_TEXT "This wizard will remove Zeroxion Private AI from this computer.$\r$\n$\r$\nYour local settings and application data are configured to be kept."
!define MUI_UNCONFIRMPAGE_TEXT_TOP "The following application will be removed from this computer."
!define MUI_UNFINISHPAGE_TITLE "Uninstallation complete"
!define MUI_UNFINISHPAGE_TEXT "Zeroxion Private AI has been removed. Your local data is kept according to the uninstall settings."

!include "MUI2.nsh"
!include "nsDialogs.nsh"
!include "LogicLib.nsh"

!define ZX_BG       "101014"
!define ZX_RED      "E02D35"
!define ZX_WHITE    "F4F4F6"
!define ZX_MUTED    "B5B5BE"

Var ZX_WelcomeTag
Var ZX_WelcomeTitle
Var ZX_WelcomeBody
Var ZX_UnTitle
Var ZX_UnBody

!macro customWelcomePage
  Page custom ZX_WelcomeCreate ZX_WelcomeLeave
!macroend

!macro customUnWelcomePage
  UninstPage custom un.ZX_UnWelcomeCreate un.ZX_UnWelcomeLeave
!macroend

Function ZX_WelcomeCreate
  nsDialogs::Create 1018
  Pop $0
  ${If} $0 == error
    Abort
  ${EndIf}
  SetCtlColors $HWNDPARENT "${ZX_WHITE}" "${ZX_BG}"

  ${NSD_CreateLabel} 12u 10u 190u 12u "ZEROXION  /  PRIVATE AI"
  Pop $ZX_WelcomeTag
  SetCtlColors $ZX_WelcomeTag "${ZX_RED}" "${ZX_BG}"

  ${NSD_CreateLabel} 12u 30u 190u 24u "Your AI workspace. Reimagined."
  Pop $ZX_WelcomeTitle
  SetCtlColors $ZX_WelcomeTitle "${ZX_WHITE}" "${ZX_BG}"

  ${NSD_CreateLabel} 12u 59u 190u 42u "A private, focused desktop workspace. This setup will install Zeroxion Private AI and guide you through the remaining steps."
  Pop $ZX_WelcomeBody
  SetCtlColors $ZX_WelcomeBody "${ZX_MUTED}" "${ZX_BG}"

  ${NSD_CreateGroupBox} 10u 108u 194u 65u "  INCLUDED IN THIS SETUP  "
  Pop $0
  SetCtlColors $0 "${ZX_WHITE}" "${ZX_BG}"
  ${NSD_CreateLabel} 19u 125u 178u 40u "[+] Zeroxion Private AI desktop app$\r$\n[+] Start Menu and Desktop shortcuts$\r$\n[+] Choose your installation folder"
  Pop $0
  SetCtlColors $0 "${ZX_WHITE}" "${ZX_BG}"

  ${NSD_CreateLabel} 12u 181u 190u 12u "SECURE SETUP  |  WINDOWS x64"
  Pop $0
  SetCtlColors $0 "${ZX_RED}" "${ZX_BG}"
  nsDialogs::Show
FunctionEnd

Function ZX_WelcomeLeave
FunctionEnd

Function un.ZX_UnWelcomeCreate
  nsDialogs::Create 1018
  Pop $0
  ${If} $0 == error
    Abort
  ${EndIf}
  SetCtlColors $HWNDPARENT "${ZX_WHITE}" "${ZX_BG}"

  ${NSD_CreateLabel} 12u 12u 190u 12u "ZEROXION  /  UNINSTALLER"
  Pop $ZX_UnTitle
  SetCtlColors $ZX_UnTitle "${ZX_RED}" "${ZX_BG}"

  ${NSD_CreateLabel} 12u 36u 190u 25u "Remove Zeroxion from this PC?"
  Pop $0
  SetCtlColors $0 "${ZX_WHITE}" "${ZX_BG}"

  ${NSD_CreateLabel} 12u 69u 190u 44u "This wizard removes the Zeroxion Private AI application. Your local settings and app data are configured to remain on this PC."
  Pop $ZX_UnBody
  SetCtlColors $ZX_UnBody "${ZX_MUTED}" "${ZX_BG}"

  ${NSD_CreateGroupBox} 10u 124u 194u 49u "  BEFORE YOU CONTINUE  "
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
