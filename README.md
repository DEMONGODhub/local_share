# LocalShare

<!-- version:start -->
**Current version: v2.58.4**

### What's new
- **v2.58.4** — fix for the page showing only a thin strip at the top (rest black, folder list cut off, login card stuck at the top) inside the app's own browser (Join as host). The page no longer depends on the browser passing down a 100% height: the main screen and the login screen are now pinned to the window edges. Reproduced the same symptom on a phone-size browser by switching the height off, and confirmed the fix; not yet confirmed on a real phone's web view.
- **v2.58.3** — lighter on small phones. A phone with about 3 GB of RAM or less (or one Android calls low-RAM) now starts sharing in a low-memory profile: at most 48 server threads instead of 160, a 4 MB thumbnail cache instead of 12 MB and one photo decoded at a time instead of three. Bigger phones are unchanged. The status refresh also slows to every 30 s while the screen is off. The in-app browser was already released when closed, so nothing changed there. Server side tested on a PC (406 passed); Android parts not compiled here.
- **v2.58.2** — six new colours with matching home-screen icons: light blue (Sky) and light green replace the grey Silver in the list, plus four deeper colours (Indigo, Teal, Crimson, Violet) that stay readable on the dark theme. Silver is no longer offered but its icon entry stays, so phones using it keep their launcher icon. Android parts not compiled here.
- **v2.58.1** — Appearance: one "Colour" list instead of two. Tapping a colour changes the app colour and the home-screen icon together (a switch turns the icon part off). Your own colours use the closest of the 12 icon colours. Colours can be added with the + tile and removed with a long press, including the built-in ones; "Bring back removed colours" restores them, and at least one colour always stays. Android part not compiled here.
- **v2.58.0** — new Games hub (the 🕹️ button): Orb Arena card on top, category chips (Racing, Parkour, Shooting, Board & party, Arcade) and a card grid. Three new multiplayer games on the existing room relay, all offline on your Wi-Fi: **Turbo Race** (top-down circuit, 3 laps, steer/brake, positions and lap times), **Parkour Rush** (same course for everyone, double jump, spikes, checkpoints, first to the flag; practice before the race starts) and **Gun Arena** (top-down shooter, first to 10 kills; WASD + mouse, or two thumbs on a phone). New file `games.js`; `party.js` got categories and a small `ARC.reg` hook for adding games. Tested with two browsers in one room.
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
