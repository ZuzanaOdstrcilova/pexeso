import { useEffect, useState } from "react";
import { useTolgee, useTranslate } from "@tolgee/react";
import { saveConfig, type Config } from "./config";
import { closeOpen, deal, flip, isDone, type Game } from "./game";
import { EndDialog } from "./components/EndDialog";
import { GameScreen } from "./components/GameScreen";
import { Hero } from "./components/Picture";
import { SettingsDialog } from "./components/SettingsDialog";
import { SettingsForm } from "./components/SettingsForm";

const WAIT = 1800;      // jak dlouho (ms) zůstane špatná dvojice odkrytá
const FINISH = 1200;    // za jak dlouho po poslední dvojici se ukáže konec hry

export function App({ initial }: { initial: Config }) {
  const { t } = useTranslate();
  const tolgee = useTolgee();
  const [config, setConfig] = useState(initial);     // volby rozdané hry
  const [draft, setDraft] = useState(initial);       // volby ve formuláři, platí až po rozdání
  const [game, setGame] = useState<Game | null>(null);
  const [dialog, setDialog] = useState<"settings" | "end" | null>(null);

  // Rozhraní mluví jazykem, který hráč zná; při výběru se přepne hned.
  const language = game && dialog !== "settings" ? config.a : draft.a;
  useEffect(() => { void tolgee.changeLanguage(language); document.documentElement.lang = language; }, [tolgee, language]);
  const title = t("ui.title");
  useEffect(() => { document.title = title; }, [title]);

  function start(next: Config) {
    setConfig(next);
    setGame(deal(next));
    setDialog(null);
    scrollTo(0, 0);
  }
  function submit() {
    saveConfig(draft);
    start(draft);
  }
  function openSettings() {
    setDraft(config);
    setDialog("settings");
  }

  // Špatná dvojice se po chvíli zakryje.
  const mismatch = game?.open.length === 2 ? game.open.join() : null;
  useEffect(() => {
    if (!mismatch) return;
    const timer = setTimeout(() => setGame(g => g && closeOpen(g)), WAIT);
    return () => clearTimeout(timer);
  }, [mismatch, game?.id]);

  // Konec hry. Když mezitím hráč otevře nastavení, už se neukáže.
  const finishedId = game && isDone(game) ? game.id : null;
  useEffect(() => {
    if (!finishedId) return;
    const timer = setTimeout(() => setDialog(open => open ?? "end"), FINISH);
    return () => clearTimeout(timer);
  }, [finishedId]);

  if (!game) return (
    <main id="setup">
      <div className="intro"><h1>{title}</h1><Hero /></div>
      <SettingsForm value={draft} onChange={setDraft} onSubmit={submit} />
    </main>
  );
  return <>
    <GameScreen key={game.id} game={game} config={config}
      onFlip={i => setGame(g => g && flip(g, i))} onShuffle={() => start(config)} onSettings={openSettings} />
    {dialog === "settings" && <SettingsDialog onClose={() => setDialog(null)}>
      <SettingsForm value={draft} onChange={setDraft} onSubmit={submit} />
    </SettingsDialog>}
    {dialog === "end" && <EndDialog game={game} lang={config.b}
      onClose={() => setDialog(d => d === "end" ? null : d)} onSettings={openSettings} onAgain={() => start(config)} />}
  </>;
}
