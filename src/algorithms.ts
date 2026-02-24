/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Point {
  x: number;
  y: number;
}

export enum Direction {
  UP = 'UP',
  DOWN = 'DOWN',
  LEFT = 'LEFT',
  RIGHT = 'RIGHT',
}

/**
 * Queue Data Structure (FIFO)
 * Used for managing the snake's body segments.
 */
export class Queue<T> {
  private items: T[] = [];

  enqueue(item: T): void {
    this.items.push(item);
  }

  dequeue(): T | undefined {
    return this.items.shift();
  }

  peek(): T | undefined {
    return this.items[0];
  }

  get length(): number {
    return this.items.length;
  }

  toArray(): T[] {
    return [...this.items];
  }

  clear(): void {
    this.items = [];
  }
}

/**
 * BFS (Breadth-First Search) Algorithm
 * Finds the shortest path from head to food in the grid.
 * Demonstrates graph traversal logic.
 */
export function findShortestPath(
  head: Point, 
  target: Point, 
  body: Point[], 
  gridSize: number
): Point[] {
  const queue: { p: Point, path: Point[] }[] = [{ p: head, path: [] }];
  const visited = new Set(body.map(p => `${p.x},${p.y}`));
  
  while (queue.length > 0) {
    const { p, path } = queue.shift()!;
    if (p.x === target.x && p.y === target.y) return path;

    // Directions: Up, Down, Left, Right
    const neighbors = [
      { x: p.x, y: p.y - 1 },
      { x: p.x, y: p.y + 1 },
      { x: p.x - 1, y: p.y },
      { x: p.x + 1, y: p.y }
    ];

    for (const next of neighbors) {
      const key = `${next.x},${next.y}`;
      if (
        next.x >= 0 && next.x < gridSize && 
        next.y >= 0 && next.y < gridSize && 
        !visited.has(key)
      ) {
        visited.add(key);
        queue.push({ p: next, path: [...path, next] });
      }
    }
  }
  return []; // No path found
}
