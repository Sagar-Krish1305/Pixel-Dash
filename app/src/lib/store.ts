import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { CharacterId, MedalTier } from '@/lib/game-types'
import { LEVELS } from '@/lib/levels'
import { STORAGE_KEY } from '@/lib/game-constants'

export type LevelProgress = {
  unlocked: boolean
  completed: boolean
  bestScore: number
  bestTimeSec: number | null
  bestMedal: MedalTier
  coinsPct: number
}

export type Settings = {
  soundEnabled: boolean
  themeMode: 'dark' | 'light'
}

export type CompletionResult = {
  score: number
  timeSec: number
  coinsPct: number
  medal: MedalTier
}

type ProgressState = {
  progress: Record<string, LevelProgress>
  character: CharacterId
  settings: Settings
  setCharacter: (id: CharacterId) => void
  recordCompletion: (levelId: string, result: CompletionResult) => boolean
  setSoundEnabled: (value: boolean) => void
  setThemeMode: (value: 'dark' | 'light') => void
  resetProgress: () => void
}

const MEDAL_RANK: Record<MedalTier, number> = {
  none: 0,
  bronze: 1,
  silver: 2,
  gold: 3,
}

function makeInitialProgress(): Record<string, LevelProgress> {
  const entries: Record<string, LevelProgress> = {}
  for (const level of LEVELS) {
    entries[level.id] = {
      unlocked: level.order === 1,
      completed: false,
      bestScore: 0,
      bestTimeSec: null,
      bestMedal: 'none',
      coinsPct: 0,
    }
  }
  return entries
}

export const useProgressStore = create<ProgressState>()(
  persist(
    (set, get) => ({
      progress: makeInitialProgress(),
      character: 'mario',
      settings: { soundEnabled: true, themeMode: 'dark' },
      setCharacter: (id) => set({ character: id }),
      recordCompletion: (levelId, result) => {
        const state = get()
        const current = state.progress[levelId]
        if (!current) return false
        const isNewBest = result.score > current.bestScore
        const nextTime =
          current.bestTimeSec === null
            ? result.timeSec
            : Math.min(current.bestTimeSec, result.timeSec)
        const nextProgress: Record<string, LevelProgress> = {
          ...state.progress,
          [levelId]: {
            unlocked: true,
            completed: true,
            bestScore: Math.max(current.bestScore, result.score),
            bestTimeSec: nextTime,
            bestMedal:
              MEDAL_RANK[result.medal] > MEDAL_RANK[current.bestMedal]
                ? result.medal
                : current.bestMedal,
            coinsPct: Math.max(current.coinsPct, result.coinsPct),
          },
        }
        const levelIndex = LEVELS.findIndex((l) => l.id === levelId)
        const next = LEVELS[levelIndex + 1]
        if (next && nextProgress[next.id]) {
          nextProgress[next.id] = { ...nextProgress[next.id], unlocked: true }
        }
        set({ progress: nextProgress })
        return isNewBest
      },
      setSoundEnabled: (value) =>
        set((s) => ({ settings: { ...s.settings, soundEnabled: value } })),
      setThemeMode: (value) =>
        set((s) => ({ settings: { ...s.settings, themeMode: value } })),
      resetProgress: () =>
        set({ progress: makeInitialProgress(), settings: get().settings }),
    }),
    { name: STORAGE_KEY },
  ),
)

export function selectBestTotalScore(progress: Record<string, LevelProgress>): number {
  return Object.values(progress).reduce((sum, p) => sum + p.bestScore, 0)
}

export function selectNextUnlockedLevelId(
  progress: Record<string, LevelProgress>,
): string {
  const firstIncomplete = LEVELS.find(
    (l) => progress[l.id]?.unlocked && !progress[l.id]?.completed,
  )
  if (firstIncomplete) return firstIncomplete.id
  const lastUnlocked = [...LEVELS].reverse().find((l) => progress[l.id]?.unlocked)
  return lastUnlocked?.id ?? LEVELS[0].id
}
