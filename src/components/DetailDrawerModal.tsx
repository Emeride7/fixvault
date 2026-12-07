import { X } from 'lucide-react';
import { useEffect } from 'react';
import { CategoryItem, Solution } from '../types/fixvault';
import { SolutionDetailPane } from './SolutionDetailPane';

interface DetailDrawerModalProps {
  solution: Solution | null;
  categories: CategoryItem[];
  isFavorite: boolean;
  onClose: () => void;
  onToggleFavorite: (id: string) => void;
  onEdit: (sol: Solution) => void;
  onDuplicate: (sol: Solution) => void;
  onDelete: (sol: Solution) => void;
  onFilterByTag: (tag: string) => void;
  onFilterByCategory: (cat: string) => void;
  canManage?: boolean;
}

export function DetailDrawerModal({
  solution,
  categories,
  isFavorite,
  onClose,
  onToggleFavorite,
  onEdit,
  onDuplicate,
  onDelete,
  onFilterByTag,
  onFilterByCategory,
  canManage = true,
}: DetailDrawerModalProps) {
  useEffect(() => {
    if (!solution) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [solution, onClose]);

  if (!solution) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/50 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
        className="relative h-full w-full max-w-3xl overflow-y-auto border-l border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-[#0B0F17]"
      >
        <div className="sticky top-0 z-10 flex items-center justify-end border-b border-slate-200 bg-white/95 px-5 py-3 backdrop-blur-sm dark:border-slate-800 dark:bg-[#0B0F17]/95">
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer la fiche"
            className="inline-flex h-9 w-9 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <SolutionDetailPane
          canManage={canManage}
          solution={solution}
          categories={categories}
          isFavorite={isFavorite}
          onToggleFavorite={onToggleFavorite}
          onEdit={(s) => {
            onClose();
            onEdit(s);
          }}
          onDuplicate={onDuplicate}
          onDelete={(s) => {
            onClose();
            onDelete(s);
          }}
          onFilterByTag={(tag) => {
            onClose();
            onFilterByTag(tag);
          }}
          onFilterByCategory={(cat) => {
            onClose();
            onFilterByCategory(cat);
          }}
        />
      </div>
    </div>
  );
}
