-- ════════════════════════════════════════════════════════════
-- FixVault – schéma Supabase + droits
-- À coller dans Supabase → SQL Editor → Run
-- Remplacer VOTRE_EMAIL_ADMIN par l'email de votre compte admin.
-- Réexécutable sans risque.
-- ════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS solutions (
  id         UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title      TEXT NOT NULL,
  category   TEXT NOT NULL,
  problem    TEXT NOT NULL DEFAULT '',
  solution   TEXT NOT NULL,
  commands   TEXT[] NOT NULL DEFAULT '{}',
  tags       TEXT[] NOT NULL DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ
);

-- Si la table existait déjà (ancienne version) :
ALTER TABLE solutions ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ;

CREATE INDEX IF NOT EXISTS idx_solutions_category   ON solutions(category);
CREATE INDEX IF NOT EXISTS idx_solutions_created_at ON solutions(created_at DESC);

ALTER TABLE solutions ENABLE ROW LEVEL SECURITY;

-- Nettoyage des anciennes règles
DROP POLICY IF EXISTS "public_read"        ON solutions;
DROP POLICY IF EXISTS "public_write"       ON solutions;
DROP POLICY IF EXISTS "Lecture publique"   ON solutions;
DROP POLICY IF EXISTS "Ecriture publique"  ON solutions;
DROP POLICY IF EXISTS "read_all"           ON solutions;
DROP POLICY IF EXISTS "insert_all"         ON solutions;
DROP POLICY IF EXISTS "update_admin_only"  ON solutions;
DROP POLICY IF EXISTS "delete_admin_only"  ON solutions;

-- Tout le monde : lire + ajouter
CREATE POLICY "read_all"   ON solutions FOR SELECT USING (true);
CREATE POLICY "insert_all" ON solutions FOR INSERT WITH CHECK (true);

-- Admin seul : modifier + supprimer
CREATE POLICY "update_admin_only" ON solutions FOR UPDATE
  USING      ((auth.jwt() ->> 'email') = 'VOTRE_EMAIL_ADMIN')
  WITH CHECK ((auth.jwt() ->> 'email') = 'VOTRE_EMAIL_ADMIN');

CREATE POLICY "delete_admin_only" ON solutions FOR DELETE
  USING ((auth.jwt() ->> 'email') = 'VOTRE_EMAIL_ADMIN');
