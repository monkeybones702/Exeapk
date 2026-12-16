import {
  AiAccountProfile,
  CodeTabFile,
  ShizukuAuthorizedApp,
  Win8Tile,
} from '../types/environment';

export const INITIAL_ACCOUNTS: AiAccountProfile[] = [
  {
    id: 'acct-1',
    label: 'Primary Personal',
    email: 'alex.dev01@example.com',
    provider: 'Gemini Free',
    androidUserId: 0,
    termuxProfileDir: '~/.ai-profiles/personal',
    quotaUsed: 46,
    quotaLimit: 50,
    resetWindow: 'Resets in 2h 15m',
    active: true,
    isolated: true,
    lastSwitchedAt: '19:42:10',
  },
  {
    id: 'acct-2',
    label: 'Work Profile 10',
    email: 'alex.sandbox2@example.com',
    provider: 'Gemini Free',
    androidUserId: 10,
    termuxProfileDir: '~/.ai-profiles/work-10',
    quotaUsed: 12,
    quotaLimit: 50,
    resetWindow: 'Resets in 5h 40m',
    active: false,
    isolated: true,
    lastSwitchedAt: '18:10:05',
  },
  {
    id: 'acct-3',
    label: 'Secondary Slot 11',
    email: 'alex.alt03@example.com',
    provider: 'Claude Free',
    androidUserId: 11,
    termuxProfileDir: '~/.ai-profiles/slot-11',
    quotaUsed: 0,
    quotaLimit: 40,
    resetWindow: 'Full quota ready',
    active: false,
    isolated: true,
    lastSwitchedAt: '16:05:22',
  },
  {
    id: 'acct-4',
    label: 'Guest Sandbox 12',
    email: 'alex.temp04@example.com',
    provider: 'ChatGPT Free',
    androidUserId: 12,
    termuxProfileDir: '~/.ai-profiles/guest-12',
    quotaUsed: 8,
    quotaLimit: 30,
    resetWindow: 'Resets in 3h 05m',
    active: false,
    isolated: true,
    lastSwitchedAt: '14:30:50',
  },
];

export const INITIAL_SHIZUKU_APPS: ShizukuAuthorizedApp[] = [
  {
    packageName: 'io.cloudmobile.aiswitch',
    label: 'AI Account Switcher',
    uid: 10342,
    authorized: true,
  },
  {
    packageName: 'com.termux',
    label: 'Termux Shell (rish)',
    uid: 10289,
    authorized: true,
  },
  {
    packageName: 'io.cloudmobile.win8bridge',
    label: 'Win8 Profile Relay',
    uid: 10355,
    authorized: false,
  },
];

export const INITIAL_WIN8_TILES: Win8Tile[] = [
  {
    id: 'tile-accounts',
    title: 'AI Accounts',
    subtitle: 'Active profile & free-tier quota',
    size: 'wide',
    color: '#008A00',
    appViewId: 'accounts',
  },
  {
    id: 'tile-termux',
    title: 'Termux Sandbox',
    subtitle: 'Isolated $HOME & rish shell',
    size: 'square',
    color: '#1BA1E2',
    appViewId: 'termux',
    environmentTarget: 'termux',
  },
  {
    id: 'tile-shizuku',
    title: 'Shizuku Users',
    subtitle: 'am switch-user · UID 2000',
    size: 'square',
    color: '#6A00FF',
    appViewId: 'shizuku',
    environmentTarget: 'shizuku',
  },
  {
    id: 'tile-fastapi',
    title: 'Token Broker API',
    subtitle: 'src/main.py · FastAPI :8000',
    size: 'wide',
    color: '#0050EF',
    appViewId: 'fastapi',
  },
  {
    id: 'tile-desktop',
    title: 'Desktop',
    subtitle: 'Profile Vault & Win8 Explorer',
    size: 'wide',
    color: '#008299',
    appViewId: 'desktop',
  },
  {
    id: 'tile-docs',
    title: 'CloudMobile Docs',
    subtitle: 'README.md & Requirements',
    size: 'wide',
    color: '#D80073',
    appViewId: 'docs',
  },
  {
    id: 'tile-android',
    title: 'Android User Switch',
    subtitle: 'Work Profile & Multi-User APK',
    size: 'wide',
    color: '#D24726',
    appViewId: 'accounts',
    environmentTarget: 'android',
  },
];

