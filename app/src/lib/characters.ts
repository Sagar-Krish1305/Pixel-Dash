import type { CharacterId } from '@/lib/game-types'

// Per-character physics overrides applied on top of the base constants.
export type CharacterPhysics = {
  jumpScale: number // multiplies JUMP_IMPULSE
  gravityScale: number // multiplies GRAVITY
  frictionScale: number // multiplies ground friction (lower = more slide)
  speedScale: number // multiplies RUN_MAX_SPEED
  canFloat: boolean
  floatGravityScale: number // gravity while floating (Peach)
  floatMaxFallSpeed: number // capped descent speed while floating
  floatDurationMs: number // max float time per airtime
}

export type CharacterStats = {
  jump: number // 0..100 bar
  speed: number
  traction: number
  float: number
}

export type Character = {
  id: CharacterId
  name: string
  colorVar: string // css var for the sprite body
  colorClass: string // tailwind-ish class for chips (uses arbitrary var)
  tagline: string
  ability: string
  physics: CharacterPhysics
  stats: CharacterStats
}

export const CHARACTERS: Record<CharacterId, Character> = {
  mario: {
    id: 'mario',
    name: 'Mario',
    colorVar: 'var(--chart-3)',
    colorClass: 'chart-3',
    tagline: 'The all-rounder',
    ability: 'Balanced jump, speed and traction — reliable in any stage.',
    physics: {
      jumpScale: 1,
      gravityScale: 1,
      frictionScale: 1,
      speedScale: 1,
      canFloat: false,
      floatGravityScale: 1,
      floatMaxFallSpeed: 0,
      floatDurationMs: 0,
    },
    stats: { jump: 60, speed: 65, traction: 75, float: 0 },
  },
  luigi: {
    id: 'luigi',
    name: 'Luigi',
    colorVar: 'var(--chart-4)',
    colorClass: 'chart-4',
    tagline: 'The high jumper',
    ability: 'Springs higher and hangs in the air longer, but slides on stops.',
    physics: {
      jumpScale: 1.12,
      gravityScale: 0.9,
      frictionScale: 0.85,
      speedScale: 1,
      canFloat: false,
      floatGravityScale: 1,
      floatMaxFallSpeed: 0,
      floatDurationMs: 0,
    },
    stats: { jump: 85, speed: 62, traction: 50, float: 0 },
  },
  peach: {
    id: 'peach',
    name: 'Peach',
    colorVar: 'var(--chart-6)',
    colorClass: 'chart-6',
    tagline: 'The floater',
    ability: 'Hold jump after the apex to glide down slowly across wide gaps.',
    physics: {
      jumpScale: 1,
      gravityScale: 1,
      frictionScale: 1,
      speedScale: 0.96,
      canFloat: true,
      floatGravityScale: 0.35,
      floatMaxFallSpeed: 120,
      floatDurationMs: 1200,
    },
    stats: { jump: 60, speed: 58, traction: 72, float: 95 },
  },
}

export const CHARACTER_ORDER: CharacterId[] = ['mario', 'luigi', 'peach']

export function getCharacter(id: CharacterId): Character {
  return CHARACTERS[id]
}
