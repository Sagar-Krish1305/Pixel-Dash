import { Play, RotateCcw, LayoutGrid } from 'lucide-react'
import { Button } from '@/components/ui/button'

type PauseOverlayProps = {
  onResume: () => void
  onRestart: () => void
  onQuit: () => void
}

export function PauseOverlay({ onResume, onRestart, onQuit }: PauseOverlayProps) {
  return (
    <div className="absolute inset-0 z-20 flex items-center justify-center rounded-md bg-background/80 backdrop-blur-sm">
      <div className="cq-rise flex w-full max-w-xs flex-col gap-3 p-6 text-center">
        <h2 className="font-heading text-2xl text-foreground">Paused</h2>
        <p className="text-sm text-muted-foreground">Take a breath. The run is on hold.</p>
        <div className="mt-2 flex flex-col gap-2">
          <Button onClick={onResume} className="gap-2">
            <Play className="h-4 w-4" /> Resume
          </Button>
          <Button variant="secondary" onClick={onRestart} className="gap-2">
            <RotateCcw className="h-4 w-4" /> Restart level
          </Button>
          <Button variant="ghost" onClick={onQuit} className="gap-2">
            <LayoutGrid className="h-4 w-4" /> Quit to levels
          </Button>
        </div>
      </div>
    </div>
  )
}
