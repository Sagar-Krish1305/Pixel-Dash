import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Gamepad2, LayoutGrid, Play, Settings, HelpCircle, UserRound } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { SettingsDialog } from '@/components/game/settings-dialog'
import { HeroSprite } from '@/components/game/sprites'
import { useThemeSync } from '@/lib/use-theme-sync'
import {
  selectBestTotalScore,
  selectNextUnlockedLevelId,
  useProgressStore,
} from '@/lib/store'
import { getCharacter } from '@/lib/characters'
import { ParallaxBackground } from '@/components/game/parallax-background'

export default function Home() {
  useThemeSync()
  const navigate = useNavigate()
  const progress = useProgressStore((s) => s.progress)
  const characterId = useProgressStore((s) => s.character)
  const [settingsOpen, setSettingsOpen] = useState(false)

  const bestTotal = selectBestTotalScore(progress)
  const hasProgress = bestTotal > 0
  const character = getCharacter(characterId)
  const nextLevelId = selectNextUnlockedLevelId(progress)

  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-6 py-16">
      <div className="pointer-events-none absolute inset-0 opacity-40">
        <ParallaxBackground camX={0} />
      </div>
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-background/40 via-background/70 to-background" />

      <div className="relative flex w-full max-w-lg flex-col items-center gap-8 text-center">
        <div className="flex items-center gap-2 rounded-full bg-card/70 px-4 py-1.5 backdrop-blur">
          <Gamepad2 className="h-4 w-4 text-primary" />
          <span className="text-xs uppercase tracking-widest text-muted-foreground">
            Retro Platformer
          </span>
        </div>

        <div className="flex flex-col items-center gap-3">
          <h1 className="text-balance font-heading text-5xl leading-none text-primary sm:text-6xl">
            Pixel Dash
          </h1>
          <p className="max-w-sm text-pretty text-muted-foreground">
            Run, jump and stomp across six handcrafted stages. Grab the coins, dodge the
            spikes, reach the flag.
          </p>
        </div>

        <div className="h-20 w-20 cq-bob">
          <HeroSprite characterId={characterId} size="big" />
        </div>

        <div className="flex w-full flex-col gap-3">
          <Button size="lg" className="gap-2" onClick={() => navigate(`/play/${nextLevelId}`)}>
            <Play className="h-5 w-5" /> {hasProgress ? 'Continue run' : 'Start your run'}
          </Button>
          <div className="grid grid-cols-2 gap-3">
            <Button variant="secondary" asChild>
              <Link to="/character" className="gap-2">
                <UserRound className="h-4 w-4" /> Character
              </Link>
            </Button>
            <Button variant="secondary" asChild>
              <Link to="/levels" className="gap-2">
                <LayoutGrid className="h-4 w-4" /> Levels
              </Link>
            </Button>
            <Button variant="ghost" asChild>
              <Link to="/how-to-play" className="gap-2">
                <HelpCircle className="h-4 w-4" /> How to play
              </Link>
            </Button>
            <Button variant="ghost" className="gap-2" onClick={() => setSettingsOpen(true)}>
              <Settings className="h-4 w-4" /> Settings
            </Button>
          </div>
        </div>

        <div className="flex items-center gap-6 text-sm">
          <div className="flex flex-col">
            <span className="text-xs uppercase tracking-wide text-muted-foreground">
              Best total
            </span>
            <span className="font-heading text-lg text-accent">
              {hasProgress ? bestTotal.toLocaleString() : '—'}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span
              className="inline-block h-3 w-3 rounded-full"
              style={{ background: character.colorVar }}
              aria-hidden
            />
            <span className="font-heading text-sm">{character.name}</span>
          </div>
        </div>
      </div>

      <SettingsDialog open={settingsOpen} onOpenChange={setSettingsOpen} />
    </main>
  )
}
