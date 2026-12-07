import { Eye, PenLine, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { CategoryItem, Solution } from '../types/fixvault';
import { renderSafeMarkdown } from '../utils/markdown';

interface SolutionFormModalProps {
  open: boolean;
  editingSolution: Solution | null;
  categories: CategoryItem[];
  onClose: () => void;
  onSave: (payload: Omit<Solution, 'id' | 'created_at'>, editId?: string) => void;
}

export function SolutionFormModal({
  open,
  editingSolution,
  categories,
  onClose,
  onSave,
}: SolutionFormModalProps) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [problem, setProblem] = useState('');
  const [solution, setSolution] = useState('');
  const [commandsInput, setCommandsInput] = useState('');
  const [previewMode, setPreviewMode] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!open) return;
    setErrorMsg('');
    setPreviewMode(false);
    if (editingSolution) {
      setTitle(editingSolution.title);
      setCategory(editingSolution.category);
      setTagsInput((editingSolution.tags || []).join(', '));
      setProblem(editingSolution.problem || '');
      setSolution(editingSolution.solution || '');
      setCommandsInput((editingSolution.commands || []).join('\n'));
    } else {
      setTitle('');
      setCategory(categories[0]?.label || 'Windows');
      setTagsInput('');
      setProblem('');
      setSolution('');
      setCommandsInput('');
    }
  }, [open, editingSolution, categories]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const previewHtml = useMemo(() => renderSafeMarkdown(solution), [solution]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !category.trim() || !solution.trim()) {
      setErrorMsg('Veuillez renseigner au minimum le titre, la catégorie et la procédure.');
      return;
    }

    const tags = tagsInput
      .split(',')
      .map((t) => t.trim().toLowerCase())
      .filter(Boolean);

    const commands = commandsInput
      .split('\n')
      .map((c) => c.trim())
      .filter(Boolean);

    onSave(
      {
        title: title.trim(),
        category: category.trim(),
        tags,
        problem: problem.trim(),
        solution: solution.trim(),
        commands,
      },
      editingSolution?.id
    );
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="form-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-slate-800">
          <h2
            id="form-modal-title"
            className="font-display text-lg font-semibold text-slate-900 dark:text-slate-50"
          >
            {editingSolution ? 'Modifier la fiche' : 'Nouvelle fiche de dépannage'}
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

        <form onSubmit={handleSubmit} className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
          {errorMsg && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
              {errorMsg}
            </div>
          )}

          <div>
            <label htmlFor="sol-title" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
              Titre de l’incident
            </label>
            <input
              id="sol-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ex. : Impossible d’imprimer sur imprimante réseau SMB"
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-emerald-500"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="sol-category" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                Catégorie
              </label>
              <select
                id="sol-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-emerald-500"
              >
                {categories.map((cat) => (
                  <option key={cat.label} value={cat.label}>
                    {cat.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="sol-tags" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                Mots-clés <span className="font-normal text-slate-400">(séparés par virgule)</span>
              </label>
              <input
                id="sol-tags"
                type="text"
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
                placeholder="dns, winsock, vpn"
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-emerald-500"
              />
            </div>
          </div>

          <div>
            <label htmlFor="sol-problem" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
              Symptôme observé
            </label>
            <textarea
              id="sol-problem"
              rows={2}
              value={problem}
              onChange={(e) => setProblem(e.target.value)}
              placeholder="Décrivez le message d’erreur ou le comportement constaté…"
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-emerald-500"
            />
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label htmlFor="sol-solution" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                Procédure de résolution <span className="font-normal text-slate-400">(Markdown)</span>
              </label>
              <div className="inline-flex rounded-md border border-slate-200 bg-slate-100 p-0.5 dark:border-slate-800 dark:bg-slate-950">
                <button
                  type="button"
                  onClick={() => setPreviewMode(false)}
                  className={`inline-flex items-center gap-1 rounded px-2.5 py-1 text-xs font-medium transition-colors ${
                    !previewMode
                      ? 'bg-white text-slate-900 shadow-2xs dark:bg-slate-800 dark:text-white'
                      : 'text-slate-500 hover:text-slate-900 dark:text-slate-400'
                  }`}
                >
                  <PenLine className="h-3 w-3" />
                  <span>Écrire</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewMode(true)}
                  className={`inline-flex items-center gap-1 rounded px-2.5 py-1 text-xs font-medium transition-colors ${
                    previewMode
                      ? 'bg-white text-slate-900 shadow-2xs dark:bg-slate-800 dark:text-white'
                      : 'text-slate-500 hover:text-slate-900 dark:text-slate-400'
                  }`}
                >
                  <Eye className="h-3 w-3" />
                  <span>Aperçu</span>
                </button>
              </div>
            </div>

            {previewMode ? (
              <div className="mt-1.5 min-h-[150px] rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-800 dark:bg-slate-950">
                {solution.trim() ? (
                  <div
                    className="markdown-prose text-slate-800 dark:text-slate-200"
                    dangerouslySetInnerHTML={{ __html: previewHtml }}
                  />
                ) : (
                  <p className="text-sm text-slate-400">Rien à prévisualiser pour le moment.</p>
                )}
              </div>
            ) : (
              <textarea
                id="sol-solution"
                rows={6}
                value={solution}
                onChange={(e) => setSolution(e.target.value)}
                placeholder="1. Ouvrir PowerShell en administrateur&#10;2. Exécuter les commandes ci-dessous…"
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-emerald-500"
              />
            )}
          </div>

          <div>
            <label htmlFor="sol-commands" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
              Commandes <span className="font-normal text-slate-400">(une par ligne)</span>
            </label>
            <textarea
              id="sol-commands"
              rows={3}
              value={commandsInput}
              onChange={(e) => setCommandsInput(e.target.value)}
              placeholder="ipconfig /flushdns&#10;netsh winsock reset"
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-slate-950 px-3.5 py-2.5 font-mono text-[13px] text-slate-100 placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none dark:border-slate-700"
            />
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-slate-200 pt-4 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Annuler
            </button>
            <button
              type="submit"
              className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 dark:bg-emerald-500 dark:text-slate-950 dark:hover:bg-emerald-400"
            >
              {editingSolution ? 'Mettre à jour' : 'Enregistrer la fiche'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
