/**
 * Client Supabase.
 * Si les variables d'environnement sont absentes, l'app tourne en "mode local"
 * (données dans le localStorage, comme avant) au lieu de planter.
 */
import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const isSupabaseConfigured = Boolean(
  url && anonKey && !url.includes('VOTRE_PROJET') && !anonKey.includes('VOTRE_CLE')
);

export const supabase = isSupabaseConfigured ? createClient(url!, anonKey!) : null;

/** Email admin (optionnel côté UI ; la vraie sécurité est dans les règles RLS SQL). */
export const ADMIN_EMAIL = ((import.meta.env.VITE_ADMIN_EMAIL as string | undefined) ?? '').trim();
