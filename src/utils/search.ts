import { SearchFilters, Solution, SortOption } from '../types/fixvault';

export function parseSearchQuery(raw: string): SearchFilters {
  const term = raw.toLowerCase().trim();
  const filters: SearchFilters = {
    cat: null,
    tag: null,
    cmd: null,
    title: null,
    problem: null,
    free: '',
  };

  const regex = /\b(cat|tag|cmd|title|problem):([^\s]+)/gi;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(term)) !== null) {
    const key = match[1].toLowerCase() as keyof Omit<SearchFilters, 'free'>;
    filters[key] = match[2].toLowerCase();
  }

  filters.free = term.replace(regex, '').trim();
  return filters;
}

export function matchesSearch(sol: Solution, filters: SearchFilters): boolean {
  if (filters.cat && !sol.category.toLowerCase().includes(filters.cat)) {
    return false;
  }
  if (
    filters.tag &&
    !(sol.tags || []).some((t) => t.toLowerCase().includes(filters.tag!))
  ) {
    return false;
  }
  if (
    filters.cmd &&
    !(sol.commands || []).some((c) => c.toLowerCase().includes(filters.cmd!))
  ) {
    return false;
  }
  if (
    filters.title &&
    !sol.title.toLowerCase().includes(filters.title)
  ) {
    return false;
  }
  if (
    filters.problem &&
    !sol.problem.toLowerCase().includes(filters.problem)
  ) {
    return false;
  }

  const free = filters.free;
  if (!free) return true;

  return (
    sol.title.toLowerCase().includes(free) ||
    sol.problem.toLowerCase().includes(free) ||
    sol.solution.toLowerCase().includes(free) ||
    sol.category.toLowerCase().includes(free) ||
    (sol.tags || []).some((t) => t.toLowerCase().includes(free)) ||
    (sol.commands || []).some((c) => c.toLowerCase().includes(free))
  );
}

export function filterAndSortSolutions(
  solutions: Solution[],
  options: {
    query: string;
    category: string;
    favoritesOnly: boolean;
    favoriteIds: string[];
    sort: SortOption;
  }
): Solution[] {
  const filters = parseSearchQuery(options.query);

  const filtered = solutions.filter((sol) => {
    if (options.category !== 'all' && sol.category !== options.category) {
      return false;
    }
    if (options.favoritesOnly && !options.favoriteIds.includes(sol.id)) {
      return false;
    }
    return matchesSearch(sol, filters);
  });

  return [...filtered].sort((a, b) => {
    if (options.sort === 'alpha') {
      return a.title.localeCompare(b.title, 'fr');
    }
    if (options.sort === 'commands') {
      const diff = (b.commands?.length || 0) - (a.commands?.length || 0);
      if (diff !== 0) return diff;
    }
    return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
  });
}

export function formatRelativeDateFr(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}
