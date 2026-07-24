import { ArrowRight, RotateCcw, LayoutGrid, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { MedalBadge } from '@/components/game/medal-badge'
import type { MedalTier, Outcome, ScoreBreakdown } from '@/lib/game-types'

type ResultOverlayProps = {
  outcome: Outcome
  breakdown: ScoreBreakdown | null
  medal: MedalTier
  isNewBest: boolean
  hasNextLevel: boolean
  onNext: () => void
  onRetry: () => void
  onQuit: () => void
}

export function ResultOverlay({
  outcome,
  breakdown,
  medal,
  isNewBest,
  hasNextLevel,
  onNext,
  onRetry,
  onQuit,
}: ResultOverlayProps) {
  const won = outcome === 'won'
  return (
    <div className="absolute inset-0 z-20 flex items-center justify-center rounded-md bg-background/85 backdrop-blur-sm">
      <div className="cq-rise flex w-full max-w-sm flex-col gap-4 p-6">
        <div className="text-center">
          <h2 className="font-heading text-3xl text-foreground">
            {won ? 'Level Clear!' : 'Game Over'}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {won
              ? 'You reached the flag. Nicely run.'
              : 'You ran out of lives or time — dust off and try again.'}
          </p>
        </div>

        {won && breakdown ? (
          <div className="flex flex-col gap-2 rounded-md bg-card/70 p-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Medal</span>
              <MedalBadge tier={medal} showLabel />
            </div>
            <Separator />
            <Row label="Coins & blocks" value={breakdown.coins} />
            <Row label="Enemy stomps" value={breakdown.stomps} />
            <Row label="Time bonus" value={breakdown.timeBonus} />
            <Row label="Flag height" value={breakdown.flagBonus} />
            <Row label="No-death bonus" value={breakdown.noDeathBonus} />
            <Separator />
            <div className="flex items-center justify-between">
              <span className="font-heading text-sm">Total</span>
              <span className="font-heading text-lg text-accent tabular-nums">
                {breakdown.total.toLocaleString()}
              </span>
            </div>
            {isNewBest ? (
              <div className="mt-1 flex items-center justify-center gap-1.5 text-sm text-accent">
                <Sparkles className="h-4 w-4" /> New best score!
              </div>
            ) : null}
          </div>
        ) : null}

        <div className="flex flex-col gap-2">
          {won && hasNextLevel ? (
            <Button onClick={onNext} className="gap-2">
              Next level <ArrowRight className="h-4 w-4" />
            </Button>
          ) : null}
          <Button variant={won ? 'secondary' : 'default'} onClick={onRetry} className="gap-2">
            <RotateCcw className="h-4 w-4" /> {won ? 'Play again' : 'Try again'}
          </Button>
          <Button variant="ghost" onClick={onQuit} className="gap-2">
            <LayoutGrid className="h-4 w-4" /> Level select
          </Button>
        </div>
      </div>
    </div>
  )
}

function Row({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex items-center justify-between text-sm">
      <span className="text-muted-foreground">{label}</span>
      <span className="tabular-nums">+{value.toLocaleString()}</span>
    </div>
  )
}
