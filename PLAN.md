# PLAN.md — Pixel Dash

## APP
- Name: Pixel Dash
- A side-scrolling run-and-jump platformer (classic Mario style): run left/right with
  momentum and real gravity, arc-jump with variable height, stomp enemies from above,
  collect coins, grab grow/shrink power-ups and extra lives, hit checkpoints, beat the
  timer, and reach the flag at the end of each hand-crafted stage. A camera scrolls
  horizontally to follow the player across levels wider than the screen. Progress and best
  scores/times are saved locally.
- Target users: casual browser gamers wanting a quick, tactile arcade session.
- Primary device: desktop (keyboard: ← → / A D to move, Space / W / ↑ to jump); fully
  playable on mobile via on-screen left / right / jump buttons.

## FEATURES

1. **Physics engine & the game loop**
   A `requestAnimationFrame` loop with a fixed timestep advances the whole world: player
   velocity, gravity (constant downward acceleration each tick), horizontal acceleration +
   friction, terminal fall speed, and enemy movement. The world is a set of solid rectangles
   (ground segments, floating platforms) and entities; the player is an AABB moved by
   velocity and resolved against solids each step (X then Y sweep) so it lands on tops,
   is blocked by sides, and bonks its head on ceilings.
   *Acceptance:* The player never tunnels through a platform at high speed; standing on a
   platform sets an `isGrounded` flag; walking off a ledge starts a fall; the loop pauses
   cleanly (no tick advances) and resumes with continuity. Movement is frame-rate
   independent (fixed-timestep accumulator), not tied to raw rAF delta.

2. **Run & jump (variable-height, physics-based)**
   Left/right apply acceleration up to a max run speed with friction on release; direction
   flips the sprite. Jump is an upward impulse ONLY when grounded (or within a short
   coyote-time window after leaving a ledge); holding jump sustains a taller arc, releasing
   early cuts the rise (variable jump height). A jump buffer registers a press made just
   before landing.
   *Acceptance:* Tapping jump gives a short hop; holding gives a full arc. No double-jump
   (no jump while airborne past coyote time). Coyote time ≈ 90ms and jump buffer ≈ 120ms
   are named constants. Air control is reduced but present. Feels tight, never floaty.

3. **Camera & horizontal scrolling**
   A camera tracks the player horizontally (dead-zone / follow with slight lerp), clamped
   to level bounds so it never scrolls past the start or end. The visible viewport renders
   only what's on screen; the level extends well beyond one screen width. Parallax
   background layers (far/mid) scroll at fractional camera speed for depth.
   *Acceptance:* The player stays roughly centered horizontally except near level edges
   where the camera clamps. Background parallax moves slower than foreground. No visible
   seams or jitter; scrolling is smooth at 60fps.

4. **Platforms, ground & pits (falling = death)**
   Levels are built from ground segments, floating solid platforms, and GAPS (pits) with no
   floor. Falling below the level's death plane (into a pit / off the bottom) costs a life.
   *Acceptance:* The player lands on and is supported by every solid; walking into a gap
   causes a fall; crossing the death plane triggers a life loss + respawn at the last
   checkpoint (or level start). Solids also include breakable/question blocks (see F6).

