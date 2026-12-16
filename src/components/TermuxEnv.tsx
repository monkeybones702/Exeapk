import { useEffect, useRef, useState } from 'react';
import { Play, RotateCcw, Terminal as TerminalIcon } from 'lucide-react';
import { AiAccountProfile, TermuxEntry } from '../types/environment';

interface TermuxEnvProps {
  accounts: AiAccountProfile[];
  entries: TermuxEntry[];
  serverRunning: boolean;
  shizukuRunning: boolean;
  onRunCommand: (cmd: string) => void;
  onClear: () => void;
}

const QUICK_COMMANDS = [
  { label: 'profiles', cmd: 'profiles' },
  { label: 'switch acct-2', cmd: 'switch acct-2' },
  { label: 'quota', cmd: 'quota' },
  { label: 'pytest', cmd: 'pytest' },
  { label: 'uvicorn src.main:app', cmd: 'uvicorn src.main:app' },
  { label: 'rish pm list users', cmd: 'rish pm list users' },
  { label: 'curl :8000/api/accounts', cmd: 'curl http://localhost:8000/api/accounts' },
];

export function TermuxEnv({
  accounts,
  entries,
  serverRunning,
  shizukuRunning,
  onRunCommand,
  onClear,
}: TermuxEnvProps) {
  const [input, setInput] = useState('');
  const [historyIdx, setHistoryIdx] = useState<number>(-1);
  const scrollRef = useRef<HTMLDivElement>(null);

  const activeAccount = accounts.find((a) => a.active) ?? accounts[0];

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [entries]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const cmd = input.trim();
    if (!cmd) return;
    onRunCommand(cmd);
    setInput('');
    setHistoryIdx(-1);
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    const cmdHistory = entries.map((entry) => entry.command).filter(Boolean);
    if (e.key === 'ArrowUp' && cmdHistory.length > 0) {
      e.preventDefault();
      const nextIdx = historyIdx < 0 ? cmdHistory.length - 1 : Math.max(0, historyIdx - 1);
      setHistoryIdx(nextIdx);
      setInput(cmdHistory[nextIdx]);
    } else if (e.key === 'ArrowDown' && historyIdx >= 0) {
      e.preventDefault();
      const nextIdx = historyIdx + 1;
      if (nextIdx >= cmdHistory.length) {
        setHistoryIdx(-1);
        setInput('');
      } else {
        setHistoryIdx(nextIdx);
        setInput(cmdHistory[nextIdx]);
      }
    }
  }

  return (
    <div className="space-y-4">
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-slate-900 flex items-center gap-2">
              <TerminalIcon className="w-4 h-4 text-teal-700" aria-hidden="true" />
              <span>Termux Profile Sandbox Shell (aarch64 Android)</span>
            </h2>
            <p className="text-xs text-slate-600 mt-0.5 tabular-nums">
              Active Sandbox: {activeAccount?.termuxProfileDir} · Broker: {serverRunning ? 'Listening :8000' : 'Stopped'} · rish: {shizukuRunning ? 'Attached' : 'Waiting for Shizuku'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClear}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Clear Terminal</span>
          </button>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {QUICK_COMMANDS.map((item) => (
            <button
              key={item.cmd}
              type="button"
              onClick={() => onRunCommand(item.cmd)}
              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-mono text-slate-700 bg-slate-50 border border-slate-200 hover:border-teal-600 hover:text-teal-800 rounded-md transition-colors cursor-pointer"
            >
              <Play className="w-3 h-3 text-teal-700" aria-hidden="true" />
              <span>{item.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-xl overflow-hidden border border-slate-800 bg-[#121417] text-slate-100">
        <div className="px-4 py-2 bg-[#1c2026] border-b border-slate-800 flex items-center justify-between text-xs font-mono text-slate-400">
          <span>u0_a289@localhost:{activeAccount?.termuxProfileDir ?? '~/ai-switcher'}</span>
          <span>User {activeAccount?.androidUserId ?? 0}</span>
        </div>

        <div
          ref={scrollRef}
          data-testid="termux-output"
          className="p-4 h-[380px] overflow-y-auto font-mono text-xs sm:text-[13px] leading-relaxed space-y-3"
        >
          <div className="text-slate-400">
            Termux AI Account Sandbox ready. Each profile isolates $HOME, cookies, and API tokens.
            <br />
            Type <span className="text-emerald-400">help</span>, <span className="text-emerald-400">profiles</span>, or <span className="text-emerald-400">switch acct-2</span>.
          </div>

          {entries.map((entry) => (
            <div key={entry.id} className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-emerald-400 select-none">~/ai-profiles $</span>
                <span className="text-white font-medium">{entry.command}</span>
              </div>
              {entry.output && (
                <pre
                  className={`whitespace-pre-wrap break-words pl-3 ${
                    entry.exitCode !== 0 ? 'text-rose-300' : 'text-slate-300'
                  }`}
                >
                  {entry.output}
                </pre>
              )}
            </div>
          ))}
        </div>

        <form
          onSubmit={handleSubmit}
          className="px-4 py-3 bg-[#181b20] border-t border-slate-800 flex items-center gap-2"
        >
          <label htmlFor="termux-command-input" className="text-xs font-mono text-emerald-400 shrink-0">
            $
          </label>
          <input
            id="termux-command-input"
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Enter command (e.g. profiles, switch acct-3, rish pm list users, pytest)"
            className="flex-1 bg-transparent text-xs sm:text-sm font-mono text-white placeholder:text-slate-500 focus:outline-none"
          />
          <button
            type="submit"
            className="px-3 py-1.5 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-600 rounded-md transition-colors cursor-pointer shrink-0"
          >
            Run
          </button>
        </form>
      </div>
    </div>
  );
}
