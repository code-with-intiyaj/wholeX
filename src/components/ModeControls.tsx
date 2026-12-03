import { AnimatePresence, motion } from 'motion/react';
import { Bot, RotateCcw, Users } from 'lucide-react';
import type { Difficulty, GameMode, Player } from '../types/game';

interface ModeControlsProps {
  mode: GameMode;
  difficulty: Difficulty;
  humanSide: Player;
  pvpStarter: Player | 'alternate';
  isRoundOver: boolean;
  hasMoves: boolean;
  onModeChange: (mode: GameMode) => void;
  onDifficultyChange: (difficulty: Difficulty) => void;
  onHumanSideChange: (side: Player) => void;
  onPvpStarterChange: (starter: Player | 'alternate') => void;
  onNewRound: () => void;
  onResetScores: () => void;
}

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

const DIFFICULTIES: { value: Difficulty; label: string }[] = [
  { value: 'casual', label: 'Casual' },
  { value: 'tactical', label: 'Tactical' },
  { value: 'unbeatable', label: 'Unbeatable' },
];

export function ModeControls({
  mode,
  difficulty,
  humanSide,
  pvpStarter,
  isRoundOver,
  hasMoves,
  onModeChange,
  onDifficultyChange,
  onHumanSideChange,
  onPvpStarterChange,
  onNewRound,
  onResetScores,
}: ModeControlsProps) {
  return (
    <div className="space-y-5">
      {/* Mode Switcher */}
      <div>
        <span className="block text-xs font-medium text-[#94A3B8] mb-2">
          Game Mode
        </span>
        <div
          role="tablist"
          aria-label="Select game mode"
          className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#0C0E13] border border-white/[0.07]"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'computer'}
            onClick={() => onModeChange('computer')}
            className={`relative flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]/80 ${
              mode === 'computer' ? 'text-[#F4F4F5]' : 'text-[#94A3B8] hover:text-[#CBD5E1]'
            }`}
          >
            {mode === 'computer' && (
              <motion.span
                layoutId="activeModePill"
                transition={{ duration: 0.2, ease: EASE_OUT_EXPO }}
                className="absolute inset-0 rounded-lg bg-[#1A1E29] border border-white/[0.08]"
              />
            )}
            <Bot className="relative z-10 w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="relative z-10">vs Computer</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={mode === 'pvp'}
            onClick={() => onModeChange('pvp')}
            className={`relative flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]/80 ${
              mode === 'pvp' ? 'text-[#F4F4F5]' : 'text-[#94A3B8] hover:text-[#CBD5E1]'
            }`}
          >
            {mode === 'pvp' && (
              <motion.span
                layoutId="activeModePill"
                transition={{ duration: 0.2, ease: EASE_OUT_EXPO }}
                className="absolute inset-0 rounded-lg bg-[#1A1E29] border border-white/[0.08]"
              />
            )}
            <Users className="relative z-10 w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="relative z-10">Player vs Player</span>
          </button>
        </div>
      </div>

      {/* Mode-specific configuration */}
      <AnimatePresence mode="wait">
        {mode === 'computer' ? (
          <motion.div
            key="computer-options"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18, ease: EASE_OUT_EXPO }}
            className="space-y-4"
          >
            <div>
              <span className="block text-xs font-medium text-[#94A3B8] mb-2">
                Computer Strength
              </span>
              <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#0C0E13] border border-white/[0.07]">
                {DIFFICULTIES.map((item) => {
                  const active = difficulty === item.value;
                  return (
                    <button
                      key={item.value}
                      type="button"
                      onClick={() => onDifficultyChange(item.value)}
                      className={`relative py-2 px-2 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]/80 ${
                        active ? 'text-[#F4F4F5]' : 'text-[#94A3B8] hover:text-[#CBD5E1]'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="activeDifficultyPill"
                          transition={{ duration: 0.2, ease: EASE_OUT_EXPO }}
                          className="absolute inset-0 rounded-lg bg-[#1A1E29] border border-white/[0.08]"
                        />
                      )}
                      <span className="relative z-10">{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <span className="block text-xs font-medium text-[#94A3B8] mb-2">
                Your Mark
              </span>
              <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#0C0E13] border border-white/[0.07]">
                <button
                  type="button"
                  onClick={() => onHumanSideChange('X')}
                  className={`relative py-2 px-3 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]/80 ${
                    humanSide === 'X' ? 'text-[#38BDF8]' : 'text-[#94A3B8] hover:text-[#CBD5E1]'
                  }`}
                >
                  {humanSide === 'X' && (
                    <motion.span
                      layoutId="activeSidePill"
                      transition={{ duration: 0.2, ease: EASE_OUT_EXPO }}
                      className="absolute inset-0 rounded-lg bg-[#1A1E29] border border-[#38BDF8]/25"
                    />
                  )}
                  <span className="relative z-10">Play as X (First)</span>
                </button>

                <button
                  type="button"
                  onClick={() => onHumanSideChange('O')}
                  className={`relative py-2 px-3 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F59E0B]/80 ${
                    humanSide === 'O' ? 'text-[#F59E0B]' : 'text-[#94A3B8] hover:text-[#CBD5E1]'
                  }`}
                >
                  {humanSide === 'O' && (
                    <motion.span
                      layoutId="activeSidePill"
                      transition={{ duration: 0.2, ease: EASE_OUT_EXPO }}
                      className="absolute inset-0 rounded-lg bg-[#1A1E29] border border-[#F59E0B]/25"
                    />
                  )}
                  <span className="relative z-10">Play as O (Second)</span>
                </button>
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="pvp-options"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18, ease: EASE_OUT_EXPO }}
            className="space-y-4"
          >
            <div>
              <span className="block text-xs font-medium text-[#94A3B8] mb-2">
                Round Starter
              </span>
              <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#0C0E13] border border-white/[0.07]">
                {(
                  [
                    { value: 'X', label: 'X Starts' },
                    { value: 'O', label: 'O Starts' },
                    { value: 'alternate', label: 'Alternate' },
                  ] as const
                ).map((item) => {
                  const active = pvpStarter === item.value;
                  return (
                    <button
                      key={item.value}
                      type="button"
                      onClick={() => onPvpStarterChange(item.value)}
                      className={`relative py-2 px-2 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]/80 ${
                        active ? 'text-[#F4F4F5]' : 'text-[#94A3B8] hover:text-[#CBD5E1]'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="activeStarterPill"
                          transition={{ duration: 0.2, ease: EASE_OUT_EXPO }}
                          className="absolute inset-0 rounded-lg bg-[#1A1E29] border border-white/[0.08]"
                        />
                      )}
                      <span className="relative z-10">{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <p className="text-xs leading-relaxed text-[#94A3B8]">
              Pass and play locally on the same screen. Player 1 places{' '}
              <span className="text-[#38BDF8] font-medium">X</span> and Player 2 places{' '}
              <span className="text-[#F59E0B] font-medium">O</span>.
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Primary & Secondary Round Actions */}
      <div className="pt-1 flex items-center gap-2.5">
        <button
          type="button"
          onClick={onNewRound}
          className={`flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap shrink-0 transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]/80 ${
            isRoundOver
              ? 'bg-[#38BDF8] text-[#08090D] hover:bg-[#7DD3FC] shadow-[0_8px_24px_-6px_rgba(56,189,248,0.45)]'
              : 'bg-[#1A1E29] text-[#F4F4F5] border border-white/[0.09] hover:bg-[#232836]'
          }`}
        >
          <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{isRoundOver ? 'Play Again' : hasMoves ? 'Restart Round' : 'Clear Board'}</span>
        </button>

        <button
          type="button"
          onClick={onResetScores}
          className="px-4 py-2.5 rounded-xl text-sm font-medium text-[#94A3B8] hover:text-[#F4F4F5] bg-[#101218] hover:bg-[#161922] border border-white/[0.07] whitespace-nowrap shrink-0 transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]/80"
        >
          Reset Score
        </button>
      </div>
    </div>
  );
}
