import { useTranslate } from "@tolgee/react";
import type { Game } from "../game";
import { Dialog } from "./Dialog";
import { Picture } from "./Picture";

type Props = { game: Game; lang: string; onClose: () => void; onSettings: () => void; onAgain: () => void };

export function EndDialog({ game, lang, onClose, onSettings, onAgain }: Props) {
  const { t } = useTranslate();
  return (
    <Dialog id="end" aria-labelledby="endTitle" onClose={onClose}>
      <div id="endArt"><Picture topic="zvirata" /></div>
      <h2 id="endTitle">{t("ui.end.title")}</h2>
      <p id="endText">{t("ui.end.text")}</p>
      <ul id="recap">
        {game.words.map((w, i) => (
          <li key={i}>
            <span>{w.a}</span>
            <span><b lang={lang}>{w.b}</b>{w.sound && <span className="sound" aria-hidden="true">[{w.sound}]</span>}</span>
          </li>
        ))}
      </ul>
      <div className="actions">
        <button type="button" onClick={onSettings}>{t("ui.game.change")}</button>
        <button type="button" className="primary" data-autofocus onClick={onAgain}>{t("ui.end.again")}</button>
      </div>
    </Dialog>
  );
}