const README_CONTENT = `# CloudMobile Core Platform

A high-performance modular software architecture designed for mobile-first workflows, cloud synchronization, and real-time data processing.

## Single-Device Free-Tier AI Account Switcher
- **Android**: Multi-user profile switcher & Work Profile manager (\`UserHandle\`, Jetpack Compose).
- **Termux**: Isolated \`$HOME\` session directories (\`~/.ai-profiles/<id>\`) and FastAPI local token broker.
- **Shizuku**: Non-root UID 2000 \`IUserManager\` / \`am switch-user\` / \`pm create-user\` / \`appops\` isolation bridge.
- **Windows 8**: Metro Start Screen Live Tile switcher & isolated credential vault.

## Project Structure
- \`src/\`: Core FastAPI profile broker and rotation logic.
- \`android/\`: Jetpack Compose APK, Manifest, and Gradle build config.
- \`termux/\`: Isolated profile shell wrapper and Uvicorn launcher.
- \`shizuku/\`: Privileged Binder user-switching helper.
- \`windows8/\`: WinRT Live Tile and account vault client.
- \`tests/\`: Automated pytest suite.
- \`.github/workflows/\`: CI/CD automation pipelines.

## Quick Start
1. Clone the repository.
2. Install dependencies: \`pip install -r requirements.txt\` (or npm install).
3. Run tests: \`pytest\`.
`;

const REQUIREMENTS_CONTENT = `fastapi==0.110.0
uvicorn==0.28.0
pydantic==2.6.4
pytest==8.1.1
requests==2.31.0
`;

const FASTAPI_MAIN_PY = `from datetime import datetime
from typing import List
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field

app = FastAPI(
    title="CloudMobile AI Account Switcher API",
    version="1.4.0",
    description="Single-device free-tier AI profile switcher for Android, Termux, Shizuku, and Windows 8.",
)


class AiAccountProfile(BaseModel):
    id: str
    label: str = Field(..., min_length=2)
    email: str
    provider: str = "Gemini Free"
    android_user_id: int = Field(..., ge=0)
    termux_profile_dir: str
    quota_used: int = Field(0, ge=0)
    quota_limit: int = Field(50, ge=1)
    active: bool = False
    isolated: bool = True


class SwitchRequest(BaseModel):
    account_id: str
    use_shizuku_user_switch: bool = True


ACCOUNT_STORE: List[AiAccountProfile] = [
    AiAccountProfile(
        id="acct-1",
        label="Primary Personal",
        email="alex.dev01@example.com",
        provider="Gemini Free",
        android_user_id=0,
        termux_profile_dir="~/.ai-profiles/personal",
        quota_used=46,
        quota_limit=50,
        active=True,
    ),
    AiAccountProfile(
        id="acct-2",
        label="Work Profile 10",
        email="alex.sandbox2@example.com",
        provider="Gemini Free",
        android_user_id=10,
        termux_profile_dir="~/.ai-profiles/work-10",
        quota_used=12,
        quota_limit=50,
        active=False,
    ),
]


@app.get("/health")
def health_check():
    return {
        "status": "ok",
        "service": "cloudmobile-ai-account-switcher",
        "timestamp": datetime.utcnow().isoformat(),
    }


@app.get("/api/accounts", response_model=List[AiAccountProfile])
def list_accounts():
    return ACCOUNT_STORE


@app.post("/api/accounts/switch")
def switch_active_account(payload: SwitchRequest):
    target = next((a for a in ACCOUNT_STORE if a.id == payload.account_id), None)
    if not target:
        raise HTTPException(status_code=404, detail="Account profile not found")

    for account in ACCOUNT_STORE:
        account.active = account.id == target.id

    return {
        "active_account": target.id,
        "android_user_id": target.android_user_id,
        "termux_home": target.termux_profile_dir,
        "shizuku_cmd": f"am switch-user {target.android_user_id}" if payload.use_shizuku_user_switch else None,
        "remaining_quota": max(0, target.quota_limit - target.quota_used),
    }


@app.get("/api/win8/tiles")
def get_win8_live_tiles():
    active = next((a for a in ACCOUNT_STORE if a.active), ACCOUNT_STORE[0])
    remaining = max(0, active.quota_limit - active.quota_used)
    return {
        "active_label": active.label,
        "provider": active.provider,
        "remaining_quota": remaining,
        "badge_text": f"{active.label} · {remaining}/{active.quota_limit} left",
    }
`;

