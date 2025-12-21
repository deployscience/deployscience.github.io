const packKey = (x: number, y: number) =>
  ((x & 0xffff) << 16) ^ (y & 0xffff);

export class SpatialHash {
  private cellSize: number;
  private readonly grid = new Map<number, number[]>();
  private readonly activeKeys: number[] = [];

  constructor(cellSize: number) {
    this.cellSize = Math.max(1, cellSize);
  }

  setCellSize(size: number) {
    this.cellSize = Math.max(1, size);
    this.grid.clear();
    this.activeKeys.length = 0;
  }

  reset() {
    for (let i = 0; i < this.activeKeys.length; i += 1) {
      const key = this.activeKeys[i];
      const bucket = this.grid.get(key);
      if (bucket) {
        bucket.length = 0;
      }
    }
    this.activeKeys.length = 0;
  }

  private hash(x: number, y: number) {
    const xi = Math.floor(x / this.cellSize);
    const yi = Math.floor(y / this.cellSize);
    return packKey(xi, yi);
  }

  insert(x: number, y: number, index: number) {
    const key = this.hash(x, y);
    let bucket = this.grid.get(key);
    if (!bucket) {
      bucket = [];
      this.grid.set(key, bucket);
    }
    if (bucket.length === 0) {
      this.activeKeys.push(key);
    }
    bucket.push(index);
  }

  forEachNeighbor(
    x: number,
    y: number,
    callback: (neighborIndex: number) => void,
  ) {
    const xi = Math.floor(x / this.cellSize);
    const yi = Math.floor(y / this.cellSize);
    for (let ox = -1; ox <= 1; ox += 1) {
      for (let oy = -1; oy <= 1; oy += 1) {
        const key = packKey(xi + ox, yi + oy);
        const bucket = this.grid.get(key);
        if (!bucket || bucket.length === 0) continue;
        for (let i = 0; i < bucket.length; i += 1) {
          callback(bucket[i]);
        }
      }
    }
  }
}
