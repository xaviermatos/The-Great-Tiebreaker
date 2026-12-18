import React, { useState } from 'react';
import { User } from 'firebase/auth';
import { Scale, Plus, Menu, X, BookOpen, Layers, History, HelpCircle, Key, Cloud, LogIn, LogOut } from 'lucide-react';

interface HeaderProps {
  activeTab: 'studio' | 'journal' | 'templates';
  onSelectTab: (tab: 'studio' | 'journal' | 'templates') => void;
  onNewDecision: () => void;
  savedCount: number;
  customApiKey: string;
  freeUsesCount: number;
  maxFreeUses: number;
  onOpenKeyModal: () => void;
  onOpenTutorial: () => void;
  user?: User | null;
  authLoading?: boolean;
  onSignIn?: () => void;
  onSignOut?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  onSelectTab,
  onNewDecision,
  savedCount: _savedCount,
  customApiKey,
  freeUsesCount,
  maxFreeUses,
  onOpenKeyModal,
  onOpenTutorial,
  user = null,
  authLoading = false,
  onSignIn,
  onSignOut,
}) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const navItems = [
    { id: 'studio', label: 'Decision Studio', icon: Scale },
    { id: 'templates', label: 'Sample Decisions', icon: Layers },
    { id: 'journal', label: 'Saved Decisions', icon: History },
  ] as const;

  const handleNavClick = (id: 'studio' | 'journal' | 'templates') => {
    onSelectTab(id);
    setIsMenuOpen(false);
  };

  const handleHowItWorks = () => {
    onSelectTab('studio');
    setIsMenuOpen(false);
    setTimeout(() => {
      const el = document.getElementById('frameworks-guide');
      el?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  const isCustomActive = Boolean(customApiKey && customApiKey.trim().length > 5);
  const remainingFree = Math.max(0, maxFreeUses - freeUsesCount);

  return (
    <>
      <header className="sticky top-0 z-40 bg-[#090d16]/95 backdrop-blur-md border-b border-amber-500/20 shadow-md">
        <div className="max-w-7xl mx-auto safe-area-x">
          <div className="flex items-center justify-between gap-2 sm:gap-4 h-16">
            {/* Zone 1: Logo */}
            <button
              onClick={() => {
                onNewDecision();
                setIsMenuOpen(false);
              }}
              className="flex items-center gap-2 sm:gap-3 text-left min-w-0 shrink hover:opacity-95 transition-opacity"
            >
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-amber-400 to-amber-600 text-slate-950 flex items-center justify-center shadow-xs shrink-0">
                <Scale className="w-4 h-4 stroke-[2.5]" />
              </div>
              <div className="flex flex-col min-w-0">
                <span className="font-judicial font-bold text-sm sm:text-base lg:text-lg tracking-wide text-amber-200 truncate">
                  The Great Tiebreaker
                </span>
                <span className="text-[9px] sm:text-[10px] text-amber-400/80 font-judicial tracking-widest uppercase hidden sm:block -mt-1 truncate">
                  Decision Science & Advice
                </span>
              </div>
            </button>

            {/* Zone 2: Desktop Nav */}
            <nav className="hidden lg:flex items-center gap-6 text-xs font-semibold text-slate-200 h-full">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => handleNavClick(item.id)}
                  className={`hover:text-amber-300 transition-colors whitespace-nowrap shrink-0 h-full border-b-2 flex items-center leading-none ${
                    activeTab === item.id
                      ? 'border-amber-400 text-amber-300 font-bold'
                      : 'border-transparent text-slate-300 hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              ))}
              <button
                onClick={handleHowItWorks}
                className="hover:text-amber-300 transition-colors whitespace-nowrap shrink-0 h-full border-b-2 border-transparent text-slate-300 hover:text-white flex items-center leading-none"
              >
                How It Works
              </button>
              <button
                onClick={() => {
                  onOpenTutorial();
                  setIsMenuOpen(false);
                }}
                className="hover:text-amber-300 transition-colors whitespace-nowrap shrink-0 h-full border-b-2 border-transparent text-amber-300 hover:text-amber-200 flex items-center gap-1.5 leading-none"
              >
                <BookOpen className="w-3.5 h-3.5 text-amber-400" />
                <span>Tutorial</span>
              </button>
            </nav>

            {/* Zone 3: Actions */}
            <div className="flex items-center gap-2 sm:gap-3 shrink-0">
              {/* AI Key & Usage Badge */}
              <button
                onClick={onOpenKeyModal}
                className={`px-3 py-1.5 text-xs font-bold rounded-lg border transition-all flex items-center gap-1.5 font-judicial ${
                  isCustomActive
                    ? 'bg-emerald-950/60 border-emerald-500/40 text-emerald-300 hover:bg-emerald-900/60 shadow-xs'
                    : remainingFree > 0
                    ? 'bg-amber-500/10 border-amber-500/30 text-amber-300 hover:bg-amber-500/20'
                    : 'bg-rose-950/60 border-rose-500/40 text-rose-300 hover:bg-rose-900/60'
                }`}
                title="Manage custom API Key & AI model selection"
              >
                <Key className="w-3.5 h-3.5 stroke-[2.5]" />
                <span className="hidden xs:inline">
                  {isCustomActive
                    ? 'Unlimited Key'
                    : `${remainingFree}/${maxFreeUses} Free Uses`}
                </span>
                <span className="xs:hidden">
                  {isCustomActive ? 'Key Active' : `${remainingFree}/${maxFreeUses}`}
                </span>
              </button>

              {/* Google Cloud Sync Auth Button */}
              {!authLoading && onSignIn && onSignOut && (
                user ? (
                  <div className="hidden sm:flex items-center gap-1.5 bg-[#121c2e] border border-emerald-500/30 rounded-lg px-2.5 py-1 text-xs">
                    <Cloud className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span className="text-emerald-200 font-semibold max-w-[90px] truncate">
                      {user.displayName?.split(' ')[0] || 'Synced'}
                    </span>
                    <button
                      type="button"
                      onClick={onSignOut}
                      className="text-slate-400 hover:text-rose-300 pl-1 border-l border-slate-700 transition-colors"
                      title="Sign Out"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={onSignIn}
                    className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-slate-200 hover:text-amber-200 bg-[#121c2e] hover:bg-slate-800 border border-slate-700 rounded-lg transition-all font-judicial"
                    title="Sign in with Google to sync saved decisions to the cloud"
                  >
                    <LogIn className="w-3.5 h-3.5 text-amber-400" />
                    <span>Sign In</span>
                  </button>
                )
              )}

              <button
                onClick={onNewDecision}
                className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-slate-950 bg-gradient-to-r from-amber-400 via-amber-300 to-amber-500 hover:from-amber-300 hover:to-amber-400 active:scale-98 rounded-lg shadow-sm transition-all whitespace-nowrap shrink-0 font-judicial tracking-wide"
              >
                <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                <span>New Decision</span>
              </button>

              <button
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="lg:hidden p-2 text-amber-200 hover:bg-slate-800 rounded-lg transition-colors"
                aria-label="Toggle menu"
              >
                {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Menu Overlay */}
      {isMenuOpen && (
        <div className="fixed inset-0 z-30 lg:hidden">
          {/* Backdrop */}
          <div 
            className="absolute inset-0 bg-[#090d16]/80 backdrop-blur-sm"
            onClick={() => setIsMenuOpen(false)}
          />
          
          {/* Menu Panel */}
          <div className="absolute top-16 right-0 left-0 bg-[#0e1626] border-b border-amber-500/20 shadow-2xl animate-in slide-in-from-top duration-200">
            <nav className="p-4 space-y-2">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => handleNavClick(item.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold font-judicial transition-all ${
                    activeTab === item.id
                      ? 'bg-amber-400 text-slate-950'
                      : 'text-slate-200 hover:bg-slate-800'
                  }`}
                >
                  <item.icon className="w-4 h-4" />
                  {item.label}
                </button>
              ))}
              <button
                onClick={handleHowItWorks}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold font-judicial text-slate-200 hover:bg-slate-800 transition-all"
              >
                <HelpCircle className="w-4 h-4" />
                How It Works
              </button>

              <button
                onClick={() => {
                  setIsMenuOpen(false);
                  onOpenTutorial();
                }}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold font-judicial text-amber-300 bg-slate-800/80 hover:bg-slate-800 transition-all border border-amber-500/20"
              >
                <BookOpen className="w-4 h-4 text-amber-400" />
                <span>📖 Interactive Tutorial</span>
              </button>

              <button
                onClick={() => {
                  setIsMenuOpen(false);
                  onOpenKeyModal();
                }}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold font-judicial text-amber-300 bg-amber-500/10 border border-amber-500/30 hover:bg-amber-500/20 transition-all"
              >
                <Key className="w-4 h-4 text-amber-400" />
                <span>AI Key & Model Settings ({isCustomActive ? 'Unlimited' : `${remainingFree}/${maxFreeUses} Free`})</span>
              </button>

              {!authLoading && onSignIn && onSignOut && (
                user ? (
                  <button
                    type="button"
                    onClick={() => {
                      setIsMenuOpen(false);
                      onSignOut();
                    }}
                    className="w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-bold font-judicial text-emerald-300 bg-emerald-950/40 border border-emerald-500/30 hover:bg-emerald-950/60 transition-all"
                  >
                    <span className="flex items-center gap-2">
                      <Cloud className="w-4 h-4 text-emerald-400" />
                      <span>Cloud Sync ({user.displayName?.split(' ')[0] || 'Signed In'})</span>
                    </span>
                    <span className="text-xs text-rose-300 flex items-center gap-1">
                      <LogOut className="w-3.5 h-3.5" />
                      Sign Out
                    </span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setIsMenuOpen(false);
                      onSignIn();
                    }}
                    className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold font-judicial text-slate-200 bg-[#121c2e] border border-slate-700 hover:bg-slate-800 transition-all"
                  >
                    <LogIn className="w-4 h-4 text-amber-400" />
                    <span>Sign In with Google (Cloud Sync)</span>
                  </button>
                )
              )}

              <div className="pt-4 mt-4 border-t border-slate-800 sm:hidden">
                <button
                  onClick={onNewDecision}
                  className="w-full flex items-center justify-center gap-2 px-4 py-3 text-sm font-bold text-slate-950 bg-gradient-to-r from-amber-400 to-amber-500 rounded-xl"
                >
                  <Plus className="w-4 h-4" />
                  New Decision
                </button>
              </div>
            </nav>
          </div>
        </div>
      )}
    </>
  );
};

