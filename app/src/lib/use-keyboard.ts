import { useEffect } from 'react'
import type { InputState } from '@/lib/game-types'

type KeyboardHandlers = {
  onInput: (patch: Partial<InputState>) => void
  onPauseToggle: () => void
  enabled: boolean
}

const LEFT_KEYS = new Set(['ArrowLeft', 'a', 'A'])
const RIGHT_KEYS = new Set(['ArrowRight', 'd', 'D'])
const JUMP_KEYS = new Set(['ArrowUp', 'w', 'W', ' ', 'Spacebar'])
const PAUSE_KEYS = new Set(['Escape', 'p', 'P'])

export function useKeyboardControls({
  onInput,
  onPauseToggle,
  enabled,
}: KeyboardHandlers): void {
  useEffect(() => {
    if (!enabled) return

    function handleDown(e: KeyboardEvent) {
      if (LEFT_KEYS.has(e.key)) {
        onInput({ left: true })
        e.preventDefault()
      } else if (RIGHT_KEYS.has(e.key)) {
        onInput({ right: true })
        e.preventDefault()
      } else if (JUMP_KEYS.has(e.key)) {
        onInput({ jump: true })
        e.preventDefault()
      } else if (PAUSE_KEYS.has(e.key)) {
        onPauseToggle()
        e.preventDefault()
      }
    }

    function handleUp(e: KeyboardEvent) {
      if (LEFT_KEYS.has(e.key)) onInput({ left: false })
      else if (RIGHT_KEYS.has(e.key)) onInput({ right: false })
      else if (JUMP_KEYS.has(e.key)) onInput({ jump: false })
    }

    window.addEventListener('keydown', handleDown)
    window.addEventListener('keyup', handleUp)
    return () => {
      window.removeEventListener('keydown', handleDown)
      window.removeEventListener('keyup', handleUp)
    }
  }, [onInput, onPauseToggle, enabled])
}
