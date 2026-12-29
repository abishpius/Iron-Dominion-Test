import React, { useMemo, useState } from 'react';
import { Coins, Lock, Unlock, Trash2 } from 'lucide-react';
import { WorldMapButton } from './WorldMapButton';
import { EquipmentItem, EquipmentSlot, GameState, ItemCategory } from '../data/types';
import { getRarityColor } from '../data/items';
import { RUNES } from '../data/runes';
import { getActiveWeapon } from '../game/systems/CharacterSystem';
import { needsBothHands } from '../game/systems/BlockSystem';
import { checkItemRequirements, getItemSellValue } from '../game/systems/EquipmentSystem';
import { formatGold } from '../game/systems/EconomySystem';

interface InventoryPanelProps {
  state: GameState;
  onEquipItem: (itemId: string, preferredSlot?: EquipmentSlot) => void;
  onUnequipSlot: (slot: EquipmentSlot) => void;
  onSellItem: (itemId: string) => void;
  onToggleLock: (itemId: string) => void;
  onBulkSellCommon: () => void;
}

const SLOTS: { key: EquipmentSlot; label: string }[] = [
  { key: 'primaryWeapon', label: 'Primary Weapon' },
  { key: 'secondaryWeapon', label: 'Secondary Weapon' },
  { key: 'offHand', label: 'Off-Hand / Shield' },
  { key: 'helmet', label: 'Helmet' },
  { key: 'chest', label: 'Chest Armor' },
  { key: 'gloves', label: 'Gloves' },
  { key: 'boots', label: 'Boots' },
  { key: 'belt', label: 'Belt' },
  { key: 'amulet', label: 'Amulet' },
  { key: 'ring1', label: 'Ring 1' },
  { key: 'ring2', label: 'Ring 2' },
  { key: 'mount', label: 'Mount' },
];

