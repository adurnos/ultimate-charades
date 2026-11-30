export function shuffle(cards: string[]): string[] {
  const next = [...cards];
  for (let i = next.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [next[i], next[j]] = [next[j], next[i]];
  }
  return next;
}

export function shuffleFresh(cards: string[], recent: readonly string[]): string[] {
  const next = shuffle(cards);
  if (recent.length === 0) return next;

  const seen = new Set(recent);
  const fresh: string[] = [];
  const played: string[] = [];
  for (const card of next) {
    (seen.has(card) ? played : fresh).push(card);
  }
  return [...fresh, ...played];
}

export function reshuffle(cards: string[], avoid?: string): string[] {
  const next = shuffle(cards);
  if (avoid && next.length > 1 && next[0] === avoid) {
    [next[0], next[1]] = [next[1], next[0]];
  }
  return next;
}
