# Tic Tac Invaders

A tiny retro, 80s space-invaders styled tic-tac-toe game. Built with Vite + TypeScript, no framework, no backend.

## Features

- Monochrome green CRT theme — scanlines, screen flicker, and stepped (low-framerate) animations instead of smooth transitions
- Play vs another human on the same device, or vs a computer opponent
- The computer opponent is deterministic, not random: it always takes a winning move when one exists, otherwise fills cells in a fixed priority order (center → corners → edges). It never blocks your threats, so it's beatable — but its behavior is consistent and logic-driven, not random.
- Local high-score leaderboard (top 5), persisted in `localStorage`. Seeded with easy-to-beat mock scores the first time the game runs on a machine.
- Score is based on how many moves it took the winner to win (fewer moves = higher score). Only human wins can post to the leaderboard.
- Arcade-style 3-letter initials entry: use the arrow keys (◄ ► to move between letters, ▲ ▼ to cycle A–Z) or just type letters directly.

## Development

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```
