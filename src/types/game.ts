export type Player = 'X' | 'O';
export type CellValue = Player | null;
export type BoardState = CellValue[];

export type GameMode = 'computer' | 'pvp';
export type Difficulty = 'casual' | 'tactical' | 'unbeatable';
export type GameStatus = 'PLAYING' | 'ROUND_OVER';

export interface WinResult {
  winner: Player;
  line: [number, number, number];
}

export interface ScoreBoard {
  X: number;
  O: number;
  draws: number;
}

export interface RoundHistoryItem {
  id: string;
  roundNumber: number;
  mode: GameMode;
  difficulty?: Difficulty;
  winner: Player | 'draw';
  moves: number;
}
