import { GameState, QuestState } from '../../data/types';
import { createItemInstance } from '../../data/items';
import { addUnitsToArmy } from './ArmySystem';
import { grantHeroXp } from './ProgressionSystem';

export function progressQuests(
  state: GameState,
  event:
    | { kind: 'visit'; settlementId: string }
    | { kind: 'defeat_army'; questId?: string }
    | { kind: 'win_battles' }
    | { kind: 'conquer'; settlementId: string }
    | { kind: 'arena_win' }
): { state: GameState; updates: string[] } {
  const updates: string[] = [];
  const nextQuests: QuestState[] = state.quests.map((q) => {
    if (q.status !== 'active') return q;
    const stages = q.stages.map((st, idx) => {
      if (idx !== q.currentStage) return st;
      let hit = false;
      if (event.kind === 'visit' && st.targetType === 'visit' && st.targetId === event.settlementId) hit = true;
      if (event.kind === 'conquer' && st.targetType === 'conquer' && st.targetId === event.settlementId) hit = true;
      if (event.kind === 'arena_win' && st.targetType === 'arena_win') hit = true;
      if (event.kind === 'win_battles' && st.targetType === 'win_battles') hit = true;
      if (event.kind === 'defeat_army' && st.targetType === 'defeat_army') {
        if (!event.questId || event.questId === q.id) hit = true;
      }
      if (!hit) return st;
      return { ...st, progress: Math.min(st.targetCount, st.progress + 1) };
    });

    const cur = stages[q.currentStage];
    if (cur && cur.progress >= cur.targetCount) {
      if (q.currentStage < stages.length - 1) {
        updates.push(`Quest updated: ${q.title} — ${stages[q.currentStage + 1].title}`);
        return { ...q, stages, currentStage: q.currentStage + 1 };
      }
      updates.push(`Quest ready to turn in: ${q.title}`);
      return { ...q, stages, status: 'ready' as const };
    }
    return { ...q, stages };
  });

  return { state: { ...state, quests: nextQuests }, updates };
}

export function completeQuest(state: GameState, questId: string, choiceId?: string): GameState {
  const q = state.quests.find((item) => item.id === questId);
  if (!q || q.status !== 'ready') return state;

  let bonusGold = 0;
  let bonusXp = 0;
  let bonusRep = 0;
  let choiceItem: string | undefined;

  const lastStage = q.stages[q.stages.length - 1];
  if (choiceId && lastStage?.choiceOptions) {
    const picked = lastStage.choiceOptions.find((c) => c.id === choiceId);
    if (picked) {
      bonusGold = picked.rewardGold ?? 0;
      bonusXp = picked.rewardXp ?? 0;
      bonusRep = picked.reputationDelta ?? 0;
      choiceItem = picked.itemTemplateId;
    }
  }

  const { hero } = grantHeroXp(state.hero, q.rewardXp + bonusXp);
  const inv = [...state.inventory];
  if (q.rewardItemTemplateId) inv.push(createItemInstance(q.rewardItemTemplateId));
  if (choiceItem) inv.push(createItemInstance(choiceItem));

  const army = q.rewardUnit
    ? addUnitsToArmy(state.army, q.rewardUnit.unitId, q.rewardUnit.count)
    : state.army;

  const rel = { ...state.factionRelations };
  rel[q.faction] = Math.max(-100, Math.min(100, (rel[q.faction] ?? 0) + q.rewardRep + bonusRep));

  const settlements = { ...state.settlements };
  if (settlements[q.giverSettlementId]) {
    settlements[q.giverSettlementId] = {
      ...settlements[q.giverSettlementId],
      reputation: Math.max(-100, Math.min(100, settlements[q.giverSettlementId].reputation + q.rewardRep + bonusRep)),
    };
  }

  return {
    ...state,
    gold: state.gold + q.rewardGold + bonusGold,
    fame: state.fame + q.difficulty * 20,
    hero,
    inventory: inv,
    army,
    settlements,
    factionRelations: rel,
    quests: state.quests.map((it) => (it.id === questId ? { ...it, status: 'completed' } : it)),
    worldEvents: [
      { id: `ev_${Date.now()}`, text: `Completed quest "${q.title}" (+${q.rewardGold + bonusGold}g, +${q.rewardXp + bonusXp} XP).`, day: state.day },
      ...state.worldEvents.slice(0, 19),
    ],
  };
}
