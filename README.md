# LocalShare

<!-- version:start -->
**Current version: v2.60.7**

### What's new
- **v2.60.7** — games: the bundled games now live under a new address (`/play/…` instead of `/g/…`) and are cached for 5 minutes instead of 24 hours, so browsers that kept the broken HexGL files from v2.60.5 drop them and load the fixed ones. Two stray copy files removed. Tested in the Games hub: HexGL goes START → racing, no missing files.
- **v2.60.6** — fix: HexGL did not start. Its default quality (Very High) loaded textures from a folder that was not bundled, so every texture returned 404 and the game stayed blank. It now uses the bundled textures. Tested in a browser: HexGL goes from START to racing with no missing files.
- **v2.60.5** — bundled games now fit the screen: the game frame fills the page (HexGL was squeezed into a narrow strip), Retro Racer is scaled up and its debug sliders are hidden, the dead "Back to website" link is gone from Platformer 3D, and the game window takes keyboard focus so keys work straight away. Game cards now say which keys to use. Side-panel "Files" row no longer says "Empty workspace". Tested in a browser.
- **v2.60.4** — overlay fixes on the web page: the full-screen layers (Watch screen, file viewer, Orb Arena) now start to the right of the side panel instead of sliding under it, so their left-hand controls (time pill, progress bar, LIVE) are no longer cut off; the A / अ language button hides while a full-screen layer or workspace is open instead of sitting on top of its buttons (Chat, Full screen, ...); side-panel rows for Chat/Help no longer say "Empty workspace". Tested in a browser.
- **v2.60.3** — fix: the games were there but unreachable. The Games hub button was hidden by an old style rule, and "Play games" (side panel and the round gamepad button) went straight into Orb Arena. Both now open the **Games hub**: Orb Arena on top, then HexGL, Retro Racer, Platformer 3D, Turbo Race, Parkour Rush, Gun Arena and the board and arcade games. Tested in a browser: hub opens and HexGL loads from it.
<!-- version:end -->

<p align="center">
  <img src="branding/logo.svg" width="120" alt="LocalShare Logo">
</p>
Watch the video to get an explanation :-(https://youtu.be/pKN4d6VoIXg?si=pPMbGjQJum6_s8oe)


<h3 align="center">Turn your Android phone into a local sharing platform.</h3>

<p align="center">
  Share files, stream your screen, play media, chat, connect to TV, and play multiplayer games — all over your local Wi-Fi or hotspot.
</p>

---

## Screenshots

<p align="center">
  <img src="store/screenshots/1-files.png" width="220">
  <img src="store/screenshots/2-game.png" width="220">
  <img src="store/screenshots/3-host-rules.png" width="220">
</p>


---

## Features

### 📁 File Sharing
Share multiple folders from your Android phone through a browser. Users can browse, upload, download, rename, move and delete files and folders.

### 🎬 Media & Documents
Built-in viewers for **videos, music, images, PDFs, documents and code**, including advanced controls such as playlists, zoom, search, printing and editing.

### 🔐 Access Control
Use passwords, device approval, session limits and per-device permissions to control who can access your shared content.

### 📱 Phone-to-Phone
Discover nearby LocalShare devices, join using QR codes, and send files directly between phones.

### 🖥️ Live Screen Sharing
Stream your Android screen over the local network with hardware H.264 encoding, quality controls, audio support and live status information.

### 💬 Local Chat
Chat with connected users using messages, images, reactions, moderation tools and unread notifications.

### 🎮 Multiplayer Arcade
Play local browser-based games including **Tic-Tac-Toe, Connect 4, Pong, Snake Battle and Draw & Guess**.

### 🔮 Orb Arena
A full multiplayer combat game with PvP, Battle Royale, bots, weapons, health, powers, minimap, leaderboard, touch controls and spectator mode.

### 🐜 Insect System
Orb Arena includes an evolving insect food-chain system with different species, attack patterns, powers and boss insects.

### 📺 LocalShare TV
Connect to LocalShare TV using a code and send media from your phone to a TV without using USB storage.

### 🎨 Customization
Customize accent colours, home icons, profiles, avatars and Orb Arena appearance.

### 🔒 Background Hosting
The server can continue sharing while the phone screen is locked using Android foreground and Wi-Fi/wake services.

### 🌐 Local Network
Works over Wi-Fi or hotspot without requiring cloud storage or internet access for local sharing.

---

## 🛠️ Built With

- Kotlin
- Jetpack Compose
- Material 3
- Pure Java HTTP/WebSocket server
- Android API 21+
- Local Web Interface

## 🚀 Build

```bash
./gradlew assembleDebug
```

Debug APK:

```text
app/build/outputs/apk/debug/app-debug.apk
```

## 🧩 Architecture

```text
Android Phone
     │
     ├── Kotlin + Jetpack Compose
     │
     ├── Local HTTP/WebSocket Server
     │
     └── Browser Interface
          ├── File Manager
          ├── Media Players
          ├── PDF / Document Viewer
          ├── Code Editor
          ├── Chat
          └── Multiplayer Games
```

## 📜 Project

LocalShare evolved from a simple local file-sharing app into a complete **local media, communication, streaming, TV and multiplayer platform**.

**Author:** DEMON_GOD
**comment:** i will be shifting the while projrct to rust soon 
**License:** See `LICENSE`.
