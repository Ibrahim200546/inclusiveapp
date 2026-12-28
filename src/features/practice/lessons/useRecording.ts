import { useEffect, useMemo, useRef } from 'react';
import { createCurriculumPlayback } from '../curriculum/playback';
import type { AudioWindow } from '../audio/types';

/** One recording at a time, released with the screen. The app stops it when the page is hidden. */
export function useRecording() {
  const player = useMemo(() => createCurriculumPlayback(window as AudioWindow), []);
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; player.stop(); };
  }, [player]);
  return useMemo(() => ({
    stop: player.stop,
    /** Resolves to `cancelled` after the screen is gone, so late results change nothing. */
    async play(path: string) {
      const result = await player.play(path);
      return mounted.current ? result : 'cancelled' as const;
    },
  }), [player]);
}
