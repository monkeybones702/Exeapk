import { useState } from 'react';
import { KeyRound, Power, Shield, Terminal } from 'lucide-react';
import {
  AiAccountProfile,
  ShizukuAuthorizedApp,
  ShizukuLogEntry,
} from '../types/environment';

interface ShizukuEnvProps {
  running: boolean;
  startMode: 'adb' | 'wireless';
  apps: ShizukuAuthorizedApp[];
  accounts: AiAccountProfile[];
  logs: ShizukuLogEntry[];
  onToggleDaemon: () => void;
  onChangeStartMode: (mode: 'adb' | 'wireless') => void;
  onToggleAppAuth: (pkg: string) => void;
  onRunBinderCall: (
    action: 'pm_list_users' | 'am_switch_user' | 'pm_create_user' | 'am_force_stop' | 'appops_isolate',
    targetAccount: AiAccountProfile
  ) => void;
}

const BINDER_ACTIONS: {
  id: 'pm_list_users' | 'am_switch_user' | 'pm_create_user' | 'am_force_stop' | 'appops_isolate';
  label: string;
}[] = [
  { id: 'pm_list_users', label: 'pm list users' },
  { id: 'am_switch_user', label: 'am switch-user' },
  { id: 'pm_create_user', label: 'pm create-user' },
  { id: 'am_force_stop', label: 'am force-stop' },
  { id: 'appops_isolate', label: 'appops isolate' },
];

export function ShizukuEnv({
  running,
  startMode,
  apps,
  accounts,
  logs,
  onToggleDaemon,
  onChangeStartMode,
  onToggleAppAuth,
  onRunBinderCall,
}: ShizukuEnvProps) {
  const [selectedAccountId, setSelectedAccountId] = useState(
    accounts[1]?.id ?? accounts[0]?.id ?? 'acct-1'
  );
  const targetAccount =
    accounts.find((a) => a.id === selectedAccountId) ?? accounts[0];

  return (
    <div className="space-y-5">
      {/* Shizuku Service Status Card */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5">
            <Shield className="w-5 h-5 text-teal-700" aria-hidden="true" />
            <h2 className="text-base font-semibold text-slate-900">
              Shizuku Multi-User Binder Service
            </h2>
          </div>
          <p className="text-sm text-slate-600 tabular-nums">
            {running
              ? 'Shizuku is running · API v23 · UID 2000 (shell) · IUserManager & am switch-user ready'
              : 'Shizuku service is stopped · Start via ADB or Wireless Debugging to switch Android user profiles'}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div className="flex items-center p-1 bg-slate-100 rounded-lg text-xs">
            <button
              type="button"
              onClick={() => onChangeStartMode('wireless')}
              className={`px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer ${
                startMode === 'wireless'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Wireless ADB
            </button>
            <button
              type="button"
              onClick={() => onChangeStartMode('adb')}
              className={`px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer ${
                startMode === 'adb'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              USB ADB
            </button>
          </div>

          <button
            type="button"
            onClick={onToggleDaemon}
            className={`inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
              running
                ? 'bg-slate-900 text-white hover:bg-slate-800'
                : 'bg-teal-700 text-white hover:bg-teal-800'
            }`}
          >
            <Power className="w-4 h-4" aria-hidden="true" />
            <span>{running ? 'Stop Shizuku' : 'Start Shizuku'}</span>
          </button>
        </div>
      </div>

      {/* Bootstrap Command Reference */}
      <div className="bg-slate-900 text-slate-100 rounded-xl p-4 font-mono text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <span className="text-slate-400">
          {startMode === 'wireless' ? 'Wireless Debugging Bootstrap:' : 'USB ADB Command:'}
        </span>
        <code className="text-emerald-400 break-all">
          {startMode === 'wireless'
            ? 'adb pair 192.168.1.42:37891 && adb shell sh /sdcard/Android/data/moe.shizuku.privileged.api/start.sh'
            : 'adb shell sh /sdcard/Android/data/moe.shizuku.privileged.api/start.sh'}
        </code>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Authorized Applications */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
              <KeyRound className="w-4 h-4 text-teal-700" aria-hidden="true" />
              <span>Authorized Switcher Apps ({apps.filter((a) => a.authorized).length}/{apps.length})</span>
            </h3>
          </div>

          <div className="divide-y divide-slate-200">
            {apps.map((app) => (
              <div key={app.packageName} className="py-3 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-sm font-medium text-slate-900">{app.label}</div>
                  <div className="text-xs font-mono text-slate-500 truncate">
                    {app.packageName} · uid {app.uid}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onToggleAppAuth(app.packageName)}
                  aria-pressed={app.authorized}
                  className={`px-3 py-1 text-xs font-medium rounded-md border transition-colors cursor-pointer shrink-0 ${
                    app.authorized
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
                      : 'bg-slate-50 text-slate-700 border-slate-300 hover:bg-slate-100'
                  }`}
                >
                  {app.authorized ? 'Authorized' : 'Denied'}
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Binder IPC / Multi-User Runner */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
              <Terminal className="w-4 h-4 text-teal-700" aria-hidden="true" />
              <span>User Slot IPC Dispatcher</span>
            </h3>
            <label htmlFor="shizuku-target-user" className="sr-only">
              Target AI account slot
            </label>
            <select
              id="shizuku-target-user"
              value={targetAccount?.id ?? ''}
              onChange={(e) => setSelectedAccountId(e.target.value)}
              className="text-xs font-mono bg-slate-50 border border-slate-300 rounded-md px-2.5 py-1.5 text-slate-800 focus:outline-none focus:border-teal-700"
            >
              {accounts.map((acct) => (
                <option key={acct.id} value={acct.id}>
                  User {acct.androidUserId} — {acct.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap gap-2">
            {BINDER_ACTIONS.map((action) => (
              <button
                key={action.id}
                type="button"
                onClick={() => targetAccount && onRunBinderCall(action.id, targetAccount)}
                className="px-3 py-1.5 text-xs font-mono font-medium text-slate-800 bg-slate-100 hover:bg-teal-50 hover:text-teal-800 border border-slate-200 hover:border-teal-300 rounded-md transition-colors cursor-pointer"
              >
                {action.label}
              </button>
            ))}
          </div>

          <div
            data-testid="shizuku-log-list"
            className="bg-slate-950 text-slate-200 rounded-lg p-3 h-48 overflow-y-auto font-mono text-xs space-y-2.5"
          >
            {logs.length === 0 ? (
              <div className="text-slate-500">
                Select an Android user slot and dispatch a Binder call (e.g. am switch-user) as UID 2000.
              </div>
            ) : (
              logs.map((log) => (
                <div key={log.id} className="space-y-0.5">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className={log.status === 'ok' ? 'text-emerald-400' : 'text-rose-400'}>
                      [{log.status === 'ok' ? 'UID 2000 OK' : 'ERR'}] {log.action} · {log.target}
                    </span>
                    <span className="text-slate-500 tabular-nums">{log.timestamp}</span>
                  </div>
                  <pre className="whitespace-pre-wrap text-slate-300 pl-2">{log.output}</pre>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
