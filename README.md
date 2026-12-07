# FixVault – IT Knowledge Base (v2)

Interface React + Tailwind, données dans **Supabase**.
**Tout le monde peut lire et ajouter une fiche. Seul l'administrateur peut modifier ou supprimer.**

Sans clés Supabase, l'app démarre en *mode local* (données dans le navigateur) : pratique pour tester.

## 1. Supabase (une seule fois)
1. **SQL Editor** → coller `supabase/schema.sql` → remplacer `VOTRE_EMAIL_ADMIN` (remplacer partout, 3 occurrences) → **Run**.
2. **Authentication → Users → Add user** → votre email + un mot de passe (cocher *Auto Confirm User*).
3. *(Conseil)* **Authentication → Sign In / Providers** → désactiver « Allow new users to sign up ».
4. **Settings → API** : noter *Project URL* et clé *anon public*.

## 2. Lancer en local
```bash
npm install
copy .env.example .env.local      # Windows  (Linux/Mac : cp)
# éditer .env.local : URL, clé anon, email admin
npm run dev                        # http://localhost:3000
```

## 3. Déployer sur GitHub Pages (automatique)
1. Repo GitHub → **Settings → Secrets and variables → Actions → New repository secret** :
   `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_ADMIN_EMAIL`
2. **Settings → Pages → Source : GitHub Actions**
3. `git add . && git commit -m "FixVault v2" && git push`
   → le workflow `.github/workflows/deploy.yml` construit et publie le site.

## 4. Installer sur mobile (PWA)
Android/Chrome : menu ⋮ → *Installer l'application*. iPhone/Safari : Partager → *Sur l'écran d'accueil*.

## Droits
| Action | Visiteur | Admin |
|---|---|---|
| Lire, rechercher, copier les commandes | ✅ | ✅ |
| Ajouter / dupliquer une fiche | ✅ | ✅ |
| Modifier, supprimer, importer, gérer les catégories | ❌ | ✅ |

Les boutons sont masqués côté interface, **et** refusés côté serveur par les règles RLS (`supabase/schema.sql`).
