import { TacticalCommand, UnitRole } from '../../data/types';

export interface AIDecision {
  mode: 'attack' | 'kite' | 'hold' | 'follow' | 'retreat' | 'flank';
  moveX: number;
  moveY: number;
  shouldAttack: boolean;
}

export interface AIActor {
  x: number;
  y: number;
  range: number;
  isRanged: boolean;
  isMounted: boolean;
  role: UnitRole;
  homeX: number;
  homeY: number;
  hp: number;
  maxHp: number;
  morale: number;
}

export function decideAlliedBehavior(
  unit: AIActor,
  target: AIActor | null,
  heroX: number,
  heroY: number,
  command: TacticalCommand
): AIDecision {
  if (command === 'retreat') {
    return { mode: 'retreat', moveX: 60, moveY: unit.homeY, shouldAttack: false };
  }
  if (command === 'follow' || command === 'protect_hero') {
    const distHero = Math.hypot(heroX - unit.x, heroY - unit.y);
    if (distHero > (command === 'protect_hero' ? 110 : 145) && !unit.isRanged) {
      return { mode: 'follow', moveX: heroX, moveY: heroY, shouldAttack: false };
    }
    if (target && Math.hypot(target.x - heroX, target.y - heroY) < 260) {
      return { mode: 'attack', moveX: target.x, moveY: target.y, shouldAttack: Math.hypot(target.x - unit.x, target.y - unit.y) <= unit.range };
    }
    return { mode: 'follow', moveX: heroX - 48, moveY: heroY, shouldAttack: false };
  }
  if (command === 'hold' && !unit.isRanged) {
    if (target && Math.hypot(target.x - unit.x, target.y - unit.y) < Math.max(130, unit.range + 30)) {
      return { mode: 'attack', moveX: target.x, moveY: target.y, shouldAttack: Math.hypot(target.x - unit.x, target.y - unit.y) <= unit.range };
    }
    return { mode: 'hold', moveX: unit.homeX, moveY: unit.homeY, shouldAttack: false };
  }
  if (!target) {
    return { mode: 'hold', moveX: unit.homeX, moveY: unit.homeY, shouldAttack: false };
  }

  const dist = Math.hypot(target.x - unit.x, target.y - unit.y);

  // Ranged units & mounted archers keep safe spacing
  if (unit.isRanged) {
    const kiteDist = unit.role === 'mounted_archer' ? 210 : 145;
    if (dist < kiteDist) {
      const dx = unit.x - target.x;
      const dy = unit.y - target.y;
      const len = Math.max(1, Math.hypot(dx, dy));
      return {
        mode: 'kite',
        moveX: unit.x + (dx / len) * 120,
        moveY: unit.y + (dy / len) * 70,
        shouldAttack: unit.role === 'mounted_archer' && dist <= unit.range,
      };
    }
    if (command === 'archers_hold') {
      return { mode: 'hold', moveX: unit.homeX, moveY: unit.homeY, shouldAttack: dist <= unit.range };
    }
    return {
      mode: 'attack',
      moveX: target.x,
      moveY: target.y,
      shouldAttack: dist <= unit.range,
    };
  }

  // Cavalry flanking command
  if (command === 'cavalry_flank' && unit.isMounted && dist > 160) {
    const offsetY = unit.y < 360 ? -95 : 95;
    return { mode: 'flank', moveX: target.x, moveY: target.y + offsetY, shouldAttack: false };
  }

  return {
    mode: 'attack',
    moveX: target.x,
    moveY: target.y,
    shouldAttack: dist <= unit.range,
  };
}
