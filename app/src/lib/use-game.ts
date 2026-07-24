import { useCallback, useEffect, useRef, useState } from 'react'
import { toast } from 'sonner'
import type {
  FloatText,
  HudState,
  InputState,
  Level,
  LiveCoin,
  LiveEnemy,
  LivePowerup,
  MedalTier,
  Outcome,
  PlayerState,
  ScoreBreakdown,
  Solid,
} from '@/lib/game-types'
import { getCharacter } from '@/lib/characters'
import type { CharacterId } from '@/lib/game-types'
import {
  AIR_FRICTION,
  CHARGER_SPEED,
  COIN_POINTS,
  COYOTE_MS,
  ENEMY_H,
  ENEMY_W,
  FIXED_DT,
  FLAG_MAX_BONUS,
  GRAVITY,
  GROUND_FRICTION,
  JUMP_BUFFER_MS,
  JUMP_CUT_MULTIPLIER,
  JUMP_IMPULSE,
  MAX_FALL_SPEED,
  MAX_FRAME_MS,
  MAX_LIVES,
  MUSHROOM_CAPPED_POINTS,
  NO_DEATH_BONUS,
  PLAYER_BIG_H,
  PLAYER_SMALL_H,
  PLAYER_W,
  RUN_ACCEL,
  RUN_MAX_SPEED,
  SQUASH_MS,
  STAR_DURATION_MS,
  START_LIVES,
  STOMP_BOUNCE,
  STOMP_POINTS,
  TIME_BONUS_PER_SEC,
  VIEW_H,
  VIEW_W,
  WALKER_SPEED,
} from '@/lib/game-constants'
import {
  aabbOverlap,
  approach,
  cameraFollow,
  clamp,
  resolveX,
  resolveY,
} from '@/lib/physics'
import type { Box } from '@/lib/physics'

const COIN_R = 12

type World = {
  player: PlayerState
  enemies: LiveEnemy[]
  coins: LiveCoin[]
  powerups: LivePowerup[]
  solids: Solid[]
  usedQuestions: Set<number>
  floats: FloatText[]
  camX: number
  score: number
  lives: number
  coinsCollected: number
  elapsedSec: number
  timeLeftSec: number
  checkpointX: number
  checkpointY: number
  outcome: Outcome
  stomps: number
  hadDeath: boolean
  flagBonus: number
  finalTimeSec: number
}

export type GameApi = {
  hud: HudState
  paused: boolean
  outcome: Outcome
  breakdown: ScoreBreakdown | null
  medal: MedalTier
  coinsPct: number
  worldRef: React.MutableRefObject<World | null>
  input: InputState
  setInput: (patch: Partial<InputState>) => void
  pause: () => void
  resume: () => void
  restart: () => void
  frame: number // increments each render tick, drives sprite re-render
}

const CHECKPOINT_TOAST = 'Checkpoint reached!'

function makePlayer(level: Level): PlayerState {
  return {
    x: level.spawn.x,
    y: level.spawn.y,
    vx: 0,
    vy: 0,
    w: PLAYER_W,
    h: PLAYER_SMALL_H,
    isGrounded: false,
    facing: 1,
    size: 'small',
    invulnMs: 0,
    coyoteMs: 0,
    jumpBufferMs: 0,
    starMs: 0,
    isFloating: false,
    floatRemainingMs: 0,
    hasFloatedThisAirtime: false,
  }
}

function buildWorld(level: Level): World {
  return {
    player: makePlayer(level),
    enemies: level.enemies.map((e, i) => ({
      id: i,
      x: e.x,
      y: e.y,
      w: ENEMY_W,
      h: ENEMY_H,
      vx: e.type === 'charger' ? -CHARGER_SPEED : -WALKER_SPEED,
      type: e.type,
      patrolMin: e.patrolMin,
      patrolMax: e.patrolMax,
      alive: true,
      squashMs: 0,
    })),
    coins: level.coins.map((c) => ({ x: c.x, y: c.y, collected: false })),
    powerups: level.powerups.map((p) => ({ x: p.x, y: p.y, type: p.type, taken: false })),
    solids: level.solids,
    usedQuestions: new Set<number>(),
    floats: [],
    camX: 0,
    score: 0,
    lives: START_LIVES,
    coinsCollected: 0,
    elapsedSec: 0,
    timeLeftSec: level.timeLimitSec,
    checkpointX: level.spawn.x,
    checkpointY: level.spawn.y,
    outcome: 'playing',
    stomps: 0,
    hadDeath: false,
    flagBonus: 0,
    finalTimeSec: 0,
  }
}

