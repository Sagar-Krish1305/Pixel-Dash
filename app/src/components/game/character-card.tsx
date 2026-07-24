import { Check } from 'lucide-react'
import { cn } from '@/lib/utils'
import { HeroSprite } from '@/components/game/sprites'
import type { Character } from '@/lib/characters'

type StatBar = { label: string; value: number }

type CharacterCardProps = {
  character: Character
  selected: boolean
  onSelect: () => void
}

export function CharacterCard({ character, selected, onSelect }: CharacterCardProps) {
  const stats: StatBar[] = [
    { label: 'Jump', value: character.stats.jump },
    { label: 'Speed', value: character.stats.speed },
    { label: 'Traction', value: character.stats.traction },
    { label: 'Float', value: character.stats.float },
  ]
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      className={cn(
        'group relative flex flex-col gap-4 rounded-lg border p-5 text-left transition-colors',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
        selected
          ? 'border-transparent bg-card ring-2 ring-primary'
          : 'border-border bg-card/60 hover:bg-card',
      )}
    >
      {selected ? (
        <span className="absolute right-4 top-4 flex h-6 w-6 items-center justify-center rounded-full bg-primary text-primary-foreground">
          <Check className="h-4 w-4" />
        </span>
      ) : null}

      <div className="flex items-center gap-4">
        <div
          className="flex h-16 w-16 items-center justify-center rounded-md p-2"
          style={{ background: `color-mix(in srgb, ${character.colorVar}, transparent 82%)` }}
        >
          <HeroSprite characterId={character.id} size="big" />
        </div>
        <div>
          <h3 className="font-heading text-xl" style={{ color: character.colorVar }}>
            {character.name}
          </h3>
          <p className="text-sm text-muted-foreground">{character.tagline}</p>
        </div>
      </div>

      <p className="text-sm text-foreground/90">{character.ability}</p>

      <dl className="flex flex-col gap-2">
        {stats.map((s) => (
          <div key={s.label} className="flex items-center gap-3">
            <dt className="w-16 shrink-0 text-xs uppercase tracking-wide text-muted-foreground">
              {s.label}
            </dt>
            <dd className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full transition-all"
                style={{ width: `${s.value}%`, background: character.colorVar }}
              />
            </dd>
          </div>
        ))}
      </dl>
    </button>
  )
}
