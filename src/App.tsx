import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Camera,
  Cast,
  FileArchive,
  FlipHorizontal2,
  Grid2x2,
  Home,
  Lock,
  Maximize2,
  Moon,
  PanelRightClose,
  PanelRightOpen,
  RotateCw,
  Settings,
  Smartphone,
  Sun,
  Unlock,
  X,
} from 'lucide-react';
import {
  ActivityLogEntry,
  ApkInspectionReport,
  CustomAppDefinition,
  FrameFinish,
  GpsLocation,
  MobileAppMeta,
  NoteItem,
  Orientation,
  PhoneSettings,
  PhotoSnap,
  ScreenshotItem,
  WalletTx,
  WorkbenchTab,
} from './types/emulator';
import {
  ANDROID_VERSIONS,
  BUILT_IN_APPS,
  DEFAULT_CUSTOM_APPS,
  DEFAULT_PHONE_SETTINGS,
  DEVICE_PROFILES,
  GPS_LOCATIONS,
  INITIAL_NOTES,
  INITIAL_WALLET_TX,
} from './data/presets';
import { loadStorage, saveStorage } from './utils/storage';
import { soundEngine } from './utils/audioSynth';
import { PhoneFrame } from './components/PhoneFrame';
import { InspectorPanel } from './components/InspectorPanel';
import { AppStoreView } from './components/AppStoreView';
import { ApkInspectorView } from './components/ApkInspectorView';
import { PcSettingsView } from './components/PcSettingsView';
import { MirrorProjectionView } from './components/MirrorProjectionView';
import { PWAInstallButton } from './components/PWAInstallButton';
import { OfflineBanner } from './components/OfflineBanner';
import { AppGlyph } from './components/AppGlyph';

