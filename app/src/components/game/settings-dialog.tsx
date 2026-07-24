import { useState } from 'react'
import { toast } from 'sonner'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { useProgressStore } from '@/lib/store'

type SettingsDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function SettingsDialog({ open, onOpenChange }: SettingsDialogProps) {
  const settings = useProgressStore((s) => s.settings)
  const setSoundEnabled = useProgressStore((s) => s.setSoundEnabled)
  const setThemeMode = useProgressStore((s) => s.setThemeMode)
  const resetProgress = useProgressStore((s) => s.resetProgress)
  const [confirmOpen, setConfirmOpen] = useState(false)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="font-heading">Settings</DialogTitle>
          <DialogDescription>Tune the game to your taste.</DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-5 py-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="sound-toggle" className="flex flex-col gap-1">
              <span>Sound &amp; toasts</span>
              <span className="text-sm font-normal text-muted-foreground">
                Pickup and checkpoint notifications
              </span>
            </Label>
            <Switch
              id="sound-toggle"
              checked={settings.soundEnabled}
              onCheckedChange={setSoundEnabled}
            />
          </div>

          <div className="flex items-center justify-between">
            <Label htmlFor="theme-toggle" className="flex flex-col gap-1">
              <span>Dark mode</span>
              <span className="text-sm font-normal text-muted-foreground">
                The cabinet glow — off for a bright screen
              </span>
            </Label>
            <Switch
              id="theme-toggle"
              checked={settings.themeMode === 'dark'}
              onCheckedChange={(v) => setThemeMode(v ? 'dark' : 'light')}
            />
          </div>
        </div>

        <DialogFooter className="sm:justify-between">
          <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
            <AlertDialogTrigger asChild>
              <Button variant="ghost" className="text-[var(--chart-3)]">
                Reset progress
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle className="font-heading">
                  Reset all progress?
                </AlertDialogTitle>
                <AlertDialogDescription>
                  This clears every unlocked level, best score and medal. This cannot be
                  undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction
                  onClick={() => {
                    resetProgress()
                    setConfirmOpen(false)
                    onOpenChange(false)
                    toast('Progress reset — back to World 1-1')
                  }}
                >
                  Reset
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>

          <Button onClick={() => onOpenChange(false)}>Done</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
