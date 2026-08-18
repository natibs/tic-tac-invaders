import "./style.css";
import {
  type Board,
  type Mark,
  type WinResult,
  EMPTY_BOARD,
  checkWinner,
  isDraw,
  countMoves,
  computerMove,
  scoreForWin,
} from "./ttt";
import {
  type LeaderboardEntry,
  type OpponentKind,
  loadLeaderboard,
  addLeaderboardEntry,
  qualifiesForLeaderboard,
} from "./leaderboard";
import { INVADER_FRAME_A, INVADER_FRAME_B, renderPixelArt, swapPixelArt } from "./pixelart";

type Screen = "welcome" | "select" | "game" | "name-entry";

interface GameState {
  board: Board;
  turn: Mark;
  mode: "cpu" | "2p";
  humanMark: Mark;
  active: boolean;
  winner: WinResult | null;
  draw: boolean;
}

const app = document.querySelector<HTMLDivElement>("#app")!;

let screen: Screen = "welcome";
let game: GameState | null = null;
let pendingScore: { score: number; moves: number; opponent: OpponentKind } | null = null;
let initials = ["A", "A", "A"];
let initialsCursor = 0;
let isNewHigh = false;

function render(): void {
  app.innerHTML = "";
  switch (screen) {
    case "welcome":
      app.appendChild(renderWelcome());
      break;
    case "select":
      app.appendChild(renderWelcome());
      app.appendChild(renderOpponentSelect());
      break;
    case "game":
      app.appendChild(renderGame());
      break;
    case "name-entry":
      app.appendChild(renderNameEntry());
      break;
  }
}

// ---------- Welcome ----------

function renderWelcome(): HTMLElement {
  const root = document.createElement("div");
  root.className = "screen welcome-screen";

  root.appendChild(buildLogo());

  const board = loadLeaderboard();
  root.appendChild(buildLeaderboardPanel(board, null));

  const playBtn = document.createElement("button");
  playBtn.className = "btn btn-primary blink-slow";
  playBtn.textContent = "▶ PLAY";
  playBtn.addEventListener("click", () => {
    screen = "select";
    render();
  });
  root.appendChild(playBtn);

  const hint = document.createElement("p");
  hint.className = "hint";
  hint.textContent = "A LOCAL 2-PLAYER OR VS-CPU ARCADE GAME";
  root.appendChild(hint);

  return root;
}

function buildLogo(): HTMLElement {
  const wrap = document.createElement("div");
  wrap.className = "logo";

  const left = renderPixelArt(INVADER_FRAME_A, 5);
  left.classList.add("logo-invader");
  const right = renderPixelArt(INVADER_FRAME_A, 5);
  right.classList.add("logo-invader");

  let frame = 0;
  setInterval(() => {
    frame = 1 - frame;
    const bmp = frame === 0 ? INVADER_FRAME_A : INVADER_FRAME_B;
    swapPixelArt(left, bmp, 5);
    swapPixelArt(right, bmp, 5);
  }, 500);

  const title = document.createElement("div");
  title.className = "logo-text";
  title.innerHTML = `<span class="logo-line">TIC · TAC</span><span class="logo-line logo-line-accent">INVADERS</span>`;

  wrap.append(left, title, right);
  return wrap;
}

function buildLeaderboardPanel(entries: LeaderboardEntry[], highlightIdx: number | null): HTMLElement {
  const panel = document.createElement("div");
  panel.className = "leaderboard";

  const title = document.createElement("h2");
  title.textContent = "HIGH SCORES";
  panel.appendChild(title);

  const list = document.createElement("ol");
  entries.forEach((entry, i) => {
    const li = document.createElement("li");
    if (i === highlightIdx) li.classList.add("highlight");
    li.innerHTML = `
      <span class="lb-rank">${i + 1}</span>
      <span class="lb-initials">${entry.initials}</span>
      <span class="lb-score">${entry.score}</span>
      <span class="lb-tag">${entry.opponent === "CPU" ? "VS CPU" : "VS 2P"}</span>
    `;
    list.appendChild(li);
  });
  panel.appendChild(list);
  return panel;
}

// ---------- Opponent select ----------

