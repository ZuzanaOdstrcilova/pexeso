import type { Config } from "./config";
import { PAIRS, wordsFor } from "./content";
import { pronounce } from "./pronunciation";

export type Card = { pair: number; side: "a" | "b"; text: string; sound: string };
export type Hint = { key: string; params?: Record<string, string> } | null;
export type Game = {
  id: number;
  words: { a: string; b: string; sound: string }[];
  cards: Card[];
  open: number[];      // indexy otočených karet, které ještě nejsou dvojice
  matched: number[];   // nalezené dvojice
  hint: Hint;
  refused: { card: number; count: number } | null;   // karta se stejnou vlajkou, která se neotočila
};

function shuffle<T>(list: T[]): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

let lastId = 0;
export function deal({ topic, level, a, b }: Config): Game {
  const words = shuffle(wordsFor(topic, level, a, b)).slice(0, PAIRS).map(w => ({ ...w, sound: pronounce(w.b, b) }));
  const cards = shuffle(words.flatMap((w, pair): Card[] => [
    { pair, side: "a", text: w.a, sound: "" },
    { pair, side: "b", text: w.b, sound: w.sound },
  ]));
  return { id: ++lastId, words, cards, open: [], matched: [], hint: null, refused: null };
}

export const isDone = (game: Game) => game.matched.length === game.words.length;

/** Zakryje špatnou dvojici. */
export const closeOpen = (game: Game): Game => ({ ...game, open: [], hint: null });

/** Otočí kartu a vyhodnotí dvojici. */
export function flip(current: Game, index: number): Game {
  const card = current.cards[index];
  if (current.matched.includes(card.pair)) return current;
  const game = current.open.length === 2 ? closeOpen(current) : current;   // klepnutím se nemusí čekat na otočení zpět
  if (game.open.includes(index)) return game;
  const first = game.cards[game.open[0]];
  if (!first) return { ...game, open: [index] };
  if (first.side === card.side)
    return { ...game, hint: { key: "ui.game.hint_other_flag" }, refused: { card: index, count: (game.refused?.count ?? 0) + 1 } };
  if (first.pair === card.pair)
    return { ...game, open: [], matched: [...game.matched, card.pair], hint: { key: "ui.game.hint_match", params: { first: first.text, second: card.text } } };
  return { ...game, open: [...game.open, index], hint: { key: "ui.game.hint_no_match" } };
}
