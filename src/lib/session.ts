const playedByDeck = new Map<string, string[]>();

const HISTORY_LIMIT = 48;

export function recentForDeck(deckId: string): readonly string[] {
  return playedByDeck.get(deckId) ?? [];
}

export function notePlayed(deckId: string, card: string): void {
  const history = playedByDeck.get(deckId) ?? [];
  const existing = history.indexOf(card);
  if (existing !== -1) history.splice(existing, 1);
  history.push(card);
  if (history.length > HISTORY_LIMIT) history.splice(0, history.length - HISTORY_LIMIT);
  playedByDeck.set(deckId, history);
}
