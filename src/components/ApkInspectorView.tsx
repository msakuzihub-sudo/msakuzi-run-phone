import { useMemo, useRef, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  FileArchive,
  Info,
  Search,
  Upload,
  XCircle,
} from 'lucide-react';
import { ApkInspectionReport } from '../types/emulator';
import { formatBytes, inspectApkFile } from '../utils/apkParser';
import { DESKTOP_APK_GUIDES } from '../data/presets';

interface Props {
  onInspected: (report: ApkInspectionReport) => void;
}

export function ApkInspectorView({ onInspected }: Props) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [dragging, setDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState<ApkInspectionReport | null>(null);
  const [entryFilter, setEntryFilter] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [error, setError] = useState('');

  const handleFile = async (file: File) => {
    setError('');
    setLoading(true);
    try {
      const res = await inspectApkFile(file);
      setReport(res);
      onInspected(res);
    } catch {
      setError('Could not read that file. Make sure it is a valid .apk, .aab, or .zip package.');
    } finally {
      setLoading(false);
    }
  };

  const filteredEntries = useMemo(() => {
    if (!report) return [];
    const q = entryFilter.trim().toLowerCase();
    return report.entries.filter((e) => !q || e.name.toLowerCase().includes(q)).slice(0, 120);
  }, [report, entryFilter]);

  const copyCommand = async (id: string, cmd: string) => {
    try {
      await navigator.clipboard.writeText(cmd);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // Ignore
    }
  };

  return (
    <div className="h-full overflow-y-auto thin-scroll p-6 lg:p-8 max-w-6xl mx-auto w-full">
      <div className="mb-6">
        <h1 className="text-2xl lg:text-3xl font-semibold tracking-tight">APK Inspector</h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 max-w-2xl">
          Drop any <span className="font-mono">.apk</span> or <span className="font-mono">.aab</span> file to inspect its internal contents, SHA-256 hash, DEX files, and CPU ABIs locally in your browser (works offline). Covers <strong>Android 11 (API 30) to Android 16 (API 36)</strong> on <strong>Windows 7 / 8 / 10 / 11</strong>.
        </p>
      </div>

      <div className="rounded-2xl bg-white dark:bg-[#161B22] border border-slate-200 dark:border-slate-800 p-4 mb-6 flex items-start gap-3">
        <Info className="w-5 h-5 text-[#0F766E] dark:text-teal-400 shrink-0 mt-0.5" />
        <div className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
          Web browsers cannot natively execute compiled Android binary (<span className="font-mono">.apk</span>) machine code directly.
          Here you can safely <strong>inspect APK packages offline</strong>, and below are the fastest Windows desktop tools (<strong>scrcpy</strong> and <strong>Android Studio</strong>) to install and run native APKs.
        </div>
      </div>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          const f = e.dataTransfer.files?.[0];
          if (f) void handleFile(f);
        }}
        className={`rounded-2xl border-2 border-dashed p-10 text-center transition-colors mb-6 ${
          dragging
            ? 'border-[#0F766E] bg-teal-50/50 dark:bg-teal-950/20'
            : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-[#161B22]'
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".apk,.aab,.zip,.xapk"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void handleFile(f);
          }}
        />
        <FileArchive className="w-9 h-9 mx-auto text-[#0F766E] dark:text-teal-400 mb-3" />
        <h2 className="text-base font-semibold">
          {loading ? 'Inspecting package...' : 'Drag and drop an .apk file here'}
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 mb-4">
          Processed locally on your computer · Never uploaded online
        </p>
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="px-4 py-2 rounded-lg bg-[#0F766E] hover:bg-[#0D665F] text-white text-sm font-medium inline-flex items-center gap-2"
        >
          <Upload className="w-4 h-4" />
          Choose File
        </button>
        {error && <p className="text-xs text-red-600 mt-3">{error}</p>}
      </div>

      {report && (
        <section className="rounded-2xl bg-white dark:bg-[#161B22] border border-slate-200 dark:border-slate-800 p-5 lg:p-6 mb-8 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-200 dark:border-slate-800">
            <div>
              <h3 className="text-lg font-semibold break-all">{report.fileName}</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                {formatBytes(report.fileSize)} · {report.entryCount} entries · Inspected at {report.inspectedAt}
              </p>
            </div>
            <button
              onClick={() => void copyCommand('sha', report.sha256)}
              className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium inline-flex items-center gap-1.5 self-start whitespace-nowrap"
            >
              {copiedId === 'sha' ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
              Copy SHA-256
            </button>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
            {[
              { label: 'AndroidManifest.xml', ok: report.hasManifest },
              { label: `DEX Bytecode (${report.dexCount})`, ok: report.hasDex },
              { label: 'resources.arsc', ok: report.hasResources },
              { label: 'Signatures (META-INF)', ok: report.hasSignatures },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-xl border border-slate-200 dark:border-slate-800 p-3 flex items-center gap-2"
              >
                {item.ok ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                ) : (
                  <XCircle className="w-4 h-4 text-slate-400 shrink-0" />
                )}
                <span className="font-medium truncate">{item.label}</span>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 text-xs">
            <div>
              <div className="text-slate-500 dark:text-slate-400 mb-1">SHA-256 Checksum</div>
              <div className="font-mono break-all p-2.5 rounded-lg bg-slate-50 dark:bg-[#0D1117] border border-slate-200 dark:border-slate-800">
                {report.sha256}
              </div>
            </div>
            <div>
              <div className="text-slate-500 dark:text-slate-400 mb-1">CPU Architectures (Native ABIs)</div>
              <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-[#0D1117] border border-slate-200 dark:border-slate-800 font-mono">
                {report.abis.length > 0 ? report.abis.join(' · ') : 'No native libs (.so) detected'}
              </div>
            </div>
          </div>

          {report.isValidZip && (
            <div>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2.5">
                <div className="text-xs font-semibold">Archive Contents</div>
                <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0D1117] sm:w-64">
                  <Search className="w-3.5 h-3.5 text-slate-400" />
                  <input
                    value={entryFilter}
                    onChange={(e) => setEntryFilter(e.target.value)}
                    placeholder="Filter files..."
                    className="w-full text-xs bg-transparent outline-none"
                  />
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
                <div className="max-h-[260px] overflow-y-auto thin-scroll">
                  <table className="w-full text-xs">
                    <thead className="sticky top-0 bg-slate-50 dark:bg-[#0D1117] text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                      <tr>
                        <th className="text-left font-medium px-3 py-2">File Path</th>
                        <th className="text-right font-medium px-3 py-2">Uncompressed</th>
                        <th className="text-right font-medium px-3 py-2">Compressed</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                      {filteredEntries.map((entry, idx) => (
                        <tr key={`${entry.name}-${idx}`} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                          <td className="px-3 py-2 font-mono truncate max-w-[340px]">{entry.name}</td>
                          <td className="px-3 py-2 font-mono tabular-nums text-right text-slate-600 dark:text-slate-400">
                            {formatBytes(entry.uncompressedSize)}
                          </td>
                          <td className="px-3 py-2 font-mono tabular-nums text-right text-slate-600 dark:text-slate-400">
                            {formatBytes(entry.compressedSize)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
              {report.entries.length > 120 && (
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1.5">
                  Showing first 120 of {report.entries.length} entries. Use the filter box to locate specific files.
                </p>
              )}
            </div>
          )}
        </section>
      )}

      <section>
        <h2 className="text-base font-semibold mb-3">Best Ways to Run Native APKs on Windows</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {DESKTOP_APK_GUIDES.map((g) => (
            <div
              key={g.id}
              className="rounded-2xl bg-white dark:bg-[#161B22] border border-slate-200 dark:border-slate-800 p-5 flex flex-col justify-between gap-4"
            >
              <div>
                <h3 className="text-sm font-semibold">{g.title}</h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{g.platform}</p>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-2.5 leading-relaxed">{g.summary}</p>
                <ol className="mt-3 space-y-1.5 text-xs text-slate-600 dark:text-slate-400 list-decimal list-inside">
                  {g.steps.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ol>
              </div>
              <div className="rounded-xl bg-slate-50 dark:bg-[#0D1117] border border-slate-200 dark:border-slate-800 p-2.5 flex items-center justify-between gap-2">
                <code className="text-[11px] font-mono truncate">{g.command}</code>
                <button
                  onClick={() => void copyCommand(g.id, g.command)}
                  className="p-1.5 rounded hover:bg-slate-200 dark:hover:bg-slate-800 shrink-0"
                  aria-label="Copy command"
                >
                  {copiedId === g.id ? (
                    <Check className="w-3.5 h-3.5 text-emerald-500" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
