'use client';

import React, { useState, useEffect, useRef, useMemo } from 'react';
import dynamic from 'next/dynamic';
import { Navbar } from '@/components/Navbar';
import { StackSelector } from '@/components/StackSelector';
import { GitignorePreview } from '@/components/GitignorePreview';
import {
  StorageService,
  UserPreferences,
  DEFAULT_PREFERENCES
} from '@/lib/storage';
import { generateGitignore } from '@/lib/generator';
import { decodeConfigToken, resolveTemplateIdOrAlias, DEFAULT_OPTIONS } from '@/lib/short-url';
import { SlidersHorizontal, Eye } from 'lucide-react';

const PresetManagerModal = dynamic(() => import('@/components/PresetManagerModal').then(mod => ({ default: mod.PresetManagerModal })), { ssr: false });
const DocsModal = dynamic(() => import('@/components/DocsModal').then(mod => ({ default: mod.DocsModal })), { ssr: false });
const ShortcutsModal = dynamic(() => import('@/components/ShortcutsModal').then(mod => ({ default: mod.ShortcutsModal })), { ssr: false });
const AiAssistantDrawer = dynamic(() => import('@/components/AiAssistantDrawer').then(mod => ({ default: mod.AiAssistantDrawer })), { ssr: false });

function getInitialUrlConfig() {
  if (typeof window === 'undefined') return null;
  const search = window.location.search;
  if (!search) return null;
  try {
    const params = new URLSearchParams(search);
    const token = params.get('s') || params.get('c');
    if (token) {
      const config = decodeConfigToken(token);
      if (config.selectedIds.length > 0 || config.customRules || token.startsWith('c.')) {
        return config;
      }
    }
    const templatesParam = params.get('templates');
    if (templatesParam) {
      const rawIds = templatesParam.split(',').filter(Boolean);
      const resolvedIds = rawIds
        .map((id) => resolveTemplateIdOrAlias(id))
        .filter((id): id is string => Boolean(id));
      if (resolvedIds.length > 0) {
        return {
          selectedIds: resolvedIds,
          options: { ...DEFAULT_OPTIONS },
          customRules: '',
        };
      }
    }
  } catch {
    // Ignore invalid url params
  }
  return null;
}

