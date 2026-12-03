import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import type { BoardState, Player, WinResult } from '../types/game';
import { MarkGlyph } from './MarkGlyph';

interface GameBoardProps {
  board: BoardState;
  boardTransitionKey: string;
  currentTurn: Player;
  isInteractive: boolean;
  winResult: WinResult | null;
  isDraw: boolean;
  lastMoveIndex: number | null;
  onCellClick: (index: number) => void;
}

interface LineCoords {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  width: number;
  height: number;
}

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

export function GameBoard({
  board,
  boardTransitionKey,
  currentTurn,
  isInteractive,
  winResult,
  isDraw,
  lastMoveIndex,
  onCellClick,
}: GameBoardProps) {
  const gridRef = useRef<HTMLDivElement | null>(null);
  const cellRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [hoveredCell, setHoveredCell] = useState<number | null>(null);
  const [lineCoords, setLineCoords] = useState<LineCoords | null>(null);

  const measureWinningLine = useCallback(() => {
    if (!winResult || !gridRef.current) {
      setLineCoords(null);
      return;
    }

    const [startIdx, , endIdx] = winResult.line;
    const startEl = cellRefs.current[startIdx];
    const endEl = cellRefs.current[endIdx];
    const gridEl = gridRef.current;

    if (!startEl || !endEl) return;

    const x1Center = startEl.offsetLeft + startEl.offsetWidth / 2;
    const y1Center = startEl.offsetTop + startEl.offsetHeight / 2;
    const x2Center = endEl.offsetLeft + endEl.offsetWidth / 2;
    const y2Center = endEl.offsetTop + endEl.offsetHeight / 2;

    // Extend slightly beyond center of first & last cells for balanced strike-through
    const dx = x2Center - x1Center;
    const dy = y2Center - y1Center;
    const length = Math.hypot(dx, dy) || 1;
    const extension = Math.min(startEl.offsetWidth, startEl.offsetHeight) * 0.22;
    const ux = (dx / length) * extension;
    const uy = (dy / length) * extension;

    setLineCoords({
      x1: x1Center - ux,
      y1: y1Center - uy,
      x2: x2Center + ux,
      y2: y2Center + uy,
      width: gridEl.clientWidth,
      height: gridEl.clientHeight,
    });
  }, [winResult]);

  useLayoutEffect(() => {
    measureWinningLine();
    if (!gridRef.current || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(() => measureWinningLine());
    observer.observe(gridRef.current);
    return () => observer.disconnect();
  }, [measureWinningLine, boardTransitionKey]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    const row = Math.floor(index / 3);
    const col = index % 3;
    let nextIndex: number | null = null;

    if (e.key === 'ArrowRight') nextIndex = row * 3 + ((col + 1) % 3);
    else if (e.key === 'ArrowLeft') nextIndex = row * 3 + ((col + 2) % 3);
    else if (e.key === 'ArrowDown') nextIndex = ((row + 1) % 3) * 3 + col;
    else if (e.key === 'ArrowUp') nextIndex = ((row + 2) % 3) * 3 + col;

    if (nextIndex !== null) {
      e.preventDefault();
      cellRefs.current[nextIndex]?.focus();
    }
  };

  const winningSet = winResult ? new Set(winResult.line) : null;
  const winStrokeColor = winResult?.winner === 'X' ? '#38BDF8' : '#F59E0B';

  return (
    <div className="relative w-full max-w-[min(336px,42dvh)] sm:max-w-[min(384px,48dvh)] lg:max-w-[min(404px,52dvh)] mx-auto">
      {/* Subtle architectural stage frame */}
      <div className="relative rounded-2xl bg-[#101218] border border-white/[0.08] p-3 sm:p-3.5 shadow-[0_24px_64px_-24px_rgba(0,0,0,0.85)]">
        <AnimatePresence mode="wait">
          <motion.div
            key={boardTransitionKey}
            ref={gridRef}
            role="grid"
            aria-label="Tic-Tac-Toe 3 by 3 board"
            className="relative grid grid-cols-3 gap-2 sm:gap-2.5"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.2, ease: EASE_OUT_EXPO }}
          >
            {board.map((cell, index) => {
              const row = Math.floor(index / 3) + 1;
              const col = (index % 3) + 1;
              const isOccupied = cell !== null;
              const canPlay = isInteractive && !isOccupied && !winResult && !isDraw;
              const isWinningCell = winningSet ? winningSet.has(index) : false;
              const isDimmed = Boolean((winResult && !isWinningCell) || isDraw);
              const showGhost = canPlay && hoveredCell === index;
              const isLastMove = lastMoveIndex === index && isOccupied;

              let cellBorder = 'border-white/[0.06]';
              let cellBg = 'bg-[#161922]';
              if (isWinningCell) {
                cellBorder =
                  winResult?.winner === 'X'
                    ? 'border-[#38BDF8]/45'
                    : 'border-[#F59E0B]/45';
                cellBg =
                  winResult?.winner === 'X'
                    ? 'bg-[#38BDF8]/[0.09]'
                    : 'bg-[#F59E0B]/[0.09]';
              } else if (canPlay) {
                cellBorder = 'border-white/[0.07] hover:border-white/[0.16]';
                cellBg = 'bg-[#161922] hover:bg-[#1B1F2B]';
              } else if (isLastMove && !winResult && !isDraw) {
                cellBorder =
                  cell === 'X'
                    ? 'border-[#38BDF8]/25'
                    : 'border-[#F59E0B]/25';
              }

              return (
                <motion.button
                  key={index}
                  ref={(el) => {
                    cellRefs.current[index] = el;
                  }}
                  type="button"
                  disabled={!canPlay && !isOccupied ? !isInteractive : false}
                  aria-disabled={!canPlay}
                  aria-label={`Row ${row}, Column ${col}${cell ? `, occupied by ${cell}` : ', empty'}`}
                  onClick={() => {
                    if (canPlay) {
                      setHoveredCell(null);
                      onCellClick(index);
                    }
                  }}
                  onMouseEnter={() => {
                    if (canPlay) setHoveredCell(index);
                  }}
                  onMouseLeave={() => {
                    if (hoveredCell === index) setHoveredCell(null);
                  }}
                  onFocus={() => {
                    if (canPlay) setHoveredCell(index);
                  }}
                  onBlur={() => {
                    if (hoveredCell === index) setHoveredCell(null);
                  }}
                  onKeyDown={(e) => handleKeyDown(e, index)}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  whileTap={canPlay ? { scale: 0.95 } : undefined}
                  transition={{
                    duration: 0.18,
                    delay: index * 0.018,
                    ease: EASE_OUT_EXPO,
                  }}
                  className={`relative aspect-square w-full rounded-xl border ${cellBorder} ${cellBg} flex items-center justify-center transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]/80 focus-visible:ring-offset-2 focus-visible:ring-offset-[#101218] ${
                    canPlay ? 'cursor-pointer' : 'cursor-default'
                  }`}
                >
                  {cell ? (
                    <MarkGlyph
                      player={cell}
                      isWinning={isWinningCell}
                      isDimmed={isDimmed}
                    />
                  ) : showGhost ? (
                    <MarkGlyph player={currentTurn} isGhost />
                  ) : null}
                </motion.button>
              );
            })}

            {/* Animated winning strike-through SVG overlay */}
            {winResult && lineCoords && (
              <svg
                width={lineCoords.width}
                height={lineCoords.height}
                viewBox={`0 0 ${lineCoords.width} ${lineCoords.height}`}
                className="pointer-events-none absolute inset-0 z-10 overflow-visible"
                aria-hidden="true"
              >
                <motion.line
                  x1={lineCoords.x1}
                  y1={lineCoords.y1}
                  x2={lineCoords.x2}
                  y2={lineCoords.y2}
                  stroke={winStrokeColor}
                  strokeWidth="12"
                  strokeLinecap="round"
                  strokeOpacity="0.22"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{ duration: 0.28, delay: 0.08, ease: EASE_OUT_EXPO }}
                />
                <motion.line
                  x1={lineCoords.x1}
                  y1={lineCoords.y1}
                  x2={lineCoords.x2}
                  y2={lineCoords.y2}
                  stroke={winStrokeColor}
                  strokeWidth="4.5"
                  strokeLinecap="round"
                  initial={{ pathLength: 0, opacity: 0.4 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{ duration: 0.28, delay: 0.08, ease: EASE_OUT_EXPO }}
                />
              </svg>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
