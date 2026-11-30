import { useCallback, useEffect, useRef, useState } from 'react';
import type { Deck } from '../data/decks';
import type { PlayedCard } from '../types';
import {
  playCorrect,
  playPass,
  playRoundEnd,
  playTimeWarning,
} from '../lib/audio';
import { getTiltZ } from '../lib/motion';
import { reshuffle, shuffleFresh } from '../lib/shuffle';
import { notePlayed, recentForDeck } from '../lib/session';

type Props = {
  deck: Deck;
  duration: number;
  muted: boolean;
  onEnd: (played: PlayedCard[]) => void;
};

type Flash = 'correct' | 'pass';

const TRIGGER_Z = 7.8;
const NEUTRAL_Z = 4.5;
const NEUTRAL_HOLD_MS = 150;
const PROMPT_DELAY_MS = 700;
const FLASH_MS = 520;
const WARMUP_MS = 350;
const SIGNAL_WAIT_MS = 2500;

export function GameScreen({ deck, duration, muted, onEnd }: Props) {
  const [initialQueue] = useState(() => shuffleFresh(deck.cards, recentForDeck(deck.id)));
  const queueRef = useRef(initialQueue);
  const indexRef = useRef(0);
  const [current, setCurrent] = useState(initialQueue[0] ?? '');
  const currentRef = useRef(current);
  currentRef.current = current;

  const [secondsLeft, setSecondsLeft] = useState(duration);
  const [flash, setFlash] = useState<Flash | null>(null);
  const [showRecenter, setShowRecenter] = useState(false);
  const [noSignal, setNoSignal] = useState(false);
  const flashTimeout = useRef<number | undefined>(undefined);
  const warnedSecond = useRef(0);

  const playedRef = useRef<PlayedCard[]>([]);
  const endedRef = useRef(false);
  const mutedRef = useRef(muted);
  mutedRef.current = muted;
  const onEndRef = useRef(onEnd);
  onEndRef.current = onEnd;

  const finish = useCallback(() => {
    if (endedRef.current) return;
    endedRef.current = true;
    window.clearTimeout(flashTimeout.current);
    setFlash(null);
    setShowRecenter(false);
    if (!mutedRef.current) playRoundEnd();
    onEndRef.current(playedRef.current);
  }, []);

  const register = useCallback(
    (result: Flash) => {
      if (endedRef.current) return;
      const text = currentRef.current;
      if (!text) return;

      playedRef.current.push({ text, result });
      notePlayed(deck.id, text);
      if (!mutedRef.current) {
        if (result === 'correct') playCorrect();
        else playPass();
      }

      setFlash(result);
      window.clearTimeout(flashTimeout.current);
      flashTimeout.current = window.setTimeout(() => setFlash(null), FLASH_MS);

      let nextIndex = indexRef.current + 1;
      if (nextIndex >= queueRef.current.length) {
        queueRef.current = reshuffle(deck.cards, text);
        nextIndex = 0;
      }
      indexRef.current = nextIndex;
      const next = queueRef.current[nextIndex] ?? '';
      currentRef.current = next;
      setCurrent(next);
    },
    [deck.cards, deck.id],
  );

  const registerRef = useRef(register);
  registerRef.current = register;

  useEffect(() => {
    const endAt = Date.now() + duration * 1000;
    const tick = () => {
      const left = Math.max(0, Math.ceil((endAt - Date.now()) / 1000));
      setSecondsLeft(left);
      if (left > 0 && left <= 5 && warnedSecond.current !== left) {
        warnedSecond.current = left;
        if (!mutedRef.current) playTimeWarning();
      }
      if (left <= 0) finish();
    };

    tick();
    const timer = window.setInterval(tick, 150);
    return () => window.clearInterval(timer);
  }, [duration, finish]);

  useEffect(() => {
    let armed = false;
    let neutralSince: number | null = null;
    let needsRecenter = false;
    let recenterAt = 0;
    let promptShown = false;
    let signalWarned = false;
    const startedAt = performance.now();

    const trigger = (result: Flash, now: number) => {
      armed = false;
      needsRecenter = true;
      neutralSince = null;
      recenterAt = now;
      promptShown = false;
      setShowRecenter(false);
      registerRef.current(result);
    };

    const timer = window.setInterval(() => {
      if (endedRef.current) return;
      const now = performance.now();
      const z = getTiltZ();

      if (z == null) {
        if (!signalWarned && now - startedAt >= SIGNAL_WAIT_MS) {
          signalWarned = true;
          setNoSignal(true);
        }
        return;
      }
      if (signalWarned) {
        signalWarned = false;
        setNoSignal(false);
      }

      if (now - startedAt < WARMUP_MS) return;

      const neutral = Math.abs(z) < NEUTRAL_Z;

      if (needsRecenter) {
        if (neutral) {
          if (neutralSince == null) neutralSince = now;
          else if (now - neutralSince >= NEUTRAL_HOLD_MS) {
            needsRecenter = false;
            neutralSince = null;
            promptShown = false;
            armed = true;
            setShowRecenter(false);
          }
        } else {
          neutralSince = null;
        }

        if (needsRecenter && !promptShown && now - recenterAt >= PROMPT_DELAY_MS) {
          promptShown = true;
          setShowRecenter(true);
        }
        return;
      }

      if (!armed) {
        if (neutral) {
          if (neutralSince == null) neutralSince = now;
          else if (now - neutralSince >= NEUTRAL_HOLD_MS) {
            armed = true;
            neutralSince = null;
          }
        } else {
          neutralSince = null;
        }
        return;
      }

      // Screen pitched toward the floor means "tilt down" (Correct);
      // toward the ceiling means "tilt up" (Skip).
      if (z <= -TRIGGER_Z) trigger('correct', now);
      else if (z >= TRIGGER_Z) trigger('pass', now);
    }, 40);

    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => () => window.clearTimeout(flashTimeout.current), []);

  const minutes = Math.floor(secondsLeft / 60);
  const seconds = String(secondsLeft % 60).padStart(2, '0');

  return (
    <section className="game">
      <div className="game-top">
        <button type="button" className="game-btn" onClick={finish} aria-label="End round">
          End
        </button>
        <span className="timer" aria-label={`${secondsLeft} seconds remaining`}>
          {minutes}:{seconds}
        </span>
        <span />
      </div>

      <div className="game-body">
        <h1
          className="card-title"
          key={current}
          data-long={current.length > 27 ? 'true' : undefined}
        >
          {current}
        </h1>
      </div>

      <div className="game-hints" aria-live="polite">
        {showRecenter ? <p className="recenter">Tilt back to level</p> : null}
        {flash ? (
          <span className={`flash-badge ${flash}`}>{flash === 'correct' ? 'Correct' : 'Skip'}</span>
        ) : null}
      </div>

      {noSignal ? (
        <p className="no-signal" role="status">
          No tilt detected — check motion access
        </p>
      ) : null}
    </section>
  );
}
