# Tic Tac Invaders

A tiny retro, 80s space-invaders styled tic-tac-toe game. Built with Angular (standalone components, signals), no backend.

## Features

- Monochrome green CRT theme — scanlines, screen flicker, and stepped (low-framerate) animations instead of smooth transitions
- Play vs another human on the same device, or vs a computer opponent
- The computer opponent is deterministic, not random: it always takes a winning move when one exists, otherwise fills cells in a fixed priority order (center → corners → edges). It never blocks your threats, so it's beatable — but its behavior is consistent and logic-driven, not random.
- Local high-score leaderboard (top 5), persisted in `localStorage`. Seeded with easy-to-beat mock scores the first time the game runs on a machine.
- Score is based on how many moves it took the winner to win (fewer moves = higher score). Only human wins can post to the leaderboard.
- Arcade-style 3-letter initials entry: use the arrow keys (◄ ► to move between letters, ▲ ▼ to cycle A–Z) or just type letters directly.

## Architecture

- `core/` — pure, framework-free game logic (win detection, computer AI, scoring) and static pixel-art bitmap data
- `models/` — shared TypeScript types
- `services/` — `LeaderboardService` (root-provided, signal-backed, wraps `localStorage`) and `GameStateService` (provided per play session on the `play` route, owns the live board/turn/winner state)
- `components/` — reusable presentational pieces (pixel-art renderer, logo, leaderboard panel, board cell, opponent-select dialog, game board, name entry)
- `pages/` — routed containers (`welcome`, `play`) that wire services to components

## Development

```bash
npm install
npm start
```

## Build

```bash
npm run build
```

## Test

```bash
npm test
```
