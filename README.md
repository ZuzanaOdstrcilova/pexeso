# Jazykové pexeso

Pexeso na učení slovíček: https://zuzanaodstrcilova.github.io/pexeso/

React + Vite, texty a slova z projektu Pexeso v [Tolgee](https://app.tolgee.io/projects/37496). Databázi ani server hra nemá.

## Spuštění

```bash
npm install
npm run dev
```

Hra běží na http://localhost:8347. `npm test` zkontroluje pravidla a texty, `npm run build` připraví hru ke zveřejnění.

## Kde co je

- `src/i18n/`: texty a slova pro každý jazyk. Neupravují se ručně, stahují se z Tolgee.
- `src/pronunciation.ts`: pravidla výslovnosti pro španělštinu a rumunštinu.
- `public/audio/`: nahrávky slov, vyrábí je `scripts/audio.ts`.
- `src/img/`: obrázky témat, `<téma>.webp`.
- `src/content.ts`: skládá z textů nabídku jazyků, témat a slov.
- `src/game.ts`: pravidla hry.
- `src/components/`: obrazovky a karty, vlajky jsou ve `Flag.tsx`.

## Nová slova, témata a jazyky

Přidávají se v Tolgee, základní jazyk je čeština.

- **Slovo:** klíč `words.<téma>.<obtížnost>.<slovo>`, obtížnost je `easy`, `medium` nebo `hard`.
- **Téma:** název `ui.topic.<téma>`. Ve hře se objeví, když má v každé obtížnosti aspoň 12 slov přeložených do obou jazyků. Obrázek patří do `src/img/`.
- **Jazyk:** název `ui.language.<jazyk>` a přeložená slova. Vlajka patří do `Flag.tsx`, pravidla výslovnosti (nejsou nutná) do `src/pronunciation.ts`.

Do hry se dostanou takhle:

- na počítači: `npm run pull` (klíč v souboru `.env`, vzor je `.env.example`), pak nahrát na GitHub
- na GitHubu: Actions → Zveřejnit hru → Run workflow (klíč v tajném nastavení `TOLGEE_API_KEY` nebo `PEXESO_API`)

## Nahrávky slov

Po přidání nebo změně slov spusť na Macu `npm run audio` (klíč `GEMINI_API_KEY` v souboru `.env`) a nahrávky nahraj na GitHub. Namluví se jen chybějící slova. Slovo bez nahrávky hra jen nepřečte. Zveřejnění přes Run workflow nahrávky nevyrábí.
