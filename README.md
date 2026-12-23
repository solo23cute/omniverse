# OMNIVERSE

OMNIVERSE is an original, top-down open-world sandbox game for Android phones and tablets. It runs in the browser (HTML canvas, plain JavaScript, no build step).

All content is original: the city of San Aurelio, its districts, businesses, story, endings and art are not copied from any other game.

## Play

The game needs a static web server, because the offline service worker does not run from `file://`.

- Quick local test: `bun .freebuff/dev-server.js . 8765`, then open `http://127.0.0.1:8765/` on the computer or on a phone in the same network.
- Hosting: upload the files to any static host (GitHub Pages, Netlify, a web server). All paths are relative.

## Files

- `index.html`, `style.css` – page, HUD, menus, touch controls
- `js/data.js` – settings, themes, maps, vehicles, weapons, businesses, story, endings
- `js/engine.js` – world builder, drawing, minimap
- `js/game.js` – game state, missions, venues and interiors, robberies, wanted stars, endings, save data
- `js/ui.js` – input, sound, menus, tabs
- `js/manifest.js`, `san-aurelio.manifest.json` – bundled San Aurelio manifest
- `sw.js`, `manifest.webmanifest`, icons – offline cache and install (PWA)

## Browser support

Target: Android 4.4 (WebView / Chrome 30+) up to Android 16. The code uses ES5 syntax only and avoids new CSS layout features. LOW quality is the default on older devices.

## Editing notes

- After you change a JS or CSS file, bump its `?v=N` number in `index.html` and `sw.js`, and bump `CACHE` in `sw.js`. This makes the service worker load the new files.
- Do not use modern syntax (arrow functions, `let`/`const`, template strings) if old Android support must stay.

## Status

Real-device testing (Galaxy Tab 3, Tab A, A14, A17, A9, Tab S8), touch controls, PWA install and Tab 3 performance have not been checked on hardware yet.


## 3D development build

A separate Godot 4 project is being developed in [`godot/`](godot/README.md) for the 3D Full build. The existing browser/Canvas game remains available while its districts, missions, vehicles, interiors, AI, economy and other systems are migrated against the San Aurelio feature catalogue. The current Godot project is an early third-person city prototype, not yet a complete feature-equivalent replacement.
