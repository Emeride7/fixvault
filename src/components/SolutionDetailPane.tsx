import { Bookmark, Check, Copy, CopyPlus, Pencil, Terminal, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { CategoryItem, Solution } from '../types/fixvault';
import { renderSafeMarkdown } from '../utils/markdown';
import { formatRelativeDateFr } from '../utils/search';

interface SolutionDetailPaneProps {
  solution: Solution | null;
  categories: CategoryItem[];
  isFavorite: boolean;
  onToggleFavorite: (id: string) => void;
  onEdit: (sol: Solution) => void;
  onDuplicate: (sol: Solution) => void;
  onDelete: (sol: Solution) => void;
  onFilterByTag: (tag: string) => void;
  onFilterByCategory: (cat: string) => void;
  /** false = visiteur : pas de Modifier / Supprimer */
  canManage?: boolean;
}

export function SolutionDetailPane({
  solution,
  categories,
  isFavorite,
  onToggleFavorite,
  onEdit,
  onDuplicate,
  onDelete,
  onFilterByTag,
  onFilterByCategory,
  canManage = true,
}: SolutionDetailPaneProps) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const categoryColor = useMemo(() => {
    if (!solution) return '#059669';
    return categories.find((c) => c.label === solution.category)?.color || '#059669';
  }, [categories, solution]);

  const problemHtml = useMemo(
    () => (solution ? renderSafeMarkdown(solution.problem) : ''),
    [solution]
  );

  const solutionHtml = useMemo(
    () => (solution ? renderSafeMarkdown(solution.solution) : ''),
    [solution]
  );

  const handleCopy = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => {
        setCopiedKey((prev) => (prev === key ? null : prev));
      }, 1500);
    } catch {
      // Clipboard fallback ignored silently
    }
  };

  if (!solution) {
    return (
      <div className="flex h-full min-h-[420px] flex-col items-center justify-center p-8 text-center">
        <Terminal className="mb-3 h-8 w-8 text-slate-300 dark:text-slate-700" />
        <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
          Sélectionnez une fiche
        </h2>
        <p className="mt-1 max-w-sm text-sm text-slate-500 dark:text-slate-400">
          Choisissez une procédure dans la liste pour afficher le diagnostic complet et copier les commandes associées.
        </p>
      </div>
    );
  }

  const commands = (solution.commands || []).filter(Boolean);

  return (
    <article className="mx-auto max-w-3xl px-6 py-7 lg:px-10 lg:py-9">
      {/* Unboxed Metadata Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
          <button
            type="button"
            onClick={() => onFilterByCategory(solution.category)}
            className="inline-flex items-center gap-1.5 text-slate-800 hover:underline dark:text-slate-200"
          >
            <span
              aria-hidden="true"
              className="h-2 w-2 rounded-[2px]"
              style={{ backgroundColor: categoryColor }}
            />
            <span>{solution.category}</span>
          </button>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">
            Ajouté le {formatRelativeDateFr(solution.created_at)}
          </span>
          {commands.length > 0 && (
            <>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">
                {commands.length} {commands.length > 1 ? 'commandes' : 'commande'}
              </span>
            </>
          )}
        </div>

        {/* Action Toolbar */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onToggleFavorite(solution.id)}
            className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              isFavorite
                ? 'border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-500/40 dark:bg-amber-500/10 dark:text-amber-300'
                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
          >
            <Bookmark className={`h-3.5 w-3.5 ${isFavorite ? 'fill-current' : ''}`} />
            <span>{isFavorite ? 'Enregistré' : 'Favori'}</span>
          </button>
          {canManage && (
          <button
            type="button"
            onClick={() => onEdit(solution)}
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900 whitespace-nowrap dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <Pencil className="h-3.5 w-3.5" />
            <span>Modifier</span>
          </button>
          )}
          <button
            type="button"
            onClick={() => onDuplicate(solution)}
            title="Dupliquer cette fiche"
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900 whitespace-nowrap dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <CopyPlus className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Dupliquer</span>
          </button>
          {canManage && (
          <button
            type="button"
            onClick={() => onDelete(solution)}
            title="Supprimer cette fiche"
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-red-600 transition-colors hover:border-red-200 hover:bg-red-50 whitespace-nowrap dark:border-slate-800 dark:bg-slate-900 dark:text-red-400 dark:hover:border-red-900/50 dark:hover:bg-red-950/30"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
          )}
        </div>
      </div>

      {/* Headline */}
      <h1 className="mt-4 font-display text-2xl font-bold tracking-tight text-slate-950 text-balance lg:text-[1.75rem] lg:leading-tight dark:text-slate-50">
        {solution.title}
      </h1>

      {/* Clickable Hashtag Links (Zero Pills) */}
      {solution.tags && solution.tags.length > 0 && (
        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
          {solution.tags.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => onFilterByTag(tag)}
              className="font-mono text-slate-500 underline-offset-4 hover:text-emerald-600 hover:underline dark:text-slate-400 dark:hover:text-emerald-400"
            >
              #{tag}
            </button>
          ))}
        </div>
      )}

      {/* Divider */}
      <hr className="my-6 border-slate-200 dark:border-slate-800" />

      {/* Section: Symptôme / Problème */}
      {solution.problem && (
        <section className="space-y-2">
          <h2 className="font-display text-xs font-semibold tracking-wide text-slate-500 dark:text-slate-400">
            Symptôme observé
          </h2>
          <div
            className="markdown-prose text-slate-700 dark:text-slate-300"
            dangerouslySetInnerHTML={{ __html: problemHtml }}
          />
        </section>
      )}

      {/* Section: Procédure de résolution */}
      <section className="mt-7 space-y-2.5 border-t border-slate-200 pt-6 dark:border-slate-800">
        <h2 className="font-display text-xs font-semibold tracking-wide text-slate-500 dark:text-slate-400">
          Procédure de résolution
        </h2>
        <div
          className="markdown-prose text-slate-800 dark:text-slate-200"
          dangerouslySetInnerHTML={{ __html: solutionHtml }}
        />
      </section>

      {/* Section: Commandes prêtes à exécuter */}
      {commands.length > 0 && (
        <section className="mt-8 border-t border-slate-200 pt-6 dark:border-slate-800">
          <div className="mb-3 flex items-center justify-between gap-4">
            <h2 className="font-display text-xs font-semibold tracking-wide text-slate-500 dark:text-slate-400">
              Commandes d’exécution
            </h2>
            {commands.length > 1 && (
              <button
                type="button"
                onClick={() => handleCopy(commands.join('\n'), 'all')}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 hover:text-emerald-800 dark:text-emerald-400 dark:hover:text-emerald-300"
              >
                {copiedKey === 'all' ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    <span>Tout copié</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Tout copier</span>
                  </>
                )}
              </button>
            )}
          </div>

          <div className="divide-y divide-slate-800 overflow-hidden rounded-lg border border-slate-800 bg-slate-950">
            {commands.map((cmd, idx) => {
              const key = `cmd-${idx}`;
              const isCopied = copiedKey === key;
              return (
                <div
                  key={key}
                  className="group flex items-center justify-between gap-3 px-4 py-3 transition-colors hover:bg-slate-900/80"
                >
                  <code className="overflow-x-auto font-mono text-[13px] leading-relaxed text-slate-100">
                    {cmd}
                  </code>
                  <button
                    type="button"
                    onClick={() => handleCopy(cmd, key)}
                    className={`inline-flex shrink-0 items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                      isCopied
                        ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                        : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-600 hover:text-white'
                    }`}
                  >
                    {isCopied ? (
                      <>
                        <Check className="h-3 w-3" />
                        <span>Copié</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" />
                        <span>Copier</span>
                      </>
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </article>
  );
}
