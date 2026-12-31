import React from 'react';
import { Swords, BookOpen, Heart, Shield, Play } from 'lucide-react';
import { FullScreen } from './FullScreen';
import { GAME_ASSETS } from '../game/assets';

const SUPPORT_URL = 'https://ko-fi.com/abishpius';

interface TitleScreenProps {
  hasSaves: boolean;
  onNewGame: () => void;
  onContinue: () => void;
  onOpenLoad: () => void;
  onOpenSandbox: () => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  hasSaves,
  onNewGame,
  onContinue,
  onOpenLoad,
  onOpenSandbox,
}) => {
  return (
    <div className="relative w-full h-full overflow-hidden bg-[#18120e] flex items-center justify-center">
      {/* Full-bleed painterly castle backdrop */}
      <img
        src={GAME_ASSETS.titleBackdrop}
        alt="Iron & Dominion hilltop castle at sunset"
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover object-center"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#140e0a]/90 via-[#1a110b]/45 to-[#140e0a]/55" />

      <div className="relative z-10 max-w-2xl w-full px-6 py-2 max-h-full overflow-y-auto text-center flex flex-col items-center">
        <div className="flex items-center gap-3 text-[#f0cb75] text-sm tracking-[0.22em] mb-3 short:mb-1" style={{ fontFamily: 'var(--font-display)' }}>
          <span className="h-px w-10 bg-[#f0cb75]/60" />
          <span>Six Realms · One Crown</span>
          <span className="h-px w-10 bg-[#f0cb75]/60" />
        </div>

        <h1
          className="text-5xl md:text-6xl short:text-4xl font-extrabold text-[#fff4db] tracking-wide drop-shadow-[0_4px_18px_rgba(0,0,0,0.85)] mb-4 short:mb-1.5"
          style={{ fontFamily: 'var(--font-display)', textWrap: 'balance' }}
        >
          Iron &amp; Dominion
        </h1>

        <p className="text-[#eadbc0] text-base md:text-lg max-w-lg mb-8 leading-relaxed short:text-sm short:max-w-xl short:mb-3 drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)]">
          Raise your banner across six medieval civilizations. Command real-time armies, forge enchanted steel, conquer fortified capitals, and duel legendary champions.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 w-full max-w-md">
          <button
            onClick={onNewGame}
            className="btn-crimson w-full sm:w-auto px-7 py-3 text-sm font-bold flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
          >
            <Swords className="w-4 h-4" />
            New Campaign
          </button>

          {hasSaves && (
            <button
              onClick={onContinue}
              className="btn-gold w-full sm:w-auto px-6 py-3 text-sm font-bold flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Play className="w-4 h-4" />
              Continue
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-4 mt-4 short:gap-2.5 short:mt-3">
          <button
            onClick={onOpenLoad}
            className="btn-medieval px-4 py-2 text-xs font-semibold flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
          >
            <BookOpen className="w-3.5 h-3.5" />
            Load Save
          </button>
          <button
            onClick={onOpenSandbox}
            className="btn-medieval px-4 py-2 text-xs font-semibold flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
          >
            <Shield className="w-3.5 h-3.5" />
            Battle Sandbox
          </button>
          <a
            href={SUPPORT_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-medieval px-4 py-2 text-xs font-semibold flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
          >
            <Heart className="w-3.5 h-3.5" />
            Support the Game
          </a>
          <FullScreen />
        </div>

        <div className="mt-10 text-xs text-[#cbb896]/90 flex pointer-coarse:hidden items-center gap-3 tracking-wide">
          <span>WASD / Arrows Move</span>
          <span>·</span>
          <span>Space / Click Attack</span>
          <span>·</span>
          <span>1–6 Abilities</span>
          <span>·</span>
          <span>Q Block</span>
          <span>·</span>
          <span>E Dodge</span>
        </div>
      </div>
    </div>
  );
};
