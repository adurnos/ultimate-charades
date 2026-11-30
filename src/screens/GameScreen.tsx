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
  onHome: () => void;
};

type Flash = 'correct' | 'pass';

const TRIGGER_Z = 7.8;
const NEUTRAL_Z = 4.5;
const NEUTRAL_HOLD_MS = 150;
const PROMPT_DELAY_MS = 700;
const FLASH_MS = 520;
const WARMUP_MS = 350;
const SIGNAL_WAIT_MS = 2500;

function PauseIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
      <rect x="6.5" y="5" width="4" height="14" rx="2" fill="currentColor" />
      <rect x="13.5" y="5" width="4" height="14" rx="2" fill="currentColor" />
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

function FlagIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M6 21V4" />
      <path d="M6 4h11l-2.2 4L17 12H6z" />
    </svg>
  );
}

function HomeIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M4 11l8-7 8 7" />
      <path d="M6.5 9.5V20h11V9.5" />
    </svg>
  );
}

export function GameScreen({ deck, duration, muted, onEnd, onHome }: Props) {
  const [initialQueue] = useState(() => shuffleFresh(deck.cards, recentForDeck(deck.id)));
  const queueRef = useRef(initialQueue);
  const indexRef = useRef(0);
  const [current, setCurrent] = useState(initialQueue[0] ?? '');
  const currentRef = useRef(current);
  currentRef.current = current;

  const [secondsLeft, setSecondsLeft] = useState(duration);
  const [flash, setFlash] = useState<Flash | null>(null);
  const [flashId, setFlashId] = useState(0);
  const [showRecenter, setShowRecenter] = useState(false);
  const [noSignal, setNoSignal] = useState(false);
  const [paused, setPaused] = useState(false);
  const flashTimeout = useRef<number | undefined>(undefined);
  const warnedSecond = useRef(0);
  const remainingRef = useRef(duration * 1000);

  const playedRef = useRef<PlayedCard[]>([]);
  const endedRef = useRef(false);
  const mutedRef = useRef(muted);
  mutedRef.current = muted;
  const pausedRef = useRef(paused);
  pausedRef.current = paused;
  const onEndRef = useRef(onEnd);
  onEndRef.current = onEnd;

  const finish = useCallback(() => {
    if (endedRef.current) return;
    endedRef.current = true;
    window.clearTimeout(flashTimeout.current);
    setFlash(null);
    setShowRecenter(false);
    setPaused(false);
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
      setFlashId((id) => id + 1);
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
    let last = Date.now();
    const tick = () => {
      const now = Date.now();
      const elapsed = now - last;
      last = now;

      if (!pausedRef.current && !endedRef.current) {
        remainingRef.current = Math.max(0, remainingRef.current - elapsed);
      }

      const left = Math.ceil(remainingRef.current / 1000);
      setSecondsLeft(left);
      if (left > 0 && left <= 5 && warnedSecond.current !== left) {
        warnedSecond.current = left;
        if (!mutedRef.current) playTimeWarning();
      }
      if (remainingRef.current <= 0) finish();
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

      if (pausedRef.current) {
        armed = false;
        needsRecenter = true;
        neutralSince = null;
        recenterAt = performance.now();
        promptShown = false;
        return;
      }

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
      if (z >= TRIGGER_Z) trigger('correct', now);
      else if (z <= -TRIGGER_Z) trigger('pass', now);
    }, 40);

    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => () => window.clearTimeout(flashTimeout.current), []);

  const openPause = () => {
    if (endedRef.current) return;
    window.clearTimeout(flashTimeout.current);
    setFlash(null);
    setShowRecenter(false);
    setPaused(true);
  };

  const minutes = Math.floor(secondsLeft / 60);
  const seconds = String(secondsLeft % 60).padStart(2, '0');

  return (
    <section className="game">
      <div className="game-top">
        <button
          type="button"
          className="game-btn pause-toggle"
          onClick={openPause}
          aria-label="Pause round"
        >
          <PauseIcon />
        </button>
        <span
          className="timer"
          data-low={secondsLeft > 0 && secondsLeft <= 5 ? 'true' : undefined}
          aria-label={`${secondsLeft} seconds remaining`}
        >
          {minutes}:{seconds}
        </span>
        <span />
      </div>

      <div className="game-body">
        <h1
          className="card-title"
          key={current}
          data-long={current.length > 27 ? 'true' : undefined}
          data-xlong={current.length > 34 ? 'true' : undefined}
        >
          {current}
        </h1>
      </div>

      {showRecenter && !paused ? (
        <div className="recenter-layer">
          <p className="recenter">
            <span className="recenter-icon" aria-hidden="true">
              ↺
            </span>
            <span>Back to level</span>
          </p>
        </div>
      ) : null}

      {flash && !paused ? (
        <div
          key={flashId}
          className={`result-flash ${flash}`}
          role="status"
          aria-live="assertive"
        >
          <span className="result-word">{flash === 'correct' ? 'Correct' : 'Skip'}</span>
        </div>
      ) : null}

      {noSignal && !paused ? (
        <p className="no-signal" role="status">
          No tilt detected — check motion access
        </p>
      ) : null}

      {paused ? (
        <div className="pause-layer" role="dialog" aria-modal="true" aria-labelledby="pause-title">
          <div className="pause-card">
            <p className="pause-title" id="pause-title">
              Paused
            </p>
            <button
              type="button"
              className="pause-action pause-resume"
              onClick={() => setPaused(false)}
              autoFocus
            >
              <PlayIcon />
              Resume
            </button>
            <button type="button" className="pause-action" onClick={finish}>
              <FlagIcon />
              End round
            </button>
            <button type="button" className="pause-action" onClick={onHome}>
              <HomeIcon />
              Back to home
            </button>
          </div>
        </div>
      ) : null}
    </section>
  );
}
