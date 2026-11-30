import { useEffect, useState } from 'react';
import { decks, type Deck } from './data/decks';
import { HomeScreen } from './screens/HomeScreen';
import { DeckScreen } from './screens/DeckScreen';
import { ReadyScreen } from './screens/ReadyScreen';
import { GameScreen } from './screens/GameScreen';
import { SummaryScreen } from './screens/SummaryScreen';
import { LandscapeStage } from './components/LandscapeStage';
import { Onboarding } from './components/Onboarding';
import { deckAccent } from './lib/palette';
import { unlockAudio } from './lib/audio';
import { DEFAULT_DURATION } from './lib/round';
import {
  requestMotionPermission,
  resetMotion,
  startMotion,
  stopMotion,
} from './lib/motion';
import type { MotionStatus, PlayedCard, RoundResult } from './types';

type Phase = 'home' | 'deck' | 'ready' | 'play' | 'summary';

const HELP_KEY = 'ultimate-charades.onboarded';

function needsOnboarding(): boolean {
  try {
    return window.localStorage.getItem(HELP_KEY) !== '1';
  } catch {
    return false;
  }
}

export default function App() {
  const [phase, setPhase] = useState<Phase>('home');
  const [duration, setDuration] = useState<number>(DEFAULT_DURATION);
  const [muted, setMuted] = useState(false);
  const [deck, setDeck] = useState<Deck>(decks[0]);
  const [round, setRound] = useState(0);
  const [motion, setMotion] = useState<MotionStatus>('unknown');
  const [result, setResult] = useState<RoundResult | null>(null);
  const [help, setHelp] = useState(needsOnboarding);

  useEffect(() => {
    startMotion();
    return () => stopMotion();
  }, []);

  const openDeck = (nextDeck: Deck) => {
    if (nextDeck.cards.length === 0) return;
    setDeck(nextDeck);
    setPhase('deck');
  };

  const beginRound = async (nextDeck: Deck) => {
    if (nextDeck.cards.length === 0) return;

    unlockAudio();
    startMotion();
    resetMotion();

    setDeck(nextDeck);
    setResult(null);
    setRound((value) => value + 1);

    // Wait for the iOS motion prompt before the countdown starts, otherwise
    // the round can run while the permission sheet is still open.
    let status: MotionStatus;
    try {
      status = await requestMotionPermission();
    } catch {
      status = 'denied';
    }

    setMotion(status);
    if (status === 'granted') startMotion();
    setPhase('ready');
  };

  const handleEnd = (played: PlayedCard[]) => {
    setResult({ deckName: deck.name, duration, played });
    setPhase('summary');
  };

  const reset = () => {
    resetMotion();
    setPhase('home');
  };

  const closeHelp = () => {
    try {
      window.localStorage.setItem(HELP_KEY, '1');
    } catch {
      // Storage can be unavailable in private modes; the dialog still closes.
    }
    setHelp(false);
  };

  if (phase === 'ready' || phase === 'play') {
    return (
      <LandscapeStage accent={deckAccent(deck.id)}>
        {phase === 'ready' ? (
          <ReadyScreen
            key={`ready-${round}`}
            deck={deck}
            motion={motion}
            muted={muted}
            onDone={() => setPhase('play')}
            onCancel={reset}
          />
        ) : (
          <GameScreen
            key={`game-${round}`}
            deck={deck}
            duration={duration}
            muted={muted}
            onEnd={handleEnd}
            onHome={reset}
          />
        )}
      </LandscapeStage>
    );
  }

  if (phase === 'summary' && result) {
    return (
      <SummaryScreen result={result} onPlayAgain={() => beginRound(deck)} onHome={reset} />
    );
  }

  if (phase === 'deck') {
    return (
      <DeckScreen
        deck={deck}
        duration={duration}
        onDuration={setDuration}
        onStart={() => beginRound(deck)}
        onBack={reset}
      />
    );
  }

  return (
    <>
      <HomeScreen
        decks={decks}
        muted={muted}
        onToggleMuted={() => setMuted((value) => !value)}
        onHelp={() => setHelp(true)}
        onPick={openDeck}
      />
      {help ? <Onboarding onClose={closeHelp} /> : null}
    </>
  );
}
