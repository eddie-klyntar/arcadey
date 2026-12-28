# Arcadey

A static browser arcade collection with **55 games** and **100 visual themes**. The project is framework-free and has no build step, external runtime dependencies, account system, or backend.

## Files

- `index.html` — GitHub Pages homepage and primary entry point.
- `arcadey_gpt.html` — same application under the requested project filename.
- `styles.css` — responsive interface, game library, theme studio, and game-stage styling.
- `src/premium-overrides.js` — additional game mechanics, control refinements, and upgraded rendering hooks.
- `src/app.js` — game logic, rendering, controls, theme data, and app shell.
- `manifest.webmanifest`, `service-worker.js`, `assets/` — installable web-app metadata, offline shell cache, and app icons.

## Run locally

Open `index.html` in a current desktop or mobile browser. For install and offline caching tests, serve the folder over HTTPS or `localhost` (service workers do not run from `file://`).

## Publish on GitHub Pages

1. Create a repository for Arcadey.
2. Upload **the contents of this folder** to the repository root. Keep the folder structure (`src/` and `assets/`) intact.
3. Open **Settings → Pages**.
4. Select **Deploy from a branch**, choose `main` and `/(root)`, and save.
5. Open the published site. No Actions workflow or build command is required.

`index.html` is the Pages homepage. `arcadey_gpt.html` is also available directly at `/arcadey_gpt.html`.

## Phone installation

After publishing over HTTPS, open the site in Chrome on Android and use the browser's **Install app** / **Add to Home screen** action. On supported browsers Arcadey can install as a standalone web app and cache its static game files for offline use after the first successful load.

## Controls

Games use keyboard, pointer, drag, and/or on-screen touch controls depending on the game. The game stage supports touch input and includes pause, restart, and fullscreen controls. Scores and preferences are stored locally in the browser on that device; they are not synced across devices.

## Notes

The games are independent original implementations inspired by familiar arcade and mobile-game mechanics. They do not include commercial ROMs or proprietary game assets. Compatibility and install prompts depend on the browser and hosting environment.
