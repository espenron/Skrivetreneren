// Språkhagen: hver kategori vokser fra frø i potte til kjempetre. Bruker konturen fra person.js.
// Det siste trinnet har samme grense som det øverste yrket i lib.js.
const STAGES = [
  { min: 0, name: 'Frø' }, { min: 10, name: 'Spire' }, { min: 20, name: 'Plante' }, { min: 31, name: 'Knopp' }, { min: 42, name: 'Blomst' },
  { min: 53, name: 'Busk' }, { min: 64, name: 'Lite tre' }, { min: 75, name: 'Tre' }, { min: 85, name: 'Høyt tre' }, { min: 94, name: 'Kjempetre' }
];
const PLANTS = {
  Presisjon: { c: '#e8705f', petals: 8, rx: 5, ry: 12, mid: '#ffd55c' },
  Variasjon: { c: '#9a74cf', petals: 5, rx: 9, ry: 11, mid: '#ffe9a8' },
  Fyllord: { c: '#4f8fdc', petals: 6, rx: 7, ry: 11, mid: '#ffffff' },
  Setninger: { c: '#f5b52e', petals: 12, rx: 4, ry: 13, mid: '#8a5a32' },
  Sammenheng: { c: '#e77fae', petals: 4, rx: 10, ry: 10, mid: '#ffd55c' },
  Tydelighet: { c: '#f08a3c', petals: 7, rx: 6, ry: 12, mid: '#7c211b' },
  Komma: { c: '#2fa39a', petals: 6, rx: 8, ry: 10, mid: '#ffd55c' }
};
const GREEN = '#5fa66b', DEEP = '#3e7a4b', LIGHT = '#7fc088', BARK = '#94663f';
// Kronene er sirkler [x, y, r]. Pynten er blomster i kategoriens farge.
const TREES = {
  5: { crown: [[44, 92, 15], [76, 92, 15], [60, 80, 18], [60, 96, 16]], dots: [[48, 86], [66, 74], [74, 92], [58, 96]] },
  6: { trunk: 'M56 140V88h8v52Z', crown: [[46, 80, 15], [74, 80, 15], [60, 67, 18]], dots: [[49, 78], [64, 63], [73, 81]] },
  7: { trunk: 'M54 140l1-46h10l1 46Z', crown: [[40, 84, 17], [80, 84, 17], [48, 64, 17], [72, 64, 17], [60, 78, 20]], dots: [[40, 86], [52, 64], [70, 60], [62, 82], [82, 86]] },
  8: { trunk: 'M51 140q4-28 3-60h12q-1 32 3 60Z', crown: [[34, 74, 18], [86, 74, 18], [40, 50, 18], [80, 50, 18], [60, 34, 20], [60, 66, 24]], dots: [[32, 74], [44, 48], [60, 28], [78, 52], [88, 76], [60, 62], [48, 82]] },
  9: { trunk: 'M38 141q12-6 12-28V74h20v39q0 22 12 28-12 0-22-6-10 6-22 6Z', crown: [[24, 72, 19], [96, 72, 19], [26, 46, 19], [94, 46, 19], [44, 26, 20], [76, 26, 20], [60, 56, 30], [44, 80, 16], [76, 80, 16]], dots: [[20, 72], [30, 46], [42, 22], [62, 16], [80, 28], [96, 48], [98, 74], [60, 46], [44, 66], [76, 68], [58, 82]] }
};
function drawPlant(area, stage) {
  const p = PLANTS[area], tree = TREES[stage], potted = stage <= 5;
  const leaf = (y, s) => `<path d="M60 ${y}q${-20 * s} 2 ${-24 * s} ${-13 * s}q${20 * s} ${-4 * s} ${24 * s} ${13 * s}ZM60 ${y - 3}q${20 * s} 2 ${24 * s} ${-13 * s}q${-20 * s} ${-4 * s} ${-24 * s} ${13 * s}Z" fill="${GREEN}"/>`;
  const stem = top => inked(`<path d="M60 114V${top}" fill="none" stroke="${DEEP}" stroke-width="4" stroke-linecap="round"/>`, 2.5);
  let g = '';
  if (stage === 0) g = inked('<ellipse cx="60" cy="109" rx="7" ry="5" fill="#a8713f"/>', 2.5) + inked(`<path d="M60 105q0-6 5-8" fill="none" stroke="${GREEN}" stroke-width="3" stroke-linecap="round"/>`, 2.5);
  else if (stage === 1) g = stem(98) + inked(leaf(102, 0.75), 2.5);
  else if (stage <= 4) {
    g = stem([0, 0, 80, 72, 70][stage]) + inked(leaf(107, 1) + leaf(91, 0.8), 2.5);
    if (stage === 3) g += inked(`<path d="M60 48q13 10 9 21-9 8-18 0-4-11 9-21Z" fill="${p.c}"/><path d="M50 65q10 8 20 0l-3 9H53Z" fill="${GREEN}"/>`, 2.5);
    if (stage === 4) g += inked(Array.from({ length: p.petals }, (_, i) => `<ellipse cx="60" cy="${58 - p.ry}" rx="${p.rx}" ry="${p.ry}" transform="rotate(${i * 360 / p.petals} 60 58)" fill="${p.c}"/>`).join(''), 2.5) + inked(`<circle cx="60" cy="58" r="8" fill="${p.mid}"/>`, 2);
  } else {
    g = (tree.trunk ? inked(`<path d="${tree.trunk}" fill="${BARK}"/>`, 2.5) : '')
      + inked(tree.crown.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${GREEN}"/>`).join(''), 2.5)
      + tree.crown.map(([x, y, r]) => `<circle cx="${x - r * 0.25}" cy="${y - r * 0.3}" r="${r * 0.5}" fill="${LIGHT}" opacity=".55"/>`).join('')
      + inked(tree.dots.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4.4" fill="${p.c}"/>`).join(''), 2) + tree.dots.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.5" fill="#fff"/>`).join('');
  }
  const base = potted
    ? inked(`<path d="M42 118h36l-4 23H46Z" fill="${p.c}"/><path d="M37 110h46v10H37Z" fill="${p.c}"/>`, 2.5) + '<path d="M42 120h36l-.8 4H42.8Z" fill="#0002"/>'
    : inked(`<path d="M${stage === 9 ? 10 : 24} 146q${stage === 9 ? '50-18 100 0' : '36-14 72 0'}Z" fill="${LIGHT}"/>`, 2.5);
  return `<svg class="plant" viewBox="0 0 120 150" role="img" aria-label="${area}: ${STAGES[stage].name.toLowerCase()}">${potted ? '<ellipse cx="60" cy="144" rx="26" ry="3" fill="#0002"/>' : ''}<g class="sway">${g}</g>${base}</svg>`;
}
