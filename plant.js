// Språkhagen: hver kategori vokser fra et frø og videre gjennom 20 ekte plantearter, fra lav til høy.
// Rekkefølgen følger hvor høy arten kan bli. Den siste er verdens høyeste treslag og har samme grense som det øverste yrket i lib.js.
const STAGES = ['Frø', 'Blåveis', 'Markjordbær', 'Løvetann', 'Tulipan', 'Prestekrage', 'Hvete', 'Revebjelle', 'Rose', 'Solsikke', 'Syrin',
  'Epletre', 'Rogn', 'Saguarokaktus', 'Hengebjørk', 'Kokospalme', 'Eik', 'Gran', 'Fjellmammuttre', 'Eukalyptus', 'Kystmammuttre']
  .map((name, i) => ({ name, min: i ? 4 + (i - 1) * 90 / 19 : 0 }));
const POTTED = 9; // til og med solsikken står plantene i potte
// Fargen brukes på potten, bakgrunnen og framdriftslinjen.
const PLANTS = {
  Presisjon: { c: '#e8705f' }, Variasjon: { c: '#9a74cf' }, Fyllord: { c: '#4f8fdc' }, Setninger: { c: '#f5b52e' },
  Sammenheng: { c: '#e77fae' }, Tydelighet: { c: '#f08a3c' }, Komma: { c: '#2fa39a' }
};
const DRAW = (() => {
  const G = '#5fa66b', D = '#3e7a4b', L = '#8cc873', BARK = '#94663f', RED = '#a9573a';
  const I = (s, w = 2.2) => inked(s, w);
  const line = (d, c = D, w = 3) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
  const shape = (d, c) => `<path d="${d}" fill="${c}"/>`;
  const dot = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
  const at = (list, f) => list.map(a => f(...a)).join('');
  const ring = (x, y, n, rx, ry, c, off = ry) => Array.from({ length: n }, (_, i) => `<ellipse cx="${x}" cy="${y - off}" rx="${rx}" ry="${ry}" transform="rotate(${i * 360 / n} ${x} ${y})" fill="${c}"/>`).join('');
  const leaf = (x, y, dx, dy, c = G) => shape(`M${x} ${y}q${dx * 0.2} ${dy * 0.9} ${dx} ${dy}q${-dx * 0.1} ${-dy * 0.8} ${-dx} ${-dy}Z`, c);
  const crown = (list, c, light) => I(at(list, (x, y, r) => dot(x, y, r, c))) + at(list, (x, y, r) => `<circle cx="${x - r * 0.25}" cy="${y - r * 0.3}" r="${r * 0.5}" fill="${light}" opacity=".5"/>`);
  // Bartre med lag på lag. Brukes også som små trær ved foten av kjempene.
  const spruce = (x, top, bottom, half, n, c) => { const h = (bottom - top) / (n + 0.6); return Array.from({ length: n }, (_, k) => { const i = n - 1 - k, y = top + i * h, w = half * (i + 1.3) / (n + 0.3); return shape(`M${x} ${y}L${x + w} ${y + h * 1.6}Q${x} ${y + h * 1.25} ${x - w} ${y + h * 1.6}Z`, c); }).join(''); };
  const small = (x, h) => I(shape(`M${x - 1} 144v-5h2v5Z`, BARK) + spruce(x, 142 - h, 141, h * 0.32, 3, D), 1.4);
  const tuft = (x, y, w, h, c) => `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="${c}"/>`;
  return [
    () => I(tuft(60, 118, 7, 5, '#a8713f') + line('M60 114q0-6 5-8', G)),
    () => { // Blåveis: trefliket blad og blå blomster
      const lobes = (x, y) => dot(x - 5, y, 5, G) + dot(x + 5, y, 5, G) + dot(x, y - 5, 5, G);
      return I(line('M60 122Q56 112 47 106M60 122V102M60 122Q65 112 74 107', '#8a6a5a', 2)) + I(lobes(42, 118) + lobes(78, 118))
        + at([[47, 105], [74, 106], [60, 98]], (x, y) => I(ring(x, y, 7, 2.9, 4.4, '#5a6fd8')) + dot(x, y, 2.6, '#fff'));
    },
    () => { // Markjordbær
      const tri = (x, y) => leaf(x, y, -14, -7) + leaf(x, y, 14, -7) + shape(`M${x} ${y}q-9-9 0-18q9 9 0 18Z`, G);
      const berry = (x, y) => I(shape(`M${x} ${y + 13}q-9-6-7-12q7-4 14 0q2 6-7 12Z`, '#e23d3d') + shape(`M${x - 6} ${y}l6-3 6 3-3 2-3-1-3 1Z`, D), 2) + at([[-3, 4], [3, 4], [0, 7.5]], (a, b) => dot(x + a, y + b, 0.8, '#ffe08a'));
      return I(line('M60 122V108M58 122Q50 100 36 106M62 122Q72 98 85 105', D, 2.2)) + I(tri(60, 110)) + berry(35, 107) + berry(86, 106)
        + I(ring(74, 95, 5, 3.4, 3.6, '#fff')) + dot(74, 95, 2.6, '#ffd040');
    },
    () => { // Løvetann: taggete blad, gul blomst og fnokk
      const jag = s => shape(`M60 122l${-8 * s}-7 ${-1 * s} 4 ${-8 * s}-8 ${-2 * s} 5 ${-9 * s}-7q${2 * s} 12 ${12 * s} 15Z`, G);
      const fluff = Array.from({ length: 14 }, (_, i) => { const a = i * Math.PI / 7; return `<path d="M76 90L${(76 + 9 * Math.cos(a)).toFixed(1)} ${(90 + 9 * Math.sin(a)).toFixed(1)}" stroke="#8f9bb0" stroke-width="1"/>`; }).join('');
      return I(line('M60 122Q58 100 50 86M60 122Q66 106 76 92', '#8fb96a', 2.6)) + I(jag(1) + jag(-1)) + I(ring(50, 84, 14, 2.2, 5.2, '#ffc928')) + dot(50, 84, 4.4, '#f0a81c')
        + I(dot(76, 90, 10, '#f4f7fb'), 1.6) + fluff + dot(76, 90, 2, '#8a6a4a');
    },
    () => I(line('M60 122V88')) + I(shape('M59 123Q38 112 42 88Q56 98 60 122ZM61 123Q82 114 79 92Q64 100 60 122Z', G)) // Tulipan
      + I(shape('M60 95q-15-1-13-22l7 6 6-10 6 10 7-6q2 21-13 22Z', '#e8485a')) + `<path d="M60 71q-6 12 0 23q6-11 0-23Z" fill="#ff8088"/>`,
    () => I(line('M59 122Q57 100 50 78M61 122Q68 108 76 94', D, 2.6)) + I(leaf(59, 116, -18, -8) + leaf(61, 116, 18, -6) + leaf(56, 102, -13, -6)) // Prestekrage
      + at([[76, 93, 7.4], [50, 76, 10]], (x, y, r) => I(ring(x, y, 12, r * 0.22, r * 0.52, '#fff', r * 0.72)) + I(dot(x, y, r * 0.4, '#ffc928'), 1.4)),
    () => { // Hvete
      const ear = (x, y, a) => `<g transform="rotate(${a} ${x} ${y})">` + I(line(`M${x} ${y}v-12M${x - 3} ${y + 2}l-5-11M${x + 3} ${y + 2}l5-11`, '#d9a53a', 1.2), 1.4)
        + I(at([0, 6, 12, 18].map(k => [k]), k => `<ellipse cx="${x - 3}" cy="${y + k + 3}" rx="2.8" ry="4.4" transform="rotate(-24 ${x - 3} ${y + k + 3})" fill="#edbd4f"/><ellipse cx="${x + 3}" cy="${y + k + 3}" rx="2.8" ry="4.4" transform="rotate(24 ${x + 3} ${y + k + 3})" fill="#edbd4f"/>`), 1.8) + '</g>';
      return I(line('M57 122Q54 104 43 92M60 122V86M63 122Q66 104 77 92', '#c9a648', 2.4)) + I(leaf(58, 118, -20, -12, '#a9b85a') + leaf(62, 118, 20, -12, '#a9b85a')) + ear(39, 74, -20) + ear(81, 74, 20) + ear(60, 66, 0);
    },
    () => { // Revebjelle
      const bell = (x, y, s, k) => shape(`M${x} ${y}q${7 * s * k} ${-1 * k} ${10 * s * k} ${9 * k}q${-5 * s * k} ${3 * k} ${-10 * s * k} ${1 * k}q${-2 * s * k} ${-5 * k} 0 ${-10 * k}Z`, '#d46ab0');
      const bells = [[59, 61, -1, .55], [61, 64, 1, .6], [59, 69, -1, .75], [61, 73, 1, .8], [59, 79, -1, .95], [61, 84, 1, 1], [59, 91, -1, 1.1], [61, 96, 1, 1.1]];
      return I(line('M60 122V54')) + I(leaf(60, 121, -25, -9) + leaf(60, 121, 25, -9) + leaf(60, 114, -17, -9) + leaf(60, 114, 17, -9)) + I(dot(60, 55, 2.6, '#a9c46a') + at(bells, bell), 2)
        + at(bells.slice(4), (x, y, s, k) => dot(x + 6.5 * s * k, y + 7 * k, 1.1, '#7c2a62'));
    },
    () => { // Rose
      const rose = (x, y, r) => I(dot(x, y, r, '#d8344a') + dot(x - r * .5, y + r * .35, r * .7, '#d8344a') + dot(x + r * .5, y + r * .35, r * .7, '#d8344a')) + `<path d="M${x - r * .5} ${y}a${r * .5} ${r * .5} 0 1 1 ${r * .5} ${r * .5}M${x - r * .75} ${y + r * .3}q${r * .75} ${r * .9} ${r * 1.5} 0" fill="none" stroke="#8f1c30" stroke-width="1.5" stroke-linecap="round"/>`;
      const lf = (x, y, a) => `<ellipse cx="${x}" cy="${y}" rx="7" ry="4.2" transform="rotate(${a} ${x} ${y})" fill="${D}"/>`;
      return I(line('M60 122V62M60 112Q46 102 42 84M60 106Q74 98 79 80')) + I(lf(50, 112, 25) + lf(71, 110, -25) + lf(38, 97, 30) + lf(82, 94, -30) + lf(52, 90, 25) + lf(68, 86, -25) + lf(52, 74, 25)) + rose(41, 79, 9) + rose(80, 75, 9) + rose(60, 58, 10.5);
    },
    () => I(line('M60 122V66', D, 4)) + I(shape('M60 112q-22 4-27-14q20-6 27 14ZM60 104q22 4 27-14q-20-6-27 14ZM60 90q-14 2-18-9q14-4 18 9Z', G)) // Solsikke
      + I(ring(60, 60, 16, 3.4, 6.4, '#ffc21f', 14)) + I(dot(60, 60, 10.5, '#6e4326')) + at([[56, 56], [64, 56], [60, 60], [56, 64], [64, 64], [60, 53], [60, 67], [53, 60], [67, 60]], (x, y) => dot(x, y, 1.1, '#b98046')),
    () => { // Syrin: busk med flere stammer og lilla klaser
      const cl = (x, y, a) => `<g transform="rotate(${a} ${x} ${y})">` + I(at([[0, -9, 3], [-3, -4, 3.6], [3, -4, 3.6], [-4.5, 2, 4], [0, 1, 4], [4.5, 2, 4], [-2, 6, 3.6], [2.5, 6, 3.6]], (a1, b, r) => dot(x + a1, y + b, r, '#a784dc')), 2) + at([[-3, -3], [3, 1], [-2, 5], [1, -8]], (a1, b) => dot(x + a1, y + b, 1.2, '#e3d3fa')) + '</g>';
      return I(line('M60 143V96M56 143Q48 122 38 104M64 143Q72 122 82 104', BARK, 4)) + crown([[36, 94, 16], [84, 94, 16], [46, 72, 17], [74, 72, 17], [60, 88, 20], [60, 55, 15]], G, L)
        + cl(34, 86, -22) + cl(86, 86, 22) + cl(60, 84, 0) + cl(46, 62, -12) + cl(75, 62, 12);
    },
    () => I(shape('M53 143q4-14 2-40h10q-2 26 2 40Z', BARK)) + crown([[35, 82, 18], [85, 82, 18], [42, 58, 18], [78, 58, 18], [60, 52, 18], [60, 80, 24]], G, L) // Epletre
      + at([[32, 84], [44, 56], [62, 46], [80, 60], [88, 86], [60, 70], [48, 92], [72, 94]], (x, y) => I(dot(x, y, 4.6, '#e23d3d') + line(`M${x} ${y - 4}l1.5-3.5`, BARK, 1.4), 1.8) + dot(x - 1.4, y - 1.4, 1.2, '#ffb3a8')),
    () => { // Rogn: fjærete blad og oransjerøde bærklaser
      const fern = (x, y, a) => `<g transform="rotate(${a} ${x} ${y})">${line(`M${x - 9} ${y}h18`, D, 1)}${[-6, -2, 2, 6].map(k => `<ellipse cx="${x + k}" cy="${y - 3}" rx="1.5" ry="3" fill="${L}"/><ellipse cx="${x + k}" cy="${y + 3}" rx="1.5" ry="3" fill="${L}"/>`).join('')}</g>`;
      return I(shape('M55 143q2-20 1-44h8q-1 24 1 44Z', '#9a8f86')) + crown([[42, 88, 15], [78, 88, 15], [38, 68, 15], [82, 68, 15], [46, 49, 14], [74, 49, 14], [60, 42, 12], [60, 72, 22]], '#4f9560', G)
        + fern(60, 60, -15) + fern(42, 82, 25) + fern(80, 80, -25) + fern(60, 92, 10) + at([[40, 62], [62, 48], [80, 62], [54, 78], [73, 94]], (x, y) => at([[-6, 0], [-2, -2.5], [2.5, -2.5], [6.5, 0], [-4, 3.5], [0.3, 1.8], [4.5, 3.8], [0.3, 6]], (a, b) => `<circle cx="${x + a}" cy="${y + b}" r="2.7" fill="#f0602f" stroke="#8a2a16" stroke-width=".9"/>`));
    },
    () => { // Saguarokaktus
      const C = '#58a06a', body = line('M60 132V37', C, 21) + line('M60 104H44Q36 104 36 96V70', C, 13) + line('M60 92H77Q85 92 85 84V54', C, 13);
      return I(body, 2.4) + `<path d="M54 138V38M60 138V34M66 138V38M34 95V70M38 95V70M83 83V54M87 83V54" stroke="#3b7d50" stroke-width="1.2" stroke-linecap="round"/>`
        + at([[60, 28], [36, 65], [85, 49]], (x, y) => I(ring(x, y, 5, 2.4, 3, '#fff'), 1.6) + dot(x, y, 1.8, '#ffc928'));
    },
    () => { // Hengebjørk: hvit stamme og hengende greiner
      const strand = (x, y, h, c) => shape(`M${x - 6} ${y}q6-8 12 0l-2 ${h}q-4 6-8 0Z`, c);
      return I(shape('M55 143q2-50 3-100h4q1 50 4 100Z', '#f7f5f0')) + I(at([[33, 66, 34], [87, 66, 34], [42, 60, 48], [78, 60, 48], [51, 56, 38], [69, 56, 38]], (x, y, h) => strand(x, y, h, L)) + at([[60, 34, 13], [48, 45, 14], [72, 45, 14], [38, 60, 12], [82, 60, 12], [60, 56, 18]], (x, y, r) => dot(x, y, r, L)))
        + `<path d="M33 68v28M42 58v42M51 46v40M60 34v32M69 46v40M78 58v42M87 68v28" stroke="${G}" stroke-width="2" stroke-linecap="round" stroke-dasharray="4 5"/><path d="M57 108h4M60 116h4M56 125h5M61 134h4M59 101h3" stroke="#33333d" stroke-width="2" stroke-linecap="round"/>`;
    },
    () => { // Kokospalme
      const frond = (dx, dy, b) => shape(`M66 38Q${66 + dx * .5} ${38 + dy - b} ${66 + dx} ${38 + dy}Q${66 + dx * .45} ${38 + dy * .5 - b * .15} 66 38Z`, G);
      return I(shape('M47 143Q50 86 63 38h6Q58 90 58 143Z', '#b58a5c')) + `<path d="M49 128h8M50 116h8M51 104h8M53 92h8M55 80h8M58 68h7M60 56h7" stroke="#7d5a38" stroke-width="1.6"/>`
        + I(frond(-46, 22, 26) + frond(42, 24, 26) + frond(-40, 2, 18) + frond(40, 2, 18) + frond(-22, -17, 6) + frond(24, -16, 6) + shape('M66 38Q48 46 43 72Q58 62 66 38ZM66 38Q84 46 88 72Q74 62 66 38Z', G)) + I(dot(61, 43, 4.6, '#7a4a28') + dot(70, 44, 4.6, '#7a4a28') + dot(66, 48, 4.6, '#7a4a28'), 1.8);
    },
    () => I(shape('M44 143q8-8 7-34l-14-18 5-3 14 13V78h9v22l14-13 5 4-15 19q-1 25 8 33Z', '#7d5a3c')) // Eik: bred krone, kraftig stamme og eikenøtter
      + crown([[24, 80, 17], [96, 80, 17], [22, 56, 17], [98, 56, 17], [38, 36, 18], [82, 36, 18], [60, 29, 15], [60, 58, 28], [42, 84, 15], [78, 84, 15]], '#4c8a55', '#79b06c')
      + at([[28, 62], [46, 42], [72, 36], [92, 62], [60, 62], [40, 82], [80, 82]], (x, y) => I(tuft(x, y + 3, 3, 4.4, '#d9a35a') + shape(`M${x - 4} ${y + 1}q4-6 8 0Z`, '#8a5a32'), 1.6)),
    () => I(shape('M56 143v-14h8v14Z', BARK) + spruce(60, 11, 134, 37, 6, D)) + at([[44, 118], [74, 112], [50, 92], [70, 80], [56, 60]], (x, y) => I(tuft(x, y, 2.2, 5, '#a9683c'), 1.6)), // Gran
    () => I(shape('M40 144q9-6 10-34L55 34h10l5 76q1 28 10 34Z', RED)) + `<path d="M54 134l3-60M60 136V70M66 134l-3-60" stroke="#7d3b27" stroke-width="1.6" stroke-linecap="round"/>` // Fjellmammuttre
      + crown([[60, 19, 11], [50, 32, 11], [70, 32, 11], [44, 49, 11], [76, 49, 11], [60, 44, 14], [46, 66, 9], [75, 68, 9]], '#4c8a55', '#79b06c') + small(24, 24) + small(97, 20),
    () => I(shape('M52 144q4-50 5-104h6q1 54 6 104Z', '#e9e2d3') + line('M59 74L38 48M61 66L84 42M60 50L50 28M61 46L70 24', '#e9e2d3', 3.4)) // Eukalyptus: lys, glatt stamme og åpen krone høyt oppe
      + `<path d="M57 138q-1-14 1-26M63 140q0-12-1-20M60 104q-1-10 0-18" fill="none" stroke="#b79f80" stroke-width="2" stroke-linecap="round"/>`
      + I(at([[34, 46, 15, 9], [87, 40, 15, 9], [47, 25, 15, 9], [74, 21, 15, 9], [60, 13, 13, 8]], (x, y, w, h) => tuft(x, y, w, h, '#7fae8e'))) + at([[30, 43], [84, 37], [43, 22], [71, 18], [57, 10]], (x, y) => `<ellipse cx="${x}" cy="${y}" rx="6" ry="3.4" fill="#a9cfb2" opacity=".7"/>`) + small(27, 17) + small(94, 15),
    () => `<g fill="#fff" opacity=".85"><ellipse cx="24" cy="50" rx="17" ry="6"/><circle cx="20" cy="45" r="6.5"/><circle cx="29" cy="44" r="8"/><ellipse cx="99" cy="72" rx="15" ry="5.5"/><circle cx="97" cy="67" r="7"/></g>` // Kystmammuttre: verdens høyeste treslag
      + I(shape('M47 144q6-6 7-34L58 14h4l4 96q1 28 7 34Z', RED)) + `<path d="M58 136l1-48M62 136l-1-48" stroke="#7d3b27" stroke-width="1.5" stroke-linecap="round"/>`
      + I(spruce(60, 3, 88, 21, 8, '#417f50')) + small(22, 11) + small(31, 9) + small(90, 11) + small(99, 8)
  ];
})();
function drawPlant(area, stage) {
  const c = PLANTS[area].c, potted = stage <= POTTED, wide = stage >= 16;
  const base = potted
    ? inked(`<path d="M46 126h28l-3 18H49Z" fill="${c}"/><path d="M42 119h36v8H42Z" fill="${c}"/>`, 2.2) + '<path d="M46.4 128h27.2l-.5 3H46.9Z" fill="#0002"/>'
    : inked(`<path d="M${wide ? 8 : 24} 147q${wide ? '52-11 104 0' : '36-11 72 0'}Z" fill="#8cc873"/>`, 2.2);
  return `<svg class="plant" viewBox="0 0 120 150" role="img" aria-label="${area}: ${STAGES[stage].name.toLowerCase()}">${potted ? '<ellipse cx="60" cy="145.5" rx="22" ry="2.6" fill="#0002"/>' : ''}<g class="sway">${DRAW[stage]()}</g>${base}</svg>`;
}
