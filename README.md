<p align="center">
  <img src="docs/hero.svg" width="900" alt="LocalShare: your phone, as a website on your Wi-Fi">
</p>

<p align="center">
  <img src="https://img.shields.io/badge/version-2.100.0-FFD60A?style=for-the-badge&labelColor=0b0b0b" alt="version">
  <img src="https://img.shields.io/badge/Android-5.0%2B-3DDC84?style=for-the-badge&logo=android&logoColor=white&labelColor=0b0b0b" alt="Android 5.0+">
  <img src="https://img.shields.io/badge/cloud-none-F2503C?style=for-the-badge&labelColor=0b0b0b" alt="no cloud">
  <img src="https://img.shields.io/badge/internet-not%20needed-3DDC84?style=for-the-badge&labelColor=0b0b0b" alt="no internet">
</p>

<p align="center">
  <b>v2.100.0</b> · <a href="CHANGELOG.md">Changelog</a> · <a href="https://youtu.be/pKN4d6VoIXg">Video walkthrough</a> · <a href="https://github.com/DEMONGODhub/local-share-tv">TV app</a> · <a href="https://github.com/DEMONGODhub/local-share-lite">Lite</a>
</p>

<p align="center">
  Share files, play video and music, chat, cast to a TV and play multiplayer games over your local Wi-Fi or hotspot.<br>
  Guests only need a browser. No app, no account, no cloud.
</p>

<p align="center">
  <img src="docs/demo.gif" width="720" alt="Animated tour of the LocalShare web page">
</p>

---

## How it works

<table>
<tr>
<td align="center" width="33%"><h3>1 · Share</h3>Open the app, pick folders, tap <b>Start sharing</b>.</td>
<td align="center" width="33%"><h3>2 · Join</h3>Scan the QR or type the address (like <code>http://192.168.1.20:8080</code>) in any browser on the same Wi-Fi.</td>
<td align="center" width="33%"><h3>3 · Enjoy</h3>Browse, play, upload, chat and game from the browser.</td>
</tr>
</table>

The address is detected automatically and can change when the network changes. Use `http://`, not `https://`, unless the app shows an https address. With **Encrypt with HTTPS** on, a guest can open `/ca.crt` once, install it, and the "Not secure" warning disappears on that device (the phone is its own certificate authority; the certificate follows its current IP).

## Screenshots

<p align="center">
  <img src="store/screenshots/1-files.png" width="200" alt="Files">
  <img src="store/screenshots/2-game.png" width="200" alt="Games">
  <img src="store/screenshots/3-host-rules.png" width="200" alt="Host rules">
  <img src="docs/shots/web-phone.png" width="200" alt="Guest page on a phone">
</p>

<p align="center">
  <img src="docs/shots/web-files.png" width="420" alt="Files grid">
  <img src="docs/shots/web-control.png" width="420" alt="Control Room">
</p>
<p align="center">
  <img src="docs/shots/web-chat.png" width="420" alt="Chat">
  <img src="docs/shots/web-live.png" width="420" alt="Live now panel">
</p>

## Features

| | |
|---|---|
| 📁 **Files** | Share several folders. Browse, upload (with rename on clash), download, rename, move, delete, ZIP and search. |
| 🎬 **Viewers** | Video (playlist, speed, subtitles), music, images, PDF, documents, code and markdown editing. Keyboard controls for every viewer. |
| 🗂️ **Workspaces** | Several tabs at once (Alt+1…6), with background playback. |
| 🔐 **Access control** | Passwords, device approval, session limits and per-device permissions. |
| 📱 **Phone to phone** | Discover nearby LocalShare phones, join by one QR (Wi-Fi + address), send files directly. |
| 🖥️ **Screen sharing** | Hardware H.264 stream of your screen with quality and audio controls. |
| 💬 **Chat** | Messages, images, reactions, moderation and unread alerts. |
| 🎮 **Games** | Chess (online or vs computer), HexGL, Retro Racer, Platformer 3D, Tic-Tac-Toe, Snake Battle, Draw & Guess, and **Orb Arena** (PvP, Battle Royale, bots). The host chooses which games guests see. |
| 📺 **LocalShare TV** | Send media from your phone to a TV running the [companion app](https://github.com/DEMONGODhub/local-share-tv). |
| 🎨 **Customization** | Accent colours, avatars, home icons, Help with keyboard shortcuts. |
| 🔒 **Background hosting** | Keeps sharing while the screen is locked. |
| 🐢 **Smooth mode** | On by default: the phone app skips decorative animation so it stays fast on 4 GB phones. Turn it off in Settings. |

The guest page has subtle motion (items step in, buttons fill on hover). It switches off with the page's "Reduced" animations setting, the host's Reduce load, or your system's reduced-motion setting.

## The LocalShare family

| App | For |
|---|---|
| **LocalShare** (this repo) | Phones with full features |
| [LocalShare TV](https://github.com/DEMONGODhub/local-share-tv) | Android TV, remote-friendly |
| [LocalShare Lite](https://github.com/DEMONGODhub/local-share-lite) | Low-end phones with 2-3 GB RAM |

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
