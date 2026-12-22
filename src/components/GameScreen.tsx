import { useTranslate } from "@tolgee/react";
import type { Config } from "../config";
import type { Game } from "../game";
import { CardButton } from "./CardButton";
import { Picture } from "./Picture";

type Props = { game: Game; config: Config; onFlip: (index: number) => void; onShuffle: () => void; onSettings: () => void };

const icon = { width: 24, height: 24, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true } as const;

export function GameScreen({ game, config, onFlip, onShuffle, onSettings }: Props) {
  const { t } = useTranslate();
  const points = game.matched.length;   // jeden bod za každou správnou dvojici
  const pointsLabel = t("ui.game.points", { count: points });
  return (
    <main id="game">
      <header>
        <p id="summary"><Picture topic={config.topic} /><span>{t("ui.game.title", { topic: t(`ui.topic.${config.topic}`).toLocaleLowerCase(config.a) })}</span></p>
        {/* key: animace se spustí při každém novém bodu */}
        <p id="points" key={points} role="img" className={points ? "bump" : undefined} aria-label={pointsLabel} title={pointsLabel}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="#ffd066" stroke="#ffd066" strokeWidth="1.5" strokeLinejoin="round" aria-hidden="true"><path d="M12.0 2.3L14.9 8.8L22.0 9.6L16.8 14.3L18.2 21.3L12.0 17.8L5.8 21.3L7.2 14.3L2.0 9.6L9.1 8.8Z" /></svg>
          <b>{points}</b>
        </p>
        <button type="button" id="restart" aria-label={t("ui.game.shuffle")} title={t("ui.game.shuffle")} onClick={onShuffle}>
          <svg {...icon}><path d="M21 12a9 9 0 1 1-9-9c2.520 0 4.930 1 6.740 2.740L21 8M21 3v5h-5" /></svg>
        </button>
        <button type="button" id="back" aria-label={t("ui.game.change")} title={t("ui.game.change")} onClick={onSettings}>
          <svg {...icon}><path d="M10.3 5.2L10.5 2.3L13.5 2.3L13.7 5.2L15.6 6.0L17.8 4.1L19.9 6.2L18.0 8.4L18.8 10.3L21.7 10.5L21.7 13.5L18.8 13.7L18.0 15.6L19.9 17.8L17.8 19.9L15.6 18.0L13.7 18.8L13.5 21.7L10.5 21.7L10.3 18.8L8.4 18.0L6.2 19.9L4.1 17.8L6.0 15.6L5.2 13.7L2.3 13.5L2.3 10.5L5.2 10.3L6.0 8.4L4.1 6.2L6.2 4.1L8.4 6.0Z" /><circle cx="12" cy="12" r="3" /></svg>
        </button>
      </header>
      <p id="hint" role="status">{game.hint && t(game.hint.key, game.hint.params)}</p>
      <div id="board">
        {game.cards.map((card, i) => {
          const done = game.matched.includes(card.pair);
          return <CardButton key={i} card={card} lang={config[card.side]} done={done} up={done || game.open.includes(i)}
            refused={game.refused?.card === i ? game.refused.count : 0}
            /* params zvlášť: „language“ je jinak vlastní volba funkce t() */
            backLabel={t({ key: "ui.game.card_label", params: { number: i + 1, language: t(`ui.language.${config[card.side]}`) } })}
            onFlip={() => onFlip(i)} />;
        })}
      </div>
    </main>
  );
}
