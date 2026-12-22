// Obrázky témat jsou v img/<id tématu>.webp, všechny ve stejné velikosti.
const picture = id => `<img class="scene" src="img/${id}.webp" width="234" height="203" alt="">`;
const ART = Object.fromEntries(TOPICS.map(({ id }) => [id, picture(id)]));
ART.hero = `<div class="hero">${picture("priroda")}${picture("zvirata")}${picture("cestovani")}</div>`;
ART.end = picture("zvirata");
