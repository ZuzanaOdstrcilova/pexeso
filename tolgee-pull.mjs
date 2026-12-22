// Stáhne texty a slova z Tolgee do locales.js. Spuštění: node tolgee-pull.mjs
// Potřebuje soubor .env s řádkem TOLGEE_API_KEY=... (klíč projektu Pexeso s právem translations.view). Soubor .env nikam nenahrávej.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const at = file => join(import.meta.dirname, file);
if (existsSync(at(".env"))) process.loadEnvFile(at(".env"));
const URL_BASE = process.env.TOLGEE_API_URL || "https://app.tolgee.io";
const KEY = process.env.TOLGEE_API_KEY;
const stop = text => { console.error(text); process.exit(1); };
if (!KEY) stop("Chybí TOLGEE_API_KEY v souboru .env.");

const { LANGS, TOPICS } = new Function(readFileSync(at("words.js"), "utf8") + ";return { LANGS, TOPICS }")();

// Tolgee může klíče vrátit zanořené, hra je chce ploché: "ui.game.change".
const flat = (value, path = "", out = {}) => {
  if (value && typeof value === "object") for (const [k, v] of Object.entries(value)) flat(v, path ? `${path}.${k}` : k, out);
  else if (value) out[path] = value;
  return out;
};

const locales = {};
for (const { id } of LANGS) {
  const query = new URLSearchParams({ languages: id, format: "JSON", messageFormat: "ICU", structureDelimiter: "", zip: "false" });
  const res = await fetch(`${URL_BASE}/v2/projects/export?${query}`, { headers: { "X-API-Key": KEY } });
  if (!res.ok) stop(`Tolgee vrátilo chybu ${res.status} pro jazyk ${id}. Hra zůstala beze změny.`);
  locales[id] = flat(await res.json());
}

const base = Object.keys(locales.cs).sort();
if (!base.some(k => k.startsWith("words."))) stop("V Tolgee nejsou žádná česká slova. Hra zůstala beze změny.");

for (const { id } of LANGS) {
  const missing = base.filter(k => !locales[id][k]);
  console.log(`${id}: ${base.length - missing.length} z ${base.length}${missing.length ? `, chybí např. ${missing.slice(0, 5).join(", ")}` : ""}`);
  for (const t of TOPICS) for (const level of ["easy", "medium", "hard"]) {
    const n = Object.keys(locales[id]).filter(k => k.startsWith(`words.${t.id}.${level}.`)).length;
    if (n < 12) console.log(`  pozor: ${t.id}/${level} má jen ${n} slov, na plnou hru je potřeba 12`);
  }
  locales[id] = Object.fromEntries(base.filter(k => locales[id][k]).map(k => [k, locales[id][k]]));
}

writeFileSync(at("locales.js"),
  `// Všechny texty a slova. Soubor vytváří tolgee-pull.mjs, upravuj je v Tolgee, ne tady.\nconst LOCALES = ${JSON.stringify(locales, null, 2)};\n`);
// Nové číslo verze, aby prohlížeč nepoužil starý soubor.
writeFileSync(at("index.html"), readFileSync(at("index.html"), "utf8").replace(/\?v=(\d+)/g, (m, n) => `?v=${+n + 1}`));
console.log("Hotovo, obnov stránku s hrou.");
