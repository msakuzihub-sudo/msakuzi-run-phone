import { Download, Keyboard, Laptop, Moon, RotateCcw, Sun, WifiOff } from 'lucide-react';
import { WINDOWS_COMPAT_LIST } from '../data/presets';
import { PWAInstallButton } from './PWAInstallButton';

interface Props {
  studioDark: boolean;
  onToggleStudioDark: () => void;
  onExportBackup: () => void;
  onResetAll: () => void;
}

const SHORTCUTS = [
  { key: 'H', desc: 'Go to Home screen' },
  { key: 'R', desc: 'Rotate phone (Portrait / Landscape)' },
  { key: 'L', desc: 'Lock or wake phone screen' },
  { key: 'Esc', desc: 'Close panel, Projector, or exit app' },
  { key: '← ↑ ↓ →', desc: 'Play the 2048 game' },
];

export function PcSettingsView({ studioDark, onToggleStudioDark, onExportBackup, onResetAll }: Props) {
  return (
    <div className="h-full overflow-y-auto thin-scroll p-6 lg:p-8 max-w-5xl mx-auto w-full space-y-6">
      <div>
        <h1 className="text-2xl lg:text-3xl font-semibold tracking-tight">Windows Setup & Laptop Install</h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Install Msakuzi Run APK in Windows as a standalone desktop app so it works even offline.
        </p>
      </div>

      <section className="rounded-2xl bg-white dark:bg-[#161B22] border border-slate-200 dark:border-slate-800 p-5 lg:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <Laptop className="w-5 h-5 text-[#0F766E] dark:text-teal-400 shrink-0 mt-0.5" />
            <div>
              <h2 className="text-base font-semibold">How to Install on Laptop (Offline PWA)</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Built with a Service Worker — once installed, it launches and runs without internet access.
              </p>
            </div>
          </div>
          <PWAInstallButton />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2 text-xs">
          <div className="rounded-xl bg-slate-50 dark:bg-[#0D1117] border border-slate-200 dark:border-slate-800 p-4 space-y-1.5">
            <div className="font-semibold text-sm text-slate-900 dark:text-white">1. Google Chrome / Brave</div>
            <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
              Open this app, then click the <strong>Install</strong> icon on the right side of the URL bar (or menu <strong>⋮ → Cast, save, and share → Install Msakuzi Run APK in Windows</strong>).
            </p>
          </div>
          <div className="rounded-xl bg-slate-50 dark:bg-[#0D1117] border border-slate-200 dark:border-slate-800 p-4 space-y-1.5">
            <div className="font-semibold text-sm text-slate-900 dark:text-white">2. Microsoft Edge</div>
            <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
              On Windows 10/11 Edge, open menu <strong>··· → Apps → Install this site as an app</strong> to place shortcuts on your Desktop and Start Menu.
            </p>
          </div>
          <div className="rounded-xl bg-slate-50 dark:bg-[#0D1117] border border-slate-200 dark:border-slate-800 p-4 space-y-1.5">
            <div className="font-semibold text-sm text-slate-900 dark:text-white">3. Full Offline Use</div>
            <p className="text-slate-600 dark:text-slate-400 leading-relaxed flex items-start gap-1.5">
              <WifiOff className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#0F766E] dark:text-teal-400" />
              <span>
                When offline, all built-in apps, wallpapers, Notes, Wallet, APK Inspector, and custom HTML/JS apps continue working normally.
              </span>
            </p>
          </div>
        </div>
      </section>

      <section className="rounded-2xl bg-white dark:bg-[#161B22] border border-slate-200 dark:border-slate-800 p-5 lg:p-6">
        <h2 className="text-base font-semibold mb-1">Windows Compatibility Matrix (Android 11–16)</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
          Recommended browser and native APK runner tools for each Windows version.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                <th className="text-left font-medium py-2.5 pr-3">Windows Version</th>
                <th className="text-left font-medium py-2.5 px-3">Browser / Offline PWA</th>
                <th className="text-left font-medium py-2.5 px-3">Native APK Tools</th>
                <th className="text-left font-medium py-2.5 pl-3">Mirror Projection</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
              {WINDOWS_COMPAT_LIST.map((row) => (
                <tr key={row.os}>
                  <td className="py-3 pr-3 font-semibold whitespace-nowrap">{row.os}</td>
                  <td className="py-3 px-3 text-slate-600 dark:text-slate-300">{row.browser}</td>
                  <td className="py-3 px-3 text-slate-600 dark:text-slate-300">{row.apkTool}</td>
                  <td className="py-3 pl-3 text-slate-600 dark:text-slate-300">{row.mirror}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="rounded-2xl bg-white dark:bg-[#161B22] border border-slate-200 dark:border-slate-800 p-5 flex items-center justify-between gap-4">
        <div>
          <h2 className="text-sm font-semibold">Studio Theme (PC)</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Switch between light and dark mode for the desktop workspace.
          </p>
        </div>
        <button
          onClick={onToggleStudioDark}
          className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-medium inline-flex items-center gap-2 whitespace-nowrap"
        >
          {studioDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
          {studioDark ? 'Light Mode' : 'Dark Mode'}
        </button>
      </section>

      <section className="rounded-2xl bg-white dark:bg-[#161B22] border border-slate-200 dark:border-slate-800 p-5">
        <div className="flex items-center gap-2 mb-3">
          <Keyboard className="w-4 h-4 text-[#0F766E] dark:text-teal-400" />
          <h2 className="text-sm font-semibold">Keyboard Shortcuts</h2>
        </div>
        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {SHORTCUTS.map((s) => (
            <div key={s.key} className="flex items-center justify-between py-2.5 text-sm">
              <span className="text-slate-700 dark:text-slate-300">{s.desc}</span>
              <kbd className="px-2.5 py-1 rounded-md bg-slate-100 dark:bg-[#0D1117] border border-slate-200 dark:border-slate-700 font-mono text-xs">
                {s.key}
              </kbd>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-2xl bg-white dark:bg-[#161B22] border border-slate-200 dark:border-slate-800 p-5 space-y-4">
        <div>
          <h2 className="text-sm font-semibold">Backup & Reset</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Installed custom apps, Notes, and Wallet entries are stored locally in your browser (localStorage).
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={onExportBackup}
            className="px-4 py-2 rounded-lg bg-[#0F766E] hover:bg-[#0D665F] text-white text-xs font-medium inline-flex items-center gap-2 whitespace-nowrap"
          >
            <Download className="w-4 h-4" />
            Export Backup (JSON)
          </button>
          <button
            onClick={onResetAll}
            className="px-4 py-2 rounded-lg border border-red-200 dark:border-red-900/60 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 text-xs font-medium inline-flex items-center gap-2 whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4" />
            Reset to Defaults
          </button>
        </div>
      </section>
    </div>
  );
}
