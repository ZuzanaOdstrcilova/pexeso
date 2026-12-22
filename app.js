const $ = id => document.getElementById(id);
const lang = id => LANGS.find(l => l.id === id);
const SAVE = "pexeso";
// Rozhraní mluví jazykem, který hráč zná. Chybějící překlad nahradí čeština.
const t = (key, params = {}) => (LOCALES[cfg.a][key] || LOCALES.cs[key] || key).replace(/\{(\w+)\}/g, (m, p) => params[p] ?? m);
const langName = id => t(`ui.language.${id}`);
const store = {
  get(k, fallback) { try { return JSON.parse(localStorage.getItem(k)) ?? fallback; } catch { return fallback; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* hra funguje i bez ukládání */ } },
};

// Obtížnost určují slova (words.js), pravidla jsou vždy stejná.
const LEVELS = ["easy", "medium", "hard"];
const PAIRS = 12;
const WAIT = 1800;   // jak dlouho (ms) zůstane špatná dvojice odkrytá
const cfg = { topic: "slovesa", a: "cs", b: "en", level: "medium", ...store.get(SAVE, {}) };
if (!lang(cfg.a) || !lang(cfg.b)) { cfg.a = "cs"; cfg.b = "en"; }   // uložený jazyk už nemusí být v nabídce
let game;

/* ---------- Výběr hry ---------- */

function picks(box, name, items, current, onPick) {
  box.replaceChildren(...items.map(({ value, label, icon }) => {
    const el = document.createElement("label");
    el.className = "pick";
    const input = Object.assign(document.createElement("input"), { type: "radio", name, checked: value === current });
    input.onchange = () => onPick(value);
    el.append(input);
    if (icon) el.append(Object.assign(document.createElement("span"), { className: "icon", innerHTML: ART[value] ?? icon, ariaHidden: "true" }));
    el.append(Object.assign(document.createElement("span"), { textContent: label }));
    return el;
  }));
}

// Texty z index.html: data-t je klíč pro obsah, data-t-label pro popisek čtečky.
function renderTexts() {
  document.documentElement.lang = cfg.a;
  document.title = t("ui.title");
  for (const el of document.querySelectorAll("[data-t]")) el.textContent = t(el.dataset.t);
  for (const el of document.querySelectorAll("[data-t-label]")) {
    el.ariaLabel = t(el.dataset.tLabel);
    if (el.tagName === "BUTTON") el.title = el.ariaLabel;   // ikony bez textu: popisek po najetí myší
  }
}

function renderSetup() {
  renderTexts();
  picks($("topics"), "topic", TOPICS.map(({ id, icon }) => ({ value: id, label: t(`ui.topic.${id}`), icon })), cfg.topic, v => cfg.topic = v);
  picks($("levels"), "level", LEVELS.map(id => ({ value: id, label: t(`ui.level.${id}`) })), cfg.level, v => { cfg.level = v; });
  for (const id of ["langA", "langB"]) $(id).replaceChildren(...LANGS.map(l => new Option(langName(l.id), l.id)));
  showLangs();
}

function showLangs() {
  for (const s of ["a", "b"]) {
    $("lang" + s.toUpperCase()).value = cfg[s];
    $("flag" + s.toUpperCase()).innerHTML = FLAGS[cfg[s]];
  }
}

// Když vyberu stejný jazyk na obou stranách, prohodí se.
function setLang(side, value) {
  const other = side === "a" ? "b" : "a";
  if (cfg[other] === value) cfg[other] = cfg[side];
  cfg[side] = value;
  renderSetup();
}
$("langA").onchange = e => setLang("a", e.target.value);
$("langB").onchange = e => setLang("b", e.target.value);
$("form").onsubmit = e => {
  e.preventDefault();
  store.set(SAVE, cfg);
  before = null;
  $("settings").close();
  start();
};

/* ---------- Hra ---------- */

