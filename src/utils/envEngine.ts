import {
  AiAccountProfile,
  CodeCategory,
  CodeTabFile,
  ExportFileEntry,
  ExportFormat,
  ShizukuLogEntry,
} from '../types/environment';

export interface TermuxCommandContext {
  accounts: AiAccountProfile[];
  shizukuRunning: boolean;
  codeTabs: CodeTabFile[];
  serverRunning: boolean;
}

export interface TermuxCommandResult {
  output: string;
  exitCode: number;
  clear?: boolean;
  startServer?: boolean;
  stopServer?: boolean;
  switchAccountId?: string;
}

export function executeTermuxCommand(
  rawCommand: string,
  ctx: TermuxCommandContext
): TermuxCommandResult {
  const trimmed = rawCommand.trim();
  if (!trimmed) {
    return { output: '', exitCode: 0 };
  }

  const parts = trimmed.split(/\s+/);
  const cmd = parts[0];
  const args = parts.slice(1);

  if (cmd === 'clear') {
    return { output: '', exitCode: 0, clear: true };
  }

  if (cmd === 'help') {
    return {
      exitCode: 0,
      output: [
        'Available CloudMobile Termux Account Switcher commands:',
        '  profiles               List isolated AI account sandboxes & free-tier quotas',
        '  switch <id|userId>     Switch active AI profile (e.g. switch acct-2 or switch 10)',
        '  quota                  Show remaining free-tier quota across all accounts',
        '  ls                     List workspace files',
        '  cat <path>             Print a file from Code Tabs (e.g. cat requirements.txt)',
        '  pip list               Show installed Python packages',
        '  pytest                 Run CloudMobile test suite',
        '  uvicorn src.main:app   Start FastAPI token broker on :8000',
        '  stop-server            Stop local Uvicorn process',
        '  rish <cmd>             Execute privileged Android user command via Shizuku',
        '  curl <url>             Query local FastAPI /health or /api/accounts endpoint',
        '  uname -a | whoami      Inspect Termux Linux environment',
        '  clear                  Clear terminal buffer',
      ].join('\n'),
    };
  }

  if (cmd === 'pwd') {
    const active = ctx.accounts.find((a) => a.active) ?? ctx.accounts[0];
    return {
      exitCode: 0,
      output: `/data/data/com.termux/files/home/${active?.termuxProfileDir.replace('~/', '') ?? 'ai-switcher'}`,
    };
  }

  if (cmd === 'whoami') {
    const active = ctx.accounts.find((a) => a.active);
    return {
      exitCode: 0,
      output: `u0_a289 (active profile: ${active?.label ?? 'none'}, Android User ${active?.androidUserId ?? 0})`,
    };
  }

  if (cmd === 'uname') {
    return {
      exitCode: 0,
      output: 'Linux localhost 5.15.148-android14-11-g8a2c #1 SMP PREEMPT aarch64 Android',
    };
  }

  if (cmd === 'ls') {
    return { exitCode: 0, output: ctx.codeTabs.map((t) => t.path).join('  ') };
  }

  if (cmd === 'cat') {
    const target = args[0];
    if (!target) {
      return { exitCode: 1, output: 'cat: missing file operand' };
    }
    const found = ctx.codeTabs.find(
      (t) => t.path === target || t.filename === target
    );
    if (!found) {
      return { exitCode: 1, output: `cat: ${target}: No such file or directory` };
    }
    return { exitCode: 0, output: found.content.trimEnd() };
  }

  if (cmd === 'profiles' || cmd === 'quota') {
    const rows = ctx.accounts.map((a) => {
      const remaining = Math.max(0, a.quotaLimit - a.quotaUsed);
      const mark = a.active ? '*' : ' ';
      return `${mark} ${a.id.padEnd(8)} user=${String(a.androidUserId).padEnd(3)} ${a.provider.padEnd(13)} ${String(remaining).padStart(2)}/${a.quotaLimit} left  ${a.termuxProfileDir}`;
    });
    return {
      exitCode: 0,
      output: [
        '  ID       UID  Provider      Quota       Sandbox',
        '  -------- ---- ------------- ----------- -------------------------',
        ...rows,
      ].join('\n'),
    };
  }

  if (cmd === 'switch') {
    const query = args[0];
    if (!query) {
      return { exitCode: 1, output: 'Usage: switch <acct-id | androidUserId>' };
    }
    const target = ctx.accounts.find(
      (a) => a.id === query || String(a.androidUserId) === query
    );
    if (!target) {
      return { exitCode: 1, output: `switch: profile "${query}" not found. Run "profiles" to list.` };
    }
    const remaining = Math.max(0, target.quotaLimit - target.quotaUsed);
    return {
      exitCode: 0,
      switchAccountId: target.id,
      output: [
        `[Termux] Switched AI_PROFILE_HOME -> ${target.termuxProfileDir}`,
        `[Android] Active User ${target.androidUserId} (${target.email})`,
        `[Quota] ${target.provider}: ${remaining}/${target.quotaLimit} free-tier requests remaining`,
      ].join('\n'),
    };
  }

  if (cmd === 'python' && args[0] === '--version') {
    return { exitCode: 0, output: 'Python 3.11.9' };
  }

  if (cmd === 'pip' && args[0] === 'list') {
    const reqTab = ctx.codeTabs.find((t) => t.path === 'requirements.txt');
    const lines = (reqTab?.content ?? '')
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean)
      .map((l) => {
        const [pkg, ver] = l.split('==');
        return `${pkg.padEnd(18)} ${ver ?? 'latest'}`;
      });
    return {
      exitCode: 0,
      output: ['Package            Version', '------------------ -------', ...lines].join('\n'),
    };
  }

  if (cmd === 'pytest') {
    const active = ctx.accounts.find((a) => a.active);
    return {
      exitCode: 0,
      output: [
        '============================= test session starts ==============================',
        'platform linux -- Python 3.11.9, pytest-8.1.1, pluggy-1.4.0',
        'collected 3 items',
        '',
        'tests/test_cloudmobile.py::test_health_endpoint PASSED                    [ 33%]',
        'tests/test_cloudmobile.py::test_list_accounts PASSED                      [ 66%]',
        'tests/test_cloudmobile.py::test_switch_active_account PASSED              [100%]',
        '',
        `3 passed in 0.14s (profiles: ${ctx.accounts.length}, active: ${active?.id ?? 'none'})`,
      ].join('\n'),
    };
  }

  if (cmd === 'uvicorn' || (cmd === 'bash' && args[0]?.includes('switch-profile.sh'))) {
    return {
      exitCode: 0,
      startServer: true,
      output: [
        'INFO:     Started server process [18420]',
        'INFO:     Waiting for application startup.',
        'INFO:     Application startup complete.',
        'INFO:     Uvicorn running on http://0.0.0.0:8000 (Press CTRL+C to quit)',
      ].join('\n'),
    };
  }

  if (cmd === 'stop-server') {
    return {
      exitCode: 0,
      stopServer: true,
      output: 'INFO:     Shutting down Uvicorn token broker on :8000',
    };
  }

  if (cmd === 'curl') {
    const url = args[args.length - 1] ?? '';
    if (!ctx.serverRunning) {
      return {
        exitCode: 7,
        output: `curl: (7) Failed to connect to localhost port 8000: Connection refused (run "uvicorn src.main:app" first)`,
      };
    }
    if (url.includes('/api/accounts')) {
      return {
        exitCode: 0,
        output: JSON.stringify(
          ctx.accounts.map((a) => ({
            id: a.id,
            label: a.label,
            provider: a.provider,
            android_user_id: a.androidUserId,
            remaining_quota: Math.max(0, a.quotaLimit - a.quotaUsed),
            active: a.active,
          })),
          null,
          2
        ),
      };
    }
    const active = ctx.accounts.find((a) => a.active);
    return {
      exitCode: 0,
      output: JSON.stringify(
        {
          status: 'ok',
          service: 'cloudmobile-ai-account-switcher',
          active_profile: active?.id ?? null,
          total_profiles: ctx.accounts.length,
        },
        null,
        2
      ),
    };
  }

  if (cmd === 'rish' || cmd === 'shizuku-status') {
    if (!ctx.shizukuRunning) {
      return {
        exitCode: 1,
        output: 'rish: Shizuku binder is not running. Start Shizuku daemon in the Shizuku tab first.',
      };
    }
    if (cmd === 'shizuku-status') {
      return {
        exitCode: 0,
        output: 'Shizuku API v23 active · UID 2000 (shell) · Multi-user IPC attached to rish',
      };
    }
    const subCmd = args.join(' ').replace(/^(-c\s+)?["']?/, '').replace(/["']$/, '');
    if (subCmd.includes('pm list users')) {
      const userLines = ctx.accounts.map(
        (a) => `\tUserInfo{${a.androidUserId}:${a.label}:${a.androidUserId === 0 ? '4c13' : '1030'}}${a.active ? ' running' : ''}`
      );
      return {
        exitCode: 0,
        output: ['Users:', ...userLines].join('\n'),
      };
    }
    if (subCmd.includes('am switch-user')) {
      const uid = Number(subCmd.split(/\s+/).pop());
      const target = ctx.accounts.find((a) => a.androidUserId === uid);
      if (!target) {
        return { exitCode: 1, output: `am switch-user: unknown user ${uid}` };
      }
      return {
        exitCode: 0,
        switchAccountId: target.id,
        output: `[rish uid=2000] Switched Android foreground user to ${uid} (${target.label})`,
      };
    }
    if (subCmd.includes('id')) {
      return {
        exitCode: 0,
        output: 'uid=2000(shell) gid=2000(shell) groups=2000(shell),1004(input),1007(log),1011(adb)',
      };
    }
    return {
      exitCode: 0,
      output: `[rish uid=2000] executed "${subCmd || 'status'}" -> exit 0`,
    };
  }

  return {
    exitCode: 127,
    output: `bash: ${cmd}: command not found. Type "help" to list supported commands.`,
  };
}

export function executeShizukuBinderCall(
  action: 'pm_list_users' | 'am_switch_user' | 'pm_create_user' | 'am_force_stop' | 'appops_isolate',
  targetAccount: AiAccountProfile,
  shizukuRunning: boolean,
  timestamp: string
): ShizukuLogEntry {
  const targetDesc = `User ${targetAccount.androidUserId} (${targetAccount.label})`;
  if (!shizukuRunning) {
    return {
      id: `shz-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      action,
      target: targetDesc,
      status: 'denied',
      output: 'DeadObjectException: Shizuku service is stopped. Start daemon via ADB or Wireless Debugging.',
      timestamp,
    };
  }

  const outputs: Record<typeof action, string> = {
    pm_list_users: `UserInfo{${targetAccount.androidUserId}:${targetAccount.label}:1030} ${
      targetAccount.active ? 'running' : 'stopped'
    }\nSandbox: ${targetAccount.termuxProfileDir}`,
    am_switch_user: `IActivityManager.switchUser(${targetAccount.androidUserId}) -> true\nSwitched active profile to ${targetAccount.email} (${targetAccount.provider})`,
    pm_create_user: `Success: created isolated managed user slot for ${targetAccount.label} (parent=0)`,
    am_force_stop: `Force-stopped AI webview & cleared session cookies for User ${targetAccount.androidUserId}`,
    appops_isolate: `Set INTERACT_ACROSS_USERS=ignore for User ${targetAccount.androidUserId}; cookie & token jar isolated.`,
  };

  return {
    id: `shz-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    action,
    target: targetDesc,
    status: 'ok',
    output: outputs[action],
    timestamp,
  };
}

export function filterCodeTabs(
  tabs: CodeTabFile[],
  searchQuery: string,
  category: CodeCategory
): CodeTabFile[] {
  const q = searchQuery.trim().toLowerCase();
  return tabs.filter((tab) => {
    const matchesCategory = category === 'all' || tab.environment === category;
    const matchesQuery =
      !q ||
      tab.path.toLowerCase().includes(q) ||
      tab.filename.toLowerCase().includes(q) ||
      tab.description.toLowerCase().includes(q);
    return matchesCategory && matchesQuery;
  });
}

export function slugifyAppName(name: string): string {
  const cleaned = name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return cleaned || 'ai-account-switcher';
}

export function buildExportFiles(
  tabs: CodeTabFile[],
  accounts: AiAccountProfile[],
  appName: string,
  includedEnvironments: CodeCategory[]
): ExportFileEntry[] {
  const allowedSet = new Set<CodeCategory>(['core', ...includedEnvironments]);
  const selectedTabs = tabs.filter((t) => allowedSet.has(t.environment));

  const manifestObj = {
    appName: appName.trim() || 'AI Account Switcher',
    slug: slugifyAppName(appName),
    exportedAt: new Date().toISOString(),
    environments: includedEnvironments,
    accountProfileCount: accounts.length,
    accounts,
    files: selectedTabs.map((t) => t.path),
  };

  const manifestStr = JSON.stringify(manifestObj, null, 2);

  return [
    ...selectedTabs.map((t) => ({
      path: t.path,
      content: t.content,
      bytes: new TextEncoder().encode(t.content).length,
    })),
    {
      path: 'switcher-env-manifest.json',
      content: manifestStr,
      bytes: new TextEncoder().encode(manifestStr).length,
    },
  ];
}

export function buildSingleArtifactContent(
  format: Exclude<ExportFormat, 'zip' | 'android-zip'>,
  tabs: CodeTabFile[],
  accounts: AiAccountProfile[],
  appName: string,
  includedEnvironments: CodeCategory[]
): { filename: string; content: string; mimeType: string } {
  const slug = slugifyAppName(appName);
  const files = buildExportFiles(tabs, accounts, appName, includedEnvironments);

  if (format === 'json') {
    const manifest = files.find((f) => f.path === 'switcher-env-manifest.json');
    return {
      filename: `${slug}-manifest.json`,
      content: manifest?.content ?? '{}',
      mimeType: 'application/json',
    };
  }

  if (format === 'sh') {
    const termuxScript = tabs.find((t) => t.path === 'termux/switch-profile.sh')?.content ?? '';
    const reqs = tabs.find((t) => t.path === 'requirements.txt')?.content ?? '';
    const mainPy = tabs.find((t) => t.path === 'src/main.py')?.content ?? '';
    const bundleScript = [
      '#!/data/data/com.termux/files/usr/bin/bash',
      `# Generated by AI Switch Studio for ${appName || 'AI Account Switcher'}`,
      'set -euo pipefail',
      'mkdir -p cloudmobile-aiswitch/src',
      'cd cloudmobile-aiswitch',
      "cat <<'EOF' > requirements.txt",
      reqs.trimEnd(),
      'EOF',
      "cat <<'EOF' > src/main.py",
      mainPy.trimEnd(),
      'EOF',
      '',
      termuxScript.replace(/^#!.*\n/, ''),
    ].join('\n');

    return {
      filename: `${slug}-termux-shizuku.sh`,
      content: bundleScript,
      mimeType: 'text/x-shellscript',
    };
  }

  const escapedTitle = (appName || 'AI Account Switcher').replace(/[<>&"]/g, '');
  const accountRows = accounts
    .map(
      (a) =>
        `<tr><td>${a.label}</td><td>${a.email}</td><td>${a.provider}</td><td>User ${a.androidUserId}</td><td>${Math.max(
          0,
          a.quotaLimit - a.quotaUsed
        )}/${a.quotaLimit}</td><td>${a.active ? 'Active' : 'Standby'}</td></tr>`
    )
    .join('');

  const codeSections = files
    .map(
      (f) =>
        `<details style="margin:12px 0;border:1px solid #cbd5e1;border-radius:8px;padding:12px;background:#fff"><summary style="font-weight:600;cursor:pointer;font-family:monospace">${f.path} (${f.bytes} B)</summary><pre style="overflow:auto;background:#0f172a;color:#e2e8f0;padding:12px;border-radius:6px;margin-top:8px;font-size:12px">${f.content
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;')}</pre></details>`
    )
    .join('');

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1.0" />
  <title>${escapedTitle} — Exported Bundle</title>
  <style>
    body{font-family:system-ui,-apple-system,sans-serif;max-width:960px;margin:40px auto;padding:0 20px;background:#f8fafc;color:#0f172a}
    table{width:100%;border-collapse:collapse;background:#fff;border:1px solid #e2e8f0;margin:20px 0}
    th,td{text-align:left;padding:10px 12px;border-bottom:1px solid #e2e8f0;font-size:14px}
    th{background:#f1f5f9;font-weight:600}
  </style>
</head>
<body>
  <h1>${escapedTitle}</h1>
  <p>Environments: ${includedEnvironments.join(', ')} · Total Files: ${files.length}</p>
  <h2>Free-Tier AI Account Profiles</h2>
  <table>
    <thead><tr><th>Profile</th><th>Email</th><th>Provider</th><th>Android Slot</th><th>Quota Left</th><th>Status</th></tr></thead>
    <tbody>${accountRows}</tbody>
  </table>
  <h2>Bundled Source Files</h2>
  ${codeSections}
</body>
</html>`;

  return {
    filename: `${slug}-bundle.html`,
    content: html,
    mimeType: 'text/html',
  };
}
