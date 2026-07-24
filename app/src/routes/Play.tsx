import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { LayoutGrid } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { GameCanvas } from '@/components/game/game-canvas'
import { Hud } from '@/components/game/hud'
import { TouchControls } from '@/components/game/touch-controls'
import { PauseOverlay } from '@/components/game/pause-overlay'
import { ResultOverlay } from '@/components/game/result-overlay'
import { useThemeSync } from '@/lib/use-theme-sync'
import { useGame } from '@/lib/use-game'
import { useKeyboardControls } from '@/lib/use-keyboard'
import { getLevelById, LEVELS } from '@/lib/levels'
import { useProgressStore } from '@/lib/store'

export default function Play() {
  useThemeSync()
  const { levelId } = useParams<{ levelId: string }>()
  const level = getLevelById(levelId)
  const progressEntry = useProgressStore((s) => (levelId ? s.progress[levelId] : undefined))

  if (!level || !progressEntry?.unlocked) {
    return <LevelError locked={Boolean(level)} />
  }
  return <PlayInner level={level} />
}

function PlayInner({ level }: { level: NonNullable<ReturnType<typeof getLevelById>> }) {
  const navigate = useNavigate()
  const characterId = useProgressStore((s) => s.character)
  const soundEnabled = useProgressStore((s) => s.settings.soundEnabled)
  const recordCompletion = useProgressStore((s) => s.recordCompletion)

  const game = useGame(level, characterId, soundEnabled)
  const [isNewBest, setIsNewBest] = useState(false)
  const recordedRef = useRef(false)

  useKeyboardControls({
    onInput: game.setInput,
    onPauseToggle: () => (game.paused ? game.resume() : game.pause()),
    enabled: game.outcome === 'playing',
  })

  // Record completion once when a level is won.
  useEffect(() => {
    if (game.outcome === 'won' && game.breakdown && !recordedRef.current) {
      recordedRef.current = true
      const newBest = recordCompletion(level.id, {
        score: game.breakdown.total,
        timeSec: level.timeLimitSec - game.hud.timeLeftSec,
        coinsPct: game.coinsPct,
        medal: game.medal,
      })
      setIsNewBest(newBest)
    }
  }, [game.outcome, game.breakdown, game.coinsPct, game.medal, game.hud.timeLeftSec, level, recordCompletion])

  function handleRestart() {
    recordedRef.current = false
    setIsNewBest(false)
    game.restart()
  }

  const levelIndex = LEVELS.findIndex((l) => l.id === level.id)
  const nextLevel = LEVELS[levelIndex + 1]

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-4xl flex-col gap-4 px-4 py-6">
      <div className="flex items-center justify-between">
        <Button variant="ghost" size="sm" asChild className="gap-1.5">
          <Link to="/levels">
            <LayoutGrid className="h-4 w-4" /> Levels
          </Link>
        </Button>
        <span className="font-heading text-sm text-primary sm:hidden">
          {level.name}
        </span>
      </div>

      <Hud
        hud={game.hud}
        characterId={characterId}
        levelName={level.name}
        onPause={game.pause}
      />

      <div className="relative">
        <GameCanvas game={game} level={level} characterId={characterId} />

        {game.paused && game.outcome === 'playing' ? (
          <PauseOverlay
            onResume={game.resume}
            onRestart={handleRestart}
            onQuit={() => navigate('/levels')}
          />
        ) : null}

        {game.outcome !== 'playing' ? (
          <ResultOverlay
            outcome={game.outcome}
            breakdown={game.breakdown}
            medal={game.medal}
            isNewBest={isNewBest}
            hasNextLevel={Boolean(nextLevel)}
            onNext={() => {
              if (nextLevel) {
                recordedRef.current = false
                setIsNewBest(false)
                navigate(`/play/${nextLevel.id}`)
              }
            }}
            onRetry={handleRestart}
            onQuit={() => navigate('/levels')}
          />
        ) : null}
      </div>

      <TouchControls onInput={game.setInput} />

      <p className="text-center text-xs text-muted-foreground">
        Arrow keys / A · D to move, Space / W / ↑ to jump, Esc to pause.
      </p>
    </main>
  )
}

function LevelError({ locked }: { locked: boolean }) {
  useThemeSync()
  return (
    <main className="flex min-h-screen items-center justify-center px-6">
      <div className="flex max-w-sm flex-col items-center gap-4 rounded-lg bg-card p-8 text-center">
        <h1 className="font-heading text-2xl">
          {locked ? 'Stage locked' : 'Stage not found'}
        </h1>
        <p className="text-muted-foreground">
          {locked
            ? 'Clear the earlier stages to unlock this one.'
            : "That stage doesn't exist — pick one from the map."}
        </p>
        <Button asChild className="gap-2">
          <Link to="/levels">
            <LayoutGrid className="h-4 w-4" /> Back to levels
          </Link>
        </Button>
      </div>
    </main>
  )
}