5. **Enemies & stomping (core)**
   Walker enemies patrol a segment, turning at edges/walls (plus a faster "charger" and a
   stationary "spiky" hazard that can't be stomped). Landing ON TOP of a stompable enemy
   (player falling, feet above the enemy's head) defeats it (+100, squash pop, small bounce
   for the player). Colliding from the SIDE or below (or touching a spiky) costs a life /
   shrinks the player (see F7).
   *Acceptance:* Stomp is detected by downward velocity + vertical overlap from above;
   side contact is the damage path. Defeated enemies are removed and award score with a
   "+100" float. Patrollers reverse at platform edges rather than walking off (unless
   defined as edge-walkers). Spiky enemies are never stompable — contact always damages.

6. **Coins, blocks & score**
   Coins float in arcs, over platforms, and in trails guiding jumps; running into one
   collects it (+10, blip + spin). Question blocks bump from below to release a coin, a
   power-up, or an extra-life; hit blocks go inert. HUD shows live score and coin count.
   *Acceptance:* Coin count and score update instantly on pickup; a "+10" float animates
   from the coin. Bumping a `?` block from beneath (head contact while rising) triggers its
   payload once, then the block shows a spent state. Every level ships with plentiful coins
   (30–60) placed to reward exploration and skilled jumps.

7. **Power-ups: grow / shrink & extra life**
   The player has two size states: **small** and **big**. A **Grow** power-up (mushroom-style)
   makes a small player big; a big player who takes a hit *shrinks* to small (with an invuln
   flash) instead of dying; a small player who takes a hit loses a life. A big player also
   breaks brick blocks by bumping them. **1-Up** grants +1 life (capped). An optional brief
   **star/invincible** pickup lets the player defeat enemies on contact for a few seconds.
   *Acceptance:* Grow transitions small→big (hitbox + sprite grow, ~250ms, brief invuln);
   damage while big → shrink + ~1.2s invulnerable flash (no re-hit); damage while small →
   life lost + respawn. 1-Up increments lives (cap 5; if capped, +200 instead). Star sets a
   timed invincible window with a HUD indicator; expiring reverts behavior.

8. **Lives, timer & checkpoints**
   Each level starts with 3 lives and a countdown timer (per-level budget). Mid-level
   checkpoint flags activate on touch; dying respawns the player at the last activated
   checkpoint with coins already taken staying taken but enemies restored. Timer hitting 0
   costs a life. Losing the last life → Game Over.
   *Acceptance:* Timer visibly counts down and freezes on pause. Touching a checkpoint
   lights it and updates the respawn point (toast/blip feedback). Respawn restores the
   player at the checkpoint, not level start, while lives remain. 0 lives → Game Over overlay.

9. **The flag / level complete**
   A goal flag stands at the far right end of each level. Reaching it completes the level;
   the higher the player grabs the flag (and the more time remaining) the more bonus. A
   short celebratory sequence plays, then the Level Complete overlay.
   *Acceptance:* Touching the flag ends input, plays the flag slide + walk-off, then shows
   Level Complete with the score breakdown. Final score = coins + enemy stomps + time bonus
   (remaining seconds × 5) + flag-height bonus + no-death bonus.

10. **Hand-crafted levels, overworld & progression**
    6 hand-authored side-scrolling stages of rising difficulty (longer levels, trickier
    jumps, more/faster enemies, tighter timers, pits over spikes). An overworld Level Select
    is a node map connected by a path; completing level N unlocks N+1. Each node shows lock
    state, best score, best time, and a medal.
    *Acceptance:* Only unlocked levels are playable; locked nodes are dimmed/disabled with a
    lock. First run: only Level 1 unlocked. Level layouts are static, hand-authored data.

11. **Scoring, medals & local bests**
    On complete, award a medal (Bronze / Silver / Gold) by per-level score thresholds.
    Persist per-level best score, best time, best medal, and coins %, plus a best total
    score across all levels.
    *Acceptance:* Level Complete shows the full breakdown; a new best triggers a "NEW BEST!"
    celebration; persisted best score only increases and best time only decreases; Level
    Select reflects updated medals/times immediately.

12. **Playable character select (Mario, Luigi, or Peach)**
    A character-select screen (reached from Title/Home) lets the player pick **Mario**,
    **Luigi**, or **Princess Peach**; the choice persists to localStorage and applies to
    every level. The three play differently in the classic tradition:
    - **Mario** — balanced: base jump, speed, and traction.
    - **Luigi** — higher jump impulse, slightly lower gravity / longer air time, and a touch
      less ground traction (more slide on stop/turn).
    - **Peach** — signature **float/hover glide**: holding jump *at or past the apex* lets her
      descend slowly (a capped, timed slow-fall) for a short window, otherwise moderate speed
      and traction. The float is a one-per-airtime ability that ends on landing or when its
      timer/hold releases.
    The chosen character's sprite and palette appear in the playfield and HUD (Mario red,
    Luigi green, Peach pink).
    *Acceptance:* Selecting a character updates and persists `character`; the Play flow spawns
    that character with its tuned physics constants (jump impulse, gravity, friction, and
    Peach's float params); the HUD shows the character's name/color and the in-world sprite
    matches. Peach's float only engages while airborne after the apex on held jump, slows
    descent to a capped glide speed for a bounded duration, and disables on landing (a HUD
    "float" indicator shows the remaining glide). Switching characters changes feel on the
    very next run. Default on first run: Mario. All per-level bests are shared across
    characters (progress is per-level, not per-character) — noted as a resolved decision below.

13. **Pause / resume / restart & controls**
    Pause (Esc / button) freezes the loop, timer, and enemies with an overlay (Resume,
    Restart Level, Quit to Level Select). Keyboard (← → / A D, Space/W/↑ jump, Esc pause);
    on-screen Left / Right / Jump + Pause buttons on touch/small screens. Settings: sound
    on/off, light/dark theme, and Reset progress (confirm dialog).
    *Acceptance:* While paused no tick advances; resume continues exactly where it left off;
    restart re-seeds the level from its definition. All actions reachable by keyboard AND
    touch. Reset progress clears localStorage after confirmation, returning to a fresh state.

## SCREENS

- **Title / Home (`/`)** — Big "PIXEL DASH" logo, a Play button (jumps to the next unlocked
  level), Character (opens character select), Level Select, How to Play, Settings. Shows best
  total score, the currently selected character (name + color chip / mini sprite), an animated
  parallax pixel backdrop and a small idle-running hero motif. Empty state (fresh player):
  best score shows "—" and a "Start your run" prompt.
- **Character Select (`/character`)** — Pick **Mario** (red, balanced), **Luigi** (green,
  higher/floatier jump, more slide), or **Princess Peach** (pink, float/hover glide). Three
  large character cards in a responsive row (wrapping/stacking on mobile), each with sprite,
  name, color, a one-line ability blurb, and a short stat line (Jump / Speed / Traction /
  Float as simple bar indicators reflecting the tuned feel). The active choice is highlighted
  and persisted on select; keyboard-navigable (arrows/Tab + Enter) with visible focus. A
  "Play" / "Back" action returns to Home. Default selection: Mario.
- **Level Select / Overworld (`/levels`)** — Node map of the 6 stages connected by a path,
  each node with number, name, lock state, best score, best time, coins %, and medal badge.
  Locked nodes dimmed with a lock icon and disabled. First-run state: only Level 1 lit,
  others locked with hint copy "Clear World 1-1 to unlock".
- **Play / Game (`/play/:levelId`)** — The scrolling playfield inside a dark cabinet
  surround, with a HUD bar on top: score, coins, lives, timer, size/power-up state, and the
  world-level label. Pause button. On-screen controls on touch. Loading state: skeleton
  frame while the level data initializes; error state (unknown/locked id): friendly card
  with "Back to Levels".
- **Overlays over the playfield:**
  - **Pause** — Resume, Restart Level, Quit to Level Select.
  - **Level Complete** — outcome banner, score breakdown (coins, stomps, time bonus,
    flag-height bonus, no-death bonus, total), medal earned, NEW BEST celebration when
    applicable; actions: Next Level (if unlocked), Retry, Level Select.
  - **Game Over** — encouraging copy, run stats, "Try Again" and "Level Select".
- **How to Play (`/how-to-play`)** — Controls diagram (move / jump / variable jump / pause),
  a scoring table, and a legend of entities (coin, `?` block, brick, grow mushroom, 1-up,
  star, walker enemy, spiky enemy, checkpoint flag, goal flag, pit).
- **Settings (dialog from Home)** — Sound on/off, theme (dark default / light), Reset
  progress (confirm dialog).

## DATA MODEL & STATE

PERSISTENCE: local — all data lives in the browser via localStorage, wrapped in a
zustand store (`src/lib/store.ts`) with `persist`. No network, no backend objects.

AUTH: public — no accounts, single-player; the builder builds NO login page.

### Level definitions (static, hand-authored — in `src/lib/levels.ts`, not persisted)
World coordinates are in pixels (a level is e.g. 3200–6400px wide × ~540px tall). A `Level`:
- `id` (string, e.g. `"1-1"`), `name` (string), `order` (number).
- `width` (number, px), `deathY` (number, y below which = fall death), `timeLimitSec` (number).
- `spawn` `{ x, y }` — player start.
- `solids`: array of `{ x, y, w, h, kind }` where `kind` ∈ `"ground" | "platform" | "brick"
  | "question" | "pipe"` (`question`/`brick` are bumpable; `question` carries a `payload` ∈
  `"coin" | "grow" | "oneup" | "star"`).
- `coins`: array of `{ x, y }` (30–60 per level, placed in arcs/trails).
- `enemies`: array of `{ x, y, type, patrolMin, patrolMax }` where `type` ∈ `"walker" |
  "charger" | "spiky"` (2–8 per level).
- `powerups`: any free-standing `{ x, y, type }` not in a block (`type` ∈ `"grow" | "oneup"
  | "star"`).
- `checkpoints`: array of `{ x, y }` (0–2 per level).
- `flag`: `{ x, y }` — goal at the far right.
- `medalThresholds`: `{ bronze, silver, gold }` (score numbers).
- Ship all **6 levels fully authored** with rising difficulty and plentiful content (30–60
  coins, 2–8 enemies, several platforms/pits, 1–2 checkpoints each) so the overworld and
  every playfield look alive from first run.

### Character config (static — in `src/lib/characters.ts`, not persisted)
- `CharacterId` = `"mario" | "luigi" | "peach"`.
- `Character`: `id`, `name`, `colorToken` (theme token: Mario → `chart-3` red, Luigi →
  `chart-4` green, Peach → `chart-6` pink), `ability` (short blurb string), and a `physics`
  override `{ jumpImpulse, gravityScale, friction, canFloat, floatGravityScale,
  floatMaxFallSpeed, floatDurationMs }` applied on top of the base constants in
  `constants.ts`.
  - **Mario** — balanced: base jump impulse, base gravity, base friction; `canFloat: false`.
  - **Luigi** — higher jump impulse (~1.12×), lower gravity / longer air time
    (~0.9× gravityScale), less traction (~0.85× friction, more slide); `canFloat: false`.
  - **Peach** — moderate jump/speed/traction (near base); `canFloat: true`: while airborne
    past the apex with jump held, gravity drops to `floatGravityScale` (~0.35×) and fall
    speed is capped at `floatMaxFallSpeed` for up to `floatDurationMs` (~1200ms), one use per
    airtime, ending on landing or release.
- Values live as named constants; the three configs make the classic feel differences concrete.

### Persisted progress (`pixel-dash-progress` in localStorage via zustand `persist`)
- `LevelProgress` (keyed by level id): `unlocked` (boolean), `completed` (boolean),
  `bestScore` (number), `bestTimeSec` (number | null), `bestMedal` (`"none" | "bronze" |
  "silver" | "gold"`), `coinsPct` (number 0–100).
- `character`: `CharacterId` (`"mario" | "luigi" | "peach"`) — the chosen playable
  character, default `"mario"`.
- `settings`: `soundEnabled` (boolean, default true), `themeMode` (`"dark" | "light"`,
  default dark).
- Derived: `bestTotalScore` (sum of per-level bestScore).
- **Seed on first load:** Level `1-1` `unlocked: true`, all others locked; bests at 0 /
  null / none. Progress is genuinely the player's; the *level content* provides the
  plentiful data.

### In-session game state (ephemeral — a `useRef`-held mutable world advanced by the loop,
mirrored to React state only for HUD/overlays, NOT persisted)
- Player: `character` (`"mario" | "luigi" | "peach"`, read from the store at spawn),
  position, velocity, `isGrounded`, `facing`, size (`"small" | "big"`), invuln timer,
  coyote/jump-buffer timers, star timer, and float state (`isFloating`, `floatRemainingMs`,
  `hasFloatedThisAirtime`) for Peach. The character's physics overrides (jumpImpulse /
  gravityScale / friction and, for Peach, the float params) are resolved once at spawn from
  its config; float state resets on every landing.
