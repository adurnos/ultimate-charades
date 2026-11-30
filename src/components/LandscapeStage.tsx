import type { CSSProperties, ReactNode } from 'react';
import { useViewport } from '../hooks/useViewport';
import type { DeckAccent } from '../lib/palette';

type Props = {
  children: ReactNode;
  accent?: DeckAccent;
};

type EdgeInsets = {
  top: string;
  right: string;
  bottom: string;
  left: string;
};

const NATURAL: EdgeInsets = {
  top: 'env(safe-area-inset-top, 0px)',
  right: 'env(safe-area-inset-right, 0px)',
  bottom: 'env(safe-area-inset-bottom, 0px)',
  left: 'env(safe-area-inset-left, 0px)',
};

// A clockwise rotation puts the content's top edge on the phone's right edge,
// so the safe-area insets have to rotate with it.
const CLOCKWISE: EdgeInsets = {
  top: NATURAL.right,
  right: NATURAL.bottom,
  bottom: NATURAL.left,
  left: NATURAL.top,
};

const COUNTER_CLOCKWISE: EdgeInsets = {
  top: NATURAL.left,
  right: NATURAL.top,
  bottom: NATURAL.right,
  left: NATURAL.bottom,
};

export function LandscapeStage({ children, accent }: Props) {
  const { width, height } = useViewport();
  const portrait = height > width;
  const angle =
    typeof window === 'undefined' ? 0 : (window.screen.orientation?.angle ?? 0);

  const rotation = portrait ? (angle === 180 ? -90 : 90) : 0;
  const insets = rotation === 90 ? CLOCKWISE : rotation === -90 ? COUNTER_CLOCKWISE : NATURAL;

  const style = {
    width: portrait ? height : width,
    height: portrait ? width : height,
    transform: `translate(-50%, -50%)${rotation ? ` rotate(${rotation}deg)` : ''}`,
    '--pad-top': `max(22px, ${insets.top})`,
    '--pad-right': `max(30px, ${insets.right})`,
    '--pad-bottom': `max(22px, ${insets.bottom})`,
    '--pad-left': `max(30px, ${insets.left})`,
    '--deck-bg': accent?.bg,
    '--deck-ink': accent?.ink,
    '--deck-accent': accent?.border,
  } as CSSProperties;

  return (
    <main className="stage">
      <div className="frame" style={style}>
        {children}
      </div>
    </main>
  );
}
