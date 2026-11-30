export type DeckAccent = {
  /** CSS `background` value — a two-stop gradient, fully opaque. */
  bg: string;
  ink: string;
  border: string;
  glow: string;
};

function deck(
  from: string,
  to: string,
  border: string,
  glow: string,
): DeckAccent {
  return {
    bg: `linear-gradient(150deg, ${from} 0%, ${to} 100%)`,
    ink: '#FFFFFF',
    border,
    glow,
  };
}

/**
 * Every deck gets its own vivid gradient. White text sits on top and the
 * lighter stop of each gradient still measures 4.6:1 or better against it.
 */
export const DECK_ACCENTS: Record<string, DeckAccent> = {
  movies: deck('#E11D48', '#881337', '#FDA4AF', 'rgba(225, 29, 72, 0.45)'),
  'tv-shows': deck('#2563EB', '#1E3A8A', '#93C5FD', 'rgba(37, 99, 235, 0.4)'),
  celebrities: deck('#DB2777', '#831843', '#F9A8D4', 'rgba(219, 39, 119, 0.4)'),
  books: deck('#A16207', '#713F12', '#FDE047', 'rgba(161, 98, 7, 0.38)'),
  'video-games': deck('#7C3AED', '#4C1D95', '#C4B5FD', 'rgba(124, 58, 237, 0.42)'),
  'fortune-500': deck('#0F766E', '#134E4A', '#5EEAD4', 'rgba(15, 118, 110, 0.4)'),
  animals: deck('#C2410C', '#7C2D12', '#FDBA74', 'rgba(194, 65, 12, 0.4)'),
  actions: deck('#0369A1', '#075985', '#7DD3FC', 'rgba(3, 105, 161, 0.4)'),
  capitals: deck('#4F46E5', '#312E81', '#A5B4FC', 'rgba(79, 70, 229, 0.4)'),
  countries: deck('#4D7C0F', '#365314', '#BEF264', 'rgba(77, 124, 15, 0.4)'),
};

const NEUTRAL: DeckAccent = deck('#334155', '#0F172A', '#CBD5E1', 'rgba(15, 23, 42, 0.4)');

export function deckAccent(id: string): DeckAccent {
  return DECK_ACCENTS[id] ?? NEUTRAL;
}