const ANDROID_MAIN_KT = `package io.cloudmobile.aiswitch

import android.content.pm.PackageManager
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.material3.MaterialTheme
import rikka.shizuku.Shizuku

data class AiAccountSlot(
    val id: String,
    val label: String,
    val email: String,
    val provider: String,
    val androidUserId: Int,
    val quotaUsed: Int,
    val quotaLimit: Int,
    val active: Boolean
)

class MainActivity : ComponentActivity() {
    private val binderListener = Shizuku.OnBinderReceivedListener {
        ensureShizukuPermission()
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        Shizuku.addBinderReceivedListenerSticky(binderListener)

        setContent {
            MaterialTheme {
                AccountSwitcherScreen(
                    shizukuReady = Shizuku.pingBinder(),
                    onSwitchAccount = { slot -> switchAndroidUser(slot.androidUserId) },
                    onCreateSandboxUser = { name -> ShizukuUserBridge.createManagedUser(name) }
                )
            }
        }
    }

    private fun ensureShizukuPermission(): Boolean {
        if (Shizuku.isPreV11()) return false
        return if (Shizuku.checkSelfPermission() == PackageManager.PERMISSION_GRANTED) {
            true
        } else {
            Shizuku.requestPermission(1001)
            false
        }
    }

    private fun switchAndroidUser(userId: Int) {
        ShizukuUserBridge.runPrivilegedCommand("am switch-user $userId")
    }

    override fun onDestroy() {
        super.onDestroy()
        Shizuku.removeBinderReceivedListener(binderListener)
    }
}
`;

const ANDROID_MANIFEST_XML = `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    package="io.cloudmobile.aiswitch">

    <uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />
    <uses-permission android:name="moe.shizuku.privileged.api.permission.API_V23" />

    <queries>
        <package android:name="moe.shizuku.privileged.api" />
        <package android:name="com.termux" />
    </queries>

    <application
        android:allowBackup="true"
        android:label="AI Account Switcher"
        android:supportsRtl="true"
        android:theme="@style/Theme.Material3.DayNight.NoActionBar">

        <activity
            android:name=".MainActivity"
            android:exported="true">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>

        <provider
            android:name="rikka.shizuku.ShizukuProvider"
            android:authorities="io.cloudmobile.aiswitch.shizuku"
            android:enabled="true"
            android:exported="true"
            android:multiprocess="false"
            android:permission="android.permission.INTERACT_ACROSS_USERS_FULL" />
    </application>
</manifest>
`;

const ANDROID_GRADLE_KTS = `plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

android {
    namespace = "io.cloudmobile.aiswitch"
    compileSdk = 34

    defaultConfig {
        applicationId = "io.cloudmobile.aiswitch"
        minSdk = 26
        targetSdk = 34
        versionCode = 104
        versionName = "1.4.0"
    }

    buildFeatures {
        compose = true
    }
}

dependencies {
    implementation("androidx.activity:activity-compose:1.9.0")
    implementation("androidx.compose.material3:material3:1.2.1")
    implementation("dev.rikka.shizuku:api:13.1.5")
    implementation("dev.rikka.shizuku:provider:13.1.5")
    implementation("com.squareup.okhttp3:okhttp:4.12.0")
}
`;

const TERMUX_SWITCH_SH = `#!/data/data/com.termux/files/usr/bin/bash
set -euo pipefail

PROFILE_ID="\${1:-personal}"
PROFILE_ROOT="$HOME/.ai-profiles/$PROFILE_ID"

echo "[Termux] Preparing isolated profile sandbox at $PROFILE_ROOT"
mkdir -p "$PROFILE_ROOT/.config" "$PROFILE_ROOT/.cache"

pkg update -y && pkg install -y python git curl termux-api
pip install --upgrade pip
pip install -r requirements.txt

if [ -f "$PREFIX/bin/rish" ]; then
  echo "[Shizuku] Listing Android user slots via rish..."
  rish -c "pm list users" || true
fi

echo "[Termux] Switching HOME=$PROFILE_ROOT and starting Token Broker on :8000"
export AI_PROFILE_HOME="$PROFILE_ROOT"
exec uvicorn src.main:app --host 0.0.0.0 --port 8000
`;

