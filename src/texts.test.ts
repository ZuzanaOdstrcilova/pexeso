// Hlídá texty stažené z Tolgee: spustí se před každým zveřejněním a chybu ukáže dřív, než se dostane do hry.
import { expect, test } from "vitest";
import { BASE, LANGS, LEVELS, TEXTS, topicsFor, wordsFor } from "./content";
import { pronounce } from "./pronunciation";

const base = TEXTS[BASE];
const params = (text = "") => [...text.matchAll(/\{(\w+)\}/g)].map(m => m[1]).sort().join();

test("hra má jazyky, témata a obě strany hry", () => {
  expect(LANGS.length).toBeGreaterThanOrEqual(2);
  expect(LANGS).toContain(BASE);
  for (const a of LANGS) for (const b of LANGS) if (a !== b) expect(topicsFor(a, b).length, `${a}-${b}`).toBeGreaterThan(0);
});

test.each(LANGS)("%s: texty rozhraní jsou přeložené a mají stejné proměnné", lang => {
  for (const key of Object.keys(base).filter(k => k.startsWith("ui."))) {
    expect(TEXTS[lang][key], key).toBeTruthy();
    expect(params(TEXTS[lang][key]), key).toBe(params(base[key]));
  }
});

test.each(LANGS)("%s: slovo se v tématu neopakuje, jinak by dvojice nebyla jednoznačná", lang => {
  for (const topic of topicsFor(BASE, lang === BASE ? LANGS.find(l => l !== BASE)! : lang)) for (const level of LEVELS) {
    const words = wordsFor(topic, level, lang, lang).map(w => w.a);
    expect(words.filter((w, i) => words.indexOf(w) !== i), `${topic}/${level}`).toEqual([]);
  }
});

test("výslovnost", () => {
  expect(pronounce("câine", "ro")).toBe("kyjne");
  expect(pronounce("la mantequilla", "es")).toBe("la mantekija");
  expect(pronounce("el perro", "es")).toBe("el perro");
  expect(pronounce("ida y vuelta", "es")).toBe("ida i buelta");
  expect(pronounce("el pingüino", "es")).toBe("el pinguino");
  expect(pronounce("găină", "ro")).toBe("gəinə");
  expect(pronounce("frontieră", "ro")).toBe("frontyjerə");
  expect(pronounce("fier de călcat", "ro")).toBe("fjer de kəlkat");
  expect(pronounce("butter", "en")).toBe("");
  expect(pronounce("pes", "cs")).toBe("");
});
