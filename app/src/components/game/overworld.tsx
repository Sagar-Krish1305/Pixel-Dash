import { useNavigate } from 'react-router-dom'
import { Lock, Play, Coins } from 'lucide-react'
import { cn } from '@/lib/utils'
import { MedalBadge } from '@/components/game/medal-badge'
import type { Level } from '@/lib/game-types'
import type { LevelProgress } from '@/lib/store'

type OverworldProps = {
  levels: Level[]
  progress: Record<string, LevelProgress>
}

export function Overworld({ levels, progress }: OverworldProps) {
  return (
    <ol className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {levels.map((level) => (
        <li key={level.id}>
          <LevelNode level={level} progress={progress[level.id]} />
        </li>
      ))}
    </ol>
  )
}

function LevelNode({
  level,
  progress,
}: {
  level: Level
  progress: LevelProgress | undefined
}) {
  const navigate = useNavigate()
  const unlocked = progress?.unlocked ?? false
  const completed = progress?.completed ?? false

  if (!unlocked) {
    return (
      <div
        className="flex h-full flex-col gap-3 rounded-lg border border-border bg-card/40 p-5 opacity-70"
        aria-disabled
      >
        <div className="flex items-center justify-between">
          <span className="font-heading text-sm text-muted-foreground">
            World {level.id}
          </span>
          <Lock className="h-4 w-4 text-muted-foreground" />
        </div>
        <h3 className="font-heading text-lg text-muted-foreground">Locked</h3>
        <p className="mt-auto text-sm text-muted-foreground">
          Clear World {previousId(level)} to unlock this stage.
        </p>
      </div>
    )
  }

  return (
    <button
      type="button"
      onClick={() => navigate(`/play/${level.id}`)}
      className={cn(
        'flex h-full w-full flex-col gap-3 rounded-lg border p-5 text-left transition-colors',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
        completed
          ? 'border-border bg-card hover:bg-card/80'
          : 'border-primary/50 bg-card ring-1 ring-primary/40 hover:bg-card/80',
      )}
    >
      <div className="flex items-center justify-between">
        <span className="font-heading text-sm text-primary">World {level.id}</span>
        {progress ? <MedalBadge tier={progress.bestMedal} /> : null}
      </div>
      <h3 className="font-heading text-lg">{level.name}</h3>

      <div className="mt-auto flex items-center justify-between text-sm text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <Coins className="h-4 w-4 text-accent" />
          {progress?.coinsPct ?? 0}%
        </span>
        <span className="tabular-nums">
          Best {(progress?.bestScore ?? 0).toLocaleString()}
        </span>
      </div>

      <span className="inline-flex items-center gap-1.5 font-heading text-sm text-foreground">
        <Play className="h-4 w-4" /> {completed ? 'Replay' : 'Play'}
      </span>
    </button>
  )
}

function previousId(level: Level): string {
  const prevOrder = level.order - 1
  return `${prevOrder}-1`
}
