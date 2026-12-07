import {
  Bookmark,
  Command,
  Download,
  Layers,
  Moon,
  RotateCcw,
  Settings2,
  Sun,
  Upload,
  X,
} from 'lucide-react';
import { useRef } from 'react';
import { CategoryItem, ThemeMode, WorkspaceSection } from '../types/fixvault';

interface SidebarProps {
  categories: CategoryItem[];
  categoryCounts: Record<string, number>;
  totalCount: number;
  favoritesCount: number;
  selectedCategory: string;
  favoritesOnly: boolean;
  theme: ThemeMode;
  activeSection: WorkspaceSection;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onSelectCategory: (cat: string) => void;
  onToggleFavoritesOnly: (favOnly: boolean) => void;
  onOpenCommandPalette: () => void;
  onOpenCategoryManager: () => void;
  onExportJson: () => void;
  onImportJson: (file: File) => void;
  onToggleTheme: () => void;
  onResetDemoData: () => void;
  onChangeSection: (section: WorkspaceSection) => void;
  /** false = visiteur : masque Gérer / Importer / Démo */
  canManage?: boolean;
}

export function Sidebar({
  categories,
  categoryCounts,
  totalCount,
  favoritesCount,
  selectedCategory,
  favoritesOnly,
  theme,
  activeSection,
  mobileOpen,
  onCloseMobile,
  onSelectCategory,
  onToggleFavoritesOnly,
  onOpenCommandPalette,
  onOpenCategoryManager,
  onExportJson,
  onImportJson,
  onToggleTheme,
  onResetDemoData,
  onChangeSection,
  canManage = true,
}: SidebarProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleCategoryPick = (cat: string) => {
    onChangeSection('vault');
    onToggleFavoritesOnly(false);
    onSelectCategory(cat);
    onCloseMobile();
  };

  const handleFavoritesPick = () => {
    onChangeSection('vault');
    onSelectCategory('all');
    onToggleFavoritesOnly(true);
    onCloseMobile();
  };

  const content = (
    <div className="flex h-full flex-col justify-between bg-slate-50/70 px-4 py-5 dark:bg-[#0D121B]">
      <div className="space-y-6 overflow-y-auto pr-1">
        {/* Quick Command Launcher */}
        <button
          type="button"
          onClick={() => {
            onCloseMobile();
            onOpenCommandPalette();
          }}
          className="flex w-full items-center justify-between rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-500 transition-colors hover:border-slate-300 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-emerald-600 dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-400 dark:hover:border-slate-700 dark:hover:text-slate-100"
        >
          <span className="flex items-center gap-2 truncate">
            <Command className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">Recherche rapide</span>
          </span>
          <kbd className="font-mono text-[11px] text-slate-400 dark:text-slate-500">⌘K</kbd>
        </button>

        {/* Mobile section links */}
        <div className="space-y-1 md:hidden">
          <div className="px-2 pb-1 text-xs font-medium text-slate-400 dark:text-slate-500">
            Navigation
          </div>
          {(['vault', 'stats', 'guide'] as WorkspaceSection[]).map((sec) => {
            const labels: Record<WorkspaceSection, string> = {
              vault: 'Base de fiches',
              stats: 'Statistiques',
              guide: 'Guide syntaxe',
            };
            return (
              <button
                key={sec}
                type="button"
                onClick={() => {
                  onChangeSection(sec);
                  onCloseMobile();
                }}
                className={`flex w-full items-center rounded-md px-2.5 py-2 text-sm font-medium transition-colors ${
                  activeSection === sec
                    ? 'bg-slate-200/70 text-slate-950 dark:bg-slate-800 dark:text-white'
                    : 'text-slate-600 hover:bg-slate-200/40 dark:text-slate-400 dark:hover:bg-slate-800/50'
                }`}
              >
                {labels[sec]}
              </button>
            );
          })}
        </div>

        {/* Workspace Vues */}
        <div>
          <div className="px-2 pb-2 text-xs font-medium text-slate-400 dark:text-slate-500">
            Vues
          </div>
          <ul className="space-y-0.5">
            <li>
              <button
                type="button"
                onClick={() => handleCategoryPick('all')}
                className={`flex w-full items-center justify-between rounded-md px-2.5 py-2 text-sm transition-colors ${
                  activeSection === 'vault' && selectedCategory === 'all' && !favoritesOnly
                    ? 'bg-white font-medium text-slate-950 shadow-2xs ring-1 ring-slate-200 dark:bg-slate-800/90 dark:text-white dark:ring-slate-700/70'
                    : 'text-slate-600 hover:bg-slate-200/50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/50 dark:hover:text-slate-100'
                }`}
              >
                <span className="flex items-center gap-2.5 truncate">
                  <Layers className="h-4 w-4 shrink-0 text-slate-400" />
                  <span className="truncate">Toutes les fiches</span>
                </span>
                <span className="font-mono text-xs tabular-nums text-slate-400 dark:text-slate-500">
                  {totalCount}
                </span>
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={handleFavoritesPick}
                className={`flex w-full items-center justify-between rounded-md px-2.5 py-2 text-sm transition-colors ${
                  activeSection === 'vault' && favoritesOnly
                    ? 'bg-white font-medium text-slate-950 shadow-2xs ring-1 ring-slate-200 dark:bg-slate-800/90 dark:text-white dark:ring-slate-700/70'
                    : 'text-slate-600 hover:bg-slate-200/50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/50 dark:hover:text-slate-100'
                }`}
              >
                <span className="flex items-center gap-2.5 truncate">
                  <Bookmark className="h-4 w-4 shrink-0 text-amber-500" />
                  <span className="truncate">Favoris</span>
                </span>
                <span className="font-mono text-xs tabular-nums text-slate-400 dark:text-slate-500">
                  {favoritesCount}
                </span>
              </button>
            </li>
          </ul>
        </div>

        {/* Catégories */}
        <div>
          <div className="flex items-center justify-between px-2 pb-2">
            <span className="text-xs font-medium text-slate-400 dark:text-slate-500">
              Catégories
            </span>
            {canManage && (
            <button
              type="button"
              onClick={onOpenCategoryManager}
              className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-emerald-600 dark:text-slate-400 dark:hover:text-slate-100"
            >
              <Settings2 className="h-3 w-3" />
              <span>Gérer</span>
            </button>
            )}
          </div>
          <ul className="space-y-0.5">
            {categories.map((cat) => {
              const isSelected =
                activeSection === 'vault' && !favoritesOnly && selectedCategory === cat.label;
              const count = categoryCounts[cat.label] || 0;
              return (
                <li key={cat.label}>
                  <button
                    type="button"
                    onClick={() => handleCategoryPick(cat.label)}
                    className={`flex w-full items-center justify-between rounded-md px-2.5 py-1.5 text-sm transition-colors ${
                      isSelected
                        ? 'bg-white font-medium text-slate-950 shadow-2xs ring-1 ring-slate-200 dark:bg-slate-800/90 dark:text-white dark:ring-slate-700/70'
                        : 'text-slate-600 hover:bg-slate-200/50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/50 dark:hover:text-slate-100'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 truncate">
                      <span
                        aria-hidden="true"
                        className="h-2 w-2 shrink-0 rounded-[2px]"
                        style={{ backgroundColor: cat.color }}
                      />
                      <span className="truncate">{cat.label}</span>
                    </span>
                    <span className="font-mono text-xs tabular-nums text-slate-400 dark:text-slate-500">
                      {count}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      {/* Bottom Utility Actions */}
      <div className="mt-4 space-y-1 border-t border-slate-200 pt-4 dark:border-slate-800">
        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={onExportJson}
            className="inline-flex items-center justify-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-emerald-600 whitespace-nowrap dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Exporter</span>
          </button>
          {canManage && (
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center justify-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-emerald-600 whitespace-nowrap dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <Upload className="h-3.5 w-3.5" />
            <span>Importer</span>
          </button>
          )}
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) {
                onImportJson(file);
                e.target.value = '';
              }
            }}
          />
        </div>

        <div className="flex items-center justify-between pt-1">
          <button
            type="button"
            onClick={onToggleTheme}
            className="inline-flex items-center gap-2 rounded-md px-2 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-200/60 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-emerald-600 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
          >
            {theme === 'dark' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
            <span>{theme === 'dark' ? 'Mode clair' : 'Mode sombre'}</span>
          </button>
          {canManage && (
          <button
            type="button"
            onClick={onResetDemoData}
            title="Restaurer les fiches par défaut"
            className="inline-flex items-center gap-1 rounded-md px-2 py-1.5 text-xs text-slate-400 hover:bg-slate-200/60 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-emerald-600 dark:text-slate-500 dark:hover:bg-slate-800 dark:hover:text-slate-300"
          >
            <RotateCcw className="h-3 w-3" />
            <span>Démo</span>
          </button>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop persistent sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-slate-200 lg:block dark:border-slate-800">
        {content}
      </aside>

      {/* Mobile slide-over sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-50 flex w-72 max-w-[85vw] flex-col border-r border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-[#0D121B]">
            <div className="flex h-14 items-center justify-between border-b border-slate-200 px-4 dark:border-slate-800">
              <span className="font-display text-base font-bold text-slate-900 dark:text-white">
                FixVault
              </span>
              <button
                type="button"
                onClick={onCloseMobile}
                aria-label="Fermer le menu"
                className="inline-flex h-9 w-9 items-center justify-center rounded-md text-slate-500 hover:bg-slate-200/60 dark:text-slate-400 dark:hover:bg-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 overflow-hidden">{content}</div>
          </aside>
        </div>
      )}
    </>
  );
}