- World: live copies of solids/coins/enemies/powerups (with collected/defeated/spent flags),
  camera x, elapsed vs remaining time, lives, score, active checkpoint, paused flag, outcome
  (`"playing" | "won" | "lost"`), input state.
- Keeping the fast-changing world in refs (not React state) avoids re-rendering React 60×/s;
  only HUD-relevant values (score, coins, lives, timer, size, outcome) are pushed to state.

## COMPONENTS
- **shadcn/ui:** Button, Card, Badge (medals/status), Dialog (pause, settings, reset
  confirm, results overlays), Tooltip (legend/HUD), Progress (star/power-up countdown,
  coins %), Switch (settings toggles), Tabs (How to Play sections), Separator, Skeleton
  (playfield loading), Sonner toast (checkpoint reached, new best, power-up grabbed).
- **Custom (in `src/components/`):** `GameCanvas` (renders the scrolling world — DOM/CSS
  transform layers or a `<canvas>`), `ParallaxBackground`, `Hud`
  (score/coins/lives/timer/size), `TouchControls` (left/right/jump/pause),
  `LevelNode`/`Overworld`, `MedalBadge`, `ScoreFloat`, `PauseOverlay`, `ResultOverlay`
  (win/lose variants), `Legend`, `HeroSprite` (renders per selected character — red Mario /
  green Luigi / pink Peach, with a subtle glide pose + trail when Peach is floating),
  `CharacterSelect` + `CharacterCard` (with the Jump/Speed/Traction/Float stat bars, using
  `Progress`), `EnemySprite`, `Tile`/`BlockSprite`, `FlagSprite`. The `Hud` gains a small
  float-glide meter shown only for Peach while floating.
