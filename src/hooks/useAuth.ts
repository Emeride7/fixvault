import type { Session } from '@supabase/supabase-js';
import { useCallback, useEffect, useState } from 'react';
import { ADMIN_EMAIL, supabase } from '../utils/supabase';

/**
 * Session administrateur Supabase.
 * `isAdmin` ne sert qu'à afficher/masquer les boutons :
 * la sécurité réelle est garantie côté serveur par les règles RLS.
 */
export function useAuth() {
  const [session, setSession] = useState<Session | null>(null);

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: sub } = supabase.auth.onAuthStateChange((_event, s) => setSession(s));
    return () => sub.subscription.unsubscribe();
  }, []);

  const email = session?.user.email ?? null;
  const isAdmin =
    !!session && (!ADMIN_EMAIL || email?.toLowerCase() === ADMIN_EMAIL.toLowerCase());

  const login = useCallback(async (mail: string, password: string) => {
    if (!supabase) throw new Error('Supabase non configuré.');
    const { error } = await supabase.auth.signInWithPassword({ email: mail, password });
    if (error) throw new Error('Identifiants incorrects.');
  }, []);

  const logout = useCallback(async () => {
    await supabase?.auth.signOut();
  }, []);

  return { isAdmin, email, login, logout };
}
