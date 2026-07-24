import { cn } from '@/lib/utils'
import type { CharacterId, EnemyType, PlayerSize } from '@/lib/game-types'
import { getCharacter } from '@/lib/characters'

// Simple original pixel-style sprites drawn with layered divs / inline SVG.
// Colors always come from theme tokens (var(--chart-*)).

type HeroSpriteProps = {
  characterId: CharacterId
  size?: PlayerSize
  facing?: 1 | -1
  isFloating?: boolean
  className?: string
}

export function HeroSprite({
  characterId,
  size = 'small',
  facing = 1,
  isFloating = false,
  className,
}: HeroSpriteProps) {
  const char = getCharacter(characterId)
  const body = char.colorVar
  return (
    <svg
      viewBox="0 0 16 20"
      className={cn('h-full w-full', className)}
      style={{ transform: facing === -1 ? 'scaleX(-1)' : undefined }}
      role="img"
      aria-label={char.name}
      shapeRendering="crispEdges"
    >
      {/* cap */}
      <rect x="4" y="1" width="8" height="3" fill={body} />
      <rect x="3" y="3" width="10" height="1" fill={body} />
      {/* face */}
      <rect x="4" y="4" width="8" height="4" fill="var(--accent)" />
      <rect x="10" y="5" width="1" height="1" fill="var(--foreground)" />
      {/* body */}
      <rect x="3" y="8" width="10" height="6" fill={body} />
      <rect x="5" y="9" width="6" height="4" fill="var(--card)" opacity="0.35" />
      {/* legs */}
      {size === 'big' ? (
        <>
          <rect x="4" y="14" width="3" height="5" fill="var(--foreground)" opacity="0.8" />
          <rect x="9" y="14" width="3" height="5" fill="var(--foreground)" opacity="0.8" />
        </>
      ) : (
        <>
          <rect x="4" y="14" width="3" height="3" fill="var(--foreground)" opacity="0.8" />
          <rect x="9" y="14" width="3" height="3" fill="var(--foreground)" opacity="0.8" />
        </>
      )}
      {isFloating ? (
        <rect x="1" y="9" width="14" height="1" fill="var(--accent)" opacity="0.6" />
      ) : null}
    </svg>
  )
}

export function EnemySprite({
  type,
  squashed,
}: {
  type: EnemyType
  squashed?: boolean
}) {
  const fill =
    type === 'spiky' ? 'var(--chart-5)' : type === 'charger' ? 'var(--chart-3)' : 'var(--chart-3)'
  return (
    <svg
      viewBox="0 0 16 16"
      className={cn('h-full w-full', squashed && 'cq-squash')}
      role="img"
      aria-label={type + ' enemy'}
      shapeRendering="crispEdges"
    >
      {type === 'spiky' ? (
        <>
          <polygon points="2,6 4,2 6,6" fill={fill} />
          <polygon points="6,6 8,2 10,6" fill={fill} />
          <polygon points="10,6 12,2 14,6" fill={fill} />
        </>
      ) : null}
      <rect x="2" y="6" width="12" height="7" fill={fill} rx="1" />
      <rect x="4" y="8" width="2" height="2" fill="var(--background)" />
      <rect x="10" y="8" width="2" height="2" fill="var(--background)" />
      <rect x="2" y="13" width="4" height="2" fill="var(--foreground)" opacity="0.7" />
      <rect x="10" y="13" width="4" height="2" fill="var(--foreground)" opacity="0.7" />
    </svg>
  )
}

export function CoinSprite({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        'cq-coin rounded-full ring-2',
        className,
      )}
      style={{
        background: 'var(--accent)',
        boxShadow: '0 0 8px color-mix(in srgb, var(--accent), transparent 55%)',
        // ring color via token
        ['--tw-ring-color' as string]: 'color-mix(in srgb, var(--accent), var(--foreground) 20%)',
      }}
      aria-hidden
    />
  )
}

const POWERUP_LABEL: Record<'grow' | 'oneup' | 'star', string> = {
  grow: 'M',
  oneup: '1',
  star: '★',
}

const POWERUP_COLOR: Record<'grow' | 'oneup' | 'star', string> = {
  grow: 'var(--chart-5)',
  oneup: 'var(--chart-4)',
  star: 'var(--accent)',
}

export function PowerupSprite({ type }: { type: 'grow' | 'oneup' | 'star' }) {
  return (
    <div
      className="flex h-full w-full items-center justify-center rounded-sm font-heading text-[0.7rem] text-background"
      style={{
        background: POWERUP_COLOR[type],
        boxShadow: '0 0 10px color-mix(in srgb, ' + POWERUP_COLOR[type] + ', transparent 55%)',
      }}
      aria-hidden
    >
      {POWERUP_LABEL[type]}
    </div>
  )
}

export function BlockSprite({
  kind,
  used,
}: {
  kind: 'brick' | 'question' | 'pipe' | 'platform' | 'ground'
  used?: boolean
}) {
  if (kind === 'question') {
    return (
      <div
        className="flex h-full w-full items-center justify-center rounded-sm font-heading text-sm"
        style={{
          background: used ? 'var(--muted)' : 'var(--accent)',
          color: used ? 'var(--muted-foreground)' : 'var(--accent-foreground)',
          boxShadow: used
            ? 'none'
            : '0 0 10px color-mix(in srgb, var(--accent), transparent 60%)',
        }}
        aria-hidden
      >
        {used ? '' : '?'}
      </div>
    )
  }
  const bg =
    kind === 'brick'
      ? 'var(--chart-3)'
      : kind === 'pipe'
        ? 'var(--chart-4)'
        : 'var(--primary)'
  return (
    <div
      className="h-full w-full rounded-sm"
      style={{
        background: bg,
        boxShadow: 'inset 0 -4px 0 color-mix(in srgb, black, transparent 78%)',
      }}
      aria-hidden
    />
  )
}
