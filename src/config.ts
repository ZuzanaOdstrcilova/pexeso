import { LANGS, LEVELS, topicsFor, type Level } from "./content";

/** Volby hry: téma, jazyk, který hráč zná (a), jazyk, který se učí (b), obtížnost slov a čtení nahlas. */
export type Config = { topic: string; a: string; b: string; level: Level; sound: boolean };

const KEY = "pexeso";
const DEFAULTS: Config = { topic: "slovesa", a: "cs", b: "en", level: "medium", sound: true };

/** Opraví volby, které už nejsou v nabídce (smazaný jazyk nebo téma). */
export function valid(cfg: Partial<Config>): Config {
  const { topic, a, b, level, sound } = { ...DEFAULTS, ...cfg };
  const langs = LANGS.includes(a) && LANGS.includes(b) && a !== b ? { a, b } : { a: DEFAULTS.a, b: DEFAULTS.b };
  const topics = topicsFor(langs.a, langs.b);
  return {
    ...langs,
    topic: topics.includes(topic) ? topic : topics[0],
    level: LEVELS.includes(level) ? level : DEFAULTS.level,
    sound: sound !== false,
  };
}

/** Když hráč vybere na obou stranách stejný jazyk, prohodí se. */
export function withLang(cfg: Config, side: "a" | "b", value: string): Config {
  const other = side === "a" ? "b" : "a";
  return valid({ ...cfg, [side]: value, [other]: cfg[other] === value ? cfg[side] : cfg[other] });
}

export function loadConfig(): Config {
  try { return valid(JSON.parse(localStorage.getItem(KEY) ?? "{}") ?? {}); } catch { return valid({}); }
}
export function saveConfig(cfg: Config) {
  try { localStorage.setItem(KEY, JSON.stringify(cfg)); } catch { /* hra funguje i bez ukládání */ }
}
