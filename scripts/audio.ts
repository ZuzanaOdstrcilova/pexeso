// Namluví slova přes Gemini do public/audio. Vyrobí jen chybějící nahrávky a smaže ty, které už žádné slovo nepoužívá.
// Slova posílá v dávkách: je to za poloviční cenu a neplatí limit 10 slov za minutu. Dávka trvá minuty, výjimečně hodiny.
// Klíč GEMINI_API_KEY patří do souboru .env. Převod do m4a potřebuje Mac.
//   npm run audio                  všechny jazyky
//   npm run audio -- ro            jen rumunština
//   npm run audio -- ro --vzorek   jen 10 rumunských slov na poslech
// Po přerušení stačí spustit znovu, rozdělané dávky jsou v .audio-davky.json a znovu se neplatí.
import { execFile } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { promisify } from "node:util";
import { audioName } from "../src/audioName.ts";

type Item = { response?: { candidates?: { content?: { parts?: { inlineData?: { data?: string } }[] } }[] }; error?: { message?: string }; metadata?: { key?: string } };
type Job = { name: string; lang: string; keys: string[] };

const run = promisify(execFile);
const LANGUAGES: Record<string, string> = { cs: "cs-CZ", en: "en-GB", es: "es-ES", ro: "ro-RO" };
// Samotné krátké slovo hlas často řekne s anglickým přízvukem nebo ho „zahraje“ (smích). Po větě v daném jazyce ho přečte správně.
const INTRO: Record<string, string> = {
  cs: "Poslouchejte a opakujte slovo v češtině.", en: "Listen and repeat the word in British English.",
  es: "Escuchen y repitan la palabra en español.", ro: "Ascultați și repetați cuvântul în limba română.",
};
const MODEL = "gemini-3.8-flash-tts", VOICE = "Kore", SAMPLE = 10, BATCH = 150, POLL = 15_000;
const API = "https://generativelanguage.googleapis.com/v1beta/";
const root = join(import.meta.dirname, ".."), pending = join(root, ".audio-davky.json");

const key = process.env.GEMINI_API_KEY;
if (!key) { console.error("Chybí GEMINI_API_KEY v souboru .env."); process.exit(1); }
const args = process.argv.slice(2);
const sample = args.includes("--vzorek");
const langs = args.filter(a => !a.startsWith("--"));
for (const lang of langs) if (!LANGUAGES[lang]) { console.error(`Neznámý jazyk: ${lang}`); process.exit(1); }

const wait = (ms: number) => new Promise(done => setTimeout(done, ms));
const file = (lang: string, name: string) => join(root, "public/audio", lang, `${name}.m4a`);

async function call(path: string, body?: unknown) {
  const response = await fetch(API + path, {
    method: body ? "POST" : "GET",
    headers: { "x-goog-api-key": key!, "content-type": "application/json" },
    body: body && JSON.stringify(body),
  });
  if (!response.ok) throw new Error(`Gemini: chyba ${response.status} ${(await response.text()).slice(0, 300)}`);
  return response.json();
}

const jobs: Job[] = existsSync(pending) ? JSON.parse(readFileSync(pending, "utf8")) : [];
const save = () => jobs.length ? writeFileSync(pending, JSON.stringify(jobs)) : rmSync(pending, { force: true });
const tmp = mkdtempSync(join(tmpdir(), "pexeso-"));
let failed = 0;

/** Z nahrávky věty a slova (WAV, 24 kHz, 16 bitů, mono) nechá jen slovo za nejdelší pauzou. */
function cutWord(wav: Buffer): Buffer | null {
  const from = wav.indexOf("data") + 8, FRAME = 240;   // 10 ms
  const end = Math.min(wav.length, from + wav.readUInt32LE(from - 4));   // za zvukem je ještě značka C2PA, ta by zněla jako šum
  const loud: boolean[] = [];
  for (let i = from; i + FRAME * 2 <= end; i += FRAME * 2) {
    let peak = 0;
    for (let k = i; k < i + FRAME * 2; k += 2) peak = Math.max(peak, Math.abs(wav.readInt16LE(k)));
    loud.push(peak > 500);
  }
  const last = loud.lastIndexOf(true);
  let pause = 0, longest = 0, start = -1;
  for (let i = 0; i < last; i++) {
    if (!loud[i]) { pause++; continue; }
    if (pause > longest && i > 50) { longest = pause; start = i; }
    pause = 0;
  }
  if (longest < 20 || last - start > 220) return null;
  const data = Buffer.from(wav.subarray(from + Math.max(0, start - 5) * FRAME * 2, Math.min(end, from + (last + 9) * FRAME * 2)));
  const fade = Math.min(720, data.length >> 1);   // posledních 30 ms do ztracena, ať konec nelupne
  for (let k = 0; k < fade; k++) {
    const at = data.length - (fade - k) * 2;
    data.writeInt16LE(Math.round(data.readInt16LE(at) * (1 - k / fade)), at);
  }
  const header = Buffer.from(wav.subarray(0, from));
  header.writeUInt32LE(from - 8 + data.length, 4);
  header.writeUInt32LE(data.length, from - 4);
  return Buffer.concat([header, data]);
}

