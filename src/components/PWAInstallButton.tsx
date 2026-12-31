import { useState } from 'react';
import { Download, Laptop, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface Props {
  compact?: boolean;
  onInstalled?: () => void;
}

export function PWAInstallButton({ compact = false, onInstalled }: Props) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      const ok = await install();
      if (ok && onInstalled) onInstalled();
      return;
    }
    setShowGuide(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => void handleClick()}
        className={
          compact
            ? 'w-full px-3 py-2 rounded-lg bg-[#0F766E] hover:bg-[#0D665F] text-white text-xs font-medium flex items-center justify-center gap-2 whitespace-nowrap transition-colors'
            : 'px-4 py-2 rounded-lg bg-[#0F766E] hover:bg-[#0D665F] text-white text-sm font-medium inline-flex items-center gap-2 whitespace-nowrap transition-colors'
        }
      >
        <Download className="w-4 h-4 shrink-0" />
        <span>{isInstallable ? 'Install on Laptop' : 'How to Install'}</span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-sm p-4"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-white dark:bg-[#161B22] border border-slate-200 dark:border-slate-800 p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 mb-3">
              <div className="flex items-center gap-2.5">
                <Laptop className="w-5 h-5 text-[#0F766E] dark:text-teal-400" />
                <h3 className="text-base font-semibold">Install Msakuzi Run APK in Windows</h3>
              </div>
              <button
                onClick={() => setShowGuide(false)}
                className="w-8 h-8 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isIOS ? (
              <div className="text-sm text-slate-600 dark:text-slate-300 space-y-2 leading-relaxed">
                <p>1. Tap the <strong>Share</strong> button in Safari.</p>
                <p>2. Select <strong>Add to Home Screen</strong>.</p>
                <p>3. Tap <strong>Add</strong> — the app opens standalone and works offline.</p>
              </div>
            ) : (
              <div className="text-sm text-slate-600 dark:text-slate-300 space-y-3 leading-relaxed">
                <div>
                  <div className="font-semibold text-slate-900 dark:text-white mb-0.5">
                    Google Chrome / Brave (Windows 7, 8, 10, 11)
                  </div>
                  <p className="text-xs">
                    Click the <strong>Install</strong> icon on the right side of the address bar, or open menu <strong>⋮ → Cast, save, and share → Install Msakuzi Run APK in Windows</strong>.
                  </p>
                </div>
                <div>
                  <div className="font-semibold text-slate-900 dark:text-white mb-0.5">
                    Microsoft Edge (Windows 10 / 11)
                  </div>
                  <p className="text-xs">
                    Open menu <strong>··· → Apps → Install this site as an app</strong> to add shortcuts to your Desktop and Start Menu.
                  </p>
                </div>
                <p className="text-xs text-[#0F766E] dark:text-teal-400 font-medium">
                  Once installed, the full app and built-in tools run offline without an internet connection.
                </p>
              </div>
            )}

            <button
              onClick={() => setShowGuide(false)}
              className="mt-5 w-full py-2.5 rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-xs font-semibold"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  );
}
