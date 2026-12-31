import { Bluetooth, Check, Moon, Plane, Sun, Wifi } from 'lucide-react';
import { AndroidVersionOption, DeviceProfile, PhoneSettings } from '../../types/emulator';
import { WALLPAPERS } from '../../data/presets';

interface Props {
  device: DeviceProfile;
  androidVersion: AndroidVersionOption;
  settings: PhoneSettings;
  onUpdate: (patch: Partial<PhoneSettings>) => void;
}

export function SettingsApp({ device, androidVersion, settings, onUpdate }: Props) {
  const dark = settings.phoneDarkMode;
  const surface = dark ? 'bg-[#0F141B] text-slate-100' : 'bg-[#F4F6F8] text-slate-900';
  const card = dark ? 'bg-[#18202B] border-slate-800' : 'bg-white border-slate-200/80';
  const muted = dark ? 'text-slate-400' : 'text-slate-500';

  const Toggle = ({ active, onClick }: { active: boolean; onClick: () => void }) => (
    <button
      onClick={onClick}
      className={`w-10 h-6 rounded-full p-0.5 transition-colors flex items-center ${
        active ? 'bg-[#0F766E] justify-end' : 'bg-slate-300 dark:bg-slate-700 justify-start'
      }`}
      aria-pressed={active}
    >
      <span className="w-5 h-5 rounded-full bg-white shadow-sm block" />
    </button>
  );

  return (
    <div className={`h-full overflow-y-auto phone-scroll p-4 space-y-4 ${surface}`}>
      <h2 className="text-lg font-semibold">Settings</h2>

      <div className={`rounded-2xl border divide-y divide-slate-200/60 dark:divide-slate-800 ${card}`}>
        <div className="flex items-center justify-between px-3.5 py-3">
          <div className="flex items-center gap-2.5 text-sm">
            <Wifi className="w-4 h-4 text-[#0F766E]" />
            <span>Wi-Fi</span>
          </div>
          <Toggle
            active={settings.wifi && !settings.airplaneMode}
            onClick={() => onUpdate({ wifi: !settings.wifi, airplaneMode: false })}
          />
        </div>
        <div className="flex items-center justify-between px-3.5 py-3">
          <div className="flex items-center gap-2.5 text-sm">
            <Plane className="w-4 h-4 text-amber-600" />
            <span>Airplane Mode</span>
          </div>
          <Toggle
            active={settings.airplaneMode}
            onClick={() => onUpdate({ airplaneMode: !settings.airplaneMode })}
          />
        </div>
        <div className="flex items-center justify-between px-3.5 py-3">
          <div className="flex items-center gap-2.5 text-sm">
            <Bluetooth className="w-4 h-4 text-blue-600" />
            <span>Bluetooth</span>
          </div>
          <Toggle active={settings.bluetooth} onClick={() => onUpdate({ bluetooth: !settings.bluetooth })} />
        </div>
      </div>

      <div className={`rounded-2xl border p-3.5 space-y-3 ${card}`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5 text-sm">
            {dark ? <Moon className="w-4 h-4 text-teal-400" /> : <Sun className="w-4 h-4 text-amber-500" />}
            <span>Dark Theme</span>
          </div>
          <Toggle active={dark} onClick={() => onUpdate({ phoneDarkMode: !dark })} />
        </div>

        <div>
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className={muted}>Screen Brightness</span>
            <span className="font-mono tabular-nums">{settings.brightness}%</span>
          </div>
          <input
            type="range"
            min={35}
            max={100}
            value={settings.brightness}
            onChange={(e) => onUpdate({ brightness: Number(e.target.value) })}
            className="w-full accent-[#0F766E]"
          />
        </div>
      </div>

      <div>
        <div className={`text-xs font-medium mb-2 px-1 ${muted}`}>Wallpaper</div>
        <div className="grid grid-cols-3 gap-2">
          {WALLPAPERS.map((wp) => {
            const selected = wp.id === settings.wallpaperId;
            return (
              <button
                key={wp.id}
                onClick={() => onUpdate({ wallpaperId: wp.id })}
                className={`relative rounded-xl overflow-hidden aspect-[9/14] border-2 transition-colors ${
                  selected ? 'border-[#0F766E]' : 'border-transparent'
                }`}
              >
                <div className="absolute inset-0" style={{ background: wp.fallbackGradient }} />
                <img
                  src={wp.src}
                  alt={wp.label}
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 w-full h-full object-cover"
                />
                {selected && (
                  <div className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-[#0F766E] text-white flex items-center justify-center">
                    <Check className="w-3 h-3" />
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className={`rounded-2xl border divide-y divide-slate-200/60 dark:divide-slate-800 text-xs ${card}`}>
        <div className="flex justify-between px-3.5 py-2.5">
          <span className={muted}>Device</span>
          <span className="font-medium">{device.name}</span>
        </div>
        <div className="flex justify-between px-3.5 py-2.5">
          <span className={muted}>OS Version</span>
          <span className="font-medium">
            {device.os === 'android' ? `${androidVersion.label} (API ${androidVersion.apiLevel})` : device.osVersion}
          </span>
        </div>
        {device.os === 'android' && (
          <div className="flex justify-between px-3.5 py-2.5">
            <span className={muted}>Codename</span>
            <span className="font-medium">{androidVersion.codename}</span>
          </div>
        )}
        <div className="flex justify-between px-3.5 py-2.5">
          <span className={muted}>Display Size</span>
          <span className="font-mono tabular-nums">
            {device.width} × {device.height} px
          </span>
        </div>
        <div className="flex justify-between px-3.5 py-2.5">
          <span className={muted}>RAM</span>
          <span className="font-mono tabular-nums">{device.ram}</span>
        </div>
      </div>
    </div>
  );
}
