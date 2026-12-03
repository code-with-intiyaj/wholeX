import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { ArrowLeft, RotateCcw, Volume2, VolumeX, X as CloseIcon } from 'lucide-react';
import { GameBoard } from './components/GameBoard';
import { ModeControls } from './components/ModeControls';
import { ModeSelectScreen } from './components/ModeSelectScreen';
import { ScoreHud } from './components/ScoreHud';
import type {
  BoardState,
  Difficulty,
  GameMode,
  Player,
  RoundHistoryItem,
  ScoreBoard,
} from './types/game';
import {
  checkWinner,
  computeComputerMove,
  createEmptyBoard,
  isBoardFull,
} from './utils/gameLogic';
import {
  playDrawSound,
  playMoveSound,
  playUiClickSound,
  playWinSound,
} from './utils/sound';

const STORAGE_KEY = 'wholex_session_v1';
const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

interface SavedPreferences {
  mode: GameMode;
  difficulty: Difficulty;
  humanSide: Player;
  pvpStarter: Player | 'alternate';
  soundEnabled: boolean;
  scoresByMode: Record<GameMode, ScoreBoard>;
}

const DEFAULT_PREFS: SavedPreferences = {
  mode: 'computer',
  difficulty: 'tactical',
  humanSide: 'X',
  pvpStarter: 'alternate',
  soundEnabled: true,
  scoresByMode: {
    computer: { X: 0, O: 0, draws: 0 },
    pvp: { X: 0, O: 0, draws: 0 },
  },
};

function loadPreferences(): SavedPreferences {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PREFS;
    const parsed = JSON.parse(raw) as Partial<SavedPreferences>;
    return {
      mode: parsed.mode === 'pvp' ? 'pvp' : 'computer',
      difficulty:
        parsed.difficulty === 'casual' ||
        parsed.difficulty === 'tactical' ||
        parsed.difficulty === 'unbeatable'
          ? parsed.difficulty
          : 'tactical',
      humanSide: parsed.humanSide === 'O' ? 'O' : 'X',
      pvpStarter:
        parsed.pvpStarter === 'X' ||
        parsed.pvpStarter === 'O' ||
        parsed.pvpStarter === 'alternate'
          ? parsed.pvpStarter
          : 'alternate',
      soundEnabled: typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : true,
      scoresByMode: {
        computer: parsed.scoresByMode?.computer ?? { X: 0, O: 0, draws: 0 },
        pvp: parsed.scoresByMode?.pvp ?? { X: 0, O: 0, draws: 0 },
      },
    };
  } catch {
    return DEFAULT_PREFS;
  }
}

