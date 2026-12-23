// Connexion et droits d'accès (décision de Lucas, 23/12/2026).
//
// - Même projet Supabase que coach.lucasfanchon.com : un seul compte pour les deux applis.
// - Le droit d'entrer est écrit dans app_metadata.acces du compte (ex. ["respiration", "justesse"]).
//   Seul un script avec la clé d'administration peut l'écrire : l'élève ne peut pas se l'ajouter.
// - shouldCreateUser: false → une adresse inconnue ne reçoit pas de lien. Les comptes sont créés
//   par la livraison (achat ThriveCart, Cercle), avec _System/scripts/acces_applis.cjs.
// - Sans accès : l'avant-goût reste ouvert (voir AVANT_GOUT), le reste est verrouillé.

import { createClient } from '@supabase/supabase-js';
import { useEffect, useState } from 'react';

const URL = import.meta.env.VITE_SUPABASE_URL;
const ANON = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = URL && ANON
  ? createClient(URL, ANON, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: 'implicit' },
    })
  : null;

export const APPLI = 'respiration';

// Exercices ouverts à tout le monde (avant-goût).
export const AVANT_GOUT = ['respiration-chanteur'];

export function estOuvert(exerciseId, aAcces) {
  return aAcces || AVANT_GOUT.includes(exerciseId);
}

export async function envoyerLien(email) {
  if (!supabase) throw new Error('config');
  const { error } = await supabase.auth.signInWithOtp({
    email: email.trim().toLowerCase(),
    options: { shouldCreateUser: false, emailRedirectTo: window.location.origin },
  });
  if (error) throw error;
}

export async function seDeconnecter() {
  if (supabase) await supabase.auth.signOut();
}

export function useAcces() {
  const [session, setSession] = useState(null);
  const [pret, setPret] = useState(!supabase);

  useEffect(() => {
    if (!supabase) return undefined;
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setPret(true);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => {
      setSession(s);
      setPret(true);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  const acces = session?.user?.app_metadata?.acces;
  const aAcces = Array.isArray(acces) && acces.includes(APPLI);
  return { pret, session, email: session?.user?.email || null, aAcces };
}
