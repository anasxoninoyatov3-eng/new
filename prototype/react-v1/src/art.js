/* Векторные рисунки игрушек — показываются, пока у товара нет фото. */
const svg = body => `<svg viewBox="0 0 240 180" class="w-full h-full" aria-hidden="true"><ellipse cx="120" cy="164" rx="88" ry="8" fill="#1F1A17" opacity=".08"/>${body}</svg>`;
const eye = (x, y, r = 5) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#1F1A17"/><circle cx="${x + r * .35}" cy="${y - r * .35}" r="${r * .35}" fill="#fff"/>`;
const wheel = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#1F1A17"/><circle cx="${x}" cy="${y}" r="${r * .45}" fill="#FFF4E6"/>`;

export const ART = {
  tablet: svg(`<rect x="48" y="22" width="144" height="136" rx="18" fill="#FF6B00"/><rect x="60" y="34" width="120" height="102" rx="8" fill="#1F1A17"/>
    <circle cx="96" cy="72" r="17" fill="none" stroke="#7CF0A4" stroke-width="4"/><path d="M74 118q22-26 40-6t44-20M130 56l16 18 16-18z" fill="none" stroke="#7CF0A4" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="120" cy="147" r="6" fill="#FFF4E6"/><path d="M204 40l-22 92" stroke="#009E3C" stroke-width="11" stroke-linecap="round"/>`),
  blaster: svg(`<path d="M36 58h150q12 0 12 12v22q0 8-8 8h-62l-8 14h-20l-10 46H56l8-58H44q-8 0-8-8z" fill="#FFC94D"/>
    <rect x="186" y="66" width="24" height="28" rx="6" fill="#FF6B00"/><path d="M58 74q20-12 36 0t36 0 36 0" fill="none" stroke="#CC8A00" stroke-width="4" stroke-linecap="round"/>
    <path d="M108 102q-2 20 20 12" fill="none" stroke="#1F1A17" stroke-width="5" stroke-linecap="round"/><path d="M216 62l14-9M218 80h16M216 98l14 9" stroke="#009E3C" stroke-width="5" stroke-linecap="round"/>`),
  ambulance: svg(`<rect x="36" y="52" width="116" height="82" rx="12" fill="#fff" stroke="#E5D3BC" stroke-width="3"/><path d="M152 72h28q8 0 12 8l16 26v28h-56z" fill="#fff" stroke="#E5D3BC" stroke-width="3"/>
    <path d="M162 82h18l14 24h-32z" fill="#EBF8F0"/><path d="M84 66h20v18h18v20h-18v18H84v-18H66V84h18z" fill="#FF6B00"/><rect x="100" y="38" width="30" height="14" rx="6" fill="#009E3C"/>
    ${wheel(72, 138, 21)}${wheel(172, 138, 21)}`),
  monster: svg(`<path d="M76 92q-46-4-44-42M164 92q46-4 44-42" fill="none" stroke="#009E3C" stroke-width="18" stroke-linecap="round"/>
    <path d="M70 162q-14-116 50-118 64 2 50 118z" fill="#00B848"/><path d="M84 52 72 24l28 18zM156 52l12-28-28 18z" fill="#FFC94D"/>
    ${eye(102, 84, 9)}${eye(138, 84, 9)}<path d="M94 112q26 26 52 0z" fill="#1F1A17"/><path d="M104 113l6 9 6-8M126 114l6 9 6-10" fill="#fff"/>`),
  cube: svg(`<rect x="62" y="34" width="116" height="124" rx="34" fill="#FFE1BD"/><rect x="72" y="44" width="96" height="104" rx="26" fill="#fff" opacity=".55"/>
    <circle cx="100" cy="76" r="17" fill="#FF6B00"/><path d="M100 59q6-10 16-9-4 11-16 9z" fill="#009E3C"/><circle cx="142" cy="96" r="15" fill="#009E3C"/><circle cx="142" cy="96" r="8" fill="#B8F0C8"/>
    <path d="M88 108q22 8 28 30-30 6-28-30z" fill="#FFC94D"/><circle cx="142" cy="130" r="9" fill="#FF5C5C"/><path d="M80 62q8-10 20-11" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>`),
  fire: svg(`<rect x="34" y="78" width="126" height="56" rx="8" fill="#FF5500"/><path d="M160 66h34q14 0 14 14v54h-48z" fill="#FF6B00"/><rect x="170" y="78" width="28" height="24" rx="5" fill="#FFF4E6"/>
    <path d="M38 62 152 36M42 76 156 50M58 58l4 14M80 53l4 14M102 48l4 14M124 43l4 14" stroke="#1F1A17" stroke-width="4" stroke-linecap="round"/>
    <g fill="#FFC94D"><rect x="46" y="92" width="28" height="22" rx="4"/><rect x="82" y="92" width="28" height="22" rx="4"/><rect x="118" y="92" width="28" height="22" rx="4"/></g>
    <g fill="#FF8A3D"><circle cx="52" cy="76" r="6"/><circle cx="76" cy="76" r="6"/><circle cx="100" cy="76" r="6"/></g>${wheel(68, 138, 21)}${wheel(174, 138, 21)}`),
  capsule: svg(`<path d="M64 92a56 58 0 0 1 112 0z" fill="#FF8FB1"/><path d="M64 98h112a56 58 0 0 1-112 0z" fill="#fff" stroke="#E5D3BC" stroke-width="3"/><rect x="60" y="88" width="120" height="14" rx="7" fill="#009E3C"/>
    <path d="M92 70q6-20 26-26" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/>${eye(106, 122, 5)}${eye(134, 122, 5)}<path d="M112 134q8 7 16 0" fill="none" stroke="#1F1A17" stroke-width="3" stroke-linecap="round"/>
    <circle cx="44" cy="58" r="11" fill="#FFC94D"/><rect x="190" y="44" width="20" height="24" rx="5" fill="#FF6B00"/><circle cx="198" cy="124" r="9" fill="#009E3C"/>`),
  croissant: svg(`<path d="M26 124q8-78 94-82 86 4 94 82-22 18-40-6-20 30-54 30t-54-30q-18 24-40 6z" fill="#F2A33C"/>
    <path d="M66 62q-8 30 0 56M120 43v104M174 62q8 30 0 56" fill="none" stroke="#C9741B" stroke-width="5" stroke-linecap="round"/>
    ${eye(102, 94, 6)}${eye(138, 94, 6)}<path d="M110 108q10 9 20 0" fill="none" stroke="#1F1A17" stroke-width="3" stroke-linecap="round"/>`)
};

/* ---------- data: ages list every bucket where the toy is suitable ---------- */
const AGES = [['all', 'Все игрушки'], ['0', '0–2 года'], ['3', '3–5 лет'], ['6', '6–9 лет'], ['10', '10+ лет']];
const INTERESTS = { art: 'Творчество', tech: 'Техника и логика', active: 'Активные игры' };
const BUDGETS = { low: 'до 200 000 сум', mid: '200 000 – 500 000 сум', high: '500 000+ сум' };
