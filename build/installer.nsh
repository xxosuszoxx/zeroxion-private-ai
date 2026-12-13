!macro customWelcomePage
  !define MUI_WELCOMEPAGE_TITLE "Selamat Datang di Zeroxion Private AI"
  !define MUI_WELCOMEPAGE_TEXT "Installer resmi Zeroxion Private AI.$\r$\n$\r$\nAplikasi AI desktop dengan tampilan khas Zeroxion.$\r$\n$\r$\nKlik Berikutnya untuk melanjutkan instalasi."
  !insertmacro MUI_PAGE_WELCOME
!macroend

!macro customUnWelcomePage
  !define MUI_WELCOMEPAGE_TITLE "Hapus Zeroxion Private AI"
  !define MUI_WELCOMEPAGE_TEXT "Kamu akan menghapus Zeroxion Private AI dari komputer ini.$\r$\n$\r$\nPengaturan dan data aplikasi tidak akan dihapus otomatis."
  !insertmacro MUI_UNPAGE_WELCOME
!macroend
