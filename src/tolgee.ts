import { DevTools, FormatSimple, Tolgee } from "@tolgee/react";
import { BASE, TEXTS } from "./content";

// Texty jsou součástí hry (src/i18n), za běhu se z Tolgee nic nestahuje.
// Při vývoji jde texty upravovat přímo ve hře (Alt + klik), když je v .env.local klíč VITE_TOLGEE_API_KEY.
// Do zveřejněné verze se klíč nedostane.
const editing = import.meta.env.DEV && import.meta.env.VITE_TOLGEE_API_KEY
  ? { apiUrl: "https://app.tolgee.io", apiKey: import.meta.env.VITE_TOLGEE_API_KEY as string } : {};

export const createTolgee = (language: string) => Tolgee()
  .use(DevTools())
  .use(FormatSimple())
  .init({ language, fallbackLanguage: BASE, staticData: TEXTS, ...editing });
