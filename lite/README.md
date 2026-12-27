# LocalShare Lite

Light LocalShare for 4 GB phones with weak processors (e.g. Vivo Y21). Package `com.localshare.lite`, installs next to the full app.

- Plain Android Views, no Compose, no libraries (the APK has zero dependencies).
- Same Java server and same guest web page as the full app (built from `app/src/main/java/.../server` and `app/src/main/assets`, nothing copied except `SafFileSource.kt`: keep it in step with the app's copy).
- One shared folder, Low RAM mode on by default, games off.
- Screens: Home (start/stop, address, password, folder), Files (browse, search, sort, rename, delete, copy link, upload), Settings.

Build: open the repo in Android Studio, choose the `lite` run configuration, or `./gradlew :lite:assembleDebug`.
Prototype of the look: `prototype/index.html`. Plan: `PLAN.md`.