- **Hooks / engine (`src/lib/` + `src/data/`):** `useGameLoop` (fixed-timestep rAF, respects
  pause & `prefers-reduced-motion`), `useKeyboardControls`, `useTouchControls`, and pure
  physics helpers in `src/lib/physics.ts` (AABB resolve, gravity/jump integration, camera
  follow). `useProgress` reads/writes the zustand store. Physics helpers are pure functions
  (no classes) with named constants (gravity, run speed, jump impulse, coyote, buffer,
  terminal velocity) in `src/lib/constants.ts`.

## DESIGN SYSTEM

**Color mode:** Dark (default). Scene: a player at night in a dim room leaning into a
glowing arcade cabinet — a warm glow on a near-black shell makes coins and power-ups pop
like lit pixels while the bright playfield sky reads as the screen. Dark is the immersive,
correct choice; a light variant is offered in settings.

**Color strategy:** Committed / full-palette — this is a game, color IS identity. A deep
near-black teal-tinted cabinet surround carries the app chrome; **teal** (primary) drives
platforms/blocks, primary actions, and focus; a warm **gold** accent owns coins and
highlights. A small, deliberate multi-hue vocabulary encodes game objects.

**Palette (OKLCH, dark — see theme.json for the full token set + light variant):**
- background `oklch(0.16 0.018 200)` (cabinet shell), card `oklch(0.21 0.024 200)`,
  foreground `oklch(0.95 0.008 190)`.
