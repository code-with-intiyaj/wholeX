import type { BoardState, Difficulty, Player, WinResult } from '../types/game';

export const WINNING_LINES: [number, number, number][] = [
  [0, 1, 2], // Top row
  [3, 4, 5], // Middle row
  [6, 7, 8], // Bottom row
  [0, 3, 6], // Left column
  [1, 4, 7], // Middle column
  [2, 5, 8], // Right column
  [0, 4, 8], // Main diagonal
  [2, 4, 6], // Anti-diagonal
];

export function createEmptyBoard(): BoardState {
  return Array<null>(9).fill(null);
}

export function checkWinner(board: BoardState): WinResult | null {
  for (const line of WINNING_LINES) {
    const [a, b, c] = line;
    const value = board[a];
    if (value && value === board[b] && value === board[c]) {
      return { winner: value, line };
    }
  }
  return null;
}

export function getAvailableMoves(board: BoardState): number[] {
  const moves: number[] = [];
  for (let i = 0; i < board.length; i++) {
    if (board[i] === null) moves.push(i);
  }
  return moves;
}

export function isBoardFull(board: BoardState): boolean {
  return board.every((cell) => cell !== null);
}

function findImmediateWinningMove(board: BoardState, player: Player): number | null {
  const available = getAvailableMoves(board);
  for (const idx of available) {
    const next = [...board];
    next[idx] = player;
    if (checkWinner(next)?.winner === player) {
      return idx;
    }
  }
  return null;
}

function minimax(
  board: BoardState,
  depth: number,
  isMaximizing: boolean,
  aiPlayer: Player,
  humanPlayer: Player,
  alpha: number,
  beta: number
): number {
  const result = checkWinner(board);
  if (result) {
    return result.winner === aiPlayer ? 10 - depth : depth - 10;
  }
  if (isBoardFull(board)) {
    return 0;
  }

  const available = getAvailableMoves(board);

  if (isMaximizing) {
    let best = -Infinity;
    for (const idx of available) {
      board[idx] = aiPlayer;
      const score = minimax(board, depth + 1, false, aiPlayer, humanPlayer, alpha, beta);
      board[idx] = null;
      best = Math.max(best, score);
      alpha = Math.max(alpha, best);
      if (beta <= alpha) break;
    }
    return best;
  } else {
    let best = Infinity;
    for (const idx of available) {
      board[idx] = humanPlayer;
      const score = minimax(board, depth + 1, true, aiPlayer, humanPlayer, alpha, beta);
      board[idx] = null;
      best = Math.min(best, score);
      beta = Math.min(beta, best);
      if (beta <= alpha) break;
    }
    return best;
  }
}

function getOptimalMove(board: BoardState, aiPlayer: Player): number {
  const available = getAvailableMoves(board);
  if (available.length === 0) return -1;

  // Opening move variety on an empty board (center or corners are optimal)
  if (available.length === 9) {
    const openings = [0, 2, 4, 6, 8];
    return openings[Math.floor(Math.random() * openings.length)];
  }

  const humanPlayer: Player = aiPlayer === 'X' ? 'O' : 'X';
  const working = [...board];

  let bestScore = -Infinity;
  let bestMoves: number[] = [];

  for (const idx of available) {
    working[idx] = aiPlayer;
    const score = minimax(working, 0, false, aiPlayer, humanPlayer, -Infinity, Infinity);
    working[idx] = null;

    if (score > bestScore) {
      bestScore = score;
      bestMoves = [idx];
    } else if (score === bestScore) {
      bestMoves.push(idx);
    }
  }

  return bestMoves[Math.floor(Math.random() * bestMoves.length)];
}

export function computeComputerMove(
  board: BoardState,
  aiPlayer: Player,
  difficulty: Difficulty
): number {
  const available = getAvailableMoves(board);
  if (available.length === 0) return -1;

  const humanPlayer: Player = aiPlayer === 'X' ? 'O' : 'X';

  if (difficulty === 'unbeatable') {
    return getOptimalMove(board, aiPlayer);
  }

  if (difficulty === 'tactical') {
    // Always take an immediate win or block an immediate loss
    const winMove = findImmediateWinningMove(board, aiPlayer);
    if (winMove !== null) return winMove;

    const blockMove = findImmediateWinningMove(board, humanPlayer);
    if (blockMove !== null && Math.random() < 0.88) return blockMove;

    // 70% optimal play, 30% positional/random play
    if (Math.random() < 0.7) {
      return getOptimalMove(board, aiPlayer);
    }
    return available[Math.floor(Math.random() * available.length)];
  }

  // Casual mode: occasionally wins/blocks, otherwise playful moves
  const winMove = findImmediateWinningMove(board, aiPlayer);
  if (winMove !== null && Math.random() < 0.65) return winMove;

  const blockMove = findImmediateWinningMove(board, humanPlayer);
  if (blockMove !== null && Math.random() < 0.4) return blockMove;

  return available[Math.floor(Math.random() * available.length)];
}
