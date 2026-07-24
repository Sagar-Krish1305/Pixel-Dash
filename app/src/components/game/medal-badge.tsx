import { Medal } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { MedalTier } from '@/lib/game-types'

const MEDAL_COLOR: Record<Exclude<MedalTier, 'none'>, string> = {
  bronze: 'var(--chart-3)',
  silver: 'var(--muted-foreground)',
  gold: 'var(--accent)',
}

const MEDAL_LABEL: Record<MedalTier, string> = {
  none: 'Unranked',
  bronze: 'Bronze',
  silver: 'Silver',
  gold: 'Gold',
}

type MedalBadgeProps = {
  tier: MedalTier
  size?: 'sm' | 'lg'
  showLabel?: boolean
  className?: string
}

export function MedalBadge({
  tier,
  size = 'sm',
  showLabel = false,
  className,
}: MedalBadgeProps) {
  if (tier === 'none') {
    return showLabel ? (
      <span className={cn('text-xs text-muted-foreground', className)}>—</span>
    ) : null
  }
  const color = MEDAL_COLOR[tier]
  const dim = size === 'lg' ? 'h-9 w-9' : 'h-5 w-5'
  return (
    <span className={cn('inline-flex items-center gap-1.5', className)}>
      <Medal className={dim} style={{ color }} />
      {showLabel ? (
        <span className="font-heading text-xs" style={{ color }}>
          {MEDAL_LABEL[tier]}
        </span>
      ) : null}
    </span>
  )
}
