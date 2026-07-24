import type {
  EnemySpec,
  Level,
  PowerupSpec,
  Solid,
  Vec,
} from '@/lib/game-types'
import { TILE, VIEW_H } from '@/lib/game-constants'

// Authoring helpers -----------------------------------------------------------
// Ground sits on a baseline; y grows downward. GROUND_Y is the top of the floor.
const GROUND_H = 80
const GROUND_Y = VIEW_H - GROUND_H

function ground(x: number, w: number): Solid {
  return { x, y: GROUND_Y, w, h: GROUND_H, kind: 'ground' }
}

function platform(x: number, y: number, w: number): Solid {
  return { x, y, w, h: 24, kind: 'platform' }
}

function brick(x: number, y: number): Solid {
  return { x, y, w: TILE, h: TILE, kind: 'brick' }
}

function question(x: number, y: number, payload: Solid['payload']): Solid {
  return { x, y, w: TILE, h: TILE, kind: 'question', payload }
}

function pipe(x: number, h: number): Solid {
  return { x, y: GROUND_Y - h, w: 56, h, kind: 'pipe' }
}

function coinRow(x: number, y: number, count: number, gap = 34): Vec[] {
  return Array.from({ length: count }, (_, i) => ({ x: x + i * gap, y }))
}

function coinArc(x: number, count: number, peak = 120): Vec[] {
  // A gentle arc of coins over a gap, centered above ground.
  const out: Vec[] = []
  for (let i = 0; i < count; i++) {
    const t = count === 1 ? 0.5 : i / (count - 1)
    const arc = Math.sin(t * Math.PI) * peak
    out.push({ x: x + i * 34, y: GROUND_Y - 70 - arc })
  }
  return out
}

function walker(x: number, min: number, max: number): EnemySpec {
  return { x, y: GROUND_Y - 34, type: 'walker', patrolMin: min, patrolMax: max }
}

function charger(x: number, min: number, max: number): EnemySpec {
  return { x, y: GROUND_Y - 34, type: 'charger', patrolMin: min, patrolMax: max }
}

function spiky(x: number, min: number, max: number): EnemySpec {
  return { x, y: GROUND_Y - 34, type: 'spiky', patrolMin: min, patrolMax: max }
}

// ---------------------------------------------------------------------------

const level1: Level = {
  id: '1-1',
  name: 'Sunny Meadows',
  order: 1,
  width: 3400,
  deathY: VIEW_H + 200,
  timeLimitSec: 120,
  spawn: { x: 60, y: GROUND_Y - 34 },
  solids: [
    ground(0, 900),
    ground(1050, 700),
    ground(1900, 1500),
    pipe(620, 70),
    pipe(1300, 100),
    question(360, GROUND_Y - 150, 'coin'),
    question(400, GROUND_Y - 150, 'grow'),
    question(440, GROUND_Y - 150, 'coin'),
    brick(2100, GROUND_Y - 150),
    question(2140, GROUND_Y - 150, 'coin'),
    brick(2180, GROUND_Y - 150),
    platform(1780, GROUND_Y - 130, 120),
    platform(2600, GROUND_Y - 160, 160),
  ],
  coins: [
    ...coinRow(200, GROUND_Y - 90, 5),
    ...coinArc(940, 4, 90),
    ...coinRow(1130, GROUND_Y - 90, 5),
    ...coinArc(1770, 4, 90),
    ...coinRow(2000, GROUND_Y - 90, 6),
    ...coinRow(2620, GROUND_Y - 210, 4),
    ...coinRow(3000, GROUND_Y - 90, 6),
  ],
  enemies: [walker(700, 640, 880), walker(2000, 1920, 2260)],
  powerups: [],
  checkpoints: [{ x: 1700, y: GROUND_Y - 60 }],
  flag: { x: 3300, y: GROUND_Y },
  medalThresholds: { bronze: 900, silver: 1600, gold: 2400 },
}