- primary (teal) `oklch(0.64 0.13 185)` — platforms/blocks, buttons, ring; primary-foreground
  `oklch(0.15 0.02 200)`.
- accent (gold) `oklch(0.80 0.15 85)` — coins, best-score highlights; accent-foreground
  `oklch(0.2 0.03 80)`.
- Neutrals tinted ~0.02 chroma toward teal (hue ~200) for cohesion — never pure #000/#fff.

**Semantic / game-object colors (chart tokens):** coin/star = gold `chart-2`,
platform/hero accent = teal `chart-1`, enemy/danger/life-lost = coral-red `chart-3`
(`oklch(0.63 0.19 25)`, also `destructive`), flag/checkpoint/success = green `chart-4`
(`oklch(0.70 0.15 150)`), grow-mushroom power-up = violet `chart-5`
(`oklch(0.68 0.16 300)`), and character sprite = **pink `chart-6`** (`oklch(0.74 0.15 350)`,
Peach). Deliberate multi-hue ramp, not tints of one hue. This is NOT the
banned neon-cyan-on-dark: teal (185) reads green-warm and is anchored by a dominant gold
accent. The playfield sky uses a distinct brighter blue gradient area inside the cabinet
frame so the world feels lit while the chrome stays dark.

**Contrast (WCAG AA):** body/foreground on background ≥ 7:1; muted-foreground
`oklch(0.72 0.015 195)` ≥ 4.5:1 on card. White/near-white text on teal and coral fills;
dark ink on the pale gold accent fill (accent-foreground) passes AA.

