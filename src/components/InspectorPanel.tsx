import {
  Bluetooth,
  BatteryCharging,
  Download,
  MapPin,
  Plane,
  Trash2,
  Volume2,
  VolumeX,
  Wifi,
} from 'lucide-react';
import {
  ActivityLogEntry,
  DeviceProfile,
  FrameFinish,
  GpsLocation,
  Orientation,
  PhoneSettings,
  ScreenshotItem,
} from '../types/emulator';
import { GPS_LOCATIONS } from '../data/presets';

interface Props {
  device: DeviceProfile;
  orientation: Orientation;
  frameFinish: FrameFinish;
  settings: PhoneSettings;
  location: GpsLocation;
  logs: ActivityLogEntry[];
  screenshots: ScreenshotItem[];
  onFrameFinishChange: (f: FrameFinish) => void;
  onUpdateSettings: (patch: Partial<PhoneSettings>) => void;
  onLocationChange: (loc: GpsLocation) => void;
  onClearLogs: () => void;
  onDeleteScreenshot: (id: string) => void;
}

export function InspectorPanel({
  device,
  orientation,
  frameFinish,
  settings,
  location,
  logs,
  screenshots,
  onFrameFinishChange,
  onUpdateSettings,
  onLocationChange,
  onClearLogs,
  onDeleteScreenshot,
}: Props) {
  const effectiveW = orientation === 'portrait' ? device.width : device.height;
  const effectiveH = orientation === 'portrait' ? device.height : Math.min(device.width + 60, 470);

  return (
    <aside className="w-full lg:w-[290px] xl:w-[304px] shrink-0 bg-white dark:bg-[#161B22] border-t lg:border-t-0 lg:border-l border-slate-200 dark:border-slate-800 flex flex-col lg:h-full overflow-y-auto thin-scroll">
      <div className="p-4 border-b border-slate-200 dark:border-slate-800">
        <h2 className="text-sm font-semibold">Device Controls</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
          {device.name} · {effectiveW} × {effectiveH} px
        </p>
      </div>

      <div className="p-4 space-y-5">
        <section>
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2.5">Network & Audio</div>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => onUpdateSettings({ wifi: !settings.wifi, airplaneMode: false })}
              className={`px-3 py-2 rounded-lg border text-xs font-medium flex items-center gap-2 transition-colors ${
                settings.wifi && !settings.airplaneMode
                  ? 'bg-[#0F766E] text-white border-[#0F766E]'
                  : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              <Wifi className="w-3.5 h-3.5" />
              Wi-Fi
            </button>
            <button
              onClick={() => onUpdateSettings({ airplaneMode: !settings.airplaneMode })}
              className={`px-3 py-2 rounded-lg border text-xs font-medium flex items-center gap-2 transition-colors ${
                settings.airplaneMode
                  ? 'bg-amber-600 text-white border-amber-600'
                  : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              <Plane className="w-3.5 h-3.5" />
              Airplane
            </button>
            <button
              onClick={() => onUpdateSettings({ bluetooth: !settings.bluetooth })}
              className={`px-3 py-2 rounded-lg border text-xs font-medium flex items-center gap-2 transition-colors ${
                settings.bluetooth
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              <Bluetooth className="w-3.5 h-3.5" />
              Bluetooth
            </button>
            <button
              onClick={() => onUpdateSettings({ silent: !settings.silent })}
              className={`px-3 py-2 rounded-lg border text-xs font-medium flex items-center gap-2 transition-colors ${
                settings.silent
                  ? 'bg-slate-800 text-white border-slate-800 dark:bg-slate-200 dark:text-slate-900'
                  : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              {settings.silent ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
              {settings.silent ? 'Muted' : 'Sound'}
            </button>
          </div>
        </section>

        <section className="space-y-3 pt-4 border-t border-slate-200/80 dark:border-slate-800">
          <div>
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="text-slate-600 dark:text-slate-300">Battery Level</span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => onUpdateSettings({ charging: !settings.charging })}
                  className={`text-[11px] flex items-center gap-1 font-medium ${
                    settings.charging ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400 hover:text-slate-600'
                  }`}
                  title="Toggle charging"
                >
                  <BatteryCharging className="w-3.5 h-3.5" />
                  {settings.charging ? 'Charging' : 'Charge'}
                </button>
                <span className="font-mono tabular-nums font-medium">{settings.battery}%</span>
              </div>
            </div>
            <input
              type="range"
              min={5}
              max={100}
              value={settings.battery}
              onChange={(e) => onUpdateSettings({ battery: Number(e.target.value) })}
              className="w-full accent-[#0F766E]"
            />
          </div>

          <div>
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="text-slate-600 dark:text-slate-300">Screen Brightness</span>
              <span className="font-mono tabular-nums font-medium">{settings.brightness}%</span>
            </div>
            <input
              type="range"
              min={35}
              max={100}
              value={settings.brightness}
              onChange={(e) => onUpdateSettings({ brightness: Number(e.target.value) })}
              className="w-full accent-[#0F766E]"
            />
          </div>

          <div>
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="text-slate-600 dark:text-slate-300">Volume Level</span>
              <span className="font-mono tabular-nums font-medium">{settings.silent ? 0 : settings.volume}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={settings.silent ? 0 : settings.volume}
              onChange={(e) =>
                onUpdateSettings({ volume: Number(e.target.value), silent: Number(e.target.value) === 0 })
              }
              className="w-full accent-[#0F766E]"
            />
          </div>
        </section>

        <section className="pt-4 border-t border-slate-200/80 dark:border-slate-800">
          <label className="flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">
            <MapPin className="w-3.5 h-3.5" />
            GPS Location
          </label>
          <select
            value={location.id}
            onChange={(e) => {
              const found = GPS_LOCATIONS.find((l) => l.id === e.target.value);
              if (found) onLocationChange(found);
            }}
            className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D1117] outline-none"
          >
            {GPS_LOCATIONS.map((loc) => (
              <option key={loc.id} value={loc.id}>
                {loc.name}, {loc.country} ({loc.tempC}°C)
              </option>
            ))}
          </select>
          <p className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400 mt-1.5">
            {location.lat.toFixed(4)}, {location.lng.toFixed(4)}
          </p>
        </section>

        <section className="pt-4 border-t border-slate-200/80 dark:border-slate-800">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">Frame Finish</div>
          <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-[#0D1117]">
            {([
              ['titanium-black', 'Black'],
              ['natural-silver', 'Silver'],
              ['deep-slate', 'Slate'],
            ] as const).map(([key, label]) => (
              <button
                key={key}
                onClick={() => onFrameFinishChange(key)}
                className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  frameFinish === key
                    ? 'bg-white dark:bg-[#1E2530] text-slate-900 dark:text-slate-100 shadow-sm'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </section>

        {screenshots.length > 0 && (
          <section className="pt-4 border-t border-slate-200/80 dark:border-slate-800">
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">
              Screenshots ({screenshots.length})
            </div>
            <div className="space-y-2">
              {screenshots.slice(0, 4).map((shot) => (
                <div
                  key={shot.id}
                  className="flex items-center gap-2.5 p-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0D1117]"
                >
                  <img src={shot.dataUrl} alt={shot.appName} className="w-8 h-12 rounded object-cover shrink-0 border border-slate-200 dark:border-slate-700" />
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-medium truncate">{shot.appName}</div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono tabular-nums truncate">
                      {shot.dimensions}
                    </div>
                  </div>
                  <a
                    href={shot.dataUrl}
                    download={`msakuzi-run-${shot.id}.png`}
                    className="p-1.5 rounded hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"
                    aria-label="Download screenshot"
                  >
                    <Download className="w-3.5 h-3.5" />
                  </a>
                  <button
                    onClick={() => onDeleteScreenshot(shot.id)}
                    className="p-1.5 rounded hover:bg-red-500/10 text-slate-400 hover:text-red-500"
                    aria-label="Delete screenshot"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}

        <section className="pt-4 border-t border-slate-200/80 dark:border-slate-800">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Recent Activity</span>
            {logs.length > 0 && (
              <button
                onClick={onClearLogs}
                className="text-[11px] text-[#0F766E] dark:text-teal-400 font-medium hover:underline"
              >
                Clear
              </button>
            )}
          </div>
          {logs.length === 0 ? (
            <p className="text-xs text-slate-400 py-2">No events logged yet.</p>
          ) : (
            <div className="space-y-1.5 max-h-[190px] overflow-y-auto thin-scroll pr-1">
              {logs.map((entry) => (
                <div key={entry.id} className="text-[11px] leading-snug py-1 border-b border-slate-100 dark:border-slate-800/70 last:border-0">
                  <span className="font-mono tabular-nums text-slate-400 mr-1.5">{entry.time}</span>
                  <span className="text-slate-700 dark:text-slate-300">{entry.message}</span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </aside>
  );
}