const SHIZUKU_BRIDGE_KT = `package io.cloudmobile.aiswitch

import android.os.IBinder
import rikka.shizuku.Shizuku
import rikka.shizuku.ShizukuBinderWrapper
import rikka.shizuku.SystemServiceHelper

object ShizukuUserBridge {
    fun pingDaemon(): Boolean {
        return try {
            Shizuku.pingBinder()
        } catch (_: Throwable) {
            false
        }
    }

    fun getUserManagerBinder(): IBinder? {
        val raw = SystemServiceHelper.getSystemService("user") ?: return null
        return ShizukuBinderWrapper(raw)
    }

    fun listAndroidUsers(): Int {
        return runPrivilegedCommand("pm list users")
    }

    fun createManagedUser(profileName: String): Int {
        val sanitized = profileName.replace(Regex("[^a-zA-Z0-9_-]"), "")
        return runPrivilegedCommand("pm create-user --profileOf 0 --managed $sanitized")
    }

    fun isolateBrowserStorage(packageName: String, userId: Int): Int {
        return runPrivilegedCommand("am force-stop --user $userId $packageName")
    }

    fun runPrivilegedCommand(command: String): Int {
        if (!pingDaemon()) return -1
        val process = Shizuku.newProcess(arrayOf("sh", "-c", command), null, null)
        return process.waitFor()
    }
}
`;

const WIN8_MAINPAGE_CS = `using System;
using System.Net.Http;
using System.Text;
using Windows.Data.Xml.Dom;
using Windows.UI.Notifications;
using Windows.UI.Xaml;
using Windows.UI.Xaml.Controls;

namespace CloudMobile.Win8AccountSwitch
{
    public sealed partial class MainPage : Page
    {
        private readonly HttpClient _http = new HttpClient();
        private const string ApiBase = "http://localhost:8000";

        public MainPage()
        {
            this.InitializeComponent();
        }

        private async void OnSwitchProfileClick(object sender, RoutedEventArgs e)
        {
            try
            {
                var payload = new StringContent(
                    "{\\"account_id\\":\\"acct-2\\",\\"use_shizuku_user_switch\\":true}",
                    Encoding.UTF8,
                    "application/json"
                );
                await _http.PostAsync($"{ApiBase}/api/accounts/switch", payload);
                var tileJson = await _http.GetStringAsync($"{ApiBase}/api/win8/tiles");
                UpdateMetroLiveTile("Active Free-Tier AI Slot", tileJson);
            }
            catch (Exception ex)
            {
                StatusText.Text = $"Switcher offline: {ex.Message}";
            }
        }

        private void UpdateMetroLiveTile(string headline, string detail)
        {
            XmlDocument tileXml = TileUpdateManager.GetTemplateContent(TileTemplateType.TileWide310x150Text03);
            var textNodes = tileXml.GetElementsByTagName("text");
            textNodes[0].InnerText = headline;
            textNodes[1].InnerText = detail;

            TileUpdateManager.CreateTileUpdaterForApplication().Update(new TileNotification(tileXml));
        }
    }
}
`;

const PYTEST_SUITE_PY = `from fastapi.testclient import TestClient
from src.main import app

client = TestClient(app)


def test_health_endpoint():
    response = client.get("/health")
    assert response.status_code == 200
    body = response.json()
    assert body["status"] == "ok"
    assert body["service"] == "cloudmobile-ai-account-switcher"


def test_list_accounts():
    response = client.get("/api/accounts")
    assert response.status_code == 200
    accounts = response.json()
    assert len(accounts) >= 2
    assert accounts[0]["android_user_id"] == 0


def test_switch_active_account():
    response = client.post(
        "/api/accounts/switch",
        json={"account_id": "acct-2", "use_shizuku_user_switch": True},
    )
    assert response.status_code == 200
    body = response.json()
    assert body["active_account"] == "acct-2"
    assert body["android_user_id"] == 10
    assert body["shizuku_cmd"] == "am switch-user 10"
`;

const GITHUB_CI_YML = `name: CloudMobile AI Account Switcher CI

on:
  push:
    branches: [main]
  pull_request:

jobs:
  backend-tests:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v5
        with:
          python-version: "3.11"
      - run: pip install -r requirements.txt
      - run: pytest -v
`;

