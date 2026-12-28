# Arcadey Phase Four — Game Quality Programme

**Baseline:** Arcadey v2.3.0 · Phase Three  
**Development branch:** `arcadey-phase4-1-gameplay`  
**Production policy:** `main` remains the deployed release. Phase Four work stays isolated until the relevant quality gates pass and a release candidate is deliberately merged.

Phase Four is not a coat of paint over the Phase Three prototypes. It is the programme that turns the 55 modular gameplay baselines into 55 distinct, well-made arcade games. Every title must be judged against the game it is meant to be, not against a generic canvas-demo standard.

## Programme structure

### 4.1 — Gameplay and mechanics (active)

Repair and complete the actual game loops before major art work.

1. Establish a per-game gameplay specification: objective, player actions, rules, scoring, failure/win conditions, progression, enemy/AI behaviour and expected controls.
2. Reproduce and fix P0 defects: missing or invisible gameplay elements, nonfunctional actions, incorrect input, broken collision, incorrect rules, missing rhythm/timing, or mechanics that do not represent the named game.
3. Restore game identity where two titles have collapsed into the same loop. Galaga must play differently from Space Invaders; Jetpack Dash must have a deliberate flight/boost loop rather than feel like a renamed Flappy clone; Snake Arena must earn its arena/versus identity.
4. Add game-level deterministic tests for rules, state transitions, hit detection, control paths and progression. Factory smoke tests alone are not acceptance tests.
5. Add a manual playtest checklist for keyboard, mouse, touch, pause/restart, win/loss and difficulty progression.

**4.1 exit gate:** every title has a written gameplay contract; all P0 defects are closed or explicitly documented with evidence; core actions and win/loss loops are tested; no title is marked complete from an import/draw smoke test alone.

### 4.2 — Game-specific art direction and rendering

Create distinct visual identities for each game. Use bespoke characters, readable silhouettes, environments, boards, objects, UI elements and effects. Doodle Hop should look like a designed mobile platformer; Whack-a-Mole needs a recognisable mole; Pac-Maze needs a recognisable maze-chase hero, pellets and ghosts; Mahjong needs readable tile artwork; Water Sort needs liquid surfaces rather than solid blocks. Preserve each game's own visual language.

### 4.3 — Animation, effects and audio

Add animation systems where they help the game: anticipation, movement, squash/stretch, hit reactions, transitions, particles, camera response, layered sound effects, and appropriate music. Rhythm games need an actual beat chart and timing feedback; music is not replaced by random sound effects.

### 4.4 — Arcadey product/UI redesign

Redesign the lobby, library cards, game-launch experience, headers, HUDs, pause/restart menus, instructions, touch controls, fullscreen behaviour and mobile layouts as one coherent arcade product. Controls should be designed for the specific game, not generated as a generic row of buttons.

### 4.5 — Quality assurance and release

Run actual playtests across the catalogue, input modes, viewport sizes, browsers and offline/PWA behaviour. Check performance, memory, accessibility, persistence, scoring, progression and regression. Publish only after the acceptance checklist is met.

## 4.1 triage from the Phase Three review

These are review-driven priorities, not a claim that every reported issue has already been reproduced in code. Each item moves to **verified** only after source inspection or a repeatable test.

| Priority | Games / issues raised | Required outcome |
|---|---|---|
| P0 · broken or mechanically misleading | Pong; Marble Run (Zuma); Pinball; Color Lines; Word Guess; Rhythm Tap; Missile Command | Restore/verify the central mechanic, controls, collision, valid inputs, timing and correct state transitions. |
| P1 · game identity and rules | Galaga vs Space Invaders; Maze Munch/Pac-Man; Bomber Grid/Bomberman; Qbert; Helix Drop; Doodle Hop; Jetpack Dash; Snake Arena; Platform Quest; Moon Lander; Bubble Popper | Make the intended game's rules and control loop unmistakable and meaningfully distinct. |
| P2 · functional foundation, needs deeper design | Tetris; Memory; Simon; Whack-a-Mole; Flappy; Asteroids; Frogger; Mini Golf; Pocket Pool; board games and logic puzzles | Verify edge cases, clarity, difficulty, responsiveness and complete rules before visual polish. |

