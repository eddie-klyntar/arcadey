<p align="center"><img src="branding/hero.svg" alt="Arcadey custom hero banner" width="100%" /></p>

<div align="center">
  <h1><img src="branding/logo.svg" width="48" height="48" alt="" /> Arcadey</h1>
  <p><strong>A browser-based arcade collection with 55 modular games, a shared runtime and 100 visual themes.</strong></p>
  <img alt="Platform: Web" src="https://img.shields.io/badge/Platform-Web-4285F4?style=for-the-badge" />
  <img alt="Stack: JavaScript" src="https://img.shields.io/badge/Stack-JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=white" />
  <img alt="Status: v2.3.0 · Phase 3" src="https://img.shields.io/badge/Status-v2.3.0%20·%20Phase%203-0E8A16?style=for-the-badge" />
  <img alt="Games: 55" src="https://img.shields.io/badge/Games-55-1F6FEB?style=for-the-badge" />
  <img alt="Themes: 100" src="https://img.shields.io/badge/Themes-100-8957E5?style=for-the-badge" />
  <img alt="GitHub stars" src="https://img.shields.io/github/stars/eddie-klyntar/arcadey?style=flat-square" />
  <img alt="Open issues" src="https://img.shields.io/github/issues/eddie-klyntar/arcadey?style=flat-square" />
  <img alt="Last commit" src="https://img.shields.io/github/last-commit/eddie-klyntar/arcadey?style=flat-square" />
  <img alt="GitHub forks" src="https://img.shields.io/github/forks/eddie-klyntar/arcadey?style=flat-square" />
  <img alt="GitHub watchers" src="https://img.shields.io/github/watchers/eddie-klyntar/arcadey?style=flat-square" />
  <img alt="Top language" src="https://img.shields.io/github/languages/top/eddie-klyntar/arcadey?style=flat-square" />
  <img alt="Monthly commit activity" src="https://img.shields.io/github/commit-activity/m/eddie-klyntar/arcadey?style=flat-square" />
</div>

<p align="center"><img src="branding/project-map.svg" alt="ARCADEY project profile infographic" width="100%" /></p>


---

## Arcade catalogue and runtime

Arcadey combines a large game catalogue with a shared browser runtime. The goal is to keep game modules independent while centralising common lifecycle, input, audio, animation and persistence behaviour.

### Runtime map

```mermaid
flowchart TD
 A[Launcher and catalogue] --> B[Game factory registry]
 B --> C[Shared game engine]
 C --> D[Input and game loop]
 C --> E[Audio and animation]
 C --> F[Particles and camera]
 C --> G[Local save manager]
 C --> H[Canvas renderer]
```

### Collection snapshot

| Metric | Documented count |
|---|---:|
| Modular games | 55 |
| Visual themes | 100 |
| Game module baseline | v1.0.0 per catalogue ID |
| App release | v2.3.0 · Phase Three |

### Release boundary

Phase Three completes the structural/gameplay migration of the 55 existing catalogue IDs. The full custom art, richer environments, deeper feedback and higher-end animation overhaul is Phase Four and is not represented as complete. Existing catalogue IDs are retained so local records remain associated with the same games.


A browser-based arcade collection with **55 independently modularised games** and **100 visual themes**. The project is static, framework-light, and deploys to GitHub Pages.

**Current release: Arcadey v2.3.0 · Phase Three.** Every game carries an independent `v1.0.0` functional-baseline label. Phase Four's visual and animation overhaul remains the next phase.

## Versioning

- **Arcadey app:** `2.3.0` — Phase Three.
- **Each game module:** `1.0.0` — first independent functional baseline, tracked per catalogue ID in `src/release.js`.
- The game version labels identify the current module baseline; they are not a claim that the planned Phase Four art, environments, animation or presentation overhaul is complete.

## Runtime architecture

Arcadey 2.0 uses a shared modular runtime under \`src/core/\`:

- \`src/main.js\` — browser entry point; creates the engine, registers all 55 game factories, then loads the library.
- \`src/app.js\` — lobby, catalogue, theme studio, controls and compatibility fallback.
- \`src/core/game-engine.js\` — lifecycle coordinator for input, fixed-step updates, rendering, particles, animation, audio and storage.
- \`src/core/game-loop.js\` — requestAnimationFrame rendering with fixed 60 Hz simulation, bounded catch-up and hidden-tab time reset.
- \`src/core/input-manager.js\` — shared keyboard, pointer, touch and canvas coordinate handling.
- \`src/core/audio-manager.js\` — lazily unlocked Web Audio effects.
- \`src/core/animation-system.js\` — cancellable tweens and easing curves.
- \`src/core/particle-system.js\` — bounded particles, bursts, trails, gravity and drag.
- \`src/core/camera-2d.js\` — target following, bounds, zoom, shake and coordinate transforms.
- \`src/core/collision.js\` — common 2D hit-shape and penetration helpers.
- \`src/core/save-manager.js\` — guarded browser persistence with memory fallback.
- \`src/core/math.js\` — reusable game mathematics.

## Game modules

Every catalogue game has its own folder and \`game.js\` factory under \`src/games/\`. Supporting shared canvas helpers live in \`src/games/shared/\`.

The three first-generation flagship rebuilds are:

- \`tower-stack/\` — sliced block placement, perfect streaks, cut-off debris and scrolling camera.
- \`doodle-hop/\` — bouncing platformer, reachable procedural platforms, springs, moving platforms, coins and enemies.
- \`gem-pop/\` — match-three board, valid swaps, cascades, special gems, objectives and hints.

The rest of the collection is now split into independent game factories by title and genre. This includes arcade classics, board games, logic puzzles, mobile-style arcade games, runners, sports and rhythm games. All existing catalogue IDs are retained so local high scores continue to map to the same titles.

## Game contract

Every game factory receives \`{ ctx, canvas, W, H, runtime, endGame, beep }\` and returns a game object with:

- \`update(dtMs)\` — fixed-step simulation update.
- \`draw()\` — render the current frame.
- \`getHud()\` — optional \`{ left, right }\` instructions and score.
- \`key(event)\`, \`keydown(event)\`, \`keyup(event)\` — keyboard and touch-button actions.
- \`pointer(x, y, button, event)\`, \`move(x, y, event)\`, \`pointerUp(x, y, event)\` — pointer and touch actions.
- \`onDestroy()\` — optional cleanup hook.

Use the shared managers on \`window.ArcadeyRuntime\`; games should not create their own global animation loops or duplicate global input listeners.

## Development and tests

Requires Node.js 22 or newer.

\`\`\`bash
npm run check
npm test
\`\`\`

CI syntax-checks all core and game modules. The tests include core rule tests, factory smoke tests across the entire 55-game collection, and a registry/offline-cache completeness check.

## GitHub Pages

- \`index.html\` is the primary Pages entry point.
- \`arcadey_gpt.html\` is an alias entry point.
- The Pages workflow runs on \`main\` and the development branches.
- Only \`main\` deploys. Development branches cannot overwrite the live site.
- Select **Settings → Pages → Build and deployment → GitHub Actions** for manual setup.

## PWA

The web app manifest and service worker support installation and app-shell caching over HTTPS on supported browsers. The cache version is incremented whenever game modules change.

## Release boundary

Phase Three completes the structural and gameplay migration of all 55 existing game IDs into separate modules. The current art and effects are functional baseline implementations, not the final visual target. **Phase Four is reserved for the full visual and animation overhaul**—custom sprite/art packs, richer environments, deeper feedback, and higher-end mobile-game presentation. It has not been started in this phase.
