# Arcadey changelog

## 2.0.0-engine — Phase One: Core engine

- Added an ES-module application bootstrap and shared engine coordinator.
- Added a fixed-step 60 Hz game simulation loop with bounded catch-up, display-rate rendering and hidden-tab time reset.
- Centralised keyboard, pointer and touch dispatch in an InputManager.
- Added shared Web Audio tone/noise effects with lazy user-gesture unlock.
- Added a cancellable tween/animation system with reusable easing curves.
- Added a bounded particle system with bursts, trails, gravity, drag and canvas rendering.
- Added a smoothed 2D camera with follow targets, world bounds, zoom, shake and coordinate transforms.
- Added collision helpers for AABBs, circles, points, segments and penetration information.
- Added guarded persistent storage with in-memory fallback while retaining the existing save key.
- Routed the existing game catalogue through the new engine lifecycle without changing game IDs or the 55-game catalogue.
- Added eleven dependency-free core regression tests and made the CI workflow run them on the development branch.
- Kept \`main\` as the only deployment branch; development branch CI cannot publish over the live site.

## Migration boundaries

The current catalogue is still retained as a compatibility layer. Individual game migrations, game-specific art/audio packs, progression, and advanced mobile controls are not claimed as completed in this phase.
