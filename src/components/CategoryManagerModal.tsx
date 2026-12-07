import { Plus, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import { CategoryItem } from '../types/fixvault';

interface CategoryManagerModalProps {
  open: boolean;
  categories: CategoryItem[];
  categoryCounts: Record<string, number>;
  onClose: () => void;
  onAddCategory: (cat: CategoryItem) => void;
  onUpdateColor: (label: string, color: string) => void;
  onDeleteCategory: (label: string) => void;
}

const PRESET_COLORS = [
  '#2563EB',
  '#059669',
  '#D97706',
  '#DC2626',
  '#7C3AED',
  '#EA580C',
  '#0891B2',
  '#475569',
];

export function CategoryManagerModal({
  open,
  categories,
  categoryCounts,
  onClose,
  onAddCategory,
  onUpdateColor,
  onDeleteCategory,
}: CategoryManagerModalProps) {
  const [newLabel, setNewLabel] = useState('');
  const [newColor, setNewColor] = useState(PRESET_COLORS[1]);
  const [error, setError] = useState('');

  if (!open) return null;

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newLabel.trim();
    if (!clean) {
      setError('Entrez un nom de catégorie.');
      return;
    }
    if (categories.some((c) => c.label.toLowerCase() === clean.toLowerCase())) {
      setError('Cette catégorie existe déjà.');
      return;
    }
    onAddCategory({ label: clean, color: newColor });
    setNewLabel('');
    setError('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="cat-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-slate-800">
          <h2
            id="cat-modal-title"
            className="font-display text-base font-semibold text-slate-900 dark:text-slate-50"
          >
            Gérer les catégories
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer"
            className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-5 p-5">
          <form onSubmit={handleAdd} className="space-y-3">
            <div className="flex gap-2">
              <input
                type="text"
                value={newLabel}
                onChange={(e) => {
                  setNewLabel(e.target.value);
                  setError('');
                }}
                placeholder="Nouvelle catégorie (ex. MacOS, Cloud)…"
                className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-sm font-medium text-white hover:bg-emerald-700 whitespace-nowrap dark:bg-emerald-500 dark:text-slate-950 dark:hover:bg-emerald-400"
              >
                <Plus className="h-4 w-4" />
                <span>Ajouter</span>
              </button>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-500 dark:text-slate-400">Couleur :</span>
              {PRESET_COLORS.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  aria-label={`Couleur ${hex}`}
                  onClick={() => setNewColor(hex)}
                  className={`h-5 w-5 rounded-[4px] transition-transform ${
                    newColor === hex ? 'scale-110 ring-2 ring-slate-900 ring-offset-2 dark:ring-white dark:ring-offset-slate-900' : ''
                  }`}
                  style={{ backgroundColor: hex }}
                />
              ))}
            </div>

            {error && <p className="text-xs text-red-600 dark:text-red-400">{error}</p>}
          </form>

          <div className="max-h-64 divide-y divide-slate-200 overflow-y-auto rounded-lg border border-slate-200 dark:divide-slate-800 dark:border-slate-800">
            {categories.map((cat) => {
              const count = categoryCounts[cat.label] || 0;
              return (
                <div
                  key={cat.label}
                  className="flex items-center justify-between gap-3 px-3.5 py-2.5"
                >
                  <div className="flex items-center gap-2.5">
                    <input
                      type="color"
                      aria-label={`Changer la couleur de ${cat.label}`}
                      value={cat.color}
                      onChange={(e) => onUpdateColor(cat.label, e.target.value)}
                      className="h-5 w-5 cursor-pointer rounded border-0 bg-transparent p-0"
                    />
                    <span className="text-sm font-medium text-slate-800 dark:text-slate-200">
                      {cat.label}
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="font-mono text-xs tabular-nums text-slate-400">
                      {count} {count > 1 ? 'fiches' : 'fiche'}
                    </span>
                    <button
                      type="button"
                      disabled={categories.length <= 1}
                      onClick={() => onDeleteCategory(cat.label)}
                      title="Supprimer cette catégorie"
                      className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600 disabled:opacity-30 dark:hover:bg-red-950/40 dark:hover:text-red-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
