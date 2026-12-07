import { LogOut, Menu, Plus, ShieldCheck } from 'lucide-react';
import { WorkspaceSection } from '../types/fixvault';

interface TopBarProps {
  activeSection: WorkspaceSection;
  onChangeSection: (section: WorkspaceSection) => void;
  onOpenNewModal: () => void;
  onToggleMobileSidebar: () => void;
  authEnabled: boolean;
  isAdmin: boolean;
  onAuthClick: () => void;
}

export function TopBar({
  activeSection,
  onChangeSection,
  onOpenNewModal,
  onToggleMobileSidebar,
  authEnabled,
  isAdmin,
  onAuthClick,
}: TopBarProps) {
  const navItems: { id: WorkspaceSection; label: string }[] = [
    { id: 'vault', label: 'Base de fiches' },
    { id: 'stats', label: 'Statistiques' },
    { id: 'guide', label: 'Guide syntaxe' },
  ];

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-8 border-b border-slate-200 bg-white/95 px-4 backdrop-blur-sm lg:px-6 dark:border-slate-800 dark:bg-[#0B0F17]/95">
      {/* Zone 1: Brand Wordmark */}
      <div className="flex items-center gap-3 shrink-0">
        <button
          type="button"
          onClick={onToggleMobileSidebar}
          aria-label="Ouvrir le menu latéral"
          className="inline-flex h-10 w-10 items-center justify-center rounded-md text-slate-600 hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-emerald-600 lg:hidden dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
        >
          <Menu className="h-5 w-5" />
        </button>
        <button
          type="button"
          onClick={() => onChangeSection('vault')}
          className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-emerald-600 dark:text-slate-50"
        >
          FixVault
        </button>
      </div>

      {/* Zone 2: Clean Single-Line Navigation Links */}
      <nav aria-label="Navigation principale" className="hidden md:flex items-center gap-7">
        {navItems.map((item) => {
          const isActive = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onChangeSection(item.id)}
              className={`relative py-4 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-emerald-600 ${
                isActive
                  ? 'text-slate-950 dark:text-white'
                  : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
              }`}
            >
              {item.label}
              {isActive && (
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 h-0.5 bg-emerald-600 dark:bg-emerald-400"
                />
              )}
            </button>
          );
        })}
      </nav>

      {/* Zone 3: Single Primary Action */}
      <div className="flex items-center gap-2 shrink-0">
        {authEnabled && (
          <button
            type="button"
            onClick={onAuthClick}
            title={isAdmin ? 'Se déconnecter' : 'Connexion administrateur'}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-sm font-medium transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-emerald-600 ${
              isAdmin
                ? 'border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 dark:border-emerald-500/40 dark:bg-emerald-500/10 dark:text-emerald-300'
                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
          >
            {isAdmin ? <LogOut className="h-4 w-4" /> : <ShieldCheck className="h-4 w-4" />}
            <span className="hidden sm:inline">{isAdmin ? 'Admin · Déconnexion' : 'Admin'}</span>
          </button>
        )}
        <button
          type="button"
          onClick={onOpenNewModal}
          className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 whitespace-nowrap shrink-0 dark:bg-emerald-500 dark:text-slate-950 dark:hover:bg-emerald-400"
        >
          <Plus className="h-4 w-4" />
          <span>Nouvelle fiche</span>
        </button>
      </div>
    </header>
  );
}
