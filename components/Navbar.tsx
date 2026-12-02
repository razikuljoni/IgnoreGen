'root'
import React from 'react';
import {
  Sparkles,
  Bookmark,
  BookOpen,
  Keyboard,
  Share2,
  Moon,
  Sun,
  Laptop,
  Check
} from 'lucide-react';
import pkg from '@/package.json';

interface NavbarProps {
  selectedCount: number;
  theme: 'system' | 'light' | 'dark';
  onThemeChange: (theme: 'system' | 'light' | 'dark') => void;
  onOpenDocs: () => void;
  onOpenShortcuts: () => void;
  onOpenPresets: () => void;
  onOpenAi: () => void;
  onFocusSearch: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  selectedCount,
  theme,
  onThemeChange,
  onOpenDocs,
  onOpenShortcuts,
  onOpenPresets,
  onOpenAi,
}) => {
  const [copiedLink, setCopiedLink] = React.useState(false);

  const cycleTheme = () => {
    if (theme === 'system') onThemeChange('dark');
    else if (theme === 'dark') onThemeChange('light');
    else onThemeChange('system');
  };

  const handleShare = async () => {
    try {
      if (typeof window !== 'undefined') {
        await navigator.clipboard.writeText(window.location.href);
        setCopiedLink(true);
        setTimeout(() => setCopiedLink(false), 2000);
      }
    } catch {
      // Fallback
    }
  };

  return (
    <header className="sticky top-0 z-30 w-full border-b border-slate-200 dark:border-[#1f1f1f] bg-white/90 dark:bg-[#0f0f0f]/90 text-slate-900 dark:text-[#e5e5e5] backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2 sm:gap-4">
        {/* Brand */}
        <div className="flex items-center space-x-2.5">
          <div className="w-8 h-8 bg-gradient-to-br from-[#2563eb] to-[#0d9488] rounded-lg flex items-center justify-center font-bold text-white text-sm shadow-md shadow-blue-500/20">
            .g
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h1 className="text-base sm:text-lg font-semibold tracking-tight text-slate-900 dark:text-[#e5e5e5]">
                IgnoreGen<span className="text-[#2563eb] dark:text-[#3b82f6]">.io</span>
              </h1>
              <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded text-[10px] font-mono font-medium bg-slate-100 dark:bg-[#1a1a1a] text-slate-600 dark:text-[#888] border border-slate-200 dark:border-[#333]">
                v{pkg.version}
              </span>
            </div>
            <p className="hidden md:block text-[11px] text-slate-500 dark:text-[#888]">
              Automated, secure .gitignore generator for any tech stack
            </p>
          </div>
        </div>

        {/* Right Navigation Actions */}
        <div className="flex items-center space-x-1.5 sm:space-x-2.5">
          {/* AI Smart Assistant */}
          <button
            id="nav-ai-btn"
            type="button"
            onClick={onOpenAi}
            className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-md text-xs font-semibold bg-slate-100 hover:bg-slate-200 dark:bg-[#1a1a1a] dark:hover:bg-[#222] text-slate-900 dark:text-[#e5e5e5] border border-slate-200 dark:border-[#333] hover:border-blue-500/50 transition-colors"
            aria-label="Open AI Assistant"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#2563eb] dark:text-[#3b82f6]" />
            <span className="hidden sm:inline">AI Assistant</span>
            <span className="sm:hidden">AI</span>
          </button>

          {/* Presets & Sync */}
          <button
            id="nav-presets-btn"
            type="button"
            onClick={onOpenPresets}
            className="relative inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-md border border-slate-200 dark:border-[#333] bg-white hover:bg-slate-100 dark:bg-[#141414] dark:hover:bg-[#1a1a1a] text-slate-600 dark:text-[#888] hover:text-slate-900 dark:hover:text-[#e5e5e5] text-xs font-medium transition-colors"
            aria-label="Manage Presets"
          >
            <Bookmark className="w-3.5 h-3.5 text-[#2563eb] dark:text-[#3b82f6]" />
            <span className="hidden md:inline">Presets</span>
            <span
              suppressHydrationWarning
              className="inline-flex items-center justify-center px-1.5 py-0.2 rounded text-[9px] font-bold bg-[#2563eb] dark:bg-[#3b82f6] text-white"
            >
              {selectedCount}
            </span>
          </button>

          {/* Documentation */}
          <button
            id="nav-docs-btn"
            type="button"
            onClick={onOpenDocs}
            className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-slate-200 dark:border-[#333] bg-white hover:bg-slate-100 dark:bg-[#141414] dark:hover:bg-[#1a1a1a] text-slate-600 dark:text-[#888] hover:text-slate-900 dark:hover:text-[#e5e5e5] text-xs font-medium transition-colors"
            aria-label="Open Docs"
          >
            <BookOpen className="w-3.5 h-3.5 text-slate-500 dark:text-[#888]" />
            <span>Docs</span>
          </button>

          {/* Shortcuts Modal */}
          <button
            id="nav-shortcuts-btn"
            type="button"
            onClick={onOpenShortcuts}
            className="p-1.5 text-slate-600 dark:text-[#888] hover:text-slate-900 dark:hover:text-[#e5e5e5] bg-white dark:bg-[#141414] border border-slate-200 dark:border-[#333] hover:bg-slate-100 dark:hover:bg-[#1a1a1a] rounded-md transition-colors"
            title="Keyboard shortcuts (?)"
            aria-label="Keyboard Shortcuts"
          >
            <Keyboard className="w-4 h-4" />
          </button>

          {/* Share button */}
          <button
            id="nav-share-btn"
            type="button"
            onClick={handleShare}
            className="p-1.5 text-slate-600 dark:text-[#888] hover:text-slate-900 dark:hover:text-[#e5e5e5] bg-white dark:bg-[#141414] border border-slate-200 dark:border-[#333] hover:bg-slate-100 dark:hover:bg-[#1a1a1a] rounded-md transition-colors"
            title="Copy share link"
            aria-label="Copy share link"
          >
            {copiedLink ? <Check className="w-4 h-4 text-emerald-500" /> : <Share2 className="w-4 h-4" />}
          </button>

          {/* Theme switcher with fixed width and smooth transition */}
          <button
            id="nav-theme-toggle-btn"
            type="button"
            onClick={cycleTheme}
            className="w-[88px] sm:w-[94px] h-8 p-1.5 text-slate-600 dark:text-[#888] hover:text-slate-900 dark:hover:text-[#e5e5e5] bg-white dark:bg-[#141414] border border-slate-200 dark:border-[#333] hover:bg-slate-100 dark:hover:bg-[#1a1a1a] rounded-md flex items-center justify-center gap-1.5 shrink-0"
            title={`Current theme preference: ${theme}. Click to toggle (system -> dark -> light -> system).`}
            aria-label={`Toggle theme mode. Current: ${theme}`}
          >
            <div className="relative w-4 h-4 flex items-center justify-center">
              <Moon className={`absolute w-4 h-4 text-[#2563eb] dark:text-[#3b82f6] transition-opacity duration-200 ${theme === 'dark' ? 'opacity-100' : 'opacity-0 pointer-events-none'}`} />
              <Sun className={`absolute w-4 h-4 text-amber-500 transition-opacity duration-200 ${theme === 'light' ? 'opacity-100' : 'opacity-0 pointer-events-none'}`} />
              <Laptop className={`absolute w-4 h-4 text-slate-500 dark:text-[#888] transition-opacity duration-200 ${theme === 'system' ? 'opacity-100' : 'opacity-0 pointer-events-none'}`} />
            </div>
            <span className="text-[11px] font-medium capitalize">
              {theme}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
};
