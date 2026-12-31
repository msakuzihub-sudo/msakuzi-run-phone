import { useEffect, useState } from 'react';
import {
  BatteryCharging,
  Bluetooth,
  ChevronLeft,
  Circle,
  Lock,
  Moon,
  Plane,
  Search,
  Signal,
  Square,
  Sun,
  Volume2,
  VolumeX,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';
import {
  AndroidVersionOption,
  DeviceProfile,
  FrameFinish,
  GpsLocation,
  MobileAppMeta,
  NoteItem,
  Orientation,
  PhoneSettings,
  PhotoSnap,
  WalletTx,
} from '../types/emulator';
import { WALLPAPERS } from '../data/presets';
import { AppGlyph } from './AppGlyph';
import { CalculatorApp } from './apps/CalculatorApp';
import { NotesApp } from './apps/NotesApp';
import { ClockApp } from './apps/ClockApp';
import { WeatherApp } from './apps/WeatherApp';
import { WalletApp } from './apps/WalletApp';
import { Game2048App } from './apps/Game2048App';
import { MusicApp } from './apps/MusicApp';
import { CameraApp } from './apps/CameraApp';
import { BrowserApp } from './apps/BrowserApp';
import { SettingsApp } from './apps/SettingsApp';
import { CustomAppRunner } from './apps/CustomAppRunner';

interface Props {
  device: DeviceProfile;
  androidVersion: AndroidVersionOption;
  orientation: Orientation;
  scale: number;
  frameFinish: FrameFinish;
  settings: PhoneSettings;
  location: GpsLocation;
  apps: MobileAppMeta[];
  activeAppId: string | null;
  recentAppIds: string[];
  locked: boolean;
  recentsOpen: boolean;
  notes: NoteItem[];
  walletTx: WalletTx[];
  photos: PhotoSnap[];
  volumeHudVisible: boolean;
  onLaunchApp: (appId: string) => void;
  onGoHome: () => void;
  onCloseRecent: (appId: string) => void;
  onToggleRecents: () => void;
  onToggleLock: () => void;
  onUpdateSettings: (patch: Partial<PhoneSettings>) => void;
  onVolumeStep: (delta: number) => void;
  onNotesChange: (notes: NoteItem[]) => void;
  onWalletChange: (txs: WalletTx[]) => void;
  onPhotosChange: (photos: PhotoSnap[]) => void;
  onLog: (category: 'App' | 'System' | 'Network' | 'APK' | 'Capture', message: string) => void;
}

const FRAME_COLORS: Record<FrameFinish, { outer: string; rim: string; btn: string }> = {
  'titanium-black': {
    outer: 'linear-gradient(145deg, #272B33 0%, #111318 55%, #1E222A 100%)',
    rim: '#374151',
    btn: '#2A2F3A',
  },
  'natural-silver': {
    outer: 'linear-gradient(145deg, #E2E6EC 0%, #B8BFC9 55%, #D5DAE2 100%)',
    rim: '#94A3B8',
    btn: '#CBD5E1',
  },
  'deep-slate': {
    outer: 'linear-gradient(145deg, #334155 0%, #1E293B 55%, #0F172A 100%)',
    rim: '#475569',
    btn: '#334155',
  },
};

export function PhoneFrame({
  device,
  androidVersion,
  orientation,
  scale,
  frameFinish,
  settings,
  location,
  apps,
  activeAppId,
  recentAppIds,
  locked,
  recentsOpen,
  notes,
  walletTx,
  photos,
  volumeHudVisible,
  onLaunchApp,
  onGoHome,
  onCloseRecent,
  onToggleRecents,
  onToggleLock,
  onUpdateSettings,
  onVolumeStep,
  onNotesChange,
  onWalletChange,
  onPhotosChange,
  onLog,
}: Props) {
  const [clock, setClock] = useState(() => new Date());
  const [controlOpen, setControlOpen] = useState(false);
  const [homeQuery, setHomeQuery] = useState('');

  useEffect(() => {
    const id = window.setInterval(() => setClock(new Date()), 10000);
    return () => window.clearInterval(id);
  }, []);

  const w = orientation === 'portrait' ? device.width : device.height;
  const h = orientation === 'portrait' ? device.height : Math.min(device.width + 60, 470);
  const wallpaper = WALLPAPERS.find((wp) => wp.id === settings.wallpaperId) ?? WALLPAPERS[0];
  const palette = FRAME_COLORS[frameFinish];
  const isOffline = settings.airplaneMode || !settings.wifi;
  const activeApp = apps.find((a) => a.id === activeAppId) ?? null;

  const isLightStatusText =
    locked ||
    !activeApp ||
    recentsOpen ||
    settings.phoneDarkMode ||
    ['weather', 'music', 'camera'].includes(activeApp.id);

  const dockedApps = apps.filter((a) => a.docked);
  const gridApps = apps.filter(
    (a) => !a.docked && (!homeQuery.trim() || a.name.toLowerCase().includes(homeQuery.trim().toLowerCase())),
  );

  const timeStr = clock.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  const dateStr = clock.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });

  const outerWidth = w + device.bezel * 2;
  const outerHeight = h + device.bezel * 2;
  const dimOpacity = Math.max(0, (100 - settings.brightness) / 100) * 0.65;

  const renderAppContent = (app: MobileAppMeta) => {
    if (!app.isBuiltIn && app.customApp) {
      return <CustomAppRunner app={app.customApp} offline={isOffline} />;
    }
    switch (app.id) {
      case 'calculator':
        return <CalculatorApp dark={settings.phoneDarkMode} />;
      case 'notes':
        return <NotesApp dark={settings.phoneDarkMode} notes={notes} onChange={onNotesChange} />;
      case 'clock':
        return <ClockApp dark={settings.phoneDarkMode} volume={settings.volume} silent={settings.silent} />;
      case 'weather':
        return <WeatherApp location={location} offline={isOffline} />;
      case 'wallet':
        return <WalletApp dark={settings.phoneDarkMode} transactions={walletTx} onChange={onWalletChange} />;
      case 'game2048':
        return <Game2048App dark={settings.phoneDarkMode} />;
      case 'music':
        return (
          <MusicApp
            volume={settings.volume}
            silent={settings.silent}
            onVolumeChange={(v) => onUpdateSettings({ volume: v, silent: v === 0 })}
          />
        );
      case 'camera':
        return (
          <CameraApp
            photos={photos}
            onPhotosChange={onPhotosChange}
            onCaptureLog={(m) => onLog('Capture', m)}
          />
        );
      case 'browser':
        return <BrowserApp dark={settings.phoneDarkMode} offline={isOffline} />;
      case 'settings':
        return <SettingsApp device={device} androidVersion={androidVersion} settings={settings} onUpdate={onUpdateSettings} />;
      default:
        return null;
    }
  };

  return (
    <div
      className="relative flex items-center justify-center shrink-0 transition-transform duration-200"
      style={{
        width: outerWidth * scale,
        height: outerHeight * scale,
      }}
    >
      <div
        className="relative origin-center transition-transform duration-200"
        style={{
          width: outerWidth,
          height: outerHeight,
          transform: `scale(${scale})`,
          padding: device.bezel,
          borderRadius: device.radius,
          background: palette.outer,
          boxShadow: `0 0 0 1.5px ${palette.rim}, 0 28px 60px -20px rgba(15, 23, 42, 0.45)`,
        }}
      >
        {/* Physical Volume Buttons (left edge) */}
        <button
          onClick={() => onVolumeStep(10)}
          title="Volume Up"
          aria-label="Volume Up"
          className="absolute -left-[4px] top-[120px] w-[4px] h-[44px] rounded-l-sm hover:brightness-125 transition-all cursor-pointer"
          style={{ backgroundColor: palette.btn }}
        />
        <button
          onClick={() => onVolumeStep(-10)}
          title="Volume Down"
          aria-label="Volume Down"
          className="absolute -left-[4px] top-[174px] w-[4px] h-[44px] rounded-l-sm hover:brightness-125 transition-all cursor-pointer"
          style={{ backgroundColor: palette.btn }}
        />
        {/* Physical Power Button (right edge) */}
        <button
          onClick={onToggleLock}
          title={locked ? 'Wake screen' : 'Lock screen'}
          aria-label={locked ? 'Wake screen' : 'Lock screen'}
          className="absolute -right-[4px] top-[148px] w-[4px] h-[64px] rounded-r-sm hover:brightness-125 transition-all cursor-pointer"
          style={{ backgroundColor: palette.btn }}
        />

        {/* Inner Display Screen */}
        <div
          className={`relative w-full h-full overflow-hidden flex flex-col bg-slate-950 ${
            settings.showTouchCursor ? 'cursor-pointer' : ''
          }`}
          style={{
            borderRadius: Math.max(10, device.radius - device.bezel),
          }}
        >
          {/* Wallpaper background (visible on Home / Lock / Recents) */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{ background: wallpaper.fallbackGradient }}
          />
          <img
            src={wallpaper.src}
            alt={wallpaper.label}
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover pointer-events-none select-none"
          />
          {/* Measured scrim for crisp app icon legibility */}
          <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-black/15 to-black/45 pointer-events-none" />

          {/* Status Bar */}
          <button
            type="button"
            onClick={() => !locked && setControlOpen((v) => !v)}
            className={`relative z-30 h-9 px-5 flex items-center justify-between text-[12px] font-medium shrink-0 transition-colors ${
              isLightStatusText ? 'text-white' : 'text-slate-900'
            } ${
              activeApp && !locked && !recentsOpen
                ? settings.phoneDarkMode || ['weather', 'music', 'camera'].includes(activeApp.id)
                  ? 'bg-black/25 backdrop-blur-sm'
                  : 'bg-white/75 backdrop-blur-sm'
                : 'bg-transparent'
            }`}
            title="Click to open Quick Settings"
          >
            <span className="font-mono tabular-nums font-semibold tracking-tight">{timeStr}</span>

            {/* Notch / Punch hole */}
            {device.notch === 'dynamic-island' && (
              <span className="absolute left-1/2 -translate-x-1/2 top-2 w-[90px] h-[22px] rounded-full bg-black" />
            )}
            {device.notch === 'punch-hole' && (
              <span className="absolute left-1/2 -translate-x-1/2 top-2.5 w-3 h-3 rounded-full bg-black ring-1 ring-white/15" />
            )}

            <div className="flex items-center gap-1.5">
              {settings.silent && <VolumeX className="w-3.5 h-3.5" />}
              {settings.airplaneMode ? (
                <Plane className="w-3.5 h-3.5" />
              ) : (
                <>
                  <Signal className="w-3.5 h-3.5" />
                  {settings.wifi ? <Wifi className="w-3.5 h-3.5" /> : <WifiOff className="w-3.5 h-3.5 opacity-60" />}
                </>
              )}
              <span className="flex items-center gap-0.5 font-mono tabular-nums text-[11px]">
                {settings.charging && <BatteryCharging className="w-3.5 h-3.5 text-emerald-400" />}
                {settings.battery}%
              </span>
            </div>
          </button>

          {/* Main Viewport */}
          <div className="relative flex-1 overflow-hidden z-10">
            {locked ? (
              <div className="h-full flex flex-col items-center justify-between py-12 px-6 text-white">
                <div className="text-center mt-4">
                  <Lock className="w-5 h-5 mx-auto mb-3 opacity-80" />
                  <div className="text-[64px] font-display font-semibold leading-none tracking-tight tabular-nums">
                    {timeStr}
                  </div>
                  <div className="text-sm text-white/85 mt-2 capitalize">{dateStr}</div>
                  <div className="text-xs text-white/75 mt-1">
                    {location.name} · {location.tempC}°C
                  </div>
                  <div className="text-[11px] text-white/60 mt-1 font-mono">
                    {device.os === 'android' ? `${androidVersion.label} · API ${androidVersion.apiLevel}` : device.osVersion}
                  </div>
                </div>

                <div className="w-full max-w-[240px] text-center">
                  <button
                    onClick={onToggleLock}
                    className="w-full py-3 rounded-2xl bg-white/20 hover:bg-white/30 backdrop-blur-md border border-white/25 text-sm font-medium transition-colors"
                  >
                    Unlock Screen
                  </button>
                  <p className="text-[11px] text-white/65 mt-3">Or press the Power button on the right</p>
                </div>
              </div>
            ) : recentsOpen ? (
              <div className="h-full bg-black/55 backdrop-blur-md p-4 flex flex-col text-white">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm font-semibold">Recent Apps</span>
                  <button onClick={onToggleRecents} className="text-xs text-teal-300 font-medium">
                    Close
                  </button>
                </div>
                {recentAppIds.length === 0 ? (
                  <div className="flex-1 flex flex-col items-center justify-center text-xs text-white/70">
                    No running apps right now.
                  </div>
                ) : (
                  <div className="flex-1 overflow-y-auto phone-scroll space-y-2.5">
                    {recentAppIds.map((rid) => {
                      const a = apps.find((x) => x.id === rid);
                      if (!a) return null;
                      return (
                        <div
                          key={rid}
                          className="rounded-2xl bg-white/15 border border-white/15 p-3 flex items-center justify-between gap-3"
                        >
                          <button
                            onClick={() => onLaunchApp(a.id)}
                            className="flex-1 flex items-center gap-3 text-left min-w-0"
                          >
                            <div
                              className="w-10 h-10 rounded-xl flex items-center justify-center text-white shrink-0"
                              style={{ backgroundColor: a.accentColor }}
                            >
                              <AppGlyph name={a.iconName} className="w-5 h-5" />
                            </div>
                            <div className="min-w-0">
                              <div className="text-sm font-semibold truncate">{a.name}</div>
                              <div className="text-[11px] text-white/70 truncate">{a.category}</div>
                            </div>
                          </button>
                          <button
                            onClick={() => onCloseRecent(rid)}
                            className="w-8 h-8 rounded-full hover:bg-white/15 flex items-center justify-center"
                            aria-label={`Close ${a.name}`}
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            ) : activeApp ? (
              <div
                key={activeApp.id}
                className={`h-full w-full animate-app-launch ${settings.fontScale === 'large' ? 'text-[106%]' : ''}`}
              >
                {renderAppContent(activeApp)}
              </div>
            ) : (
              /* Home Screen */
              <div className="h-full flex flex-col justify-between px-5 pt-4 pb-3 text-white">
                <div>
                  {/* Widget row */}
                  <div className="rounded-2xl bg-black/25 backdrop-blur-md border border-white/15 px-4 py-3 mb-4 flex items-center justify-between">
                    <div>
                      <div className="text-xl font-display font-semibold tabular-nums leading-none">{timeStr}</div>
                      <div className="text-[11px] text-white/80 mt-1 capitalize">{dateStr}</div>
                    </div>
                    <button
                      onClick={() => onLaunchApp('weather')}
                      className="text-right hover:opacity-90"
                    >
                      <div className="text-lg font-mono font-semibold tabular-nums leading-none">
                        {isOffline ? '--°' : `${location.tempC}°C`}
                      </div>
                      <div className="text-[11px] text-white/80 mt-1">{location.name}</div>
                    </button>
                  </div>

                  {/* Quick search bar */}
                  <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-white/15 backdrop-blur-md border border-white/15 mb-5">
                    <Search className="w-3.5 h-3.5 text-white/80 shrink-0" />
                    <input
                      value={homeQuery}
                      onChange={(e) => setHomeQuery(e.target.value)}
                      placeholder="Search apps on phone..."
                      className="w-full bg-transparent text-xs text-white placeholder:text-white/70 outline-none"
                    />
                  </div>

                  {/* App Grid */}
                  <div className="grid grid-cols-4 gap-x-2 gap-y-4">
                    {gridApps.map((app) => (
                      <button
                        key={app.id}
                        onClick={() => onLaunchApp(app.id)}
                        className="flex flex-col items-center gap-1.5 group active:scale-95 transition-transform"
                      >
                        <div
                          className="w-[52px] h-[52px] rounded-[16px] flex items-center justify-center text-white shadow-md shadow-black/25 ring-1 ring-white/15 group-hover:brightness-110 transition-all"
                          style={{ backgroundColor: app.accentColor }}
                        >
                          <AppGlyph name={app.iconName} className="w-6 h-6" />
                        </div>
                        <span className="text-[11px] font-medium text-white drop-shadow truncate max-w-[68px]">
                          {app.name}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Dock */}
                <div className="mt-4 rounded-[22px] bg-black/30 backdrop-blur-xl border border-white/15 px-3 py-2.5 grid grid-cols-4 gap-2">
                  {dockedApps.map((app) => (
                    <button
                      key={app.id}
                      onClick={() => onLaunchApp(app.id)}
                      className="flex flex-col items-center justify-center active:scale-95 transition-transform"
                      title={app.name}
                    >
                      <div
                        className="w-[48px] h-[48px] rounded-[15px] flex items-center justify-center text-white shadow-md ring-1 ring-white/15 hover:brightness-110"
                        style={{ backgroundColor: app.accentColor }}
                      >
                        <AppGlyph name={app.iconName} className="w-5 h-5" />
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Quick Settings / Control Center Overlay */}
            {controlOpen && !locked && (
              <div className="absolute inset-0 z-40 bg-black/50 backdrop-blur-md p-4 flex flex-col">
                <div className="flex items-center justify-between text-white text-xs mb-3">
                  <span className="font-semibold">
                    {device.os === 'android' ? `Quick Settings · ${androidVersion.label}` : 'Control Center'}
                  </span>
                  <button
                    onClick={() => setControlOpen(false)}
                    className="w-7 h-7 rounded-full bg-white/15 flex items-center justify-center"
                    aria-label="Close panel"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2.5 mb-4">
                  <button
                    onClick={() => onUpdateSettings({ wifi: !settings.wifi, airplaneMode: false })}
                    className={`p-3 flex items-center gap-2.5 text-left text-xs font-medium ${
                      androidVersion.style === 'classic' && device.os === 'android' ? 'rounded-xl' : 'rounded-full px-4'
                    } ${
                      settings.wifi && !settings.airplaneMode ? 'bg-[#0F766E] text-white' : 'bg-white/15 text-white'
                    }`}
                  >
                    <Wifi className="w-4 h-4" />
                    <span>Wi-Fi</span>
                  </button>
                  <button
                    onClick={() => onUpdateSettings({ airplaneMode: !settings.airplaneMode })}
                    className={`p-3 flex items-center gap-2.5 text-left text-xs font-medium ${
                      androidVersion.style === 'classic' && device.os === 'android' ? 'rounded-xl' : 'rounded-full px-4'
                    } ${
                      settings.airplaneMode ? 'bg-amber-600 text-white' : 'bg-white/15 text-white'
                    }`}
                  >
                    <Plane className="w-4 h-4" />
                    <span>Airplane</span>
                  </button>
                  <button
                    onClick={() => onUpdateSettings({ bluetooth: !settings.bluetooth })}
                    className={`p-3 flex items-center gap-2.5 text-left text-xs font-medium ${
                      androidVersion.style === 'classic' && device.os === 'android' ? 'rounded-xl' : 'rounded-full px-4'
                    } ${
                      settings.bluetooth ? 'bg-blue-600 text-white' : 'bg-white/15 text-white'
                    }`}
                  >
                    <Bluetooth className="w-4 h-4" />
                    <span>Bluetooth</span>
                  </button>
                  <button
                    onClick={() => onUpdateSettings({ phoneDarkMode: !settings.phoneDarkMode })}
                    className={`p-3 flex items-center gap-2.5 text-left text-xs font-medium ${
                      androidVersion.style === 'classic' && device.os === 'android' ? 'rounded-xl' : 'rounded-full px-4'
                    } ${
                      settings.phoneDarkMode ? 'bg-slate-800 text-teal-300 ring-1 ring-white/20' : 'bg-white/90 text-slate-900'
                    }`}
                  >
                    {settings.phoneDarkMode ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
                    <span>{settings.phoneDarkMode ? 'Dark' : 'Light'}</span>
                  </button>
                </div>

                <div className="rounded-2xl bg-white/15 p-3.5 text-white space-y-3">
                  <div>
                    <div className="flex justify-between text-[11px] mb-1">
                      <span>Brightness</span>
                      <span className="font-mono tabular-nums">{settings.brightness}%</span>
                    </div>
                    <input
                      type="range"
                      min={35}
                      max={100}
                      value={settings.brightness}
                      onChange={(e) => onUpdateSettings({ brightness: Number(e.target.value) })}
                      className="w-full accent-white"
                    />
                  </div>
                  <div>
                    <div className="flex justify-between text-[11px] mb-1">
                      <span>Volume</span>
                      <span className="font-mono tabular-nums">{settings.silent ? 0 : settings.volume}%</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={settings.silent ? 0 : settings.volume}
                      onChange={(e) =>
                        onUpdateSettings({ volume: Number(e.target.value), silent: Number(e.target.value) === 0 })
                      }
                      className="w-full accent-white"
                    />
                  </div>
                </div>

                <button
                  onClick={() => setControlOpen(false)}
                  className="mt-auto mx-auto w-24 h-1.5 rounded-full bg-white/40"
                  aria-label="Close"
                />
              </div>
            )}

            {/* Floating Volume HUD */}
            {volumeHudVisible && (
              <div className="absolute right-3 top-14 z-50 w-10 rounded-2xl bg-black/75 backdrop-blur-md p-2 flex flex-col items-center gap-2 text-white pointer-events-none">
                {settings.silent || settings.volume === 0 ? (
                  <VolumeX className="w-4 h-4 text-red-400" />
                ) : (
                  <Volume2 className="w-4 h-4 text-teal-300" />
                )}
                <div className="w-1.5 h-20 rounded-full bg-white/20 overflow-hidden flex flex-col justify-end">
                  <div
                    className="w-full bg-white rounded-full transition-all duration-100"
                    style={{ height: `${settings.silent ? 0 : settings.volume}%` }}
                  />
                </div>
                <span className="text-[10px] font-mono tabular-nums">{settings.silent ? 0 : settings.volume}</span>
              </div>
            )}
          </div>

          {/* Bottom Navigation Bar */}
          {device.os === 'android' ? (
            <div
              className={`relative z-30 h-10 flex items-center justify-around shrink-0 ${
                activeApp && !locked && !recentsOpen && !settings.phoneDarkMode && !['weather', 'music', 'camera'].includes(activeApp.id)
                  ? 'bg-white text-slate-700 border-t border-slate-200/70'
                  : 'bg-black/45 backdrop-blur-md text-white/90'
              }`}
            >
              <button
                onClick={() => {
                  if (controlOpen) {
                    setControlOpen(false);
                  } else if (recentsOpen) {
                    onToggleRecents();
                  } else if (activeApp) {
                    onGoHome();
                  }
                }}
                className="w-14 h-full flex items-center justify-center hover:opacity-75"
                aria-label="Back"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => {
                  setControlOpen(false);
                  onGoHome();
                }}
                className="w-14 h-full flex items-center justify-center hover:opacity-75"
                aria-label="Home"
              >
                <Circle className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => {
                  setControlOpen(false);
                  onToggleRecents();
                }}
                className="w-14 h-full flex items-center justify-center hover:opacity-75"
                aria-label="Recent apps"
              >
                <Square className="w-3 h-3" />
              </button>
            </div>
          ) : (
            <div className="relative z-30 h-6 flex items-center justify-center bg-transparent shrink-0">
              <button
                onClick={() => {
                  setControlOpen(false);
                  onGoHome();
                }}
                className={`w-32 h-1.5 rounded-full transition-opacity hover:opacity-100 ${
                  isLightStatusText ? 'bg-white/75' : 'bg-slate-800/60'
                }`}
                aria-label="Home"
                title="Go to Home Screen"
              />
            </div>
          )}

          {/* Brightness overlay */}
          {dimOpacity > 0 && (
            <div
              className="absolute inset-0 bg-black pointer-events-none z-50 transition-opacity duration-150"
              style={{ opacity: dimOpacity }}
            />
          )}
        </div>
      </div>
    </div>
  );
}
