import JSZip from 'jszip';
import { AiAccountProfile, CodeCategory, CodeTabFile, ExportFormat } from '../types/environment';
import {
  buildExportFiles,
  buildSingleArtifactContent,
  slugifyAppName,
} from './envEngine';

export interface ExportResult {
  filename: string;
  fileCount: number;
  bytes: number;
}

function triggerBrowserDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function exportApplicationBundle(options: {
  format: ExportFormat;
  appName: string;
  tabs: CodeTabFile[];
  accounts: AiAccountProfile[];
  includedEnvironments: CodeCategory[];
}): Promise<ExportResult> {
  const { format, appName, tabs, accounts, includedEnvironments } = options;

  if (format === 'zip' || format === 'android-zip') {
    const files = buildExportFiles(tabs, accounts, appName, includedEnvironments);
    const zip = new JSZip();
    for (const file of files) {
      zip.file(file.path, file.content);
    }
    const blob = await zip.generateAsync({ type: 'blob' });
    const filename = `${slugifyAppName(appName)}-project.zip`;
    triggerBrowserDownload(blob, filename);
    return {
      filename,
      fileCount: files.length,
      bytes: blob.size,
    };
  }

  const artifact = buildSingleArtifactContent(
    format,
    tabs,
    accounts,
    appName,
    includedEnvironments
  );
  const blob = new Blob([artifact.content], { type: artifact.mimeType });
  triggerBrowserDownload(blob, artifact.filename);
  return {
    filename: artifact.filename,
    fileCount: 1,
    bytes: blob.size,
  };
}

export function downloadSingleCodeFile(tab: CodeTabFile) {
  const blob = new Blob([tab.content], { type: 'text/plain;charset=utf-8' });
  triggerBrowserDownload(blob, tab.filename);
}
