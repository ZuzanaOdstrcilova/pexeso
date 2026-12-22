import { expect, test } from "vitest";
import { valid, withLang } from "./config";
import { closeOpen, deal, flip, isDone, type Game } from "./game";

const config = valid({ topic: "zvirata", a: "cs", b: "es", level: "easy" });
const at = (g: Game, pair: number, side: "a" | "b") => g.cards.findIndex(c => c.pair === pair && c.side === side);

test("rozdá 12 různých dvojic", () => {
  const g = deal(config);
  expect(g.cards).toHaveLength(24);
  expect(new Set(g.words.map(w => w.a)).size).toBe(12);
});

test("správná dvojice zůstane odkrytá a přidá bod", () => {
  let g = deal(config);
  g = flip(flip(g, at(g, 0, "a")), at(g, 0, "b"));
  expect(g.matched).toEqual([0]);
  expect(g.open).toEqual([]);
  expect(flip(g, at(g, 0, "a"))).toBe(g);
});

test("špatná dvojice bod nepřidá a zakryje se časem nebo dalším klepnutím", () => {
  let g = deal(config);
  g = flip(flip(g, at(g, 0, "a")), at(g, 1, "b"));
  expect(g.matched).toEqual([]);
  expect(closeOpen(g).open).toEqual([]);
  expect(flip(g, at(g, 2, "a")).open).toEqual([at(g, 2, "a")]);
});

test("druhá karta se stejnou vlajkou se neotočí", () => {
  let g = deal(config);
  g = flip(flip(g, at(g, 0, "a")), at(g, 1, "a"));
  expect(g.open).toEqual([at(g, 0, "a")]);
  expect(g.refused?.card).toBe(at(g, 1, "a"));
});

test("po všech dvojicích je konec", () => {
  let g = deal(config);
  for (let p = 0; p < 12; p++) g = flip(flip(g, at(g, p, "a")), at(g, p, "b"));
  expect(isDone(g)).toBe(true);
});

test("neplatné uložené volby se opraví, stejný jazyk se prohodí", () => {
  expect(valid({ a: "de", b: "cs", topic: "nic", level: "x" as never })).toEqual({ a: "cs", b: "en", topic: "slovesa", level: "medium", sound: false });
  expect(withLang(config, "a", "es")).toMatchObject({ a: "es", b: "cs" });
});
