# Arcadey changelog

## Arcadey 2.0 — Phase Two: Flagship games (development branch)

- Added standalone Tower Stack game module with a moving block, real overlap slicing, left/right cut-off debris, perfect-placement streaks, escalating speed, skyline parallax, and camera follow that keeps the growing tower visible.
- Added standalone Doodle Hop game module with a custom vector-drawn character, automatic bounce physics, scrolling world, reachable procedural platform spacing, moving/breaking/spring platforms, coins, roaming enemies, and touch steering.
- Added standalone Gem Pop game module with an 8×8 match-three board, legal adjacent swaps, drag/tap interaction, match groups, cascading column gravity, special line/rainbow gems, move limits, score targets, level progression and hint search.
- Added reusable match-three logic for match groups, legal moves, stable board generation and hint lookup.
- Registered the three rebuilt games against their existing catalogue IDs; saved score keys and displayed game names are unchanged.
- Added per-game cleanup hooks to the engine lifecycle.
- Added flagship rule tests and headless factory smoke tests for all three rebuilt games.
- Expanded CI syntax checks to include every game module and versioned the PWA app shell cache.

## Arcadey 2.0 — Phase One: Core engine

- Added an ES-module application bootstrap and shared engine coordinator.
- Added a fixed-step 60 Hz game simulation loop with bounded catch-up, display-rate rendering and hidden-tab time reset.
- Centralised keyboard, pointer and touch dispatch in an InputManager.
- Added shared Web Audio tone/noise effects, tween animations, particles, a 2D camera, collision helpers and safe persistence.
- Routed the existing game catalogue through the new engine lifecycle without changing game IDs or the 55-game catalogue.
- Kept main as the only deployment branch; development branches run checks but cannot publish over the live site.

## Migration boundaries

Phase Two currently rebuilds the first three flagship games. The other 52 games remain on their existing implementations and will be migrated in later genre-based batches. Full-device Android testing and visual browser regression remain outstanding.
