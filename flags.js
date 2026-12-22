// Vlajky jako SVG: emoji vlajky se na Windows nezobrazují. Klíč = id jazyka ve words.js.
const flag = body => `<svg class="flag" viewBox="0 0 60 40" aria-hidden="true">${body}</svg>`;
const FLAGS = {
  cs: flag('<path fill="#fff" d="M0 0h60v20H0z"/><path fill="#d7141a" d="M0 20h60v20H0z"/><path fill="#11457e" d="M0 0l30 20L0 40z"/>'),
  en: flag('<path fill="#012169" d="M0 0h60v40H0z"/><path stroke="#fff" stroke-width="8" d="M0 0l60 40M60 0L0 40"/><path stroke="#c8102e" stroke-width="3" d="M0 0l60 40M60 0L0 40"/><path stroke="#fff" stroke-width="13" d="M30 0v40M0 20h60"/><path stroke="#c8102e" stroke-width="8" d="M30 0v40M0 20h60"/>'),
  es: flag('<path fill="#aa151b" d="M0 0h60v40H0z"/><path fill="#f1bf00" d="M0 10h60v20H0z"/>'),
  ro: flag('<path fill="#002b7f" d="M0 0h20v40H0z"/><path fill="#fcd116" d="M20 0h20v40H20z"/><path fill="#ce1126" d="M40 0h20v40H40z"/>'),
};
