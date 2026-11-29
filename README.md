# LocalShare

<!-- version:start -->
**Current version: v2.60.1**

### What's new
- **v2.60.1** — Android app (the part v2.60.0 did not touch, which is why the phone looked unchanged): the bottom "Host · Sharing · 0 here" bar is gone and **your profile now lives at the top of Settings**. In the left rail, **All** and **Start/Stop** are replaced by one **Share** button that opens a pop-up with Start/Stop sharing, how much is shared (size, files, folders), who is connected, the speed and the folder names, plus "Show everything". **Tab switching is faster**: the old screen no longer stays alive while the new one fades in, and the icon bounce is shorter. Android parts not compiled here. Still to do: Claude-style animations in the app, the Start-sharing home-screen widget tweaks, and the TV app.
- **v2.60.0** — web page: (1) **one way to switch workspaces: the side panel**, and there are now exactly **3** (the numbered tab strip, the header Workspace chip and the workspace settings popup are gone; Alt+1/2/3 still work); each workspace row also shows the folder path it is in. (2) The language button (A / अ) moved from the bottom of the side panel to the **top right**, and is also on the join screen. (3) **Help rewritten** for every device: what the page can do, quick tips and all shortcuts (incl. Alt+1-3, Alt+W), fully translated to Hindi. (4) Send is now the **Control Room**, with a new *Invite a device* link-copy box above file and text sharing. (5) Simpler logo (plain phone, no waves). (6) Motion: cards, panels, dialogs, toasts and the side panel ease in, buttons press down; off for reduced-motion users and only transform/opacity so low-RAM phones stay smooth. Tested on a PC browser (406 server tests passed). Not in this release: Android app changes, TV app, per-device pages, remote AI/PC use (needs a PC helper).
- **v2.59.0** — real open-source games bundled in the Games hub, all offline (new `/g/<game>/` route serves them from the app): **HexGL** (3D hover-racer, MIT), **Retro Racer** (pseudo-3D car racing, MIT, music removed) and **Platformer 3D** (3D parkour jumping, MIT). Each is solo, played on your own device (not on the room relay); the three games from v2.58.0 stay as the multiplayer ones. Analytics and web-font calls were stripped; licences and credits are in `assets/web/games/`. Adds about 14 MB to the app. Server side tested (406 passed) and all three load with no missing files in a browser; Android parts not compiled here.
- **v2.58.7** — clean-up only: the code of the removed colour features (saved and hidden colours, the icon switch, the colour picker, long-press to remove) is deleted, along with the unused imports in `AccentCard.kt`. Nothing changes on screen. Android parts not compiled here.
- **v2.58.6** — Appearance now offers exactly ten colours, each with its own home-screen icon and app colour: Yellow, White, Purple, Lime, Orange, Teal, Violet, Crimson, Sand (`#CFB994`) and Berry (`#AE267B`). Custom colour making (the + tile, the picker, saved colours, removing colours) and the separate icon switch are gone; tapping a colour always changes the app and the icon together. Older icon entries stay registered so a phone that used one keeps a launcher icon, and picking a colour switches every other icon off. New colours are added by hex code on request. Android parts not compiled here.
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
