import { useState } from 'react';
import {
  ArrowLeft,
  Folder,
  Globe,
  LayoutGrid,
  Monitor,
  Server,
  Shield,
  Terminal,
} from 'lucide-react';
import { AiAccountProfile, EnvironmentId, Win8Tile } from '../types/environment';

interface Windows8EnvProps {
  tiles: Win8Tile[];
  accounts: AiAccountProfile[];
  serverRunning: boolean;
  shizukuRunning: boolean;
  onJumpToEnv: (env: EnvironmentId) => void;
  onSwitchAccount: (id: string) => void;
  onRotateBestQuota: () => void;
}

export function Windows8Env({
  tiles,
  accounts,
  serverRunning,
  shizukuRunning,
  onJumpToEnv,
  onSwitchAccount,
  onRotateBestQuota,
}: Windows8EnvProps) {
  const [activeAppView, setActiveAppView] = useState<Win8Tile['appViewId'] | null>(null);
  const [charmsOpen, setCharmsOpen] = useState(false);

  const activeAccount = accounts.find((a) => a.active) ?? accounts[0];
  const activeRemaining = activeAccount
    ? Math.max(0, activeAccount.quotaLimit - activeAccount.quotaUsed)
    : 0;
  const totalRemaining = accounts.reduce(
    (sum, a) => sum + Math.max(0, a.quotaLimit - a.quotaUsed),
    0
  );

  function handleTileClick(tile: Win8Tile) {
    setActiveAppView(tile.appViewId);
  }

  function renderTileIcon(appViewId: Win8Tile['appViewId']) {
    switch (appViewId) {
      case 'accounts':
        return <LayoutGrid className="w-6 h-6 text-white" aria-hidden="true" />;
      case 'termux':
        return <Terminal className="w-6 h-6 text-white" aria-hidden="true" />;
      case 'shizuku':
        return <Shield className="w-6 h-6 text-white" aria-hidden="true" />;
      case 'fastapi':
        return <Server className="w-6 h-6 text-white" aria-hidden="true" />;
      case 'desktop':
        return <Monitor className="w-6 h-6 text-white" aria-hidden="true" />;
      case 'docs':
        return <Globe className="w-6 h-6 text-white" aria-hidden="true" />;
    }
  }

  return (
    <div className="space-y-4">
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-slate-900 flex items-center gap-2">
            <Monitor className="w-4 h-4 text-teal-700" aria-hidden="true" />
            <span>Windows 8 Metro & Profile Switcher</span>
          </h2>
          <p className="text-xs text-slate-600 mt-0.5 tabular-nums">
            Active Tile: {activeAccount?.label} ({activeRemaining}/{activeAccount?.quotaLimit} left) · {totalRemaining} total free requests pooled
          </p>
        </div>

        <div className="flex items-center gap-2">
          {activeAppView && (
            <button
              type="button"
              onClick={() => setActiveAppView(null)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Start Screen</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setCharmsOpen((prev) => !prev)}
            aria-expanded={charmsOpen}
            className="px-3 py-1.5 text-xs font-medium text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
          >
            {charmsOpen ? 'Hide Charms' : 'Charms Bar'}
          </button>
        </div>
      </div>

      {/* Windows 8 Metro Viewport */}
      <div className="relative rounded-xl overflow-hidden border border-slate-800 bg-[#180052] text-white min-h-[450px] flex flex-col">
        {!activeAppView ? (
          <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-3xl font-light tracking-tight text-white">Start</h3>
              <div className="text-right">
                <div className="text-sm font-medium text-white">{activeAccount?.label}</div>
                <div className="text-xs text-indigo-200">{activeAccount?.email}</div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3" data-testid="win8-tile-grid">
              {tiles.map((tile) => {
                const liveText =
                  tile.appViewId === 'accounts'
                    ? `${activeAccount?.label} · ${activeRemaining}/${activeAccount?.quotaLimit} left`
                    : tile.appViewId === 'fastapi'
                    ? serverRunning
                      ? 'Token Broker :8000 active'
                      : 'Broker standby'
                    : tile.appViewId === 'shizuku'
                    ? shizukuRunning
                      ? 'UID 2000 multi-user ready'
                      : 'Daemon stopped'
                    : tile.subtitle;

                return (
                  <button
                    key={tile.id}
                    type="button"
                    onClick={() => handleTileClick(tile)}
                    style={{ backgroundColor: tile.color }}
                    className={`win8-tile p-4 text-left flex flex-col justify-between min-h-[128px] cursor-pointer focus-visible:outline-2 focus-visible:outline-white ${
                      tile.size === 'wide' ? 'sm:col-span-2' : 'col-span-1'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      {renderTileIcon(tile.appViewId)}
                      {tile.appViewId === 'accounts' && (
                        <span className="text-lg font-light tabular-nums">{accounts.length}</span>
                      )}
                    </div>
                    <div>
                      <div className="text-base font-semibold leading-tight">{tile.title}</div>
                      <div className="text-xs text-white/85 mt-0.5 truncate">{liveText}</div>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="mt-6 pt-4 border-t border-white/15 flex items-center justify-between text-xs text-indigo-200">
              <span>Windows 8.1 Embedded Shell · Click any tile to switch AI accounts or inspect bridges</span>
              <span className="tabular-nums">x64 / ARM32</span>
            </div>
          </div>
        ) : activeAppView === 'desktop' ? (
          <div className="flex-1 bg-[#0b4f6c] p-5 flex flex-col justify-between">
            <div className="bg-white text-slate-900 border border-slate-400 shadow-md max-w-2xl w-full mx-auto my-auto">
              <div className="px-3 py-2 bg-slate-100 border-b border-slate-300 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2 font-medium">
                  <Folder className="w-4 h-4 text-amber-600" aria-hidden="true" />
                  <span>C:\CloudMobile\AiProfiles</span>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveAppView(null)}
                  className="px-2 py-0.5 bg-rose-600 text-white text-xs font-semibold hover:bg-rose-700 cursor-pointer"
                >
                  Close
                </button>
              </div>
              <div className="p-4 space-y-2 text-xs font-mono">
                <div className="grid grid-cols-3 text-slate-500 border-b border-slate-200 pb-1.5">
                  <span>Profile / Artifact</span>
                  <span>Environment</span>
                  <span className="text-right">Quota / State</span>
                </div>
                {accounts.map((acct) => (
                  <div key={acct.id} className="grid grid-cols-3 py-1">
                    <span className="truncate pr-2">{acct.label}</span>
                    <span>Android u{acct.androidUserId}</span>
                    <span className="text-right text-emerald-700 tabular-nums">
                      {Math.max(0, acct.quotaLimit - acct.quotaUsed)}/{acct.quotaLimit}
                    </span>
                  </div>
                ))}
                <div className="grid grid-cols-3 py-1 border-t border-slate-100 pt-2">
                  <span>aiswitch-android.apk</span>
                  <span>Android API 34</span>
                  <span className="text-right text-slate-700">Ready</span>
                </div>
              </div>
            </div>

            <div className="mt-4 -mx-5 -mb-5 px-4 py-2 bg-slate-950/90 border-t border-white/15 flex items-center justify-between text-xs">
              <button
                type="button"
                onClick={() => setActiveAppView(null)}
                className="px-3 py-1 bg-[#180052] hover:bg-[#2a008c] text-white font-semibold cursor-pointer"
              >
                Start
              </button>
              <span className="text-slate-300 tabular-nums">20:30 · Desktop</span>
            </div>
          </div>
        ) : (
          <div className="flex-1 bg-[#004D60] p-6 sm:p-8 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setActiveAppView(null)}
                    aria-label="Back to Windows 8 Start Screen"
                    className="w-9 h-9 rounded-full border border-white/60 flex items-center justify-center hover:bg-white/15 transition-colors cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <h3 className="text-2xl font-light tracking-tight">
                    {activeAppView === 'accounts'
                      ? 'Free-Tier AI Account Switcher'
                      : activeAppView === 'fastapi'
                      ? 'Token Broker API Monitor'
                      : activeAppView === 'docs'
                      ? 'CloudMobile Core Platform'
                      : `${activeAppView} Bridge`}
                  </h3>
                </div>

                <div className="flex items-center gap-2">
                  {activeAppView === 'accounts' && (
                    <>
                      <button
                        type="button"
                        onClick={onRotateBestQuota}
                        className="px-3 py-1.5 text-xs font-semibold bg-white text-slate-900 hover:bg-slate-100 cursor-pointer"
                      >
                        Rotate Best Quota
                      </button>
                      <button
                        type="button"
                        onClick={() => onJumpToEnv('android')}
                        className="px-3 py-1.5 text-xs font-semibold bg-white/15 text-white border border-white/40 hover:bg-white/25 cursor-pointer"
                      >
                        Open Android Device
                      </button>
                    </>
                  )}
                  {(activeAppView === 'termux' || activeAppView === 'shizuku') && (
                    <button
                      type="button"
                      onClick={() => onJumpToEnv(activeAppView)}
                      className="px-3 py-1.5 text-xs font-semibold bg-white text-slate-900 hover:bg-slate-100 cursor-pointer"
                    >
                      Open {activeAppView} Console
                    </button>
                  )}
                </div>
              </div>

              <div className="bg-black/20 border border-white/15 p-4 space-y-2">
                {accounts.map((acct) => {
                  const remaining = Math.max(0, acct.quotaLimit - acct.quotaUsed);
                  return (
                    <div
                      key={acct.id}
                      className="flex items-center justify-between gap-3 py-2 border-b border-white/10 last:border-b-0 text-sm"
                    >
                      <div className="min-w-0">
                        <span className="font-semibold">{acct.label}</span>
                        <span className="text-white/75 text-xs ml-2">
                          {acct.email} · {acct.provider} · User {acct.androidUserId}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <span className="text-xs tabular-nums text-white/90">
                          {remaining}/{acct.quotaLimit} left
                        </span>
                        <button
                          type="button"
                          disabled={acct.active}
                          onClick={() => onSwitchAccount(acct.id)}
                          className={`px-2.5 py-1 text-xs font-semibold ${
                            acct.active
                              ? 'bg-emerald-400 text-slate-950 cursor-default'
                              : 'bg-white text-slate-900 hover:bg-slate-200 cursor-pointer'
                          }`}
                        >
                          {acct.active ? 'Active' : 'Switch'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="pt-4 text-xs text-white/75 flex items-center justify-between">
              <span>MainPage.xaml.cs · TileWide310x150Text03</span>
              <button
                type="button"
                onClick={() => setActiveAppView(null)}
                className="underline hover:text-white cursor-pointer"
              >
                Return to Start
              </button>
            </div>
          </div>
        )}

        {/* Windows 8 Charms Bar */}
        {charmsOpen && (
          <div className="absolute top-0 right-0 bottom-0 w-44 bg-[#111111] border-l border-white/15 p-4 flex flex-col justify-center gap-3 z-10">
            <div className="text-xs text-slate-400 font-medium mb-1">Charms</div>
            <button
              type="button"
              onClick={() => {
                setActiveAppView(null);
                setCharmsOpen(false);
              }}
              className="text-left text-sm py-2 px-3 hover:bg-white/10 cursor-pointer"
            >
              Start
            </button>
            <button
              type="button"
              onClick={() => {
                onJumpToEnv('android');
                setCharmsOpen(false);
              }}
              className="text-left text-sm py-2 px-3 hover:bg-white/10 cursor-pointer"
            >
              Android Device
            </button>
            <button
              type="button"
              onClick={() => {
                onJumpToEnv('termux');
                setCharmsOpen(false);
              }}
              className="text-left text-sm py-2 px-3 hover:bg-white/10 cursor-pointer"
            >
              Termux Shell
            </button>
            <button
              type="button"
              onClick={() => {
                onJumpToEnv('shizuku');
                setCharmsOpen(false);
              }}
              className="text-left text-sm py-2 px-3 hover:bg-white/10 cursor-pointer"
            >
              Shizuku Bridge
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
