/** Název nahrávky podle znění slova. Když se slovo v Tolgee změní, stará nahrávka se k němu nepoužije. */
export function audioName(text: string): string {
  let h = 0xcbf29ce484222325n;   // FNV-1a, 64 bitů
  for (const byte of new TextEncoder().encode(text)) h = BigInt.asUintN(64, (h ^ BigInt(byte)) * 0x100000001b3n);
  return h.toString(16).padStart(16, "0");
}
