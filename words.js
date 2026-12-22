// Jazyky a témata ve hře. Texty a slovíčka jsou v locales.js (z Tolgee, klíče words.<téma>.<obtížnost>.<slovo>).
// Nový jazyk: přidej ho v Tolgee, stáhni překlady, doplň řádek sem, vlajku do flags.js a název ui.language.<id> do Tolgee.
const LANGS = [
  { id: "cs" },
  { id: "en" },
  { id: "es" },
  { id: "ro" },
];

const TOPICS = [
  { id: "slovesa", icon: "🏃" },
  { id: "zvirata", icon: "🦊" },
  { id: "jidlo", icon: "🥐" },
  { id: "domov", icon: "🛋️" },
  { id: "cestovani", icon: "🧳" },
  { id: "telo", icon: "🧍" },
  { id: "obleceni", icon: "👗" },
  { id: "priroda", icon: "🌳" },
  { id: "skola", icon: "📚" },
  { id: "vlastnosti", icon: "🐘" },
  { id: "rodina", icon: "👪" },
  { id: "prace", icon: "🧑‍🍳" },
];

// Slova tématu a obtížnosti, jen ta přeložená do obou jazyků.
function wordsFor(topic, level, a, b) {
  const prefix = `words.${topic}.${level}.`;
  return Object.keys(LOCALES.cs).filter(k => k.startsWith(prefix) && LOCALES[a][k] && LOCALES[b][k])
    .map(k => ({ [a]: LOCALES[a][k], [b]: LOCALES[b][k] }));
}
