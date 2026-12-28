# Arcadey

A static browser arcade collection with **55 games** and **100 visual themes**. The project is framework-free, has no backend, and runs directly on GitHub Pages.

## Project structure

```text
.
├── index.html                 # GitHub Pages homepage
├── arcadey_gpt.html           # Same app under the requested filename
├── styles.css                 # App, library, theme studio and game-stage styling
├── manifest.webmanifest       # Installable web-app metadata
├── service-worker.js          # Static app-shell caching
├── assets/
│   └── arcadey-icon.svg       # App icon
├── src/
│   ├── app.js                 # Complete bundled game engine and app
│   └── premium-overrides.js   # Gameplay-polish source pack (already embedded in app.js)
└── .github/
    └── workflows/
        └── pages.yml          # GitHub Pages deployment workflow
```

**Important:** `src/app.js` is the browser entry point loaded by both HTML pages. The premium gameplay-polish code is already embedded in that bundle. `src/premium-overrides.js` is retained as its source/reference copy and must not be loaded as a second script, because it shares declarations and private app-scope references with the bundled engine.

## Run locally

Open `index.html` in a current desktop or mobile browser. For install and offline-cache tests, serve the folder over HTTPS or `localhost` (service workers do not run from `file://`).

## Deploy on GitHub Pages

The repository includes `.github/workflows/pages.yml`.

1. Open **Settings → Pages**.
2. Under **Build and deployment**, choose **GitHub Actions** as the source.
3. Push commits to `main`; the workflow builds the static site artifact and deploys it.
4. Check the **Actions** tab for the deployment result and Pages URL.

The site entry point is `index.html`. The app is also available directly as `/arcadey_gpt.html`.

## Install on a phone

After deployment over HTTPS, open the Pages URL in a supported browser and use **Install app** / **Add to Home screen**. Installation and offline behavior depend on browser support and a successful first load.

## Controls and saved data

Games use keyboard, pointer, drag and/or on-screen touch controls depending on the game. The game stage includes pause, restart and fullscreen controls. Scores and preferences are stored locally in the browser on that device; they are not synced across devices.

## Notes

The games are independent implementations inspired by familiar arcade and mobile-game mechanics. The project does not include commercial ROMs or proprietary game assets. Compatibility and PWA installation prompts depend on the browser and hosting environment.
