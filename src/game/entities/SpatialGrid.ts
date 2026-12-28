export interface SpatialItem {
  id: string;
  x: number;
  y: number;
  side: 'ally' | 'enemy';
  dead: boolean;
}

export class SpatialGrid<T extends SpatialItem> {
  private cellSize: number;
  private cells = new Map<string, T[]>();

  constructor(cellSize = 96) {
    this.cellSize = cellSize;
  }

  private key(cx: number, cy: number): string {
    return `${cx},${cy}`;
  }

  clear(): void {
    this.cells.clear();
  }

  insert(item: T): void {
    const cx = Math.floor(item.x / this.cellSize);
    const cy = Math.floor(item.y / this.cellSize);
    const k = this.key(cx, cy);
    let bucket = this.cells.get(k);
    if (!bucket) {
      bucket = [];
      this.cells.set(k, bucket);
    }
    bucket.push(item);
  }

  queryRadius(x: number, y: number, radius: number, filterSide?: 'ally' | 'enemy'): T[] {
    const rCells = Math.ceil(radius / this.cellSize);
    const cx = Math.floor(x / this.cellSize);
    const cy = Math.floor(y / this.cellSize);
    const rSq = radius * radius;
    const out: T[] = [];

    for (let dx = -rCells; dx <= rCells; dx++) {
      for (let dy = -rCells; dy <= rCells; dy++) {
        const bucket = this.cells.get(this.key(cx + dx, cy + dy));
        if (!bucket) continue;
        for (let i = 0; i < bucket.length; i++) {
          const item = bucket[i];
          if (item.dead) continue;
          if (filterSide && item.side !== filterSide) continue;
          const dSq = (item.x - x) ** 2 + (item.y - y) ** 2;
          if (dSq <= rSq) out.push(item);
        }
      }
    }
    return out;
  }

  findNearest(x: number, y: number, side: 'ally' | 'enemy', maxRadius = 900): T | null {
    const candidates = this.queryRadius(x, y, maxRadius, side);
    let best: T | null = null;
    let bestDistSq = Infinity;
    for (let i = 0; i < candidates.length; i++) {
      const c = candidates[i];
      const dSq = (c.x - x) ** 2 + (c.y - y) ** 2;
      if (dSq < bestDistSq) {
        bestDistSq = dSq;
        best = c;
      }
    }
    return best;
  }
}
