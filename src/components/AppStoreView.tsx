import { useState } from 'react';
import { Code2, Globe, Play, Plus, Trash2 } from 'lucide-react';
import { CustomAppDefinition, MobileAppMeta } from '../types/emulator';
import { HTML_APP_TEMPLATES } from '../data/presets';
import { AppGlyph } from './AppGlyph';

interface Props {
  builtInApps: MobileAppMeta[];
  customApps: CustomAppDefinition[];
  onLaunchApp: (appId: string) => void;
  onAddCustomApp: (app: CustomAppDefinition) => void;
  onDeleteCustomApp: (id: string) => void;
}

const COLORS = ['#0F766E', '#1D4ED8', '#7C3AED', '#C2410C', '#B45309', '#334155'];

export function AppStoreView({
  builtInApps,
  customApps,
  onLaunchApp,
  onAddCustomApp,
  onDeleteCustomApp,
}: Props) {
  const [mode, setMode] = useState<'url' | 'html'>('url');
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Work');
  const [url, setUrl] = useState('https://');
  const [htmlCode, setHtmlCode] = useState(HTML_APP_TEMPLATES.todo.code);
  const [accentColor, setAccentColor] = useState('#0F766E');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!name.trim()) {
      setError('Please enter an app name.');
      return;
    }
    if (mode === 'url') {
      const cleaned = url.trim();
      if (!cleaned || cleaned === 'https://' || !/^https?:\/\/.+/i.test(cleaned)) {
        setError('Enter a valid URL starting with https:// or http://');
        return;
      }
    } else if (!htmlCode.trim()) {
      setError('Please provide HTML/JS code for your app.');
      return;
    }

    const newApp: CustomAppDefinition = {
      id: `custom-${Date.now()}`,
      name: name.trim(),
      category: category.trim() || 'Other',
      mode,
      url: mode === 'url' ? url.trim() : undefined,
      htmlCode: mode === 'html' ? htmlCode : undefined,
      accentColor,
      description:
        description.trim() ||
        (mode === 'url' ? 'Custom mobile web app (PWA).' : 'Custom HTML/CSS/JS sandbox app.'),
      createdAt: new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }),
    };

    onAddCustomApp(newApp);
    setName('');
    setUrl('https://');
    setDescription('');
  };

  return (
    <div className="h-full overflow-y-auto thin-scroll p-6 lg:p-8 max-w-6xl mx-auto w-full">
      <div className="mb-8">
        <h1 className="text-2xl lg:text-3xl font-semibold tracking-tight text-wrap">
          Apps & Store
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 max-w-2xl">
          Launch built-in mobile apps or install your own Web App URLs and HTML/JS apps directly inside Msakuzi Run APK in Windows.
        </p>
      </div>

      <section className="rounded-2xl bg-white dark:bg-[#161B22] border border-slate-200 dark:border-slate-800 p-5 lg:p-6 mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
          <div>
            <h2 className="text-base font-semibold">Install New App on Phone</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Choose a mobile web app URL (PWA) or paste custom HTML/CSS/JS code.
            </p>
          </div>
          <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-[#0D1117] self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setMode('url')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md flex items-center gap-1.5 whitespace-nowrap ${
                mode === 'url'
                  ? 'bg-white dark:bg-[#1E2530] text-slate-900 dark:text-slate-100 shadow-sm'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <Globe className="w-3.5 h-3.5" />
              Web URL
            </button>
            <button
              type="button"
              onClick={() => setMode('html')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md flex items-center gap-1.5 whitespace-nowrap ${
                mode === 'html'
                  ? 'bg-white dark:bg-[#1E2530] text-slate-900 dark:text-slate-100 shadow-sm'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <Code2 className="w-3.5 h-3.5" />
              HTML/JS Code
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                App Name
              </label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Example: My Tasks"
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D1117] outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D1117] outline-none"
              >
                <option value="Work">Work</option>
                <option value="Reference">Reference</option>
                <option value="Business">Business</option>
                <option value="Media">Media</option>
                <option value="Sandbox">Sandbox</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                Icon Color
              </label>
              <div className="flex items-center gap-2 h-[38px]">
                {COLORS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setAccentColor(c)}
                    className={`w-7 h-7 rounded-full transition-transform ${
                      accentColor === c ? 'ring-2 ring-offset-2 ring-slate-900 dark:ring-white dark:ring-offset-[#161B22] scale-110' : ''
                    }`}
                    style={{ backgroundColor: c }}
                    aria-label={`Color ${c}`}
                  />
                ))}
              </div>
            </div>
          </div>

          {mode === 'url' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                  Web App / PWA URL
                </label>
                <input
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://your-app.com"
                  className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D1117] outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                  Short Description (optional)
                </label>
                <input
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="What does this app do?"
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D1117] outline-none"
                />
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs text-slate-500 dark:text-slate-400">Quick templates:</span>
                {Object.entries(HTML_APP_TEMPLATES).map(([key, tpl]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => {
                      setName(tpl.name);
                      setAccentColor(tpl.color);
                      setHtmlCode(tpl.code);
                    }}
                    className="px-2.5 py-1 text-xs rounded-md border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                  >
                    {tpl.label}
                  </button>
                ))}
              </div>
              <textarea
                value={htmlCode}
                onChange={(e) => setHtmlCode(e.target.value)}
                rows={7}
                className="w-full p-3 text-xs font-mono leading-relaxed rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0D1117] outline-none"
              />
            </div>
          )}

          {error && <p className="text-xs text-red-600 dark:text-red-400 font-medium">{error}</p>}

          <div className="flex justify-end">
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-[#0F766E] hover:bg-[#0D665F] text-white text-sm font-medium flex items-center gap-2 whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              Install & Launch
            </button>
          </div>
        </form>
      </section>

      <section className="mb-8">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-base font-semibold">Custom Installed Apps ({customApps.length})</h2>
        </div>
        {customApps.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-8 text-center text-sm text-slate-500 dark:text-slate-400">
            No custom apps added yet. Use the form above to add a URL or HTML/JS app.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {customApps.map((app) => (
              <div
                key={app.id}
                className="rounded-2xl bg-white dark:bg-[#161B22] border border-slate-200 dark:border-slate-800 p-4 flex flex-col justify-between gap-4"
              >
                <div className="flex items-start gap-3">
                  <div
                    className="w-11 h-11 rounded-xl flex items-center justify-center text-white shrink-0"
                    style={{ backgroundColor: app.accentColor }}
                  >
                    <AppGlyph name={app.mode === 'html' ? 'Code2' : 'Globe'} className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm font-semibold truncate">{app.name}</h3>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {app.mode === 'html' ? 'HTML/JS' : 'Web App'} · {app.category}
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 line-clamp-2">{app.description}</p>
                  </div>
                </div>
                <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800">
                  <button
                    onClick={() => onLaunchApp(app.id)}
                    className="text-xs font-semibold text-[#0F766E] dark:text-teal-400 flex items-center gap-1.5 hover:underline"
                  >
                    <Play className="w-3.5 h-3.5" />
                    Launch on phone
                  </button>
                  <button
                    onClick={() => onDeleteCustomApp(app.id)}
                    className="text-xs text-slate-400 hover:text-red-500 flex items-center gap-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 className="text-base font-semibold mb-3">Built-In Mobile Apps ({builtInApps.length})</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {builtInApps.map((app) => (
            <div
              key={app.id}
              className="rounded-2xl bg-white dark:bg-[#161B22] border border-slate-200 dark:border-slate-800 p-4 flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className="w-11 h-11 rounded-xl flex items-center justify-center text-white shrink-0"
                  style={{ backgroundColor: app.accentColor }}
                >
                  <AppGlyph name={app.iconName} className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-semibold truncate">{app.name}</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                    {app.category} · {app.description}
                  </div>
                </div>
              </div>
              <button
                onClick={() => onLaunchApp(app.id)}
                className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-medium shrink-0 whitespace-nowrap"
              >
                Open
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
