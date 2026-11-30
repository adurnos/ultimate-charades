import type { CSSProperties } from 'react';
import type { Deck } from '../data/decks';
import { deckAccent } from '../lib/palette';

type Props = {
  decks: readonly Deck[];
  muted: boolean;
  onToggleMuted: () => void;
  onHelp: () => void;
  onPick: (deck: Deck) => void;
};

function SoundIcon({ muted }: { muted: boolean }) {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M4 9.5h3.2L12 5.5v13L7.2 14.5H4z" />
      {muted ? (
        <>
          <path d="M16.2 9.6l4.6 4.8" />
          <path d="M20.8 9.6l-4.6 4.8" />
        </>
      ) : (
        <>
          <path d="M15.8 9.2a4 4 0 010 5.6" />
          <path d="M18.4 6.6a7.6 7.6 0 010 10.8" />
        </>
      )}
    </svg>
  );
}

function HelpIcon() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M9.7 9.4a2.4 2.4 0 114 1.7c-.8.7-1.7 1.2-1.7 2.5" />
      <path d="M12 17.2h.01" />
    </svg>
  );
}

export function HomeScreen({ decks, muted, onToggleMuted, onHelp, onPick }: Props) {
  return (
    <main className="screen home">
      <header className="home-head">
        <div className="home-bar">
          <h1 className="home-title">
            Ultimate <span>Charades</span>
          </h1>
          <div className="head-icons">
            <button
              type="button"
              className="icon-btn"
              aria-label="How to play"
              onClick={onHelp}
            >
              <HelpIcon />
            </button>
            <button
              type="button"
              className="icon-btn"
              aria-label={muted ? 'Turn sound on' : 'Mute sound'}
              aria-pressed={muted}
              onClick={onToggleMuted}
            >
              <SoundIcon muted={muted} />
            </button>
          </div>
        </div>
      </header>

      <div className="category-grid">
        {decks.map((deck, index) => {
          const accent = deckAccent(deck.id);
          const style = {
            '--i': index,
            '--card-bg': accent.bg,
            '--card-ink': accent.ink,
            '--card-accent': accent.border,
            '--card-glow': accent.glow,
          } as CSSProperties;

          return (
            <button
              key={deck.id}
              type="button"
              className="category-card"
              style={style}
              onClick={() => onPick(deck)}
            >
              <span className="category-name">{deck.name}</span>
            </button>
          );
        })}
      </div>
    </main>
  );
}
