import { VIEW_H, VIEW_W } from '@/lib/game-constants'

// A lit "screen" sky behind the world: gradient sky + parallax hills/clouds.
export function ParallaxBackground({ camX }: { camX: number }) {
  const farX = -(camX * 0.2) % (VIEW_W + 200)
  const nearX = -(camX * 0.45) % (VIEW_W + 200)
  return (
    <div
      className="absolute inset-0 overflow-hidden"
      style={{
        width: VIEW_W,
        height: VIEW_H,
        background:
          'linear-gradient(180deg, color-mix(in srgb, var(--primary), var(--card) 30%) 0%, color-mix(in srgb, var(--primary), var(--card) 62%) 55%, color-mix(in srgb, var(--chart-4), var(--card) 55%) 100%)',
      }}
      aria-hidden
    >
      {/* far clouds */}
      {[0, VIEW_W + 200].map((base) => (
        <div key={`f${base}`} style={{ transform: `translateX(${farX + base}px)` }} className="absolute inset-0">
          <div className="absolute left-24 top-16 h-8 w-28 rounded-full bg-card/40" />
          <div className="absolute left-[420px] top-10 h-6 w-20 rounded-full bg-card/30" />
          <div className="absolute left-[640px] top-24 h-9 w-32 rounded-full bg-card/35" />
        </div>
      ))}
      {/* near hills */}
      {[0, VIEW_W + 200].map((base) => (
        <div key={`n${base}`} style={{ transform: `translateX(${nearX + base}px)` }} className="absolute bottom-0 left-0 right-0">
          <div
            className="absolute bottom-0 left-10 h-40 w-72 rounded-t-full"
            style={{ background: 'color-mix(in srgb, var(--chart-4), var(--background) 30%)' }}
          />
          <div
            className="absolute bottom-0 left-[380px] h-56 w-96 rounded-t-full"
            style={{ background: 'color-mix(in srgb, var(--chart-4), var(--background) 42%)' }}
          />
        </div>
      ))}
    </div>
  )
}
