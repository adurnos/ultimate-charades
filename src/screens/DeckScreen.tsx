import type { CSSProperties } from 'react';
import type { Deck } from '../data/decks';
import { deckAccent } from '../lib/palette';
import {
  MAX_DURATION,
  MIN_DURATION,
  DURATION_STEP,
  clampDuration,
  formatDuration,
} from '../lib/round';

type Props = {
  deck: Deck;
  duration: number;
  onDuration: (seconds: number) => void;
  onStart: () => void;
  onBack: () => void;
};

function BackIcon() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M15 5l-7 7 7 7" />
    </svg>
  );
}

function PlayIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M8 5.2v13.6L19 12z" fill="currentColor" />
    </svg>
  );
}

export function DeckScreen({ deck, duration, onDuration, onStart, onBack }: Props) {
  const accent = deckAccent(deck.id);
  const fill = ((duration - MIN_DURATION) / (MAX_DURATION - MIN_DURATION)) * 100;
  const style = {
    '--card-bg': accent.bg,
    '--card-ink': accent.ink,
    '--card-accent': accent.border,
    '--card-glow': accent.glow,
  } as CSSProperties;

  return (
    <main className="screen deck-setup" style={style}>
      <header className="setup-head">
        <button
          type="button"
          className="icon-btn"
          aria-label="Back to categories"
          onClick={onBack}
        >
          <BackIcon />
        </button>
      </header>

      <section className="setup-hero">
        <h1 className="setup-name">{deck.name}</h1>
        <p className="setup-count">{deck.cards.length} cards</p>
      </section>

      <div className="setup-controls">
        <div className="round-control">
          <div className="round-head">
            <span className="round-label">Round time</span>
            <span className="round-value">{formatDuration(duration)}</span>
          </div>
          <input
            className="duration-slider"
            type="range"
            min={MIN_DURATION}
            max={MAX_DURATION}
            step={DURATION_STEP}
            value={duration}
            onChange={(event) => onDuration(clampDuration(Number(event.target.value)))}
            aria-label="Round length"
            aria-valuetext={formatDuration(duration)}
            style={{ '--fill': `${fill}%` } as CSSProperties}
          />
        </div>

        <button type="button" className="btn btn-primary setup-play" onClick={onStart}>
          <PlayIcon />
          Play
        </button>
      </div>
    </main>
  );
}
