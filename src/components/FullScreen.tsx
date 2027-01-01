import React from 'react';
import { Maximize, Minimize } from 'lucide-react';
import { IS_EMBEDDED, useMediaQuery, useTouch } from './useTouch';

type LockableOrientation = ScreenOrientation & { lock?: (orientation: 'landscape') => Promise<void> };

async function toggleFullScreen() {
  if (document.fullscreenElement) {
    await document.exitFullscreen();
    return;
  }
  await document.documentElement.requestFullscreen({ navigationUI: 'hide' });
  await (screen.orientation as LockableOrientation).lock?.('landscape');
}

/** Hides the browser's bars on phones. iPhones can only do that from the home screen, so they get a tip instead. */
export const FullScreen: React.FC = () => {
  const touch = useTouch();
  const installed = useMediaQuery('(display-mode: standalone)');
  const full = useMediaQuery('(display-mode: fullscreen)');
  if (!touch || installed) return null;
  if (document.fullscreenEnabled) {
    if (full && !document.fullscreenElement) return null; // opened from the home screen
    return (
      <button
        onClick={() => toggleFullScreen().catch(() => {})}
        className="btn-medieval px-4 py-2 text-xs font-semibold flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
      >
        {full ? <Minimize className="w-3.5 h-3.5" /> : <Maximize className="w-3.5 h-3.5" />}
        {full ? 'Leave Full Screen' : 'Full Screen'}
      </button>
    );
  }
  if (IS_EMBEDDED) return null; // the home screen icon would open the other site
  return (
    <p className="text-xs leading-snug max-w-md">
      For full screen, tap Share, then "Add to Home Screen". Do this before starting a campaign, because saves don't move to the new icon.
    </p>
  );
};
