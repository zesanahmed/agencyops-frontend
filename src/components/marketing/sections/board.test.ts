import { describe, expect, it } from "vitest";
import { COLUMN_CAPACITY, START, step } from "./board";

describe("task board simulation", () => {
  it("never puts more cards in a column than the fixed board height can hold", () => {
    let cards = START;
    for (let tick = 0; tick < 600; tick++) {
      cards = step(cards, tick);
      for (const col of [0, 1, 2, 3]) expect(cards.filter((c) => c.col === col).length).toBeLessThanOrEqual(COLUMN_CAPACITY);
      expect(cards.filter((c) => c.col === 3).length).toBeLessThanOrEqual(2);
      expect(new Set(cards.map((c) => c.id)).size).toBe(cards.length);
    }
  });
});
