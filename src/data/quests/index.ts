import { FactionId, QuestState, QuestType } from '../types';
import { SETTLEMENT_MAP, SETTLEMENTS } from '../settlements';

let questCounter = 1;
const nextQuestId = (prefix: string) => `${prefix}_${Date.now()}_${questCounter++}`;

// 18 handcrafted multi-stage faction quest chains (3 per faction)
export function createFactionQuestChains(faction: FactionId): QuestState[] {
  const chains: QuestState[] = [
    // AURELLIAN
    {
      id: 'chain_aur_1', title: 'Shadow Over Oakford', type: 'chain', faction: 'aurellian',
      giverSettlementId: 'oakford', difficulty: 1, status: 'available', isChain: true, chainOrder: 1,
      description: 'Bandits from Redwood Hideout are taxing grain wagons. Clear the threat and decide the captured raiders’ fate.',
      currentStage: 0, rewardGold: 620, rewardXp: 360, rewardRep: 18, rewardItemTemplateId: 'wpn_arming_sword',
      stages: [
        {
          id: 'st_1', title: 'Break the Outlaw Patrol', description: 'Defeat the bandit patrol lurking outside Oakford.',
          targetType: 'defeat_army', targetCount: 1, progress: 0, enemyName: 'Redwood Toll-Keepers',
          enemyUnits: [{ unitId: 'bandit_thug', count: 5 }, { unitId: 'bandit_archer', count: 2 }],
        },
        {
          id: 'st_2', title: 'Clear Redwood Hideout', description: 'Seize or rout the raiders at Redwood Hideout.',
          targetType: 'conquer', targetId: 'redwood_hideout', targetCount: 1, progress: 0,
          choiceOptions: [
            { id: 'mercy', label: 'Spare survivors for reputation', rewardGold: 150, reputationDelta: 15 },
            { id: 'plunder', label: 'Seize their iron chest', rewardGold: 450, reputationDelta: -5 },
          ],
        },
      ],
    },
    {
      id: 'chain_aur_2', title: 'Steel of Silverkeep', type: 'chain', faction: 'aurellian',
      giverSettlementId: 'silverkeep', difficulty: 3, status: 'available', isChain: true, chainOrder: 2,
      description: 'Master smiths in Silverkeep require proof of valor before forging an heirloom longsword.',
      currentStage: 0, rewardGold: 1450, rewardXp: 780, rewardRep: 22, rewardItemTemplateId: 'wpn_silver_longsword',
      stages: [
        { id: 'st_1', title: 'Win Two Battles', description: 'Prove your mettle in any two pitched battles.', targetType: 'win_battles', targetCount: 2, progress: 0 },
        { id: 'st_2', title: 'Report to Silverkeep', description: 'Return to claim the tempered blade.', targetType: 'visit', targetId: 'silverkeep', targetCount: 1, progress: 0 },
      ],
    },
    {
      id: 'chain_aur_3', title: 'Claim the Crownspire', type: 'chain', faction: 'aurellian',
      giverSettlementId: 'stonewatch', difficulty: 6, status: 'available', isChain: true, chainOrder: 3,
      description: 'Unite the western realm by defeating King Aldric Valen and raising your banner over Crownspire.',
      currentStage: 0, rewardGold: 4500, rewardXp: 2200, rewardRep: 35, rewardItemTemplateId: 'hlm_crownspire',
      stages: [
        { id: 'st_1', title: 'Conquer Crownspire', description: 'Take the Aurellian capital by storm.', targetType: 'conquer', targetId: 'crownspire', targetCount: 1, progress: 0 },
      ],
    },

    // SHOGUNATE
    {
      id: 'chain_sho_1', title: 'The Rogue Ronin', type: 'chain', faction: 'shogunate',
      giverSettlementId: 'willowrest', difficulty: 1, status: 'available', isChain: true, chainOrder: 1,
      description: 'A disgraced swordsman extorts villagers near Willowrest. Track him down.',
      currentStage: 0, rewardGold: 640, rewardXp: 370, rewardRep: 18, rewardItemTemplateId: 'wpn_mizuhara_katana',
      stages: [
        {
          id: 'st_1', title: 'Intercept the Ronin Band', description: 'Defeat the rogue ronin and his followers.',
          targetType: 'defeat_army', targetCount: 1, progress: 0, enemyName: 'Ronin Shigeru',
          enemyUnits: [{ unitId: 'sho_ronin', count: 3 }, { unitId: 'sho_ashigaru', count: 4 }],
        },
        { id: 'st_2', title: 'Return to Willowrest', description: 'Bring word to Elder Haruki.', targetType: 'visit', targetId: 'willowrest', targetCount: 1, progress: 0 },
      ],
    },
    {
      id: 'chain_sho_2', title: 'Trial of Red Lotus', type: 'chain', faction: 'shogunate',
      giverSettlementId: 'mizuhara', difficulty: 3, status: 'available', isChain: true, chainOrder: 2,
      description: 'Win an arena bout and reclaim the misty shrine to earn eastern honors.',
      currentStage: 0, rewardGold: 1550, rewardXp: 820, rewardRep: 22, rewardItemTemplateId: 'wpn_lotus_katana',
      stages: [
        { id: 'st_1', title: 'Secure Bamboo Shrine', description: 'Capture or visit Misty Bamboo Shrine.', targetType: 'conquer', targetId: 'bamboo_shrine', targetCount: 1, progress: 0 },
      ],
    },
    {
      id: 'chain_sho_3', title: 'Fall of the Crimson Blade', type: 'chain', faction: 'shogunate',
      giverSettlementId: 'red_lotus', difficulty: 6, status: 'available', isChain: true, chainOrder: 3,
      description: 'Storm the Jade Throne and duel Kaito Kuroda for supremacy over the East.',
      currentStage: 0, rewardGold: 4600, rewardXp: 2300, rewardRep: 35, rewardItemTemplateId: 'wpn_crimson_muramasa',
      stages: [
        { id: 'st_1', title: 'Conquer Jade Throne', description: 'Seize the eastern capital.', targetType: 'conquer', targetId: 'jade_throne', targetCount: 1, progress: 0 },
      ],
    },

    // NORTHERN
    {
      id: 'chain_nor_1', title: 'Raiders of the Pine', type: 'chain', faction: 'northern',
      giverSettlementId: 'pinewatch', difficulty: 1, status: 'available', isChain: true, chainOrder: 1,
      description: 'Drive back northern deserters harassing Pinewatch before winter deepens.',
      currentStage: 0, rewardGold: 620, rewardXp: 360, rewardRep: 18, rewardItemTemplateId: 'wpn_fjord_axe',
      stages: [
        {
          id: 'st_1', title: 'Crush the Deserters', description: 'Eliminate the raiding band near Pinewatch.',
          targetType: 'defeat_army', targetCount: 1, progress: 0, enemyName: 'Frost Deserters',
          enemyUnits: [{ unitId: 'nor_thrall', count: 5 }, { unitId: 'nor_tracker', count: 2 }],
        },
        { id: 'st_2', title: 'Visit Frostholm', description: 'Deliver word of the victory to Jarl Astrid.', targetType: 'visit', targetId: 'frostholm', targetCount: 1, progress: 0 },
      ],
    },
    {
      id: 'chain_nor_2', title: "Hunt at Wolf's Den", type: 'chain', faction: 'northern',
      giverSettlementId: 'frostholm', difficulty: 3, status: 'available', isChain: true, chainOrder: 2,
      description: 'Claim the brigand fortress at Wolf’s Den and win two skirmishes.',
      currentStage: 0, rewardGold: 1580, rewardXp: 850, rewardRep: 22, rewardItemTemplateId: 'wpn_berserker_axe',
      stages: [
        { id: 'st_1', title: "Conquer Wolf's Den", description: 'Clear out Hakon Redblade’s camp.', targetType: 'conquer', targetId: 'wolfs_den', targetCount: 1, progress: 0 },
      ],
    },
    {
      id: 'chain_nor_3', title: 'King of the Fjord', type: 'chain', faction: 'northern',
      giverSettlementId: 'bears_crossing', difficulty: 6, status: 'available', isChain: true, chainOrder: 3,
      description: 'Challenge High Jarl Bjorn and seize Winterhold.',
      currentStage: 0, rewardGold: 4600, rewardXp: 2300, rewardRep: 35, rewardItemTemplateId: 'arm_frostborn_plate',
      stages: [
        { id: 'st_1', title: 'Conquer Winterhold', description: 'Topple the White Wolf’s capital.', targetType: 'conquer', targetId: 'winterhold', targetCount: 1, progress: 0 },
      ],
    },

    // STEPPE
    {
      id: 'chain_ste_1', title: 'Stolen Horses of Windcamp', type: 'chain', faction: 'steppe',
      giverSettlementId: 'windcamp', difficulty: 1, status: 'available', isChain: true, chainOrder: 1,
      description: 'Outlaws rustled prized steppe colts. Recover the herd.',
      currentStage: 0, rewardGold: 640, rewardXp: 365, rewardRep: 18, rewardItemTemplateId: 'mnt_steppe_steed',
      stages: [
        {
          id: 'st_1', title: 'Run Down the Rustlers', description: 'Defeat the horse thieves on the open steppe.',
          targetType: 'defeat_army', targetCount: 1, progress: 0, enemyName: 'Grassland Rustlers',
          enemyUnits: [{ unitId: 'bandit_thug', count: 4 }, { unitId: 'ste_herder', count: 3 }],
        },
      ],
    },
    {
      id: 'chain_ste_2', title: 'Ride the Golden Roads', type: 'chain', faction: 'steppe',
      giverSettlementId: 'golden_grass', difficulty: 3, status: 'available', isChain: true, chainOrder: 2,
      description: 'Visit Wind Pass Fort and prove your riders in two field victories.',
      currentStage: 0, rewardGold: 1520, rewardXp: 820, rewardRep: 22, rewardItemTemplateId: 'wpn_khan_lance',
      stages: [
        { id: 'st_1', title: 'Win Two Battles', description: 'Claim dominance across the plains.', targetType: 'win_battles', targetCount: 2, progress: 0 },
        { id: 'st_2', title: 'Scout Wind Pass Fort', description: 'Ride east to Wind Pass Fort.', targetType: 'visit', targetId: 'wind_pass', targetCount: 1, progress: 0 },
      ],
    },
    {
      id: 'chain_ste_3', title: 'Banner of Skyhold', type: 'chain', faction: 'steppe',
      giverSettlementId: 'thunder_crossing', difficulty: 6, status: 'available', isChain: true, chainOrder: 3,
      description: 'Defeat Temur Altai and claim the Storm Khan’s golden citadel.',
      currentStage: 0, rewardGold: 4650, rewardXp: 2350, rewardRep: 35, rewardItemTemplateId: 'wpn_storm_bow',
      stages: [
        { id: 'st_1', title: 'Conquer Skyhold', description: 'Take the Steppe Khanate capital.', targetType: 'conquer', targetId: 'skyhold', targetCount: 1, progress: 0 },
      ],
    },

    // SUNFIRE
    {
      id: 'chain_sun_1', title: 'Caravan to Qamar', type: 'chain', faction: 'sunfire',
      giverSettlementId: 'amber_oasis', difficulty: 1, status: 'available', isChain: true, chainOrder: 1,
      description: 'Desert raiders ambush spice trains between Amber Oasis and Qamar.',
      currentStage: 0, rewardGold: 680, rewardXp: 380, rewardRep: 18, rewardItemTemplateId: 'wpn_sunfire_blade',
      stages: [
        {
          id: 'st_1', title: 'Route Dune Ambushers', description: 'Break the corsair ambush on the spice road.',
          targetType: 'defeat_army', targetCount: 1, progress: 0, enemyName: 'Sand Corsairs',
          enemyUnits: [{ unitId: 'bandit_thug', count: 5 }, { unitId: 'sun_archer', count: 2 }],
        },
        { id: 'st_2', title: 'Deliver Spice Manifest', description: 'Reach Qamar safely.', targetType: 'visit', targetId: 'qamar', targetCount: 1, progress: 0 },
      ],
    },
    {
      id: 'chain_sun_2', title: 'Secrets of Salt Dunes', type: 'chain', faction: 'sunfire',
      giverSettlementId: 'qamar', difficulty: 3, status: 'available', isChain: true, chainOrder: 2,
      description: 'Clear the corsairs hiding among the Salt Dune Ruins.',
      currentStage: 0, rewardGold: 1680, rewardXp: 870, rewardRep: 24, rewardItemTemplateId: 'wpn_viper_dagger',
      stages: [
        { id: 'st_1', title: 'Conquer Salt Dune Ruins', description: 'Claim the buried tombs.', targetType: 'conquer', targetId: 'salt_dunes', targetCount: 1, progress: 0 },
      ],
    },
    {
      id: 'chain_sun_3', title: 'Crown of the Dunes', type: 'chain', faction: 'sunfire',
      giverSettlementId: 'sandgate', difficulty: 6, status: 'available', isChain: true, chainOrder: 3,
      description: 'Overthrow the Golden Serpent at Golden Crescent.',
      currentStage: 0, rewardGold: 4800, rewardXp: 2400, rewardRep: 35, rewardItemTemplateId: 'amu_sunfire',
      stages: [
        { id: 'st_1', title: 'Conquer Golden Crescent', description: 'Take the Sultanate capital.', targetType: 'conquer', targetId: 'golden_crescent', targetCount: 1, progress: 0 },
      ],
    },

    // MERCHANT REPUBLIC
    {
      id: 'chain_mer_1', title: 'Smugglers of the Bay', type: 'chain', faction: 'merchant',
      giverSettlementId: 'saltbrook', difficulty: 1, status: 'available', isChain: true, chainOrder: 1,
      description: 'Break up armed bandits cutting off Saltbrook’s harbor roads.',
      currentStage: 0, rewardGold: 700, rewardXp: 370, rewardRep: 18, rewardItemTemplateId: 'wpn_republic_spatha',
      stages: [
        {
          id: 'st_1', title: 'Disperse Bay Raiders', description: 'Defeat the brigands harassing Saltbrook.',
          targetType: 'defeat_army', targetCount: 1, progress: 0, enemyName: 'Harbor Highwaymen',
          enemyUnits: [{ unitId: 'bandit_thug', count: 5 }, { unitId: 'mer_crossbow_novice', count: 2 }],
        },
        { id: 'st_2', title: 'Report to Maravista', description: 'Deliver the tariff ledger.', targetType: 'visit', targetId: 'maravista', targetCount: 1, progress: 0 },
      ],
    },
    {
      id: 'chain_mer_2', title: 'Corrupt Guild Charter', type: 'chain', faction: 'merchant',
      giverSettlementId: 'goldharbor', difficulty: 3, status: 'available', isChain: true, chainOrder: 2,
      description: 'Claim the neutral free-port of Crossroads Post and win a bout in its arena.',
      currentStage: 0, rewardGold: 1800, rewardXp: 890, rewardRep: 24, rewardItemTemplateId: 'wpn_arbalest',
      stages: [
        { id: 'st_1', title: 'Win an Arena Duel', description: 'Prove your champion status in any Arena.', targetType: 'arena_win', targetCount: 1, progress: 0 },
        { id: 'st_2', title: 'Visit Grand Portus', description: 'Present the charter to the Senate.', targetType: 'visit', targetId: 'grand_portus', targetCount: 1, progress: 0 },
      ],
    },
    {
      id: 'chain_mer_3', title: 'Grand Marshal’s Mandate', type: 'chain', faction: 'merchant',
      giverSettlementId: 'bastion', difficulty: 6, status: 'available', isChain: true, chainOrder: 3,
      description: 'Defeat Lorenzo Bellini and claim Grand Portus.',
      currentStage: 0, rewardGold: 5000, rewardXp: 2450, rewardRep: 35, rewardItemTemplateId: 'wpn_marshal_halberd',
      stages: [
        { id: 'st_1', title: 'Conquer Grand Portus', description: 'Capture the wealthiest capital on the continent.', targetType: 'conquer', targetId: 'grand_portus', targetCount: 1, progress: 0 },
      ],
    },
  ];

  // Prioritize player's starting faction chains first, keeping all 18 in the world
  return chains.sort((a, b) => (a.faction === faction ? -1 : b.faction === faction ? 1 : 0));
}

