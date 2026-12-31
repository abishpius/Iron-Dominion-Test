import React, { useMemo, useState } from 'react';
import { ArrowLeft, Shield, Swords } from 'lucide-react';
import { DifficultyMode, FactionId, HeroAppearance, WorldActivityMode } from '../data/types';
import { FACTIONS, PLAYABLE_FACTIONS } from '../data/factions';
import { HERO_ARCHETYPES } from '../data/characters';
import { SETTLEMENTS } from '../data/settlements';
import { UNITS } from '../data/units';
import { describeDifficulty, DIFFICULTY_LABELS } from '../game/systems/DifficultySystem';
import { describeWorldActivity, WORLD_ACTIVITY_LABELS } from '../game/systems/WorldEventSystem';
import { GAME_ASSETS } from '../game/assets';

interface CharacterCreationProps {
  onBack: () => void;
  onStart: (params: {
    heroName: string;
    archetypeId: string;
    startingSettlementId: string;
    appearance: HeroAppearance;
    difficulty: DifficultyMode;
    worldMode: WorldActivityMode;
  }) => void;
}

const SKIN_TONES = ['#f0cfb3', '#e0b48d', '#c68d60', '#9c6842', '#6e472d'];
const HAIR_COLORS = ['#261a12', '#52341f', '#8c5f2c', '#b89448', '#8a2a1f', '#6b6f75'];