export const INITIAL_CODE_TABS: CodeTabFile[] = [
  {
    id: 'tab-main-py',
    filename: 'main.py',
    path: 'src/main.py',
    language: 'python',
    environment: 'core',
    description: 'FastAPI token broker and multi-account quota rotation API for Android, Termux, Shizuku, and Windows 8.',
    content: FASTAPI_MAIN_PY,
    originalContent: FASTAPI_MAIN_PY,
  },
  {
    id: 'tab-android-kt',
    filename: 'MainActivity.kt',
    path: 'android/MainActivity.kt',
    language: 'kotlin',
    environment: 'android',
    description: 'Android Jetpack Compose single-device AI account switcher with Shizuku multi-user IPC.',
    content: ANDROID_MAIN_KT,
    originalContent: ANDROID_MAIN_KT,
  },
  {
    id: 'tab-android-manifest',
    filename: 'AndroidManifest.xml',
    path: 'android/AndroidManifest.xml',
    language: 'xml',
    environment: 'android',
    description: 'Android manifest declaring Shizuku API_V23 permissions, Termux queries, and ShizukuProvider.',
    content: ANDROID_MANIFEST_XML,
    originalContent: ANDROID_MANIFEST_XML,
  },
  {
    id: 'tab-android-gradle',
    filename: 'build.gradle.kts',
    path: 'android/app/build.gradle.kts',
    language: 'kotlin',
    environment: 'android',
    description: 'Android Gradle configuration with Jetpack Compose, Material 3, and Shizuku API v13.1.5.',
    content: ANDROID_GRADLE_KTS,
    originalContent: ANDROID_GRADLE_KTS,
  },
  {
    id: 'tab-termux-sh',
    filename: 'switch-profile.sh',
    path: 'termux/switch-profile.sh',
    language: 'bash',
    environment: 'termux',
    description: 'Termux shell script creating isolated $HOME AI profile sandboxes and starting Uvicorn.',
    content: TERMUX_SWITCH_SH,
    originalContent: TERMUX_SWITCH_SH,
  },
  {
    id: 'tab-shizuku-kt',
    filename: 'ShizukuUserBridge.kt',
    path: 'shizuku/ShizukuUserBridge.kt',
    language: 'kotlin',
    environment: 'shizuku',
    description: 'Privileged Binder IPC wrapper for pm list users, pm create-user, and am switch-user.',
    content: SHIZUKU_BRIDGE_KT,
    originalContent: SHIZUKU_BRIDGE_KT,
  },
  {
    id: 'tab-win8-cs',
    filename: 'MainPage.xaml.cs',
    path: 'windows8/MainPage.xaml.cs',
    language: 'csharp',
    environment: 'windows8',
    description: 'Windows 8 Metro WinRT Live Tile switcher posting profile rotations to the FastAPI broker.',
    content: WIN8_MAINPAGE_CS,
    originalContent: WIN8_MAINPAGE_CS,
  },
  {
    id: 'tab-pytest',
    filename: 'test_cloudmobile.py',
    path: 'tests/test_cloudmobile.py',
    language: 'python',
    environment: 'core',
    description: 'Pytest automated verification suite for account listing and Shizuku user switching.',
    content: PYTEST_SUITE_PY,
    originalContent: PYTEST_SUITE_PY,
  },
  {
    id: 'tab-ci',
    filename: 'ci.yml',
    path: '.github/workflows/ci.yml',
    language: 'yaml',
    environment: 'core',
    description: 'GitHub Actions workflow running pip install and pytest.',
    content: GITHUB_CI_YML,
    originalContent: GITHUB_CI_YML,
  },
  {
    id: 'tab-readme',
    filename: 'README.md',
    path: 'README.md',
    language: 'markdown',
    environment: 'core',
    description: 'CloudMobile Core Platform documentation and quick start guide.',
    content: README_CONTENT,
    originalContent: README_CONTENT,
  },
  {
    id: 'tab-requirements',
    filename: 'requirements.txt',
    path: 'requirements.txt',
    language: 'text',
    environment: 'core',
    description: 'Pinned Python dependencies for FastAPI, Uvicorn, Pydantic, Pytest, and Requests.',
    content: REQUIREMENTS_CONTENT,
    originalContent: REQUIREMENTS_CONTENT,
  },
];
