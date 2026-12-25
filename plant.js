// Språkhagen: hvert område er en plante som vokser i fem trinn. Bruker konturen fra person.js.
const STAGES = ['Frø', 'Spire', 'Vokser', 'I knopp', 'Blomstrer'];
const PLANTS = {
  Presisjon: { c: '#e8705f', petals: 8, rx: 5, ry: 12, mid: '#ffd55c' },
  Variasjon: { c: '#9a74cf', petals: 5, rx: 9, ry: 11, mid: '#ffe9a8' },
  Fyllord: { c: '#4f8fdc', petals: 6, rx: 7, ry: 11, mid: '#ffffff' },
  Setninger: { c: '#f5b52e', petals: 12, rx: 4, ry: 13, mid: '#8a5a32' },
  Sammenheng: { c: '#e77fae', petals: 4, rx: 10, ry: 10, mid: '#ffd55c' },
  Tydelighet: { c: '#f08a3c', petals: 7, rx: 6, ry: 12, mid: '#7c211b' }
};
function drawPlant(area, stage) {
  const p = PLANTS[area], green = '#5fa66b', dark = '#3e7a4b';
  const top = [0, 72, 54, 42, 38][stage - 1];
  const leaf = (y, s) => `<path d="M50 ${y}q${-20 * s} 2 ${-24 * s} ${-13 * s}q${20 * s} ${-4 * s} ${24 * s} ${13 * s}ZM50 ${y - 3}q${20 * s} 2 ${24 * s} ${-13 * s}q${-20 * s} ${-4 * s} ${-24 * s} ${13 * s}Z" fill="${green}"/>`;
  let g = '';
  if (stage === 1) g = inked('<ellipse cx="50" cy="82" rx="7" ry="5" fill="#a8713f"/>', 2.5) + inked(`<path d="M50 78q0-6 5-8" fill="none" stroke="${green}" stroke-width="3" stroke-linecap="round"/>`, 2.5);
  else {
    g = inked(`<path d="M50 86V${top}" fill="none" stroke="${dark}" stroke-width="4" stroke-linecap="round"/>`, 2.5);
    g += inked(stage === 2 ? leaf(74, 0.75) : leaf(80, 1) + leaf(64, 0.8), 2.5);
    if (stage === 4) g += inked(`<path d="M50 20q13 10 9 21-9 8-18 0-4-11 9-21Z" fill="${p.c}"/><path d="M40 37q10 8 20 0l-3 9H43Z" fill="${green}"/>`, 2.5);
    if (stage === 5) g += inked(Array.from({ length: p.petals }, (_, i) => `<ellipse cx="50" cy="${30 - p.ry}" rx="${p.rx}" ry="${p.ry}" transform="rotate(${i * 360 / p.petals} 50 30)" fill="${p.c}"/>`).join(''), 2.5) + inked(`<circle cx="50" cy="30" r="8" fill="${p.mid}"/>`, 2);
  }
  return `<svg class="plant" viewBox="6 0 88 122" role="img" aria-label="${area}: ${STAGES[stage - 1].toLowerCase()}"><ellipse cx="50" cy="118" rx="26" ry="3" fill="#0002"/><g class="sway">${g}</g>
    ${inked(`<path d="M30 92h40l-5 24H35Z" fill="${p.c}"/><path d="M26 84h48v10H26Z" fill="${p.c}"/>`, 2.5)}<path d="M30 94h40l-.8 4H30.8Z" fill="#0002"/></svg>`;
}
