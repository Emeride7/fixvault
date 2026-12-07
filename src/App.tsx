import {
  Bookmark,
  Columns2,
  LayoutGrid,
  Search,
  Terminal,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { CategoryManagerModal } from './components/CategoryManagerModal';
import { CommandPalette } from './components/CommandPalette';
import { ConfirmDeleteModal } from './components/ConfirmDeleteModal';
import { DetailDrawerModal } from './components/DetailDrawerModal';
import { GuideView } from './components/GuideView';
import { Sidebar } from './components/Sidebar';
import { SolutionDetailPane } from './components/SolutionDetailPane';
import { SolutionFormModal } from './components/SolutionFormModal';
import { StatsView } from './components/StatsView';
import { TopBar } from './components/TopBar';
import { DEFAULT_CATEGORIES, SEED_SOLUTIONS } from './data/seedData';
import {
  CategoryItem,
  LayoutMode,
  Solution,
  SortOption,
  ThemeMode,
  ToastItem,
  WorkspaceSection,
} from './types/fixvault';
import { filterAndSortSolutions, formatRelativeDateFr } from './utils/search';
import {
  loadCategories,
  loadFavorites,
  loadLayout,
  loadSolutions,
  loadTheme,
  parseImportedSolutions,
  saveCategories,
  saveFavorites,
  saveLayout,
  saveSolutions,
  saveTheme,
} from './utils/storage';
import { useAuth } from './hooks/useAuth';
import { LoginModal } from './components/LoginModal';
import {
  createMany,
  createSolution,
  fetchSolutions,
  loadCachedSolutions,
  removeSolution,
  restoreSolution,
  saveCachedSolutions,
  updateSolution,
} from './utils/solutionsApi';
import { isSupabaseConfigured } from './utils/supabase';

export default function App() {
  const auth = useAuth();
  // Mode local (sans Supabase) : tout est autorisé. Sinon : seul l'admin gère.
  const canManage = !isSupabaseConfigured || auth.isAdmin;
  const [loginOpen, setLoginOpen] = useState(false);

  const [solutions, setSolutions] = useState<Solution[]>(() =>
    isSupabaseConfigured ? loadCachedSolutions() : loadSolutions()
  );
  const [categories, setCategories] = useState<CategoryItem[]>(() => loadCategories());
  const [favoriteIds, setFavoriteIds] = useState<string[]>(() => loadFavorites());
  const [theme, setTheme] = useState<ThemeMode>(() => loadTheme());
  const [layoutMode, setLayoutMode] = useState<LayoutMode>(() => loadLayout());

  const [activeSection, setActiveSection] = useState<WorkspaceSection>('vault');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [favoritesOnly, setFavoritesOnly] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortBy, setSortBy] = useState<SortOption>('recent');

  const [selectedId, setSelectedId] = useState<string | null>(() => {
    const initial = isSupabaseConfigured ? loadCachedSolutions() : loadSolutions();
    return initial[0]?.id ?? null;
  });
  const [drawerSolution, setDrawerSolution] = useState<Solution | null>(null);

  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [editingSolution, setEditingSolution] = useState<Solution | null>(null);
  const [categoryModalOpen, setCategoryModalOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Solution | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  // Sync Tailwind dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    saveTheme(theme);
  }, [theme]);

  // Persist data changes
  useEffect(() => {
    // Avec Supabase, le localStorage ne sert que de cache (affichage instantané / hors-ligne)
    if (isSupabaseConfigured) saveCachedSolutions(solutions);
    else saveSolutions(solutions);
  }, [solutions]);

  useEffect(() => {
    saveCategories(categories);
  }, [categories]);

  useEffect(() => {
    saveFavorites(favoriteIds);
  }, [favoriteIds]);

  useEffect(() => {
    saveLayout(layoutMode);
  }, [layoutMode]);

  const showToast = useCallback(
    (message: string, tone: ToastItem['tone'] = 'info', undoAction?: () => void) => {
      const id = crypto.randomUUID();
      setToasts((prev) => [...prev, { id, message, tone, undoAction }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4200);
    },
    []
  );

  /** Ajoute au menu les catégories présentes dans les fiches mais inconnues localement */
  const ensureCategories = useCallback((labels: string[]) => {
    setCategories((prev) => {
      const known = new Set(prev.map((c) => c.label));
      const next = [...prev];
      labels.forEach((label) => {
        if (label && !known.has(label)) {
          known.add(label);
          next.push({ label, color: '#059669' });
        }
      });
      return next.length === prev.length ? prev : next;
    });
  }, []);

  // Chargement initial depuis Supabase
  useEffect(() => {
    if (!isSupabaseConfigured) {
      showToast('Supabase non configuré : mode local (données sur cet appareil uniquement).', 'info');
      return;
    }
    let cancelled = false;
    fetchSolutions()
      .then((rows) => {
        if (cancelled) return;
        setSolutions(rows);
        setSelectedId((prev) => (prev && rows.some((r) => r.id === prev) ? prev : rows[0]?.id ?? null));
        ensureCategories(rows.map((r) => r.category));
      })
      .catch((err) => {
        if (!cancelled) {
          showToast(`Supabase : ${err instanceof Error ? err.message : 'connexion impossible'} (cache local affiché).`, 'error');
        }
      });
    return () => {
      cancelled = true;
    };
  }, [showToast, ensureCategories]);

  // Global Cmd+K / Ctrl+K shortcut
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    solutions.forEach((s) => {
      counts[s.category] = (counts[s.category] || 0) + 1;
    });
    return counts;
  }, [solutions]);

  const activeFavoritesCount = useMemo(
    () => solutions.filter((s) => favoriteIds.includes(s.id)).length,
    [solutions, favoriteIds]
  );

  const filteredSolutions = useMemo(
    () =>
      filterAndSortSolutions(solutions, {
        query: searchQuery,
        category: selectedCategory,
        favoritesOnly,
        favoriteIds,
        sort: sortBy,
      }),
    [solutions, searchQuery, selectedCategory, favoritesOnly, favoriteIds, sortBy]
  );

  // Keep split-pane selection valid when list changes
  const activeDetailSolution = useMemo(() => {
    if (!filteredSolutions.length) return null;
    return (
      filteredSolutions.find((s) => s.id === selectedId) || filteredSolutions[0]
    );
  }, [filteredSolutions, selectedId]);

  const getCategoryColor = useCallback(
    (label: string) => categories.find((c) => c.label === label)?.color || '#059669',
    [categories]
  );

  const handleToggleFavorite = (id: string) => {
    setFavoriteIds((prev) => {
      const exists = prev.includes(id);
      const next = exists ? prev.filter((item) => item !== id) : [...prev, id];
      showToast(exists ? 'Retiré des favoris.' : 'Ajouté aux favoris.', 'info');
      return next;
    });
  };

  const requireAdmin = (): boolean => {
    if (canManage) return true;
    showToast('Action réservée à l’administrateur.', 'error');
    return false;
  };
  const errMsg = (err: unknown) => (err instanceof Error ? err.message : 'Erreur inattendue.');

  const handleSaveSolution = async (
    payload: Omit<Solution, 'id' | 'created_at'>,
    editId?: string
  ) => {
    try {
      if (editId) {
        if (!requireAdmin()) return;
        const updated = await updateSolution(editId, payload);
        setSolutions((prev) => prev.map((s) => (s.id === editId ? { ...s, ...updated } : s)));
        setSelectedId(editId);
        showToast('Fiche mise à jour.', 'success');
      } else {
        const newSol = await createSolution(payload);
        setSolutions((prev) => [newSol, ...prev]);
        setSelectedId(newSol.id);
        setActiveSection('vault');
        showToast('Nouvelle fiche enregistrée.', 'success');
      }
    } catch (err) {
      showToast(errMsg(err), 'error');
    }
  };

  const handleDuplicateSolution = async (sol: Solution) => {
    try {
      const copy = await createSolution({
        title: `${sol.title} (copie)`,
        category: sol.category,
        tags: sol.tags,
        problem: sol.problem,
        solution: sol.solution,
        commands: sol.commands,
      });
      setSolutions((prev) => [copy, ...prev]);
      setSelectedId(copy.id);
      showToast('Fiche dupliquée.', 'success');
    } catch (err) {
      showToast(errMsg(err), 'error');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    const removed = deleteTarget;
    setDeleteTarget(null);
    if (!requireAdmin()) return;
    try {
      await removeSolution(removed.id);
    } catch (err) {
      showToast(errMsg(err), 'error');
      return;
    }
    setSolutions((prev) => prev.filter((s) => s.id !== removed.id));
    setFavoriteIds((prev) => prev.filter((fid) => fid !== removed.id));
    if (drawerSolution?.id === removed.id) setDrawerSolution(null);

    showToast('Fiche supprimée.', 'info', async () => {
      try {
        await restoreSolution(removed);
        setSolutions((prev) => [removed, ...prev]);
        setSelectedId(removed.id);
      } catch (err) {
        showToast(errMsg(err), 'error');
      }
    });
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(solutions, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `fixvault-export-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`${solutions.length} fiches exportées en JSON.`, 'success');
  };

  const handleImportJson = async (file: File) => {
    if (!requireAdmin()) return;
    try {
      const text = await file.text();
      const imported = parseImportedSolutions(text);
      if (imported.length === 0) {
        showToast('Aucune fiche valide détectée dans le fichier.', 'error');
        return;
      }

      // Anti-doublons : même catégorie + même titre
      const key = (x: { category: string; title: string }) => `${x.category}|${x.title}`.toLowerCase();
      const existing = new Set(solutions.map(key));
      const fresh = imported.filter((item) => !existing.has(key(item)));
      if (fresh.length === 0) {
        showToast('Toutes ces fiches existent déjà.', 'info');
        return;
      }

      const created = await createMany(fresh.map(({ id, created_at, ...rest }) => rest));
      setSolutions((prev) => [...created, ...prev]);
      ensureCategories(created.map((c) => c.category));
      showToast(`${created.length} fiches importées avec succès.`, 'success');
    } catch (err) {
      showToast(errMsg(err), 'error');
    }
  };

  const handleResetDemo = async () => {
    if (!requireAdmin()) return;

    // Mode local : comportement d'origine (restaure les démos)
    if (!isSupabaseConfigured) {
      setSolutions(SEED_SOLUTIONS);
      setCategories(DEFAULT_CATEGORIES);
      setSelectedCategory('all');
      setFavoritesOnly(false);
      setSearchQuery('');
      setSelectedId(SEED_SOLUTIONS[0]?.id ?? null);
      showToast('Fiches de démonstration restaurées.', 'info');
      return;
    }

    // Mode Supabase : on AJOUTE les démos manquantes, sans rien supprimer
    try {
      const have = new Set(solutions.map((s) => s.title.toLowerCase()));
      const missing = SEED_SOLUTIONS.filter((s) => !have.has(s.title.toLowerCase()));
      if (missing.length === 0) {
        showToast('Les fiches de démonstration sont déjà présentes.', 'info');
        return;
      }
      const created = await createMany(missing.map(({ id, created_at, ...rest }) => rest));
      setSolutions((prev) => [...created, ...prev]);
      ensureCategories(created.map((c) => c.category));
      showToast(`${created.length} fiches de démonstration ajoutées.`, 'success');
    } catch (err) {
      showToast(errMsg(err), 'error');
    }
  };

  const handleFilterByTag = (tag: string) => {
    setActiveSection('vault');
    setSelectedCategory('all');
    setFavoritesOnly(false);
    setSearchQuery(`tag:${tag}`);
  };

  const handleFilterByCategory = (cat: string) => {
    setActiveSection('vault');
    setFavoritesOnly(false);
    setSelectedCategory(cat);
  };

  const handleSelectFromPalette = (sol: Solution) => {
    setActiveSection('vault');
    setSelectedCategory('all');
    setFavoritesOnly(false);
    setSearchQuery('');
    setSelectedId(sol.id);
    if (layoutMode === 'grid' || window.innerWidth < 1024) {
      setDrawerSolution(sol);
    }
  };

  const handleCardClick = (sol: Solution) => {
    setSelectedId(sol.id);
    if (layoutMode === 'grid' || window.innerWidth < 1024) {
      setDrawerSolution(sol);
    }
  };

  const resetFilters = () => {
    setSelectedCategory('all');
    setFavoritesOnly(false);
    setSearchQuery('');
  };

  const currentHeading = favoritesOnly
    ? 'Fiches favorites'
    : selectedCategory === 'all'
    ? 'Toutes les fiches'
    : selectedCategory;

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900 dark:bg-[#0B0F17] dark:text-slate-100">
      <TopBar
        activeSection={activeSection}
        onChangeSection={setActiveSection}
        onOpenNewModal={() => {
          setEditingSolution(null);
          setFormOpen(true);
        }}
        onToggleMobileSidebar={() => setMobileSidebarOpen(true)}
        authEnabled={isSupabaseConfigured}
        isAdmin={auth.isAdmin}
        onAuthClick={() => {
          if (auth.isAdmin) {
            auth.logout().then(() => showToast('Déconnecté.', 'info'));
          } else {
            setLoginOpen(true);
          }
        }}
      />

      <div className="flex flex-1 overflow-hidden">
        <Sidebar
          categories={categories}
          categoryCounts={categoryCounts}
          totalCount={solutions.length}
          favoritesCount={activeFavoritesCount}
          selectedCategory={selectedCategory}
          favoritesOnly={favoritesOnly}
          theme={theme}
          activeSection={activeSection}
          mobileOpen={mobileSidebarOpen}
          onCloseMobile={() => setMobileSidebarOpen(false)}
          onSelectCategory={setSelectedCategory}
          onToggleFavoritesOnly={setFavoritesOnly}
          onOpenCommandPalette={() => setCommandPaletteOpen(true)}
          onOpenCategoryManager={() => setCategoryModalOpen(true)}
          onExportJson={handleExportJson}
          onImportJson={handleImportJson}
          onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
          onResetDemoData={handleResetDemo}
          canManage={canManage}
          onChangeSection={setActiveSection}
        />

        <main className="flex-1 overflow-y-auto">
          {activeSection === 'stats' ? (
            <StatsView
              solutions={solutions}
              categories={categories}
              favoriteIds={favoriteIds}
              onSelectCategory={handleFilterByCategory}
              onFilterByTag={handleFilterByTag}
            />
          ) : activeSection === 'guide' ? (
            <GuideView />
          ) : (
            <div className="flex h-full flex-col">
              {/* Workspace Filter & View Toolbar */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-3 lg:px-6 dark:border-slate-800 dark:bg-[#0B0F17]">
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  <div className="relative w-full max-w-md">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Filtrer (ex. dns, cat:linux, cmd:netsh)…"
                      className="w-full rounded-lg border border-slate-200 bg-slate-50 py-1.5 pl-9 pr-8 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:bg-white focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 dark:focus:border-emerald-500"
                    />
                    {searchQuery && (
                      <button
                        type="button"
                        onClick={() => setSearchQuery('')}
                        aria-label="Effacer la recherche"
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>

                  <span className="hidden font-mono text-xs tabular-nums text-slate-500 sm:inline whitespace-nowrap dark:text-slate-400">
                    {filteredSolutions.length}{' '}
                    {filteredSolutions.length > 1 ? 'fiches' : 'fiche'}
                  </span>
                </div>

                <div className="flex items-center gap-2.5">
                  <select
                    aria-label="Trier les fiches"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as SortOption)}
                    className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-emerald-600 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
                  >
                    <option value="recent">Plus récentes</option>
                    <option value="alpha">Ordre alphabétique</option>
                    <option value="commands">Avec commandes</option>
                  </select>

                  {/* Layout Switcher (Desktop) */}
                  <div className="hidden lg:inline-flex items-center rounded-lg border border-slate-200 bg-slate-100 p-0.5 dark:border-slate-800 dark:bg-slate-900">
                    <button
                      type="button"
                      onClick={() => setLayoutMode('split')}
                      title="Vue Atelier (liste + lecture)"
                      className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                        layoutMode === 'split'
                          ? 'bg-white text-slate-900 shadow-2xs dark:bg-slate-800 dark:text-white'
                          : 'text-slate-500 hover:text-slate-900 dark:text-slate-400'
                      }`}
                    >
                      <Columns2 className="h-3.5 w-3.5" />
                      <span>Atelier</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setLayoutMode('grid')}
                      title="Vue Grille"
                      className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                        layoutMode === 'grid'
                          ? 'bg-white text-slate-900 shadow-2xs dark:bg-slate-800 dark:text-white'
                          : 'text-slate-500 hover:text-slate-900 dark:text-slate-400'
                      }`}
                    >
                      <LayoutGrid className="h-3.5 w-3.5" />
                      <span>Grille</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Empty State */}
              {filteredSolutions.length === 0 ? (
                <div className="flex flex-1 flex-col items-center justify-center p-10 text-center">
                  <Terminal className="mb-3 h-9 w-9 text-slate-300 dark:text-slate-700" />
                  <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
                    {solutions.length === 0
                      ? 'Votre coffre est vide'
                      : 'Aucune fiche correspondante'}
                  </h2>
                  <p className="mt-1 max-w-md text-sm text-slate-500 dark:text-slate-400">
                    {solutions.length === 0
                      ? 'Ajoutez votre première procédure technique ou importez un export JSON existant.'
                      : 'Essayez un autre mot-clé, vérifiez vos opérateurs ou réinitialisez les filtres actifs.'}
                  </p>
                  <div className="mt-5 flex items-center gap-3">
                    {solutions.length > 0 && (
                      <button
                        type="button"
                        onClick={resetFilters}
                        className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                      >
                        Réinitialiser les filtres
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setEditingSolution(null);
                        setFormOpen(true);
                      }}
                      className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 dark:bg-emerald-500 dark:text-slate-950"
                    >
                      Nouvelle fiche
                    </button>
                  </div>
                </div>
              ) : layoutMode === 'split' ? (
                /* SPLIT-PANE MASTER-DETAIL WORKBENCH */
                <div className="flex flex-1 overflow-hidden">
                  {/* Master List Column */}
                  <div className="w-full overflow-y-auto border-r border-slate-200 bg-white lg:w-[390px] lg:shrink-0 xl:w-[420px] dark:border-slate-800 dark:bg-[#0B0F17]">
                    <div className="flex items-center justify-between border-b border-slate-100 px-4 py-2.5 dark:border-slate-800/80">
                      <span className="font-display text-xs font-semibold text-slate-500 dark:text-slate-400">
                        {currentHeading}
                      </span>
                      {(selectedCategory !== 'all' || favoritesOnly || searchQuery) && (
                        <button
                          type="button"
                          onClick={resetFilters}
                          className="text-xs font-medium text-emerald-700 hover:underline dark:text-emerald-400"
                        >
                          Tout afficher
                        </button>
                      )}
                    </div>

                    <ul className="divide-y divide-slate-100 dark:divide-slate-800/80">
                      {filteredSolutions.map((sol) => {
                        const isSelected = activeDetailSolution?.id === sol.id;
                        const isFav = favoriteIds.includes(sol.id);
                        const catColor = getCategoryColor(sol.category);
                        const cmdCount = sol.commands?.filter(Boolean).length || 0;

                        return (
                          <li key={sol.id}>
                            <button
                              type="button"
                              onClick={() => handleCardClick(sol)}
                              className={`block w-full px-4 py-4 text-left transition-colors ${
                                isSelected
                                  ? 'bg-emerald-50/70 dark:bg-emerald-500/10'
                                  : 'hover:bg-slate-50 dark:hover:bg-slate-900/60'
                              }`}
                            >
                              {/* Unboxed 1-line metadata */}
                              <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                                <span className="flex items-center gap-1.5 truncate">
                                  <span
                                    aria-hidden="true"
                                    className="h-2 w-2 shrink-0 rounded-[2px]"
                                    style={{ backgroundColor: catColor }}
                                  />
                                  <span className="font-medium text-slate-700 dark:text-slate-300">
                                    {sol.category}
                                  </span>
                                  <span aria-hidden="true">·</span>
                                  <span className="tabular-nums">
                                    {formatRelativeDateFr(sol.created_at)}
                                  </span>
                                </span>

                                <span className="flex items-center gap-2 shrink-0">
                                  {cmdCount > 0 && (
                                    <span className="inline-flex items-center gap-1 font-mono text-[11px] tabular-nums text-slate-400">
                                      <Terminal className="h-3 w-3" />
                                      {cmdCount}
                                    </span>
                                  )}
                                  {isFav && (
                                    <Bookmark className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
                                  )}
                                </span>
                              </div>

                              {/* Title */}
                              <h3
                                className={`mt-1.5 font-display text-sm font-semibold leading-snug ${
                                  isSelected
                                    ? 'text-emerald-950 dark:text-emerald-200'
                                    : 'text-slate-900 dark:text-slate-100'
                                }`}
                              >
                                {sol.title}
                              </h3>

                              {/* Symptom Excerpt */}
                              {sol.problem && (
                                <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                                  {sol.problem}
                                </p>
                              )}
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </div>

                  {/* Detail Reading Pane (Desktop) */}
                  <div className="hidden flex-1 overflow-y-auto bg-slate-50/50 lg:block dark:bg-[#0D121B]/60">
                    <SolutionDetailPane
                      canManage={canManage}
                      solution={activeDetailSolution}
                      categories={categories}
                      isFavorite={
                        activeDetailSolution
                          ? favoriteIds.includes(activeDetailSolution.id)
                          : false
                      }
                      onToggleFavorite={handleToggleFavorite}
                      onEdit={(s) => {
                        setEditingSolution(s);
                        setFormOpen(true);
                      }}
                      onDuplicate={handleDuplicateSolution}
                      onDelete={(s) => setDeleteTarget(s)}
                      onFilterByTag={handleFilterByTag}
                      onFilterByCategory={handleFilterByCategory}
                    />
                  </div>
                </div>
              ) : (
                /* GRID VIEW */
                <div className="p-6 lg:p-8">
                  <div className="mb-5 flex items-center justify-between">
                    <h1 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-50">
                      {currentHeading}
                    </h1>
                    {(selectedCategory !== 'all' || favoritesOnly || searchQuery) && (
                      <button
                        type="button"
                        onClick={resetFilters}
                        className="text-xs font-medium text-emerald-700 hover:underline dark:text-emerald-400"
                      >
                        Réinitialiser les filtres
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                    {filteredSolutions.map((sol) => {
                      const isFav = favoriteIds.includes(sol.id);
                      const catColor = getCategoryColor(sol.category);
                      const firstCmd = sol.commands?.find(Boolean);

                      return (
                        <article
                          key={sol.id}
                          onClick={() => handleCardClick(sol)}
                          className="group flex cursor-pointer flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 transition-colors hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900/70 dark:hover:border-slate-700"
                        >
                          <div>
                            <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                              <span className="flex items-center gap-1.5 truncate">
                                <span
                                  aria-hidden="true"
                                  className="h-2 w-2 shrink-0 rounded-[2px]"
                                  style={{ backgroundColor: catColor }}
                                />
                                <span className="font-medium text-slate-700 dark:text-slate-300">
                                  {sol.category}
                                </span>
                                <span aria-hidden="true">·</span>
                                <span className="tabular-nums">
                                  {formatRelativeDateFr(sol.created_at)}
                                </span>
                              </span>
                              <button
                                type="button"
                                aria-label="Basculer favori"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleToggleFavorite(sol.id);
                                }}
                                className="rounded p-1 text-slate-400 hover:text-amber-500"
                              >
                                <Bookmark
                                  className={`h-3.5 w-3.5 ${
                                    isFav ? 'fill-amber-500 text-amber-500' : ''
                                  }`}
                                />
                              </button>
                            </div>

                            <h2 className="mt-2.5 font-display text-base font-semibold leading-snug text-slate-900 group-hover:text-emerald-700 dark:text-slate-100 dark:group-hover:text-emerald-400">
                              {sol.title}
                            </h2>

                            {sol.problem && (
                              <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                                {sol.problem}
                              </p>
                            )}
                          </div>

                          <div className="mt-4 space-y-2.5 pt-3 border-t border-slate-100 dark:border-slate-800/80">
                            {firstCmd && (
                              <div className="truncate rounded-md bg-slate-950 px-3 py-1.5 font-mono text-xs text-slate-200">
                                {firstCmd}
                              </div>
                            )}

                            {sol.tags && sol.tags.length > 0 && (
                              <div className="flex flex-wrap gap-x-2.5 gap-y-1 text-xs font-mono text-slate-400 dark:text-slate-500">
                                {sol.tags.slice(0, 4).map((tag) => (
                                  <span key={tag}>#{tag}</span>
                                ))}
                              </div>
                            )}
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
        </main>
      </div>

      {/* Modals & Overlays */}
      <DetailDrawerModal
        canManage={canManage}
        solution={drawerSolution}
        categories={categories}
        isFavorite={drawerSolution ? favoriteIds.includes(drawerSolution.id) : false}
        onClose={() => setDrawerSolution(null)}
        onToggleFavorite={handleToggleFavorite}
        onEdit={(s) => {
          setEditingSolution(s);
          setFormOpen(true);
        }}
        onDuplicate={handleDuplicateSolution}
        onDelete={(s) => setDeleteTarget(s)}
        onFilterByTag={handleFilterByTag}
        onFilterByCategory={handleFilterByCategory}
      />

      <SolutionFormModal
        open={formOpen}
        editingSolution={editingSolution}
        categories={categories}
        onClose={() => {
          setFormOpen(false);
          setEditingSolution(null);
        }}
        onSave={handleSaveSolution}
      />

      <CategoryManagerModal
        open={categoryModalOpen}
        categories={categories}
        categoryCounts={categoryCounts}
        onClose={() => setCategoryModalOpen(false)}
        onAddCategory={(cat) => {
          setCategories((prev) => [...prev, cat]);
          showToast(`Catégorie « ${cat.label} » ajoutée.`, 'success');
        }}
        onUpdateColor={(label, color) => {
          setCategories((prev) =>
            prev.map((c) => (c.label === label ? { ...c, color } : c))
          );
        }}
        onDeleteCategory={(label) => {
          setCategories((prev) => prev.filter((c) => c.label !== label));
          if (selectedCategory === label) setSelectedCategory('all');
          showToast(`Catégorie « ${label} » supprimée.`, 'info');
        }}
      />

      <CommandPalette
        open={commandPaletteOpen}
        solutions={solutions}
        categories={categories}
        onClose={() => setCommandPaletteOpen(false)}
        onSelectSolution={handleSelectFromPalette}
      />

      <LoginModal
        open={loginOpen}
        onClose={() => setLoginOpen(false)}
        onLogin={async (mail, pwd) => {
          await auth.login(mail, pwd);
          showToast('Connecté en tant qu’administrateur.', 'success');
        }}
      />

      <ConfirmDeleteModal
        solution={deleteTarget}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />

      {/* Toast Stack */}
      {toasts.length > 0 && (
        <div
          aria-live="polite"
          className="fixed bottom-4 right-4 z-50 flex flex-col gap-2"
        >
          {toasts.map((toast) => (
            <div
              key={toast.id}
              className="flex items-center gap-3 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm shadow-lg dark:border-slate-700 dark:bg-slate-900"
            >
              <span
                className={
                  toast.tone === 'error'
                    ? 'text-red-600 dark:text-red-400'
                    : toast.tone === 'success'
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : 'text-slate-700 dark:text-slate-200'
                }
              >
                {toast.message}
              </span>
              {toast.undoAction && (
                <button
                  type="button"
                  onClick={() => {
                    toast.undoAction?.();
                    setToasts((prev) => prev.filter((t) => t.id !== toast.id));
                  }}
                  className="font-medium text-emerald-600 hover:underline dark:text-emerald-400"
                >
                  Annuler
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
