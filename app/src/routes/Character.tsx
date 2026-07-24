import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, Play } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { CharacterCard } from '@/components/game/character-card'
import { useThemeSync } from '@/lib/use-theme-sync'
import { useProgressStore } from '@/lib/store'
import { CHARACTER_ORDER, getCharacter } from '@/lib/characters'
import type { CharacterId } from '@/lib/game-types'

export default function Character() {
  useThemeSync()
  const navigate = useNavigate()
  const characterId = useProgressStore((s) => s.character)
  const setCharacter = useProgressStore((s) => s.setCharacter)

  function handleSelect(id: CharacterId) {
    setCharacter(id)
    toast(`${getCharacter(id).name} is ready to run`)
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-5xl flex-col gap-8 px-6 py-10">
      <header className="flex flex-col gap-2">
        <Button variant="ghost" size="sm" asChild className="w-fit gap-1.5">
          <Link to="/">
            <ArrowLeft className="h-4 w-4" /> Home
          </Link>
        </Button>
        <h1 className="font-heading text-3xl text-foreground">Choose your hero</h1>
        <p className="max-w-xl text-muted-foreground">
          Each hero handles differently. Your pick sticks across every level — switch any
          time.
        </p>
      </header>

      <div className="grid gap-5 md:grid-cols-3">
        {CHARACTER_ORDER.map((id) => (
          <CharacterCard
            key={id}
            character={getCharacter(id)}
            selected={id === characterId}
            onSelect={() => handleSelect(id)}
          />
        ))}
      </div>

      <div className="flex justify-end">
        <Button size="lg" className="gap-2" onClick={() => navigate('/levels')}>
          <Play className="h-5 w-5" /> To the levels
        </Button>
      </div>
    </main>
  )
}