export default function App() {
  const [studioDark, setStudioDark] = useState<boolean>(() => loadStorage('msakuzi_studio_dark', false));
  const [tab, setTab] = useState<WorkbenchTab>('emulator');
  const [deviceId, setDeviceId] = useState<string>(() => loadStorage('msakuzi_device_id', DEVICE_PROFILES[0].id));
  const [androidVersionId, setAndroidVersionId] = useState<string>(() =>
    loadStorage('msakuzi_android_version_id', 'android-12'),
  );
  const [projectorOpen, setProjectorOpen] = useState(false);
  const [projectorFlip, setProjectorFlip] = useState(false);
  const [orientation, setOrientation] = useState<Orientation>('portrait');
  const [frameFinish, setFrameFinish] = useState<FrameFinish>(() =>
    loadStorage<FrameFinish>('msakuzi_frame_finish', 'titanium-black'),
  );
  const [zoomMode, setZoomMode] = useState<'fit' | '75' | '90' | '100'>('fit');
  const [inspectorOpen, setInspectorOpen] = useState(true);

  const [phoneSettings, setPhoneSettings] = useState<PhoneSettings>(() =>
    loadStorage('msakuzi_phone_settings', DEFAULT_PHONE_SETTINGS),
  );
  const [locationId, setLocationId] = useState<string>(() => loadStorage('msakuzi_location_id', GPS_LOCATIONS[0].id));
  const [customApps, setCustomApps] = useState<CustomAppDefinition[]>(() =>
    loadStorage('msakuzi_custom_apps', DEFAULT_CUSTOM_APPS),
  );
  const [notes, setNotes] = useState<NoteItem[]>(() => loadStorage('msakuzi_notes', INITIAL_NOTES));
  const [walletTx, setWalletTx] = useState<WalletTx[]>(() => loadStorage('msakuzi_wallet_tx', INITIAL_WALLET_TX));
  const [photos, setPhotos] = useState<PhotoSnap[]>(() => loadStorage('msakuzi_photos', []));

  const [activeAppId, setActiveAppId] = useState<string | null>(null);
  const [recentAppIds, setRecentAppIds] = useState<string[]>([]);
  const [locked, setLocked] = useState(false);
  const [recentsOpen, setRecentsOpen] = useState(false);
  const [volumeHudVisible, setVolumeHudVisible] = useState(false);
  const [screenshots, setScreenshots] = useState<ScreenshotItem[]>([]);
  const [logs, setLogs] = useState<ActivityLogEntry[]>([
    {
      id: 'init-1',
      time: new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      category: 'System',
      message: 'Msakuzi Run APK in Windows is ready.',
    },
  ]);
  const [toast, setToast] = useState<string | null>(null);
  const [stageSize, setStageSize] = useState({ width: 820, height: 760 });
  const stageRef = useRef<HTMLDivElement | null>(null);
  const volTimerRef = useRef<number | null>(null);

  const device = useMemo(
    () => DEVICE_PROFILES.find((d) => d.id === deviceId) ?? DEVICE_PROFILES[0],
    [deviceId],
  );
  const androidVersion = useMemo(
    () => ANDROID_VERSIONS.find((v) => v.id === androidVersionId) ?? ANDROID_VERSIONS[1],
    [androidVersionId],
  );
  const location = useMemo(
    () => GPS_LOCATIONS.find((l) => l.id === locationId) ?? GPS_LOCATIONS[0],
    [locationId],
  );

  const allApps: MobileAppMeta[] = useMemo(() => {
    const customMeta: MobileAppMeta[] = customApps.map((c) => ({
      id: c.id,
      name: c.name,
      category: c.category,
      description: c.description,
      accentColor: c.accentColor,
      isBuiltIn: false,
      iconName: c.mode === 'html' ? 'Code2' : 'Globe',
      customApp: c,
    }));
    return [...BUILT_IN_APPS, ...customMeta];
  }, [customApps]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', studioDark);
    saveStorage('msakuzi_studio_dark', studioDark);
  }, [studioDark]);

  useEffect(() => saveStorage('msakuzi_device_id', deviceId), [deviceId]);
  useEffect(() => saveStorage('msakuzi_android_version_id', androidVersionId), [androidVersionId]);
  useEffect(() => saveStorage('msakuzi_frame_finish', frameFinish), [frameFinish]);
  useEffect(() => saveStorage('msakuzi_phone_settings', phoneSettings), [phoneSettings]);
  useEffect(() => saveStorage('msakuzi_location_id', locationId), [locationId]);
  useEffect(() => saveStorage('msakuzi_custom_apps', customApps), [customApps]);
  useEffect(() => saveStorage('msakuzi_notes', notes), [notes]);
  useEffect(() => saveStorage('msakuzi_wallet_tx', walletTx), [walletTx]);
  useEffect(() => saveStorage('msakuzi_photos', photos), [photos]);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const measure = () => {
      setStageSize({ width: el.clientWidth, height: el.clientHeight });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [tab, inspectorOpen]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 2400);
  }, []);

  const addLog = useCallback((category: ActivityLogEntry['category'], message: string) => {
    setLogs((prev) => [
      {
        id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        time: new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        category,
        message,
      },
      ...prev,
    ].slice(0, 40));
  }, []);

  const updatePhoneSettings = useCallback(
    (patch: Partial<PhoneSettings>) => {
      setPhoneSettings((prev) => ({ ...prev, ...patch }));
      if (patch.airplaneMode !== undefined) {
        addLog('Network', patch.airplaneMode ? 'Airplane Mode enabled' : 'Airplane Mode disabled');
      }
      if (patch.wifi !== undefined) {
        addLog('Network', patch.wifi ? 'Wi-Fi enabled' : 'Wi-Fi disabled');
      }
    },
    [addLog],
  );

  const launchApp = useCallback(
    (appId: string) => {
      const target = allApps.find((a) => a.id === appId);
      if (!target) return;
      soundEngine.playClick(phoneSettings.volume, phoneSettings.silent);
      setLocked(false);
      setRecentsOpen(false);
      setActiveAppId(appId);
      setRecentAppIds((prev) => [appId, ...prev.filter((id) => id !== appId)].slice(0, 8));
      setTab('emulator');
      addLog('App', `Launched ${target.name}`);
    },
    [allApps, phoneSettings.volume, phoneSettings.silent, addLog],
  );

  const goHome = useCallback(() => {
    soundEngine.playClick(phoneSettings.volume, phoneSettings.silent);
    setRecentsOpen(false);
    setActiveAppId(null);
  }, [phoneSettings.volume, phoneSettings.silent]);

  const toggleLock = useCallback(() => {
    soundEngine.playClick(phoneSettings.volume, phoneSettings.silent);
    setLocked((prev) => {
      const next = !prev;
      addLog('System', next ? 'Screen locked' : 'Screen unlocked');
      return next;
    });
    setRecentsOpen(false);
  }, [phoneSettings.volume, phoneSettings.silent, addLog]);

  const toggleOrientation = useCallback(() => {
    setOrientation((prev) => {
      const next = prev === 'portrait' ? 'landscape' : 'portrait';
      addLog('System', `Orientation: ${next === 'portrait' ? 'Portrait' : 'Landscape'}`);
      return next;
    });
  }, [addLog]);

  const handleVolumeStep = useCallback((delta: number) => {
    setPhoneSettings((prev) => {
      const base = prev.silent ? 0 : prev.volume;
      const nextVol = Math.max(0, Math.min(100, base + delta));
      soundEngine.playClick(nextVol, nextVol === 0);
      return { ...prev, volume: nextVol, silent: nextVol === 0 };
    });
    setVolumeHudVisible(true);
    if (volTimerRef.current !== null) window.clearTimeout(volTimerRef.current);
    volTimerRef.current = window.setTimeout(() => setVolumeHudVisible(false), 1400);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      const k = e.key.toLowerCase();
      if (k === 'h' && tab === 'emulator') {
        goHome();
      } else if (k === 'r' && tab === 'emulator') {
        toggleOrientation();
      } else if (k === 'l' && tab === 'emulator') {
        toggleLock();
      } else if (e.key === 'Escape') {
        if (projectorOpen) setProjectorOpen(false);
        else if (tab === 'emulator') {
          if (recentsOpen) setRecentsOpen(false);
          else if (activeAppId) setActiveAppId(null);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [tab, goHome, toggleOrientation, toggleLock, recentsOpen, activeAppId, projectorOpen]);

  const computeScale = () => {
    if (zoomMode !== 'fit') return Number(zoomMode) / 100;
    const effW = (orientation === 'portrait' ? device.width : device.height) + device.bezel * 2 + 32;
    const effH =
      (orientation === 'portrait' ? device.height : Math.min(device.width + 60, 470)) + device.bezel * 2 + 32;
    const maxW = Math.max(260, stageSize.width - 28);
    const maxH = Math.max(360, stageSize.height - 28);
    const fit = Math.min(1, maxW / effW, maxH / effH);
    return Math.max(0.55, Math.round(fit * 100) / 100);
  };

  const scale = computeScale();

  const takeScreenshot = () => {
    const w = orientation === 'portrait' ? device.width : device.height;
    const h = orientation === 'portrait' ? device.height : Math.min(device.width + 60, 470);
    const activeApp = allApps.find((a) => a.id === activeAppId);
    const appLabel = locked ? 'Lock Screen' : activeApp ? activeApp.name : 'Home Screen';

    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#0F172A');
    grad.addColorStop(0.55, activeApp?.accentColor || '#0F766E');
    grad.addColorStop(1, '#1E293B');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.font = '600 18px system-ui, sans-serif';
    ctx.fillText('Msakuzi Run APK in Windows', 28, 52);

    ctx.font = '700 32px system-ui, sans-serif';
    ctx.fillText(appLabel, 28, h / 2 - 12);

    ctx.font = '400 15px monospace';
    ctx.fillStyle = 'rgba(255,255,255,0.82)';
    ctx.fillText(
      `${device.name} · ${device.os === 'android' ? androidVersion.label : device.osVersion}`,
      28,
      h / 2 + 24,
    );
    ctx.fillText(`${w} × ${h} px (${orientation})`, 28, h / 2 + 50);
    ctx.fillText(`GPS: ${location.name} (${location.tempC}°C)`, 28, h / 2 + 76);
    ctx.fillText(`Battery: ${phoneSettings.battery}% · ${new Date().toLocaleString('en-GB')}`, 28, h - 36);

    const item: ScreenshotItem = {
      id: `shot-${Date.now()}`,
      deviceName: device.name,
      appName: appLabel,
      dimensions: `${w} × ${h} px`,
      dataUrl: canvas.toDataURL('image/png'),
      createdAt: new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }),
    };
    setScreenshots((prev) => [item, ...prev].slice(0, 12));
    setInspectorOpen(true);
    addLog('Capture', `Screenshot saved (${appLabel})`);
    showToast('Screenshot saved in the right panel.');
  };

  const handleAddCustomApp = (app: CustomAppDefinition) => {
    setCustomApps((prev) => [app, ...prev]);
    addLog('App', `Installed custom app: ${app.name}`);
    showToast(`${app.name} installed on phone.`);
    setLocked(false);
    setRecentsOpen(false);
    setActiveAppId(app.id);
    setRecentAppIds((prev) => [app.id, ...prev.filter((id) => id !== app.id)].slice(0, 8));
    setTab('emulator');
  };

  const handleDeleteCustomApp = (id: string) => {
    const found = customApps.find((c) => c.id === id);
    setCustomApps((prev) => prev.filter((c) => c.id !== id));
    if (activeAppId === id) setActiveAppId(null);
    setRecentAppIds((prev) => prev.filter((x) => x !== id));
    if (found) {
      addLog('App', `Removed app: ${found.name}`);
      showToast(`${found.name} removed.`);
    }
  };

  const handleExportBackup = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      deviceId,
      androidVersionId,
      phoneSettings,
      customApps,
      notes,
      walletTx,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `msakuzi-run-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Backup file (JSON) downloaded.');
  };

  const handleResetAll = () => {
    setDeviceId(DEVICE_PROFILES[0].id);
    setAndroidVersionId('android-12');
    setOrientation('portrait');
    setFrameFinish('titanium-black');
    setPhoneSettings(DEFAULT_PHONE_SETTINGS);
    setLocationId(GPS_LOCATIONS[0].id);
    setCustomApps(DEFAULT_CUSTOM_APPS);
    setNotes(INITIAL_NOTES);
    setWalletTx(INITIAL_WALLET_TX);
    setPhotos([]);
    setScreenshots([]);
    setActiveAppId(null);
    setRecentAppIds([]);
    setLocked(false);
    addLog('System', 'All settings reset to defaults.');
    showToast('Msakuzi Run APK in Windows reset to defaults.');
  };

  const handleLocationChange = (loc: GpsLocation) => {
    setLocationId(loc.id);
    addLog('System', `GPS location changed: ${loc.name}`);
  };

  const handleApkInspected = (report: ApkInspectionReport) => {
    addLog('APK', `Inspected ${report.fileName} (${report.entryCount} entries)`);
    showToast(`Finished inspecting ${report.fileName}.`);
  };

  const navItems: Array<{ id: WorkbenchTab; label: string; icon: typeof Smartphone }> = [
    { id: 'emulator', label: 'Phone Screen', icon: Smartphone },
    { id: 'mirror', label: 'Mirror Projection', icon: Cast },
    { id: 'apps', label: 'Apps & Store', icon: Grid2x2 },
    { id: 'apk', label: 'APK Inspector', icon: FileArchive },
    { id: 'settings', label: 'Windows Setup', icon: Settings },
  ];

  return (
    <div className="min-h-screen lg:h-screen flex flex-col lg:flex-row bg-[#F4F6F8] dark:bg-[#0D1117] text-[#111827] dark:text-[#E6EDF3] overflow-x-hidden">
      {/* Left Navigation Sidebar */}
      <aside className="w-full lg:w-[252px] shrink-0 bg-white dark:bg-[#161B22] border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-slate-800 flex flex-col lg:h-full">
        <div className="h-14 px-4 flex items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-800 shrink-0">
          <button
            onClick={() => setTab('emulator')}
            className="text-sm font-display font-bold tracking-tight whitespace-nowrap truncate"
            title="Msakuzi Run APK in Windows"
          >
            Msakuzi Run APK in Windows
          </button>
          <button
            onClick={() => setStudioDark((v) => !v)}
            className="w-8 h-8 rounded-lg shrink-0 flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"
            title={studioDark ? 'Switch to light mode' : 'Switch to dark mode'}
            aria-label="Toggle theme"
          >
            {studioDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>

        <nav className="p-3 flex lg:flex-col gap-1 overflow-x-auto lg:overflow-x-visible shrink-0">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setTab(item.id)}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'bg-[#0F766E] text-white'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="hidden lg:flex flex-col flex-1 min-h-0 px-3 pt-4 pb-3 border-t border-slate-200/80 dark:border-slate-800">
          <div className="px-2 mb-2 text-xs font-medium text-slate-500 dark:text-slate-400">
            Quick Launch ({allApps.length})
          </div>
          <div className="flex-1 overflow-y-auto thin-scroll space-y-0.5 pr-1">
            {allApps.map((app) => {
              const isOpen = tab === 'emulator' && activeAppId === app.id && !locked;
              return (
                <button
                  key={app.id}
                  onClick={() => launchApp(app.id)}
                  className={`w-full flex items-center gap-2.5 px-2 py-1.5 rounded-lg text-left text-xs transition-colors ${
                    isOpen
                      ? 'bg-slate-100 dark:bg-slate-800 font-semibold text-slate-900 dark:text-white'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                  }`}
                >
                  <span
                    className="w-6 h-6 rounded-md flex items-center justify-center text-white shrink-0"
                    style={{ backgroundColor: app.accentColor }}
                  >
                    <AppGlyph name={app.iconName} className="w-3.5 h-3.5" />
                  </span>
                  <span className="truncate flex-1">{app.name}</span>
                  {recentAppIds.includes(app.id) && (
                    <span className="w-1.5 h-1.5 rounded-full bg-[#0F766E] dark:bg-teal-400 shrink-0" title="Running" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <div className="hidden lg:block p-3 border-t border-slate-200/80 dark:border-slate-800 shrink-0">
          <PWAInstallButton compact onInstalled={() => showToast('Msakuzi Run APK in Windows installed!')} />
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 lg:h-full">
        {tab === 'emulator' && (
          <>
            <header className="h-14 px-4 bg-white dark:bg-[#161B22] border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 overflow-x-auto thin-scroll shrink-0">
              <div className="flex items-center gap-2.5 shrink-0">
                <select
                  value={deviceId}
                  onChange={(e) => {
                    setDeviceId(e.target.value);
                    const found = DEVICE_PROFILES.find((d) => d.id === e.target.value);
                    if (found) addLog('System', `Device switched: ${found.name}`);
                  }}
                  aria-label="Select device"
                  className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D1117] text-xs font-medium outline-none"
                >
                  {DEVICE_PROFILES.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
                </select>

                {device.os === 'android' && (
                  <select
                    value={androidVersionId}
                    onChange={(e) => {
                      setAndroidVersionId(e.target.value);
                      const ver = ANDROID_VERSIONS.find((v) => v.id === e.target.value);
                      if (ver) {
                        addLog('System', `OS switched: ${ver.label} (API ${ver.apiLevel})`);
                        showToast(`${ver.label} active (API ${ver.apiLevel})`);
                      }
                    }}
                    aria-label="Select Android version"
                    className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D1117] text-xs font-medium outline-none"
                  >
                    {ANDROID_VERSIONS.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.label} (API {v.apiLevel})
                      </option>
                    ))}
                  </select>
                )}

                <div className="hidden sm:flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-[#0D1117]">
                  {(['fit', '75', '90', '100'] as const).map((z) => (
                    <button
                      key={z}
                      onClick={() => setZoomMode(z)}
                      className={`px-2 py-1 rounded-md text-xs font-medium whitespace-nowrap ${
                        zoomMode === z
                          ? 'bg-white dark:bg-[#1E2530] text-slate-900 dark:text-slate-100 shadow-sm'
                          : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {z === 'fit' ? 'Fit' : `${z}%`}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  onClick={goHome}
                  className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap"
                  title="Home Screen (H)"
                >
                  <Home className="w-3.5 h-3.5" />
                  <span className="hidden md:inline">Home</span>
                </button>
                <button
                  onClick={toggleOrientation}
                  className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap"
                  title="Rotate (R)"
                >
                  <RotateCw className="w-3.5 h-3.5" />
                  <span className="hidden md:inline">Rotate</span>
                </button>
                <button
                  onClick={toggleLock}
                  className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap"
                  title="Lock / Wake (L)"
                >
                  {locked ? <Unlock className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
                  <span className="hidden md:inline">{locked ? 'Wake' : 'Lock'}</span>
                </button>
                <button
                  onClick={() => setProjectorOpen(true)}
                  className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap"
                  title="Mirror Projection"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                  <span className="hidden xl:inline">Mirror</span>
                </button>
                <button
                  onClick={takeScreenshot}
                  className="px-3 py-1.5 rounded-lg bg-[#0F766E] hover:bg-[#0D665F] text-white text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  <Camera className="w-3.5 h-3.5" />
                  <span>Screenshot</span>
                </button>
                <button
                  onClick={() => setInspectorOpen((v) => !v)}
                  className="hidden lg:inline-flex w-8 h-8 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 items-center justify-center"
                  title={inspectorOpen ? 'Hide controls' : 'Show controls'}
                  aria-label="Toggle controls panel"
                >
                  {inspectorOpen ? <PanelRightClose className="w-4 h-4" /> : <PanelRightOpen className="w-4 h-4" />}
                </button>
              </div>
            </header>

            <div className="flex-1 flex flex-col lg:flex-row min-h-0">
              <main
                ref={stageRef}
                className="flex-1 min-h-[600px] lg:min-h-0 studio-grid-bg flex flex-col items-center justify-center p-4 lg:p-6 overflow-auto relative"
              >
                <PhoneFrame
                  device={device}
                  androidVersion={androidVersion}
                  orientation={orientation}
                  scale={scale}
                  frameFinish={frameFinish}
                  settings={phoneSettings}
                  location={location}
                  apps={allApps}
                  activeAppId={activeAppId}
                  recentAppIds={recentAppIds}
                  locked={locked}
                  recentsOpen={recentsOpen}
                  notes={notes}
                  walletTx={walletTx}
                  photos={photos}
                  volumeHudVisible={volumeHudVisible}
                  onLaunchApp={launchApp}
                  onGoHome={goHome}
                  onCloseRecent={(rid) => {
                    setRecentAppIds((prev) => prev.filter((id) => id !== rid));
                    if (activeAppId === rid) setActiveAppId(null);
                  }}
                  onToggleRecents={() => setRecentsOpen((v) => !v)}
                  onToggleLock={toggleLock}
                  onUpdateSettings={updatePhoneSettings}
                  onVolumeStep={handleVolumeStep}
                  onNotesChange={setNotes}
                  onWalletChange={setWalletTx}
                  onPhotosChange={setPhotos}
                  onLog={addLog}
                />

                <div className="mt-3 text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2 font-mono tabular-nums">
                  <span>{device.name}</span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {orientation === 'portrait'
                      ? `${device.width}×${device.height}`
                      : `${device.height}×${Math.min(device.width + 60, 470)}`}{' '}
                    px
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{Math.round(scale * 100)}%</span>
                </div>
              </main>

              {inspectorOpen && (
                <InspectorPanel
                  device={device}
                  orientation={orientation}
                  frameFinish={frameFinish}
                  settings={phoneSettings}
                  location={location}
                  logs={logs}
                  screenshots={screenshots}
                  onFrameFinishChange={setFrameFinish}
                  onUpdateSettings={updatePhoneSettings}
                  onLocationChange={handleLocationChange}
                  onClearLogs={() => setLogs([])}
                  onDeleteScreenshot={(id) => setScreenshots((prev) => prev.filter((s) => s.id !== id))}
                />
              )}
            </div>
          </>
        )}

        {tab === 'mirror' && (
          <MirrorProjectionView
            device={device}
            androidVersion={androidVersion}
            orientation={orientation}
            onOpenProjector={() => setProjectorOpen(true)}
            onLog={addLog}
            onToast={showToast}
          />
        )}

        {tab === 'apps' && (
          <AppStoreView
            builtInApps={BUILT_IN_APPS}
            customApps={customApps}
            onLaunchApp={launchApp}
            onAddCustomApp={handleAddCustomApp}
            onDeleteCustomApp={handleDeleteCustomApp}
          />
        )}

        {tab === 'apk' && <ApkInspectorView onInspected={handleApkInspected} />}

        {tab === 'settings' && (
          <PcSettingsView
            studioDark={studioDark}
            onToggleStudioDark={() => setStudioDark((v) => !v)}
            onExportBackup={handleExportBackup}
            onResetAll={handleResetAll}
          />
        )}
      </div>

      {/* Fullscreen Projector / Mirror Overlay */}
      {projectorOpen && (
        <div className="fixed inset-0 z-50 bg-[#0A0E14] text-white flex flex-col">
          <div className="h-14 px-5 flex items-center justify-between border-b border-slate-800 shrink-0">
            <div className="text-sm font-semibold truncate">
              Mirror Projection · {device.name} ({device.os === 'android' ? androidVersion.label : device.osVersion})
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => setProjectorFlip((v) => !v)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 ${
                  projectorFlip ? 'bg-[#0F766E] text-white' : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
                }`}
              >
                <FlipHorizontal2 className="w-3.5 h-3.5" />
                Flip Mirror
              </button>
              <button
                onClick={toggleOrientation}
                className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium inline-flex items-center gap-1.5"
              >
                <RotateCw className="w-3.5 h-3.5" />
                Rotate
              </button>
              <button
                onClick={() => {
                  if (document.fullscreenElement) {
                    void document.exitFullscreen();
                  } else {
                    void document.documentElement.requestFullscreen?.().catch(() => {});
                  }
                }}
                className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium inline-flex items-center gap-1.5"
              >
                <Maximize2 className="w-3.5 h-3.5" />
                Fullscreen
              </button>
              <button
                onClick={() => setProjectorOpen(false)}
                className="px-3 py-1.5 rounded-lg bg-white text-slate-900 text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <X className="w-3.5 h-3.5" />
                Close
              </button>
            </div>
          </div>
          <div className="flex-1 flex items-center justify-center p-4 overflow-auto">
            <div style={{ transform: projectorFlip ? 'scaleX(-1)' : 'none' }}>
              <PhoneFrame
                device={device}
                androidVersion={androidVersion}
                orientation={orientation}
                scale={Math.min(
                  1.05,
                  Math.max(
                    0.65,
                    (window.innerHeight - 130) /
                      (orientation === 'portrait'
                        ? device.height + device.bezel * 2
                        : Math.min(device.width + 60, 470) + device.bezel * 2),
                  ),
                )}
                frameFinish={frameFinish}
                settings={phoneSettings}
                location={location}
                apps={allApps}
                activeAppId={activeAppId}
                recentAppIds={recentAppIds}
                locked={locked}
                recentsOpen={recentsOpen}
                notes={notes}
                walletTx={walletTx}
                photos={photos}
                volumeHudVisible={volumeHudVisible}
                onLaunchApp={launchApp}
                onGoHome={goHome}
                onCloseRecent={(rid) => {
                  setRecentAppIds((prev) => prev.filter((id) => id !== rid));
                  if (activeAppId === rid) setActiveAppId(null);
                }}
                onToggleRecents={() => setRecentsOpen((v) => !v)}
                onToggleLock={toggleLock}
                onUpdateSettings={updatePhoneSettings}
                onVolumeStep={handleVolumeStep}
                onNotesChange={setNotes}
                onWalletChange={setWalletTx}
                onPhotosChange={setPhotos}
                onLog={addLog}
              />
            </div>
          </div>
        </div>
      )}

      <OfflineBanner />

      {toast && (
        <div
          role="status"
          className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-medium shadow-lg whitespace-nowrap"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