export const InventoryPanel: React.FC<InventoryPanelProps> = ({
  state,
  onEquipItem,
  onUnequipSlot,
  onSellItem,
  onToggleLock,
  onBulkSellCommon,
}) => {
  const [filter, setFilter] = useState<'all' | ItemCategory>('all');
  const [sortBy, setSortBy] = useState<'value' | 'rarity' | 'name'>('value');
  const [selected, setSelected] = useState<EquipmentItem | null>(null);

  const shieldStowed = needsBothHands(getActiveWeapon(state.hero));

  const filtered = useMemo(() => {
    const rank = { common: 1, uncommon: 2, rare: 3, epic: 4, legendary: 5 };
    return state.inventory
      .filter((it) => filter === 'all' || it.category === filter)
      .sort((a, b) =>
        sortBy === 'name'
          ? a.name.localeCompare(b.name)
          : sortBy === 'rarity'
          ? rank[b.rarity] - rank[a.rarity]
          : b.value - a.value
      );
  }, [state.inventory, filter, sortBy]);

  return (
    <div className="w-full h-full overflow-y-auto p-5 bg-[#201812]">
      <div className="parchment-panel max-w-6xl mx-auto p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#8c704a] pb-3">
          <div className="flex items-center gap-3">
            <WorldMapButton />
            <h2 className="text-2xl font-bold" style={{ fontFamily: 'var(--font-display)' }}>
              Armory &amp; Inventory
            </h2>
            <div className="parchment-inset px-2.5 py-1 text-xs font-mono tabular-nums flex items-center gap-1.5 text-[#7a5422]">
              <Coins className="w-3.5 h-3.5 text-[#c99636]" />
              <strong>{formatGold(state)}</strong>
            </div>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value as 'all' | ItemCategory)}
              className="px-2 py-1.5 bg-[#faf3e2] border border-[#8c704a]"
            >
              <option value="all">All Types</option>
              <option value="weapon">Weapons</option>
              <option value="shield">Shields</option>
              <option value="armor">Armor</option>
              <option value="accessory">Accessories</option>
              <option value="mount">Mounts</option>
            </select>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'value' | 'rarity' | 'name')}
              className="px-2 py-1.5 bg-[#faf3e2] border border-[#8c704a]"
            >
              <option value="value">Sort: Value</option>
              <option value="rarity">Sort: Rarity</option>
              <option value="name">Sort: Name</option>
            </select>
            <button onClick={onBulkSellCommon} className="btn-medieval px-3 py-1.5 text-xs flex items-center gap-1 cursor-pointer">
              <Trash2 className="w-3.5 h-3.5" />
              Sell Unlocked Common
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Equipped 12 Slots */}
          <div className="lg:col-span-5 space-y-2">
            <h3 className="text-sm font-bold" style={{ fontFamily: 'var(--font-display)' }}>
              Equipped Gear (12 Slots)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {SLOTS.map((sl) => {
                const it = state.hero.equipment[sl.key];
                return (
                  <div
                    key={sl.key}
                    onClick={() => it && setSelected(it)}
                    className="parchment-inset p-2.5 text-xs flex flex-col justify-between min-h-[68px] cursor-pointer hover:border-[#2e2217]"
                  >
                    <div className="text-[10px] text-[#694c2c]">{sl.label}</div>
                    {it ? (
                      <div className="flex items-center justify-between gap-1 mt-0.5">
                        <span className="font-bold truncate" style={{ color: getRarityColor(it.rarity) }}>
                          {it.name} {it.refinement > 0 ? `+${it.refinement}` : ''}
                        </span>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onUnequipSlot(sl.key);
                          }}
                          className="text-[10px] underline text-[#9f2b1c] cursor-pointer shrink-0"
                        >
                          Remove
                        </button>
                      </div>
                    ) : (
                      <div className="text-[#8f7b60] italic">Empty</div>
                    )}
                    {it?.isShield && shieldStowed && (
                      <div className="text-[10px] text-[#9f2b1c]">Stowed: weapon in hand needs both hands</div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Inventory Pack */}
          <div className="lg:col-span-7 space-y-2">
            <h3 className="text-sm font-bold" style={{ fontFamily: 'var(--font-display)' }}>
              Backpack ({filtered.length} items)
            </h3>
            <div className="max-h-[380px] overflow-y-auto space-y-1.5 pr-1">
              {filtered.length === 0 ? (
                <div className="parchment-inset p-4 text-xs text-[#695238]">
                  No matching items in your pack.
                </div>
              ) : (
                filtered.map((it) => {
                  const req = checkItemRequirements(state.hero, it);
                  return (
                    <div
                      key={it.id}
                      onClick={() => setSelected(it)}
                      className={`parchment-inset p-2.5 flex items-center justify-between gap-2 text-xs cursor-pointer ${
                        selected?.id === it.id ? 'border-2 border-[#9f2b1c]' : ''
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="font-bold truncate" style={{ color: getRarityColor(it.rarity) }}>
                          {it.name} {it.refinement > 0 ? `+${it.refinement}` : ''}
                        </div>
                        <div className="text-[11px] font-mono text-[#4f3b26]">
                          {it.damage ? `DMG ${it.damage} · ` : ''}
                          {needsBothHands(it) ? 'Two-Handed · ' : ''}
                          {it.armor ? `ARM ${it.armor} · ` : ''}
                          {it.mountSpeed ? `SPD +${it.mountSpeed} · ` : ''}
                          {it.runes.length > 0 ? `${it.runes.length} rune · ` : ''}
                          {getItemSellValue(it)}g sell
                          {!req.ok && <span className="text-[#9f2b1c]"> · {req.reason}</span>}
                        </div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onToggleLock(it.id);
                          }}
                          className="btn-medieval p-1.5 cursor-pointer"
                          title={it.locked ? 'Unlock item' : 'Lock item'}
                        >
                          {it.locked ? <Lock className="w-3 h-3 text-[#f0cb75]" /> : <Unlock className="w-3 h-3" />}
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onEquipItem(it.id);
                          }}
                          disabled={!req.ok}
                          className="btn-gold px-2.5 py-1 text-[11px] font-bold cursor-pointer"
                        >
                          Equip
                        </button>
                        {it.category === 'weapon' && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onEquipItem(it.id, 'secondaryWeapon');
                            }}
                            disabled={!req.ok}
                            className="btn-medieval px-2 py-1 text-[10px] cursor-pointer"
                            title="Equip as Secondary Weapon"
                          >
                            Sec
                          </button>
                        )}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onSellItem(it.id);
                          }}
                          disabled={it.locked}
                          className="btn-crimson px-2 py-1 text-[11px] cursor-pointer"
                        >
                          Sell
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {selected && (
              <div className="parchment-inset p-3 text-xs space-y-1 border border-[#7d623c]">
                <div className="font-bold text-sm" style={{ color: getRarityColor(selected.rarity), fontFamily: 'var(--font-display)' }}>
                  {selected.name} {selected.refinement > 0 ? `+${selected.refinement}` : ''}
                </div>
                <p className="text-[#4a3824]">{selected.description}</p>
                <div className="font-mono text-[11px] text-[#5c462e]">
                  Rarity: {selected.rarity} · Origin: {selected.faction} · Sockets: {selected.runes.length}/{selected.maxRunes}
                  {selected.runes.length > 0 && ` (${selected.runes.map((r) => RUNES[r]?.name).join(', ')})`}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
