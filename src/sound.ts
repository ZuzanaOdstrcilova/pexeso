// Čtení slov nahlas z hotových nahrávek (public/audio). Vyrábí je `npm run audio` přes Gemini.
import { audioName } from "./audioName";

type Word = { text: string; lang: string };
const files = new Map<string, Promise<string | null>>();   // adresa nahrávky -> načtený zvuk; null = nahrávka není
let player: HTMLAudioElement | null = null;
let last = 0;

function load({ text, lang }: Word) {
  const url = `${import.meta.env.BASE_URL}audio/${lang}/${audioName(text)}.m4a`;
  let file = files.get(url);
  if (!file) {
    file = fetch(url).then(async r => {
      if (!r.ok || r.headers.get("content-type")?.includes("html")) return null;
      return URL.createObjectURL(await r.blob());
    }).catch(() => { files.delete(url); return null; });   // bez internetu: příště to zkusí znovu
    files.set(url, file);
  }
  return file;
}
/** Načte slova rozdané hry předem, aby se ozvala hned po otočení karty. */
export function preload(words: Word[]) { for (const w of words) void load(w); }

export async function play(word: Word) {
  const mine = ++last;
  player ??= new Audio();
  player.pause();
  const src = await load(word);
  if (!src || mine !== last) return;   // nahrávka chybí, nebo se mezitím otočila další karta
  player.src = src;
  await player.play().catch(() => { /* prohlížeč přehrání nepovolil */ });
}
export function stop() { last++; player?.pause(); }
