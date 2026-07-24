import {
  CoinSprite,
  EnemySprite,
  PowerupSprite,
  BlockSprite,
} from '@/components/game/sprites'

type LegendItem = {
  label: string
  hint: string
  node: React.ReactNode
}

const ITEMS: LegendItem[] = [
  { label: 'Coin', hint: 'Collect for +100 and a better medal', node: <CoinSprite className="h-6 w-6" /> },
  { label: '? Block', hint: 'Bump from below for a coin or power-up', node: <div className="h-8 w-8"><BlockSprite kind="question" /></div> },
  { label: 'Brick', hint: 'Solid — some hide coins', node: <div className="h-8 w-8"><BlockSprite kind="brick" /></div> },
  { label: 'Grow', hint: 'Grow big — take one extra hit', node: <div className="h-8 w-8"><PowerupSprite type="grow" /></div> },
  { label: '1-Up', hint: 'An extra life (max 5)', node: <div className="h-8 w-8"><PowerupSprite type="oneup" /></div> },
  { label: 'Star', hint: '8s of invincibility — stomp anything', node: <div className="h-8 w-8"><PowerupSprite type="star" /></div> },
  { label: 'Walker', hint: 'Stomp from above to defeat', node: <div className="h-8 w-8"><EnemySprite type="walker" /></div> },
  { label: 'Spiky', hint: 'Cannot be stomped — avoid or use a star', node: <div className="h-8 w-8"><EnemySprite type="spiky" /></div> },
]

export function Legend() {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {ITEMS.map((item) => (
        <div key={item.label} className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center">
            {item.node}
          </div>
          <div>
            <p className="font-heading text-sm">{item.label}</p>
            <p className="text-sm text-muted-foreground">{item.hint}</p>
          </div>
        </div>
      ))}
    </div>
  )
}
