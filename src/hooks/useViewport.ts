import { useEffect, useState } from 'react';

type Viewport = {
  width: number;
  height: number;
};

function readViewport(): Viewport {
  if (typeof window === 'undefined') return { width: 0, height: 0 };
  return { width: window.innerWidth, height: window.innerHeight };
}

export function useViewport(): Viewport {
  const [viewport, setViewport] = useState<Viewport>(readViewport);

  useEffect(() => {
    let timer: number | undefined;

    const update = () => setViewport(readViewport());
    const updateSoon = () => {
      update();
      window.clearTimeout(timer);
      timer = window.setTimeout(update, 260);
    };

    window.addEventListener('resize', updateSoon);
    window.addEventListener('orientationchange', updateSoon);
    window.visualViewport?.addEventListener('resize', updateSoon);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('resize', updateSoon);
      window.removeEventListener('orientationchange', updateSoon);
      window.visualViewport?.removeEventListener('resize', updateSoon);
    };
  }, []);

  return viewport;
}
