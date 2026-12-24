# Armyverse: No Limits — PC + Android builds

Armyverse is a real PC game and Android game. The browser version stays in the
repo as the shared game code both apps package (and for quick testing).

## PC (Windows, Electron)

```
cd desktop
npm install
npm start          # run the PC app in dev
npm run dist:win   # build Windows installer + portable exe into desktop/dist/
```

`npm run dist:win` first copies the game into `desktop/app/`, then
electron-builder makes an NSIS installer and a portable `.exe`
(appId `com.thatladybear.armyverse`, product name "Armyverse No Limits").

## Android (native WebView app, minSdk 24 / targetSdk 35)

The Android app (`android/`, package `com.thatladybear.armyverse`, label
"Armyverse: No Limits") bundles the game in assets and runs it full-screen
landscape with the existing touch controls. Runs Android 7–16.

With Android Studio / Gradle:

```
cd android
./gradlew assembleDebug     # or assembleRelease with your signing key
```

The Gradle `copyGame` task bundles the game from the repo root automatically.
Without Gradle: `node scripts/copy-game-android.js` copies the game into
`android/app/src/main/assets/game/` for a manual aapt2/d8/apksigner build.

Debug APKs are for Solo's own devices. A public release needs a proper
signing key (keep it out of the repo and out of chat).

## GitHub Actions

Workflow files cannot be written by the GitHub App integration, so ready-made
workflows live in the workspace `armyverse-build-workflows/` folder with
step-by-step instructions. Once Solo adds them under `.github/workflows/`,
every push/manual run builds the Windows exe and Android APK as artifacts.
