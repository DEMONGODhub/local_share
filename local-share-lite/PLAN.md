# LocalShare Lite: plan (edit freely)

Goal: a light, fast LocalShare for 4 GB phones with weak chips (e.g. Vivo Y21). Same Java server, much lighter app.

## Look (from the reference screenshot)
- Flat dark grey, 1 dp outlines, all-caps monospace text
- One accent colour (default: onyx + yellow; alternative: red) for the selected row
- Plain rows: number, name, type tag, size. Big outlined buttons at the bottom (UP FOLDER / UPLOAD)
- No shadows, gradients, blur, images, animations

## Screens
1. Home: start/stop, address, password
2. Files: list, search, sort
3. File detail: open, rename, share, copy link
4. Upload
5. Settings

## Speed rules
- LazyColumn with stable keys, no animate*, no thumbnails, no image library
- Server low-RAM mode on by default
- Few dependencies, small APK, R8 on

## Decisions to make
- [ ] Accent colour: yellow / red
- [ ] Separate app (own APK) / mode inside current app  (default: separate app, id com.localshare.lite)
- [ ] Cover older phones (J2/J7, Android 5) too? (default: no, 4 GB only, minSdk 21 stays)

## Out of scope for v1
Workspaces, games, editor, chat, screen share, TV remote.
