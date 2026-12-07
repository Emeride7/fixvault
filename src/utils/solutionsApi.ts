/**
 * Accès aux données `solutions`.
 * - Supabase configuré  → lecture/écriture en base.
 * - Sinon               → fonctions "locales" (App.tsx persiste dans localStorage).
 * Les droits (qui peut modifier/supprimer) sont appliqués côté serveur par les règles RLS.
 */
import { Solution } from '../types/fixvault';
import { isSupabaseConfigured, supabase } from './supabase';

export type SolutionPayload = Omit<Solution, 'id' | 'created_at'>;

const TABLE = 'solutions';
const CACHE_KEY = 'fixvault_cache_v3';

/** Normalise une ligne SQL (colonnes nullables) vers le type Solution. */
function fromRow(row: Record<string, unknown>): Solution {
  return {
    id: String(row.id),
    title: String(row.title ?? ''),
    category: String(row.category ?? 'Windows'),
    problem: String(row.problem ?? ''),
    solution: String(row.solution ?? ''),
    commands: Array.isArray(row.commands) ? (row.commands as string[]) : [],
    tags: Array.isArray(row.tags) ? (row.tags as string[]) : [],
    created_at: String(row.created_at ?? new Date().toISOString()),
    updated_at: row.updated_at ? String(row.updated_at) : undefined,
  };
}

/** Colonnes envoyées à la base (pas d'id ni created_at : gérés par Postgres). */
function toRow(p: SolutionPayload) {
  return {
    title: p.title,
    category: p.category,
    problem: p.problem,
    solution: p.solution,
    commands: p.commands,
    tags: p.tags,
  };
}

/* ── Cache local (affichage instantané + hors-ligne PWA) ── */
export function loadCachedSolutions(): Solution[] {
  try {
    const parsed = JSON.parse(localStorage.getItem(CACHE_KEY) ?? '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}
export function saveCachedSolutions(list: Solution[]): void {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(list));
  } catch {
    /* quota dépassé : on ignore */
  }
}

/* ── Lecture ── */
export async function fetchSolutions(): Promise<Solution[]> {
  const { data, error } = await supabase!
    .from(TABLE)
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []).map(fromRow);
}

/* ── Création (ouverte à tous) ── */
export async function createSolution(payload: SolutionPayload): Promise<Solution> {
  if (!isSupabaseConfigured) {
    return { ...payload, id: crypto.randomUUID(), created_at: new Date().toISOString() };
  }
  const { data, error } = await supabase!.from(TABLE).insert(toRow(payload)).select().single();
  if (error) throw new Error(error.message);
  return fromRow(data);
}

export async function createMany(payloads: SolutionPayload[]): Promise<Solution[]> {
  if (!isSupabaseConfigured) {
    return payloads.map((p) => ({
      ...p,
      id: crypto.randomUUID(),
      created_at: new Date().toISOString(),
    }));
  }
  const { data, error } = await supabase!.from(TABLE).insert(payloads.map(toRow)).select();
  if (error) throw new Error(error.message);
  return (data ?? []).map(fromRow);
}

/** Réinsère une fiche supprimée avec son id d'origine (bouton "Annuler"). */
export async function restoreSolution(sol: Solution): Promise<void> {
  if (!isSupabaseConfigured) return;
  const { error } = await supabase!
    .from(TABLE)
    .insert({ id: sol.id, ...toRow(sol), created_at: sol.created_at });
  if (error) throw new Error(error.message);
}

/* ── Modification (admin uniquement, imposé par RLS) ── */
export async function updateSolution(id: string, payload: SolutionPayload): Promise<Partial<Solution>> {
  const updated_at = new Date().toISOString();
  if (!isSupabaseConfigured) return { ...payload, updated_at };
  const { data, error } = await supabase!
    .from(TABLE)
    .update({ ...toRow(payload), updated_at })
    .eq('id', id)
    .select()
    .single();
  // RLS qui refuse = 0 ligne modifiée → PostgREST renvoie une erreur "0 rows"
  if (error) throw new Error('Modification refusée : droits administrateur requis.');
  return fromRow(data);
}

/* ── Suppression (admin uniquement, imposé par RLS) ── */
export async function removeSolution(id: string): Promise<void> {
  if (!isSupabaseConfigured) return;
  const { data, error } = await supabase!.from(TABLE).delete().eq('id', id).select('id');
  if (error) throw new Error(error.message);
  // RLS qui refuse ne renvoie PAS d'erreur : on vérifie qu'une ligne a bien disparu
  if (!data || data.length === 0) {
    throw new Error('Suppression refusée : droits administrateur requis.');
  }
}
