import { AIDecision, AIActor } from './AlliedAI';

export function decideEnemyBehavior(
  unit: AIActor,
  target: AIActor | null
): AIDecision {
  if (!target) {
    return { mode: 'hold', moveX: unit.homeX, moveY: unit.homeY, shouldAttack: false };
  }

  const dist = Math.hypot(target.x - unit.x, target.y - unit.y);

  // Low morale flee for non-elite units
  if (unit.morale <= 12 && unit.hp < unit.maxHp * 0.28) {
    return { mode: 'retreat', moveX: unit.x + 260, moveY: unit.homeY, shouldAttack: false };
  }

  if (unit.isRanged) {
    const kiteDist = unit.role === 'mounted_archer' ? 210 : 140;
    if (dist < kiteDist) {
      const dx = unit.x - target.x;
      const dy = unit.y - target.y;
      const len = Math.max(1, Math.hypot(dx, dy));
      return {
        mode: 'kite',
        moveX: unit.x + (dx / len) * 120,
        moveY: unit.y + (dy / len) * 60,
        shouldAttack: unit.role === 'mounted_archer' && dist <= unit.range,
      };
    }
    return {
      mode: 'attack',
      moveX: target.x,
      moveY: target.y,
      shouldAttack: dist <= unit.range,
    };
  }

  // Assassins flank slightly around melee toward exposed targets
  if (unit.role === 'assassin' && dist > 120) {
    const flankY = target.y + (unit.y < target.y ? -42 : 42);
    return { mode: 'flank', moveX: target.x, moveY: flankY, shouldAttack: false };
  }

  // Spearmen hold ground slightly tighter
  if ((unit.role === 'spearman' || unit.role === 'pikeman') && dist <= unit.range) {
    return { mode: 'attack', moveX: unit.x, moveY: unit.y, shouldAttack: true };
  }

  return {
    mode: 'attack',
    moveX: target.x,
    moveY: target.y,
    shouldAttack: dist <= unit.range,
  };
}
