# Arcadey

A browser-based arcade collection with **55 games** and **100 visual themes**. The project is static and deploys to GitHub Pages.

## Runtime architecture

Arcadey 2.0 introduces a modular runtime under \`src/core/\`.

- \`src/main.js\` — browser entry point; creates the engine, registers the modular flagship games, then loads the compatible catalogue.
- \`src/app.js\` — existing lobby, catalogue and legacy game factories, connected to the shared engine lifecycle.
- \`src/core/game-engine.js\` — lifecycle coordinator for input, fixed-step updates, drawing, particles, animation, audio and storage.
- \`src/core/game-loop.js\` — requestAnimationFrame renderer with a fixed 60 Hz simulation step, bounded catch-up and hidden-tab time reset.
- \`src/core/input-manager.js\` — shared keyboard, pointer, touch and canvas coordinate handling.
- \`src/core/audio-manager.js\` — lazily unlocked Web Audio context, shared gain stage, tone and noise effects.
- \`src/core/animation-system.js\` — cancellable numeric tweens and reusable easing curves.
- \`src/core/particle-system.js\` — bounded particle pool, bursts, trails, gravity, drag and canvas rendering.
- \`src/core/camera-2d.js\` — smoothed target following, world bounds, zoom, shake and coordinate transforms.
- \`src/core/collision.js\` — common AABB, circle, segment and point collision helpers.
- \`src/core/save-manager.js\` — guarded local persistence with in-memory fallback.
- \`src/core/math.js\` — reusable deterministic math and random helpers.

## Flagship game modules

The first Arcadey 2.0 game rebuilds are isolated from the legacy catalogue:

- \`src/games/tower-stack/game.js\` — moving block placement, overlap slicing, falling cut-offs, perfect streaks, escalating speed and a vertically following camera.
- \`src/games/doodle-hop/game.js\` — custom-drawn character, procedural reachable platforms, auto-bounce physics, moving/breaking/spring platforms, coins, enemies and upward camera tracking.
- \`src/games/gem-pop/game.js\` — match-three board, legal move validation, drag/tap swaps, cascading gravity, special row/column/rainbow gems, level targets and hint search.
- \`src/games/gem-pop/logic.js\` — reusable match grouping, move validation, initial-board generation and hint lookup.

These game factories are registered by \`src/main.js\` against the existing catalogue IDs (\`towerstack\`, \`doodlehop\`, \`match3\`). The remaining games continue to use their existing factories and are migrated in subsequent batches.

## Game update contract

A game factory returns an object that may implement:

- \`update(dtMs)\` — simulation update, called at a fixed 60 Hz with milliseconds.
- \`draw()\` — render the current frame.
- \`getHud()\` — return optional \`{ left, right }\` HUD strings.
- \`key(event)\`, \`keydown(event)\`, \`keyup(event)\` — keyboard and touch-button hooks.
- \`pointer(x, y, button, event)\`, \`move(x, y, event)\`, \`pointerUp(x, y, event)\` — pointer/touch hooks.
- \`onDestroy()\` — optional per-game cleanup when a session ends.

New and rebuilt games should prefer the shared managers exposed as \`window.ArcadeyRuntime\`: \`engine\`, \`input\`, \`audio\`, \`animations\`, \`particles\`, \`camera\`, \`collision\`, \`storage\`, and \`math\`. Game-specific state stays inside the game instance, and a game should not create its own global animation loop or duplicate global input listeners.

The compatibility catalogue retains \`src/premium-overrides.js\` as a reference source. Its code is already bundled into \`src/app.js\` and must not be loaded as a second script.

## Development and tests

Requires Node.js 22 or newer.

\`\`\`bash
npm run check
npm test
\`\`\`

The test suite uses Node's built-in runner and has no runtime dependencies. It covers the shared systems, the 55-game / 100-theme catalogue integrity, flagship rule helpers, and headless factory smoke tests for Tower Stack, Doodle Hop and Gem Pop.

## GitHub Pages

- \`index.html\` is the primary Pages entry point.
- \`arcadey_gpt.html\` is an alias page using the same modular bootstrap.
- The Pages workflow runs syntax checks and tests on \`main\`, \`arcadey-2.0-engine\` and \`arcadey-phase2-flagships\`.
- Only \`main\` is deployed. Development branches do not overwrite the live site.
- For manual setup, choose **Settings → Pages → Build and deployment → GitHub Actions**.

## Progressive web app

The app manifest and service worker support installation and app-shell caching on supported browsers over HTTPS. The service-worker cache is versioned whenever shell files change.

## Compatibility and migration notes

Scores and preferences continue using the existing \`arcade-atlas-v1\` local-storage key. The 55-game catalogue and 100 visual themes are preserved. Phase Two currently rebuilds the three flagship games above; the remaining games have not yet been individually migrated.
