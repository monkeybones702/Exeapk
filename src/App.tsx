import { useState } from 'react';
import { AndroidEnv } from './components/AndroidEnv';
import { CodeTabsPanel } from './components/CodeTabsPanel';
import { ExportModal } from './components/ExportModal';
import { ShizukuEnv } from './components/ShizukuEnv';
import { TermuxEnv } from './components/TermuxEnv';
import { TopBar } from './components/TopBar';
import { Windows8Env } from './components/Windows8Env';
import {
  INITIAL_ACCOUNTS,
  INITIAL_CODE_TABS,
  INITIAL_SHIZUKU_APPS,
  INITIAL_WIN8_TILES,
} from './data/codeTabs';
import {
  AiAccountProfile,
  CodeCategory,
  CodeTabFile,
  EnvironmentId,
  ShizukuAuthorizedApp,
  ShizukuLogEntry,
  TermuxEntry,
} from './types/environment';
import { executeShizukuBinderCall, executeTermuxCommand } from './utils/envEngine';

function currentClockTime(): string {
  const now = new Date();
  return now.toTimeString().slice(0, 8);
}

const ENV_META: Record<EnvironmentId, { title: string; summary: string }> = {
  android: {
    title: 'Android AI Account Switcher',
    summary:
      'Switch free-tier AI accounts on one Android device using isolated User slots, Work Profiles, and Shizuku API v23.',
  },
  termux: {
    title: 'Termux Isolated Profile Shell',
    summary:
      'On-device Python 3.11 + FastAPI token broker with per-account $HOME sandboxes and rish multi-user bridge.',
  },
  shizuku: {
    title: 'Shizuku Multi-User Binder',
    summary:
      'Non-root UID 2000 ADB/Wireless Debugging daemon executing pm list users, pm create-user, and am switch-user.',
  },
  windows8: {
    title: 'Windows 8 Metro Profile Switcher',
    summary:
      'WinRT Live Tile Start Screen, Desktop Profile Vault, and Charms bridge synced to your active free-tier AI slot.',
  },
};

