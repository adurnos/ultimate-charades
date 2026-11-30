import decksJson from './decks.json';

export type Deck = {
  id: string;
  name: string;
  cards: string[];
};

export const decks: readonly Deck[] = decksJson;
