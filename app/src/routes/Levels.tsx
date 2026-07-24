import { Link } from 'react-router-dom'
import { ArrowLeft, UserRound } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Overworld } from '@/components/game/overworld'
import { useThemeSync } from '@/lib/use-theme-sync'
import { selectBestTotalScore, useProgressStore } from '@/lib/store'
import { LEVELS } from '@/lib/levels'
import { getCharacter } from '@/lib/characters'

export default function Levels() {
  useThemeSync()
  const progress = useProgressStore((s) => s.progress)
  const characterId = useProgressStore((s) => s.character)
  const bestTotal = selectBestTotalScore(progress)
  const character = getCharacter(characterId)

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-5xl flex-col gap-8 px-6 py-10">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-2">
          <Button variant="ghost" size="sm" asChild className="w-fit gap-1.5">
            <Link to="/">
              <ArrowLeft className="h-4 w-4" /> Home
            </Link>
          </Button>
          <h1 className="font-heading text-3xl text-foreground">Select a stage</h1>
          <p className="text-muted-foreground">
            Best total{' '}
            <span className="font-heading text-accent">{bestTotal.toLocaleString()}</span>{' '}
            · Clear a stage to unlock the next.
          </p>
        </div>
        <Button variant="secondary" asChild className="gap-2">
          <Link to="/character">
            <span
              className="inline-block h-3 w-3 rounded-full"
              style={{ background: character.colorVar }}
              aria-hidden
            />
            <UserRound className="h-4 w-4" /> {character.name}
          </Link>
        </Button>
      </header>

      <Overworld levels={LEVELS} progress={progress} />
    </main>
  )
}
