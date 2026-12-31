import { useEffect, useState } from 'react';
import { Flag, Pause, Play, RotateCcw } from 'lucide-react';
import { soundEngine } from '../../utils/audioSynth';

interface Props {
  dark: boolean;
  volume: number;
  silent: boolean;
}

export function ClockApp({ dark, volume, silent }: Props) {
  const [tab, setTab] = useState<'clock' | 'stopwatch' | 'timer'>('clock');
  const [now, setNow] = useState(() => new Date());

  const [swRunning, setSwRunning] = useState(false);
  const [swMs, setSwMs] = useState(0);
  const [laps, setLaps] = useState<number[]>([]);

  const [timerSec, setTimerSec] = useState(60);
  const [timerLeft, setTimerLeft] = useState(60);
  const [timerRunning, setTimerRunning] = useState(false);

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (!swRunning) return;
    const start = Date.now() - swMs;
    const id = window.setInterval(() => setSwMs(Date.now() - start), 40);
    return () => window.clearInterval(id);
  }, [swRunning]);

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setTimerLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          soundEngine.playChime(volume, silent);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning, volume, silent]);

  const surface = dark ? 'bg-[#0F141B] text-slate-100' : 'bg-[#F8FAFC] text-slate-900';
  const card = dark ? 'bg-[#18202B] border-slate-800' : 'bg-white border-slate-200';
  const muted = dark ? 'text-slate-400' : 'text-slate-500';

  const fmtSw = (ms: number) => {
    const mins = Math.floor(ms / 60000);
    const secs = Math.floor((ms % 60000) / 1000);
    const cs = Math.floor((ms % 1000) / 10);
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${String(cs).padStart(2, '0')}`;
  };

  const fmtTimer = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
  };

  const cities = [
    { name: 'Dar es Salaam', tz: 'Africa/Dar_es_Salaam' },
    { name: 'Nairobi', tz: 'Africa/Nairobi' },
    { name: 'London', tz: 'Europe/London' },
    { name: 'New York', tz: 'America/New_York' },
  ];

  return (
    <div className={`h-full flex flex-col p-4 ${surface}`}>
      <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-200/70 dark:bg-slate-800/80 mb-4">
        {([
          ['clock', 'Clock'],
          ['stopwatch', 'Stopwatch'],
          ['timer', 'Timer'],
        ] as const).map(([key, label]) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`flex-1 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
              tab === key
                ? 'bg-white dark:bg-[#0F141B] text-slate-900 dark:text-slate-100 shadow-sm'
                : muted
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'clock' && (
        <div className="flex-1 flex flex-col">
          <div className="text-center py-6">
            <div className="text-[46px] font-mono font-semibold tabular-nums tracking-tight leading-none">
              {now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}
            </div>
            <div className={`text-xs font-mono tabular-nums mt-1 ${muted}`}>
              :{String(now.getSeconds()).padStart(2, '0')} ·{' '}
              {now.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'short' })}
            </div>
          </div>

          <div className={`rounded-2xl border divide-y divide-slate-200/60 dark:divide-slate-800 ${card}`}>
            {cities.map((c) => (
              <div key={c.name} className="flex items-center justify-between px-4 py-3">
                <div>
                  <div className="text-sm font-medium">{c.name}</div>
                  <div className={`text-[11px] ${muted}`}>{c.tz.split('/')[0]}</div>
                </div>
                <span className="text-base font-mono font-semibold tabular-nums">
                  {now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: c.tz })}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'stopwatch' && (
        <div className="flex-1 flex flex-col">
          <div className="text-center py-8">
            <div className="text-[40px] font-mono font-semibold tabular-nums">{fmtSw(swMs)}</div>
          </div>
          <div className="flex items-center justify-center gap-3 mb-5">
            <button
              onClick={() => {
                if (swRunning) {
                  setLaps((prev) => [swMs, ...prev]);
                } else {
                  setSwMs(0);
                  setLaps([]);
                }
              }}
              className={`w-12 h-12 rounded-full border flex items-center justify-center ${card}`}
              aria-label={swRunning ? 'Lap' : 'Reset'}
            >
              {swRunning ? <Flag className="w-4 h-4" /> : <RotateCcw className="w-4 h-4" />}
            </button>
            <button
              onClick={() => setSwRunning((v) => !v)}
              className="w-16 h-16 rounded-full bg-[#0F766E] text-white flex items-center justify-center transition-transform active:scale-95"
              aria-label={swRunning ? 'Pause' : 'Start'}
            >
              {swRunning ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6 ml-0.5" />}
            </button>
          </div>
          <div className="flex-1 overflow-y-auto phone-scroll space-y-1.5">
            {laps.map((lap, idx) => (
              <div key={`${lap}-${idx}`} className={`flex justify-between px-3 py-2 rounded-xl border text-xs font-mono tabular-nums ${card}`}>
                <span className={muted}>Lap {laps.length - idx}</span>
                <span className="font-semibold">{fmtSw(lap)}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'timer' && (
        <div className="flex-1 flex flex-col justify-between py-4">
          <div className="text-center">
            <div className="text-[52px] font-mono font-semibold tabular-nums">{fmtTimer(timerLeft)}</div>
            <div className={`text-xs mt-1 ${muted}`}>
              {timerLeft === 0 ? 'Time is up!' : 'Select countdown duration'}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {[30, 60, 180, 300, 600, 900].map((s) => (
              <button
                key={s}
                onClick={() => {
                  setTimerRunning(false);
                  setTimerSec(s);
                  setTimerLeft(s);
                }}
                className={`py-2.5 rounded-xl border text-xs font-medium tabular-nums ${
                  timerSec === s ? 'bg-[#0F766E] text-white border-[#0F766E]' : card
                }`}
              >
                {s < 60 ? `${s}s` : `${s / 60}m`}
              </button>
            ))}
          </div>

          <div className="flex items-center justify-center gap-3">
            <button
              onClick={() => {
                setTimerRunning(false);
                setTimerLeft(timerSec);
              }}
              className={`px-4 py-3 rounded-xl border text-xs font-medium ${card}`}
            >
              Reset
            </button>
            <button
              onClick={() => {
                if (timerLeft === 0) setTimerLeft(timerSec);
                setTimerRunning((v) => !v);
              }}
              className="px-8 py-3 rounded-xl bg-[#0F766E] text-white text-xs font-semibold"
            >
              {timerRunning ? 'Pause' : 'Start'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
