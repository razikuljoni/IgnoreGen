'use client';

import React, { useState, useMemo, useEffect, useCallback } from 'react';
import {
  GeneratedGitignore,
  LineToken,
  tokenizeGitignore
} from '@/lib/generator';
import {
  Copy,
  Check,
  Info,
  Code2,
  FileCode,
  Share2
} from 'lucide-react';
import { getShareUrl } from '@/lib/short-url';

interface GitignorePreviewProps {
  generated: GeneratedGitignore;
  customRules: string;
  onCustomRulesChange: (rules: string) => void;
  includeComments: boolean;
  onToggleComments: () => void;
  sortSections: boolean;
  onToggleSort: () => void;
  autoDeduplicate: boolean;
  onToggleDeduplicate: () => void;
  includeLineNumbers: boolean;
  onToggleLineNumbers: () => void;
  onRemoveTemplate: (id: string) => void;
  onSaveAsPreset: () => void;
  selectedTemplateIds: string[];
}

interface PreviewRowProps {
  token: LineToken;
  includeLineNumbers: boolean;
}

const PreviewRow = React.memo(({ token, includeLineNumbers }: PreviewRowProps) => {
  let colorClass = 'text-slate-800 dark:text-[#abb2bf]';
  if (token.type === 'header') colorClass = 'text-blue-700 dark:text-[#61afef] font-bold';
  else if (token.type === 'comment') colorClass = 'text-slate-500 dark:text-[#5c6370] italic';
  else if (token.type === 'negation') colorClass = 'text-emerald-700 dark:text-[#98c379] font-bold';
  else if (token.type === 'directory') colorClass = 'text-amber-800 dark:text-[#e5c07b]';
  else if (token.type === 'wildcard') colorClass = 'text-orange-700 dark:text-[#d19a66]';

  return (
    <div className="group flex items-start gap-3 py-0.5 px-1 rounded hover:bg-slate-200/60 dark:hover:bg-[#141414] transition-colors">
      {includeLineNumbers && (
        <span className="w-8 text-right text-slate-500 dark:text-[#444] select-none text-[11px]">
          {token.lineNumber}
        </span>
      )}

      <div className="flex-1 flex items-center justify-between gap-2 overflow-hidden">
        <span className={`${colorClass} break-all`}>
          {token.text || ' '}
        </span>

        {token.explanation && (
          <span
            className="opacity-0 group-hover:opacity-100 transition-opacity text-[10px] px-1.5 py-0.5 rounded bg-slate-200 dark:bg-[#1f1f1f] text-slate-700 dark:text-[#888] select-none flex items-center gap-1 cursor-help whitespace-nowrap border border-slate-300 dark:border-[#333]"
            title={`${token.explanation.summary}: ${token.explanation.reason}`}
          >
            <Info className="w-2.5 h-2.5 text-blue-700 dark:text-[#3b82f6]" />
            <span>{token.explanation.summary}</span>
          </span>
        )}
      </div>
    </div>
  );
});
PreviewRow.displayName = 'PreviewRow';

