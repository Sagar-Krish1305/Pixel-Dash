// Shared types for the Pixel Dash side-scrolling platformer.

export type CharacterId = 'mario' | 'luigi' | 'peach'

export type MedalTier = 'none' | 'bronze' | 'silver' | 'gold'

export type Outcome = 'playing' | 'won' | 'lost'

export type Vec = { x: number; y: number }

export type SolidKind = 'ground' | 'platform' | 'brick' | 'question' | 'pipe'

export type QuestionPayload = 'coin' | 'grow' | 'oneup' | 'star'

export type Solid = {
  x: number
  y: number
  w: number
  h: number
  kind: SolidKind
  payload?: QuestionPayload
}

export type EnemyType = 'walker' | 'charger' | 'spiky'

export type EnemySpec = {
  x: number
  y: number
  type: EnemyType
  patrolMin: number
  patrolMax: number
}

export type PowerupType = 'grow' | 'oneup' | 'star'

export type PowerupSpec = { x: number; y: number; type: PowerupType }

export type MedalThresholds = { bronze: number; silver: number; gold: number }

export type Level = {
  id: string
  name: string
  order: number
  width: number
  deathY: number
  timeLimitSec: number
  spawn: Vec
  solids: Solid[]
  coins: Vec[]
  enemies: EnemySpec[]
  powerups: PowerupSpec[]
  checkpoints: Vec[]
  flag: Vec
  medalThresholds: MedalThresholds
}

export type ScoreBreakdown = {
  coins: number
  stomps: number
  timeBonus: number
  flagBonus: number
  noDeathBonus: number
  total: number
}

// ---- Live, mutable in-session world (held in a ref, advanced by the loop) ----

export type PlayerSize = 'small' | 'big'

export type PlayerState = {
  x: number
  y: number
  vx: number
  vy: number
  w: number
  h: number
  isGrounded: boolean
  facing: 1 | -1
  size: PlayerSize
  invulnMs: number
  coyoteMs: number
  jumpBufferMs: number
  starMs: number
  isFloating: boolean
  floatRemainingMs: number
  hasFloatedThisAirtime: boolean
}

export type LiveEnemy = {
  id: number
  x: number
  y: number
  w: number
  h: number
  vx: number
  type: EnemyType
  patrolMin: number
  patrolMax: number
  alive: boolean
  squashMs: number
}

export type LiveCoin = { x: number; y: number; collected: boolean }
export type LivePowerup = { x: number; y: number; type: PowerupType; taken: boolean }

export type FloatText = {
  id: number
  x: number
  y: number
  text: string
  ageMs: number
}

export type InputState = {
  left: boolean
  right: boolean
  jump: boolean
}

// HUD snapshot mirrored to React state (cheap, changes rarely).
export type HudState = {
  score: number
  coinsCollected: number
  coinsTotal: number
  lives: number
  timeLeftSec: number
  size: PlayerSize
  starMs: number
  isFloating: boolean
  floatRemainingMs: number
  outcome: Outcome
}