export const CharacterCreation: React.FC<CharacterCreationProps> = ({ onBack, onStart }) => {
  const [faction, setFaction] = useState<FactionId>('aurellian');
  const [archetypeId, setArchetypeId] = useState<string>('knight_commander');
  const [heroName, setHeroName] = useState<string>('Aldric');
  const [gender, setGender] = useState<'male' | 'female'>('male');
  const [skinTone, setSkinTone] = useState<string>(SKIN_TONES[1]);
  const [hairColor, setHairColor] = useState<string>(HAIR_COLORS[1]);
  const [difficulty, setDifficulty] = useState<DifficultyMode>('normal');
  const [worldMode, setWorldMode] = useState<WorldActivityMode>('classic');

  const factionArchetypes = useMemo(
    () => HERO_ARCHETYPES.filter((a) => a.faction === faction),
    [faction]
  );

  const selectedArchetype = useMemo(
    () => HERO_ARCHETYPES.find((a) => a.id === archetypeId) || factionArchetypes[0],
    [archetypeId, factionArchetypes]
  );

  const startTowns = useMemo(
    () => SETTLEMENTS.filter((s) => s.faction === faction && s.difficulty <= 2),
    [faction]
  );
  const [startingSettlementId, setStartingSettlementId] = useState<string>(
    FACTIONS[faction].startingSettlementId
  );

  const handleSelectFaction = (f: FactionId) => {
    setFaction(f);
    const firstArch = HERO_ARCHETYPES.find((a) => a.faction === f);
    if (firstArch) setArchetypeId(firstArch.id);
    setStartingSettlementId(FACTIONS[f].startingSettlementId);
  };

  const fDef = FACTIONS[faction];

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#18120e] flex items-center justify-center p-4">
      <img
        src={GAME_ASSETS.titleBackdrop}
        alt="Medieval fortress background"
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover opacity-30"
      />
      <div className="relative z-10 parchment-panel w-full max-w-6xl max-h-[94dvh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 short:py-1.5 border-b border-[#8c704a] bg-[#e3d2ab]">
          <div className="flex items-center gap-4">
            <button onClick={onBack} className="btn-medieval px-3 py-1.5 text-xs flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0">
              <ArrowLeft className="w-3.5 h-3.5" />
              Back
            </button>
            <h2 className="text-2xl font-bold text-[#291e14]" style={{ fontFamily: 'var(--font-display)' }}>
              Forge Your Champion
            </h2>
          </div>
          <div className="text-xs text-[#5e472d] hidden sm:block">
            Free progression · Any class can master any weapon
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Column 1: Civilization Selection */}
          <div className="lg:col-span-4 space-y-3">
            <h3 className="text-sm font-bold text-[#4a3723] tracking-wide" style={{ fontFamily: 'var(--font-display)' }}>
              1. Civilization
            </h3>
            <div className="grid grid-cols-2 gap-2">
              {PLAYABLE_FACTIONS.map((fid) => {
                const fd = FACTIONS[fid];
                const active = fid === faction;
                return (
                  <button
                    key={fid}
                    onClick={() => handleSelectFaction(fid)}
                    className={`p-3 text-left border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#2e2217] text-[#f5e6c5] border-[#c99636]'
                        : 'bg-[#ebe0c4] text-[#291e14] border-[#9e8460] hover:bg-[#e0cfa8]'
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <span
                        className="inline-block w-3 h-3 border border-black/30 shrink-0"
                        style={{ backgroundColor: fd.primaryColor }}
                      />
                      <span className="text-xs font-bold truncate" style={{ fontFamily: 'var(--font-display)' }}>
                        {fd.shortName}
                      </span>
                    </div>
                    <div className={`text-[11px] leading-snug ${active ? 'text-[#d9c7a4]' : 'text-[#5c4832]'}`}>
                      {fd.bonusText}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="parchment-inset p-3 text-xs space-y-1.5">
              <div className="font-bold text-[#291e14]" style={{ fontFamily: 'var(--font-display)' }}>
                {fDef.name}
              </div>
              <p className="text-[#4a3824] leading-relaxed">{fDef.description}</p>
              <div className="text-[#694c2c] pt-1">
                <strong>Specialty:</strong> {fDef.specialty}
              </div>
              <div className="text-[#694c2c]">
                <strong>Capital Champion:</strong> {fDef.championName} ({fDef.championTitle})
              </div>
            </div>
          </div>

          {/* Column 2: Hero Archetype */}
          <div className="lg:col-span-4 space-y-3">
            <h3 className="text-sm font-bold text-[#4a3723] tracking-wide" style={{ fontFamily: 'var(--font-display)' }}>
              2. Starting Hero
            </h3>
            <div className="grid grid-cols-1 gap-2">
              {factionArchetypes.map((arch) => {
                const active = arch.id === selectedArchetype.id;
                return (
                  <button
                    key={arch.id}
                    onClick={() => setArchetypeId(arch.id)}
                    className={`p-3 text-left border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#2e2217] text-[#f5e6c5] border-[#c99636]'
                        : 'bg-[#ebe0c4] text-[#291e14] border-[#9e8460] hover:bg-[#e0cfa8]'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold" style={{ fontFamily: 'var(--font-display)' }}>
                        {arch.name}
                      </span>
                      <span className={`text-[11px] tabular-nums ${active ? 'text-[#f0cb75]' : 'text-[#6e5233]'}`}>
                        {arch.startingGold}g start
                      </span>
                    </div>
                    <p className={`text-xs mt-1 ${active ? 'text-[#ddd0b4]' : 'text-[#523e2a]'}`}>
                      {arch.description}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Base attributes */}
            <div className="parchment-inset p-3 space-y-2">
              <div className="text-xs font-bold text-[#3b2b1a]" style={{ fontFamily: 'var(--font-display)' }}>
                Base Attributes
              </div>
              {([
                ['Strength', selectedArchetype.baseAttributes.strength, '#a83224'],
                ['Dexterity', selectedArchetype.baseAttributes.dexterity, '#3f8048'],
                ['Constitution', selectedArchetype.baseAttributes.constitution, '#3b6ca8'],
                ['Spirit', selectedArchetype.baseAttributes.spirit, '#6b438c'],
                ['Leadership', selectedArchetype.baseAttributes.leadership, '#b57b24'],
              ] as const).map(([label, val, col]) => (
                <div key={label} className="flex items-center gap-2 text-xs">
                  <span className="w-24 text-[#4a3824]">{label}</span>
                  <div className="flex-1 h-2 bg-[#cbb994] overflow-hidden border border-[#967e57]">
                    <div className="h-full" style={{ width: `${Math.min(100, val * 4)}%`, backgroundColor: col }} />
                  </div>
                  <span className="w-6 text-right font-mono font-semibold tabular-nums">{val}</span>
                </div>
              ))}
              <div className="pt-2 border-t border-[#bfa882] text-[11px] text-[#4a3824] space-y-1">
                <div><strong>Strengths:</strong> {selectedArchetype.strengths.join(' · ')}</div>
                <div><strong>Weaknesses:</strong> {selectedArchetype.weaknesses.join(' · ')}</div>
              </div>
            </div>
          </div>

          {/* Column 3: Identity, Appearance & Campaign Rules */}
          <div className="lg:col-span-4 space-y-3">
            <h3 className="text-sm font-bold text-[#4a3723] tracking-wide" style={{ fontFamily: 'var(--font-display)' }}>
              3. Identity &amp; Rules
            </h3>
            <div className="parchment-inset p-4 space-y-3">
              <div>
                <label className="block text-xs font-semibold text-[#4a3824] mb-1">Hero Name</label>
                <input
                  type="text"
                  maxLength={24}
                  value={heroName}
                  onChange={(e) => setHeroName(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-[#faf3e2] border border-[#8c704a] text-[#291e14] focus:outline-none focus:border-[#9f2b1c]"
                  placeholder="Enter your name"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#4a3824] mb-1">Starting Settlement</label>
                <select
                  value={startingSettlementId}
                  onChange={(e) => setStartingSettlementId(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-[#faf3e2] border border-[#8c704a] text-[#291e14]"
                >
                  {startTowns.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name} ({t.tier} · {t.difficulty}★)
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#4a3824] mb-1">Gender</label>
                  <div className="flex gap-1">
                    {(['male', 'female'] as const).map((g) => (
                      <button
                        key={g}
                        onClick={() => setGender(g)}
                        className={`flex-1 py-1.5 text-xs border cursor-pointer capitalize ${
                          gender === g ? 'bg-[#2e2217] text-[#f5e6c5] border-[#c99636]' : 'bg-[#faf3e2] text-[#291e14] border-[#8c704a]'
                        }`}
                      >
                        {g}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#4a3824] mb-1">Skin Tone</label>
                  <div className="flex items-center gap-1.5 pt-1">
                    {SKIN_TONES.map((tone) => (
                      <button
                        key={tone}
                        onClick={() => setSkinTone(tone)}
                        className={`w-6 h-6 border-2 cursor-pointer ${skinTone === tone ? 'border-[#9f2b1c] scale-110' : 'border-[#7a6346]'}`}
                        style={{ backgroundColor: tone }}
                        aria-label={`Skin tone ${tone}`}
                      />
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#4a3824] mb-1">Hair Color</label>
                <div className="flex items-center gap-1.5">
                  {HAIR_COLORS.map((col) => (
                    <button
                      key={col}
                      onClick={() => setHairColor(col)}
                      className={`w-6 h-6 border-2 cursor-pointer ${hairColor === col ? 'border-[#9f2b1c] scale-110' : 'border-[#7a6346]'}`}
                      style={{ backgroundColor: col }}
                      aria-label={`Hair color ${col}`}
                    />
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-1">
                <div>
                  <label className="block text-xs font-semibold text-[#4a3824] mb-1">Difficulty</label>
                  <select
                    value={difficulty}
                    aria-label="Difficulty"
                    aria-describedby="difficulty-info"
                    onChange={(e) => setDifficulty(e.target.value as DifficultyMode)}
                    className="w-full px-2 py-1.5 text-xs bg-[#faf3e2] border border-[#8c704a] text-[#291e14]"
                  >
                    {Object.entries(DIFFICULTY_LABELS).map(([id, label]) => (
                      <option key={id} value={id}>{label}</option>
                    ))}
                  </select>
                  <p id="difficulty-info" className="mt-1 text-[11px] leading-snug text-[#5c462e]">{describeDifficulty(difficulty)}</p>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#4a3824] mb-1">World Activity</label>
                  <select
                    value={worldMode}
                    aria-label="World Activity"
                    aria-describedby="world-activity-info"
                    onChange={(e) => setWorldMode(e.target.value as WorldActivityMode)}
                    className="w-full px-2 py-1.5 text-xs bg-[#faf3e2] border border-[#8c704a] text-[#291e14]"
                  >
                    {Object.entries(WORLD_ACTIVITY_LABELS).map(([id, label]) => (
                      <option key={id} value={id}>{label}</option>
                    ))}
                  </select>
                  <p id="world-activity-info" className="mt-1 text-[11px] leading-snug text-[#5c462e]">{describeWorldActivity(worldMode)}</p>
                </div>
              </div>
            </div>

            <div className="parchment-inset p-3 text-xs flex items-center gap-3">
              <div
                className="w-12 h-12 border-2 border-[#5e472d] flex items-center justify-center shrink-0"
                style={{ backgroundColor: selectedArchetype.portraitColor }}
              >
                <Shield className="w-6 h-6 text-[#f5e6c5]" />
              </div>
              <div className="text-[#4a3824]">
                <div className="font-bold text-[#291e14]">{heroName || selectedArchetype.name}</div>
                <div>Starting Army: {selectedArchetype.startingUnits.map((u) => `${u.count} ${UNITS[u.unitId]?.name ?? 'troops'}`).join(' + ')}</div>
                <div>Difficulty: {DIFFICULTY_LABELS[difficulty]} · World: {WORLD_ACTIVITY_LABELS[worldMode]}</div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer CTA */}
        <div className="px-6 py-4 border-t border-[#8c704a] bg-[#e3d2ab] flex items-center justify-between">
          <div className="text-xs text-[#5c462e]">
            Starting at <strong>{SETTLEMENTS.find((s) => s.id === startingSettlementId)?.name}</strong> · Day 1
          </div>
          <button
            onClick={() =>
              onStart({
                heroName: heroName.trim() || selectedArchetype.name,
                archetypeId: selectedArchetype.id,
                startingSettlementId,
                appearance: {
                  gender,
                  skinTone,
                  hairColor,
                  hairStyle: gender === 'female' ? 'braid' : 'short',
                  cloakColor: fDef.primaryColor,
                  custom: false,
                },
                difficulty,
                worldMode,
              })
            }
            className="btn-crimson px-7 py-2.5 text-sm font-bold flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
          >
            <Swords className="w-4 h-4" />
            Begin Campaign
          </button>
        </div>
      </div>
    </div>
  );
};
