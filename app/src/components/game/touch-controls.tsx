import { ArrowLeft, ArrowRight, ArrowUp } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { InputState } from '@/lib/game-types'

type TouchControlsProps = {
  onInput: (patch: Partial<InputState>) => void
}

// On-screen controls for touch / small screens. Hidden on pointer-fine devices.
export function TouchControls({ onInput }: TouchControlsProps) {
  return (
    <div className="pointer-events-none flex items-end justify-between gap-4 sm:hidden">
      <div className="pointer-events-auto flex gap-3">
        <TouchButton
          label="Move left"
          onPress={() => onInput({ left: true })}
          onRelease={() => onInput({ left: false })}
        >
          <ArrowLeft className="h-7 w-7" />
        </TouchButton>
        <TouchButton
          label="Move right"
          onPress={() => onInput({ right: true })}
          onRelease={() => onInput({ right: false })}
        >
          <ArrowRight className="h-7 w-7" />
        </TouchButton>
      </div>
      <TouchButton
        label="Jump"
        onPress={() => onInput({ jump: true })}
        onRelease={() => onInput({ jump: false })}
        variant="jump"
      >
        <ArrowUp className="h-7 w-7" />
      </TouchButton>
    </div>
  )
}

function TouchButton({
  label,
  onPress,
  onRelease,
  variant = 'move',
  children,
}: {
  label: string
  onPress: () => void
  onRelease: () => void
  variant?: 'move' | 'jump'
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      aria-label={label}
      className={cn(
        'flex h-16 w-16 select-none items-center justify-center rounded-full text-foreground active:scale-95',
        'transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
        variant === 'jump'
          ? 'bg-primary text-primary-foreground'
          : 'bg-card/90 backdrop-blur',
      )}
      onPointerDown={(e) => {
        e.preventDefault()
        onPress()
      }}
      onPointerUp={onRelease}
      onPointerLeave={onRelease}
      onPointerCancel={onRelease}
      onContextMenu={(e) => e.preventDefault()}
    >
      {children}
    </button>
  )
}
