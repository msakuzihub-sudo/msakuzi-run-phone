import { useState } from 'react';
import { Check, Copy, Globe, RotateCw, ShieldAlert } from 'lucide-react';

interface Props {
  dark: boolean;
  offline: boolean;
  initialUrl?: string;
}

const BOOKMARKS = [
  { label: 'Wikipedia', url: 'https://en.m.wikipedia.org/wiki/Main_Page' },
  { label: 'OpenStreetMap', url: 'https://www.openstreetmap.org/export/embed.html?bbox=39.15,-6.88,39.32,-6.72&layer=mapnik' },
  { label: 'Example', url: 'https://example.com' },
];

export function BrowserApp({ dark, offline, initialUrl = 'https://en.m.wikipedia.org/wiki/Main_Page' }: Props) {
  const [inputUrl, setInputUrl] = useState(initialUrl);
  const [currentUrl, setCurrentUrl] = useState(initialUrl);
  const [reloadKey, setReloadKey] = useState(0);
  const [copied, setCopied] = useState(false);

  const normalize = (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) return '';
    if (/^https?:\/\//i.test(trimmed)) return trimmed;
    return `https://${trimmed}`;
  };

  const go = (e: React.FormEvent) => {
    e.preventDefault();
    const url = normalize(inputUrl);
    if (!url) return;
    setCurrentUrl(url);
    setInputUrl(url);
    setReloadKey((k) => k + 1);
  };

  const copyUrl = async () => {
    try {
      await navigator.clipboard.writeText(currentUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      // Ignore
    }
  };

  const surface = dark ? 'bg-[#0F141B] text-slate-100' : 'bg-white text-slate-900';
  const bar = dark ? 'bg-[#18202B] border-slate-800' : 'bg-slate-100 border-slate-200';

  return (
    <div className={`h-full flex flex-col ${surface}`}>
      <form onSubmit={go} className={`flex items-center gap-1.5 px-2.5 py-2 border-b ${bar}`}>
        <div className="flex-1 flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-white dark:bg-[#0F141B] border border-slate-200 dark:border-slate-700">
          <Globe className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <input
            value={inputUrl}
            onChange={(e) => setInputUrl(e.target.value)}
            placeholder="https://your-site.com"
            className="w-full text-xs bg-transparent outline-none font-mono"
          />
        </div>
        <button
          type="button"
          onClick={() => setReloadKey((k) => k + 1)}
          className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-slate-200/70 dark:hover:bg-slate-800"
          aria-label="Reload"
        >
          <RotateCw className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => void copyUrl()}
          className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-slate-200/70 dark:hover:bg-slate-800"
          aria-label="Copy link"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
        </button>
      </form>

      <div className={`flex items-center gap-1.5 px-2.5 py-1.5 border-b overflow-x-auto phone-scroll ${bar}`}>
        {BOOKMARKS.map((b) => (
          <button
            key={b.label}
            onClick={() => {
              setInputUrl(b.url);
              setCurrentUrl(b.url);
              setReloadKey((k) => k + 1);
            }}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors ${
              currentUrl === b.url
                ? 'bg-[#0F766E] text-white'
                : 'bg-white dark:bg-[#0F141B] text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
            }`}
          >
            {b.label}
          </button>
        ))}
      </div>

      {offline ? (
        <div className="flex-1 flex flex-col items-center justify-center text-center px-6">
          <p className="text-sm font-semibold mb-1">No internet connection</p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Turn on Wi-Fi or disable Airplane Mode to browse live websites.
          </p>
        </div>
      ) : (
        <div className="flex-1 flex flex-col relative bg-white">
          <iframe
            key={`${currentUrl}-${reloadKey}`}
            src={currentUrl}
            title="Mobile Browser"
            sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
            className="w-full flex-1 border-0 bg-white"
          />
          <div className="px-2.5 py-1.5 bg-slate-50 dark:bg-[#131922] border-t border-slate-200 dark:border-slate-800 flex items-center gap-1.5 text-[10px] text-slate-500 dark:text-slate-400">
            <ShieldAlert className="w-3 h-3 shrink-0" />
            <span className="truncate">
              Some websites block embedding inside iframes (X-Frame-Options).
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