## Engineering approach

- Keep the static web app and modular ES-module architecture while it remains fit for purpose.
- Use Canvas 2D for strong 2D games, CSS/HTML for interface and DOM-based elements, and WebGL/Three.js or another appropriate renderer when a game's design genuinely benefits from 3D.
- TypeScript is welcome where explicit data models, physics/state systems or larger subsystems benefit from types. Do not convert all 55 games just for fashion; add build tooling only when it reduces risk or improves delivery.
- Tailwind is optional, not a prerequisite. The existing design system can be evolved or replaced when the UI phase begins.
- Use real assets and a managed asset pipeline where bespoke sprites, textures, animation or audio are needed. Avoid placeholder geometry being treated as final art.
- Keep game logic separable from drawing where practical so rules can be tested without a browser.
- Preserve catalogue IDs and existing personal-best/save keys unless a migration is explicitly tested.
- Each game keeps its own version metadata. Increment a game's minor/patch version when its gameplay is materially improved; reserve a major increment for a genuine redesign. Do not bump the production app version for work that is still on a development branch.

## Definition of done for an individual game

A game is not complete merely because it imports, instantiates, updates and draws. Its checklist must include:

- Recognisable identity and correct core objective.
- Complete rules, collision/interaction and score logic.
- Correct start, pause, restart, win, loss and progression states.
- Reliable keyboard, mouse and touch controls where applicable.
- Understandable HUD and instructions.
- Tests for the important rules and state transitions.
- Visual/audio/animation acceptance during the later phases.
- A documented manual playtest result before release.

## Current 4.1 work log

- Created isolated branch from production commit `4b64ef764ab93e16a953ef1f36d73970f5ff2a2f`.
- Confirmed source-level issues in Marble Run (linear chain insertion in place of a path-based Zuma chain), Rhythm Tap (random note spawning without a beat chart), Pinball (ball is already moving before launch), and Word Guess (no accepted-word validation or Wordle feedback).
- First Phase 4.1 implementation batch completed on the development branch:
  - Pong: larger, high-contrast paddles, clearer player/CPU presentation, keyboard and pointer control.
  - Marble Run: curved path, distance-based marble chain, aimed projectile collisions, insertion, 3+ matching, chain reactions, exit condition and clear condition.
  - Word Guess: five-letter solutions, accepted-word validation, duplicate-aware Wordle feedback and non-letter rejection.
  - Rhythm Tap: deterministic 112 BPM 4/4 beat chart, timing windows, Perfect/Great/Good/Miss feedback, combo scoring and metronome pulse.
  - Pinball: parked plunger ball, explicit launch, lane feed, bumper physics, working flipper controls, lives and drain state.
- Those five games are versioned `1.1.0 · Phase 4.1`; the remaining 50 retain `1.0.0 · Phase Three` until their own gameplay revision is complete.
- Added eight Phase 4.1 regression tests; latest branch CI passed **37/37 tests** and `npm run check`.
- A post-merge user retest found that the first Pong/Marble Run batch was still not acceptable. The initial tests had checked paddle/input presence and projectile creation, not real bounces and real chain hits. This required a correction pass rather than calling those games fixed.
- Corrective hotfix branch `arcadey-gameplay-hotfixes`:
  - Pong: fixed the reversed paddle response direction (the exact cause of the ball travelling through the paddle) and added swept face-crossing collision so high-speed movement cannot tunnel through a paddle between updates.
  - Marble Run: replaced point-only projectile collision with swept segment-vs-moving-chain collision; insertion now pushes the entire trailing chain by one full spacing, and match removal compresses the gap while preserving spacing. Added explicit hit/miss and match-count state for verification.
  - Pong and Marble Run are patch-versioned to `v1.1.1 · Phase 4.1`; other Phase 4.1 titles remain `v1.1.0`.
- Added regression tests for both paddle directions at high speed, vertical paddle misses, Zuma swept projectile hits, chain insertion spacing, and actual in-game shot outcomes.
- Latest hotfix branch CI passed **41/41 tests** and `npm run check`. The hotfix remains unmerged pending manual browser/device retest.
- Manual browser/device playtesting is still required; automated tests do not establish final feel, rendering or physical-device input quality.
