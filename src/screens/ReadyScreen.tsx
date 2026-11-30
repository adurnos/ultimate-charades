import { useEffect, useRef, useState } from 'react';
import { playCountdownStep } from '../lib/audio';
import type { Deck } from '../data/decks';
import type { MotionStatus } from '../types';

type Props = {
  deck: Deck;
  motion: MotionStatus;
  muted: boolean;
  onDone: () => void;
  onCancel: () => void;
};

export function ReadyScreen({ deck, motion, muted, onDone, onCancel }: Props) {
  const [count, setCount] = useState(3);
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;
  const mutedRef = useRef(muted);
  mutedRef.current = muted;

  const blocked = motion === 'denied' || motion === 'unsupported';

  useEffect(() => {
    if (blocked) return;
    if (!mutedRef.current) playCountdownStep(3);

    const toTwo = window.setTimeout(() => {
      setCount(2);
      if (!mutedRef.current) playCountdownStep(2);
    }, 850);
    const toOne = window.setTimeout(() => {
      setCount(1);
      if (!mutedRef.current) playCountdownStep(1);
    }, 1700);
    const go = window.setTimeout(() => onDoneRef.current(), 2650);

    return () => {
      window.clearTimeout(toTwo);
      window.clearTimeout(toOne);
      window.clearTimeout(go);
    };
  }, [blocked]);

  return (
    <section className="ready">
      {blocked ? (
        <>
          <h2 className="ready-blocked-title">
            {motion === 'denied' ? 'Motion access is off' : 'Tilt needs a phone'}
          </h2>
          <p className="ready-blocked-body">
            {motion === 'denied'
              ? 'This game is tilt-only. Allow motion access for this site in your browser settings, then try again.'
              : 'Open this game on a phone with motion sensors to play with tilt.'}
          </p>
          <div className="ready-blocked-actions">
            <button type="button" className="btn btn-secondary" onClick={onCancel}>
              Back to categories
            </button>
          </div>
        </>
      ) : (
        <>
          <div className="count" key={count} aria-hidden="true">
            {count}
          </div>
          <p className="sr-only" role="status">
            Starting in {count} for {deck.name}
          </p>
        </>
      )}
    </section>
  );
}
