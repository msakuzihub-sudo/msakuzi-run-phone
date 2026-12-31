import { useEffect, useRef, useState } from 'react';
import {
  Camera,
  Cast,
  Check,
  Copy,
  FlipHorizontal2,
  Maximize2,
  Minimize2,
  MonitorPlay,
  Pause,
  Play,
  Square,
  Usb,
  Wifi,
} from 'lucide-react';
import { AndroidVersionOption, DeviceProfile, Orientation } from '../types/emulator';

interface Props {
  device: DeviceProfile;
  androidVersion: AndroidVersionOption;
  orientation: Orientation;
  onOpenProjector: () => void;
  onLog: (category: 'App' | 'System' | 'Network' | 'APK' | 'Capture', message: string) => void;
  onToast: (msg: string) => void;
}

const MIRROR_COMMANDS = [
  {
    id: 'usb',
    title: 'USB Mirror (Android 11–16)',
    subtitle: 'Windows 7 / 8 / 10 / 11 · Low-latency cable mode',
    icon: Usb,
    cmd: 'scrcpy --always-on-top --window-title="Msakuzi Mirror"',
  },
  {
    id: 'wifi',
    title: 'Wireless Mirror (Wi-Fi TCP/IP)',
    subtitle: 'Connect phone and laptop on the same Wi-Fi',
    icon: Wifi,
    cmd: 'adb tcpip 5555 && adb connect PHONE_IP:5555 && scrcpy',
  },
  {
    id: 'win11',
    title: 'Install scrcpy on Windows 10/11',
    subtitle: 'Run in Command Prompt or PowerShell',
    icon: MonitorPlay,
    cmd: 'winget install Genymobile.scrcpy',
  },
];

