import type { RoundResult } from '../types';

type Props = {
  result: RoundResult;
  onPlayAgain: () => void;
  onHome: () => void;
};

export function SummaryScreen({ result, onPlayAgain, onHome }: Props) {
  const correct = result.played.filter((card) => card.result === 'correct').length;
  const passed = result.played.length - correct;

  return (
    <main className="screen summary">
      <header className="summary-head">
        <p className="summary-eyebrow">
          {result.deckName} · {result.duration}s
        </p>
        <p className="score-label">Score</p>
        <p className="score-number">{correct}</p>
        <p className="score-meta">
          {correct} correct · {passed} skipped
        </p>
      </header>

      <div className="summary-list">
        {result.played.map((card, index) => (
          <div key={`${card.text}-${index}`} className={`summary-row ${card.result}`}>
            <span className="dot" aria-hidden="true" />
            <span className="summary-text">{card.text}</span>
          </div>
        ))}
        {result.played.length === 0 ? <p className="summary-empty">No cards this round.</p> : null}
      </div>

      <div className="summary-actions">
        <button type="button" className="btn btn-primary" onClick={onPlayAgain}>
          Play Again
        </button>
        <button type="button" className="btn btn-secondary" onClick={onHome}>
          All Categories
        </button>
      </div>
    </main>
  );
}
