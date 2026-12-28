# Arcadey changelog

## Phase 4.1 corrective gameplay hotfix — review branch; not yet released

- User retesting showed the first Pong and Marble Run changes were not actually good enough. This exposed a major coverage gap: tests had checked control presence and projectile creation instead of collision response and a real projectile-to-chain hit.
- Pong: corrected the reversed paddle bounce direction. Added swept paddle-face collision so fast balls are reflected to the correct side instead of tunnelling through.
- Marble Run: switched projectile collision to a swept segment test against the moving chain. Insertions push the target and trailing marbles by a complete spacing; match removal closes the gap and preserves the chain spacing.
- Added high-speed tests for both Pong paddles, a vertical miss test, Zuma projectile-path tests, insertion-spacing tests and an end-to-end shot against the moving chain.
- Updated Pong and Marble Run game versions to `v1.1.1 · Phase 4.1`.
- Bumped the PWA app-shell cache to `arcadey-shell-v12` so installed clients refresh the corrected game modules.
- Latest CI: **41/41 tests passed**. This hotfix has not yet been manually retested in the browser or on a physical device and is not yet merged to production.

## Phase Four · 4.1 — Gameplay & Mechanics (development branch; not released)

- Started the game-quality overhaul on an isolated branch based on Arcadey v2.3.0. Production `main` and GitHub Pages remain unchanged.
- Pong: made both paddles larger and visibly rendered; added direct pointer steering alongside keyboard controls.
- Marble Run: replaced the linear marble row with a curved Zuma-style track, moving chain, aimed shots, collision-based insertion, group clears and chain reactions.
- Word Guess: introduced a five-letter accepted-word dictionary, rejection of non-letters/invalid words, and duplicate-aware green/yellow/grey feedback.
- Rhythm Tap: replaced random note spawning with a deterministic 112 BPM chart, timing windows, grade feedback, combo scoring and beat pulse.
- Pinball: changed the ball to a parked/plunger start, added an explicit launch, flipper contact/activation, bumper scoring, lives and drain behaviour.
- Versioned the five mechanics-revised games as `v1.1.0 · Phase 4.1`; unchanged games retain their Phase Three `v1.0.0` baseline.
- Added dedicated Phase 4.1 regression coverage. The latest branch CI run completed with 37/37 tests; browser and physical-device playtesting remains outstanding.

## v2.3.0 — Phase Three: Complete 55-game migration and version labels

- Published the app release identifier as `v2.3.0` / **Phase Three** in both HTML entry points and the running game UI.
- Added per-game `v1.0.0` / Phase Three metadata for all 55 catalogue IDs, visible on game cards and inside the game modal.
- Added automated release-registry completeness tests and bumped the offline app-shell cache to `arcadey-shell-v11`.
- Added independent game modules for all 55 existing catalogue IDs.
- Split the collection into individual title folders under \`src/games/\`, with shared canvas utilities under \`src/games/shared/\`.
- Retained the three Phase Two flagship rebuilds (Tower Stack, Doodle Hop, Gem Pop).
- Migrated classic arcade games, board games, puzzle games, timing/action games, runners, sports and rhythm games into independent factories.
- Registered all 55 factories through the modular application bootstrap.
- Preserved the original catalogue IDs and existing local high-score/save keys.
- Expanded the service-worker app shell to include every game module and bumped the cache to \`arcadey-shell-v10\`.
- Added factory smoke coverage across the complete game set and a registry/offline-cache completeness test.
- Kept development branch CI separate from production deployment; only \`main\` can publish to GitHub Pages.

## Phase Two — Flagship game rebuilds

- Tower Stack: overlap slicing, falling cut-offs, perfect streaks, speed escalation, skyline parallax and camera follow.
- Doodle Hop: custom character, auto-bounce physics, reachable procedural platforms, moving/breaking/spring platforms, coins, enemies and scrolling camera.
- Gem Pop: valid match-three swaps, cascades, special line/rainbow gems, level objectives and hints.

## Phase One — Modular core engine

- Added ES-module bootstrap, shared engine lifecycle, fixed-step 60 Hz simulation loop, central input, audio, animation, particles, camera, collision and persistence systems.
- Routed the catalogue through the shared engine while retaining existing save IDs.
- Added dependency-free core regression tests and CI syntax validation.

## Next phase

Phase Four is explicitly reserved for the comprehensive visual and animation overhaul of all 55 games. This includes stronger game-specific art direction, custom sprite packs, environmental detail, effects, transitions, touch UX and presentation refinement. It is not part of Phase Three.
