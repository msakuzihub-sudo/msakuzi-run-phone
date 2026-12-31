import { useEffect, useState } from 'react';
import { Pause, Play, SkipBack, SkipForward, Volume2, VolumeX } from 'lucide-react';
import { soundEngine } from '../../utils/audioSynth';

interface Props {
  volume: number;
  silent: boolean;
  onVolumeChange: (v: number) => void;
}

const TRACKS = [
  { title: 'Coastal Calm', artist: 'Msakuzi Studio', duration: 'Live Loop', color: '#0F766E' },
  { title: 'City Nights', artist: 'Synth Ambient', duration: 'Live Loop', color: '#4338CA' },
  { title: 'Morning Pulse', artist: 'Marimba Loop', duration: 'Live Loop', color: '#B45309' },
  { title: 'Highland Mist', artist: 'Calm Waves', duration: 'Live Loop', color: '#334155' },
];

export function MusicApp({ volume, silent, onVolumeChange }: Props) {
  const [trackIndex, setTrackIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    soundEngine.setVolume(volume, silent);
  }, [volume, silent]);

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => setTick((t) => t + 1), 180);
    return () => window.clearInterval(id);
  }, [playing]);

  useEffect(() => {
    return () => {
      soundEngine.stop();
    };
  }, []);

  const togglePlay = () => {
    if (playing) {
      soundEngine.stop();
      setPlaying(false);
    } else {
      soundEngine.startTrack(trackIndex, volume, silent);
      setPlaying(true);
    }
  };

  const selectTrack = (idx: number) => {
    const wrapped = (idx + TRACKS.length) % TRACKS.length;
    setTrackIndex(wrapped);
    if (playing) {
      soundEngine.startTrack(wrapped, volume, silent);
    }
  };

  const current = TRACKS[trackIndex];
  const bars = [18, 34, 52, 28, 64, 42, 76, 38, 56, 26, 46, 30];

  return (
    <div
      className="h-full flex flex-col p-5 text-white"
      style={{
        background: `linear-gradient(180deg, ${current.color} 0%, #0F172A 65%)`,
      }}
    >
      <div className="text-xs text-white/75 mb-4">Music Player · Web Audio</div>

      {/* Equalizer Art */}
      <div className="rounded-3xl bg-black/25 aspect-square max-h-[210px] w-full mx-auto flex items-end justify-center gap-1.5 p-6 mb-5">
        {bars.map((base, i) => {
          const wave = playing ? ((Math.sin(tick * 0.7 + i * 0.9) + 1) / 2) * 58 + 18 : base * 0.45;
          return (
            <div
              key={i}
              className="flex-1 rounded-full bg-white/85 transition-transform duration-150"
              style={{ height: `${Math.round(wave)}%` }}
            />
          );
        })}
      </div>

      <div className="mb-4">
        <h2 className="text-xl font-semibold leading-tight">{current.title}</h2>
        <p className="text-xs text-white/75 mt-0.5">
          {current.artist} · {current.duration}
        </p>
      </div>

      {/* Controls */}
      <div className="flex items-center justify-center gap-5 my-2">
        <button
          onClick={() => selectTrack(trackIndex - 1)}
          className="w-11 h-11 rounded-full hover:bg-white/10 flex items-center justify-center"
          aria-label="Previous"
        >
          <SkipBack className="w-5 h-5" />
        </button>
        <button
          onClick={togglePlay}
          className="w-16 h-16 rounded-full bg-white text-slate-900 flex items-center justify-center transition-transform active:scale-95"
          aria-label={playing ? 'Pause' : 'Play'}
        >
          {playing ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6 ml-0.5" />}
        </button>
        <button
          onClick={() => selectTrack(trackIndex + 1)}
          className="w-11 h-11 rounded-full hover:bg-white/10 flex items-center justify-center"
          aria-label="Next"
        >
          <SkipForward className="w-5 h-5" />
        </button>
      </div>

      {/* Volume */}
      <div className="flex items-center gap-2.5 my-3">
        {silent || volume === 0 ? <VolumeX className="w-4 h-4 text-white/70" /> : <Volume2 className="w-4 h-4 text-white/80" />}
        <input
          type="range"
          min={0}
          max={100}
          value={silent ? 0 : volume}
          onChange={(e) => onVolumeChange(Number(e.target.value))}
          className="flex-1 accent-white"
        />
        <span className="text-[11px] font-mono tabular-nums w-8 text-right">{silent ? 0 : volume}%</span>
      </div>

      {/* Track List */}
      <div className="mt-auto pt-2 space-y-1 overflow-y-auto phone-scroll">
        {TRACKS.map((t, i) => (
          <button
            key={t.title}
            onClick={() => {
              setTrackIndex(i);
              soundEngine.startTrack(i, volume, silent);
              setPlaying(true);
            }}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-left text-xs transition-colors ${
              i === trackIndex ? 'bg-white/20 text-white font-semibold' : 'text-white/75 hover:bg-white/10'
            }`}
          >
            <span>{t.title}</span>
            <span className="opacity-70">{i === trackIndex && playing ? 'Playing' : t.artist}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