function renderOpponentSelect(): HTMLElement {
  const overlay = document.createElement("div");
  overlay.className = "overlay";

  const modal = document.createElement("div");
  modal.className = "modal";

  const title = document.createElement("h2");
  title.textContent = "CHOOSE OPPONENT";
  modal.appendChild(title);

  const cpuBtn = document.createElement("button");
  cpuBtn.className = "btn";
  cpuBtn.textContent = "🤖 VS COMPUTER";
  cpuBtn.addEventListener("click", () => startGame("cpu"));

  const humanBtn = document.createElement("button");
  humanBtn.className = "btn";
  humanBtn.textContent = "👥 VS HUMAN";
  humanBtn.addEventListener("click", () => startGame("2p"));

  const cancelBtn = document.createElement("button");
  cancelBtn.className = "btn btn-ghost";
  cancelBtn.textContent = "CANCEL";
  cancelBtn.addEventListener("click", () => {
    screen = "welcome";
    render();
  });

  modal.append(cpuBtn, humanBtn, cancelBtn);
  overlay.appendChild(modal);
  return overlay;
}

function startGame(mode: "cpu" | "2p"): void {
  game = {
    board: EMPTY_BOARD.slice(),
    turn: "X",
    mode,
    humanMark: "X",
    active: true,
    winner: null,
    draw: false,
  };
  screen = "game";
  render();
}

// ---------- Game ----------

function renderGame(): HTMLElement {
  const root = document.createElement("div");
  root.className = "screen game-screen";
  const g = game!;

  const header = document.createElement("div");
  header.className = "game-header";

  const menuBtn = document.createElement("button");
  menuBtn.className = "btn btn-ghost btn-small";
  menuBtn.textContent = "‹ MENU";
  menuBtn.addEventListener("click", () => {
    screen = "welcome";
    game = null;
    render();
  });
  header.appendChild(menuBtn);

  const status = document.createElement("div");
  status.className = "game-status";
  status.textContent = statusText(g);
  header.appendChild(status);

  root.appendChild(header);

  const grid = document.createElement("div");
  grid.className = "board";
  g.board.forEach((cell, i) => {
    const btn = document.createElement("button");
    btn.className = "cell";
    if (cell) btn.classList.add(cell === "X" ? "mark-x" : "mark-o");
    if (g.winner?.line.includes(i)) btn.classList.add("win-cell");
    btn.textContent = cell ?? "";
    btn.disabled = !g.active || cell !== null || (g.mode === "cpu" && g.turn !== g.humanMark);
    btn.addEventListener("click", () => playMove(i));
    grid.appendChild(btn);
  });
  root.appendChild(grid);

  return root;
}

function statusText(g: GameState): string {
  if (g.winner) {
    if (g.mode === "cpu") {
      return g.winner.mark === g.humanMark ? "YOU WIN!" : "CPU WINS!";
    }
    return `PLAYER ${g.winner.mark === "X" ? "1" : "2"} WINS!`;
  }
  if (g.draw) return "DRAW GAME";
  if (g.mode === "cpu" && g.turn !== g.humanMark) return "CPU THINKING…";
  if (g.mode === "cpu") return "YOUR TURN";
  return `PLAYER ${g.turn === "X" ? "1" : "2"} TURN (${g.turn})`;
}

function playMove(idx: number): void {
  const g = game!;
  if (!g.active || g.board[idx] !== null) return;
  if (g.mode === "cpu" && g.turn !== g.humanMark) return;

  g.board[idx] = g.turn;
  const win = checkWinner(g.board);
  if (win) {
    finishGame(win, false);
    return;
  }
  if (isDraw(g.board)) {
    finishGame(null, true);
    return;
  }
  g.turn = g.turn === "X" ? "O" : "X";
  render();

  if (g.mode === "cpu" && g.active && g.turn !== g.humanMark) {
    const cpuMark = g.turn;
    setTimeout(() => {
      if (!game || !game.active) return;
      const idx2 = computerMove(game.board, cpuMark);
      game.board[idx2] = cpuMark;
      const win2 = checkWinner(game.board);
      if (win2) {
        finishGame(win2, false);
        return;
      }
      if (isDraw(game.board)) {
        finishGame(null, true);
        return;
      }
      game.turn = game.turn === "X" ? "O" : "X";
      render();
    }, 550);
  }
}

