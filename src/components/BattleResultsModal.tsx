import React from 'react';
import { Trophy, Skull, Swords } from 'lucide-react';
import { BattleSummary } from '../data/types';
import { getRarityColor } from '../data/items';
import { RUNES } from '../data/runes';

interface BattleResultsModalProps {
  summary: BattleSummary;
  onContinue: () => void;
  onContinueSiege?: () => void;
}

export const BattleResultsModal: React.FC<BattleResultsModalProps> = ({
  summary,
  onContinue,
  onContinueSiege,
}) => {
  return (
    <div className="fixed inset-0 bg-black/75 z-50 flex items-center justify-center p-4 short:p-1.5">
      <div className="parchment-panel w-full max-w-xl max-h-[88dvh] flex flex-col overflow-hidden">
        <div
          className={`px-6 py-4 border-b border-[#8c704a] flex items-center gap-3 ${
            summary.victory ? 'bg-[#d8c18b]' : 'bg-[#ccb0a4]'
          }`}
        >
          {summary.victory ? (
            <Trophy className="w-7 h-7 text-[#9e6e18]" />
          ) : (
            <Skull className="w-7 h-7 text-[#8c2222]" />
          )}
          <div>
            <h2 className="text-2xl font-bold" style={{ fontFamily: 'var(--font-display)' }}>
              {summary.victory ? 'Victory!' : summary.livesLeft === 0 ? 'Your Campaign Is Over' : 'Defeated'}
            </h2>
            <div className="text-xs text-[#4a3824]">
              {summary.battleTitle} · {summary.durationSec}s
              {summary.isSandbox ? ' · Sandbox Mode' : ''}
            </div>
          </div>
        </div>

        <div className="p-6 overflow-y-auto space-y-4 text-xs">
          {summary.livesLeft !== undefined && (
            <div className="border-2 border-[#9f2b1c] bg-[#ecc9b8] p-3 text-sm font-bold text-[#6d1a10]">
              {summary.livesLeft === 0
                ? 'That was your last life. This campaign and all of its saves are gone.'
                : `You lost a life. ${summary.livesLeft === 1 ? 'Only 1 is' : `${summary.livesLeft} are`} left.`}
            </div>
          )}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center font-mono">
            <div className="parchment-inset p-2.5">
              <div className="text-[#694c2c]">Foes Slain</div>
              <div className="text-lg font-bold text-[#9f2b1c]">{summary.enemiesDefeated}</div>
            </div>
            <div className="parchment-inset p-2.5">
              <div className="text-[#694c2c]">Hero Kills</div>
              <div className="text-lg font-bold">{summary.heroKills}</div>
            </div>
            <div className="parchment-inset p-2.5">
              <div className="text-[#694c2c]">Allies Kept</div>
              <div className="text-lg font-bold text-[#2e7d47]">{summary.alliesSurviving}</div>
            </div>
            <div className="parchment-inset p-2.5">
              <div className="text-[#694c2c]">Allies Lost</div>
              <div className="text-lg font-bold text-[#7a2020]">{summary.alliesLost}</div>
            </div>
          </div>

          {!summary.isSandbox && (
            <div className="parchment-inset p-3 space-y-1 font-mono">
              <div className="font-bold text-sm" style={{ fontFamily: 'var(--font-display)' }}>
                Rewards Earned
              </div>
              <div>
                Gold: <strong>{summary.goldEarned >= 0 ? '+' : ''}{summary.goldEarned.toLocaleString()}g</strong> · XP: <strong>+{summary.xpEarned.toLocaleString()}</strong> · Iron: <strong>+{summary.ironEarned}</strong>
                {summary.crystalsEarned > 0 ? ` · Crystals: +${summary.crystalsEarned}` : ''}
              </div>
              {summary.levelUps > 0 && (
                <div className="text-[#2e7d47] font-bold">
                  Level Up! (+{summary.levelUps} level{summary.levelUps > 1 ? 's' : ''} — allocate attribute, proficiency &amp; skill points!)
                </div>
              )}
              {summary.settlementConquered && (
                <div className="text-[#9e6e18] font-bold">
                  Settlement Conquered: {summary.settlementConquered}! Its taxes are now yours.
                </div>
              )}
            </div>
          )}

          {summary.loot.length > 0 && (
            <div className="parchment-inset p-3 space-y-1">
              <div className="font-bold" style={{ fontFamily: 'var(--font-display)' }}>Loot Recovered</div>
              <div className="flex flex-wrap gap-2">
                {summary.loot.map((it) => (
                  <span key={it.id} className="font-bold" style={{ color: getRarityColor(it.rarity) }}>
                    {it.name}
                  </span>
                ))}
              </div>
            </div>
          )}

          {summary.runesEarned.length > 0 && (
            <div className="parchment-inset p-3">
              <strong>Runes Found:</strong> {summary.runesEarned.map((r) => RUNES[r]?.name || r).join(', ')}
            </div>
          )}

          {summary.questUpdates.length > 0 && (
            <div className="parchment-inset p-3 space-y-1">
              <div className="font-bold" style={{ fontFamily: 'var(--font-display)' }}>Campaign Updates</div>
              {summary.questUpdates.map((u, i) => (
                <div key={i} className="text-[#2e6b3f]">{u}</div>
              ))}
            </div>
          )}
        </div>

        <div className="px-6 py-4 border-t border-[#8c704a] bg-[#e2d1a9] flex justify-end gap-3">
          {summary.isSiegeContinue && onContinueSiege ? (
            <button onClick={onContinueSiege} className="btn-crimson px-6 py-2.5 text-sm font-bold flex items-center gap-2 cursor-pointer">
              <Swords className="w-4 h-4" />
              Storm Stage {summary.nextSiegeStage}
            </button>
          ) : (
            <button onClick={onContinue} className="btn-gold px-6 py-2.5 text-sm font-bold cursor-pointer">
              {summary.livesLeft === 0 ? 'Return to Title' : 'Continue'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
