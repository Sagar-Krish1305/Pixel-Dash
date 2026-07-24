import { useEffect, useRef, useState } from 'react'
import type { CharacterId, Level } from '@/lib/game-types'
import type { GameApi } from '@/lib/use-game'
import { VIEW_H, VIEW_W } from '@/lib/game-constants'
import {
  BlockSprite,
  CoinSprite,
  EnemySprite,
  HeroSprite,
  PowerupSprite,
} from '@/components/game/sprites'
import { ParallaxBackground } from '@/components/game/parallax-background'
import { FlagSprite } from '@/components/game/flag-sprite'

type GameCanvasProps = {
  game: GameApi
  level: Level
  characterId: CharacterId
}

const COIN_SIZE = 22

export function GameCanvas({ game, level, characterId }: GameCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(1)

  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    const ro = new ResizeObserver((entries) => {
      const width = entries[0].contentRect.width
      setScale(width / VIEW_W)
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const world = game.worldRef.current
  // `game.frame` changes every tick, forcing this to re-read the mutable world.
  void game.frame
  if (!world) return null
  const camX = world.camX
  const p = world.player
  const invuln = p.invulnMs > 0
  const starActive = p.starMs > 0

  return (
    <div
      ref={containerRef}
      className="relative overflow-hidden rounded-md border border-border/60"
      style={{ width: '100%', aspectRatio: `${VIEW_W} / ${VIEW_H}` }}
    >
      <div
        className="absolute left-0 top-0 origin-top-left"
        style={{ width: VIEW_W, height: VIEW_H, transform: `scale(${scale})` }}
      >
        <ParallaxBackground camX={camX} />

        <div style={{ transform: `translateX(${-camX}px)` }} className="absolute inset-0">
          {level.solids.map((s, i) => (
            <div
              key={`s${i}`}
              className="absolute"
              style={{ left: s.x, top: s.y, width: s.w, height: s.h }}
            >
              <BlockSprite kind={s.kind} used={world.usedQuestions.has(i)} />
            </div>
          ))}

          {level.checkpoints.map((cp, i) => (
            <div
              key={`cp${i}`}
              className="absolute w-1.5 rounded-full"
              style={{
                left: cp.x,
                top: cp.y - 44,
                height: 44,
                background:
                  world.checkpointX >= cp.x
                    ? 'var(--chart-4)'
                    : 'var(--muted-foreground)',
              }}
              aria-hidden
            />
          ))}

          {world.coins.map((c, i) =>
            c.collected ? null : (
              <div
                key={`c${i}`}
                className="absolute"
                style={{
                  left: c.x - COIN_SIZE / 2,
                  top: c.y - COIN_SIZE / 2,
                  width: COIN_SIZE,
                  height: COIN_SIZE,
                }}
              >
                <CoinSprite className="h-full w-full" />
              </div>
            ),
          )}

          {world.powerups.map((pu, i) =>
            pu.taken ? null : (
              <div
                key={`pu${i}`}
                className="absolute cq-bob"
                style={{ left: pu.x, top: pu.y, width: 36, height: 36 }}
              >
                <PowerupSprite type={pu.type} />
              </div>
            ),
          )}

          {world.enemies.map((e) =>
            !e.alive && e.squashMs <= 0 ? null : (
              <div
                key={`e${e.id}`}
                className="absolute"
                style={{ left: e.x, top: e.y, width: e.w, height: e.h }}
              >
                <EnemySprite type={e.type} squashed={!e.alive} />
              </div>
            ),
          )}

          <FlagSprite
            x={level.flag.x}
            groundY={level.flag.y}
            won={world.outcome === 'won'}
          />

          <div
            className="absolute"
            style={{
              left: p.x,
              top: p.y,
              width: p.w,
              height: p.h,
              opacity: invuln ? 0.55 : 1,
              filter: starActive
                ? 'drop-shadow(0 0 8px var(--accent)) saturate(1.4)'
                : undefined,
              transition: 'opacity 80ms linear',
            }}
          >
            <HeroSprite
              characterId={characterId}
              size={p.size}
              facing={p.facing}
              isFloating={p.isFloating}
            />
          </div>

          {world.floats.map((f) => (
            <div
              key={f.id}
              className="cq-float absolute font-heading text-xs text-accent"
              style={{ left: f.x, top: f.y }}
            >
              {f.text}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
