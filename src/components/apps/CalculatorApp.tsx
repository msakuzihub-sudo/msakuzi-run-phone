import { useState } from 'react';
import { Delete, History } from 'lucide-react';

interface Props {
  dark: boolean;
}

export function CalculatorApp({ dark }: Props) {
  const [display, setDisplay] = useState('0');
  const [expression, setExpression] = useState('');
  const [history, setHistory] = useState<Array<{ expr: string; res: string }>>([]);
  const [showHistory, setShowHistory] = useState(false);

  const surface = dark ? 'bg-[#0F141B] text-slate-100' : 'bg-[#F8FAFC] text-slate-900';
  const card = dark ? 'bg-[#19212C] text-slate-100' : 'bg-white text-slate-900';
  const muted = dark ? 'text-slate-400' : 'text-slate-500';
  const keyNum = dark
    ? 'bg-[#1E2733] hover:bg-[#273342] text-slate-100'
    : 'bg-white hover:bg-slate-100 text-slate-900 border border-slate-200/80';
  const keyOp = dark
    ? 'bg-[#163434] hover:bg-[#1C4242] text-teal-300'
    : 'bg-[#E6F4F1] hover:bg-[#D4EBE6] text-[#0F766E]';

  const safeEval = (expr: string): string => {
    const cleaned = expr.replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-');
    if (!/^[0-9+\-*/.()% ]+$/.test(cleaned)) return 'Error';
    try {
      const normalized = cleaned.replace(/(\d+(\.\d+)?)%/g, '($1/100)');
      const fn = new Function(`"use strict"; return (${normalized});`);
      const val = fn();
      if (typeof val !== 'number' || !Number.isFinite(val)) return 'Error';
      const rounded = Math.round(val * 1e10) / 1e10;
      return String(rounded);
    } catch {
      return 'Error';
    }
  };

  const handleKey = (k: string) => {
    if (k === 'C') {
      setDisplay('0');
      setExpression('');
      return;
    }
    if (k === 'DEL') {
      setDisplay((prev) => (prev.length <= 1 || prev === 'Error' ? '0' : prev.slice(0, -1)));
      return;
    }
    if (k === '=') {
      const fullExpr = expression ? `${expression} ${display}` : display;
      const result = safeEval(fullExpr);
      setHistory((prev) => [{ expr: fullExpr, res: result }, ...prev].slice(0, 15));
      setDisplay(result);
      setExpression('');
      return;
    }
    if (['+', '−', '×', '÷'].includes(k)) {
      if (display === 'Error') return;
      if (expression) {
        const interim = safeEval(`${expression} ${display}`);
        setExpression(`${interim} ${k}`);
        setDisplay('0');
      } else {
        setExpression(`${display} ${k}`);
        setDisplay('0');
      }
      return;
    }
    if (k === '+/-') {
      setDisplay((prev) => (prev.startsWith('-') ? prev.slice(1) : prev === '0' ? '0' : `-${prev}`));
      return;
    }
    if (k === '%') {
      const val = parseFloat(display);
      if (!Number.isNaN(val)) setDisplay(String(Math.round((val / 100) * 1e10) / 1e10));
      return;
    }
    if (k === '.') {
      if (!display.includes('.')) setDisplay((prev) => `${prev}.`);
      return;
    }
    setDisplay((prev) => (prev === '0' || prev === 'Error' ? k : prev.length < 14 ? prev + k : prev));
  };

  const rows = [
    ['C', '+/-', '%', '÷'],
    ['7', '8', '9', '×'],
    ['4', '5', '6', '−'],
    ['1', '2', '3', '+'],
    ['0', '.', 'DEL', '='],
  ];

  return (
    <div className={`h-full flex flex-col p-4 select-none ${surface}`}>
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-semibold">Calculator</span>
        <button
          onClick={() => setShowHistory((v) => !v)}
          className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors ${
            showHistory ? 'bg-[#0F766E] text-white' : dark ? 'hover:bg-slate-800' : 'hover:bg-slate-200'
          }`}
          aria-label="History"
        >
          <History className="w-4 h-4" />
        </button>
      </div>

      {showHistory ? (
        <div className={`flex-1 rounded-2xl p-3 overflow-y-auto phone-scroll ${card}`}>
          <div className="flex items-center justify-between mb-2">
            <span className={`text-xs font-medium ${muted}`}>Calculation history</span>
            {history.length > 0 && (
              <button onClick={() => setHistory([])} className="text-xs text-[#0F766E] font-medium">
                Clear all
              </button>
            )}
          </div>
          {history.length === 0 ? (
            <p className={`text-xs py-8 text-center ${muted}`}>No calculations saved yet.</p>
          ) : (
            <div className="divide-y divide-slate-200/60 dark:divide-slate-700/60">
              {history.map((item, idx) => (
                <button
                  key={`${item.expr}-${idx}`}
                  onClick={() => {
                    setDisplay(item.res);
                    setShowHistory(false);
                  }}
                  className="w-full text-right py-2.5 px-1"
                >
                  <div className={`text-xs font-mono tabular-nums ${muted}`}>{item.expr}</div>
                  <div className="text-lg font-mono font-semibold tabular-nums">{item.res}</div>
                </button>
              ))}
            </div>
          )}
        </div>
      ) : (
        <>
          <div className="flex-1 flex flex-col justify-end text-right px-2 pb-4 min-h-[110px]">
            <div className={`text-sm font-mono tabular-nums min-h-[20px] truncate ${muted}`}>{expression}</div>
            <div className="text-[44px] leading-tight font-mono font-semibold tabular-nums tracking-tight truncate">
              {display}
            </div>
          </div>

          <div className="grid grid-cols-4 gap-2.5">
            {rows.flat().map((k) => {
              const isEquals = k === '=';
              const isOp = ['C', '+/-', '%', '÷', '×', '−', '+'].includes(k);
              return (
                <button
                  key={k}
                  onClick={() => handleKey(k)}
                  className={`h-[56px] rounded-2xl text-lg font-semibold flex items-center justify-center transition-transform active:scale-95 ${
                    isEquals ? 'bg-[#0F766E] hover:bg-[#0D665F] text-white' : isOp ? keyOp : keyNum
                  }`}
                >
                  {k === 'DEL' ? <Delete className="w-5 h-5" /> : k}
                </button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
