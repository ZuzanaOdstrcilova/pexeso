// Čtení slov nahlas hlasem, který má zařízení. Jazyk se neodhaduje: každé slovo dostane kód jazyka i konkrétní hlas.
// Když zařízení hlas pro daný jazyk nemá, slovo se nepřečte, aby neznělo s cizí výslovností.
const REGION: Record<string, string> = { cs: "cs-CZ", en: "en-GB", es: "es-ES", ro: "ro-RO" };
const NOVELTY = /eloquence|espeak|compact\.(albert|bad|bahh|bells|boing|bubbles|cellos|jester|organ|superstar|trinoids|whisper|wobble|zarvox)|\b(Eddy|Flo|Grandma|Grandpa|Reed|Rocko|Sandy|Shelley)\b/i;

const synth = typeof speechSynthesis === "undefined" ? null : speechSynthesis;
type Voice = Pick<SpeechSynthesisVoice, "name" | "lang" | "voiceURI" | "localService">;

/** Nejlepší hlas pro jazyk: správná země, ne robotický, uložený v zařízení. */
export function bestVoice<V extends Voice>(voices: V[], lang: string): V | undefined {
  const code = (v: V) => v.lang.replace("_", "-").toLowerCase();   // Android píše ro_RO
  const score = (v: V) => (NOVELTY.test(`${v.name} ${v.voiceURI}`) ? 0 : 4) + (code(v) === REGION[lang]?.toLowerCase() ? 2 : 0) + (v.localService ? 1 : 0)
    + (/premium|enhanced|natural|neural/i.test(v.name) ? 3 : 0);
  return voices.filter(v => code(v).split("-")[0] === lang).sort((x, y) => score(y) - score(x))[0];
}

/** Zavolá se, když prohlížeč dodatečně načte hlasy. Vrací funkci pro odhlášení. */
export function onVoices(listener: () => void) {
  synth?.addEventListener?.("voiceschanged", listener);
  return () => synth?.removeEventListener?.("voiceschanged", listener);
}
/** Počet načtených hlasů; 0 znamená, že je prohlížeč ještě nemá. */
export const voiceCount = () => synth?.getVoices().length ?? 0;
export const hasVoice = (lang: string) => !!synth && !!bestVoice(synth.getVoices(), lang);
voiceCount();   // první dotaz hlasy teprve začne načítat

let current: SpeechSynthesisUtterance | null = null;   // odkaz brání tomu, aby prohlížeč slovo zahodil uprostřed čtení
let cancelWait = () => {};
export function speak(text: string, lang: string) {
  if (!synth) return;
  stopSpeaking();
  // Hlasy se načítají se zpožděním: první slovo na ně počká.
  if (!voiceCount()) {
    const off = onVoices(() => { if (voiceCount()) speak(text, lang); });
    const timer = setTimeout(off, 3000);
    cancelWait = () => { off(); clearTimeout(timer); };
    return;
  }
  const voice = bestVoice(synth.getVoices(), lang);
  if (!voice) return;
  current = new SpeechSynthesisUtterance(text);
  current.voice = voice;
  current.lang = voice.lang.replace("_", "-");
  current.rate = 0.9;
  synth.speak(current);
}
export function stopSpeaking() { cancelWait(); synth?.cancel(); }
