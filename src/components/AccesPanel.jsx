import { useState } from 'react';
import { envoyerLien, seDeconnecter } from '../lib/acces.js';

// Panneau d'accès : se connecter par lien mail, ou voir pourquoi on n'a pas accès.
export default function AccesPanel({ email, aAcces, onClose }) {
  const [saisie, setSaisie] = useState('');
  const [etat, setEtat] = useState('idle'); // idle | envoi | envoye | erreur
  const [message, setMessage] = useState('');

  async function envoyer(e) {
    e.preventDefault();
    if (!saisie.includes('@')) {
      setEtat('erreur');
      setMessage('Écris ton adresse mail complète.');
      return;
    }
    setEtat('envoi');
    try {
      await envoyerLien(saisie);
      setEtat('envoye');
    } catch (err) {
      setEtat('erreur');
      const txt = String(err?.message || '');
      setMessage(
        /signups? not allowed|not found|otp_disabled/i.test(txt)
          ? "Cette adresse n'a pas encore accès à l'appli. Utilise l'adresse de ton achat, ou écris à Lucas."
          : "Le lien n'a pas pu partir. Réessaie dans une minute.",
      );
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-4 sm:items-center" onClick={onClose}>
      <div
        className="w-full max-w-md rounded-3xl bg-night-light p-6 text-cream shadow-2xl"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
      >
        {email ? (
          <>
            <h2 className="text-2xl font-light">Ton compte</h2>
            <p className="mt-3 text-base text-cream/80">Connecté(e) avec {email}.</p>
            {!aAcces && (
              <p className="mt-3 text-base text-cream/80">
                Cette adresse n'a pas encore l'appli complète. Tu as un exercice de respiration offert.
                Cette section est incluse dans le Groupe Ose Ta Voix, l'abonnement au Cercle et le pack « Les 3 essentiels du chant ».
              </p>
            )}
            {!aAcces && (
              <a
                href="https://lucasfanchon.com/formations/groupe-ose-ta-voix/"
                target="_blank"
                rel="noopener"
                className="mt-5 block w-full rounded-full bg-amber-400 px-4 py-3 text-center text-base font-medium text-night hover:bg-amber-300"
              >
                Découvrir le Groupe Ose Ta Voix
              </a>
            )}
            <button
              type="button"
              onClick={async () => { await seDeconnecter(); onClose(); }}
              className="mt-6 w-full rounded-full bg-night px-4 py-3 text-base text-cream/90 hover:bg-night/70"
            >
              Me déconnecter
            </button>
          </>
        ) : etat === 'envoye' ? (
          <>
            <h2 className="text-2xl font-light">Regarde tes mails</h2>
            <p className="mt-3 text-base text-cream/80">
              Je t'ai envoyé un lien. Ouvre-le sur cet appareil : tu reviens ici, connecté(e).
            </p>
          </>
        ) : (
          <form onSubmit={envoyer}>
            <h2 className="text-2xl font-light">Entrer dans l'appli complète</h2>
            <p className="mt-3 text-base text-cream/80">
              Écris l'adresse mail de ton achat ou de ton inscription au Cercle. Tu reçois un lien pour entrer, sans mot de passe.
            </p>
            <input
              type="email"
              inputMode="email"
              autoComplete="email"
              value={saisie}
              onChange={(e) => setSaisie(e.target.value)}
              placeholder="ton@adresse.fr"
              className="mt-5 w-full rounded-2xl bg-night px-4 py-3 text-base text-cream placeholder:text-cream/40 outline-none focus:ring-2 focus:ring-amber-300/60"
            />
            {etat === 'erreur' && <p className="mt-3 text-base text-rose-300">{message}</p>}
            <button
              type="submit"
              disabled={etat === 'envoi'}
              className="mt-5 w-full rounded-full bg-amber-400 px-4 py-3 text-base font-medium text-night hover:bg-amber-300 disabled:opacity-60"
            >
              {etat === 'envoi' ? 'Envoi…' : 'Recevoir mon lien'}
            </button>
          </form>
        )}
        <button type="button" onClick={onClose} className="mt-4 w-full py-2 text-base text-cream/60 hover:text-cream">
          Fermer
        </button>
      </div>
    </div>
  );
}
