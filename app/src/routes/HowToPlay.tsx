import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Legend } from '@/components/game/legend'
import { useThemeSync } from '@/lib/use-theme-sync'
import {
  COIN_POINTS,
  FLAG_MAX_BONUS,
  NO_DEATH_BONUS,
  STOMP_POINTS,
  TIME_BONUS_PER_SEC,
} from '@/lib/game-constants'

const CONTROLS: { keys: string; action: string }[] = [
  { keys: '← / A', action: 'Run left' },
  { keys: '→ / D', action: 'Run right' },
  { keys: 'Space / W / ↑', action: 'Jump — hold longer to jump higher' },
  { keys: 'Hold jump (Peach)', action: 'Float slowly down after the apex' },
  { keys: 'Esc / P', action: 'Pause and resume' },
]

const SCORING: { label: string; points: string }[] = [
  { label: 'Collect a coin or block', points: `+${COIN_POINTS}` },
  { label: 'Stomp an enemy', points: `+${STOMP_POINTS}` },
  { label: 'Time remaining', points: `+${TIME_BONUS_PER_SEC} / second` },
  { label: 'Reach the flag high', points: `up to +${FLAG_MAX_BONUS}` },
  { label: 'Finish without dying', points: `+${NO_DEATH_BONUS}` },
]

export default function HowToPlay() {
  useThemeSync()
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-3xl flex-col gap-8 px-6 py-10">
      <header className="flex flex-col gap-2">
        <Button variant="ghost" size="sm" asChild className="w-fit gap-1.5">
          <Link to="/">
            <ArrowLeft className="h-4 w-4" /> Home
          </Link>
        </Button>
        <h1 className="font-heading text-3xl text-foreground">How to play</h1>
        <p className="max-w-xl text-muted-foreground">
          Stomp enemies from above, mind the spikes, and dash to the flag before the clock
          hits zero.
        </p>
      </header>

      <Tabs defaultValue="controls">
        <TabsList>
          <TabsTrigger value="controls">Controls</TabsTrigger>
          <TabsTrigger value="scoring">Scoring</TabsTrigger>
          <TabsTrigger value="legend">Legend</TabsTrigger>
        </TabsList>

        <TabsContent value="controls" className="mt-6">
          <dl className="flex flex-col divide-y divide-border">
            {CONTROLS.map((c) => (
              <div key={c.keys} className="flex items-center justify-between gap-4 py-3">
                <dt className="font-heading text-sm">{c.keys}</dt>
                <dd className="text-right text-sm text-muted-foreground">{c.action}</dd>
              </div>
            ))}
          </dl>
        </TabsContent>

        <TabsContent value="scoring" className="mt-6">
          <dl className="flex flex-col divide-y divide-border">
            {SCORING.map((s) => (
              <div key={s.label} className="flex items-center justify-between gap-4 py-3">
                <dt className="text-sm text-foreground">{s.label}</dt>
                <dd className="font-heading text-sm text-accent">{s.points}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-4 text-sm text-muted-foreground">
            Bronze, Silver and Gold medals are earned by hitting each stage's score
            thresholds.
          </p>
        </TabsContent>

        <TabsContent value="legend" className="mt-6">
          <Legend />
        </TabsContent>
      </Tabs>
    </main>
  )
}
