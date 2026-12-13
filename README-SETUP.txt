ZEROXION PRIVATE AI V5 — UPDATE CENTER + WINDOWS APP

PERUBAHAN
- Pemeriksaan maintenance/redirect ke maintenance.html dihapus dari index.html.
- Dialog update ditampilkan langsung di dalam UI Zeroxion.
- Web: set window.ZX_UPDATE_MANIFEST_URL dan window.ZX_UPDATE_DOWNLOAD_URL pada konfigurasi sebelum script utama Zeroxion berjalan. Manifest JSON minimal: {"version":"5.0.1","releaseNotes":"..."}.
- Windows: Electron + electron-updater. Update tersedia/selesai diunduh tampil di dalam jendela Zeroxion.

BUILD WINDOWS
1. Install Node.js LTS di PC Windows.
2. Buat repository GitHub untuk project ini.
3. Edit package.json: GITHUB_OWNER dan GITHUB_REPO.
4. npm install
5. npm run dist
6. Upload installer dari folder dist ke GitHub Release dengan tag v5.0.0 atau versi yang sesuai.
7. Untuk rilis berikutnya, naikkan version di package.json, build lagi, lalu publish semua file hasil build termasuk latest.yml dan file installer/blockmap ke GitHub Release.

CATATAN PENTING
- Auto-update Electron tidak dapat bekerja sebelum owner/repo GitHub valid dan release pertama dipublikasikan.
- File icon build/icon.ico belum disediakan; hapus baris icon pada package.json atau tambahkan ikon ICO sendiri sebelum build.
- Web manifest perlu di-host pada URL HTTPS milik project. Jangan memakai URL contoh.
- Jangan memasukkan API key OpenRouter/Tavily ke source code atau repository publik.