export const GitignorePreview: React.FC<GitignorePreviewProps> = ({
  generated,
  customRules,
  onCustomRulesChange,
  includeComments,
  onToggleComments,
  sortSections,
  onToggleSort,
  autoDeduplicate,
  onToggleDeduplicate,
  includeLineNumbers,
  onToggleLineNumbers,
  onRemoveTemplate,
  onSaveAsPreset,
  selectedTemplateIds,
}) => {
  const [viewMode, setViewMode] = useState<'highlighted' | 'custom' | 'raw'>('highlighted');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [origin] = useState<string>(() => (typeof window !== 'undefined' ? window.location.origin : 'https://ignoregen.vercel.app'));

  // Debounced custom rules state
  const [localCustomRules, setLocalCustomRules] = useState(customRules);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLocalCustomRules(customRules);
  }, [customRules]);

  const handleLocalCustomRulesChange = useCallback((val: string) => {
    setLocalCustomRules(val);
    const timer = setTimeout(() => {
      onCustomRulesChange(val);
    }, 150);
    return () => clearTimeout(timer);
  }, [onCustomRulesChange]);

  const handleCopy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 2000);
    } catch (e) {
      console.error('Failed to copy to clipboard', e);
    }
  };

  const generatorOptions = useMemo(() => ({
    includeComments,
    sortSections,
    autoDeduplicate,
    customRules,
  }), [includeComments, sortSections, autoDeduplicate, customRules]);

  const getShareLink = () => {
    return getShareUrl(origin, {
      selectedIds: selectedTemplateIds,
      options: generatorOptions,
      customRules,
    });
  };

  const tokens = useMemo(() => {
    return tokenizeGitignore(generated.rawText);
  }, [generated.rawText]);

  const handleDownload = () => {
    try {
      const blob = new Blob([generated.rawText], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = '.gitignore';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (e) {
      console.error('Failed to download .gitignore', e);
    }
  };

  const byteSize = useMemo(() => new Blob([generated.rawText]).size, [generated.rawText]);
  const formattedSize = byteSize > 1024 ? `${(byteSize / 1024).toFixed(1)} KB` : `${byteSize} B`;

  return (
    <section
      className="flex flex-col h-full bg-white dark:bg-[#0c0c0c] text-slate-900 dark:text-[#e5e5e5] rounded-xl border border-slate-200 dark:border-[#1f1f1f] shadow-lg overflow-hidden"
      aria-label="Generated .gitignore Preview and Actions"
    >
      {/* Top Action Bar */}
      <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-[#1f1f1f] bg-slate-50 dark:bg-[#0f0f0f] flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* File Tab & View Modes */}
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-md bg-white dark:bg-[#141414] border border-slate-200 dark:border-[#222] shadow-sm">
              <FileCode className="w-4 h-4 text-blue-700 dark:text-[#3b82f6]" />
              <span className="font-mono text-xs font-bold text-slate-900 dark:text-[#e5e5e5]">.gitignore</span>
              <span suppressHydrationWarning className="text-[10px] px-1.5 py-0.2 rounded bg-slate-100 dark:bg-[#0a0a0a] text-slate-600 dark:text-[#888] border border-slate-200 dark:border-[#222] font-mono">
                {formattedSize}
              </span>
            </div>

            {/* View Mode Tabs */}
            <div className="flex items-center p-0.5 rounded-md bg-white dark:bg-[#141414] border border-slate-200 dark:border-[#222] text-xs">
              <button
                type="button"
                onClick={() => setViewMode('highlighted')}
                className={`px-2.5 py-1 rounded font-semibold transition-colors ${
                  viewMode === 'highlighted'
                    ? 'bg-slate-100 dark:bg-[#222] text-slate-900 dark:text-[#e5e5e5] shadow-xs'
                    : 'text-slate-600 dark:text-[#888] hover:text-slate-900 dark:hover:text-[#e5e5e5]'
                }`}
              >
                Preview
              </button>
              <button
                type="button"
                onClick={() => setViewMode('custom')}
                className={`px-2.5 py-1 rounded font-semibold transition-colors ${
                  viewMode === 'custom'
                    ? 'bg-slate-100 dark:bg-[#222] text-slate-900 dark:text-[#e5e5e5] shadow-xs'
                    : 'text-slate-600 dark:text-[#888] hover:text-slate-900 dark:hover:text-[#e5e5e5]'
                }`}
              >
                Custom Rules {customRules.trim() ? '•' : ''}
              </button>
              <button
                type="button"
                onClick={() => setViewMode('raw')}
                className={`px-2.5 py-1 rounded font-semibold transition-colors ${
                  viewMode === 'raw'
                    ? 'bg-slate-100 dark:bg-[#222] text-slate-900 dark:text-[#e5e5e5] shadow-xs'
                    : 'text-slate-600 dark:text-[#888] hover:text-slate-900 dark:hover:text-[#e5e5e5]'
                }`}
              >
                Raw Text
              </button>
            </div>
          </div>

          {/* Primary Action Buttons */}
          <div className="flex items-center gap-2">
            {/* Copy Button */}
            <button
              id="copy-gitignore-btn"
              type="button"
              onClick={() => handleCopy('main', generated.rawText)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors shadow-md shadow-blue-900/20 focus:outline-none ${
                copiedKey === 'main'
                  ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                  : 'bg-blue-600 hover:bg-blue-700 text-white'
              }`}
              aria-label={copiedKey === 'main' ? 'Copied to clipboard' : 'Copy .gitignore content to clipboard'}
            >
              {copiedKey === 'main' ? <Check className="w-4 h-4 stroke-[2.5]" /> : <Copy className="w-4 h-4" />}
              <span>{copiedKey === 'main' ? 'Copied!' : 'Copy'}</span>
            </button>

            {/* Download Button */}
            <button
              id="download-gitignore-btn"
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md text-xs font-semibold bg-slate-100 hover:bg-slate-200 dark:bg-[#1a1a1a] dark:hover:bg-[#222] text-slate-800 dark:text-[#e5e5e5] border border-slate-200 dark:border-[#333] transition-colors focus:outline-none"
              aria-label="Download .gitignore file directly"
            >
              <span>Download</span>
            </button>

            {/* Share Link Button */}
            <button
              id="share-link-btn"
              type="button"
              onClick={() => handleCopy('share', getShareLink())}
              className="p-1.5 rounded-md border border-slate-200 dark:border-[#333] bg-slate-100 hover:bg-slate-200 dark:bg-[#141414] dark:hover:bg-[#1a1a1a] text-slate-600 dark:text-[#888] hover:text-slate-900 dark:hover:text-[#e5e5e5] transition-colors"
              title={copiedKey === 'share' ? 'Copied link to clipboard!' : 'Share configuration link'}
              aria-label="Share configuration link"
            >
              {copiedKey === 'share' ? <Check className="w-4 h-4 text-emerald-500" /> : <Share2 className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Generator Formatting Options Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200 dark:border-[#1f1f1f] text-xs">
          <div className="flex flex-wrap items-center gap-3">
            <label className="flex items-center gap-1.5 cursor-pointer text-slate-700 dark:text-[#aaa]">
              <input
                type="checkbox"
                checked={includeComments}
                onChange={onToggleComments}
                className="ig-checkbox"
                aria-label="Include header comments and stack descriptions"
              />
              <span>Comments</span>
            </label>

            <label className="flex items-center gap-1.5 cursor-pointer text-slate-700 dark:text-[#aaa]">
              <input
                type="checkbox"
                checked={sortSections}
                onChange={onToggleSort}
                className="ig-checkbox"
                aria-label="Sort stack sections alphabetically"
              />
              <span>Sort sections</span>
            </label>

            <label className="flex items-center gap-1.5 cursor-pointer text-slate-700 dark:text-[#aaa]">
              <input
                type="checkbox"
                checked={autoDeduplicate}
                onChange={onToggleDeduplicate}
                className="ig-checkbox"
                aria-label="Automatically deduplicate identical ignore rules"
              />
              <span>Deduplicate</span>
            </label>

            <label className="flex items-center gap-1.5 cursor-pointer text-slate-700 dark:text-[#aaa]">
              <input
                type="checkbox"
                checked={includeLineNumbers}
                onChange={onToggleLineNumbers}
                className="ig-checkbox"
                aria-label="Display line numbers in preview"
              />
              <span>Line numbers</span>
            </label>
          </div>

          {/* Active templates chips */}
          <div className="flex items-center gap-1 overflow-x-auto max-w-xs pb-1 scrollbar-thin">
            {generated.templatesUsed.map((template) => (
              <span
                key={template.id}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-medium bg-white dark:bg-[#1a1a1a] text-slate-700 dark:text-[#ccc] border border-slate-200 dark:border-[#333] shrink-0"
              >
                <span>{template.name}</span>
                <button
                  type="button"
                  onClick={() => onRemoveTemplate(template.id)}
                  className="text-slate-400 dark:text-[#666] hover:text-red-600 dark:hover:text-red-400"
                  aria-label={`Remove ${template.name}`}
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Main Content Area: ViewMode Switch */}
      <div className="flex-1 overflow-hidden flex flex-col bg-white dark:bg-[#0a0a0a]">
        {viewMode === 'custom' ? (
          /* Custom Rules Editor */
          <div className="flex-1 flex flex-col p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xs font-bold text-slate-900 dark:text-[#e5e5e5]">Custom Ignore Rules</h3>
                <p className="text-[11px] text-slate-600 dark:text-[#888]">Add your own custom patterns (one rule per line)</p>
              </div>
            </div>
            <textarea
              id="custom-rules-textarea"
              value={localCustomRules}
              onChange={(e) => handleLocalCustomRulesChange(e.target.value)}
              placeholder={`# Add custom ignore patterns here
/private-keys/
*.credentials.json`}
              className="flex-1 w-full p-3 font-mono text-xs bg-slate-50 dark:bg-[#141414] text-slate-900 dark:text-[#e5e5e5] border border-slate-300 dark:border-[#333] rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600 resize-none leading-relaxed"
              aria-label="Custom ignore rules editor"
            />
            <div className="flex items-center justify-between text-[11px] text-slate-600 dark:text-[#888]">
              <span>{localCustomRules.split('\n').filter((l) => l.trim()).length} custom rules defined</span>
              <button
                type="button"
                onClick={() => {
                  setLocalCustomRules('');
                  onCustomRulesChange('');
                }}
                className="text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 font-semibold transition-colors"
              >
                Clear custom rules
              </button>
            </div>
          </div>
        ) : viewMode === 'raw' ? (
          /* Raw Text Area */
          <textarea
            readOnly
            value={generated.rawText}
            className="w-full h-full p-4 bg-slate-50 dark:bg-[#0a0a0a] text-slate-800 dark:text-[#abb2bf] font-mono text-xs resize-none focus:outline-none leading-relaxed selection:bg-blue-600/30 selection:text-slate-900 dark:selection:text-white"
            aria-label="Raw .gitignore text view"
          />
        ) : (
          /* Highlighted Preview Area */
          <div className="flex-1 overflow-y-auto p-4 space-y-0.5 select-text selection:bg-blue-600/30 selection:text-slate-900 dark:selection:text-white max-h-[640px]">
            {tokens.length === 0 ? (
              <div className="text-center py-16 text-slate-500 dark:text-[#666]">
                <Code2 className="w-8 h-8 mx-auto mb-2 opacity-50" />
                <p>Select one or more tech stacks from the left to preview your .gitignore</p>
              </div>
            ) : (
              tokens.map((token) => (
                <PreviewRow
                  key={token.lineNumber}
                  token={token}
                  includeLineNumbers={includeLineNumbers}
                />
              ))
            )}
          </div>
        )}
      </div>

      {/* Footer Info Bar */}
      <div className="px-4 py-2.5 bg-slate-100 dark:bg-[#0c0c0c] border-t border-slate-200 dark:border-[#1f1f1f] flex items-center justify-between text-xs text-slate-700 dark:text-[#888] transition-colors">
        <div className="flex items-center gap-3">
          <span>
            Total Rules: <strong className="text-slate-900 dark:text-[#e5e5e5]">{generated.ruleCount}</strong>
          </span>
          <span>•</span>
          <span>
            Lines: <strong className="text-slate-900 dark:text-[#e5e5e5]">{generated.totalLines}</strong>
          </span>
        </div>

        <button
          type="button"
          onClick={onSaveAsPreset}
          className="text-xs font-semibold text-blue-700 dark:text-blue-400 hover:underline flex items-center gap-1"
        >
          💾 Save as Preset
        </button>
      </div>
    </section>
  );
};
