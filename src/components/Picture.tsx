// Obrázky témat: src/img/<téma>.webp, všechny 234 × 203. Téma bez obrázku dostane barevnou plochu.
const files = import.meta.glob<string>("../img/*.webp", { eager: true, import: "default" });

export function Picture({ topic }: { topic: string }) {
  const src = files[`../img/${topic}.webp`];
  return src ? <img className="scene" src={src} width="234" height="203" alt="" /> : <span className="scene empty" />;
}

export const Hero = () => (
  <div className="hero">{["priroda", "zvirata", "cestovani"].map(topic => <Picture key={topic} topic={topic} />)}</div>
);
