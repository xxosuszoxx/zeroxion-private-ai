# Zeroxion Private AI V5

**English**

Zeroxion Private AI is a modern AI assistant designed for Web Desktop and Windows. It includes multiple AI model support, OpenRouter integration, web search integration, chat history management, customizable settings, and in-app update notifications.

**Bahasa Indonesia**

Zeroxion Private AI adalah asisten AI modern untuk Web Desktop dan Windows. Aplikasi ini mendukung berbagai model AI, integrasi OpenRouter dan pencarian web, pengelolaan riwayat percakapan, pengaturan yang dapat disesuaikan, serta notifikasi pembaruan langsung di dalam aplikasi.

## Features / Fitur

- Multiple AI model support / Dukungan berbagai model AI
- OpenRouter integration / Integrasi OpenRouter
- Web search / Pencarian web
- Chat history management / Pengelolaan riwayat percakapan
- Customizable settings / Pengaturan yang dapat disesuaikan
- Web Desktop and Windows support / Dukungan Web Desktop dan Windows
- In-app update notifications / Notifikasi pembaruan di dalam aplikasi
- Maintenance mode removed / Maintenance Mode dihapus

## Windows build

1. Install Node.js LTS on Windows.
2. Open this project folder in a terminal.
3. Run `npm install`.
4. Run `npm run dist`.
5. Find the Windows installer in the `dist` folder.
6. Publish the installer and the generated update metadata (including `latest.yml` and blockmap files) to a GitHub Release for this repository.

Repository: https://github.com/xxosuszoxx/zeroxion-private-ai

## Web update configuration

The Web Desktop update notice needs a hosted JSON manifest and a download URL. Configure `window.ZX_UPDATE_MANIFEST_URL` and `window.ZX_UPDATE_DOWNLOAD_URL` in the deployment before the app's update-center script runs. The example manifest is `version-manifest.example.json`.

## Security

Do not commit API keys, access tokens, passwords, `.env` files, or other secrets. Keep provider keys out of public client-side source code.

## Important

The Windows auto-updater requires a published GitHub Release. The repository is currently configured as `xxosuszoxx/zeroxion-private-ai`; if its visibility changes to Private, update distribution will need authenticated access or a separate update server.
