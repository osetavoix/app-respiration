import { useState } from 'react';
import WelcomeScreen from './components/WelcomeScreen.jsx';
import ExerciseList from './components/ExerciseList.jsx';
import SessionScreen from './components/SessionScreen.jsx';
import MeditationVideoScreen from './components/MeditationVideoScreen.jsx';
import StatsPanel from './components/StatsPanel.jsx';
import NotificationButton from './components/NotificationButton.jsx';
import { useSessionTracking } from './hooks/useSessionTracking.js';
import AccesPanel from './components/AccesPanel.jsx';
import { useAcces, estOuvert } from './lib/acces.js';

export default function App() {
  const [category, setCategory] = useState(null);
  const [exercise, setExercise] = useState(null);
  const [showStats, setShowStats] = useState(false);
  const { stats, recordSession } = useSessionTracking();
  const { email, aAcces } = useAcces();
  const [showAcces, setShowAcces] = useState(false);

  // Un exercice verrouillé ouvre le panneau d'accès au lieu de démarrer.
  function choisir(ex) {
    if (estOuvert(ex.id, aAcces)) setExercise(ex);
    else setShowAcces(true);
  }

  function handleSessionEnd({ exerciseId, durationSec, completed }) {
    if (durationSec < 10) {
      // Trop court pour être loggé (annulation immédiate).
      // On reste sur la fiche, l'utilisateur peut juste relancer ou faire ← Retour.
      return;
    }
    recordSession({ exerciseId, durationSec, completed });
    // On NE quitte PAS l'écran de l'exercice : l'utilisateur peut changer
    // de rythme / durée et relancer immédiatement, ou cliquer ← Retour
    // pour revenir au menu de la catégorie.
  }

  if (exercise) {
    if (exercise.youtubeId) {
      return (
        <MeditationVideoScreen
          meditation={exercise}
          onExit={() => setExercise(null)}
        />
      );
    }
    return (
      <SessionScreen
        exercise={exercise}
        onExit={() => setExercise(null)}
        onSessionEnd={handleSessionEnd}
      />
    );
  }

  return (
    <div className="min-h-screen bg-night text-cream">
      <div className="fixed right-5 top-5 z-40 flex gap-2">
        <button
          type="button"
          onClick={() => setShowAcces(true)}
          className="rounded-full bg-night-light/70 px-4 py-3 text-sm text-cream/80 transition hover:bg-night-light"
          title={email ? 'Mon compte' : 'Me connecter'}
        >
          {email ? '👤' : 'Me connecter'}
        </button>
        <NotificationButton />
        <button
          type="button"
          onClick={() => setShowStats(true)}
          className="rounded-full bg-night-light/70 p-3 text-cream/80 transition hover:bg-night-light"
          title="Voir mes stats"
        >
          📊
        </button>
      </div>

      {category ? (
        <ExerciseList
          category={category}
          onSelect={choisir}
          aAcces={aAcces}
          onBack={() => setCategory(null)}
        />
      ) : (
        <WelcomeScreen
          onSelectCategory={setCategory}
          todaySec={stats.todaySec}
          streak={stats.streak}
        />
      )}

      {showAcces && (
        <AccesPanel email={email} aAcces={aAcces} onClose={() => setShowAcces(false)} />
      )}

      {showStats && (
        <StatsPanel stats={stats} onClose={() => setShowStats(false)} />
      )}
    </div>
  );
}
