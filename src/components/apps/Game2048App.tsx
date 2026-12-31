import { useCallback, useEffect, useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, RotateCcw } from 'lucide-react';
import { loadStorage, saveStorage } from '../../utils/storage';

interface Props {
  dark: boolean;
}

type Board = number[][];

function emptyBoard(): Board {
  return Array.from({ length: 4 }, () => [0, 0, 0, 0]);
}

function addRandom(board: Board): Board {
  const next = board.map((row) => [...row]);
  const empty: Array<[number, number]> = [];
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      if (next[r][c] === 0) empty.push([r, c]);
    }
  }
  if (empty.length === 0) return next;
  const [r, c] = empty[Math.floor(Math.random() * empty.length)];
  next[r][c] = Math.random() < 0.85 ? 2 : 4;
  return next;
}

function slideLine(line: number[]): { out: number[]; gained: number } {
  const vals = line.filter((v) => v !== 0);
  const out: number[] = [];
  let gained = 0;
  for (let i = 0; i < vals.length; i++) {
    if (i + 1 < vals.length && vals[i] === vals[i + 1]) {
      const merged = vals[i] * 2;
      out.push(merged);
      gained += merged;
      i++;
    } else {
      out.push(vals[i]);
    }
  }
  while (out.length < 4) out.push(0);
  return { out, gained };
}

function rotateCW(board: Board): Board {
  const res = emptyBoard();
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      res[c][3 - r] = board[r][c];
    }
  }
  return res;
}

function moveBoard(board: Board, dir: 'left' | 'right' | 'up' | 'down'): { board: Board; moved: boolean; gained: number } {
  const turns = dir === 'left' ? 0 : dir === 'down' ? 1 : dir === 'right' ? 2 : 3;
  let b = board.map((r) => [...r]);
  for (let t = 0; t < turns; t++) b = rotateCW(b);

  let gained = 0;
  let moved = false;
  const slid = b.map((row) => {
    const { out, gained: g } = slideLine(row);
    gained += g;
    if (out.some((v, i) => v !== row[i])) moved = true;
    return out;
  });

  let final = slid;
  for (let t = 0; t < (4 - turns) % 4; t++) final = rotateCW(final);
  return { board: final, moved, gained };
}

function hasMoves(board: Board): boolean {
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      if (board[r][c] === 0) return true;
      if (c < 3 && board[r][c] === board[r][c + 1]) return true;
      if (r < 3 && board[r][c] === board[r + 1][c]) return true;
    }
  }
  return false;
}

const TILE_COLORS: Record<number, string> = {
  0: 'bg-slate-200/70 dark:bg-slate-800/80 text-transparent',
  2: 'bg-[#EEE4DA] text-slate-800',
  4: 'bg-[#EDE0C8] text-slate-800',
  8: 'bg-[#F2B179] text-white',
  16: 'bg-[#F59563] text-white',
  32: 'bg-[#F67C5F] text-white',
  64: 'bg-[#F65E3B] text-white',
  128: 'bg-[#EDCF72] text-white',
  256: 'bg-[#EDCC61] text-white',
  512: 'bg-[#0F766E] text-white',
  1024: 'bg-[#0D9488] text-white',
  2048: 'bg-[#111827] text-white',
};

