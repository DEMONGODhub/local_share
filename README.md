# LocalShare

<!-- version:start -->
**Current version: v2.65.0**

### What's new
- **v2.65.0** — **Games on phones, rotation and per-device layouts.** Every game frame now has a fullscreen button (locks landscape where the browser allows), a "turn your phone sideways" hint in portrait, and on touch screens an on-screen pad (Retro Racer: left/right/brake/gas; Platformer 3D: A W S D, boost, jump; HexGL keeps its own touch mode). On a phone held sideways the game takes the whole screen with a back button; Start / results / Race again sit on top of the game. **Chess redesigned:** tap-to-move with legal-move dots (drag still works), last-move and check highlights, promotion picker, captured pieces with material count, move list, turn marker, layout for phone portrait/landscape. **Retro Racer:** cleaner HUD, live "2nd of 3" position in rooms. **Platformer 3D:** compact score bar and no keyboard-help box on phones (it covered the screen), music blocked-by-browser errors fixed. **Per-device HTML layer:** `device.js` tags the page phone / tablet / desktop / tv and loads `dev-phone.css`, `dev-tablet.css`, `dev-desktop.css` or `dev-tv.css` (TV: big type, focus ring, remote arrow-key navigation) — edit one file to restyle one device. Tested in a desktop browser and an emulated phone; not on real phones. Kotlin untouched.
- **v2.64.0** — **Host control over the Games hub.** New *Games library* card in the app's Game tab: for each game (HexGL, Retro Racer, Platformer 3D, Chess, Tic-Tac-Toe, Snake Battle, Draw & Guess) the host chooses whether guests can see it, and for the three racers whether it is online multiplayer or single-player only. Hidden games disappear from the guests' hub and the server refuses their rooms; single-player games open straight in the browser without a room. HexGL fix: players who pressed START saw a blank white screen until the host started the race; they now see a "Ready — waiting for the host" screen over the track. Tested in a browser: hidden games vanish, single-player label and mode work, HexGL ready screen then race; 407 server checks pass. The Android changes (Kotlin) are not compiled by me.
- **v2.63.0** — **Retro Racer and Platformer 3D are now online room games** (same ghost-race idea as HexGL). Retro Racer: 3 laps on the same track with the same traffic for everyone; other players are ghost cars you drive through; finish times are ranked. Platformer 3D: everyone climbs the same level, others appear as translucent ghosts, you are out when you fall, highest height wins. The host starts both races for the whole room at once; keys are locked until then. Tested with two browsers each: ghosts visible, start synced, results board filled. Android/Kotlin untouched (still uncompiled by me).
- **v2.62.0** — Games hub: **removed** Connect 4, Pong, Turbo Race, Parkour Rush and Gun Arena. **Added Chess**, online in rooms: built from the standard open-source GitHub libraries (chess.js for the rules, chessboard.js for the board), only a thin room layer is ours. The first two players in a room play white and black, others watch; the host checks every move, illegal moves are refused, with resign and new game (swaps colours). The hub now has a **Room games** section (Chess, HexGL; Retro Racer and Platformer 3D follow in the next release) above **More games** (Tic-Tac-Toe, Snake Battle, Draw & Guess). Tested with two browsers: moves sync, wrong moves rejected.
- **v2.61.0** — **HexGL is now a live multiplayer race.** Pick *HexGL Race* in the Games hub (same room code = same race). Everyone presses START in the game, and the host starts the race for the whole room at once, with the game's own 3-2-1 countdown. Other players appear as coloured ghost ships on the track (you pass through each other), and a finish-time board shows who crossed the line first; the host can start "Race again". Each player's PC draws the game; the phone only relays positions about 10 times a second. Tested with two browsers: shared start, ghost ships visible, positions arriving. Retro Racer and Platformer 3D stay solo for now.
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
Play local browser-based games including **Tic-Tac-Toe, Snake Battle and Draw & Guess, plus room games: Chess, HexGL, Retro Racer and Platformer 3D**.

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