**Font:** Display **Bungee** (blocky signage/arcade-cabinet character — logo, headings, big
HUD numbers, "LEVEL COMPLETE") paired on a contrast axis with body **Hanken Grotesk**
(humanist sans, warm and highly readable at small HUD/label sizes). Not two similar sans;
Bungee never used for body/prose. Loaded via Google Fonts (see theme.json).

**Layout:** Topbar-light, screen-centered (no admin sidebar — it's a game). The Game screen
is the playfield inside a cabinet surround with the HUD bar on top and touch controls
overlaid at the bottom on small screens. Menus are centered, airy, arcade-poster spacing.
The Overworld is a path-connected node map (responsive: horizontal path on desktop, stacked
on mobile). Dark mode is default via `.dark`; the light variant swaps tokens only (no
per-component overrides).

**Corner radius:** `0.5rem` — chunky, tactile arcade rounding: soft enough to feel like
pressable cabinet buttons, crisp enough to keep blocks/tiles reading as pixel objects. (In-
world sprites render near-square with a tiny 2–3px radius for a pixel feel; UI chrome uses
the 0.5rem token.)

**Motion:** Purposeful and snappy (120–220ms, ease-out) for UI; the *world* animates via
the physics loop (jump arcs, running, camera follow, parallax) — coin pop + "+10" float,
enemy squash, block bump, checkpoint raise, flag slide, medal reveal on results. Every
DECORATIVE animation has a `prefers-reduced-motion` fallback (crossfades / instant); the
core game loop still runs (it's the game), but screen shake, flashes, and non-essential
particle flourishes are reduced/disabled under reduced-motion. No orchestrated page-load
choreography.

## NOTES
- Persistence is local (localStorage via zustand `persist`); no accounts, public app —
  resolved from the user's answers.
- "Mario style" is honored as a *homage*, not the trademark: original name (Pixel Dash), a
  generic hero, coins, grow/shrink mushroom + 1-up + star, walker/charger/spiky enemies, `?`
  and brick blocks, checkpoints, and a goal flag. Three playable characters in the classic
  tradition — a red balanced hero, a green higher/floatier hero, and a pink hero with a
  float/hover glide — rendered as original pixel sprites (the names Mario/Luigi/Peach are
  used as labels only; no copyrighted artwork ships).
- Character choice is a single persisted value applied to the next run; per-level bests are
  shared across characters (progress is per level, not per character) to keep the overworld
  simple — a resolved simplification, revisitable later if per-character leaderboards are wanted.
- Character sprite colors: Mario red `chart-3` (also danger), Luigi green `chart-4` (also
  success), Peach pink `chart-6` (a dedicated 6th chart token added to theme.json for this).
  These are intentional sprite colors, not status signals; the palette carries them all.
- Levels are hand-authored static side-scrolling stages (no procedural generation) per the
  request; 6 ship in v1 with rising difficulty. IDs use the familiar `1-1 … 6-1` labels.
- Rendering approach is the builder's call between transform-positioned DOM sprite layers and
  a `<canvas>`; either must hit smooth 60fps with the camera scroll. Colors always come from
  theme tokens (`var(--chart-1..5)`, `bg-*`), never raw hex — for `<canvas>`, read the
  computed CSS custom properties rather than hardcoding.
- Non-goals for v1: multiplayer, a level editor, elaborate sound design beyond a simple
  on/off toggle (light SFX/jingles optional), and backend leaderboards.
- Substitution note: the platform uses bun (not pnpm); any dependency installs use `bun add`.
