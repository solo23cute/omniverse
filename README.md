# THE ARMYVERSE SERIES

**Armyverse: San Aurelio** is the first planned installment in The Armyverse Series: an original, expanding open-world action universe. The long-term vision combines a detailed modern city, multiple future cities and territories, interconnected stories, and a living world shaped by player choices.

All content is original. San Aurelio, its districts, businesses, story, endings and art are not copied from any other game.

## First installment: Armyverse: San Aurelio

The current browser game is a top-down open-world sandbox for Android phones and tablets. It runs in the browser (HTML canvas, plain JavaScript, no build step). A separate Godot 4 project in [`godot/`](godot/README.md) is the foundation for the third-person 3D Full build.

The existing browser/Pocket path remains available while the 3D project is developed and the existing features are migrated and tested. The current Godot project is an early city/controller prototype, not yet a complete feature-equivalent replacement.

## Series vision

The intended experience grows beyond a single city:

- **A living world:** day/night, weather, traffic, pedestrians, emergency response, events and changing neighborhoods.
- **Player progression:** properties, homes, garages, businesses, customization, jobs and activities.
- **Connected open-world systems:** vehicles, police response, reputation, factions, missions, economy and consequences.
- **A wider universe:** additional cities, rural regions, coastlines, ports, industrial areas and territories, introduced as they are built and tested.
- **Interconnected stories:** recurring characters, main and side storylines, and choices with consequences.

These are development goals, not features claimed to be complete today. See [the series vision and staged roadmap](docs/ARMYVERSE_SERIES_VISION.md).

## Play the current browser build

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
- `godot/` – separate Godot 4 third-person 3D development project

## Browser support

Target: Android 4.4 (WebView / Chrome 30+) up to Android 16. The code uses ES5 syntax only and avoids new CSS layout features. LOW quality is the default on older devices.

## Editing notes

- After you change a JS or CSS file, bump its `?v=N` number in `index.html` and `sw.js`, and bump `CACHE` in `sw.js`. This makes the service worker load the new files.
- Do not use modern syntax (arrow functions, `let`/`const`, template strings) if old Android support must stay.

## Testing status

Godot 4.3 headless smoke tests have verified project resource import and startup of the initial 3D scene. These checks do not establish finished gameplay, visual polish, Android compatibility, or performance on physical devices. Real-device testing (Galaxy Tab 3, Tab A, A14, A17, A9, Tab S8), touch controls, PWA install and Tab 3 performance still require hardware validation.
