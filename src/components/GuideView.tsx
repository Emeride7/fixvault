export function GuideView() {
  const operators = [
    {
      syntax: 'cat:windows',
      desc: 'Filtre uniquement les fiches appartenant à la catégorie Windows.',
    },
    {
      syntax: 'tag:dns',
      desc: 'Cible les fiches comportant le mot-clé dns.',
    },
    {
      syntax: 'cmd:netsh',
      desc: 'Recherche dans les blocs de commandes exécutables.',
    },
    {
      syntax: 'title:spooler',
      desc: 'Limite la recherche au titre de la procédure.',
    },
    {
      syntax: 'problem:0x0000011b',
      desc: 'Cherche un code ou symptôme précis dans la section Problème.',
    },
  ];

  return (
    <div className="mx-auto max-w-3xl px-6 py-8 lg:px-10">
      <h1 className="font-display text-2xl font-bold tracking-tight text-slate-950 dark:text-slate-50">
        Guide d’utilisation et syntaxe
      </h1>
      <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
        Raccourcis clavier, opérateurs de recherche et compatibilité d’import/export JSON.
      </p>

      <section className="mt-8 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900/70">
        <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
          Opérateurs de recherche avancée
        </h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Combinez plusieurs opérateurs directement dans la barre de recherche ou via la palette rapide.
        </p>

        <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
          {operators.map((op) => (
            <div
              key={op.syntax}
              className="flex flex-col gap-1 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-6"
            >
              <code className="shrink-0 font-mono text-xs font-medium text-emerald-700 dark:text-emerald-400">
                {op.syntax}
              </code>
              <span className="text-sm text-slate-600 dark:text-slate-300">{op.desc}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-6 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900/70">
        <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
          Raccourcis et compatibilité JSON
        </h2>
        <div className="mt-4 divide-y divide-slate-100 text-sm dark:divide-slate-800">
          <div className="flex items-center justify-between py-3">
            <span className="text-slate-600 dark:text-slate-300">Ouvrir la palette de recherche rapide</span>
            <kbd className="rounded border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-xs text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
              Ctrl + K / ⌘K
            </kbd>
          </div>
          <div className="flex items-center justify-between py-3">
            <span className="text-slate-600 dark:text-slate-300">Fermer une fenêtre ou réinitialiser</span>
            <kbd className="rounded border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-xs text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
              Échap
            </kbd>
          </div>
          <div className="py-3 text-slate-600 dark:text-slate-300">
            Les fichiers JSON exportés depuis l’ancienne version de FixVault sont directement importables depuis le bouton <strong>Importer</strong> dans la barre latérale.
          </div>
        </div>
      </section>
    </div>
  );
}
