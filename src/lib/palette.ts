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
  singers: deck('#9D174D', '#500724', '#F9A8D4', 'rgba(157, 23, 77, 0.42)'),
  celebrities: deck('#DB2777', '#831843', '#F9A8D4', 'rgba(219, 39, 119, 0.4)'),
  'video-games': deck('#7C3AED', '#4C1D95', '#C4B5FD', 'rgba(124, 58, 237, 0.42)'),
  superheroes: deck('#1E40AF', '#1E1B4B', '#93C5FD', 'rgba(30, 64, 175, 0.42)'),
  'pop-culture': deck('#9333EA', '#581C87', '#D8B4FE', 'rgba(147, 51, 234, 0.4)'),
  sports: deck('#15803D', '#14532D', '#86EFAC', 'rgba(21, 128, 61, 0.4)'),
  'tv-cartoons': deck('#B45309', '#78350F', '#FDE047', 'rgba(180, 83, 9, 0.4)'),
  animals: deck('#C2410C', '#7C2D12', '#FDBA74', 'rgba(194, 65, 12, 0.4)'),
  food: deck('#B91C1C', '#7F1D1D', '#FCA5A5', 'rgba(185, 28, 28, 0.4)'),
  actions: deck('#0369A1', '#075985', '#7DD3FC', 'rgba(3, 105, 161, 0.4)'),
  brands: deck('#A21CAF', '#701A75', '#F0ABFC', 'rgba(162, 28, 175, 0.4)'),
  'car-brands': deck('#1D4ED8', '#172554', '#93C5FD', 'rgba(29, 78, 216, 0.42)'),
  'tech-companies': deck('#0E7490', '#164E63', '#67E8F9', 'rgba(14, 116, 144, 0.4)'),
  'fortune-500': deck('#0F766E', '#134E4A', '#5EEAD4', 'rgba(15, 118, 110, 0.4)'),
  'historical-figures': deck('#57534E', '#1C1917', '#D6D3D1', 'rgba(87, 83, 78, 0.4)'),
  'us-presidents': deck('#0C4A6E', '#082F49', '#7DD3FC', 'rgba(12, 74, 110, 0.4)'),
  books: deck('#A16207', '#713F12', '#FDE047', 'rgba(161, 98, 7, 0.38)'),
  'musical-instruments': deck('#86198F', '#4A044E', '#F0ABFC', 'rgba(134, 25, 143, 0.4)'),
  countries: deck('#4D7C0F', '#365314', '#BEF264', 'rgba(77, 124, 15, 0.4)'),
  capitals: deck('#4F46E5', '#312E81', '#A5B4FC', 'rgba(79, 70, 229, 0.4)'),
  'state-capitals': deck('#3F6212', '#1A2E05', '#BEF264', 'rgba(63, 98, 18, 0.4)'),
};

const NEUTRAL: DeckAccent = deck('#334155', '#0F172A', '#CBD5E1', 'rgba(15, 23, 42, 0.4)');

export function deckAccent(id: string): DeckAccent {
  return DECK_ACCENTS[id] ?? NEUTRAL;
}
