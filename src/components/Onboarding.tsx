type Props = {
  onClose: () => void;
};

export function Onboarding({ onClose }: Props) {
  return (
    <div className="onboarding" role="dialog" aria-modal="true" aria-labelledby="onboarding-title">
      <div className="onboarding-card">
        <p className="onboarding-eyebrow">How to play</p>
        <h2 className="onboarding-title" id="onboarding-title">
          Tilt to answer
        </h2>
        <ol className="onboarding-steps">
          <li>Hold the phone on your forehead, screen facing the other players.</li>
          <li>
            <strong>Tilt down</strong> to score a card as Correct,{' '}
            <strong>tilt up</strong> to Skip it.
          </li>
          <li>Level the phone again to score the next word.</li>
        </ol>
        <button type="button" className="btn btn-primary" onClick={onClose} autoFocus>
          Got it
        </button>
      </div>
    </div>
  );
}
