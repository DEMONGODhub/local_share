<p align="center">
  <img src="branding/logo.svg" width="120" alt="LocalShare logo">
</p>

<h1 align="center">LocalShare</h1>

<h3 align="center">Turn your Android phone into a local sharing platform.</h3>

<p align="center">
  Share files, stream your screen, play media, chat, cast to a TV and play multiplayer games, all over your local Wi-Fi or hotspot. No cloud, no internet needed.
</p>

<p align="center">
  <b>v2.73.0</b> · <a href="CHANGELOG.md">Changelog</a> · <a href="https://youtu.be/pKN4d6VoIXg">Video walkthrough</a>
</p>

<p align="center">
  <img src="store/screenshots/1-files.png" width="220">
  <img src="store/screenshots/2-game.png" width="220">
  <img src="store/screenshots/3-host-rules.png" width="220">
</p>

---

## How it works

1. Open the app, pick the folders to share and tap **Start sharing**.
2. Open the shown address (for example `http://192.168.1.20:8080`) in any browser on the same Wi-Fi or on your phone's hotspot, or scan the QR code.
3. Browse, play, upload, chat and game from the browser.

The address is detected automatically and can change when the network changes. Use `http://`, not `https://`, unless the app shows an https address. With **Encrypt with HTTPS** on, a guest can open `/ca.crt` once, install it, and the "Not secure" warning disappears on that device (the phone is its own certificate authority; the certificate follows its current IP).

## Features

| | |
|---|---|
| 📁 **Files** | Share several folders. Browse, upload, download, rename, move, delete, ZIP and search. |
| 🎬 **Viewers** | Video (playlist, speed, subtitles), music, images, PDF, documents, code and markdown editing. Keyboard controls for every viewer. |
| 🗂️ **Workspaces** | Several tabs at once (Alt+1…6), with background playback. |
| 🔐 **Access control** | Passwords, device approval, session limits and per-device permissions. |
| 📱 **Phone to phone** | Discover nearby LocalShare phones, join by QR, send files directly. |
| 🖥️ **Screen sharing** | Hardware H.264 stream of your screen with quality and audio controls. |
| 💬 **Chat** | Messages, images, reactions, moderation and unread alerts. |
| 🎮 **Games** | Chess (online or vs computer), HexGL, Retro Racer, Platformer 3D, Tic-Tac-Toe, Snake Battle, Draw & Guess, and **Orb Arena** (PvP, Battle Royale, bots). The host chooses which games guests see. |
| 📺 **LocalShare TV** | Send media from your phone to a TV running the companion app. |
| 🎨 **Customization** | Accent colours, avatars, home icons, Help with keyboard shortcuts. |
| 🔒 **Background hosting** | Keeps sharing while the screen is locked. |

## Tips

- Faster transfers: use a 5 GHz Wi-Fi network or this phone's own hotspot. The app shows the current band and link speed.
- If a device cannot open the address, they may be on a different network, or the network may block devices from reaching each other. `python3 tools/bench/check.py <phone-ip> 8080` tells you which.

## Build

```bash
./gradlew assembleDebug
# app/build/outputs/apk/debug/app-debug.apk
```

Built with Kotlin, Jetpack Compose, Material 3 and a pure-Java HTTP/WebSocket server. Android 5.0 (API 21) and up. The web interface is in `app/src/main/assets/web`.

```text
Android phone
 ├── Kotlin + Jetpack Compose app
 ├── Local HTTP/WebSocket server (Java)
 └── Browser interface: files, media, documents, chat, games
```

See [ARCHITECTURE.md](ARCHITECTURE.md) for details.

## Project

**Author:** DEMON_GOD · **License:** see [LICENSE](LICENSE)
