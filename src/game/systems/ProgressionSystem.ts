import { AttributeKey, HeroState, SkillDef, WeaponType } from '../../data/types';
import { SKILLS } from '../../data/skills';

export const MAX_LEVEL = 100;
export const ATTR_POINTS_PER_LEVEL = 5;
export const PROF_POINTS_PER_LEVEL = 2;
export const SKILL_POINTS_PER_LEVEL = 1;

export function xpForLevel(level: number): number {
  return Math.round(140 * Math.pow(Math.max(1, level), 1.48));
}

export function grantHeroXp(hero: HeroState, amount: number): { hero: HeroState; levelsGained: number } {
  if (amount <= 0 || hero.level >= MAX_LEVEL) {
    return { hero, levelsGained: 0 };
  }
  let xp = hero.xp + Math.round(amount);
  let level = hero.level;
  let xpToNext = hero.xpToNext || xpForLevel(level);
  let attrPts = hero.attributePoints;
  let profPts = hero.proficiencyPoints;
  let skillPts = hero.skillPoints;
  let levelsGained = 0;

  while (xp >= xpToNext && level < MAX_LEVEL) {
    xp -= xpToNext;
    level += 1;
    levelsGained += 1;
    attrPts += ATTR_POINTS_PER_LEVEL;
    profPts += PROF_POINTS_PER_LEVEL;
    skillPts += SKILL_POINTS_PER_LEVEL;
    xpToNext = xpForLevel(level);
  }

  return {
    hero: {
      ...hero,
      level,
      xp,
      xpToNext,
      attributePoints: attrPts,
      proficiencyPoints: profPts,
      skillPoints: skillPts,
    },
    levelsGained,
  };
}

export function allocateAttribute(hero: HeroState, key: AttributeKey, amount = 1): HeroState {
  if (hero.attributePoints < amount || amount <= 0) return hero;
  return {
    ...hero,
    attributePoints: hero.attributePoints - amount,
    attributes: {
      ...hero.attributes,
      [key]: hero.attributes[key] + amount,
    },
  };
}

export function allocateProficiency(hero: HeroState, weapon: WeaponType, amount = 1): HeroState {
  const current = hero.proficiencies[weapon] ?? 0;
  const grant = Math.min(amount, hero.proficiencyPoints, 100 - current);
  if (grant <= 0) return hero;
  return {
    ...hero,
    proficiencyPoints: hero.proficiencyPoints - grant,
    proficiencies: {
      ...hero.proficiencies,
      [weapon]: current + grant,
    },
  };
}

export function checkSkillRequirements(hero: HeroState, skill: SkillDef): { ok: boolean; reason?: string } {
  const currentRank = hero.skills[skill.id] ?? 0;
  if (currentRank >= skill.maxRank) {
    return { ok: false, reason: 'Max rank reached' };
  }
  if (hero.level < skill.reqLevel) {
    return { ok: false, reason: `Requires Level ${skill.reqLevel}` };
  }
  if (skill.reqSkill && (hero.skills[skill.reqSkill] ?? 0) < 1) {
    const reqDef = SKILLS[skill.reqSkill];
    return { ok: false, reason: `Requires ${reqDef?.name ?? skill.reqSkill}` };
  }
  if (skill.reqAttr) {
    for (const [k, v] of Object.entries(skill.reqAttr)) {
      if ((hero.attributes[k as AttributeKey] ?? 0) < (v ?? 0)) {
        return { ok: false, reason: `Requires ${v} ${k}` };
      }
    }
  }
  if (skill.reqProf) {
    for (const [k, v] of Object.entries(skill.reqProf)) {
      if ((hero.proficiencies[k as WeaponType] ?? 0) < (v ?? 0)) {
        return { ok: false, reason: `Requires ${v} ${k} proficiency` };
      }
    }
  }
  return { ok: true };
}

export function upgradeSkill(hero: HeroState, skillId: string): HeroState {
  const skill = SKILLS[skillId];
  if (!skill || hero.skillPoints <= 0) return hero;
  if (!checkSkillRequirements(hero, skill).ok) return hero;

  const nextRank = (hero.skills[skillId] ?? 0) + 1;
  const activeSlots = [...hero.activeAbilitySlots];
  const passiveSlots = [...hero.passiveAuraSlots];

  // Auto-assign newly learned active/passive skills into first empty slot
  if (nextRank === 1) {
    if (skill.kind === 'active' && !activeSlots.includes(skillId)) {
      const emptyIdx = activeSlots.findIndex((s) => s === null);
      if (emptyIdx !== -1) activeSlots[emptyIdx] = skillId;
    } else if (skill.kind === 'passive' && !passiveSlots.includes(skillId)) {
      const emptyIdx = passiveSlots.findIndex((s) => s === null);
      if (emptyIdx !== -1) passiveSlots[emptyIdx] = skillId;
    }
  }

  return {
    ...hero,
    skillPoints: hero.skillPoints - 1,
    skills: {
      ...hero.skills,
      [skillId]: nextRank,
    },
    activeAbilitySlots: activeSlots,
    passiveAuraSlots: passiveSlots,
  };
}

export function grantWeaponProfXp(hero: HeroState, weapon: WeaponType, gain = 1): HeroState {
  const cur = hero.proficiencies[weapon] ?? 0;
  if (cur >= 100) return hero;
  return {
    ...hero,
    proficiencies: {
      ...hero.proficiencies,
      [weapon]: Math.min(100, cur + gain),
    },
  };
}
