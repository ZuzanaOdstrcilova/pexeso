// Obsah hry. Všechno se čte ze souborů src/i18n/<jazyk>.json, které se stahují z Tolgee:
//   words.<téma>.<obtížnost>.<slovo>, ui.topic.<téma>, ui.language.<jazyk>
// Nové téma nebo jazyk přidaný v Tolgee se proto ve hře objeví sám, jakmile má dost přeložených slov.
export type Texts = Record<string, string>;

const files = import.meta.glob<Texts>("./i18n/*.json", { eager: true, import: "default" });
export const TEXTS: Record<string, Texts> = Object.fromEntries(
  Object.entries(files).map(([path, texts]) => [path.match(/([^/]+)\.json$/)![1], texts]));

export const BASE = "cs";
export const PAIRS = 12;
export const LEVELS = ["easy", "medium", "hard"] as const;
export type Level = (typeof LEVELS)[number];

// Pořadí v nabídce; co tu není, zařadí se na konec.
const TOPIC_ORDER = ["slovesa", "zvirata", "jidlo", "domov", "cestovani", "telo", "obleceni", "priroda", "skola", "vlastnosti", "rodina", "prace"];
const LANG_ORDER = ["cs", "en", "es", "ro"];
const inOrder = (order: string[]) => (x: string, y: string) =>
  (order.indexOf(x) + 1 || 999) - (order.indexOf(y) + 1 || 999) || x.localeCompare(y);

const base = TEXTS[BASE];
const ids = (prefix: string) => Object.keys(base).filter(k => k.startsWith(prefix)).map(k => k.slice(prefix.length));
const ALL_TOPICS = ids("ui.topic.").sort(inOrder(TOPIC_ORDER));

/** Slova tématu a obtížnosti přeložená do obou jazyků. */
export function wordsFor(topic: string, level: Level, a: string, b: string): { a: string; b: string }[] {
  const prefix = `words.${topic}.${level}.`;
  return Object.keys(base)
    .filter(k => k.startsWith(prefix) && TEXTS[a]?.[k] && TEXTS[b]?.[k])
    .map(k => ({ a: TEXTS[a][k], b: TEXTS[b][k] }));
}

/** Témata, která mají pro dvojici jazyků dost slov ve všech obtížnostech. */
export const topicsFor = (a: string, b: string) =>
  ALL_TOPICS.filter(topic => LEVELS.every(level => wordsFor(topic, level, a, b).length >= PAIRS));

export const LANGS = ids("ui.language.")
  .filter(id => TEXTS[id] && topicsFor(BASE, id).length > 0)
  .sort(inOrder(LANG_ORDER));
