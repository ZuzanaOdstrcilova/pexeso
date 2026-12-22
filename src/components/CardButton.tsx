import { useEffect, useRef, type CSSProperties } from "react";
import type { Card } from "../game";
import { Flag } from "./Flag";

type Props = { card: Card; lang: string; up: boolean; done: boolean; refused: number; backLabel: string; onFlip: () => void };

// Délka pro velikost písma: nejdelší slovo, u víceslovných textů aspoň část celku, aby se vešly do řádků.
const textLen = (text: string, min: number) => Math.max(min, text.length / 2.2, ...text.split(" ").map(w => w.length));

export function CardButton({ card, lang, up, done, refused, backLabel, onFlip }: Props) {
  const ref = useRef<HTMLButtonElement>(null);
  // Zatřesení, když hráč klepne na druhou kartu se stejnou vlajkou.
  useEffect(() => {
    if (refused && !matchMedia("(prefers-reduced-motion: reduce)").matches)
      ref.current?.animate([0, -5, 5, 0].map(x => ({ transform: `translateX(${x}px)` })), 300);
  }, [refused]);
  const style = { "--len": textLen(card.text, 4), ...(card.sound && { "--sound-len": textLen(card.sound, 6) }) } as CSSProperties;
  return (
    <button ref={ref} type="button" style={style} aria-label={up ? card.text : backLabel} onClick={onFlip}
      className={["card", card.side, card.sound && "spoken", up && "up", done && "done"].filter(Boolean).join(" ")}>
      <span className="inner">
        <span className="back"><Flag lang={lang} /></span>
        <span className="face">
          <span className="word" lang={lang}>{card.text}</span>
          {card.sound && <span className="sound" aria-hidden="true">[{card.sound}]</span>}
        </span>
      </span>
    </button>
  );
}
