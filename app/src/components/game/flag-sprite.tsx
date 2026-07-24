import { cn } from '@/lib/utils'

const FLAG_HEIGHT = 260

export function FlagSprite({
  x,
  groundY,
  won,
}: {
  x: number
  groundY: number
  won: boolean
}) {
  return (
    <div
      className="absolute flex flex-col items-center"
      style={{ left: x, top: groundY - FLAG_HEIGHT, height: FLAG_HEIGHT }}
      aria-hidden
    >
      {/* pole */}
      <div
        className="relative w-1.5 flex-1 rounded-full"
        style={{ background: 'var(--muted-foreground)' }}
      >
        {/* flag banner */}
        <div
          className={cn(
            'absolute left-1.5 top-2 h-6 w-12 origin-left',
            won ? 'transition-transform duration-500' : '',
          )}
          style={{
            background: 'var(--chart-4)',
            clipPath: 'polygon(0 0, 100% 50%, 0 100%)',
            transform: won ? 'translateY(200px)' : 'none',
          }}
        />
        {/* knob */}
        <div
          className="absolute -top-2 left-1/2 h-3 w-3 -translate-x-1/2 rounded-full"
          style={{ background: 'var(--accent)' }}
        />
      </div>
    </div>
  )
}
