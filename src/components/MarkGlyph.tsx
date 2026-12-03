import { motion } from 'motion/react';
import type { Player } from '../types/game';

interface MarkGlyphProps {
  player: Player;
  isGhost?: boolean;
  isWinning?: boolean;
  isDimmed?: boolean;
  sizeClassName?: string;
}

const STROKE_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

export function MarkGlyph({
  player,
  isGhost = false,
  isWinning = false,
  isDimmed = false,
  sizeClassName = 'w-12 h-12 sm:w-14 sm:h-14',
}: MarkGlyphProps) {
  const strokeColor = player === 'X' ? '#38BDF8' : '#F59E0B';
  const glowFilter = isWinning
    ? player === 'X'
      ? 'drop-shadow(0 0 14px rgba(56, 189, 248, 0.48))'
      : 'drop-shadow(0 0 14px rgba(245, 158, 11, 0.45))'
    : 'none';

  if (isGhost) {
    return (
      <svg
        viewBox="0 0 64 64"
        fill="none"
        aria-hidden="true"
        className={`${sizeClassName} pointer-events-none opacity-20 transition-opacity duration-150`}
      >
        {player === 'X' ? (
          <>
            <path
              d="M16 16 L48 48"
              stroke={strokeColor}
              strokeWidth="5.5"
              strokeLinecap="round"
            />
            <path
              d="M48 16 L16 48"
              stroke={strokeColor}
              strokeWidth="5.5"
              strokeLinecap="round"
            />
          </>
        ) : (
          <circle
            cx="32"
            cy="32"
            r="17"
            stroke={strokeColor}
            strokeWidth="5.5"
            strokeLinecap="round"
          />
        )}
      </svg>
    );
  }

  return (
    <motion.svg
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={`${sizeClassName} pointer-events-none`}
      initial={{ scale: 0.84, opacity: 0.7 }}
      animate={{
        scale: isWinning ? 1.08 : isDimmed ? 0.92 : 1,
        opacity: isDimmed ? 0.35 : 1,
      }}
      transition={{ duration: 0.22, ease: STROKE_EASE }}
      style={{ filter: glowFilter }}
    >
      {player === 'X' ? (
        <>
          <motion.path
            d="M16 16 L48 48"
            stroke={strokeColor}
            strokeWidth="5.75"
            strokeLinecap="round"
            initial={{ pathLength: 0, opacity: 0.4 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 0.16, ease: STROKE_EASE }}
          />
          <motion.path
            d="M48 16 L16 48"
            stroke={strokeColor}
            strokeWidth="5.75"
            strokeLinecap="round"
            initial={{ pathLength: 0, opacity: 0.4 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 0.16, delay: 0.06, ease: STROKE_EASE }}
          />
        </>
      ) : (
        <motion.circle
          cx="32"
          cy="32"
          r="17"
          stroke={strokeColor}
          strokeWidth="5.75"
          strokeLinecap="round"
          transform="rotate(-90 32 32)"
          initial={{ pathLength: 0, opacity: 0.4 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 0.22, ease: STROKE_EASE }}
        />
      )}
    </motion.svg>
  );
}
