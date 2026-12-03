import { AnimatePresence, motion } from 'motion/react';
import type { GameMode, Player, ScoreBoard, WinResult } from '../types/game';

interface ScoreHudProps {
  mode: GameMode;
  humanSide: Player;
  currentTurn: Player;
  scores: ScoreBoard;
  winResult: WinResult | null;
  isDraw: boolean;
  isComputerThinking: boolean;
}

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

function AnimatedScoreValue({ value, colorClass }: { value: number; colorClass: string }) {
  return (
    <div className="relative h-8 overflow-hidden flex items-center justify-center">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={value}
          initial={{ y: 12, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -12, opacity: 0 }}
          transition={{ duration: 0.18, ease: EASE_OUT_EXPO }}
          className={`font-mono tabular-nums text-2xl font-semibold leading-none ${colorClass}`}
        >
          {value}
        </motion.span>
      </AnimatePresence>
    </div>
  );
}

export function ScoreHud({
  mode,
  humanSide,
  currentTurn,
  scores,
  winResult,
  isDraw,
  isComputerThinking,
}: ScoreHudProps) {
  const isRoundOver = Boolean(winResult || isDraw);

  const xLabel =
    mode === 'computer'
      ? humanSide === 'X'
        ? 'You'
        : 'Computer'
      : 'Player 1';

  const oLabel =
    mode === 'computer'
      ? humanSide === 'O'
        ? 'You'
        : 'Computer'
      : 'Player 2';

  const isXActive = !isRoundOver && currentTurn === 'X';
  const isOActive = !isRoundOver && currentTurn === 'O';
  const isXWinner = winResult?.winner === 'X';
  const isOWinner = winResult?.winner === 'O';

  return (
    <div className="w-full max-w-[404px] mx-auto">
      <div className="grid grid-cols-3 gap-2 sm:gap-2.5">
        {/* Player X Card */}
        <div
          className={`relative rounded-xl border px-2.5 py-2 text-center transition-colors duration-200 ${
            isXWinner
              ? 'bg-[#38BDF8]/[0.1] border-[#38BDF8]/40'
              : isXActive
                ? 'bg-[#151821] border-[#38BDF8]/30'
                : 'bg-[#101218] border-white/[0.07]'
          }`}
        >
          <div className="flex items-center justify-center gap-1.5 text-xs font-medium text-[#94A3B8] mb-0.5 whitespace-nowrap">
            <span className="font-display font-bold text-[#38BDF8]">X</span>
            <span aria-hidden="true">·</span>
            <span className="truncate">{xLabel}</span>
          </div>
          <AnimatedScoreValue value={scores.X} colorClass="text-[#F4F4F5]" />
          {isXActive && (
            <motion.div
              layoutId="activeTurnBar"
              transition={{ duration: 0.22, ease: EASE_OUT_EXPO }}
              className="absolute bottom-0 left-3 right-3 h-[2px] rounded-full bg-[#38BDF8]"
            />
          )}
        </div>

        {/* Draws Card */}
        <div
          className={`relative rounded-xl border px-2.5 py-2 text-center transition-colors duration-200 ${
            isDraw
              ? 'bg-white/[0.06] border-white/25'
              : 'bg-[#101218] border-white/[0.07]'
          }`}
        >
          <div className="text-xs font-medium text-[#94A3B8] mb-0.5 whitespace-nowrap">
            Draws
          </div>
          <AnimatedScoreValue value={scores.draws} colorClass="text-[#CBD5E1]" />
        </div>

        {/* Player O Card */}
        <div
          className={`relative rounded-xl border px-2.5 py-2 text-center transition-colors duration-200 ${
            isOWinner
              ? 'bg-[#F59E0B]/[0.1] border-[#F59E0B]/40'
              : isOActive
                ? 'bg-[#151821] border-[#F59E0B]/30'
                : 'bg-[#101218] border-white/[0.07]'
          }`}
        >
          <div className="flex items-center justify-center gap-1.5 text-xs font-medium text-[#94A3B8] mb-0.5 whitespace-nowrap">
            <span className="font-display font-bold text-[#F59E0B]">O</span>
            <span aria-hidden="true">·</span>
            <span className="truncate">{oLabel}</span>
          </div>
          <AnimatedScoreValue value={scores.O} colorClass="text-[#F4F4F5]" />
          {isOActive && (
            <motion.div
              layoutId="activeTurnBar"
              transition={{ duration: 0.22, ease: EASE_OUT_EXPO }}
              className="absolute bottom-0 left-3 right-3 h-[2px] rounded-full bg-[#F59E0B]"
            />
          )}
        </div>
      </div>

      {/* Turn / Outcome Status Strip */}
      <div className="mt-2 h-6 flex items-center justify-center">
        <AnimatePresence mode="wait">
          {winResult ? (
            <motion.p
              key={`win-${winResult.winner}`}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18, ease: EASE_OUT_EXPO }}
              className="text-sm font-medium text-[#F4F4F5]"
            >
              <span
                className={
                  winResult.winner === 'X' ? 'text-[#38BDF8] font-semibold' : 'text-[#F59E0B] font-semibold'
                }
              >
                {winResult.winner === 'X' ? xLabel : oLabel} ({winResult.winner})
              </span>{' '}
              wins this round
            </motion.p>
          ) : isDraw ? (
            <motion.p
              key="draw"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18, ease: EASE_OUT_EXPO }}
              className="text-sm font-medium text-[#CBD5E1]"
            >
              Round ended in a draw
            </motion.p>
          ) : isComputerThinking ? (
            <motion.p
              key="thinking"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18, ease: EASE_OUT_EXPO }}
              className="text-sm text-[#94A3B8]"
            >
              Computer is thinking...
            </motion.p>
          ) : (
            <motion.p
              key={`turn-${currentTurn}`}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18, ease: EASE_OUT_EXPO }}
              className="text-sm text-[#94A3B8]"
            >
              Turn:{' '}
              <span
                className={
                  currentTurn === 'X' ? 'text-[#38BDF8] font-medium' : 'text-[#F59E0B] font-medium'
                }
              >
                {currentTurn === 'X' ? xLabel : oLabel} ({currentTurn})
              </span>
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