function computeMedal(score: number, level: Level): MedalTier {
  const t = level.medalThresholds
  if (score >= t.gold) return 'gold'
  if (score >= t.silver) return 'silver'
  if (score >= t.bronze) return 'bronze'
  return 'bronze'
}

let floatId = 1

export function useGame(
  level: Level,
  characterId: CharacterId,
  soundEnabled: boolean,
): GameApi {
  const worldRef = useRef<World | null>(null)
  const inputRef = useRef<InputState>({ left: false, right: false, jump: false })
  const jumpHeldRef = useRef(false)
  const reducedMotion = useRef(false)

  const [paused, setPaused] = useState(false)
  const [outcome, setOutcome] = useState<Outcome>('playing')
  const [frame, setFrame] = useState(0)
  const [hud, setHud] = useState<HudState>({
    score: 0,
    coinsCollected: 0,
    coinsTotal: level.coins.length,
    lives: START_LIVES,
    timeLeftSec: level.timeLimitSec,
    size: 'small',
    starMs: 0,
    isFloating: false,
    floatRemainingMs: 0,
    outcome: 'playing',
  })

  const pausedRef = useRef(false)
  useEffect(() => {
    pausedRef.current = paused
  }, [paused])

  if (worldRef.current === null) {
    worldRef.current = buildWorld(level)
  }

  const spawnFloat = useCallback((x: number, y: number, text: string) => {
    const w = worldRef.current
    if (!w) return
    w.floats.push({ id: floatId++, x, y, text, ageMs: 0 })
  }, [])

  const restart = useCallback(() => {
    worldRef.current = buildWorld(level)
    inputRef.current = { left: false, right: false, jump: false }
    jumpHeldRef.current = false
    setPaused(false)
    setOutcome('playing')
    setHud((h) => ({
      ...h,
      score: 0,
      coinsCollected: 0,
      lives: START_LIVES,
      timeLeftSec: level.timeLimitSec,
      size: 'small',
      starMs: 0,
      isFloating: false,
      floatRemainingMs: 0,
      outcome: 'playing',
    }))
  }, [level, characterId])

  const pause = useCallback(() => {
    if (worldRef.current?.outcome === 'playing') setPaused(true)
  }, [])
  const resume = useCallback(() => setPaused(false), [])

  const setInput = useCallback((patch: Partial<InputState>) => {
    inputRef.current = { ...inputRef.current, ...patch }
    if (patch.jump !== undefined) {
      // rising edge -> buffer a jump
      if (patch.jump && !jumpHeldRef.current) {
        const w = worldRef.current
        if (w) w.player.jumpBufferMs = JUMP_BUFFER_MS
      }
      jumpHeldRef.current = patch.jump
    }
  }, [])

  useEffect(() => {
    reducedMotion.current = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches
  }, [])

  useEffect(() => {
    const char = getCharacter(characterId)
    const phys = char.physics
    let raf = 0
    let last = performance.now()
    let acc = 0

    function respawn(w: World) {
      w.player.x = w.checkpointX
      w.player.y = w.checkpointY
      w.player.vx = 0
      w.player.vy = 0
      w.player.invulnMs = 1600
      w.player.size = 'small'
      w.player.h = PLAYER_SMALL_H
      w.player.isFloating = false
      w.player.floatRemainingMs = 0
      w.player.hasFloatedThisAirtime = false
    }

    function loseLife(w: World) {
      w.hadDeath = true
      w.lives -= 1
      if (w.lives <= 0) {
        w.outcome = 'lost'
        w.finalTimeSec = Math.round(w.elapsedSec)
        return
      }
      respawn(w)
    }

    function step(w: World, dt: number) {
      const p = w.player
      const solidsAll = w.solids
      // Solids that block from above only (platforms) vs full solids.
      const bumpables = solidsAll

      // Horizontal input
      const inp = inputRef.current
      const dir = (inp.right ? 1 : 0) - (inp.left ? 1 : 0)
      const maxSpeed = RUN_MAX_SPEED * phys.speedScale
      if (dir !== 0) {
        p.vx = approach(p.vx, dir * maxSpeed, RUN_ACCEL * dt)
        p.facing = dir > 0 ? 1 : -1
      } else {
        const fric = (p.isGrounded ? GROUND_FRICTION * phys.frictionScale : AIR_FRICTION) * dt
        p.vx = approach(p.vx, 0, fric)
      }

      // Jump buffer + coyote
      if (p.jumpBufferMs > 0) p.jumpBufferMs -= dt * 1000
      if (p.isGrounded) {
        p.coyoteMs = COYOTE_MS
      } else if (p.coyoteMs > 0) {
        p.coyoteMs -= dt * 1000
      }
      const canJump = p.coyoteMs > 0
      if (p.jumpBufferMs > 0 && canJump) {
        p.vy = -JUMP_IMPULSE * phys.jumpScale
        p.isGrounded = false
        p.coyoteMs = 0
        p.jumpBufferMs = 0
      }

      // Variable jump height: release early cuts upward velocity.
      if (!jumpHeldRef.current && p.vy < 0) {
        p.vy *= Math.pow(JUMP_CUT_MULTIPLIER, dt * 60)
      }

      // Peach float: after apex, holding jump slows the fall.
      let gravity = GRAVITY * phys.gravityScale
      let terminal = MAX_FALL_SPEED
      p.isFloating = false
      if (
        phys.canFloat &&
        !p.isGrounded &&
        jumpHeldRef.current &&
        p.vy > 0 &&
        !p.hasFloatedThisAirtime &&
        p.floatRemainingMs !== -1
      ) {
        if (p.floatRemainingMs === 0 && !p.hasFloatedThisAirtime) {
          p.floatRemainingMs = phys.floatDurationMs
        }
        if (p.floatRemainingMs > 0) {
          p.isFloating = true
          gravity = GRAVITY * phys.floatGravityScale
          terminal = phys.floatMaxFallSpeed
          p.floatRemainingMs -= dt * 1000
          if (p.floatRemainingMs <= 0) {
            p.floatRemainingMs = 0
            p.hasFloatedThisAirtime = true
          }
        }
      }

      // Gravity
      p.vy = clamp(p.vy + gravity * dt, -Infinity, terminal)

      // Integrate + resolve
      const boxX: Box = { x: p.x, y: p.y, w: p.w, h: p.h }
      const rx = resolveX(boxX, p.vx * dt, bumpables)
      p.x = rx.pos
      if (rx.hitNeg || rx.hitPos) p.vx = 0
      p.x = clamp(p.x, 0, 100000)

      const boxY: Box = { x: p.x, y: p.y, w: p.w, h: p.h }
      const ry = resolveY(boxY, p.vy * dt, bumpables)
      const wasAir = !p.isGrounded
      p.isGrounded = ry.hitPos
      if (ry.hitPos) {
        // landed
        if (wasAir) {
          p.hasFloatedThisAirtime = false
          p.floatRemainingMs = 0
        }
        p.vy = 0
      } else if (ry.hitNeg) {
        // bumped head — check question/brick blocks
        handleBlockBump(w, { x: p.x, y: p.y, w: p.w, h: p.h })
        p.vy = 0
      }
      p.y = ry.pos

      if (p.invulnMs > 0) p.invulnMs -= dt * 1000
      if (p.starMs > 0) p.starMs -= dt * 1000

      // Fall death
      if (p.y > VIEW_H + 400) {
        loseLife(w)
        return
      }

      updateEnemies(w, dt)
      handleEnemyCollisions(w)
      collectCoins(w)
      collectPowerups(w)
      handleCheckpoints(w)
      handleFlag(w)

      // floats age out
      for (const f of w.floats) f.ageMs += dt * 1000
      w.floats = w.floats.filter((f) => f.ageMs < 700)

      // Camera
      w.camX = cameraFollow(p.x + p.w / 2, VIEW_W, level.width)
    }

    function handleBlockBumpForSolid(w: World, idx: number, s: Solid) {
      if (w.usedQuestions.has(idx)) return
      w.usedQuestions.add(idx)
      const payload = s.payload ?? 'coin'
      const cx = s.x + s.w / 2
      const cy = s.y - 20
      if (payload === 'coin') {
        w.score += COIN_POINTS
        w.coinsCollected += 1
        spawnFloat(cx, cy, '+' + COIN_POINTS)
      } else if (payload === 'grow') {
        w.powerups.push({ x: s.x, y: s.y - 42, type: 'grow', taken: false })
      } else if (payload === 'oneup') {
        w.powerups.push({ x: s.x, y: s.y - 42, type: 'oneup', taken: false })
      } else if (payload === 'star') {
        w.powerups.push({ x: s.x, y: s.y - 42, type: 'star', taken: false })
      }
    }

    // Head-bump handler: find a question/brick block the player struck from below.
    function handleBlockBump(w: World, head: Box) {
      w.solids.forEach((s, idx) => {
        if (s.kind !== 'question' && s.kind !== 'brick') return
        const near =
          head.x < s.x + s.w &&
          head.x + head.w > s.x &&
          Math.abs(head.y - (s.y + s.h)) < 8
        if (near) handleBlockBumpForSolid(w, idx, s)
      })
    }

    function updateEnemies(w: World, dt: number) {
      for (const e of w.enemies) {
        if (!e.alive) {
          if (e.squashMs > 0) e.squashMs -= dt * 1000
          continue
        }
        e.x += e.vx * dt
        if (e.x < e.patrolMin) {
          e.x = e.patrolMin
          e.vx = Math.abs(e.vx)
        } else if (e.x + e.w > e.patrolMax) {
          e.x = e.patrolMax - e.w
          e.vx = -Math.abs(e.vx)
        }
      }
    }

    function handleEnemyCollisions(w: World) {
      const p = w.player
      const pbox: Box = { x: p.x, y: p.y, w: p.w, h: p.h }
      for (const e of w.enemies) {
        if (!e.alive) continue
        if (!aabbOverlap(pbox, e)) continue
        const fallingOnto = p.vy > 0 && p.y + p.h - e.y < 22
        const starActive = p.starMs > 0
        if (starActive) {
          e.alive = false
          e.squashMs = SQUASH_MS
          w.stomps += 1
          w.score += STOMP_POINTS
          spawnFloat(e.x + e.w / 2, e.y - 10, '+' + STOMP_POINTS)
        } else if (fallingOnto && e.type !== 'spiky') {
          e.alive = false
          e.squashMs = SQUASH_MS
          w.stomps += 1
          w.score += STOMP_POINTS
          p.vy = -STOMP_BOUNCE
          spawnFloat(e.x + e.w / 2, e.y - 10, '+' + STOMP_POINTS)
        } else if (p.invulnMs <= 0) {
          if (p.size === 'big') {
            p.size = 'small'
            p.h = PLAYER_SMALL_H
            p.invulnMs = 1600
          } else {
            loseLife(w)
          }
        }
      }
    }

    function collectCoins(w: World) {
      const p = w.player
      const pbox: Box = { x: p.x, y: p.y, w: p.w, h: p.h }
      for (const c of w.coins) {
        if (c.collected) continue
        const cbox: Box = { x: c.x - COIN_R, y: c.y - COIN_R, w: COIN_R * 2, h: COIN_R * 2 }
        if (aabbOverlap(pbox, cbox)) {
          c.collected = true
          w.coinsCollected += 1
          w.score += COIN_POINTS
          spawnFloat(c.x, c.y - 14, '+' + COIN_POINTS)
        }
      }
    }

    function grow(w: World) {
      const p = w.player
      if (p.size === 'small') {
        p.size = 'big'
        p.y -= PLAYER_BIG_H - PLAYER_SMALL_H
        p.h = PLAYER_BIG_H
      } else {
        w.score += MUSHROOM_CAPPED_POINTS
        spawnFloat(p.x + p.w / 2, p.y - 10, '+' + MUSHROOM_CAPPED_POINTS)
      }
    }

    function collectPowerups(w: World) {
      const p = w.player
      const pbox: Box = { x: p.x, y: p.y, w: p.w, h: p.h }
      for (const pu of w.powerups) {
        if (pu.taken) continue
        const box: Box = { x: pu.x, y: pu.y, w: 36, h: 36 }
        if (!aabbOverlap(pbox, box)) continue
        pu.taken = true
        if (pu.type === 'grow') {
          grow(w)
          if (soundEnabled) toast.success('Power up!')
        } else if (pu.type === 'oneup') {
          if (w.lives < MAX_LIVES) {
            w.lives += 1
            if (soundEnabled) toast.success('1-UP! Extra life')
          } else {
            w.score += MUSHROOM_CAPPED_POINTS
          }
        } else if (pu.type === 'star') {
          p.starMs = STAR_DURATION_MS
          if (soundEnabled) toast.success('Star power! You are unstoppable')
        }
      }
    }

    function handleCheckpoints(w: World) {
      const p = w.player
      for (const cp of level.checkpoints) {
        if (p.x >= cp.x && w.checkpointX < cp.x) {
          w.checkpointX = cp.x
          w.checkpointY = cp.y - 40
          if (soundEnabled) toast(CHECKPOINT_TOAST)
        }
      }
    }

    function handleFlag(w: World) {
      const p = w.player
      if (p.x + p.w >= level.flag.x) {
        w.outcome = 'won'
        w.finalTimeSec = Math.round(w.elapsedSec)
        // flag height bonus: higher touch = more
        const groundY = level.flag.y
        const flagTop = groundY - 260
        const touchY = p.y
        const ratio = clamp((groundY - touchY) / (groundY - flagTop), 0, 1)
        w.flagBonus = Math.round(FLAG_MAX_BONUS * ratio)
        w.score += w.flagBonus
      }
    }

    function loop(now: number) {
      raf = requestAnimationFrame(loop)
      const w = worldRef.current
      if (!w) return
      if (pausedRef.current || w.outcome !== 'playing') {
        last = now
        return
      }
      let frameMs = now - last
      last = now
      if (frameMs > MAX_FRAME_MS) frameMs = MAX_FRAME_MS
      acc += frameMs / 1000

      while (acc >= FIXED_DT) {
        step(w, FIXED_DT)
        w.elapsedSec += FIXED_DT
        w.timeLeftSec = Math.max(0, level.timeLimitSec - w.elapsedSec)
        if (w.timeLeftSec <= 0 && w.outcome === 'playing') {
          w.finalTimeSec = level.timeLimitSec
          w.outcome = 'lost'
        }
        acc -= FIXED_DT
        if (w.outcome !== 'playing') break
      }

      // Mirror to HUD/React (cheap; values change slowly)
      setFrame((f) => (f + 1) % 1000000)
      setHud((prev) => {
        const next: HudState = {
          score: w.score,
          coinsCollected: w.coinsCollected,
          coinsTotal: level.coins.length,
          lives: w.lives,
          timeLeftSec: Math.ceil(w.timeLeftSec),
          size: w.player.size,
          starMs: w.player.starMs,
          isFloating: w.player.isFloating,
          floatRemainingMs: w.player.floatRemainingMs,
          outcome: w.outcome,
        }
        if (
          prev.score === next.score &&
          prev.coinsCollected === next.coinsCollected &&
          prev.lives === next.lives &&
          prev.timeLeftSec === next.timeLeftSec &&
          prev.size === next.size &&
          Math.round(prev.starMs / 100) === Math.round(next.starMs / 100) &&
          prev.isFloating === next.isFloating &&
          prev.outcome === next.outcome
        ) {
          return prev
        }
        return next
      })
      if (w.outcome !== 'playing') setOutcome(w.outcome)
    }

    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [level, characterId, soundEnabled, spawnFloat])

  const w = worldRef.current
  const breakdown: ScoreBreakdown | null =
    outcome === 'won' && w
      ? {
          coins: w.coinsCollected * COIN_POINTS,
          stomps: w.stomps * STOMP_POINTS,
          timeBonus: Math.round(w.timeLeftSec) * TIME_BONUS_PER_SEC,
          flagBonus: w.flagBonus,
          noDeathBonus: w.hadDeath ? 0 : NO_DEATH_BONUS,
          total:
            w.score +
            Math.round(w.timeLeftSec) * TIME_BONUS_PER_SEC +
            (w.hadDeath ? 0 : NO_DEATH_BONUS),
        }
      : null

  const coinsPct = w
    ? Math.round((w.coinsCollected / Math.max(1, level.coins.length)) * 100)
    : 0
  const medal: MedalTier =
    outcome === 'won' && breakdown ? computeMedal(breakdown.total, level) : 'none'

  return {
    hud,
    paused,
    outcome,
    breakdown,
    medal,
    coinsPct,
    worldRef,
    input: inputRef.current,
    setInput,
    pause,
    resume,
    restart,
    frame,
  }
}
