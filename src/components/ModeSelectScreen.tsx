import { motion } from 'motion/react';
import { ArrowRight, Bot, Users } from 'lucide-react';
import type { Difficulty, GameMode, Player } from '../types/game';

interface ModeSelectScreenProps {
  defaultDifficulty: Difficulty;
  defaultHumanSide: Player;
  defaultPvpStarter: Player | 'alternate';
  onDifficultyChange: (difficulty: Difficulty) => void;
  onHumanSideChange: (side: Player) => void;
  onPvpStarterChange: (starter: Player | 'alternate') => void;
  onStartGame: (mode: GameMode) => void;
}

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

const DIFFICULTIES: { value: Difficulty; label: string }[] = [
  { value: 'casual', label: 'Casual' },
  { value: 'tactical', label: 'Tactical' },
  { value: 'unbeatable', label: 'Unbeatable' },
];

export function ModeSelectScreen({
  defaultDifficulty,
  defaultHumanSide,
  defaultPvpStarter,
  onDifficultyChange,
  onHumanSideChange,
  onPvpStarterChange,
  onStartGame,
}: ModeSelectScreenProps) {
  return (
    <motion.div
      key="mode-select-screen"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12, scale: 0.98 }}
      transition={{ duration: 0.24, ease: EASE_OUT_EXPO }}
      className="w-full max-w-3xl max-h-full overflow-y-auto sm:overflow-visible mx-auto px-1 sm:px-6 py-1 flex flex-col items-center justify-center"
    >
      <div className="text-center mb-3.5 sm:mb-7 shrink-0">
        <h1 className="font-display text-xl sm:text-4xl font-bold tracking-tight text-[#F4F4F5] text-balance">
          Choose how you want to play
        </h1>
        <p className="mt-1 text-xs sm:text-sm text-[#94A3B8]">
          Select a game mode below to start playing.
        </p>
      </div>

      <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-5">
        {/* Mode 1: vs Computer */}
        <motion.div
          whileHover={{ y: -2 }}
          transition={{ duration: 0.16, ease: EASE_OUT_EXPO }}
          onClick={() => onStartGame('computer')}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onStartGame('computer');
            }
          }}
          aria-label="Start game versus Computer"
          className="group cursor-pointer rounded-2xl bg-[#101218] border border-white/[0.08] hover:border-[#38BDF8]/45 p-3.5 sm:p-6 flex flex-col justify-between transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]/80"
        >
          <div>
            <div className="flex items-center justify-between mb-2 sm:mb-3">
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[#38BDF8]/10 border border-[#38BDF8]/25 flex items-center justify-center text-[#38BDF8]">
                <Bot className="w-4 h-4 sm:w-5 sm:h-5" aria-hidden="true" />
              </div>
              <ArrowRight
                className="w-4 h-4 text-[#64748B] group-hover:text-[#38BDF8] group-hover:translate-x-0.5 transition-all duration-150"
                aria-hidden="true"
              />
            </div>

            <h2 className="font-display text-base sm:text-xl font-semibold text-[#F4F4F5]">
              vs Computer
            </h2>
            <p className="mt-0.5 text-xs text-[#94A3B8] leading-relaxed">
              Test your strategy against an adaptive AI opponent.
            </p>

            {/* Quick Pre-Match Options */}
            <div
              className="mt-2.5 sm:mt-4 space-y-2"
              onClick={(e) => e.stopPropagation()}
              onKeyDown={(e) => e.stopPropagation()}
            >
              <div>
                <span className="block text-[11px] font-medium text-[#64748B] mb-1">
                  Difficulty
                </span>
                <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-[#08090D] border border-white/[0.06]">
                  {DIFFICULTIES.map((item) => {
                    const active = defaultDifficulty === item.value;
                    return (
                      <button
                        key={item.value}
                        type="button"
                        onClick={() => onDifficultyChange(item.value)}
                        className={`py-1 sm:py-1.5 px-2 rounded-md text-xs font-medium whitespace-nowrap transition-colors duration-150 ${
                          active
                            ? 'bg-[#1A1E29] text-[#F4F4F5] border border-white/[0.08]'
                            : 'text-[#94A3B8] hover:text-[#CBD5E1]'
                        }`}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <span className="block text-[11px] font-medium text-[#64748B] mb-1">
                  Your Side
                </span>
                <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-[#08090D] border border-white/[0.06]">
                  <button
                    type="button"
                    onClick={() => onHumanSideChange('X')}
                    className={`py-1 sm:py-1.5 px-2 rounded-md text-xs font-medium whitespace-nowrap transition-colors duration-150 ${
                      defaultHumanSide === 'X'
                        ? 'bg-[#1A1E29] text-[#38BDF8] border border-[#38BDF8]/25'
                        : 'text-[#94A3B8] hover:text-[#CBD5E1]'
                    }`}
                  >
                    Play as X
                  </button>
                  <button
                    type="button"
                    onClick={() => onHumanSideChange('O')}
                    className={`py-1 sm:py-1.5 px-2 rounded-md text-xs font-medium whitespace-nowrap transition-colors duration-150 ${
                      defaultHumanSide === 'O'
                        ? 'bg-[#1A1E29] text-[#F59E0B] border border-[#F59E0B]/25'
                        : 'text-[#94A3B8] hover:text-[#CBD5E1]'
                    }`}
                  >
                    Play as O
                  </button>
                </div>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onStartGame('computer');
            }}
            className="mt-3 sm:mt-4 w-full py-2 sm:py-2.5 px-4 rounded-xl bg-[#38BDF8] hover:bg-[#7DD3FC] text-[#08090D] text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors duration-150"
          >
            Start vs Computer
          </button>
        </motion.div>

        {/* Mode 2: Player vs Player */}
        <motion.div
          whileHover={{ y: -2 }}
          transition={{ duration: 0.16, ease: EASE_OUT_EXPO }}
          onClick={() => onStartGame('pvp')}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onStartGame('pvp');
            }
          }}
          aria-label="Start Player versus Player game"
          className="group cursor-pointer rounded-2xl bg-[#101218] border border-white/[0.08] hover:border-[#F59E0B]/45 p-3.5 sm:p-6 flex flex-col justify-between transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F59E0B]/80"
        >
          <div>
            <div className="flex items-center justify-between mb-2 sm:mb-3">
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[#F59E0B]/10 border border-[#F59E0B]/25 flex items-center justify-center text-[#F59E0B]">
                <Users className="w-4 h-4 sm:w-5 sm:h-5" aria-hidden="true" />
              </div>
              <ArrowRight
                className="w-4 h-4 text-[#64748B] group-hover:text-[#F59E0B] group-hover:translate-x-0.5 transition-all duration-150"
                aria-hidden="true"
              />
            </div>

            <h2 className="font-display text-base sm:text-xl font-semibold text-[#F4F4F5]">
              Player vs Player
            </h2>
            <p className="mt-0.5 text-xs text-[#94A3B8] leading-relaxed">
              Challenge a friend locally on the same browser screen.
            </p>

            {/* Quick Pre-Match Options */}
            <div
              className="mt-2.5 sm:mt-4 space-y-2"
              onClick={(e) => e.stopPropagation()}
              onKeyDown={(e) => e.stopPropagation()}
            >
              <div>
                <span className="block text-[11px] font-medium text-[#64748B] mb-1">
                  First Turn
                </span>
                <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-[#08090D] border border-white/[0.06]">
                  {(
                    [
                      { value: 'X', label: 'X Starts' },
                      { value: 'O', label: 'O Starts' },
                      { value: 'alternate', label: 'Alternate' },
                    ] as const
                  ).map((item) => {
                    const active = defaultPvpStarter === item.value;
                    return (
                      <button
                        key={item.value}
                        type="button"
                        onClick={() => onPvpStarterChange(item.value)}
                        className={`py-1 sm:py-1.5 px-2 rounded-md text-xs font-medium whitespace-nowrap transition-colors duration-150 ${
                          active
                            ? 'bg-[#1A1E29] text-[#F4F4F5] border border-white/[0.08]'
                            : 'text-[#94A3B8] hover:text-[#CBD5E1]'
                        }`}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-lg bg-[#08090D] border border-white/[0.06] px-3 py-1.5 sm:py-2 text-xs text-[#94A3B8] flex items-center justify-between">
                <span>
                  Player 1 <strong className="text-[#38BDF8] font-semibold">X</strong>
                </span>
                <span className="text-[#475569]">vs</span>
                <span>
                  Player 2 <strong className="text-[#F59E0B] font-semibold">O</strong>
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onStartGame('pvp');
            }}
            className="mt-3 sm:mt-4 w-full py-2 sm:py-2.5 px-4 rounded-xl bg-[#1A1E29] hover:bg-[#232836] text-[#F4F4F5] border border-white/[0.1] text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors duration-150"
          >
            Start Player vs Player
          </button>
        </motion.div>
      </div>
    </motion.div>
  );
}