const level2: Level = {
  id: '2-1',
  name: 'Mushroom Hollow',
  order: 2,
  width: 3800,
  deathY: VIEW_H + 200,
  timeLimitSec: 115,
  spawn: { x: 60, y: GROUND_Y - 34 },
  solids: [
    ground(0, 760),
    ground(900, 520),
    ground(1560, 640),
    ground(2340, 1460),
    pipe(500, 80),
    pipe(2500, 120),
    question(320, GROUND_Y - 150, 'coin'),
    question(1000, GROUND_Y - 150, 'star'),
    brick(1620, GROUND_Y - 150),
    brick(1660, GROUND_Y - 150),
    question(1700, GROUND_Y - 150, 'grow'),
    platform(780, GROUND_Y - 150, 120),
    platform(1420, GROUND_Y - 170, 140),
    platform(2200, GROUND_Y - 140, 140),
    platform(2900, GROUND_Y - 200, 160),
  ],
  coins: [
    ...coinRow(180, GROUND_Y - 90, 5),
    ...coinArc(760, 5, 110),
    ...coinArc(1420, 5, 120),
    ...coinRow(1600, GROUND_Y - 90, 6),
    ...coinRow(2360, GROUND_Y - 90, 6),
    ...coinRow(2920, GROUND_Y - 250, 4),
    ...coinRow(3300, GROUND_Y - 90, 6),
  ],
  enemies: [walker(600, 520, 720), charger(1600, 1580, 2160), walker(2500, 2360, 2760)],
  powerups: [{ x: 820, y: GROUND_Y - 190, type: 'oneup' }],
  checkpoints: [{ x: 1580, y: GROUND_Y - 60 }],
  flag: { x: 3700, y: GROUND_Y },
  medalThresholds: { bronze: 1100, silver: 1900, gold: 2800 },
}

const level3: Level = {
  id: '3-1',
  name: 'Cliffside Climb',
  order: 3,
  width: 4200,
  deathY: VIEW_H + 200,
  timeLimitSec: 110,
  spawn: { x: 60, y: GROUND_Y - 34 },
  solids: [
    ground(0, 640),
    ground(820, 360),
    ground(1300, 320),
    ground(1780, 300),
    ground(2260, 1940),
    question(300, GROUND_Y - 150, 'grow'),
    platform(660, GROUND_Y - 130, 120),
    platform(1180, GROUND_Y - 160, 120),
    platform(1620, GROUND_Y - 190, 120),
    platform(2080, GROUND_Y - 160, 120),
    platform(2700, GROUND_Y - 150, 140),
    platform(2700, GROUND_Y - 300, 140),
    brick(3200, GROUND_Y - 150),
    question(3240, GROUND_Y - 150, 'star'),
    brick(3280, GROUND_Y - 150),
    pipe(3600, 110),
  ],
  coins: [
    ...coinRow(160, GROUND_Y - 90, 4),
    ...coinArc(640, 4, 130),
    ...coinArc(1160, 4, 150),
    ...coinArc(1600, 4, 170),
    ...coinRow(2300, GROUND_Y - 90, 8),
    ...coinRow(2740, GROUND_Y - 350, 3),
    ...coinRow(3400, GROUND_Y - 90, 6),
  ],
  enemies: [
    walker(500, 440, 620),
    charger(2300, 2280, 2680),
    spiky(2900, 2860, 3160),
    walker(3400, 3300, 3560),
  ],
  powerups: [],
  checkpoints: [{ x: 2260, y: GROUND_Y - 60 }],
  flag: { x: 4100, y: GROUND_Y },
  medalThresholds: { bronze: 1300, silver: 2200, gold: 3200 },
}

const level4: Level = {
  id: '4-1',
  name: 'Piranha Pipes',
  order: 4,
  width: 4600,
  deathY: VIEW_H + 200,
  timeLimitSec: 105,
  spawn: { x: 60, y: GROUND_Y - 34 },
  solids: [
    ground(0, 700),
    ground(880, 460),
    ground(1500, 520),
    ground(2180, 480),
    ground(2820, 1780),
    pipe(400, 90),
    pipe(980, 130),
    pipe(1600, 150),
    pipe(2300, 110),
    question(600, GROUND_Y - 150, 'grow'),
    question(1220, GROUND_Y - 150, 'coin'),
    brick(1900, GROUND_Y - 160),
    question(1940, GROUND_Y - 160, 'star'),
    brick(1980, GROUND_Y - 160),
    platform(1360, GROUND_Y - 160, 120),
    platform(2040, GROUND_Y - 170, 120),
    platform(3200, GROUND_Y - 180, 160),
    platform(3700, GROUND_Y - 150, 140),
  ],
  coins: [
    ...coinArc(700, 5, 120),
    ...coinArc(1340, 5, 130),
    ...coinArc(2000, 5, 140),
    ...coinRow(2860, GROUND_Y - 90, 8),
    ...coinRow(3240, GROUND_Y - 230, 4),
    ...coinRow(3740, GROUND_Y - 200, 3),
    ...coinRow(4100, GROUND_Y - 90, 6),
  ],
  enemies: [
    charger(700, 680, 1060),
    walker(1520, 1500, 1720),
    spiky(2300, 2280, 2560),
    charger(2900, 2880, 3260),
    walker(3900, 3800, 4060),
  ],
  powerups: [{ x: 1400, y: GROUND_Y - 200, type: 'oneup' }],
  checkpoints: [{ x: 2820, y: GROUND_Y - 60 }],
  flag: { x: 4500, y: GROUND_Y },
  medalThresholds: { bronze: 1500, silver: 2600, gold: 3800 },
}

