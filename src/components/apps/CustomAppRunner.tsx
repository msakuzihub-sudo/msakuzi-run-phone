import { RotateCw } from 'lucide-react';
import { useState } from 'react';
import { CustomAppDefinition } from '../../types/emulator';

interface Props {
  app: CustomAppDefinition;
  offline: boolean;
}

export function CustomAppRunner({ app, offline }: Props) {
  const [reloadKey, setReloadKey] = useState(0);

  if (app.mode === 'url' && offline) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-6 text-center bg-slate-50 dark:bg-[#0F141B] text-slate-900 dark:text-slate-100">
        <p className="text-sm font-semibold mb-1">No network connection</p>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          This web app ({app.name}) requires Wi-Fi to load.
        </p>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col bg-white">
      <div
        className="flex items-center justify-between px-3 py-1.5 text-white text-xs shrink-0"
        style={{ backgroundColor: app.accentColor }}
      >
        <span className="font-medium truncate">{app.name}</span>
        <button
          onClick={() => setReloadKey((k) => k + 1)}
          className="w-7 h-7 rounded-md hover:bg-white/15 flex items-center justify-center"
          aria-label="Reload"
        >
          <RotateCw className="w-3.5 h-3.5" />
        </button>
      </div>
      {app.mode === 'html' ? (
        <iframe
          key={reloadKey}
          srcDoc={app.htmlCode || '<p>No code provided.</p>'}
          title={app.name}
          sandbox="allow-scripts allow-forms allow-modals"
          className="w-full flex-1 border-0 bg-white"
        />
      ) : (
        <iframe
          key={reloadKey}
          src={app.url}
          title={app.name}
          sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
          className="w-full flex-1 border-0 bg-white"
        />
      )}
    </div>
  );
}
