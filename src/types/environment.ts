export type EnvironmentId = 'android' | 'termux' | 'shizuku' | 'windows8';

export type CodeCategory = 'all' | 'android' | 'termux' | 'shizuku' | 'windows8' | 'core';

export interface AiAccountProfile {
  id: string;
  label: string;
  email: string;
  provider: 'Gemini Free' | 'ChatGPT Free' | 'Claude Free' | 'Groq Free';
  androidUserId: number;
  termuxProfileDir: string;
  quotaUsed: number;
  quotaLimit: number;
  resetWindow: string;
  active: boolean;
  isolated: boolean;
  lastSwitchedAt: string;
}

export interface CodeTabFile {
  id: string;
  filename: string;
  path: string;
  language: 'python' | 'kotlin' | 'xml' | 'bash' | 'csharp' | 'markdown' | 'text' | 'yaml';
  environment: CodeCategory;
  description: string;
  content: string;
  originalContent: string;
}

export interface TermuxEntry {
  id: string;
  command: string;
  output: string;
  exitCode: number;
  timestamp: string;
}

export interface ShizukuAuthorizedApp {
  packageName: string;
  label: string;
  uid: number;
  authorized: boolean;
}

export interface ShizukuLogEntry {
  id: string;
  action: string;
  target: string;
  status: 'ok' | 'denied';
  output: string;
  timestamp: string;
}

export interface Win8Tile {
  id: string;
  title: string;
  subtitle: string;
  size: 'wide' | 'square';
  color: string;
  environmentTarget?: EnvironmentId;
  appViewId: 'accounts' | 'termux' | 'shizuku' | 'fastapi' | 'desktop' | 'docs';
}

export type ExportFormat = 'zip' | 'android-zip' | 'sh' | 'html' | 'json';

export interface ExportFileEntry {
  path: string;
  content: string;
  bytes: number;
}
