import { DEFAULT_CATEGORIES, SEED_SOLUTIONS } from '../data/seedData';
import { CategoryItem, LayoutMode, Solution, ThemeMode } from '../types/fixvault';

const KEYS = {
  SOLUTIONS: 'fixvault_solutions_v2',
  SEED_VERSION: 'fixvault_seed_version',
  CATEGORIES: 'fixvault_categories_v2',
  FAVORITES: 'fixvault_favorites_v2',
  THEME: 'fixvault_theme_v2',
  LAYOUT: 'fixvault_layout_v2',
};

const CURRENT_SEED_VERSION = '2';

export function loadSolutions(): Solution[] {
  try {
    const raw = localStorage.getItem(KEYS.SOLUTIONS);
    const seedVer = localStorage.getItem(KEYS.SEED_VERSION);

    if (!raw) {
      localStorage.setItem(KEYS.SOLUTIONS, JSON.stringify(SEED_SOLUTIONS));
      localStorage.setItem(KEYS.SEED_VERSION, CURRENT_SEED_VERSION);
      return SEED_SOLUTIONS;
    }

    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return SEED_SOLUTIONS;
    }

    if (seedVer !== CURRENT_SEED_VERSION) {
      const existingIds = new Set(parsed.map((item: Solution) => item.id));
      const newSeeds = SEED_SOLUTIONS.filter(
        (seed) => !existingIds.has(seed.id) && Number(seed.id.split('-').pop()) >= 9
      );
      const merged = [...parsed, ...newSeeds];
      localStorage.setItem(KEYS.SOLUTIONS, JSON.stringify(merged));
      localStorage.setItem(KEYS.SEED_VERSION, CURRENT_SEED_VERSION);
      return merged;
    }

    return parsed;
  } catch {
    return SEED_SOLUTIONS;
  }
}

export function saveSolutions(solutions: Solution[]): void {
  localStorage.setItem(KEYS.SOLUTIONS, JSON.stringify(solutions));
}

export function loadCategories(): CategoryItem[] {
  try {
    const raw = localStorage.getItem(KEYS.CATEGORIES);
    if (!raw) return DEFAULT_CATEGORIES;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_CATEGORIES;
  } catch {
    return DEFAULT_CATEGORIES;
  }
}

export function saveCategories(categories: CategoryItem[]): void {
  localStorage.setItem(KEYS.CATEGORIES, JSON.stringify(categories));
}

export function loadFavorites(): string[] {
  try {
    const raw = localStorage.getItem(KEYS.FAVORITES);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveFavorites(ids: string[]): void {
  localStorage.setItem(KEYS.FAVORITES, JSON.stringify(ids));
}

export function loadTheme(): ThemeMode {
  try {
    const stored = localStorage.getItem(KEYS.THEME);
    if (stored === 'dark' || stored === 'light') return stored;
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

export function saveTheme(theme: ThemeMode): void {
  localStorage.setItem(KEYS.THEME, theme);
}

export function loadLayout(): LayoutMode {
  try {
    const stored = localStorage.getItem(KEYS.LAYOUT);
    return stored === 'grid' || stored === 'split' ? stored : 'split';
  } catch {
    return 'split';
  }
}

export function saveLayout(layout: LayoutMode): void {
  localStorage.setItem(KEYS.LAYOUT, layout);
}

export function parseImportedSolutions(jsonText: string): Solution[] {
  const parsed = JSON.parse(jsonText);
  const items = Array.isArray(parsed) ? parsed : parsed?.solutions;
  if (!Array.isArray(items)) {
    throw new Error('Format JSON invalide : tableau de fiches attendu.');
  }

  return items
    .filter((item) => item && typeof item.title === 'string' && typeof item.solution === 'string')
    .map((item) => ({
      id: typeof item.id === 'string' && item.id ? item.id : crypto.randomUUID(),
      title: String(item.title).trim(),
      category: typeof item.category === 'string' && item.category.trim() ? item.category.trim() : 'Windows',
      tags: Array.isArray(item.tags) ? item.tags.map((t: unknown) => String(t).trim()).filter(Boolean) : [],
      problem: typeof item.problem === 'string' ? item.problem : '',
      solution: String(item.solution),
      commands: Array.isArray(item.commands)
        ? item.commands.map((c: unknown) => String(c).trim()).filter(Boolean)
        : [],
      created_at:
        typeof item.created_at === 'string' && item.created_at
          ? item.created_at
          : new Date().toISOString(),
    }));
}
