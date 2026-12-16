import { Download } from 'lucide-react';
import { EnvironmentId } from '../types/environment';

interface TopBarProps {
  activeEnv: EnvironmentId;
  mobilePane: 'env' | 'code';
  onSelectEnv: (env: EnvironmentId) => void;
  onJumpToCode: () => void;
  onOpenExport: () => void;
}

const ENV_NAV: { id: EnvironmentId; label: string }[] = [
  { id: 'android', label: 'Android' },
  { id: 'termux', label: 'Termux' },
  { id: 'shizuku', label: 'Shizuku' },
  { id: 'windows8', label: 'Windows 8' },
];

export function TopBar({
  activeEnv,
  mobilePane,
  onSelectEnv,
  onJumpToCode,
  onOpenExport,
}: TopBarProps) {
  return (
    <header className="bg-white border-b border-slate-200 px-4 sm:px-6 h-14 flex items-center justify-between gap-8 shrink-0">
      <a
        href="#top"
        onClick={(e) => {
          e.preventDefault();
          onSelectEnv('android');
        }}
        className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 rounded"
      >
        AI Switch Studio
      </a>

      <nav
        aria-label="Environments"
        className="hidden md:flex items-center gap-6 text-sm font-medium"
      >
        {ENV_NAV.map((item) => {
          const isActive = activeEnv === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectEnv(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 ${
                isActive
                  ? 'border-teal-700 text-slate-900 font-semibold'
                  : 'border-transparent text-slate-600 hover:text-slate-900 hover:border-slate-300'
              }`}
            >
              {item.label}
            </button>
          );
        })}
        <button
          type="button"
          onClick={onJumpToCode}
          className={`py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 ${
            mobilePane === 'code'
              ? 'border-teal-700 text-slate-900 font-semibold md:border-transparent md:text-slate-600 md:hover:text-slate-900'
              : 'border-transparent text-slate-600 hover:text-slate-900 hover:border-slate-300'
          }`}
        >
          Code Tabs
        </button>
      </nav>

      <div className="flex items-center shrink-0">
        <button
          type="button"
          onClick={onOpenExport}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
        >
          <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Export App</span>
        </button>
      </div>
    </header>
  );
}
