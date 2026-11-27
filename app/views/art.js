// PRESENTATION LAYER (view helper) - original drawn illustrations: coffee bags per origin and the home hero.
// Colours are picked from the origin country, so the same country always gets the same bag.
import { escapeHtml } from "../tasks/html.js";

const palettes = [
  { bag: "#302019", band: "#B28A55", ink: "#F8F5EF" },   // espresso + gold
  { bag: "#604333", band: "#E8DFD3", ink: "#F8F5EF" },   // coffee brown
  { bag: "#8A6A44", band: "#302019", ink: "#FFFEFB" },   // caramel
  { bag: "#2F3B33", band: "#B28A55", ink: "#F8F5EF" },   // forest
  { bag: "#6E2F2A", band: "#E8DFD3", ink: "#FFFEFB" },   // garnet
  { bag: "#D9C7AC", band: "#604333", ink: "#302019" },   // sand
  { bag: "#3E4A5C", band: "#B28A55", ink: "#F8F5EF" },   // slate
  { bag: "#B28A55", band: "#302019", ink: "#302019" },   // gold
];

// Known origins get a fixed, well-spread colour; any new country falls back to a stable hash.
const byOrigin = { Ethiopia: 0, Colombia: 3, Brazil: 2, Kenya: 4, Guatemala: 5, Indonesia: 1, "Costa Rica": 6, Vietnam: 7 };

function pick(text) {
  const name = String(text);
  if (name in byOrigin) return palettes[byOrigin[name]];
  let h = 0;
  for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return palettes[h % palettes.length];
}

// Photo if stock management set one and the file exists, otherwise the drawn coffee bag.
export function productImage(bean) {
  if (bean.imagePath) {
    try {
      Deno.statSync(bean.imagePath);
      return `<img class="product-photo" src="/${escapeHtml(bean.imagePath)}" alt="${escapeHtml(bean.beanName)}" loading="lazy">`;
    } catch { /* file missing: fall back to the drawing */ }
  }
  return bagArt(bean);
}

// A 250g coffee bag with the bean name and origin on the label.
export function bagArt({ beanName, originCountry, isOrganic }) {
  const p = pick(originCountry);
  const name = escapeHtml(beanName).split(" ");
  const first = name.slice(0, Math.ceil(name.length / 2)).join(" ");
  const second = name.slice(Math.ceil(name.length / 2)).join(" ");
  return `<svg class="bag-art" viewBox="0 0 240 300" role="img" aria-label="${escapeHtml(beanName)} coffee bag">
    <ellipse cx="120" cy="286" rx="86" ry="9" fill="#000" fill-opacity=".4"/>
    <path d="M52 52 L188 52 L204 270 Q204 280 194 280 L46 280 Q36 280 36 270 Z" fill="${p.bag}"/>
    <path d="M52 52 L188 52 L190 70 L50 70 Z" fill="#000" fill-opacity=".16"/>
    <path d="M60 36 L180 36 L188 52 L52 52 Z" fill="${p.bag}"/>
    <path d="M60 36 L180 36 L188 52 L52 52 Z" fill="#fff" fill-opacity=".12"/>
    <rect x="50" y="62" width="140" height="3" fill="${p.band}"/>
    <rect x="62" y="104" width="116" height="116" rx="4" fill="none" stroke="${p.band}" stroke-width="1.5"/>
    <ellipse cx="120" cy="130" rx="9" ry="12" fill="${p.band}" transform="rotate(-25 120 130)"/>
    <path d="M114 123 Q121 130 126 137" stroke="${p.bag}" stroke-width="2" fill="none" transform="rotate(0 120 130)"/>
    <text x="120" y="168" text-anchor="middle" font-family="Playfair Display, Georgia, serif" font-size="15" font-weight="700" fill="${p.ink}">${first}</text>
    <text x="120" y="187" text-anchor="middle" font-family="Playfair Display, Georgia, serif" font-size="15" font-weight="700" fill="${p.ink}">${second}</text>
    <text x="120" y="208" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="8" letter-spacing="2" fill="${p.band}">${escapeHtml(originCountry).toUpperCase()}</text>
    ${isOrganic ? `<circle cx="188" cy="236" r="15" fill="${p.band}"/><text x="188" y="240" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="9" font-weight="700" fill="${p.bag}">BIO</text>` : ""}
    <text x="120" y="262" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="8" letter-spacing="2.5" fill="${p.band}">250 G</text>
  </svg>`;
}