function finishGame(win: WinResult | null, draw: boolean): void {
  const g = game!;
  g.active = false;
  g.winner = win;
  g.draw = draw;
  render();

  const humanWon = win && (g.mode === "2p" || win.mark === g.humanMark);

  setTimeout(() => {
    if (!humanWon || !win) {
      screen = "welcome";
      game = null;
      render();
      return;
    }
    const moves = countMoves(g.board, win.mark);
    const score = scoreForWin(moves);
    isNewHigh = qualifiesForLeaderboard(score);
    pendingScore = { score, moves, opponent: g.mode === "cpu" ? "CPU" : "2P" };
    initials = ["A", "A", "A"];
    initialsCursor = 0;
    screen = "name-entry";
    game = null;
    render();
  }, 1400);
}

// ---------- Name entry ----------

function renderNameEntry(): HTMLElement {
  const root = document.createElement("div");
  root.className = "screen name-entry-screen";

  const title = document.createElement("h2");
  title.className = "blink-slow";
  title.textContent = isNewHigh ? "NEW HIGH SCORE!" : "YOU WIN!";
  root.appendChild(title);

  if (pendingScore) {
    const scoreLine = document.createElement("p");
    scoreLine.className = "score-line";
    scoreLine.textContent = `${pendingScore.moves} MOVES · SCORE ${pendingScore.score}`;
    root.appendChild(scoreLine);
  }

  const sub = document.createElement("p");
  sub.textContent = "ENTER YOUR INITIALS";
  root.appendChild(sub);

  const slots = document.createElement("div");
  slots.className = "initials";
  initials.forEach((letter, i) => {
    const slot = document.createElement("div");
    slot.className = "initial-slot";
    if (i === initialsCursor) slot.classList.add("active-slot");
    slot.textContent = letter;
    slots.appendChild(slot);
  });
  root.appendChild(slots);

  const controlsHint = document.createElement("p");
  controlsHint.className = "hint";
  controlsHint.textContent = "◄ ► SELECT   ▲ ▼ LETTER   OR TYPE   ENTER TO CONFIRM";
  root.appendChild(controlsHint);

  const confirmBtn = document.createElement("button");
  confirmBtn.className = "btn btn-primary";
  confirmBtn.textContent = "CONFIRM";
  confirmBtn.addEventListener("click", submitInitials);
  root.appendChild(confirmBtn);

  return root;
}

function submitInitials(): void {
  if (!pendingScore) return;
  const entry: LeaderboardEntry = {
    initials: initials.join(""),
    score: pendingScore.score,
    moves: pendingScore.moves,
    opponent: pendingScore.opponent,
    date: new Date().toISOString().slice(0, 10),
  };
  const updated = addLeaderboardEntry(entry);
  pendingScore = null;
  const idx = updated.findIndex((e) => e === entry);
  screen = "welcome";
  render();
  if (idx >= 0) {
    const panel = app.querySelector(".leaderboard");
    const items = panel?.querySelectorAll("li");
    items?.[idx]?.classList.add("highlight");
  }
}

const A_CODE = "A".charCodeAt(0);

function cycleLetter(current: string, delta: number): string {
  const code = current.charCodeAt(0) - A_CODE;
  const next = (code + delta + 26) % 26;
  return String.fromCharCode(A_CODE + next);
}

document.addEventListener("keydown", (e) => {
  if (screen !== "name-entry") return;

  if (e.key === "ArrowUp") {
    initials[initialsCursor] = cycleLetter(initials[initialsCursor], 1);
    render();
  } else if (e.key === "ArrowDown") {
    initials[initialsCursor] = cycleLetter(initials[initialsCursor], -1);
    render();
  } else if (e.key === "ArrowLeft") {
    initialsCursor = Math.max(0, initialsCursor - 1);
    render();
  } else if (e.key === "ArrowRight") {
    initialsCursor = Math.min(2, initialsCursor + 1);
    render();
  } else if (e.key === "Enter") {
    submitInitials();
  } else if (/^[a-zA-Z]$/.test(e.key)) {
    initials[initialsCursor] = e.key.toUpperCase();
    initialsCursor = Math.min(2, initialsCursor + 1);
    render();
  }
});

render();
