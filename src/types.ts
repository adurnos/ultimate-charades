export type PlayedCard = {
  text: string;
  result: 'correct' | 'pass';
};

export type RoundResult = {
  deckName: string;
  duration: number;
  played: PlayedCard[];
};

export type MotionStatus = 'unknown' | 'granted' | 'denied' | 'unsupported';