export function generateRepeatableQuest(settlementId: string, playerLevel: number): QuestState {
  const settlement = SETTLEMENT_MAP[settlementId] || SETTLEMENTS[0];
  const types: QuestType[] = ['bandit_extermination', 'courier', 'bounty', 'patrol', 'caravan_escort', 'arena'];
  const picked = types[Math.floor(Math.random() * types.length)];
  const diff = Math.min(6, Math.max(1, settlement.difficulty + (Math.random() > 0.7 ? 1 : 0))) as 1 | 2 | 3 | 4 | 5 | 6;
  const goldScale = Math.round((200 + diff * 180 + playerLevel * 18) * (0.9 + Math.random() * 0.25));
  const xpScale = Math.round(140 + diff * 115 + playerLevel * 12);

  if (picked === 'courier') {
    const target = settlement.connectedTo[Math.floor(Math.random() * settlement.connectedTo.length)] || 'crossroads_post';
    const targetDef = SETTLEMENT_MAP[target] || SETTLEMENTS[0];
    return {
      id: nextQuestId('q_cou'),
      title: `Courier to ${targetDef.name}`,
      type: 'courier', faction: settlement.faction, giverSettlementId: settlementId,
      description: `Carry sealed dispatches from ${settlement.name} to ${targetDef.name}.`,
      difficulty: diff, status: 'available', currentStage: 0,
      rewardGold: Math.round(goldScale * 0.8), rewardXp: Math.round(xpScale * 0.8), rewardRep: 8,
      stages: [{
        id: 's1', title: `Deliver to ${targetDef.name}`,
        description: `Travel to ${targetDef.name} and open the settlement.`,
        targetType: 'visit', targetId: targetDef.id, targetCount: 1, progress: 0,
      }],
    };
  }

  if (picked === 'arena' && settlement.hasArena) {
    return {
      id: nextQuestId('q_arn'),
      title: `${settlement.name} Pit Challenge`,
      type: 'arena', faction: settlement.faction, giverSettlementId: settlementId,
      description: `Step into the sands of ${settlement.name}'s arena and defeat a challenger.`,
      difficulty: diff, status: 'available', currentStage: 0,
      rewardGold: Math.round(goldScale * 1.15), rewardXp: Math.round(xpScale * 1.1), rewardRep: 12,
      stages: [{
        id: 's1', title: 'Win an Arena Duel',
        description: 'Claim victory in any settlement Arena.',
        targetType: 'arena_win', targetCount: 1, progress: 0,
      }],
    };
  }

  const enemyLabel =
    picked === 'bounty'
      ? ['Red Hal', 'Corvo the Knife', 'Varga Blackfang', 'Soren the Hound'][Math.floor(Math.random() * 4)]
      : picked === 'caravan_escort'
      ? 'Caravan Raiders'
      : 'Outlaw Warband';

  const countBase = Math.max(4, Math.min(20, 4 + diff * 2));
  const units =
    diff <= 2
      ? [{ unitId: 'bandit_thug', count: countBase }, { unitId: 'bandit_archer', count: Math.max(2, Math.floor(countBase / 2)) }]
      : diff <= 4
      ? [{ unitId: 'bandit_raider', count: countBase }, { unitId: 'bandit_rider', count: Math.max(2, diff) }, { unitId: 'bandit_archer', count: 4 }]
      : [{ unitId: 'bandit_chief', count: 2 }, { unitId: 'bandit_rider', count: 6 }, { unitId: 'bandit_raider', count: 10 }];

  return {
    id: nextQuestId('q_bat'),
    title: picked === 'bounty' ? `Bounty: ${enemyLabel}` : `Clear ${enemyLabel}`,
    type: picked === 'bounty' ? 'bounty' : 'bandit_extermination',
    faction: settlement.faction, giverSettlementId: settlementId,
    description: `Defeat ${enemyLabel} threatening the roads around ${settlement.name}.`,
    difficulty: diff, status: 'available', currentStage: 0,
    rewardGold: goldScale, rewardXp: xpScale, rewardRep: 10 + diff * 2,
    stages: [{
      id: 's1', title: `Defeat ${enemyLabel}`,
      description: `Track down and defeat ${enemyLabel} on the battlefield.`,
      targetType: 'defeat_army', targetCount: 1, progress: 0,
      enemyName: enemyLabel, enemyUnits: units,
    }],
  };
}
