import React, { useMemo, useState } from 'react';
import { ArrowLeft, Crown, Shield, Swords, Coins, Sparkles } from 'lucide-react';
import { countSoldiers } from '../game/systems/DifficultySystem';
import {
  BuildingType,
  EquipmentItem,
  GameState,
  SettlementDef,
} from '../data/types';
import { FACTIONS } from '../data/factions';
import { getRecruitableUnits, UNITS } from '../data/units';
import { getShopItems, getRarityColor } from '../data/items';
import { CONSUMABLES } from '../data/armor';
import { RUNES, RUNE_LIST } from '../data/runes';
import {
  canSocketRune,
  getItemSellValue,
  getRefineChance,
  getRefineCost,
} from '../game/systems/EquipmentSystem';
import {
  getArmyCapacity,
  getRankForXp,
  getUsedCapacity,
} from '../game/systems/ArmySystem';
import {
  applyMaterialDiscount,
  applyTownDiscount,
  canAfford,
  formatGold,
  getSettlementDailyIncome,
  getShopPrice,
  getShopTaxRate,
  isConqueredTown,
} from '../game/systems/EconomySystem';
import { getNgPlusTroopCostMult } from '../game/systems/ConquestSystem';
import { getRecruitStartingXp, UPGRADE_EFFECTS } from '../game/systems/SettlementUpgrades';
import { SETTLEMENT_MAP } from '../data/settlements';
import { canUseBarracks, getRecruitCostAt, isForeignKingdom, isTavernUnitHiredToday, TAVERN_UNITS } from '../game/systems/SettlementAccess';
import { needsBothHands } from '../game/systems/BlockSystem';
import { canPostContract } from '../game/systems/QuestSystem';
import { getRelationLabel } from '../game/systems/FactionSystem';

interface TownPanelProps {
  state: GameState;
  settlement: SettlementDef;
  activeBuilding: BuildingType;
  onSelectBuilding: (b: BuildingType) => void;
  onLeaveTown: () => void;
  onAcceptQuest: (questId: string) => void;
  onCompleteQuest: (questId: string, choiceId?: string) => void;
  onRefreshQuests: () => void;
  onRecruit: (unitId: string, count: number) => void;
  onBuyItem: (item: EquipmentItem) => void;
  onSellItem: (itemId: string) => void;
  onBuyConsumable: (consumableId: string) => void;
  onRefineItem: (itemId: string, isEquipped: boolean) => void;
  onSocketRune: (itemId: string, runeId: string, isEquipped: boolean) => void;
  onBuyRune: (runeId: string) => void;
  onAttackSettlement: () => void;
  onChallengeChampion: () => void;
  onStartArenaDuel: (round: number) => void;
  onCollectTaxes: () => void;
  onUpgradeBuilding: (kind: 'barracks' | 'market' | 'fortifications' | 'eliteHall') => void;
  onHealHeroInn: () => void;
}

const BUILDING_LABELS: Record<BuildingType, string> = {
  town_hall: 'Town Hall',
  barracks: 'Barracks',
  weaponsmith: 'Weaponsmith',
  armorer: 'Armorer',
  blacksmith: 'Blacksmith',
  apothecary: 'Apothecary',
  stable: 'Stable',
  tavern: 'Tavern',
  arena: 'Arena',
};

