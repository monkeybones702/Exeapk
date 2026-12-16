import { useState } from 'react';
import { Check, Copy, Download, FileCode2, Plus, RotateCcw, Search } from 'lucide-react';
import { CodeCategory, CodeTabFile } from '../types/environment';
import { filterCodeTabs } from '../utils/envEngine';
import { downloadSingleCodeFile } from '../utils/exporter';

interface CodeTabsPanelProps {
  tabs: CodeTabFile[];
  activeTabId: string;
  onSelectTab: (id: string) => void;
  onUpdateContent: (id: string, nextContent: string) => void;
  onResetTab: (id: string) => void;
  onAddCustomTab: (path: string, category: CodeCategory) => void;
}

const CATEGORIES: { id: CodeCategory; label: string }[] = [
  { id: 'all', label: 'All Files' },
  { id: 'android', label: 'Android' },
  { id: 'termux', label: 'Termux' },
  { id: 'shizuku', label: 'Shizuku' },
  { id: 'windows8', label: 'Windows 8' },
  { id: 'core', label: 'Core & Tests' },
];

export function CodeTabsPanel({
  tabs,
  activeTabId,
  onSelectTab,
  onUpdateContent,
  onResetTab,
  onAddCustomTab,
}: CodeTabsPanelProps) {
  const [category, setCategory] = useState<CodeCategory>('all');
  const [search, setSearch] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [addingFile, setAddingFile] = useState(false);
  const [newFilePath, setNewFilePath] = useState('');
  const [newFileCategory, setNewFileCategory] = useState<CodeCategory>('android');

  const visibleTabs = filterCodeTabs(tabs, search, category);
  const activeTab = tabs.find((t) => t.id === activeTabId) ?? visibleTabs[0] ?? tabs[0];
  const isModified = activeTab ? activeTab.content !== activeTab.originalContent : false;
  const lineCount = activeTab ? activeTab.content.split('\n').length : 0;

  async function handleCopy() {
    if (!activeTab) return;
    try {
      await navigator.clipboard.writeText(activeTab.content);
      setCopiedId(activeTab.id);
      setTimeout(() => setCopiedId(null), 1500);
    } catch {
      // Fallback ignored in restricted clipboard contexts
    }
  }

  function handleCreateTab(e: React.FormEvent) {
    e.preventDefault();
    const cleaned = newFilePath.trim();
    if (!cleaned) return;
    onAddCustomTab(cleaned, newFileCategory);
    setNewFilePath('');
    setAddingFile(false);
  }

  return (
    <section
      id="code-tabs-section"
      aria-label="Code Tabs Workspace"
      className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col"
    >
      {/* Header & Filter Bar */}
      <div className="px-4 py-3 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 bg-slate-50">
        <div className="flex items-center gap-2">
          <FileCode2 className="w-4 h-4 text-teal-700" aria-hidden="true" />
          <h2 className="text-sm font-semibold text-slate-900">
            Source Code Tabs ({visibleTabs.length}/{tabs.length})
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search
              className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <label htmlFor="code-tab-search" className="sr-only">
              Filter code files
            </label>
            <input
              id="code-tab-search"
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter files..."
              className="pl-8 pr-3 py-1.5 text-xs bg-white border border-slate-300 rounded-md w-40 focus:outline-none focus:border-teal-700"
            />
          </div>

          <button
            type="button"
            onClick={() => setAddingFile((prev) => !prev)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-100 rounded-md transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>New Tab</span>
          </button>
        </div>
      </div>

      {/* Category Filter Strip */}
      <div className="px-4 py-2 border-b border-slate-200 flex items-center gap-1 overflow-x-auto bg-white">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setCategory(cat.id)}
            className={`px-2.5 py-1 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              category === cat.id
                ? 'bg-slate-900 text-white'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* New Custom File Drawer */}
      {addingFile && (
        <form
          onSubmit={handleCreateTab}
          className="px-4 py-3 border-b border-slate-200 bg-slate-50 flex flex-wrap items-center gap-2"
        >
          <label htmlFor="new-code-path" className="sr-only">
            File path
          </label>
          <input
            id="new-code-path"
            type="text"
            value={newFilePath}
            onChange={(e) => setNewFilePath(e.target.value)}
            placeholder="e.g. android/UserSwitchWorker.kt"
            className="flex-1 min-w-[180px] px-3 py-1.5 text-xs font-mono bg-white border border-slate-300 rounded-md focus:outline-none focus:border-teal-700"
          />
          <label htmlFor="new-code-env" className="sr-only">
            Environment
          </label>
          <select
            id="new-code-env"
            value={newFileCategory}
            onChange={(e) => setNewFileCategory(e.target.value as CodeCategory)}
            className="px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md"
          >
            <option value="android">Android</option>
            <option value="termux">Termux</option>
            <option value="shizuku">Shizuku</option>
            <option value="windows8">Windows 8</option>
            <option value="core">Core</option>
          </select>
          <button
            type="submit"
            className="px-3 py-1.5 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-md cursor-pointer"
          >
            Create
          </button>
        </form>
      )}

      {/* Horizontal Code Tabs Strip */}
      <div
        role="tablist"
        aria-label="Source code files"
        className="flex items-center overflow-x-auto border-b border-slate-200 bg-slate-100/70"
      >
        {visibleTabs.length === 0 ? (
          <div className="px-4 py-2.5 text-xs text-slate-500">
            No files match "{search}".
          </div>
        ) : (
          visibleTabs.map((tab) => {
            const selected = activeTab?.id === tab.id;
            const dirty = tab.content !== tab.originalContent;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => onSelectTab(tab.id)}
                className={`px-3.5 py-2.5 text-xs font-mono border-r border-slate-200 whitespace-nowrap shrink-0 flex items-center gap-1.5 transition-colors cursor-pointer ${
                  selected
                    ? 'bg-white text-slate-900 font-semibold border-b-2 border-b-teal-700'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
                }`}
              >
                <span>{tab.path}</span>
                {dirty && <span className="text-amber-600 font-sans">*</span>}
              </button>
            );
          })
        )}
      </div>

      {/* Active File Toolbar & Editor */}
      {activeTab && (
        <>
          <div className="px-4 py-2.5 border-b border-slate-200 bg-white flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="text-slate-600 truncate max-w-xl">
              <span className="font-mono font-medium text-slate-900">{activeTab.path}</span>
              <span className="mx-1.5 text-slate-400">·</span>
              <span>{activeTab.description}</span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <span className="text-slate-500 tabular-nums">{lineCount} lines</span>
              {isModified && (
                <button
                  type="button"
                  onClick={() => onResetTab(activeTab.id)}
                  className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 border border-slate-300 rounded cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" aria-hidden="true" />
                  <span>Reset</span>
                </button>
              )}
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 border border-slate-300 rounded cursor-pointer"
              >
                {copiedId === activeTab.id ? (
                  <>
                    <Check className="w-3 h-3 text-emerald-700" aria-hidden="true" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3 h-3" aria-hidden="true" />
                    <span>Copy</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => downloadSingleCodeFile(activeTab)}
                className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 border border-slate-300 rounded cursor-pointer"
              >
                <Download className="w-3 h-3" aria-hidden="true" />
                <span>Save File</span>
              </button>
            </div>
          </div>

          <div className="bg-[#0f172a] text-slate-100 flex font-mono text-xs sm:text-[13px] leading-6">
            <div
              aria-hidden="true"
              className="py-4 px-3 text-right select-none text-slate-500 bg-[#0b1120] border-r border-slate-800 tabular-nums shrink-0"
            >
              {Array.from({ length: lineCount }, (_, idx) => (
                <div key={idx}>{idx + 1}</div>
              ))}
            </div>
            <label htmlFor="active-code-editor" className="sr-only">
              Edit {activeTab.path}
            </label>
            <textarea
              id="active-code-editor"
              value={activeTab.content}
              onChange={(e) => onUpdateContent(activeTab.id, e.target.value)}
              spellCheck={false}
              rows={Math.min(Math.max(lineCount, 14), 24)}
              className="code-editor w-full p-4 bg-transparent text-slate-100 focus:outline-none resize-y overflow-x-auto whitespace-pre"
            />
          </div>
        </>
      )}
    </section>
  );
}
