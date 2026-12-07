import { CategoryItem, Solution } from '../types/fixvault';

interface StatsViewProps {
  solutions: Solution[];
  categories: CategoryItem[];
  favoriteIds: string[];
  onSelectCategory: (cat: string) => void;
  onFilterByTag: (tag: string) => void;
}

export function StatsView({
  solutions,
  categories,
  favoriteIds,
  onSelectCategory,
  onFilterByTag,
}: StatsViewProps) {
  const totalSolutions = solutions.length;
  const totalCommands = solutions.reduce(
    (sum, s) => sum + (s.commands?.filter(Boolean).length || 0),
    0
  );
  const solutionsWithCommands = solutions.filter(
    (s) => (s.commands?.filter(Boolean).length || 0) > 0
  ).length;
  const favoritesCount = solutions.filter((s) => favoriteIds.includes(s.id)).length;

  const categoryBreakdown = categories
    .map((cat) => {
      const count = solutions.filter((s) => s.category === cat.label).length;
      const pct = totalSolutions > 0 ? Math.round((count / totalSolutions) * 100) : 0;
      return { ...cat, count, pct };
    })
    .sort((a, b) => b.count - a.count);

  const tagCounts = new Map<string, number>();
  solutions.forEach((sol) => {
    (sol.tags || []).forEach((t) => {
      tagCounts.set(t, (tagCounts.get(t) || 0) + 1);
    });
  });

  const topTags = Array.from(tagCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 12);

  return (
    <div className="mx-auto max-w-4xl px-6 py-8 lg:px-10">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-slate-950 dark:text-slate-50">
          Statistiques du coffre
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Répartition des procédures documentées, commandes disponibles et mots-clés fréquents.
        </p>
      </div>

      {/* 4-column metric strip */}
      <div className="mt-6 grid grid-cols-2 divide-x divide-slate-200 rounded-xl border border-slate-200 bg-white lg:grid-cols-4 dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900/70">
        <div className="p-5">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Total des fiches
          </div>
          <div className="mt-1.5 font-mono text-2xl font-semibold tabular-nums text-slate-950 dark:text-white">
            {totalSolutions}
          </div>
        </div>
        <div className="p-5">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Fiches favorites
          </div>
          <div className="mt-1.5 font-mono text-2xl font-semibold tabular-nums text-slate-950 dark:text-white">
            {favoritesCount}
          </div>
        </div>
        <div className="p-5">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Commandes prêtes
          </div>
          <div className="mt-1.5 font-mono text-2xl font-semibold tabular-nums text-slate-950 dark:text-white">
            {totalCommands}
          </div>
        </div>
        <div className="p-5">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Fiches exécutables
          </div>
          <div className="mt-1.5 font-mono text-2xl font-semibold tabular-nums text-slate-950 dark:text-white">
            {solutionsWithCommands}
          </div>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-5">
        {/* Category Distribution */}
        <section className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-3 dark:border-slate-800 dark:bg-slate-900/70">
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
            Couverture par catégorie
          </h2>
          <div className="mt-5 space-y-4">
            {categoryBreakdown.map((cat) => (
              <button
                key={cat.label}
                type="button"
                onClick={() => onSelectCategory(cat.label)}
                className="group block w-full text-left"
              >
                <div className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2 font-medium text-slate-800 group-hover:text-emerald-600 dark:text-slate-200 dark:group-hover:text-emerald-400">
                    <span
                      aria-hidden="true"
                      className="h-2 w-2 rounded-[2px]"
                      style={{ backgroundColor: cat.color }}
                    />
                    <span>{cat.label}</span>
                  </span>
                  <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                    {cat.count} ({cat.pct}%)
                  </span>
                </div>
                <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                  <div
                    className="h-full rounded-full transition-all duration-200"
                    style={{
                      width: `${Math.max(cat.pct, cat.count > 0 ? 4 : 0)}%`,
                      backgroundColor: cat.color,
                    }}
                  />
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* Top Tags Table */}
        <section className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-2 dark:border-slate-800 dark:bg-slate-900/70">
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
            Mots-clés fréquents
          </h2>
          {topTags.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">Aucun mot-clé enregistré.</p>
          ) : (
            <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
              {topTags.map(([tag, count]) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => onFilterByTag(tag)}
                  className="flex w-full items-center justify-between py-2.5 text-left text-sm transition-colors hover:text-emerald-600 dark:hover:text-emerald-400"
                >
                  <span className="font-mono text-slate-700 dark:text-slate-300">#{tag}</span>
                  <span className="font-mono text-xs tabular-nums text-slate-400">
                    {count}
                  </span>
                </button>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
