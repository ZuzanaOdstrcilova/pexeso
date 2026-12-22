import { expect, test } from "vitest";
import { bestVoice } from "./speech";

const voice = (name: string, lang: string) => ({ name, lang, voiceURI: name, localService: true });

test("hlas se vybírá podle jazyka, nikdy cizí", () => {
  const voices = [voice("Daniel", "en-GB"), voice("Samantha", "en-US"), voice("Eddy (Rumunština)", "ro-RO"), voice("Ioana", "ro_RO")];
  expect(bestVoice(voices, "ro")?.name).toBe("Ioana");
  expect(bestVoice(voices, "en")?.name).toBe("Daniel");
  expect(bestVoice(voices, "cs")).toBeUndefined();
});