export default function App() {
  const initialPrefs = useMemo(() => loadPreferences(), []);

  const [screen, setScreen] = useState<'menu' | 'playing'>('menu');
  const [mode, setMode] = useState<GameMode>(initialPrefs.mode);
  const [difficulty, setDifficulty] = useState<Difficulty>(initialPrefs.difficulty);
  const [humanSide, setHumanSide] = useState<Player>(initialPrefs.humanSide);
  const [pvpStarter, setPvpStarter] = useState<Player | 'alternate'>(initialPrefs.pvpStarter);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(initialPrefs.soundEnabled);
  const [scoresByMode, setScoresByMode] = useState<Record<GameMode, ScoreBoard>>(
    initialPrefs.scoresByMode
  );

  const [board, setBoard] = useState<BoardState>(() => createEmptyBoard());
  const [startingPlayer, setStartingPlayer] = useState<Player>('X');
  const [currentTurn, setCurrentTurn] = useState<Player>('X');
  const [lastMoveIndex, setLastMoveIndex] = useState<number | null>(null);
  const [transitionCount, setTransitionCount] = useState<number>(0);
  const [roundCounter, setRoundCounter] = useState<number>(1);
  const [history, setHistory] = useState<RoundHistoryItem[]>([]);
  const [showRulesModal, setShowRulesModal] = useState<boolean>(false);

  const boardRef = useRef<BoardState>(board);
  boardRef.current = board;

  const aiTimeoutRef = useRef<number | null>(null);

  const winResult = useMemo(() => checkWinner(board), [board]);
  const isDraw = useMemo(() => !winResult && isBoardFull(board), [board, winResult]);
  const isRoundOver = Boolean(winResult || isDraw);
  const hasMoves = useMemo(() => board.some((cell) => cell !== null), [board]);

  const aiSide: Player = humanSide === 'X' ? 'O' : 'X';
  const isComputerTurn =
    screen === 'playing' && mode === 'computer' && !isRoundOver && currentTurn === aiSide;

  useEffect(() => {
    try {
      const payload: SavedPreferences = {
        mode,
        difficulty,
        humanSide,
        pvpStarter,
        soundEnabled,
        scoresByMode,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  }, [mode, difficulty, humanSide, pvpStarter, soundEnabled, scoresByMode]);

  const clearPendingAi = useCallback(() => {
    if (aiTimeoutRef.current !== null) {
      window.clearTimeout(aiTimeoutRef.current);
      aiTimeoutRef.current = null;
    }
  }, []);

  const applyMove = useCallback(
    (index: number, player: Player) => {
      const prev = boardRef.current;
      if (prev[index] !== null || checkWinner(prev) || isBoardFull(prev)) {
        return;
      }

      const next = [...prev];
      next[index] = player;
      boardRef.current = next;
      setBoard(next);
      setLastMoveIndex(index);

      const nextWin = checkWinner(next);
      const nextDraw = !nextWin && isBoardFull(next);

      if (nextWin) {
        playWinSound(soundEnabled);
        setScoresByMode((prevScores) => ({
          ...prevScores,
          [mode]: {
            ...prevScores[mode],
            [nextWin.winner]: prevScores[mode][nextWin.winner] + 1,
          },
        }));
        setHistory((prevHist) => [
          {
            id: `${Date.now()}-${Math.random()}`,
            roundNumber: roundCounter,
            mode,
            difficulty: mode === 'computer' ? difficulty : undefined,
            winner: nextWin.winner,
            moves: next.filter(Boolean).length,
          },
          ...prevHist.slice(0, 3),
        ]);
      } else if (nextDraw) {
        playDrawSound(soundEnabled);
        setScoresByMode((prevScores) => ({
          ...prevScores,
          [mode]: {
            ...prevScores[mode],
            draws: prevScores[mode].draws + 1,
          },
        }));
        setHistory((prevHist) => [
          {
            id: `${Date.now()}-${Math.random()}`,
            roundNumber: roundCounter,
            mode,
            difficulty: mode === 'computer' ? difficulty : undefined,
            winner: 'draw',
            moves: 9,
          },
          ...prevHist.slice(0, 3),
        ]);
      } else {
        playMoveSound(player, soundEnabled);
        setCurrentTurn(player === 'X' ? 'O' : 'X');
      }
    },
    [difficulty, mode, roundCounter, soundEnabled]
  );

  useEffect(() => {
    if (!isComputerTurn) return;

    clearPendingAi();
    const delay = board.every((c) => c === null) ? 380 : 450;
    aiTimeoutRef.current = window.setTimeout(() => {
      const moveIdx = computeComputerMove(board, aiSide, difficulty);
      if (moveIdx >= 0) {
        applyMove(moveIdx, aiSide);
      }
      aiTimeoutRef.current = null;
    }, delay);

    return () => clearPendingAi();
  }, [aiSide, applyMove, board, clearPendingAi, difficulty, isComputerTurn]);

  const startFreshBoard = useCallback(
    (nextMode: GameMode = mode, nextStarter?: Player, incrementRound = false) => {
      clearPendingAi();
      let starter: Player = 'X';
      if (nextStarter) {
        starter = nextStarter;
      } else if (nextMode === 'pvp') {
        if (pvpStarter === 'alternate') {
          starter = startingPlayer === 'X' ? 'O' : 'X';
        } else {
          starter = pvpStarter;
        }
      } else {
        starter = 'X';
      }

      const empty = createEmptyBoard();
      boardRef.current = empty;
      setBoard(empty);
      setStartingPlayer(starter);
      setCurrentTurn(starter);
      setLastMoveIndex(null);
      setTransitionCount((c) => c + 1);
      if (incrementRound) {
        setRoundCounter((r) => r + 1);
      }
    },
    [clearPendingAi, mode, pvpStarter, startingPlayer]
  );

  const handleStartFromMenu = useCallback(
    (selectedMode: GameMode) => {
      playUiClickSound(soundEnabled);
      setMode(selectedMode);
      const nextStarter =
        selectedMode === 'pvp' && pvpStarter !== 'alternate' ? pvpStarter : 'X';
      startFreshBoard(selectedMode, nextStarter, false);
      setScreen('playing');
    },
    [pvpStarter, soundEnabled, startFreshBoard]
  );

  const handleReturnToMenu = useCallback(() => {
    playUiClickSound(soundEnabled);
    clearPendingAi();
    setScreen('menu');
  }, [clearPendingAi, soundEnabled]);

  const handleCellClick = useCallback(
    (index: number) => {
      if (screen !== 'playing' || isRoundOver || isComputerTurn) return;
      if (board[index] !== null) return;
      applyMove(index, currentTurn);
    },
    [applyMove, board, currentTurn, isComputerTurn, isRoundOver, screen]
  );

  const handleModeChange = useCallback(
    (nextMode: GameMode) => {
      if (nextMode === mode) return;
      playUiClickSound(soundEnabled);
      setMode(nextMode);
      const nextStarter =
        nextMode === 'pvp' && pvpStarter !== 'alternate' ? pvpStarter : 'X';
      startFreshBoard(nextMode, nextStarter, false);
    },
    [mode, pvpStarter, soundEnabled, startFreshBoard]
  );

  const handleDifficultyChange = useCallback(
    (nextDifficulty: Difficulty) => {
      if (nextDifficulty === difficulty) return;
      playUiClickSound(soundEnabled);
      setDifficulty(nextDifficulty);
      if (screen === 'playing') {
        startFreshBoard('computer', 'X', false);
      }
    },
    [difficulty, screen, soundEnabled, startFreshBoard]
  );

  const handleHumanSideChange = useCallback(
    (nextSide: Player) => {
      if (nextSide === humanSide) return;
      playUiClickSound(soundEnabled);
      setHumanSide(nextSide);
      if (screen === 'playing') {
        startFreshBoard('computer', 'X', false);
      }
    },
    [humanSide, screen, soundEnabled, startFreshBoard]
  );

  const handlePvpStarterChange = useCallback(
    (nextStarter: Player | 'alternate') => {
      if (nextStarter === pvpStarter) return;
      playUiClickSound(soundEnabled);
      setPvpStarter(nextStarter);
      if (screen === 'playing') {
        startFreshBoard('pvp', nextStarter === 'alternate' ? 'X' : nextStarter, false);
      }
    },
    [pvpStarter, screen, soundEnabled, startFreshBoard]
  );

  const handleNewRound = useCallback(() => {
    playUiClickSound(soundEnabled);
    startFreshBoard(mode, undefined, isRoundOver);
  }, [isRoundOver, mode, soundEnabled, startFreshBoard]);

  const handleResetScores = useCallback(() => {
    playUiClickSound(soundEnabled);
    setScoresByMode((prev) => ({
      ...prev,
      [mode]: { X: 0, O: 0, draws: 0 },
    }));
    setHistory((prev) => prev.filter((item) => item.mode !== mode));
    startFreshBoard(mode, mode === 'pvp' && pvpStarter !== 'alternate' ? pvpStarter : 'X', false);
  }, [mode, pvpStarter, soundEnabled, startFreshBoard]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (showRulesModal) {
        if (e.key === 'Escape') setShowRulesModal(false);
        return;
      }
      if (screen !== 'playing') return;

      if (e.key >= '1' && e.key <= '9') {
        const idx = Number(e.key) - 1;
        handleCellClick(idx);
      } else if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        handleNewRound();
      } else if (e.key === 'm' || e.key === 'M') {
        e.preventDefault();
        handleModeChange(mode === 'computer' ? 'pvp' : 'computer');
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleCellClick, handleModeChange, handleNewRound, mode, screen, showRulesModal]);

  const currentScores = scoresByMode[mode];
  const boardTransitionKey = `${mode}-${difficulty}-${humanSide}-${transitionCount}`;

  return (
    <MotionConfig reducedMotion="user">
      <div className="h-dvh max-h-dvh overflow-hidden bg-[#08090D] text-[#F4F4F5] flex flex-col">
        {/* Ambient radial highlight */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(56,189,248,0.06),transparent_48%)]"
        />

        {/* Top Bar Contract: 3 zones */}
        <header className="relative z-10 shrink-0 w-full border-b border-white/[0.06]">
          <div className="max-w-5xl mx-auto px-5 sm:px-8 py-3 flex items-center justify-between gap-8">
            <button
              type="button"
              onClick={handleReturnToMenu}
              className="font-display text-lg sm:text-xl font-bold tracking-tight text-[#F4F4F5] whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]/80 rounded"
            >
              wholeX
            </button>

            <nav className="hidden sm:flex items-center gap-6 text-sm text-[#94A3B8]">
              {screen === 'playing' && (
                <button
                  type="button"
                  onClick={handleReturnToMenu}
                  className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#F4F4F5]"
                >
                  <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Change Mode</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setShowRulesModal(true)}
                className="whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#F4F4F5]"
              >
                Controls
              </button>
            </nav>

            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => {
                  const next = !soundEnabled;
                  setSoundEnabled(next);
                  if (next) playUiClickSound(true);
                }}
                aria-label={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium text-[#CBD5E1] bg-[#101218] hover:bg-[#161922] border border-white/[0.08] whitespace-nowrap shrink-0 transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]/80"
              >
                {soundEnabled ? (
                  <Volume2 className="w-3.5 h-3.5 text-[#38BDF8] shrink-0" aria-hidden="true" />
                ) : (
                  <VolumeX className="w-3.5 h-3.5 text-[#94A3B8] shrink-0" aria-hidden="true" />
                )}
                <span>{soundEnabled ? 'Sound On' : 'Muted'}</span>
              </button>
            </div>
          </div>
        </header>

        {/* Main 100vh Viewport Area */}
        <main className="relative z-10 flex-1 min-h-0 w-full max-w-5xl mx-auto px-4 sm:px-8 py-3 sm:py-5 flex items-center justify-center overflow-hidden">
          <AnimatePresence mode="wait">
            {screen === 'menu' ? (
              <ModeSelectScreen
                key="mode-menu"
                defaultDifficulty={difficulty}
                defaultHumanSide={humanSide}
                defaultPvpStarter={pvpStarter}
                onDifficultyChange={handleDifficultyChange}
                onHumanSideChange={handleHumanSideChange}
                onPvpStarterChange={handlePvpStarterChange}
                onStartGame={handleStartFromMenu}
              />
            ) : (
              <motion.div
                key="game-arena"
                initial={{ opacity: 0, y: 12, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -12, scale: 0.98 }}
                transition={{ duration: 0.24, ease: EASE_OUT_EXPO }}
                className="w-full grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center"
              >
                {/* Primary Focal Anchor: Score HUD + 3x3 Animated Board */}
                <section
                  aria-label="Game Arena"
                  className="lg:col-span-7 flex flex-col items-center justify-center"
                >
                  <ScoreHud
                    mode={mode}
                    humanSide={humanSide}
                    currentTurn={currentTurn}
                    scores={currentScores}
                    winResult={winResult}
                    isDraw={isDraw}
                    isComputerThinking={isComputerTurn}
                  />

                  <div className="w-full mt-2">
                    <GameBoard
                      board={board}
                      boardTransitionKey={boardTransitionKey}
                      currentTurn={currentTurn}
                      isInteractive={!isRoundOver && !isComputerTurn}
                      winResult={winResult}
                      isDraw={isDraw}
                      lastMoveIndex={lastMoveIndex}
                      onCellClick={handleCellClick}
                    />
                  </div>

                  {/* Compact action bar beneath board */}
                  <div className="w-full max-w-[min(336px,42dvh)] sm:max-w-[min(384px,48dvh)] lg:max-w-[404px] mt-3 flex flex-col items-center gap-2">
                    <div className="w-full flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handleReturnToMenu}
                        className="lg:hidden inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-[#101218] hover:bg-[#161922] border border-white/[0.08] text-xs font-medium text-[#CBD5E1] whitespace-nowrap shrink-0 transition-colors duration-150"
                      >
                        <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Mode</span>
                      </button>

                      <button
                        type="button"
                        onClick={handleNewRound}
                        className={`flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-sm font-semibold whitespace-nowrap transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] ${
                          isRoundOver
                            ? 'bg-[#38BDF8] hover:bg-[#7DD3FC] text-[#08090D] shadow-[0_10px_28px_-8px_rgba(56,189,248,0.5)]'
                            : 'bg-[#151822] hover:bg-[#1D2230] text-[#F4F4F5] border border-white/[0.08]'
                        }`}
                      >
                        <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>
                          {isRoundOver ? 'Play Again' : hasMoves ? 'Restart Round' : 'Clear Board'}
                        </span>
                      </button>
                    </div>

                    <p className="hidden sm:block text-[11px] text-[#64748B] text-center">
                      Keys 1–9 place · R restart · M switch mode
                    </p>
                  </div>
                </section>

                {/* Desktop Side Control & Match Log Column */}
                <aside
                  aria-label="Match Controls"
                  className="hidden lg:block lg:col-span-5 rounded-2xl bg-[#101218] border border-white/[0.08] p-5 space-y-5"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h1 className="font-display text-lg font-semibold text-[#F4F4F5] tracking-tight">
                        Match Setup
                      </h1>
                      <p className="text-xs text-[#94A3B8] mt-0.5">
                        Adjust opponent or switch modes anytime.
                      </p>
                    </div>
                  </div>

                  <ModeControls
                    mode={mode}
                    difficulty={difficulty}
                    humanSide={humanSide}
                    pvpStarter={pvpStarter}
                    isRoundOver={isRoundOver}
                    hasMoves={hasMoves}
                    onModeChange={handleModeChange}
                    onDifficultyChange={handleDifficultyChange}
                    onHumanSideChange={handleHumanSideChange}
                    onPvpStarterChange={handlePvpStarterChange}
                    onNewRound={handleNewRound}
                    onResetScores={handleResetScores}
                  />

                  <div className="pt-3 border-t border-white/[0.07]">
                    <h2 className="text-xs font-medium text-[#94A3B8] mb-2">
                      Recent Rounds
                    </h2>

                    {history.length === 0 ? (
                      <p className="text-xs text-[#64748B]">
                        Completed rounds will appear here.
                      </p>
                    ) : (
                      <ul className="space-y-1.5">
                        {history.map((item) => (
                          <li
                            key={item.id}
                            className="flex items-center justify-between text-xs text-[#CBD5E1] py-0.5"
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <span className="font-mono tabular-nums text-[#64748B]">
                                #{item.roundNumber}
                              </span>
                              <span aria-hidden="true" className="text-[#475569]">
                                ·
                              </span>
                              <span className="truncate">
                                {item.winner === 'draw' ? (
                                  'Draw'
                                ) : (
                                  <>
                                    <span
                                      className={
                                        item.winner === 'X'
                                          ? 'text-[#38BDF8] font-medium'
                                          : 'text-[#F59E0B] font-medium'
                                      }
                                    >
                                      {item.winner}
                                    </span>{' '}
                                    won
                                  </>
                                )}
                              </span>
                            </div>
                            <div className="flex items-center gap-2 text-[#64748B] shrink-0">
                              <span>
                                {item.mode === 'computer' ? `AI (${item.difficulty})` : 'PvP'}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono tabular-nums">{item.moves} moves</span>
                            </div>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </aside>
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        {/* Controls & Rules Modal (user-triggered only) */}
        <AnimatePresence>
          {showRulesModal && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16 }}
              onClick={() => setShowRulesModal(false)}
              className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4"
            >
              <motion.div
                role="dialog"
                aria-modal="true"
                aria-labelledby="controls-modal-title"
                initial={{ opacity: 0, scale: 0.96, y: 8 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96, y: 8 }}
                transition={{ duration: 0.18, ease: EASE_OUT_EXPO }}
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-md rounded-2xl bg-[#101218] border border-white/[0.1] p-6 shadow-2xl"
              >
                <div className="flex items-center justify-between mb-4">
                  <h2
                    id="controls-modal-title"
                    className="font-display text-lg font-semibold text-[#F4F4F5]"
                  >
                    Controls & Rules
                  </h2>
                  <button
                    type="button"
                    onClick={() => setShowRulesModal(false)}
                    aria-label="Close controls dialog"
                    className="p-1.5 rounded-lg text-[#94A3B8] hover:text-[#F4F4F5] hover:bg-white/[0.06] transition-colors"
                  >
                    <CloseIcon className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-4 text-sm text-[#CBD5E1] leading-relaxed">
                  <p>
                    Align three matching marks horizontally, vertically, or diagonally before your
                    opponent does.
                  </p>
                  <div className="border-t border-white/[0.07] pt-3 space-y-2 text-xs text-[#94A3B8]">
                    <div className="flex justify-between">
                      <span>Place mark in cell 1–9</span>
                      <span className="font-mono text-[#F4F4F5]">1 – 9</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Navigate cells</span>
                      <span className="font-mono text-[#F4F4F5]">Arrow Keys</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Start new round</span>
                      <span className="font-mono text-[#F4F4F5]">R</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Switch game mode</span>
                      <span className="font-mono text-[#F4F4F5]">M</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