export default function App() {
  const [activeEnv, setActiveEnv] = useState<EnvironmentId>('android');
  const [mobilePane, setMobilePane] = useState<'env' | 'code'>('env');
  const [accounts, setAccounts] = useState<AiAccountProfile[]>(INITIAL_ACCOUNTS);
  const [codeTabs, setCodeTabs] = useState<CodeTabFile[]>(INITIAL_CODE_TABS);
  const [activeCodeTabId, setActiveCodeTabId] = useState<string>(INITIAL_CODE_TABS[0].id);

  // Shared cross-environment runtime state
  const [serverRunning, setServerRunning] = useState<boolean>(true);
  const [shizukuRunning, setShizukuRunning] = useState<boolean>(true);
  const [shizukuStartMode, setShizukuStartMode] = useState<'adb' | 'wireless'>('wireless');
  const [shizukuApps, setShizukuApps] = useState<ShizukuAuthorizedApp[]>(INITIAL_SHIZUKU_APPS);
  const [shizukuLogs, setShizukuLogs] = useState<ShizukuLogEntry[]>([]);
  const [termuxEntries, setTermuxEntries] = useState<TermuxEntry[]>([
    {
      id: 'init-1',
      command: 'uvicorn src.main:app --host 0.0.0.0 --port 8000',
      output:
        'INFO:     Started server process [18420]\nINFO:     Uvicorn running on http://0.0.0.0:8000',
      exitCode: 0,
      timestamp: '20:25:00',
    },
  ]);

  const [exportOpen, setExportOpen] = useState(false);

  function handleSelectEnv(env: EnvironmentId) {
    setActiveEnv(env);
    setMobilePane('env');
  }

  function handleJumpToCode() {
    setMobilePane('code');
    const el = document.getElementById('code-tabs-section');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function handleAddAccount(
    newAccount: Omit<AiAccountProfile, 'id' | 'lastSwitchedAt' | 'active' | 'isolated'>
  ) {
    const created: AiAccountProfile = {
      ...newAccount,
      id: `acct-${accounts.length + 1}`,
      active: false,
      isolated: true,
      lastSwitchedAt: currentClockTime(),
    };
    setAccounts((prev) => [...prev, created]);
  }

  function handleSwitchAccount(id: string) {
    const time = currentClockTime();
    setAccounts((prev) =>
      prev.map((acct) =>
        acct.id === id
          ? { ...acct, active: true, lastSwitchedAt: time }
          : { ...acct, active: false }
      )
    );
  }

  function handleRotateBestQuota() {
    const sorted = [...accounts].sort((a, b) => {
      const remA = a.quotaLimit - a.quotaUsed;
      const remB = b.quotaLimit - b.quotaUsed;
      return remB - remA;
    });
    const best = sorted.find((a) => !a.active) ?? sorted[0];
    if (best) {
      handleSwitchAccount(best.id);
    }
  }

  function handleRunTermuxCommand(rawCmd: string) {
    const res = executeTermuxCommand(rawCmd, {
      accounts,
      shizukuRunning,
      codeTabs,
      serverRunning,
    });

    if (res.clear) {
      setTermuxEntries([]);
      return;
    }

    if (res.startServer) setServerRunning(true);
    if (res.stopServer) setServerRunning(false);
    if (res.switchAccountId) handleSwitchAccount(res.switchAccountId);

    setTermuxEntries((prev) => [
      ...prev,
      {
        id: `tmx-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        command: rawCmd,
        output: res.output,
        exitCode: res.exitCode,
        timestamp: currentClockTime(),
      },
    ]);
  }

  function handleToggleAppAuth(pkg: string) {
    setShizukuApps((prev) =>
      prev.map((app) =>
        app.packageName === pkg ? { ...app, authorized: !app.authorized } : app
      )
    );
  }

  function handleRunBinderCall(
    action: 'pm_list_users' | 'am_switch_user' | 'pm_create_user' | 'am_force_stop' | 'appops_isolate',
    targetAccount: AiAccountProfile
  ) {
    const entry = executeShizukuBinderCall(
      action,
      targetAccount,
      shizukuRunning,
      currentClockTime()
    );
    if (entry.status === 'ok' && action === 'am_switch_user') {
      handleSwitchAccount(targetAccount.id);
    }
    setShizukuLogs((prev) => [entry, ...prev]);
  }

  function handleUpdateCodeContent(id: string, nextContent: string) {
    setCodeTabs((prev) =>
      prev.map((tab) => (tab.id === id ? { ...tab, content: nextContent } : tab))
    );
  }

  function handleResetCodeTab(id: string) {
    setCodeTabs((prev) =>
      prev.map((tab) => (tab.id === id ? { ...tab, content: tab.originalContent } : tab))
    );
  }

  function handleAddCustomTab(path: string, category: CodeCategory) {
    const filename = path.split('/').pop() || path;
    const starter = `# ${path}\n# Added in AI Switch Studio (${category} environment)\n`;
    const newTab: CodeTabFile = {
      id: `tab-custom-${Date.now()}`,
      filename,
      path,
      language: path.endsWith('.kt')
        ? 'kotlin'
        : path.endsWith('.py')
        ? 'python'
        : path.endsWith('.sh')
        ? 'bash'
        : path.endsWith('.cs')
        ? 'csharp'
        : 'text',
      environment: category,
      description: `Custom ${category} source file`,
      content: starter,
      originalContent: starter,
    };
    setCodeTabs((prev) => [...prev, newTab]);
    setActiveCodeTabId(newTab.id);
  }

  const meta = ENV_META[activeEnv];

  return (
    <div id="top" className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <TopBar
        activeEnv={activeEnv}
        mobilePane={mobilePane}
        onSelectEnv={handleSelectEnv}
        onJumpToCode={handleJumpToCode}
        onOpenExport={() => setExportOpen(true)}
      />

      {/* Mobile Environment Switcher (visible below md) */}
      <div className="md:hidden bg-white border-b border-slate-200 px-3 py-2 flex items-center justify-between gap-1 overflow-x-auto">
        {(['android', 'termux', 'shizuku', 'windows8'] as EnvironmentId[]).map((env) => (
          <button
            key={env}
            type="button"
            onClick={() => handleSelectEnv(env)}
            className={`px-2 py-1.5 text-[11px] font-medium rounded-md whitespace-nowrap shrink-0 cursor-pointer ${
              mobilePane === 'env' && activeEnv === env
                ? 'bg-teal-700 text-white'
                : 'text-slate-700 bg-slate-100'
            }`}
          >
            {env === 'windows8' ? 'Windows 8' : env.charAt(0).toUpperCase() + env.slice(1)}
          </button>
        ))}
        <button
          type="button"
          onClick={() => setMobilePane('code')}
          className={`px-2 py-1.5 text-[11px] font-medium rounded-md whitespace-nowrap shrink-0 cursor-pointer ${
            mobilePane === 'code'
              ? 'bg-teal-700 text-white'
              : 'text-slate-700 bg-slate-100'
          }`}
        >
          Code Tabs
        </button>
      </div>

      <main className="flex-1 w-full max-w-[1360px] mx-auto px-4 sm:px-6 py-6 space-y-6">
        <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-slate-200">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
              {meta.title}
            </h1>
            <p className="text-sm text-slate-600 mt-1">{meta.summary}</p>
          </div>

          <div
            role="group"
            aria-label="Target runtime switcher"
            className="hidden sm:flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg shrink-0"
          >
            {(['android', 'termux', 'shizuku', 'windows8'] as EnvironmentId[]).map((env) => (
              <button
                key={env}
                type="button"
                onClick={() => handleSelectEnv(env)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  activeEnv === env
                    ? 'bg-white text-slate-900 shadow-xs font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {env === 'windows8' ? 'Windows 8' : env.charAt(0).toUpperCase() + env.slice(1)}
              </button>
            ))}
          </div>
        </section>

        {/* Active Environment Simulator */}
        <div className={mobilePane === 'code' ? 'hidden md:block' : 'block'}>
          {activeEnv === 'android' && (
            <AndroidEnv
              accounts={accounts}
              shizukuRunning={shizukuRunning}
              serverRunning={serverRunning}
              onAddAccount={handleAddAccount}
              onSwitchAccount={handleSwitchAccount}
              onRotateBestQuota={handleRotateBestQuota}
              onSwitchToShizuku={() => handleSelectEnv('shizuku')}
            />
          )}

          {activeEnv === 'termux' && (
            <TermuxEnv
              accounts={accounts}
              entries={termuxEntries}
              serverRunning={serverRunning}
              shizukuRunning={shizukuRunning}
              onRunCommand={handleRunTermuxCommand}
              onClear={() => setTermuxEntries([])}
            />
          )}

          {activeEnv === 'shizuku' && (
            <ShizukuEnv
              running={shizukuRunning}
              startMode={shizukuStartMode}
              apps={shizukuApps}
              accounts={accounts}
              logs={shizukuLogs}
              onToggleDaemon={() => setShizukuRunning((prev) => !prev)}
              onChangeStartMode={setShizukuStartMode}
              onToggleAppAuth={handleToggleAppAuth}
              onRunBinderCall={handleRunBinderCall}
            />
          )}

          {activeEnv === 'windows8' && (
            <Windows8Env
              tiles={INITIAL_WIN8_TILES}
              accounts={accounts}
              serverRunning={serverRunning}
              shizukuRunning={shizukuRunning}
              onJumpToEnv={handleSelectEnv}
              onSwitchAccount={handleSwitchAccount}
              onRotateBestQuota={handleRotateBestQuota}
            />
          )}
        </div>

        {/* All Code Tabs Workspace */}
        <div className={mobilePane === 'env' ? 'hidden md:block' : 'block'}>
          <CodeTabsPanel
            tabs={codeTabs}
            activeTabId={activeCodeTabId}
            onSelectTab={setActiveCodeTabId}
            onUpdateContent={handleUpdateCodeContent}
            onResetTab={handleResetCodeTab}
            onAddCustomTab={handleAddCustomTab}
          />
        </div>
      </main>

      <ExportModal
        open={exportOpen}
        tabs={codeTabs}
        accounts={accounts}
        onClose={() => setExportOpen(false)}
      />
    </div>
  );
}
