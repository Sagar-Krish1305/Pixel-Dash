import type { Solid, Vec } from '@/lib/game-types'

export type Box = { x: number; y: number; w: number; h: number }

export function aabbOverlap(a: Box, b: Box): boolean {
  return (
    a.x < b.x + b.w &&
    a.x + a.w > b.x &&
    a.y < b.y + b.h &&
    a.y + a.h > b.y
  )
}

export function pointInBox(p: Vec, b: Box): boolean {
  return p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h
}

// Move a box along one axis and resolve against solids. Returns the corrected
// position on that axis plus collision flags. Solids passed in are considered
// impassable on all sides (platforms are pre-filtered by the caller when needed).
export type AxisResult = { pos: number; hitNeg: boolean; hitPos: boolean }

export function resolveX(box: Box, dx: number, solids: Solid[]): AxisResult {
  const moved: Box = { ...box, x: box.x + dx }
  let x = moved.x
  let hitNeg = false
  let hitPos = false
  for (const s of solids) {
    const probe: Box = { x, y: box.y, w: box.w, h: box.h }
    if (!aabbOverlap(probe, s)) continue
    if (dx > 0) {
      x = s.x - box.w
      hitPos = true
    } else if (dx < 0) {
      x = s.x + s.w
      hitNeg = true
    }
  }
  return { pos: x, hitNeg, hitPos }
}

export function resolveY(box: Box, dy: number, solids: Solid[]): AxisResult {
  let y = box.y + dy
  let hitNeg = false // hit ceiling (moving up)
  let hitPos = false // landed on top (moving down)
  for (const s of solids) {
    const probe: Box = { x: box.x, y, w: box.w, h: box.h }
    if (!aabbOverlap(probe, s)) continue
    if (dy > 0) {
      y = s.y - box.h
      hitPos = true
    } else if (dy < 0) {
      y = s.y + s.h
      hitNeg = true
    }
  }
  return { pos: y, hitNeg, hitPos }
}

export function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v
}

export function approach(current: number, target: number, delta: number): number {
  if (current < target) return Math.min(current + delta, target)
  if (current > target) return Math.max(current - delta, target)
  return current
}

// Camera follows the player, clamped to level bounds.
export function cameraFollow(
  playerCenterX: number,
  viewW: number,
  levelWidth: number,
): number {
  const target = playerCenterX - viewW / 2
  return clamp(target, 0, Math.max(0, levelWidth - viewW))
}