export default function Home() {
  /* eslint-disable react-hooks/set-state-in-effect */
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = React.useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => {
      setToastMessage(null);
    }, 3000);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  // Initial render state defaults (must match server render to avoid hydration #418)
  const [selectedTemplateIds, setSelectedTemplateIds] = useState<string[]>(DEFAULT_PREFERENCES.defaultTemplateIds);
  const [customRules, setCustomRules] = useState<string>('');
  const [preferences, setPreferences] = useState<UserPreferences>(DEFAULT_PREFERENCES);

  // Apply stored or URL configuration after mount
  useEffect(() => {
    const fromUrl = getInitialUrlConfig();
    if (fromUrl) {
      StorageService.saveSelectedTemplates(fromUrl.selectedIds);
      StorageService.saveCustomRules(fromUrl.customRules || '');
      setSelectedTemplateIds(fromUrl.selectedIds);
      setCustomRules(fromUrl.customRules || '');
      if (fromUrl.options) {
        const savedPrefs = StorageService.getPreferences();
        const next = {
          ...savedPrefs,
          includeComments: fromUrl.options.includeComments,
          sortSections: fromUrl.options.sortSections,
          autoDeduplicate: fromUrl.options.autoDeduplicate,
        };
        StorageService.savePreferences(next);
        setPreferences(next);
      }
      setToastMessage('Loaded configuration from share link!');
    } else {
      const savedTemplates = StorageService.getSelectedTemplates();
      const savedRules = StorageService.getCustomRules();
      const savedPrefs = StorageService.getPreferences();
      if (savedTemplates.length > 0) setSelectedTemplateIds(savedTemplates);
      if (savedRules) setCustomRules(savedRules);
      setPreferences(savedPrefs);
    }
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  // Modals state
  const [docsOpen, setDocsOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [presetsOpen, setPresetsOpen] = useState(false);
  const [aiOpen, setAiOpen] = useState(false);

  // Mobile active tab ('selector' | 'preview')
  const [mobileTab, setMobileTab] = useState<'selector' | 'preview'>('selector');

  const searchInputRef = useRef<HTMLInputElement>(null);

  // Track client hydration and theme dynamic sync safely
  useEffect(() => {
    const root = document.documentElement;
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

    const updateThemeClass = () => {
      const isDark =
        preferences.theme === 'dark' ||
        (preferences.theme === 'system' && mediaQuery.matches);

      if (isDark) {
        root.classList.add('dark');
        root.classList.remove('light');
      } else {
        root.classList.remove('dark');
        root.classList.add('light');
      }
    };

    updateThemeClass();

    const handleSystemChange = () => {
      if (preferences.theme === 'system') {
        updateThemeClass();
      }
    };

    mediaQuery.addEventListener('change', handleSystemChange);

    return () => {
      mediaQuery.removeEventListener('change', handleSystemChange);
    };
  }, [preferences.theme]);

  // Persist selections
  const handleToggleTemplate = (id: string) => {
    setSelectedTemplateIds((prev) => {
      const next = prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id];
      StorageService.saveSelectedTemplates(next);
      return next;
    });
  };

  const handleSelectMultiple = (ids: string[], replace = false) => {
    setSelectedTemplateIds((prev) => {
      const next = replace ? ids : Array.from(new Set([...prev, ...ids]));
      StorageService.saveSelectedTemplates(next);
      return next;
    });
  };

  const handleClearAll = () => {
    setSelectedTemplateIds([]);
    StorageService.saveSelectedTemplates([]);
  };

  const handleCustomRulesChange = (rules: string) => {
    setCustomRules(rules);
    StorageService.saveCustomRules(rules);
  };

  const updatePreferences = (newPrefs: Partial<UserPreferences>) => {
    setPreferences((prev) => {
      const updated = { ...prev, ...newPrefs };
      StorageService.savePreferences(updated);
      return updated;
    });
  };

  // Generate output
  const generated = useMemo(() => {
    const activeTemplates = selectedTemplateIds.length === 0 ? [] : selectedTemplateIds;
    return generateGitignore(activeTemplates, {
      includeComments: preferences.includeComments,
      sortSections: preferences.sortSections,
      autoDeduplicate: preferences.autoDeduplicate,
      customRules,
    });
  }, [selectedTemplateIds, preferences, customRules]);

  // Global Keyboard Shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const isInput = target.tagName === 'INPUT' || target.tagName === 'TEXTAREA';

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
        return;
      }

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        setPresetsOpen(true);
        return;
      }

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'd') {
        e.preventDefault();
        const blob = new Blob([generated.rawText], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = '.gitignore';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        showToast('Downloaded .gitignore file');
        return;
      }

      if ((e.metaKey || e.ctrlKey) && e.shiftKey && e.key.toLowerCase() === 'c') {
        e.preventDefault();
        navigator.clipboard.writeText(generated.rawText);
        showToast('Copied .gitignore to clipboard!');
        return;
      }

      if (e.key === '?' && !isInput) {
        e.preventDefault();
        setShortcutsOpen((prev) => !prev);
        return;
      }

      if (e.key === 'Escape') {
        if (docsOpen || shortcutsOpen || presetsOpen || aiOpen) {
          setDocsOpen(false);
          setShortcutsOpen(false);
          setPresetsOpen(false);
          setAiOpen(false);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [generated.rawText, docsOpen, shortcutsOpen, presetsOpen, aiOpen, showToast]);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-[#0a0a0a] text-slate-900 dark:text-[#e5e5e5] antialiased">
      {/* Screen Reader Live Region for Accessibility Announcements */}
      <div
        role="status"
        aria-live="polite"
        className="sr-only"
      >
        {toastMessage}
      </div>

      {/* Top Navbar */}
      <Navbar
        selectedCount={selectedTemplateIds.length}
        theme={preferences.theme}
        onThemeChange={(theme) => updatePreferences({ theme })}
        onOpenDocs={() => setDocsOpen(true)}
        onOpenShortcuts={() => setShortcutsOpen(true)}
        onOpenPresets={() => setPresetsOpen(true)}
        onOpenAi={() => setAiOpen(true)}
        onFocusSearch={() => searchInputRef.current?.focus()}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-3 sm:p-5 lg:p-6 flex flex-col gap-4">
        <h2 className="sr-only">IgnoreGen .gitignore generator workspace and live preview</h2>

        {/* Mobile Tab Switcher */}
        <div className="lg:hidden flex items-center p-1 rounded-lg bg-white dark:bg-[#141414] border border-slate-200 dark:border-[#222]">
          <button
            type="button"
            onClick={() => setMobileTab('selector')}
            className={`flex-1 py-2 rounded-md text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
              mobileTab === 'selector'
                ? 'bg-slate-100 dark:bg-[#222] text-slate-900 dark:text-[#e5e5e5] shadow-xs'
                : 'text-slate-600 dark:text-[#888] hover:text-slate-900 dark:hover:text-[#e5e5e5]'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-blue-700 dark:text-[#3b82f6]" />
            <span>Select Tech Stacks ({selectedTemplateIds.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setMobileTab('preview')}
            className={`flex-1 py-2 rounded-md text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
              mobileTab === 'preview'
                ? 'bg-slate-100 dark:bg-[#222] text-slate-900 dark:text-[#e5e5e5] shadow-xs'
                : 'text-slate-600 dark:text-[#888] hover:text-slate-900 dark:hover:text-[#e5e5e5]'
            }`}
          >
            <Eye className="w-3.5 h-3.5 text-blue-700 dark:text-[#3b82f6]" />
            <span>Preview & Download ({generated.ruleCount} rules)</span>
          </button>
        </div>

        {/* 2-Column Responsive Workspace Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 flex-1 items-start">
          {/* Left Column: Stack Selector */}
          <div className={`lg:col-span-6 xl:col-span-6 h-full ${mobileTab === 'selector' ? 'block' : 'hidden lg:block'}`}>
            <StackSelector
              selectedIds={selectedTemplateIds}
              onToggleTemplate={handleToggleTemplate}
              onSelectMultiple={handleSelectMultiple}
              onClearAll={handleClearAll}
              searchRef={searchInputRef}
            />
          </div>

          {/* Right Column: Interactive Gitignore Preview */}
          <div className={`lg:col-span-6 xl:col-span-6 h-full ${mobileTab === 'preview' ? 'block' : 'hidden lg:block'}`}>
            <GitignorePreview
              generated={generated}
              customRules={customRules}
              onCustomRulesChange={handleCustomRulesChange}
              includeComments={preferences.includeComments}
              onToggleComments={() => updatePreferences({ includeComments: !preferences.includeComments })}
              sortSections={preferences.sortSections}
              onToggleSort={() => updatePreferences({ sortSections: !preferences.sortSections })}
              autoDeduplicate={preferences.autoDeduplicate}
              onToggleDeduplicate={() => updatePreferences({ autoDeduplicate: !preferences.autoDeduplicate })}
              includeLineNumbers={preferences.includeLineNumbers}
              onToggleLineNumbers={() => updatePreferences({ includeLineNumbers: !preferences.includeLineNumbers })}
              onRemoveTemplate={(id) => handleToggleTemplate(id)}
              onSaveAsPreset={() => setPresetsOpen(true)}
              selectedTemplateIds={selectedTemplateIds}
            />
          </div>
        </div>
      </main>

      {/* Modals & Drawers */}
      <PresetManagerModal
        isOpen={presetsOpen}
        onClose={() => setPresetsOpen(false)}
        selectedTemplateIds={selectedTemplateIds}
        customRules={customRules}
        preferences={preferences}
        onApplyPreset={(templateIds, rules) => {
          handleSelectMultiple(templateIds, true);
          handleCustomRulesChange(rules);
        }}
        onImportData={(data) => {
          handleSelectMultiple(data.selectedTemplateIds, true);
          handleCustomRulesChange(data.customRules);
          setPreferences(data.preferences);
        }}
        onResetDefaults={handleClearAll}
      />

      <DocsModal
        isOpen={docsOpen}
        onClose={() => setDocsOpen(false)}
      />

      <ShortcutsModal
        isOpen={shortcutsOpen}
        onClose={() => setShortcutsOpen(false)}
      />

      <AiAssistantDrawer
        isOpen={aiOpen}
        onClose={() => setAiOpen(false)}
        onApplyRecommendations={(templateIds, rules) => {
          handleSelectMultiple(templateIds, true);
          handleCustomRulesChange(rules);
        }}
      />
    </div>
  );
}
