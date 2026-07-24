import { Coins, Heart, Pause, Timer } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { cn } from '@/lib/utils'
import type { CharacterId, HudState } from '@/lib/game-types'
import { getCharacter } from '@/lib/characters'
import { STAR_DURATION_MS } from '@/lib/game-constants'

const FLOAT_DURATION_MS = 1200

type HudProps = {
  hud: HudState
  characterId: CharacterId
  levelName: string
  onPause: () => void
}

export function Hud({ hud, characterId, levelName, onPause }: HudProps) {
  const char = getCharacter(characterId)
  const starPct = Math.max(0, Math.min(100, (hud.starMs / STAR_DURATION_MS) * 100))
  return (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-2 rounded-md bg-card/80 px-4 py-2.5 backdrop-blur">
      <div className="flex items-center gap-2">
        <span
          className="inline-block h-3 w-3 rounded-full"
          style={{ background: char.colorVar }}
          aria-hidden
        />
        <span className="font-heading text-sm">{char.name}</span>
      </div>

      <Stat icon={<Coins className="h-4 w-4 text-accent" />} label="Coins">
        {hud.coinsCollected}
        <span className="text-muted-foreground">/{hud.coinsTotal}</span>
      </Stat>

      <Stat label="Score">
        <span className="tabular-nums">{hud.score.toLocaleString()}</span>
      </Stat>

      <div className="flex items-center gap-1.5" aria-label={`${hud.lives} lives`}>
        {Array.from({ length: Math.max(hud.lives, 0) }).map((_, i) => (
          <Heart key={i} className="h-4 w-4 fill-[var(--chart-3)] text-[var(--chart-3)]" />
        ))}
        {hud.lives === 0 ? (
          <span className="text-sm text-muted-foreground">—</span>
        ) : null}
      </div>

      <Stat
        icon={<Timer className="h-4 w-4 text-muted-foreground" />}
        label="Time"
      >
        <span
          className={cn(
            'tabular-nums',
            hud.timeLeftSec <= 15 && 'text-[var(--chart-3)]',
          )}
        >
          {hud.timeLeftSec}
        </span>
      </Stat>

      {hud.starMs > 0 ? (
        <div className="flex min-w-24 items-center gap-2">
          <span className="text-xs text-accent">★</span>
          <Progress value={starPct} className="h-1.5 w-16" />
        </div>
      ) : null}

      {hud.isFloating ? (
        <div className="flex min-w-24 items-center gap-2">
          <span className="text-xs" style={{ color: 'var(--chart-6)' }}>
            float
          </span>
          <Progress
            value={(hud.floatRemainingMs / FLOAT_DURATION_MS) * 100}
            className="h-1.5 w-16"
          />
        </div>
      ) : null}

      <span className="ml-auto hidden font-heading text-xs uppercase text-muted-foreground sm:inline">
        {levelName}
      </span>

      <Button
        variant="secondary"
        size="sm"
        onClick={onPause}
        className="gap-1.5"
        aria-label="Pause game"
      >
        <Pause className="h-4 w-4" />
        <span className="hidden sm:inline">Pause</span>
      </Button>
    </div>
  )
}

function Stat({
  icon,
  label,
  children,
}: {
  icon?: React.ReactNode
  label: string
  children: React.ReactNode
}) {
  return (
    <div className="flex items-center gap-1.5">
      {icon}
      <span className="text-xs uppercase tracking-wide text-muted-foreground">
        {label}
      </span>
      <span className="font-heading text-sm">{children}</span>
    </div>
  )
}
