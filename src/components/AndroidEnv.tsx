import { useState } from 'react';
import { ArrowRightLeft, Check, Plus, RefreshCw, ShieldCheck, Smartphone, Wifi } from 'lucide-react';
import { AiAccountProfile } from '../types/environment';

interface AndroidEnvProps {
  accounts: AiAccountProfile[];
  shizukuRunning: boolean;
  serverRunning: boolean;
  onAddAccount: (account: Omit<AiAccountProfile, 'id' | 'lastSwitchedAt' | 'active' | 'isolated'>) => void;
  onSwitchAccount: (id: string) => void;
  onRotateBestQuota: () => void;
  onSwitchToShizuku: () => void;
}

const PROVIDERS: AiAccountProfile['provider'][] = [
  'Gemini Free',
  'Claude Free',
  'ChatGPT Free',
  'Groq Free',
];

export function AndroidEnv({
  accounts,
  shizukuRunning,
  serverRunning,
  onAddAccount,
  onSwitchAccount,
  onRotateBestQuota,
  onSwitchToShizuku,
}: AndroidEnvProps) {
  const [label, setLabel] = useState('');
  const [email, setEmail] = useState('');
  const [provider, setProvider] = useState<AiAccountProfile['provider']>('Gemini Free');
  const [androidUserId, setAndroidUserId] = useState(
    String(Math.max(10, ...accounts.map((a) => a.androidUserId)) + 1)
  );
  const [quotaLimit, setQuotaLimit] = useState('50');
  const [formError, setFormError] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);

  const activeAccount = accounts.find((a) => a.active) ?? accounts[0];
  const totalRemaining = accounts.reduce(
    (sum, a) => sum + Math.max(0, a.quotaLimit - a.quotaUsed),
    0
  );
  const totalLimit = accounts.reduce((sum, a) => sum + a.quotaLimit, 0);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmedLabel = label.trim();
    const trimmedEmail = email.trim();
    const parsedUserId = Number(androidUserId);
    const parsedLimit = Number(quotaLimit);

    if (trimmedLabel.length < 2) {
      setFormError('Enter a profile label (at least 2 characters).');
      return;
    }
    if (!trimmedEmail.includes('@')) {
      setFormError('Enter a valid account email.');
      return;
    }
    if (Number.isNaN(parsedUserId) || parsedUserId < 0) {
      setFormError('Android User ID must be 0 or higher.');
      return;
    }
    if (Number.isNaN(parsedLimit) || parsedLimit < 1) {
      setFormError('Free-tier quota limit must be at least 1.');
      return;
    }

    const slug = trimmedLabel.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    onAddAccount({
      label: trimmedLabel,
      email: trimmedEmail,
      provider,
      androidUserId: parsedUserId,
      termuxProfileDir: `~/.ai-profiles/${slug || 'slot'}`,
      quotaUsed: 0,
      quotaLimit: parsedLimit,
      resetWindow: 'Full quota ready',
    });

    setLabel('');
    setEmail('');
    setAndroidUserId(String(parsedUserId + 1));
    setQuotaLimit('50');
    setFormError('');
    setShowAddForm(false);
  }

  return (
    <div className="flex flex-col lg:flex-row gap-6 items-start">
      {/* Android Device Frame */}
      <div className="w-full max-w-[380px] mx-auto lg:mx-0 shrink-0 rounded-[28px] border border-slate-300 bg-slate-900 p-2.5 shadow-sm">
        <div className="rounded-[22px] bg-white overflow-hidden border border-slate-800 flex flex-col min-h-[540px]">
          {/* Android Status Bar */}
          <div className="px-5 py-2 bg-slate-900 text-white flex items-center justify-between text-xs tabular-nums">
            <span className="font-medium">20:30</span>
            <div className="flex items-center gap-2 text-slate-300">
              <span>User {activeAccount?.androidUserId ?? 0}</span>
              <Wifi className="w-3.5 h-3.5" aria-hidden="true" />
              <span>92%</span>
            </div>
          </div>

          {/* Account Switcher App Header inside Android */}
          <div className="px-4 py-3.5 border-b border-slate-200 bg-slate-50 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <h3 className="text-base font-bold text-slate-900 truncate">AI Account Switcher</h3>
              <p className="text-xs text-slate-600 tabular-nums truncate">
                {totalRemaining}/{totalLimit} free requests left · {accounts.length} slots
              </p>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={onRotateBestQuota}
                aria-label="Rotate to highest free-tier quota account"
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Rotate</span>
              </button>
              <button
                type="button"
                onClick={() => setShowAddForm((prev) => !prev)}
                aria-expanded={showAddForm}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Add</span>
              </button>
            </div>
          </div>

          {/* Add AI Account Form */}
          {showAddForm && (
            <form
              onSubmit={handleSubmit}
              className="p-4 bg-slate-50 border-b border-slate-200 space-y-2.5"
            >
              <div>
                <label htmlFor="android-account-label" className="block text-xs font-medium text-slate-700 mb-1">
                  Profile Name
                </label>
                <input
                  id="android-account-label"
                  type="text"
                  value={label}
                  onChange={(e) => setLabel(e.target.value)}
                  placeholder="e.g. Research Slot 13"
                  className="w-full px-3 py-1.5 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:border-teal-700"
                />
              </div>
              <div>
                <label htmlFor="android-account-email" className="block text-xs font-medium text-slate-700 mb-1">
                  Account Email
                </label>
                <input
                  id="android-account-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="user@example.com"
                  className="w-full px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-md focus:outline-none focus:border-teal-700"
                />
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div className="col-span-1">
                  <label htmlFor="android-account-userid" className="block text-xs font-medium text-slate-700 mb-1">
                    User ID
                  </label>
                  <input
                    id="android-account-userid"
                    type="number"
                    value={androidUserId}
                    onChange={(e) => setAndroidUserId(e.target.value)}
                    className="w-full px-2 py-1.5 text-xs bg-white border border-slate-300 rounded-md tabular-nums focus:outline-none focus:border-teal-700"
                  />
                </div>
                <div className="col-span-1">
                  <label htmlFor="android-account-quota" className="block text-xs font-medium text-slate-700 mb-1">
                    Quota
                  </label>
                  <input
                    id="android-account-quota"
                    type="number"
                    value={quotaLimit}
                    onChange={(e) => setQuotaLimit(e.target.value)}
                    className="w-full px-2 py-1.5 text-xs bg-white border border-slate-300 rounded-md tabular-nums focus:outline-none focus:border-teal-700"
                  />
                </div>
                <div className="col-span-1">
                  <label htmlFor="android-account-provider" className="block text-xs font-medium text-slate-700 mb-1">
                    Tier
                  </label>
                  <select
                    id="android-account-provider"
                    value={provider}
                    onChange={(e) => setProvider(e.target.value as AiAccountProfile['provider'])}
                    className="w-full px-1.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md focus:outline-none focus:border-teal-700"
                  >
                    {PROVIDERS.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              {formError && (
                <p role="alert" className="text-xs font-medium text-red-700">
                  {formError}
                </p>
              )}
              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setShowAddForm(false);
                    setFormError('');
                  }}
                  className="px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-200 rounded-md cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-3 py-1.5 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-md cursor-pointer"
                >
                  Create Slot
                </button>
              </div>
            </form>
          )}

          {/* Account Profiles List */}
          <div className="flex-1 divide-y divide-slate-200 overflow-y-auto" data-testid="android-account-list">
            {accounts.map((account) => {
              const remaining = Math.max(0, account.quotaLimit - account.quotaUsed);
              const pct = Math.round((remaining / account.quotaLimit) * 100);
              return (
                <div
                  key={account.id}
                  className={`px-4 py-3 flex items-center justify-between gap-3 transition-colors ${
                    account.active ? 'bg-teal-50/50' : 'hover:bg-slate-50'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span className="text-sm font-semibold text-slate-900 truncate">
                        {account.label}
                      </span>
                      <span className="text-[11px] font-mono text-slate-500 shrink-0">
                        u{account.androidUserId}
                      </span>
                    </div>
                    <div className="text-xs text-slate-600 truncate">
                      {account.email} · {account.provider}
                    </div>
                    <div className="mt-1.5 flex items-center gap-2">
                      <div className="flex-1 h-1.5 bg-slate-200 rounded-full overflow-hidden">
                        <div
                          className={`h-full ${
                            pct <= 15 ? 'bg-amber-600' : 'bg-teal-700'
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <span className="text-[11px] text-slate-500 tabular-nums shrink-0">
                        {remaining}/{account.quotaLimit} left
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onSwitchAccount(account.id)}
                    aria-label={`Switch to ${account.label}`}
                    disabled={account.active}
                    className={`px-2.5 py-1.5 text-xs font-medium rounded-md border shrink-0 transition-colors ${
                      account.active
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200 cursor-default'
                        : 'bg-white text-slate-800 border-slate-300 hover:bg-slate-100 cursor-pointer'
                    }`}
                  >
                    {account.active ? (
                      <span className="inline-flex items-center gap-1">
                        <Check className="w-3 h-3" aria-hidden="true" />
                        Active
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1">
                        <ArrowRightLeft className="w-3 h-3" aria-hidden="true" />
                        Switch
                      </span>
                    )}
                  </button>
                </div>
              );
            })}
          </div>

          {/* Android Navigation Bar */}
          <div className="px-5 py-2.5 border-t border-slate-200 bg-slate-50 flex items-center justify-between text-xs text-slate-600">
            <span className="truncate">Package: io.cloudmobile.aiswitch</span>
            <span className="tabular-nums shrink-0">API 34</span>
          </div>
        </div>
      </div>

      {/* Android Multi-User & Isolation Diagnostics */}
      <div className="w-full flex-1 min-w-0 space-y-5">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div>
            <h2 className="text-base font-semibold text-slate-900 flex items-center gap-2">
              <Smartphone className="w-4 h-4 text-teal-700" aria-hidden="true" />
              <span>Single-Device Android Multi-User Runtime</span>
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Isolates free-tier AI accounts on one Android device using Work Profiles and secondary Android User slots (<code className="font-mono text-xs">UserHandle</code>), keeping cookies, device IDs, and Termux <code className="font-mono text-xs">$HOME</code> directories separate without root.
            </p>
          </div>

          <dl className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-5 pt-4 border-t border-slate-200 text-sm">
            <div>
              <dt className="text-xs text-slate-500">Active Profile</dt>
              <dd className="font-semibold text-slate-900 truncate mt-0.5">
                {activeAccount?.label ?? 'None'}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Android User Slot</dt>
              <dd className="font-semibold text-slate-900 tabular-nums mt-0.5">
                User {activeAccount?.androidUserId ?? 0}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Free Quota Pool</dt>
              <dd className="font-semibold text-teal-700 tabular-nums mt-0.5">
                {totalRemaining}/{totalLimit} left
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Shizuku IPC</dt>
              <dd className={`font-semibold mt-0.5 ${shizukuRunning ? 'text-emerald-700' : 'text-slate-600'}`}>
                {shizukuRunning ? 'UID 2000 Active' : 'Stopped'}
              </dd>
            </div>
          </dl>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
          <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-teal-700" aria-hidden="true" />
            <span>Isolation & Multi-User Permissions</span>
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-2 pr-4 font-medium">Permission / Mechanism</th>
                  <th className="py-2 pr-4 font-medium">Role</th>
                  <th className="py-2 font-medium text-right">State</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                <tr>
                  <td className="py-2.5 pr-4 font-mono">moe.shizuku.privileged.api.permission.API_V23</td>
                  <td className="py-2.5 pr-4">am switch-user / pm create-user</td>
                  <td className="py-2.5 text-right font-medium">
                    {shizukuRunning ? (
                      <span className="text-emerald-700">Authorized</span>
                    ) : (
                      <button
                        type="button"
                        onClick={onSwitchToShizuku}
                        className="text-teal-700 hover:underline cursor-pointer"
                      >
                        Start Shizuku
                      </button>
                    )}
                  </td>
                </tr>
                <tr>
                  <td className="py-2.5 pr-4 font-mono">Termux AI_PROFILE_HOME</td>
                  <td className="py-2.5 pr-4">{activeAccount?.termuxProfileDir}</td>
                  <td className="py-2.5 text-right font-medium text-emerald-700">Isolated</td>
                </tr>
                <tr>
                  <td className="py-2.5 pr-4 font-mono">FastAPI Token Broker</td>
                  <td className="py-2.5 pr-4">localhost:8000/api/accounts</td>
                  <td className="py-2.5 text-right font-medium text-emerald-700">
                    {serverRunning ? 'Serving :8000' : 'Standby'}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