export function MirrorProjectionView({
  device,
  androidVersion,
  orientation,
  onOpenProjector,
  onLog,
  onToast,
}: Props) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const frameRef = useRef<HTMLDivElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [isCasting, setIsCasting] = useState(false);
  const [paused, setPaused] = useState(false);
  const [flipped, setFlipped] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [castError, setCastError] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const stopCast = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setIsCasting(false);
    setPaused(false);
  };

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => {
      document.removeEventListener('fullscreenchange', onFsChange);
      stopCast();
    };
  }, []);

  const startScreenCast = async () => {
    setCastError('');
    if (!navigator.mediaDevices?.getDisplayMedia) {
      setCastError('Screen capture is not supported in this browser. Use the built-in Projector View or scrcpy.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: { frameRate: { ideal: 60, max: 60 } },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      stream.getVideoTracks()[0]?.addEventListener('ended', () => {
        stopCast();
        onLog('System', 'Mirror Cast ended.');
      });
      setIsCasting(true);
      setPaused(false);
      onLog('System', 'Mirror Cast started.');
      onToast('Live screen is now projecting.');
    } catch {
      setCastError('No window was selected or screen capture was blocked inside this frame. Try Projector View or scrcpy.');
    }
  };

  const togglePause = () => {
    const v = videoRef.current;
    if (!v) return;
    if (paused) {
      void v.play();
      setPaused(false);
    } else {
      v.pause();
      setPaused(true);
    }
  };

  const toggleFullscreen = async () => {
    const el = frameRef.current;
    if (!el) return;
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else {
        await el.requestFullscreen();
      }
    } catch {
      onToast('Fullscreen mode is not permitted in this window.');
    }
  };

  const captureSnapshot = () => {
    const v = videoRef.current;
    if (!v || !isCasting || v.readyState < 2) return;
    const canvas = document.createElement('canvas');
    canvas.width = v.videoWidth || 1280;
    canvas.height = v.videoHeight || 720;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    if (flipped) {
      ctx.translate(canvas.width, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(v, 0, 0, canvas.width, canvas.height);
    const a = document.createElement('a');
    a.href = canvas.toDataURL('image/png');
    a.download = `msakuzi-mirror-${Date.now()}.png`;
    a.click();
    onLog('Capture', 'Mirror Cast snapshot downloaded.');
    onToast('Mirror snapshot downloaded.');
  };

  const copyCmd = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 1600);
      onToast('Command copied.');
    } catch {
      // Ignore
    }
  };

  return (
    <div className="h-full overflow-y-auto thin-scroll p-6 lg:p-8 max-w-6xl mx-auto w-full space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-semibold tracking-tight">Mirror Projection</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 max-w-2xl">
            Project <strong>Msakuzi Run ({device.name} · {device.os === 'android' ? androidVersion.label : device.osVersion})</strong> onto a big screen or projector, or mirror a live phone window (scrcpy / Phone Link) right inside this stage.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            onClick={onOpenProjector}
            className="px-4 py-2 rounded-lg bg-[#0F766E] hover:bg-[#0D665F] text-white text-xs font-medium inline-flex items-center gap-2 whitespace-nowrap"
          >
            <Maximize2 className="w-4 h-4" />
            Projector View
          </button>
          <button
            onClick={() => (isCasting ? stopCast() : void startScreenCast())}
            className={`px-4 py-2 rounded-lg text-xs font-medium inline-flex items-center gap-2 whitespace-nowrap border transition-colors ${
              isCasting
                ? 'bg-red-600 hover:bg-red-700 text-white border-red-600'
                : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#161B22] hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            {isCasting ? <Square className="w-3.5 h-3.5" /> : <Cast className="w-4 h-4" />}
            {isCasting ? 'Stop Cast' : 'Cast Live Screen'}
          </button>
        </div>
      </div>

      <section
        ref={frameRef}
        className="rounded-2xl bg-[#0D1117] border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col min-h-[380px] lg:min-h-[440px]"
      >
        <div className="px-4 py-2.5 bg-[#161B22] border-b border-slate-800 flex items-center justify-between gap-3 text-xs text-slate-300">
          <span className="truncate font-medium">
            {isCasting
              ? paused
                ? 'Mirror Cast paused'
                : 'Mirror Cast live'
              : `Ready for Projection · ${device.name} (${orientation === 'portrait' ? 'Portrait' : 'Landscape'})`}
          </span>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              onClick={() => setFlipped((v) => !v)}
              className={`px-2.5 py-1.5 rounded-lg inline-flex items-center gap-1.5 transition-colors ${
                flipped ? 'bg-[#0F766E] text-white' : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
              }`}
              title="Mirror Flip Horizontal"
            >
              <FlipHorizontal2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Flip</span>
            </button>
            {isCasting && (
              <>
                <button
                  onClick={togglePause}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 inline-flex items-center gap-1.5"
                >
                  {paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                  <span className="hidden sm:inline">{paused ? 'Resume' : 'Pause'}</span>
                </button>
                <button
                  onClick={captureSnapshot}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 inline-flex items-center gap-1.5"
                >
                  <Camera className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Snapshot</span>
                </button>
              </>
            )}
            <button
              onClick={() => void toggleFullscreen()}
              className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 inline-flex items-center gap-1.5"
              title="Fullscreen"
            >
              {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>

        <div className="flex-1 flex items-center justify-center p-6 relative">
          <video
            ref={videoRef}
            muted
            playsInline
            className={`max-h-[460px] w-auto max-w-full rounded-xl border border-slate-700 shadow-2xl ${
              isCasting ? 'block' : 'hidden'
            }`}
            style={{ transform: flipped ? 'scaleX(-1)' : 'none' }}
          />

          {!isCasting && (
            <div className="text-center max-w-md space-y-3">
              <Cast className="w-10 h-10 mx-auto text-teal-400" />
              <h2 className="text-lg font-semibold text-white">Start Mirror Projection</h2>
              <p className="text-xs text-slate-400 leading-relaxed">
                Click <strong>Cast Live Screen</strong> to pick a connected phone window (scrcpy, Phone Link, or browser tab), or open <strong>Projector View</strong> to display the virtual phone fullscreen.
              </p>
              {castError && (
                <p className="text-xs text-amber-300 bg-amber-950/50 border border-amber-800/60 rounded-xl p-3">
                  {castError}
                </p>
              )}
              <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
                <button
                  onClick={() => void startScreenCast()}
                  className="px-4 py-2 rounded-lg bg-[#0F766E] hover:bg-[#0D665F] text-white text-xs font-medium inline-flex items-center gap-2"
                >
                  <Cast className="w-4 h-4" />
                  Select Phone Window
                </button>
                <button
                  onClick={onOpenProjector}
                  className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-medium inline-flex items-center gap-2"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                  Open Projector
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      <section>
        <h2 className="text-base font-semibold mb-3">
          Real Phone Mirroring (Android 11–16 → Windows 7 / 8 / 10 / 11)
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {MIRROR_COMMANDS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.id}
                className="rounded-2xl bg-white dark:bg-[#161B22] border border-slate-200 dark:border-slate-800 p-5 flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-center gap-2.5 mb-2">
                    <Icon className="w-4 h-4 text-[#0F766E] dark:text-teal-400 shrink-0" />
                    <h3 className="text-sm font-semibold">{item.title}</h3>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{item.subtitle}</p>
                </div>
                <div className="rounded-xl bg-slate-50 dark:bg-[#0D1117] border border-slate-200 dark:border-slate-800 p-2.5 flex items-center justify-between gap-2">
                  <code className="text-[11px] font-mono truncate">{item.cmd}</code>
                  <button
                    onClick={() => void copyCmd(item.id, item.cmd)}
                    className="p-1.5 rounded hover:bg-slate-200 dark:hover:bg-slate-800 shrink-0"
                    aria-label="Copy command"
                  >
                    {copiedId === item.id ? (
                      <Check className="w-3.5 h-3.5 text-emerald-500" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
