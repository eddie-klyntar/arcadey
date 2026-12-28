# Arcadey

A browser-based arcade collection with **55 games** and **100 visual themes**. The project is static and deploys to GitHub Pages.

## Runtime architecture

Arcadey 2.0 introduces a modular runtime under \`src/core/\`. The current game collection is retained behind a compatibility boundary while games are migrated to richer, independent modules in later phases.

- \`src/main.js\` — browser entry point; creates the engine and then loads the compatible game catalogue.
- \`src/app.js\` — existing lobby, catalogue and game factories, now connected to the shared engine lifecycle.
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
- \`src/core/index.js\` — public core exports.
- \`src/premium-overrides.js\` — retained reference source for the current gameplay polish pack; its code is already bundled into \`src/app.js\` and must not be loaded as a second script.

## Game update contract

The legacy catalogue is preserved with its existing factory shape. A game factory returns an object that may implement:

- \`update(dtMs)\` — simulation update, called at a fixed 60 Hz with milliseconds.
- \`draw()\` — render the current frame.
- \`getHud()\` — return optional \`{ left, right }\` HUD strings.
- \`keydown(event)\`, \`keyup(event)\`, \`key(event)\` — keyboard input hooks.
- \`pointer(x, y, button, event)\`, \`move(x, y, event)\`, \`pointerUp(x, y, event)\` — pointer/touch hooks.

New and rebuilt games should prefer the shared managers exposed as \`window.ArcadeyRuntime\`: \`engine\`, \`input\`, \`audio\`, \`animations\`, \`particles\`, \`camera\`, \`collision\`, \`storage\`, and \`math\`. Game-specific state should remain inside the game instance, and a game should not create its own global animation loop or duplicate global input listeners.

## Development

Requires Node.js 22 or newer for the dependency-free test suite.

\`\`\`bash
npm test
\`\`\`

The test suite uses Node's built-in test runner; there are no runtime dependencies or build step. The browser app runs directly as static ES modules.

## GitHub Pages

- \`index.html\` is the primary Pages entry point.
- \`arcadey_gpt.html\` is an alias page using the same modular bootstrap.
- The Pages workflow runs the core tests on \`main\` and \`arcadey-2.0-engine\`.
- Only \`main\` is deployed. The development branch never overwrites the live site.
- For manual setup, choose **Settings → Pages → Build and deployment → GitHub Actions**.

## Progressive web app

The app manifest and service worker support installation and app-shell caching on supported browsers over HTTPS. The service-worker cache is versioned whenever shell files change.

## Compatibility and migration notes

Scores and preferences continue using the existing \`arcade-atlas-v1\` local-storage key. The first engine phase intentionally preserves current game factory behavior; deep per-game redesigns, game-specific art packs and progression systems are subsequent milestones.