// Large hero picture: a bag, a cup with steam and a few beans on a warm disc.
export function heroArt() {
  return `<svg class="hero-svg" viewBox="0 0 520 520" role="img" aria-label="A bag of coffee beans and a cup of coffee">
    <circle cx="260" cy="270" r="228" fill="#2A211C"/>
    <circle cx="260" cy="270" r="228" fill="none" stroke="#C89B6E" stroke-width="1.5"/>
    <circle cx="260" cy="270" r="206" fill="none" stroke="#C89B6E" stroke-width=".8" stroke-dasharray="2 7"/>
    <g transform="translate(70 70) scale(1.15)">
      <ellipse cx="120" cy="286" rx="86" ry="9" fill="#000" fill-opacity=".45"/>
      <path d="M52 52 L188 52 L204 270 Q204 280 194 280 L46 280 Q36 280 36 270 Z" fill="#3E2F25" stroke="#C89B6E" stroke-width="1"/>
      <path d="M52 52 L188 52 L190 70 L50 70 Z" fill="#000" fill-opacity=".25"/>
      <path d="M60 36 L180 36 L188 52 L52 52 Z" fill="#52402F"/>
      <rect x="50" y="62" width="140" height="3" fill="#C89B6E"/>
      <rect x="62" y="104" width="116" height="116" rx="4" fill="none" stroke="#C89B6E" stroke-width="1.5"/>
      <ellipse cx="120" cy="136" rx="10" ry="14" fill="#C89B6E" transform="rotate(-25 120 136)"/>
      <path d="M113 128 Q121 136 127 145" stroke="#3E2F25" stroke-width="2.2" fill="none"/>
      <text x="120" y="176" text-anchor="middle" font-family="Playfair Display, Georgia, serif" font-size="17" font-weight="700" fill="#F4EFEA">Bean Voyage</text>
      <text x="120" y="198" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="8" letter-spacing="3" fill="#C89B6E">SINGLE ORIGIN</text>
      <text x="120" y="262" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="8" letter-spacing="2.5" fill="#C89B6E">250 G</text>
    </g>
    <g transform="translate(300 300)">
      <ellipse cx="80" cy="150" rx="104" ry="14" fill="#000" fill-opacity=".45"/>
      <path d="M0 40 H150 V90 C150 135 118 160 75 160 C32 160 0 135 0 90 Z" fill="#F4EFEA" stroke="#C89B6E"/>
      <path d="M150 62 C190 58 192 118 146 116" fill="none" stroke="#F4EFEA" stroke-width="12" stroke-linecap="round"/>
      <ellipse cx="75" cy="40" rx="75" ry="12" fill="#8A6446"/>
      <ellipse cx="75" cy="40" rx="62" ry="8" fill="#120E0C"/>
      <path d="M52 10 C42 -14 64 -22 54 -48" fill="none" stroke="#C89B6E" stroke-opacity=".55" stroke-width="3" stroke-linecap="round"/>
      <path d="M92 14 C82 -8 102 -16 94 -40" fill="none" stroke="#C89B6E" stroke-opacity=".55" stroke-width="3" stroke-linecap="round"/>
    </g>
    <g fill="#8A6446">
      <ellipse cx="108" cy="400" rx="15" ry="21" transform="rotate(-35 108 400)"/>
      <ellipse cx="452" cy="196" rx="12" ry="17" transform="rotate(30 452 196)"/>
      <ellipse cx="432" cy="470" rx="13" ry="18" transform="rotate(-70 432 470)"/>
    </g>
    <g stroke="#120E0C" stroke-width="2" fill="none">
      <path d="M100 392 Q108 400 116 408"/><path d="M446 190 Q452 196 458 204"/><path d="M425 463 Q432 470 440 476"/>
    </g>
  </svg>`;
}