export const TownPanel: React.FC<TownPanelProps> = (props) => {
  const { state, settlement, activeBuilding } = props;
  const st = state.settlements[settlement.id];
  const ownerDef = FACTIONS[st.owner] || FACTIONS.neutral;
  const usedCap = getUsedCapacity(state.army);
  const maxCap = getArmyCapacity(state);
  const conquered = isConqueredTown(state, settlement.id);
  const ngPlusCycle = state.newGamePlus ?? 0;
  const ngTroopMult = getNgPlusTroopCostMult(ngPlusCycle);
  const barracksOpen = canUseBarracks(state, settlement.id);
  const isForeign = isForeignKingdom(state, settlement.id);
  const recruitRank = getRankForXp(getRecruitStartingXp(state, settlement.id));
  const [shopMode, setShopMode] = useState<'buy' | 'sell'>('buy');
  const isGearShop = activeBuilding === 'weaponsmith' || activeBuilding === 'armorer' || activeBuilding === 'stable';
  const taxRate = getShopTaxRate(state, settlement.id);
  const taxPercent = Math.round(taxRate * 100);
  const [selectedSmithItem, setSelectedSmithItem] = useState<string>('');
  const [selectedRune, setSelectedRune] = useState<string>(RUNE_LIST[0].id);

  const recruitList = useMemo(
    () => getRecruitableUnits(settlement.faction === 'bandits' ? 'aurellian' : settlement.faction, settlement.tier),
    [settlement.faction, settlement.tier]
  );
  const weaponsList = useMemo(
    () => getShopItems(settlement.faction, 'weapons', settlement.tier, state.debug.unlockAllShop),
    [settlement.faction, settlement.tier, state.debug.unlockAllShop]
  );
  const armorList = useMemo(
    () => getShopItems(settlement.faction, 'armor', settlement.tier, state.debug.unlockAllShop),
    [settlement.faction, settlement.tier, state.debug.unlockAllShop]
  );
  const mountsList = useMemo(
    () => getShopItems(settlement.faction, 'mounts', settlement.tier, state.debug.unlockAllShop),
    [settlement.faction, settlement.tier, state.debug.unlockAllShop]
  );

  const localQuests = state.quests.filter(
    (q) =>
      q.giverSettlementId === settlement.id &&
      (q.status === 'available' || q.status === 'ready')
  );

  const allSmithItems: { item: EquipmentItem; equipped: boolean }[] = [
    ...Object.values(state.hero.equipment)
      .filter((x): x is EquipmentItem => Boolean(x && x.category !== 'mount'))
      .map((item) => ({ item, equipped: true })),
    ...state.inventory
      .filter((x) => x.category === 'weapon' || x.category === 'armor' || x.category === 'shield' || x.category === 'accessory')
      .map((item) => ({ item, equipped: false })),
  ];

  const smithTarget = allSmithItems.find((e) => e.item.id === selectedSmithItem) || allSmithItems[0];

  return (
    <div className="parchment-panel w-full max-w-4xl max-h-[82dvh] short:max-h-full flex flex-col overflow-hidden pointer-events-auto">
      {/* Header */}
      <div className="px-5 py-3 short:py-1.5 short:px-3 border-b border-[#8c704a] bg-[#e2d1a9] flex items-center justify-between gap-4 short:gap-2">
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={props.onLeaveTown}
            className="btn-medieval px-3 py-1.5 text-xs flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Leave Town
          </button>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 border border-black/30 shrink-0" style={{ backgroundColor: ownerDef.primaryColor }} />
              <h2 className="text-lg font-bold truncate" style={{ fontFamily: 'var(--font-display)' }}>
                {settlement.name}
              </h2>
              <span className="text-xs text-[#694c2c] font-mono">
                {settlement.difficulty}★ · {settlement.tier}
              </span>
            </div>
            <div className="text-[11px] text-[#59442b] truncate">
              Ruled by {st.governorName} · {ownerDef.name} · Rep {st.reputation} ({getRelationLabel(st.reputation)})
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2.5 shrink-0">
          <div
            className="parchment-inset px-2.5 py-1.5 text-xs font-mono tabular-nums flex items-center gap-1.5 text-[#7a5422] whitespace-nowrap shrink-0"
            title="Your Gold"
          >
            <Coins className="w-3.5 h-3.5 text-[#c99636]" />
            <strong>{formatGold(state)}</strong>
          </div>
          {st.owner !== 'player' ? (
            <button
              onClick={props.onAttackSettlement}
              className="btn-crimson px-4 py-2 text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Swords className="w-3.5 h-3.5" />
              Assault Settlement
            </button>
          ) : (
            <div className="text-xs font-bold text-[#2e6b3f] flex items-center gap-1 whitespace-nowrap shrink-0">
              <Crown className="w-4 h-4 text-[#c99636]" />
              Your Territory · 50% Off
            </div>
          )}
        </div>
      </div>

      {/* Building Tabs */}
      <div className="flex items-center gap-1 px-4 py-2 short:py-1 shrink-0 bg-[#d9c598] border-b border-[#8c704a] overflow-x-auto">
        {settlement.services.map((b) => (
          <button
            key={b}
            onClick={() => props.onSelectBuilding(b)}
            className={`px-3 py-1.5 text-xs font-bold border cursor-pointer whitespace-nowrap shrink-0 ${
              activeBuilding === b
                ? 'bg-[#2e2217] text-[#f5e6c5] border-[#c99636]'
                : 'bg-[#efe4cb] text-[#3b2c1d] border-[#967e57] hover:bg-[#e5d5b1]'
            }`}
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {BUILDING_LABELS[b]}
          </button>
        ))}
      </div>

      {/* Active Building Body */}
      <div className="flex-1 overflow-y-auto p-5 space-y-4">
        {activeBuilding === 'town_hall' && (
          <div className="space-y-4">
            <div className="parchment-inset p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <p className="text-sm text-[#38291b]">{settlement.description}</p>
                <div className="text-xs text-[#694c2c]">
                  Garrison: {st.owner === 'player' ? st.garrison.reduce((a, b) => a + b.count, 0) : countSoldiers(st.garrison, state.difficulty)} defenders · Conquest Reward: {settlement.conquestGold.toLocaleString()}g, {settlement.conquestXp} XP
                </div>
              </div>
              {st.owner === 'player' && (
                <button
                  onClick={props.onCollectTaxes}
                  disabled={st.taxPending <= 0}
                  className="btn-gold px-4 py-2 text-xs font-bold flex items-center gap-1.5 cursor-pointer shrink-0 disabled:opacity-50"
                >
                  <Coins className="w-3.5 h-3.5" />
                  Collect {st.taxPending}g Tax
                </button>
              )}
            </div>

            {st.owner === 'player' && (
              <div className="parchment-inset p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-bold" style={{ fontFamily: 'var(--font-display)' }}>
                    Settlement Improvements
                  </h4>
                  <span className="text-xs font-mono text-[#5c462e]">
                    Income: {getSettlementDailyIncome(state, settlement.id)}g/day
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {([
                    ['barracks', 'Barracks', st.upgrades.barracks, 500],
                    ['market', 'Market', st.upgrades.market, 450],
                    ['fortifications', 'Walls', st.upgrades.fortifications, 600],
                    ['eliteHall', 'Elite Hall', st.upgrades.eliteHall, 900],
                  ] as const).filter(([key]) => settlement.services.includes('barracks') || (key !== 'barracks' && key !== 'eliteHall')).map(([key, label, lvl, base]) => {
                    const cost = applyTownDiscount(base * (lvl + 1), state, settlement.id, state.debug.freePurchases);
                    return (
                      <button
                        key={key}
                        onClick={() => props.onUpgradeBuilding(key)}
                        disabled={lvl >= 3 || !canAfford(state, cost)}
                        className="p-2 text-left border border-[#8c704a] bg-[#f5ecd6] hover:bg-[#ebe0c4] disabled:opacity-50 cursor-pointer text-xs"
                      >
                        <div className="font-bold">{label} ({lvl}/3)</div>
                        <div className="font-mono text-[#6e5233]">{lvl >= 3 ? 'Maxed' : `${cost}g`}</div>
                        <div className="text-[10px] text-[#5c462e]">{UPGRADE_EFFECTS[key]}</div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Local Quests */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-bold" style={{ fontFamily: 'var(--font-display)' }}>
                  Available &amp; Ready Quests
                </h4>
                <button
                  onClick={props.onRefreshQuests}
                  disabled={!canPostContract(state, settlement.id)}
                  className="btn-medieval px-3 py-1 text-[11px] cursor-pointer disabled:opacity-50"
                >
                  Seek New Contract
                </button>
              </div>
              {localQuests.length === 0 ? (
                <div className="parchment-inset p-3 text-xs text-[#695238]">
                  No contracts posted at the moment. Choose "Seek New Contract" to ask the magistrate for work.
                </div>
              ) : (
                <div className="space-y-2">
                  {localQuests.map((q) => {
                    const lastStage = q.stages[q.stages.length - 1];
                    return (
                      <div key={q.id} className="parchment-inset p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="space-y-0.5">
                          <div className="text-sm font-bold flex items-center gap-2" style={{ fontFamily: 'var(--font-display)' }}>
                            <span>{q.title}</span>
                            <span className="text-[11px] font-mono text-[#7a5422]">{q.difficulty}★</span>
                            {q.isChain && <span className="text-[11px] text-[#9f2b1c]">Chain</span>}
                          </div>
                          <p className="text-xs text-[#4a3824]">{q.description}</p>
                          <div className="text-[11px] font-mono text-[#5c462e]">
                            Reward: {q.rewardGold}g · {q.rewardXp} XP · +{q.rewardRep} Rep
                          </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          {q.status === 'available' ? (
                            <button
                              onClick={() => props.onAcceptQuest(q.id)}
                              className="btn-gold px-4 py-1.5 text-xs font-bold cursor-pointer"
                            >
                              Accept
                            </button>
                          ) : lastStage?.choiceOptions ? (
                            <div className="flex flex-col gap-1">
                              {lastStage.choiceOptions.map((ch) => (
                                <button
                                  key={ch.id}
                                  onClick={() => props.onCompleteQuest(q.id, ch.id)}
                                  className="btn-gold px-3 py-1 text-[11px] font-bold cursor-pointer whitespace-nowrap"
                                >
                                  {ch.label}
                                </button>
                              ))}
                            </div>
                          ) : (
                            <button
                              onClick={() => props.onCompleteQuest(q.id)}
                              className="btn-crimson px-4 py-1.5 text-xs font-bold cursor-pointer"
                            >
                              Claim Reward
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {activeBuilding === 'barracks' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs text-[#4a3824]">
              <span>
                Recruit {FACTIONS[settlement.faction]?.name} troops ({settlement.tier} tier)
                {conquered && <span className="ml-2 text-[#2e6b3f] font-bold">· 50% conquered discount</span>}
                {recruitRank !== 'Recruit' && <span className="ml-2 text-[#2e6b3f] font-bold">· Recruits start {recruitRank}</span>}
                {ngPlusCycle > 0 && <span className="ml-2 text-[#7a2e8c] font-bold">· NG+{ngPlusCycle} ({Math.round(ngTroopMult * 100)}% cost)</span>}
              </span>
              <span className="font-mono font-bold">Capacity: {usedCap} / {maxCap}</span>
            </div>
            {!barracksOpen && (
              <div className="parchment-inset p-3 text-xs font-bold text-[#9f2b1c]">
                These troops won't follow you yet. You can recruit in {SETTLEMENT_MAP[state.homeSettlementId]?.name}, your home, and in any settlement you conquer.
              </div>
            )}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {recruitList.map((u) => {
                const cost1 = getRecruitCostAt(state, settlement.id, u.id, 1);
                const cost5 = getRecruitCostAt(state, settlement.id, u.id, 5);
                const canFit1 = usedCap + u.leadershipCost <= maxCap;
                const canFit5 = usedCap + u.leadershipCost * 5 <= maxCap;
                return (
                  <div key={u.id} className="parchment-inset p-3 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 shrink-0 border border-black/30" style={{ backgroundColor: u.primaryColor }} />
                        <span className="text-sm font-bold truncate" style={{ fontFamily: 'var(--font-display)' }}>
                          {u.name}
                        </span>
                        <span className="text-[10px] font-mono text-[#694c2c]">T{u.tier}</span>
                      </div>
                      <div className="text-[11px] font-mono text-[#4f3b26] mt-0.5 tabular-nums">
                        HP {u.maxHp} · DMG {u.damage} · ARM {u.armor} · Cap {u.leadershipCost}
                      </div>
                      {u.special && <div className="text-[10px] text-[#7a3f1a] italic">{u.special}</div>}
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        onClick={() => props.onRecruit(u.id, 1)}
                        disabled={!barracksOpen || !canFit1 || !canAfford(state, cost1)}
                        className="btn-gold px-2.5 py-1.5 text-[11px] font-bold cursor-pointer whitespace-nowrap"
                      >
                        +1 ({cost1}g)
                      </button>
                      <button
                        onClick={() => props.onRecruit(u.id, 5)}
                        disabled={!barracksOpen || !canFit5 || !canAfford(state, cost5)}
                        className="btn-medieval px-2 py-1.5 text-[11px] font-bold cursor-pointer whitespace-nowrap"
                      >
                        +5 ({cost5}g)
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {isGearShop && (
          <div className="flex" role="group" aria-label="Buy or sell">
            {(['buy', 'sell'] as const).map((mode) => (
              <button
                key={mode}
                onClick={() => setShopMode(mode)}
                aria-pressed={shopMode === mode}
                className={`flex-1 sm:flex-none sm:w-40 px-4 py-2 text-sm font-bold border cursor-pointer ${
                  shopMode === mode
                    ? 'bg-[#2e2217] text-[#f5e6c5] border-[#c99636]'
                    : 'bg-[#efe4cb] text-[#3b2c1d] border-[#967e57] hover:bg-[#e5d5b1]'
                }`}
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {mode === 'buy' ? 'Buy' : `Sell (${state.inventory.length})`}
              </button>
            ))}
          </div>
        )}

        {taxRate > 0 && ((isGearShop && shopMode === 'buy') || activeBuilding === 'apothecary') && (
          <p className="text-xs text-[#7a3f1a]">
            Prices include a <strong>{taxPercent}% foreign tax</strong>. There is no tax in your home kingdom or in settlements you conquer.
          </p>
        )}

        {isGearShop && shopMode === 'buy' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {(activeBuilding === 'weaponsmith' ? weaponsList : activeBuilding === 'armorer' ? armorList : mountsList).map((it) => {
              const cost = getShopPrice(it.value, state, settlement.id);
              return (
                <div key={it.templateId} className="parchment-inset p-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-sm font-bold truncate" style={{ fontFamily: 'var(--font-display)', color: getRarityColor(it.rarity) }}>
                      {it.name}
                    </div>
                    <div className="text-[11px] font-mono text-[#4f3b26] tabular-nums">
                      {it.damage ? `DMG ${it.damage} · ` : ''}
                      {needsBothHands(it) ? 'Two-Handed · ' : ''}
                      {it.armor ? `ARM ${it.armor} · ` : ''}
                      {it.blockChance ? `BLK ${Math.round(it.blockChance * 100)}% · ` : ''}
                      {it.mountSpeed ? `SPD +${it.mountSpeed} · ` : ''}
                      {it.rarity}
                    </div>
                    <div className="text-[10px] text-[#695238] truncate">{it.description}</div>
                  </div>
                  <button
                    onClick={() => props.onBuyItem(it)}
                    disabled={!canAfford(state, cost)}
                    className="btn-gold px-3 py-1.5 text-xs font-bold cursor-pointer whitespace-nowrap shrink-0"
                  >
                    {cost}g
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {activeBuilding === 'blacksmith' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs font-mono text-[#4a3824]">
              <span>Materials: <strong>{state.iron} Fe</strong> · <strong>{state.crystals} Cr</strong></span>
              {conquered && <span className="text-[#2e6b3f] font-bold font-sans">50% conquered discount applied</span>}
              {taxRate > 0 && <span className="text-[#7a3f1a] font-sans">Rune prices include a {taxPercent}% foreign tax</span>}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <h4 className="text-sm font-bold" style={{ fontFamily: 'var(--font-display)' }}>Select Equipment</h4>
                <div className="max-h-64 overflow-y-auto space-y-1.5 pr-1">
                  {allSmithItems.map(({ item, equipped }) => (
                    <button
                      key={item.id}
                      onClick={() => setSelectedSmithItem(item.id)}
                      className={`w-full p-2.5 text-left border text-xs cursor-pointer flex items-center justify-between ${
                        smithTarget?.item.id === item.id
                          ? 'bg-[#2e2217] text-[#f5e6c5] border-[#c99636]'
                          : 'bg-[#ebe0c4] text-[#291e14] border-[#967e57]'
                      }`}
                    >
                      <span className="font-bold truncate">
                        {item.name} {item.refinement > 0 ? `+${item.refinement}` : ''}
                      </span>
                      <span className="text-[10px] opacity-80 shrink-0 ml-2">
                        {equipped ? 'Equipped' : 'Pack'} · {item.runes.length}/{item.maxRunes} runes
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {smithTarget && (() => {
                const it = smithTarget.item;
                const baseRefCost = getRefineCost(it);
                const refCost = {
                  gold: applyTownDiscount(baseRefCost.gold, state, settlement.id, state.debug.freePurchases),
                  iron: applyMaterialDiscount(baseRefCost.iron, state, settlement.id, state.debug.freePurchases),
                };
                const runeGold = getShopPrice(RUNES[selectedRune].price, state, settlement.id);
                const runeCrystals = applyMaterialDiscount(RUNES[selectedRune].crystalCost, state, settlement.id, state.debug.freePurchases);
                const chance = Math.round(getRefineChance(it.refinement) * 100);
                const canRef =
                  it.refinement < 10 &&
                  canAfford(state, refCost.gold) &&
                  (state.debug.freePurchases || state.iron >= refCost.iron);
                const runeCheck = canSocketRune(it, selectedRune);
                return (
                  <div className="parchment-inset p-4 space-y-3">
                    <div>
                      <div className="text-base font-bold" style={{ fontFamily: 'var(--font-display)', color: getRarityColor(it.rarity) }}>
                        {it.name} {it.refinement > 0 ? `+${it.refinement}` : ''}
                      </div>
                      <div className="text-xs font-mono text-[#4f3b26]">
                        {it.damage ? `DMG ${it.damage} ` : ''}
                        {it.armor ? `ARM ${it.armor} ` : ''}
                        · Runes: {it.runes.map((r) => RUNES[r]?.name).join(', ') || 'None'}
                      </div>
                    </div>

                    <div className="border-t border-[#bfa882] pt-3 space-y-2">
                      <div className="text-xs font-bold">Refine Equipment (+0 to +10)</div>
                      <div className="text-[11px] font-mono text-[#5c462e]">
                        Cost: {refCost.gold}g · {refCost.iron} Fe · Success: {chance}%
                      </div>
                      <button
                        onClick={() => props.onRefineItem(it.id, smithTarget.equipped)}
                        disabled={!canRef}
                        className="btn-gold px-4 py-2 text-xs font-bold cursor-pointer"
                      >
                        {it.refinement >= 10 ? 'Max Refinement (+10)' : `Refine to +${it.refinement + 1}`}
                      </button>
                    </div>

                    <div className="border-t border-[#bfa882] pt-3 space-y-2">
                      <div className="text-xs font-bold flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-[#7a3b9e]" />
                        Socket Enchantment Rune
                      </div>
                      <select
                        value={selectedRune}
                        onChange={(e) => setSelectedRune(e.target.value)}
                        className="w-full p-1.5 text-xs bg-[#faf3e2] border border-[#8c704a]"
                      >
                        {RUNE_LIST.map((r) => (
                          <option key={r.id} value={r.id}>
                            {r.name} (Owned: {state.ownedRunes[r.id] ?? 0}) — {r.description}
                          </option>
                        ))}
                      </select>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => props.onSocketRune(it.id, selectedRune, smithTarget.equipped)}
                          disabled={!runeCheck.ok || (state.ownedRunes[selectedRune] ?? 0) <= 0}
                          className="btn-medieval px-3 py-1.5 text-xs font-bold cursor-pointer"
                        >
                          Socket Rune
                        </button>
                        <button
                          onClick={() => props.onBuyRune(selectedRune)}
                          disabled={
                            !canAfford(state, runeGold) ||
                            (!state.debug.freePurchases && state.crystals < runeCrystals)
                          }
                          className="btn-gold px-3 py-1.5 text-xs font-bold cursor-pointer"
                        >
                          Buy ({runeGold}g, {runeCrystals} Cr)
                        </button>
                      </div>
                      {!runeCheck.ok && <div className="text-[11px] text-[#9f2b1c]">{runeCheck.reason}</div>}
                    </div>
                  </div>
                );
              })()}
            </div>
          </div>
        )}

        {activeBuilding === 'apothecary' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {Object.values(CONSUMABLES).map((c) => {
              const cost = getShopPrice(c.cost, state, settlement.id);
              return (
                <div key={c.id} className="parchment-inset p-3 flex items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-bold" style={{ fontFamily: 'var(--font-display)', color: c.color }}>
                      {c.name}
                    </div>
                    <div className="text-xs text-[#4a3824]">{c.desc}</div>
                  </div>
                  <button
                    onClick={() => props.onBuyConsumable(c.id)}
                    disabled={!canAfford(state, cost)}
                    className="btn-gold px-3 py-1.5 text-xs font-bold cursor-pointer shrink-0"
                  >
                    {cost}g
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {activeBuilding === 'tavern' && (() => {
          const restCost = applyTownDiscount(35, state, settlement.id, state.debug.freePurchases);
          return (
          <div className="space-y-3">
            <div className="parchment-inset p-4 flex items-center justify-between gap-4">
              <div>
                <h4 className="text-sm font-bold" style={{ fontFamily: 'var(--font-display)' }}>Rest Until Tomorrow</h4>
                <p className="text-xs text-[#4a3824]">Restores your health, energy and stamina, and starts day {state.day + 1}.{' '}
                  {state.restedLast
                    ? 'You just rested, so another night earns no taxes until you travel or fight.'
                    : 'Your settlements earn a day of taxes.'}
                </p>
              </div>
              <button
                onClick={props.onHealHeroInn}
                disabled={!canAfford(state, restCost)}
                className="btn-gold px-4 py-2 text-xs font-bold cursor-pointer shrink-0"
              >
                Rest until tomorrow ({restCost}g)
              </button>
            </div>
            <p className="text-xs text-[#4a3824]">
              You can hire one of each mercenary per day.
              {isForeign && ' They charge double in another kingdom.'}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {TAVERN_UNITS.map((uid) => {
                const u = UNITS[uid];
                const cost = getRecruitCostAt(state, settlement.id, uid, 1);
                const hired = isTavernUnitHiredToday(state, uid);
                const canFit = usedCap + u.leadershipCost <= maxCap;
                return (
                  <div key={uid} className="parchment-inset p-3 flex items-center justify-between gap-3">
                    <div>
                      <div className="text-sm font-bold" style={{ fontFamily: 'var(--font-display)' }}>{u.name}</div>
                      <div className="text-[11px] font-mono text-[#4f3b26]">HP {u.maxHp} · DMG {u.damage} · Mercenary</div>
                    </div>
                    <button
                      onClick={() => props.onRecruit(uid, 1)}
                      disabled={hired || !canFit || !canAfford(state, cost)}
                      className="btn-gold px-3 py-1.5 text-xs font-bold cursor-pointer shrink-0"
                    >
                      {hired ? 'Hired today' : `Hire (${cost}g)`}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
          );
        })()}

        {activeBuilding === 'arena' && (
          <div className="space-y-3">
            <div className="parchment-inset p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h4 className="text-base font-bold" style={{ fontFamily: 'var(--font-display)' }}>
                  {settlement.name} Proving Sands
                </h4>
                <p className="text-xs text-[#4a3824]">
                  Step into the arena alone to earn gold, fame, and combat mastery. Arena wins: {state.arenaWins}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {[1, 2, 3].map((round) => (
                  <button
                    key={round}
                    onClick={() => props.onStartArenaDuel(round)}
                    className="btn-crimson px-4 py-2 text-xs font-bold cursor-pointer"
                  >
                    Round {round} Duel
                  </button>
                ))}
              </div>
            </div>

            {settlement.championId && (
              <div className="parchment-inset p-4 flex items-center justify-between gap-3 border-2 border-[#c99636]">
                <div>
                  <div className="text-sm font-bold flex items-center gap-2 text-[#9f2b1c]" style={{ fontFamily: 'var(--font-display)' }}>
                    <Shield className="w-4 h-4" />
                    Legendary Champion Duel: {FACTIONS[settlement.faction]?.championName}
                  </div>
                  <div className="text-xs text-[#4a3824]">
                    {FACTIONS[settlement.faction]?.championTitle} — Defeat them solo for legendary loot &amp; title!
                  </div>
                </div>
                <button
                  onClick={props.onChallengeChampion}
                  className="btn-gold px-4 py-2 text-xs font-bold cursor-pointer shrink-0"
                >
                  {st.championDefeated ? 'Rematch Champion' : 'Challenge Champion'}
                </button>
              </div>
            )}
          </div>
        )}

        {isGearShop && shopMode === 'sell' && (
          state.inventory.length === 0 ? (
            <div className="parchment-inset p-4 text-xs text-[#695238]">
              Your pack is empty. Gear you are wearing must be removed in Inventory before you can sell it.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {state.inventory.map((it) => (
                <div key={it.id} className="parchment-inset p-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-sm font-bold truncate" style={{ fontFamily: 'var(--font-display)', color: getRarityColor(it.rarity) }}>
                      {it.name} {it.refinement > 0 ? `+${it.refinement}` : ''}
                    </div>
                    <div className="text-[11px] font-mono text-[#4f3b26] tabular-nums">
                      {it.damage ? `DMG ${it.damage} · ` : ''}
                      {needsBothHands(it) ? 'Two-Handed · ' : ''}
                      {it.armor ? `ARM ${it.armor} · ` : ''}
                      {it.blockChance ? `BLK ${Math.round(it.blockChance * 100)}% · ` : ''}
                      {it.mountSpeed ? `SPD +${it.mountSpeed} · ` : ''}
                      {it.runes.length > 0 ? `${it.runes.length} rune · ` : ''}
                      {it.rarity}
                    </div>
                    {it.locked && <div className="text-[10px] text-[#695238]">Locked. Unlock it in Inventory to sell it.</div>}
                  </div>
                  <button
                    onClick={() => props.onSellItem(it.id)}
                    disabled={it.locked}
                    className="btn-crimson px-3 py-1.5 text-xs font-bold cursor-pointer whitespace-nowrap shrink-0"
                  >
                    Sell +{getItemSellValue(it)}g
                  </button>
                </div>
              ))}
            </div>
          )
        )}
      </div>
    </div>
  );
};
