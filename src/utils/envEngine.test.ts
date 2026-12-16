import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildExportFiles,
  buildSingleArtifactContent,
  executeShizukuBinderCall,
  executeTermuxCommand,
  filterCodeTabs,
} from './envEngine';
import { INITIAL_ACCOUNTS, INITIAL_CODE_TABS } from '../data/codeTabs';

test('Termux pip list reflects requirements.txt packages', () => {
  const res = executeTermuxCommand('pip list', {
    accounts: INITIAL_ACCOUNTS,
    shizukuRunning: true,
    codeTabs: INITIAL_CODE_TABS,
    serverRunning: false,
  });
  assert.equal(res.exitCode, 0);
  assert.match(res.output, /fastapi\s+0\.110\.0/);
  assert.match(res.output, /uvicorn\s+0\.28\.0/);
  assert.match(res.output, /pytest\s+8\.1\.1/);
});

test('Termux switch command switches active AI profile and rish requires active Shizuku daemon', () => {
  const stoppedRes = executeTermuxCommand('rish pm list users', {
    accounts: INITIAL_ACCOUNTS,
    shizukuRunning: false,
    codeTabs: INITIAL_CODE_TABS,
    serverRunning: false,
  });
  assert.equal(stoppedRes.exitCode, 1);
  assert.match(stoppedRes.output, /not running/i);

  const runningRes = executeTermuxCommand('rish pm list users', {
    accounts: INITIAL_ACCOUNTS,
    shizukuRunning: true,
    codeTabs: INITIAL_CODE_TABS,
    serverRunning: false,
  });
  assert.equal(runningRes.exitCode, 0);
  assert.match(runningRes.output, /UserInfo\{10:Work Profile 10/);

  const switchRes = executeTermuxCommand('switch acct-2', {
    accounts: INITIAL_ACCOUNTS,
    shizukuRunning: true,
    codeTabs: INITIAL_CODE_TABS,
    serverRunning: true,
  });
  assert.equal(switchRes.exitCode, 0);
  assert.equal(switchRes.switchAccountId, 'acct-2');
  assert.match(switchRes.output, /Active User 10/);
});

test('Shizuku Binder IPC blocks calls when daemon is stopped and succeeds when running', () => {
  const denied = executeShizukuBinderCall('am_switch_user', INITIAL_ACCOUNTS[1], false, '20:00:00');
  assert.equal(denied.status, 'denied');
  assert.match(denied.output, /DeadObjectException/);

  const granted = executeShizukuBinderCall('am_switch_user', INITIAL_ACCOUNTS[1], true, '20:00:05');
  assert.equal(granted.status, 'ok');
  assert.match(granted.output, /switchUser\(10\)/);
});

test('filterCodeTabs filters by environment and search query', () => {
  const androidTabs = filterCodeTabs(INITIAL_CODE_TABS, '', 'android');
  assert.equal(androidTabs.length, 3);
  assert.ok(androidTabs.every((t) => t.environment === 'android'));

  const reqSearch = filterCodeTabs(INITIAL_CODE_TABS, 'Pinned Python dependencies', 'all');
  assert.equal(reqSearch.length, 1);
  assert.equal(reqSearch[0].path, 'requirements.txt');
});

test('buildExportFiles and buildSingleArtifactContent generate valid AI switcher bundles', () => {
  const files = buildExportFiles(INITIAL_CODE_TABS, INITIAL_ACCOUNTS, 'AI Switcher Pro', [
    'android',
    'termux',
    'shizuku',
    'windows8',
  ]);
  assert.equal(files.length, INITIAL_CODE_TABS.length + 1);
  assert.ok(files.some((f) => f.path === 'switcher-env-manifest.json'));

  const shBundle = buildSingleArtifactContent('sh', INITIAL_CODE_TABS, INITIAL_ACCOUNTS, 'AI Switcher Pro', [
    'termux',
    'shizuku',
  ]);
  assert.equal(shBundle.filename, 'ai-switcher-pro-termux-shizuku.sh');
  assert.match(shBundle.content, /fastapi==0\.110\.0/);

  const htmlBundle = buildSingleArtifactContent('html', INITIAL_CODE_TABS, INITIAL_ACCOUNTS, 'AI Switcher Pro', [
    'android',
    'windows8',
  ]);
  assert.equal(htmlBundle.filename, 'ai-switcher-pro-bundle.html');
  assert.match(htmlBundle.content, /Primary Personal/);
});