const level5: Level = {
  id: '5-1',
  name: 'Frostbite Ridge',
  order: 5,
  width: 5000,
  deathY: VIEW_H + 200,
  timeLimitSec: 100,
  spawn: { x: 60, y: GROUND_Y - 34 },
  solids: [
    ground(0, 620),
    ground(800, 300),
    ground(1240, 280),
    ground(1660, 260),
    ground(2060, 300),
    ground(2500, 2500),
    platform(620, GROUND_Y - 140, 110),
    platform(1080, GROUND_Y - 170, 110),
    platform(1500, GROUND_Y - 200, 110),
    platform(1900, GROUND_Y - 170, 110),
    platform(2320, GROUND_Y - 150, 110),
    question(900, GROUND_Y - 150, 'grow'),
    brick(2600, GROUND_Y - 160),
    question(2640, GROUND_Y - 160, 'star'),
    brick(2680, GROUND_Y - 160),
    platform(3100, GROUND_Y - 200, 150),
    platform(3600, GROUND_Y - 240, 150),
    platform(4100, GROUND_Y - 180, 150),
  ],
  coins: [
    ...coinArc(620, 4, 150),
    ...coinArc(1080, 4, 170),
    ...coinArc(1500, 4, 190),
    ...coinArc(1900, 4, 170),
    ...coinRow(2540, GROUND_Y - 90, 8),
    ...coinRow(3140, GROUND_Y - 250, 4),
    ...coinRow(3640, GROUND_Y - 290, 4),
    ...coinRow(4500, GROUND_Y - 90, 6),
  ],
  enemies: [
    charger(700, 640, 1080),
    spiky(2540, 2520, 2820),
    charger(3000, 2980, 3400),
    spiky(3700, 3660, 3980),
    walker(4400, 4300, 4560),
  ],
  powerups: [{ x: 640, y: GROUND_Y - 190, type: 'oneup' }],
  checkpoints: [{ x: 2500, y: GROUND_Y - 60 }],
  flag: { x: 4900, y: GROUND_Y },
  medalThresholds: { bronze: 1700, silver: 3000, gold: 4400 },
}

const level6: Level = {
  id: '6-1',
  name: "Castle Gauntlet",
  order: 6,
  width: 5600,
  deathY: VIEW_H + 200,
  timeLimitSec: 100,
  spawn: { x: 60, y: GROUND_Y - 34 },
  solids: [
    ground(0, 560),
    ground(740, 260),
    ground(1140, 240),
    ground(1520, 220),
    ground(1880, 240),
    ground(2260, 260),
    ground(2680, 2920),
    platform(560, GROUND_Y - 150, 100),
    platform(980, GROUND_Y - 180, 100),
    platform(1360, GROUND_Y - 210, 100),
    platform(1720, GROUND_Y - 240, 100),
    platform(2100, GROUND_Y - 200, 100),
    platform(2480, GROUND_Y - 160, 100),
    question(400, GROUND_Y - 150, 'grow'),
    brick(2760, GROUND_Y - 160),
    question(2800, GROUND_Y - 160, 'star'),
    brick(2840, GROUND_Y - 160),
    question(2880, GROUND_Y - 160, 'oneup'),
    platform(3300, GROUND_Y - 220, 140),
    platform(3800, GROUND_Y - 260, 140),
    platform(4300, GROUND_Y - 220, 140),
    platform(4800, GROUND_Y - 180, 140),
    pipe(5100, 120),
  ],
  coins: [
    ...coinArc(560, 4, 170),
    ...coinArc(980, 4, 190),
    ...coinArc(1360, 4, 210),
    ...coinArc(1720, 4, 230),
    ...coinRow(2720, GROUND_Y - 90, 8),
    ...coinRow(3340, GROUND_Y - 270, 4),
    ...coinRow(3840, GROUND_Y - 310, 4),
    ...coinRow(4340, GROUND_Y - 270, 4),
    ...coinRow(5000, GROUND_Y - 90, 6),
  ],
  enemies: [
    charger(700, 640, 1000),
    spiky(2720, 2700, 3000),
    charger(3100, 3080, 3480),
    spiky(3900, 3860, 4180),
    charger(4400, 4360, 4760),
    spiky(4900, 4860, 5080),
  ],
  powerups: [{ x: 580, y: GROUND_Y - 200, type: 'oneup' }],
  checkpoints: [{ x: 2680, y: GROUND_Y - 60 }],
  flag: { x: 5500, y: GROUND_Y },
  medalThresholds: { bronze: 2000, silver: 3400, gold: 5000 },
}

export const LEVELS: Level[] = [level1, level2, level3, level4, level5, level6]

export function getLevelById(id: string | undefined): Level | undefined {
  return LEVELS.find((l) => l.id === id)
}

export { GROUND_Y }