async function store(job: Job, items: Item[]) {
  for (const item of items) {
    const name = item.metadata?.key ?? "";
    const spoken = Buffer.from(item.response?.candidates?.[0]?.content?.parts?.find(p => p.inlineData)?.inlineData?.data ?? "", "base64");
    const wav = spoken.toString("latin1", 0, 4) === "RIFF" ? cutWord(spoken) : null;
    if (!job.keys.includes(name) || !wav) { failed++; continue; }
    const from = join(tmp, `${name}.wav`), to = join(tmp, `${name}.m4a`);
    writeFileSync(from, wav);
    await run("afconvert", ["-f", "m4af", "-d", "aac", "-b", "32000", from, to]);
    renameSync(to, file(job.lang, name));
    rmSync(from);
  }
}

try {
  for (const lang of langs.length ? langs : Object.keys(LANGUAGES)) {
    const texts: Record<string, string> = JSON.parse(readFileSync(join(root, "src/i18n", `${lang}.json`), "utf8"));
    const words = [...new Set(Object.keys(texts).filter(k => k.startsWith("words.")).map(k => texts[k]))];
    const names = new Map(words.map(w => [audioName(w), w]));
    if (names.size !== words.length) throw new Error("Dvě slova mají stejný název nahrávky.");
    const dir = join(root, "public/audio", lang);
    mkdirSync(dir, { recursive: true });
    for (const f of readdirSync(dir)) if (!names.has(f.replace(/\.m4a$/, ""))) rmSync(join(dir, f));
    const sent = new Set(jobs.filter(j => j.lang === lang).flatMap(j => j.keys));
    const chosen = sample ? [...names].filter((_, i) => i % Math.ceil(names.size / SAMPLE) === 0) : [...names];
    const queue = chosen.filter(([name]) => !existsSync(file(lang, name)) && !sent.has(name));
    console.log(`${lang}: k namluvení ${queue.length} z ${words.length}`);
    while (queue.length) {
      const part = queue.splice(0, BATCH);
      const requests = part.map(([name, text]) => ({
        request: {
          contents: [{ role: "user", parts: [{ text: `${INTRO[lang]} <long pause> ${text[0].toUpperCase()}${text.slice(1)}.` }] }],
          generationConfig: {
            responseModalities: ["AUDIO"],
            speechConfig: { languageCode: LANGUAGES[lang], voiceConfig: { prebuiltVoiceConfig: { voiceName: VOICE } } },
          },
        },
        metadata: { key: name },
      }));
      const { name } = await call(`models/${MODEL}:batchGenerateContent`, { batch: { display_name: `pexeso-${lang}`, input_config: { requests: { requests } } } });
      jobs.push({ name, lang, keys: part.map(([n]) => n) });
      save();
    }
  }
  while (jobs.length) {
    for (const job of [...jobs]) {
      const status = await call(job.name).catch(error => { if (/chyba 4/.test(String(error))) throw error; return null; });   // výpadek internetu přečká
      const state: string = status?.metadata?.state ?? "";
      if (!/SUCCEEDED|FAILED|EXPIRED|CANCELLED/.test(state)) continue;
      if (state.endsWith("SUCCEEDED")) {
        const output = status.response ?? status.metadata.output;
        await store(job, output?.inlinedResponses?.inlinedResponses ?? []);
      } else { failed += job.keys.length; console.error(`${job.lang}: dávka skončila stavem ${state}`); }
      jobs.splice(jobs.indexOf(job), 1);
      save();
      console.log(`${job.lang}: hotovo ${readdirSync(join(root, "public/audio", job.lang)).length}, zbývá dávek ${jobs.length}`);
    }
    if (jobs.length) await wait(POLL);
  }
  if (failed) { console.error(`Nepovedlo se ${failed} slov, spusť příkaz znovu.`); process.exitCode = 1; }
} catch (error) {
  console.error(`${error instanceof Error ? error.message : error}\nHotové nahrávky zůstaly, další spuštění naváže.`);
  process.exitCode = 1;
} finally { rmSync(tmp, { recursive: true, force: true }); }