function shuffle(list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Délka pro velikost písma: nejdelší slovo, u víceslovných textů aspoň část celku, aby se vešly do řádků.
const textLen = (text, min) => Math.max(min, text.length / 2.2, ...text.split(" ").map(w => w.length));
const soundText = sound => Object.assign(document.createElement("span"), { className: "sound", textContent: `[${sound}]`, ariaHidden: "true" });

function start() {
  clearTimeout(game?.timer);
  const words = shuffle(wordsFor(cfg.topic, cfg.level, cfg.a, cfg.b)).slice(0, PAIRS);
  const cards = shuffle(words.flatMap((w, pair) => ["a", "b"].map(side => ({ pair, side, text: w[cfg[side]],
    sound: side === "b" ? pronounce(w[cfg.b], cfg.b) : "" }))));
  game = { words, cards, open: [], done: 0, timer: null };

  $("setup").hidden = true;
  $("game").hidden = false;
  $("summary").innerHTML = `${ART[cfg.topic] ?? ""}<span></span>`;
  $("summary").lastChild.textContent = t("ui.game.title", { topic: t(`ui.topic.${cfg.topic}`).toLocaleLowerCase(cfg.a) });
  cards.forEach((card, i) => {
    card.el = document.createElement("button");
    card.el.type = "button";
    card.el.className = `card ${card.side}`;
    card.el.innerHTML = '<span class="inner"><span class="back"></span><span class="face"><span class="word"></span></span></span>';
    card.el.querySelector(".back").innerHTML = FLAGS[cfg[card.side]];
    const face = card.el.querySelector(".word");
    face.textContent = card.text;
    face.lang = cfg[card.side];
    card.el.style.setProperty("--len", textLen(card.text, 4));
    if (card.sound) {
      card.el.querySelector(".face").append(soundText(card.sound));
      card.el.classList.add("spoken");
      card.el.style.setProperty("--sound-len", textLen(card.sound, 6));
    }
    card.el.onclick = () => flip(card);
    card.label = up => card.el.ariaLabel = up ? card.text : t("ui.game.card_label", { number: i + 1, language: langName(cfg[card.side]) });
    card.label(false);
  });
  $("board").replaceChildren(...cards.map(c => c.el));
  layout();
  hint();
  showPoints();
  scrollTo(0, 0);
}

// Rozložení se přepočítá i při otočení telefonu uprostřed hry.
function layout() {
  if (!game) return;
  const cols = innerWidth <= 640 || innerHeight > innerWidth ? 4 : innerHeight <= 500 ? 8 : 6;
  $("board").style.setProperty("--cols", cols);
  $("board").style.setProperty("--rows", Math.ceil(game.cards.length / cols));
}
addEventListener("resize", layout);

// Jeden bod za každou správnou dvojici.
function showPoints() {
  $("points").lastChild.textContent = game.done;
  $("points").ariaLabel = $("points").title = t("ui.game.points", { count: game.done });
  $("points").classList.toggle("bump", game.done > 0);
  if (game.done) $("points").getAnimations().forEach(a => { a.cancel(); a.play(); });
}

function hint(text = "") {
  $("hint").textContent = text;
}

function flip(card) {
  if (card.done) return;
  if (game.open.length === 2) closeOpen();      // klepnutím se nemusí čekat na otočení zpět
  if (game.open.includes(card)) return;
  if (game.open[0]?.side === card.side) {
    card.el.classList.remove("no");
    void card.el.offsetWidth;
    card.el.classList.add("no");
    return hint(t("ui.game.hint_other_flag"));
  }
  card.el.classList.add("up");
  card.label(true);
  game.open.push(card);
  if (game.open.length === 2) evaluate();
}

function evaluate() {
  const [x, y] = game.open;
  if (x.pair === y.pair) {
    for (const c of game.open) { c.done = true; c.el.classList.add("done"); }
    game.open = [];
    game.done++;
    showPoints();
    hint(t("ui.game.hint_match", { first: x.text, second: y.text }));
    if (game.done === game.words.length) game.timer = setTimeout(finish, 1200);
  } else {
    hint(t("ui.game.hint_no_match"));
    game.timer = setTimeout(closeOpen, WAIT);
  }
}

function closeOpen() {
  clearTimeout(game.timer);
  for (const c of game.open) { c.el.classList.remove("up"); c.label(false); }
  game.open = [];
  hint();
}

function finish() {
  $("recap").replaceChildren(...game.words.map(w => {
    const li = document.createElement("li");
    const learned = document.createElement("span");
    learned.append(Object.assign(document.createElement("b"), { textContent: w[cfg.b], lang: cfg.b }));
    const sound = pronounce(w[cfg.b], cfg.b);
    if (sound) learned.append(soundText(sound));
    li.append(Object.assign(document.createElement("span"), { textContent: w[cfg.a] }), learned);
    return li;
  }));
  $("end").showModal();
}

// Nastavení nad rozehranou hrou. Formulář je jeden, z úvodní obrazovky se přesune do dialogu.
let before;   // volby před otevřením; vrátí se, když hráč nastavení jen zavře
function openSettings() {
  $("end").close();
  if (game.done === game.words.length) clearTimeout(game.timer);
  before = { ...cfg };
  $("settings").append($("form"));
  renderSetup();
  $("settings").showModal();
}
$("settings").onclose = () => {
  if (!before) return;                          // zavřelo se rozdáním nové hry
  Object.assign(cfg, before);
  before = null;
  renderTexts();
};
$("closeSettings").onclick = () => $("settings").close();
$("settings").onclick = e => { if (e.target === $("settings")) $("settings").close(); };   // klepnutí vedle okna
$("back").onclick = $("endBack").onclick = openSettings;
$("restart").onclick = start;
document.querySelector(".intro").insertAdjacentHTML("beforeend", ART.hero);
$("endArt").innerHTML = ART.end;
$("again").onclick = () => { $("end").close(); start(); };

renderSetup();

// Instalace na plochu a hraní bez internetu. Při otevření souboru z disku (file://) to prohlížeč nedovolí.
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("sw.js").catch(() => {});
