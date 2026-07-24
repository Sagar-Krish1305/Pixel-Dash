// Physics + gameplay constants for Pixel Dash. All world units are pixels;
// velocities are px/second and are integrated with a fixed timestep.

export const TILE = 40 // reference tile size for authoring / sprite sizing

// Viewport (the visible playfield inside the cabinet)
export const VIEW_W = 800
export const VIEW_H = 480

// Player body
export const PLAYER_W = 28
export const PLAYER_SMALL_H = 34
export const PLAYER_BIG_H = 56

// Base movement (before per-character overrides)
export const GRAVITY = 2200 // px/s^2
export const MAX_FALL_SPEED = 900
export const RUN_ACCEL = 3200
export const RUN_MAX_SPEED = 340
export const GROUND_FRICTION = 2000
export const AIR_FRICTION = 600
// Max jump height ~= JUMP_IMPULSE^2 / (2*GRAVITY). 980^2/4400 ~= 218px, so
// platforms up to ~190px above the surface are comfortably reachable.
export const JUMP_IMPULSE = 980 // upward velocity applied on jump
export const JUMP_CUT_MULTIPLIER = 0.6 // velocity kept when jump released early

// Forgiveness windows (ms)
export const COYOTE_MS = 90
export const JUMP_BUFFER_MS = 110
export const INVULN_MS = 1600

// Enemy movement
export const ENEMY_W = 34
export const ENEMY_H = 34
export const WALKER_SPEED = 60
export const CHARGER_SPEED = 130
export const STOMP_BOUNCE = 520
export const SQUASH_MS = 240

// Power-ups
export const STAR_DURATION_MS = 8000
export const START_LIVES = 3
export const MAX_LIVES = 5

// Scoring
export const COIN_POINTS = 100
export const STOMP_POINTS = 150
export const TIME_BONUS_PER_SEC = 5
export const NO_DEATH_BONUS = 400
export const FLAG_MAX_BONUS = 500 // scaled by how high on the flag you touch
export const MUSHROOM_CAPPED_POINTS = 200

// Fixed timestep
export const FIXED_DT = 1 / 120 // seconds per physics step
export const MAX_FRAME_MS = 100 // clamp huge gaps (tab switch)

// localStorage / store keys
export const STORAGE_KEY = 'pixel-dash-progress'

// Toast durations
export const CHECKPOINT_HINT_MS = 1800