export function Game2048App({ dark }: Props) {
  const [board, setBoard] = useState<Board>(() => addRandom(addRandom(emptyBoard())));
  const [score, setScore] = useState(0);
  const [best, setBest] = useState<number>(() => loadStorage<number>('msakuzi_2048_best', 0));
  const [touchStart, setTouchStart] = useState<[number, number] | null>(null);

  const performMove = useCallback(
    (dir: 'left' | 'right' | 'up' | 'down') => {
      setBoard((prev) => {
        const { board: next, moved, gained } = moveBoard(prev, dir);
        if (!moved) return prev;
        setScore((s) => {
          const total = s + gained;
          setBest((b) => {
            if (total > b) {
              saveStorage('msakuzi_2048_best', total);
              return total;
            }
            return b;
          });
          return total;
        });
        return addRandom(next);
      });
    },
    [],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) {
        const tag = (e.target as HTMLElement)?.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
        e.preventDefault();
        if (e.key === 'ArrowLeft') performMove('left');
        if (e.key === 'ArrowRight') performMove('right');
        if (e.key === 'ArrowUp') performMove('up');
        if (e.key === 'ArrowDown') performMove('down');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [performMove]);

  const restart = () => {
    setBoard(addRandom(addRandom(emptyBoard())));
    setScore(0);
  };

  const gameOver = !hasMoves(board);
  const surface = dark ? 'bg-[#0F141B] text-slate-100' : 'bg-[#FAF8F5] text-slate-900';

  return (
    <div className={`h-full flex flex-col p-4 select-none ${surface}`}>
      <div className="flex items-center justify-between mb-3">
        <div>
          <h2 className="text-xl font-bold leading-none">2048</h2>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">Use arrow keys or swipe</p>
        </div>
        <button
          onClick={restart}
          className="px-3 py-2 rounded-xl bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-xs font-semibold flex items-center gap-1.5"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset
        </button>
      </div>

      <div className="grid grid-cols-2 gap-2.5 mb-4">
        <div className="rounded-xl bg-white dark:bg-[#18202B] border border-slate-200 dark:border-slate-800 px-3 py-2">
          <div className="text-[11px] text-slate-500 dark:text-slate-400">Score</div>
          <div className="text-xl font-mono font-bold tabular-nums">{score}</div>
        </div>
        <div className="rounded-xl bg-white dark:bg-[#18202B] border border-slate-200 dark:border-slate-800 px-3 py-2">
          <div className="text-[11px] text-slate-500 dark:text-slate-400">Best</div>
          <div className="text-xl font-mono font-bold tabular-nums">{best}</div>
        </div>
      </div>

      <div
        className="relative rounded-2xl bg-[#BBADA0] dark:bg-[#232D3B] p-2.5 grid grid-cols-4 gap-2 aspect-square w-full max-w-[320px] mx-auto touch-none"
        onTouchStart={(e) => {
          const t = e.touches[0];
          setTouchStart([t.clientX, t.clientY]);
        }}
        onTouchEnd={(e) => {
          if (!touchStart) return;
          const t = e.changedTouches[0];
          const dx = t.clientX - touchStart[0];
          const dy = t.clientY - touchStart[1];
          if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 20) {
            performMove(dx > 0 ? 'right' : 'left');
          } else if (Math.abs(dy) > 20) {
            performMove(dy > 0 ? 'down' : 'up');
          }
          setTouchStart(null);
        }}
      >
        {board.flat().map((v, i) => (
          <div
            key={i}
            className={`rounded-xl flex items-center justify-center font-mono font-bold transition-transform ${
              v >= 1024 ? 'text-lg' : v >= 128 ? 'text-xl' : 'text-2xl'
            } ${TILE_COLORS[v] || 'bg-[#0F172A] text-white'}`}
          >
            {v > 0 ? v : ''}
          </div>
        ))}

        {gameOver && (
          <div className="absolute inset-0 rounded-2xl bg-slate-900/75 flex flex-col items-center justify-center text-white p-4 text-center">
            <div className="text-lg font-bold mb-1">Game Over</div>
            <div className="text-xs text-slate-200 mb-3">Final score: {score}</div>
            <button onClick={restart} className="px-4 py-2 rounded-xl bg-[#0F766E] text-white text-xs font-semibold">
              Play Again
            </button>
          </div>
        )}
      </div>

      {/* On-screen D-Pad */}
      <div className="mt-auto pt-4 flex flex-col items-center gap-1.5">
        <button
          onClick={() => performMove('up')}
          className="w-11 h-11 rounded-xl bg-white dark:bg-[#18202B] border border-slate-200 dark:border-slate-800 flex items-center justify-center active:scale-95"
          aria-label="Up"
        >
          <ArrowUp className="w-4 h-4" />
        </button>
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => performMove('left')}
            className="w-11 h-11 rounded-xl bg-white dark:bg-[#18202B] border border-slate-200 dark:border-slate-800 flex items-center justify-center active:scale-95"
            aria-label="Left"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <button
            onClick={() => performMove('down')}
            className="w-11 h-11 rounded-xl bg-white dark:bg-[#18202B] border border-slate-200 dark:border-slate-800 flex items-center justify-center active:scale-95"
            aria-label="Down"
          >
            <ArrowDown className="w-4 h-4" />
          </button>
          <button
            onClick={() => performMove('right')}
            className="w-11 h-11 rounded-xl bg-white dark:bg-[#18202B] border border-slate-200 dark:border-slate-800 flex items-center justify-center active:scale-95"
            aria-label="Right"
          >
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
