import { useState } from 'react';
import { CheckCircle2, Download, Package, X } from 'lucide-react';
import {
  AiAccountProfile,
  CodeCategory,
  CodeTabFile,
  ExportFormat,
} from '../types/environment';
import { buildExportFiles } from '../utils/envEngine';
import { exportApplicationBundle, ExportResult } from '../utils/exporter';

interface ExportModalProps {
  open: boolean;
  tabs: CodeTabFile[];
  accounts: AiAccountProfile[];
  onClose: () => void;
}

const TARGET_OPTIONS: { id: CodeCategory; label: string }[] = [
  { id: 'android', label: 'Android (Kotlin + Gradle)' },
  { id: 'termux', label: 'Termux Sandbox Scripts' },
  { id: 'shizuku', label: 'Shizuku User Switch IPC' },
  { id: 'windows8', label: 'Windows 8 Metro C#' },
];

const FORMAT_OPTIONS: { id: ExportFormat; label: string; detail: string }[] = [
  {
    id: 'android-zip',
    label: 'Android Studio + Shizuku Project (.zip)',
    detail: 'Android Kotlin, Gradle, Manifest, Shizuku User Bridge, and FastAPI Core',
  },
  {
    id: 'zip',
    label: 'Full Multi-Environment Bundle (.zip)',
    detail: 'All Android, Termux, Shizuku, Windows 8, FastAPI & pytest files',
  },
  {
    id: 'sh',
    label: 'Termux + Shizuku Switcher (.sh)',
    detail: 'Self-contained bash script with isolated $HOME profiles & requirements.txt',
  },
  {
    id: 'html',
    label: 'Standalone Web App Snapshot (.html)',
    detail: 'Single-file HTML bundle with AI account roster & source inspector',
  },
  {
    id: 'json',
    label: 'Account Switcher Manifest (.json)',
    detail: 'Structured JSON configuration and free-tier quota telemetry',
  },
];

export function ExportModal({ open, tabs, accounts, onClose }: ExportModalProps) {
  const [appName, setAppName] = useState('AI Account Switcher');
  const [format, setFormat] = useState<ExportFormat>('android-zip');
  const [selectedEnvs, setSelectedEnvs] = useState<CodeCategory[]>([
    'android',
    'termux',
    'shizuku',
    'windows8',
  ]);
  const [isExporting, setIsExporting] = useState(false);
  const [lastResult, setLastResult] = useState<ExportResult | null>(null);
  const [errorMsg, setErrorMsg] = useState('');

  if (!open) return null;

  const effectiveEnvs: CodeCategory[] =
    format === 'android-zip' ? ['android', 'shizuku'] : selectedEnvs;
  const previewFiles = buildExportFiles(tabs, accounts, appName, effectiveEnvs);
  const totalBytes = previewFiles.reduce((sum, f) => sum + f.bytes, 0);

  function toggleEnv(env: CodeCategory) {
    setSelectedEnvs((prev) =>
      prev.includes(env) ? prev.filter((item) => item !== env) : [...prev, env]
    );
  }

  async function handleExport() {
    if (!appName.trim()) {
      setErrorMsg('Please enter an application name.');
      return;
    }
    if (format !== 'android-zip' && selectedEnvs.length === 0) {
      setErrorMsg('Select at least one target environment.');
      return;
    }

    setErrorMsg('');
    setIsExporting(true);
    try {
      const result = await exportApplicationBundle({
        format,
        appName: appName.trim(),
        tabs,
        accounts,
        includedEnvironments: effectiveEnvs,
      });
      setLastResult(result);
    } catch {
      setErrorMsg('Export failed. Please try again.');
    } finally {
      setIsExporting(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="export-modal-title"
      className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-4"
    >
      <div className="bg-white border border-slate-200 rounded-xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden shadow-lg">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-2">
            <Package className="w-5 h-5 text-teal-700" aria-hidden="true" />
            <h2 id="export-modal-title" className="text-base font-semibold text-slate-900">
              Export Account Switcher Bundle
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close export dialog"
            className="p-1.5 text-slate-500 hover:text-slate-900 rounded-md hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="p-6 space-y-4 overflow-y-auto flex-1">
          <div>
            <label htmlFor="export-app-name" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Application Name
            </label>
            <input
              id="export-app-name"
              type="text"
              value={appName}
              onChange={(e) => setAppName(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-teal-700"
            />
          </div>

          <div className="space-y-2">
            <span className="block text-xs font-semibold text-slate-700">Export Format</span>
            <div className="grid grid-cols-1 gap-2">
              {FORMAT_OPTIONS.map((opt) => (
                <label
                  key={opt.id}
                  className={`flex items-start gap-3 p-2.5 border rounded-lg cursor-pointer transition-colors ${
                    format === opt.id
                      ? 'border-teal-700 bg-teal-50/40'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <input
                    type="radio"
                    name="export-format"
                    checked={format === opt.id}
                    onChange={() => setFormat(opt.id)}
                    className="mt-0.5 accent-teal-700"
                  />
                  <div>
                    <div className="text-sm font-medium text-slate-900">{opt.label}</div>
                    <div className="text-xs text-slate-600">{opt.detail}</div>
                  </div>
                </label>
              ))}
            </div>
          </div>

          {format !== 'android-zip' && (
            <div className="space-y-2">
              <span className="block text-xs font-semibold text-slate-700">
                Included Environments
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {TARGET_OPTIONS.map((env) => (
                  <label
                    key={env.id}
                    className="flex items-center gap-2.5 px-3 py-2 border border-slate-200 rounded-lg text-xs font-medium text-slate-800 cursor-pointer hover:bg-slate-50"
                  >
                    <input
                      type="checkbox"
                      checked={selectedEnvs.includes(env.id)}
                      onChange={() => toggleEnv(env.id)}
                      className="accent-teal-700"
                    />
                    <span>{env.label}</span>
                  </label>
                ))}
              </div>
            </div>
          )}

          <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5 space-y-2">
            <div className="flex items-center justify-between text-xs font-medium text-slate-700">
              <span>Included Files ({previewFiles.length})</span>
              <span className="tabular-nums">{(totalBytes / 1024).toFixed(1)} KB uncompressed</span>
            </div>
            <div className="max-h-28 overflow-y-auto space-y-1 font-mono text-xs text-slate-600">
              {previewFiles.map((file) => (
                <div key={file.path} className="flex items-center justify-between">
                  <span className="truncate pr-2">{file.path}</span>
                  <span className="tabular-nums text-slate-500 shrink-0">{file.bytes} B</span>
                </div>
              ))}
            </div>
          </div>

          {errorMsg && (
            <p role="alert" className="text-xs font-medium text-red-700">
              {errorMsg}
            </p>
          )}

          {lastResult && (
            <div
              role="status"
              className="flex items-center gap-2.5 p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-900"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
              <span>
                Exported <strong>{lastResult.filename}</strong> ({lastResult.fileCount}{' '}
                {lastResult.fileCount === 1 ? 'artifact' : 'files'}, {(lastResult.bytes / 1024).toFixed(1)} KB).
              </span>
            </div>
          )}
        </div>

        <div className="px-6 py-3.5 border-t border-slate-200 bg-slate-50 flex items-center justify-end gap-3 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs sm:text-sm font-medium text-slate-700 hover:bg-slate-200 rounded-lg cursor-pointer"
          >
            Close
          </button>
          <button
            type="button"
            onClick={handleExport}
            disabled={isExporting}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            <span>{isExporting ? 'Packaging...' : 'Download Bundle'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
