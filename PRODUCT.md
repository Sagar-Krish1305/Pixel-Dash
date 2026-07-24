# Product

## Register
product (a game app: a real-time side-scrolling playfield wrapped in arcade UI chrome)

## Overview
**Pixel Dash** is a browser side-scrolling run-and-jump platformer in the classic
Mario tradition. The player runs left/right with momentum, jumps with real gravity and
variable jump height, stomps enemies from above, collects coins, grabs grow/shrink
power-ups and extra lives, hits checkpoints, races a timer, and reaches a flag at the end
of each hand-crafted stage. A horizontally scrolling camera follows the player across
levels wider than the screen. The full build spec — features, screens, data model,
components, and design system — lives in **`PLAN.md`** at the workspace root, the source
of truth for what to build.

## Who it's for
Casual browser gamers who want a quick, tactile arcade platformer — nostalgic players and
anyone showing off "a real game runs in here." Single player, private, keyboard + on-screen
touch controls.

## Core screens
Title, Level Select (overworld node map with progression), Play (the scrolling playfield
+ live HUD), Pause / Level Complete / Game Over overlays, How to Play. Detailed in `PLAN.md`.

## Design direction
A cohesive 16-bit **arcade-cabinet** identity: a dark cabinet shell around a bright,
saturated playfield; blocky signage display type; snappy, physical feedback. Follow the
**DESIGN SYSTEM** section of `PLAN.md` for the palette (dark, teal primary + gold accent,
multi-hue game-object ramp), typography (Bungee display + Hanken Grotesk body), spacing,
and motion. Compose from the shadcn components in `app/src/components/ui` and apply
impeccable's color / typography / layout / motion rules for exceptional craft.

## Notes
- Do not stop to "initialize project context" — the context is already set up here.
- Never scaffold, install dependencies, or run a dev server; the platform owns the
  build and preview.
