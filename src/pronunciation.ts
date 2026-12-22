// Výslovnost slov, která se hráč učí. Vždy český přepis, ať má aplikace jakýkoli jazyk.
// Skládá se podle pravidel, takže funguje i pro nová slova z Tolgee. Jazyk bez pravidel výslovnost neukazuje
// (čeština, angličtina).
// Zvláštní znaky: ə = krátké neurčité e, th = jazyk mezi zuby.
type Rule = [RegExp, string];
const steps = (word: string, rules: Rule[]) => rules.reduce((w, [from, to]) => w.replace(from, to), word);

// Velká písmena jsou dočasné značky hlásek: X = ch, T = th, Y = rumunské â.
const SPANISH_IRREGULAR: Record<string, string> = { y: "i", leggings: "legins", "hámster": "chámster" };
const spanish = (word: string) => SPANISH_IRREGULAR[word] ?? steps(word, [
  [/^ps/, "s"],
  [/ch/g, "č"], [/ll/g, "J"], [/qu/g, "k"], [/gu(?=[eiéí])/g, "G"], [/ü/g, "u"],
  [/h/g, "H"], [/g(?=[eiéí])/g, "X"], [/j/g, "X"], [/c(?=[eiéí])/g, "T"], [/z/g, "T"], [/c/g, "k"],
  [/v/g, "b"], [/x/g, "ks"], [/ñ/g, "ň"], [/y/g, "j"], [/([^aeiouáéíóú])j$/, "$1i"],
  [/i(?=[aeouáéóú])/g, "j"], [/([aeoáéó])i/g, "$1j"], [/H/g, ""], [/G/g, "g"], [/J/g, "j"],
]);

const ROMANIAN_IRREGULAR: Record<string, string> = {
  vitae: "vite", "făină": "fəinə", "găină": "gəinə", "caisă": "kaisə", craniu: "kranju", taxi: "taksi", "stewardesă": "stjuardesə",
  egoist: "egoist", pinguin: "pinguin", sutien: "sutijen", material: "materijal", liliac: "lilijak",
  electrician: "električijan", politician: "političijan", sociabil: "sočijabil", negocia: "negočija",
};
const romanian = (word: string, verb: boolean) => ROMANIAN_IRREGULAR[word] ?? steps(word, [
  [/^ex(?=[aeiouăâî])/, "egz"], [/x/g, "ks"], [/j/g, "ž"], [/ș/g, "š"], [/[âî]/g, "Y"], [/ă/g, "ə"], [/rr/g, "r"],
  [/chea/g, "Kja"], [/ghea/g, "Gja"], [/chi(?=[aou])/g, "Kj"], [/ch(?=[ei])/g, "K"], [/gh(?=[ei])/g, "G"],
  [/ce(?=a)/g, "Č"], [/ge(?=a)/g, "Ž"], [/ci(?=[aou])/g, "Č"], [/gi(?=[aou])/g, "Ž"], [/šea/g, "ša"],
  // koncové i se u podstatných jmen skoro neslyší, u sloves (a dormi) ano
  ...(verb ? [] : [[/([aeiouəY].*)ci$/, "$1Č"], [/([aeiouəY].*[^aeiouəY])i$/, "$1j"]] as Rule[]),
  [/c(?=[ei])/g, "Č"], [/g(?=[ei])/g, "Ž"], [/c/g, "k"], [/ț/g, "c"],
  [/([aeiouəY].*[^aeiouəY])i(?=er[eə]?$)/, "$1ij"],
  [/([^aeiouəY])ie$/, "$1ije"], [/([^aeiouəY][rl])ie/g, "$1ije"],
  [/([aeouəY])i/g, "$1j"], [/(^|[^aeiouəY])i(?=[ae])/g, "$1j"],
  [/K/g, "k"], [/G/g, "g"], [/Č/g, "č"], [/Ž/g, "dž"],
]);

// České ti, di, ni se čte měkce, tvrdé i se proto v českém přepisu píše jako y.
const toCzech = (word: string) => steps(word, [[/([dtn])i/g, "$1y"], [/([dtn])í/g, "$1ý"], [/X/g, "ch"], [/T/g, "th"], [/Y/g, "y"]]);

const RULES: Record<string, (word: string, words: string[]) => string> = {
  es: spanish,
  ro: (word, words) => romanian(word, words[0] === "a" && word !== "a"),
};

export function pronounce(text: string, lang: string): string {
  const read = RULES[lang];
  const words = text.toLowerCase().split(" ");
  return read ? words.map(w => toCzech(read(w, words))).join(" ") : "";
}
