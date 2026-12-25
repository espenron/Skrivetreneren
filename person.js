// Tegner karakteren som SVG. OUTFITS slås opp med yrkesnavnet fra RANKS i lib.js.
const SKINS = ['#fbd9bd', '#eab58c', '#c98a5b', '#94603a', '#5f3b25'];
const HAIRS = ['Kort', 'Langt', 'Knute', 'Krøller', 'Hestehale', 'Fletter', 'Piggete', 'Bob']; // rekkefølgen lagres, så legg nye til sist
const HAIR = '#3a2a24';
const suit = (c, shirt, tie) => `<path d="M88 113 L100 148 L112 113Z" fill="${shirt}"/>${tie}<path d="M88 112 L74 122 L97 156 L100 148Z M112 112 L126 122 L103 156 L100 148Z" fill="${c}" stroke="#0003" stroke-width="1.5"/>`;
const tie = c => `<path d="M96 118h8l-2 6 4 20-6 7-6-7 4-20Z" fill="${c}"/>`;
const glasses = '<g fill="none" stroke="#454462" stroke-width="2.4"><circle cx="87" cy="78" r="10.5"/><circle cx="113" cy="78" r="10.5"/><path d="M97.5 77h5"/></g>';
const OUTFITS = {
  Avisbud: { top: '#e4574c', legs: '#3f5b8c', shoes: '#fff',
    body: '<path d="M72 118 L130 176" stroke="#7a4d2b" stroke-width="6"/><rect x="116" y="164" width="38" height="30" rx="5" fill="#a86b3c"/><path d="M122 164v-14h22v14" fill="#fff" stroke="#9aa3bd" stroke-width="2"/><path d="M127 155h12M127 160h12" stroke="#9aa3bd" stroke-width="2"/>',
    hat: '<path d="M64 58a36 32 0 0 1 72 0Z" fill="#2b4bd6"/><path d="M98 52h48q6 6-2 9H98Z" fill="#1c349f"/>' },
  Barista: { top: '#f5f1e8', legs: '#4a4038', shoes: '#2d2723',
    body: '<path d="M84 114v18h32v-18" fill="none" stroke="#2f7d5b" stroke-width="5"/><path d="M76 132h48l8 58H68Z" fill="#2f7d5b"/><rect x="88" y="152" width="24" height="16" rx="3" fill="#256449"/>',
    hand: '<path d="M136 156h22l-3 24h-16Z" fill="#fff" stroke="#b9ad98" stroke-width="2"/><path d="M137 163h20l-1 9h-18Z" fill="#b57a45"/><path d="M143 150q-4-6 0-11M151 150q-4-6 0-11" stroke="#9aa3bd" stroke-width="2.5" fill="none"/>' },
  Turguide: { top: '#e9c46a', legs: '#7c6a46', shoes: '#5a4327',
    body: '<path d="M66 121 L88 112 L92 178 H62Z M134 121 L112 112 L108 178 H138Z" fill="#6f8f4e"/><rect x="69" y="150" width="17" height="14" rx="2" fill="#587339"/><rect x="114" y="150" width="17" height="14" rx="2" fill="#587339"/>',
    hat: '<ellipse cx="100" cy="54" rx="54" ry="9" fill="#a9824c"/><path d="M72 53q2-28 28-28t28 28Z" fill="#c39a5f"/><path d="M72 53q28 8 56 0v-7q-28 7-56 0Z" fill="#6f8f4e"/>',
    hand: '<path d="M147 184V104" stroke="#7a4d2b" stroke-width="4"/><path d="M149 104l34 11-34 12Z" fill="#e4574c"/>' },
  Journalist: { top: '#c7a77b', legs: '#34405f', shoes: '#4b3426',
    body: '<path d="M62 176h76l6 22H56Z" fill="#c7a77b"/><path d="M86 112l14 28 14-28Z" fill="#fff"/><path d="M86 111l-12 12 14 12 12 5ZM114 111l12 12-14 12-12 5Z" fill="#a98859"/><path d="M60 170h80" stroke="#8a6c42" stroke-width="7"/><path d="M80 134v18" stroke="#26304f" stroke-width="2"/><rect x="71" y="150" width="20" height="14" rx="2" fill="#fff" stroke="#2b4bd6" stroke-width="2"/>',
    hand: '<path d="M146 178l6-30" stroke="#26304f" stroke-width="7" stroke-linecap="round"/><circle cx="154" cy="140" r="10" fill="#56608a"/>' },
  Lærer: { top: '#3f8f8b', legs: '#565d78', shoes: '#4b3426',
    body: '<path d="M86 112l14 32 14-32Z" fill="#fff"/><path d="M100 144v34" stroke="#2c6c69" stroke-width="3"/><g fill="#ffd84d"><circle cx="106" cy="153" r="2.6"/><circle cx="106" cy="166" r="2.6"/></g>', face: glasses,
    hand: '<rect x="134" y="152" width="30" height="36" rx="3" fill="#e4574c"/><path d="M140 152v36" stroke="#a3322b" stroke-width="3"/><path d="M146 163h12M146 170h12" stroke="#fff" stroke-width="2.5"/>' },
  Advokat: { top: '#34405f', legs: '#34405f', shoes: '#1a1f33', body: suit('#2a3450', '#fff', tie('#6b8fd6')),
    hand: '<path d="M139 180v-7h16v7" fill="none" stroke="#5a3a20" stroke-width="4"/><rect x="126" y="180" width="42" height="28" rx="4" fill="#8a5a32"/><path d="M126 192h42" stroke="#5a3a20" stroke-width="2"/><rect x="143" y="188" width="8" height="8" rx="1" fill="#ffd84d"/>' },
  Professor: { top: '#8a5f3f', legs: '#5b4a3c', shoes: '#33241a', face: glasses,
    body: suit('#74492d', '#fff', '<path d="M100 121l-13-7v14ZM100 121l13-7v14Z" fill="#a3322b"/><circle cx="100" cy="121" r="3.5" fill="#7c211b"/>') + '<path d="M112 160h14" stroke="#5a3720" stroke-width="3"/>',
    hat: '<path d="M74 44v14q26 12 52 0V44Z" fill="#26304f"/><path d="M100 22l50 19-50 19-50-19Z" fill="#34405f"/><path d="M100 41l38 5v20" fill="none" stroke="#ffd84d" stroke-width="3"/><circle cx="138" cy="68" r="4" fill="#ffd84d"/>',
    hand: '<rect x="132" y="176" width="36" height="9" rx="2" fill="#2b4bd6"/><rect x="135" y="167" width="32" height="9" rx="2" fill="#2f7d5b"/><rect x="133" y="158" width="34" height="9" rx="2" fill="#e4574c"/>' },
  Diplomat: { top: '#27437a', legs: '#27437a', shoes: '#141b33', body: suit('#1d3565', '#fff', tie('#ffd84d')) + '<path d="M116 146h12v7h-12Z" fill="#fff"/><circle cx="80" cy="140" r="4" fill="#ffd84d"/>',
    hand: '<rect x="130" y="156" width="36" height="28" rx="3" fill="#7c211b"/><path d="M130 170h36" stroke="#ffd84d" stroke-width="3"/><circle cx="148" cy="170" r="6" fill="#ffd84d"/>' },
  President: { top: '#1b2136', legs: '#1b2136', shoes: '#0c0f1c',
    body: suit('#12172a', '#fff', tie('#c9362c')) + '<path d="M70 119l12-6 54 58-2 9h-9Z" fill="#2b4bd6"/><path d="M76 116l54 63" stroke="#ffd84d" stroke-width="3.5"/>',
    front: '<path d="M46 192h108l-8 46H54Z" fill="#8a5a32"/><rect x="40" y="178" width="120" height="16" rx="3" fill="#a8713f"/><circle cx="100" cy="215" r="13" fill="#ffd84d"/><path d="M93 215h14M93 210h14M93 220h9" stroke="#8a5a32" stroke-width="2.5"/><path d="M66 184q0-14 10-20M134 184q0-14-10-20" stroke="#aab4d6" stroke-width="3" fill="none"/><circle cx="77" cy="162" r="5" fill="#aab4d6"/><circle cx="123" cy="162" r="5" fill="#aab4d6"/>' },
  Fisker: { top: '#f2c230', legs: '#f2c230', shoes: '#2f5d50',
    body: '<path d="M66 121L88 112h24l22 9 4 59 4 16H58l4-16Z" fill="#f2c230"/><path d="M100 114v80" stroke="#c4951a" stroke-width="3"/><g fill="#c4951a"><circle cx="107" cy="130" r="3"/><circle cx="107" cy="150" r="3"/><circle cx="107" cy="170" r="3"/></g>',
    hat: '<path d="M54 60q46-16 92 0l-7 8q-39-12-78 0Z" fill="#d9a71f"/><path d="M69 57q2-30 31-30t31 30q-31-9-62 0Z" fill="#f2c230"/>',
    hand: '<path d="M144 190L172 84" stroke="#7a4d2b" stroke-width="4" stroke-linecap="round"/><path d="M172 84v62" stroke="#7c86a8" stroke-width="1.5"/><path d="M172 146q-9 9 0 18q9-9 0-18l-5 25h10Z" fill="#6b8fd6"/>' },
  Gartner: { top: '#d98b5f', legs: '#4f6d8f', shoes: '#3e7a4b',
    body: '<path d="M80 115v24M120 115v24" stroke="#4f6d8f" stroke-width="8"/><path d="M76 136h48l14 44H62Z" fill="#4f6d8f"/><rect x="87" y="146" width="26" height="17" rx="3" fill="#3f5976"/>',
    hat: '<ellipse cx="100" cy="55" rx="50" ry="9" fill="#e3c06c"/><path d="M72 54q0-26 28-26t28 26Z" fill="#efd38a"/><path d="M72 54q28 7 56 0v-7q-28 7-56 0Z" fill="#e4574c"/>',
    hand: '<path d="M150 158V128" stroke="#3e7a4b" stroke-width="4"/><path d="M150 146q-14-1-15-13 14 0 15 13ZM150 146q14-1 15-13-14 0-15 13Z" fill="#5fa66b"/><circle cx="150" cy="122" r="9" fill="#e4574c"/><circle cx="150" cy="122" r="4" fill="#ffd84d"/><path d="M134 158h32l-5 28h-22Z" fill="#b5653a"/>' },
  Kokk: { top: '#fff', legs: '#565d78', shoes: '#26304f',
    body: '<path d="M66 124Q100 102 134 124L138 180H62Z" fill="#fff" stroke="#c5cce0" stroke-width="2"/><path d="M84 114l16 12 16-12-3 16H87Z" fill="#e4574c"/><g fill="#56608a"><circle cx="90" cy="142" r="2.6"/><circle cx="110" cy="142" r="2.6"/><circle cx="90" cy="158" r="2.6"/><circle cx="110" cy="158" r="2.6"/></g>',
    hat: '<g fill="#fff" stroke="#c5cce0" stroke-width="2"><circle cx="80" cy="34" r="14"/><circle cx="120" cy="34" r="14"/><circle cx="100" cy="29" r="15"/><path d="M71 56V38h58v18Z"/></g><path d="M74 40h52" stroke="#fff" stroke-width="6"/>',
    hand: '<path d="M147 182v-34" stroke="#8a5a32" stroke-width="5" stroke-linecap="round"/><ellipse cx="147" cy="138" rx="10" ry="13" fill="#a8713f"/>' },
  'Frisør': { top: '#8d5fb0', legs: '#2f3348', shoes: '#e4574c',
    body: '<path d="M74 128h52l6 60H68Z" fill="#2f3348"/><path d="M84 113l-6 16M116 113l6 16" stroke="#2f3348" stroke-width="5"/><rect x="80" y="152" width="40" height="19" rx="3" fill="#454b69"/><path d="M88 158v-14M96 158v-10" stroke="#ffd84d" stroke-width="4"/>',
    hand: '<path d="M143 172l15-40M155 172l-13-40" stroke="#9aa3bd" stroke-width="5" stroke-linecap="round"/><g fill="none" stroke="#e4574c" stroke-width="4"><circle cx="139" cy="180" r="7"/><circle cx="159" cy="180" r="7"/></g>' },
  Røykdykker: { top: '#2f3650', legs: '#2f3650', shoes: '#15192a',
    body: '<path d="M62 156h76M79 114l-3 66M121 114l3 66" stroke="#ffd84d" stroke-width="7"/><path d="M62 156h76" stroke="#e9edf7" stroke-width="2"/><path d="M76 206h22M102 206h22" stroke="#ffd84d" stroke-width="6"/>',
    hat: '<path d="M60 60q0-36 40-36t40 36q-40-12-80 0Z" fill="#d23c31"/><path d="M54 63q46-18 92 0l-5 5q-41-12-82 0Z" fill="#a82a21"/><path d="M90 36h20v10q-2 8-10 11-8-3-10-11Z" fill="#ffd84d"/>',
    hand: '<path d="M148 200V120" stroke="#a8713f" stroke-width="5"/><path d="M148 116h-9v18h9ZM148 118l20-6v28l-20-7Z" fill="#d23c31"/>' },
  Sykepleier: { top: '#5fb3c4', legs: '#5fb3c4', shoes: '#fff',
    body: '<path d="M86 112l14 22 14-22Z" fill="#e8f7fa"/><path d="M86 111l14 24 14-24" fill="none" stroke="#3b8b9c" stroke-width="4"/><rect x="108" y="146" width="20" height="17" rx="2" fill="#4a9fb0"/><path d="M80 143v14M73 150h14" stroke="#fff" stroke-width="5"/>',
    hand: '<rect x="133" y="146" width="32" height="42" rx="3" fill="#a8713f"/><rect x="137" y="152" width="24" height="32" fill="#fff"/><rect x="143" y="142" width="12" height="8" rx="2" fill="#7c86a8"/><path d="M141 160h16M141 167h16" stroke="#9aa3bd" stroke-width="2.5"/>' },
  Politibetjent: { top: '#7fa6dc', legs: '#1f2b4d', shoes: '#10162b',
    body: '<path d="M86 112l14 12 14-12-4 14H90Z" fill="#a9c5ec"/>'+tie('#1f2b4d')+'<path d="M62 172h76v9H62Z" fill="#10162b"/><rect x="94" y="172" width="12" height="9" fill="#ffd84d"/><path d="M116 138l3 5 6 1-4 5 1 6-6-3-6 3 1-6-4-5 6-1Z" fill="#ffd84d"/><path d="M66 126l12-5M134 126l-12-5" stroke="#1f2b4d" stroke-width="6"/>',
    hat: '<path d="M60 46q40-28 80 0l-10 12H70Z" fill="#1f2b4d"/><path d="M69 53h62v8H69Z" fill="#10162b"/><path d="M72 61h56q-28 14-56 0Z" fill="#0a0e1d"/><circle cx="100" cy="45" r="6" fill="#ffd84d"/>',
    hand: '<rect x="139" y="152" width="17" height="30" rx="3" fill="#26304f"/><path d="M152 152v-16" stroke="#26304f" stroke-width="4"/><rect x="142" y="157" width="11" height="8" fill="#84dcae"/>' },
  Pilot: { top: '#22305a', legs: '#22305a', shoes: '#10162b',
    body: suit('#192547', '#fff', tie('#10162b')) + '<path d="M70 134h18M73 139h12" stroke="#ffd84d" stroke-width="3.5"/><path d="M138 160h17M138 166h17" stroke="#ffd84d" stroke-width="3"/>',
    hat: '<path d="M60 44q40-28 80 0l-9 13H69Z" fill="#fff" stroke="#c5cce0" stroke-width="2"/><path d="M69 52h62v9H69Z" fill="#22305a"/><path d="M72 61h56q-28 14-56 0Z" fill="#10162b"/><path d="M84 48h32l-10 6H94Z" fill="#ffd84d"/>',
    hand: '<path d="M140 182v-26h14v26" fill="none" stroke="#7c86a8" stroke-width="3"/><rect x="130" y="182" width="36" height="42" rx="4" fill="#7c211b"/><path d="M138 188v30M148 188v30M158 188v30" stroke="#5e1712" stroke-width="2"/><circle cx="137" cy="227" r="4" fill="#26304f"/><circle cx="159" cy="227" r="4" fill="#26304f"/>' },
  Lege: { top: '#fff', legs: '#3f5b8c', shoes: '#26304f',
    body: '<path d="M66 124Q100 102 134 124L142 204H58Z" fill="#fff" stroke="#c5cce0" stroke-width="2"/><path d="M86 112l14 36 14-36Z" fill="#6b8fd6"/><path d="M100 148v54" stroke="#c5cce0" stroke-width="2"/><rect x="110" y="166" width="20" height="17" rx="2" fill="none" stroke="#c5cce0" stroke-width="2"/><path d="M84 114q-5 36 14 38 18-2 18-38" fill="none" stroke="#26304f" stroke-width="3.5"/><path d="M98 152v10" stroke="#26304f" stroke-width="3.5"/><circle cx="98" cy="167" r="6" fill="#9aa3bd" stroke="#26304f" stroke-width="2"/>', face: glasses },
  Forfatter: { top: '#3b3f52', legs: '#8a7355', shoes: '#4b3426',
    body: '<path d="M88 106h24v12H88Z" fill="#2c2f40"/><path d="M84 112q16 14 32 0l4 12q-20 12-40 0Z" fill="#b8453b"/><path d="M110 120l12 40-13 3-8-38Z" fill="#b8453b"/><path d="M108 160l14-3" stroke="#ffd84d" stroke-width="4"/>',
    hat: '<path d="M62 54q-4-28 40-28 40 2 40 20-4 12-22 11-30-6-58-3Z" fill="#b8453b"/><path d="M102 27v-8" stroke="#8d3029" stroke-width="4" stroke-linecap="round"/>',
    hand: '<rect x="128" y="160" width="30" height="34" rx="3" fill="#2f7d5b"/><path d="M134 160v34" stroke="#1f5a40" stroke-width="3"/><path d="M150 180q2-34 24-52 4 28-20 48Z" fill="#fff" stroke="#9aa3bd" stroke-width="2"/><path d="M148 186l20-44" stroke="#9aa3bd" stroke-width="2"/>' },
  Dommer: { top: '#23263a', legs: '#23263a', shoes: '#10121e',
    body: '<path d="M66 124Q100 102 134 124L148 222H52Z" fill="#23263a"/><path d="M84 114l-8 106M116 114l8 106" stroke="#a3322b" stroke-width="9"/><path d="M88 111h24l-4 14 5 22-13-6-13 6 5-22Z" fill="#fff" stroke="#c5cce0" stroke-width="1.5"/>', face: glasses,
    hand: '<path d="M147 184l12-34" stroke="#a8713f" stroke-width="6" stroke-linecap="round"/><g transform="rotate(20 161 144)"><rect x="143" y="134" width="36" height="19" rx="4" fill="#8a5a32"/><path d="M150 134v19M172 134v19" stroke="#ffd84d" stroke-width="3"/></g>' }
};
const INK = '#454462'; // myk kontur, ikke svart
const FACE = '#2b2438';
const TIERS = ['#cdeccf', '#c9dcff', '#e3d2ff', '#ffe08a']; // bakgrunn: bunn, midten, høyt oppe, toppen

// Lager en mørk kopi av en del med tykkere strek. Lagt bak originalen blir den en tegneseriekontur.
function outline(svg, w = 3) {
  const stack = [{ w: 1 }];
  return svg.replace(/<(\/?)(\w+)([^>]*?)(\/?)>/g, (m, close, tag, attrs, self) => {
    if (close) { stack.pop(); return m; }
    const get = n => (attrs.match(new RegExp('\\s' + n + '="([^"]*)"')) || [])[1];
    const p = stack[stack.length - 1];
    const c = { stroke: get('stroke') || p.stroke, w: +(get('stroke-width') || p.w), fill: get('fill') || p.fill };
    if (!self) stack.push(c);
    const rest = attrs.replace(/\s(?:stroke|fill|stroke-width)="[^"]*"/g, '');
    if (tag === 'g') return `<g${rest}>`;
    return `<${tag}${rest} fill="${c.fill === 'none' ? 'none' : INK}" stroke="${INK}" stroke-width="${(c.stroke ? c.w : 0) + w}" stroke-linejoin="round"/>`;
  });
}
const inked = (svg, w = 3) => svg ? outline(svg, w) + svg : '';

// Enkelt og vennlig ansikt: små mørke øyne, rolig smil og litt rødme. Ingen hvite øyne eller tenner.
const face = girl => `${girl ? `<path d="M83.4 78q-2.6.6-4-1M116.6 78q2.6.6 4-1M81 69q5-4.5 10-1.5M109 67.5q5-3 10 1.5" fill="none" stroke="${FACE}" stroke-width="1.7" stroke-linecap="round"/><g fill="#ffd84d" stroke="${INK}" stroke-width="1"><circle cx="65" cy="88" r="2.8"/><circle cx="135" cy="88" r="2.8"/></g>` : ''}<g fill="#f28b7d" opacity=".4"><ellipse cx="77" cy="88" rx="6.5" ry="4"/><ellipse cx="123" cy="88" rx="6.5" ry="4"/></g>
  <g fill="${FACE}"><ellipse cx="87" cy="78" rx="4" ry="5.2"/><ellipse cx="113" cy="78" rx="4" ry="5.2"/></g><g fill="#fff"><circle cx="88.5" cy="76" r="1.5"/><circle cx="114.5" cy="76" r="1.5"/></g>
  <path d="M92 88q8 7 16 0" fill="none" stroke="${FACE}" stroke-width="2.8" stroke-linecap="round"/>`;

function drawPerson(i, look, locked) {
  const o = OUTFITS[RANKS[i].name], skin = SKINS[look.skin] || SKINS[1], wave = i % 2 === 0 || i === RANKS.length - 1;
  const cap = `<path d="M65 74Q62 36 100 36t35 38q-5-19-18-23-22 9-40 3-9 6-12 20Z" fill="${HAIR}"/>`;
  const back = ['', `<path d="M64 66q0-32 36-32t36 32v46q-9 6-18 2-18 6-36 0-9 4-18-2Z" fill="${HAIR}"/>`, o.hat ? `<circle cx="138" cy="92" r="12" fill="${HAIR}"/>` : `<circle cx="100" cy="30" r="14" fill="${HAIR}"/>`,
    `<g fill="${HAIR}"><circle cx="69" cy="60" r="15"/><circle cx="131" cy="60" r="15"/><circle cx="65" cy="80" r="11"/><circle cx="135" cy="80" r="11"/>${o.hat ? '' : '<circle cx="82" cy="43" r="15"/><circle cx="100" cy="37" r="15"/><circle cx="118" cy="43" r="15"/>'}</g>`,
    `<path d="M122 46q34-2 34 36 0 20-13 30-1-16-8-24-10-10-13-42Z" fill="${HAIR}"/>`, '',
    o.hat ? '' : `<path d="M66 62l-6-16 13 4-1-16 14 9 5-16 11 12 11-11 3 16 13-6-2 15 11-1-6 14Z" fill="${HAIR}"/>`,
    `<path d="M62 68q0-34 38-34t38 34l2 30q-8 6-16 2H76q-8 4-16-2Z" fill="${HAIR}"/>`][look.hair] || '';
  const side = x => `<g fill="${HAIR}"><circle cx="${x}" cy="93" r="8"/><circle cx="${x}" cy="105" r="7.5"/><circle cx="${x}" cy="117" r="6.5"/></g><path d="M${x - 5} 124h10" stroke="#e4574c" stroke-width="5" stroke-linecap="round"/>`;
  const braids = look.hair === 5 ? inked(side(65)) + inked(side(135)) : '';
  const arm = d => inked(`<path d="${d}" fill="none" stroke="${o.top}" stroke-width="17" stroke-linecap="round"/>`);
  const hand = (x, y, t) => inked(`<g fill="${skin}"><circle cx="${x + t}" cy="${y - 7}" r="4.5"/><circle cx="${x}" cy="${y}" r="10"/></g>`);
  const headUp = part => `<g transform="translate(-15 -15.6) scale(1.15)">${part}</g>`; // litt stort hode, festet i haken
  return `<svg class="person${locked ? ' locked' : ''}" viewBox="10 -4 180 244" role="img" aria-label="${locked ? 'Ukjent karakter' : RANKS[i].name}">
    ${locked ? '' : `<circle cx="100" cy="124" r="90" fill="${TIERS[i === RANKS.length - 1 ? 3 : Math.floor(i / 7)]}"/>`}<ellipse cx="100" cy="233" rx="48" ry="5" fill="#0002"/>
    ${headUp(inked(back))}
    ${inked(`<path d="M87 172v50M113 172v50" stroke="${o.legs}" stroke-width="20"/>`)}${inked(`<path d="M66 232q0-15 17-15h14v15ZM134 232q0-15-17-15h-14v15Z" fill="${o.shoes}"/>`)}
    ${inked(`<path d="M90 98h20v20H90Z" fill="${skin}"/>`)}${inked(`<path d="M66 124Q100 102 134 124L138 180H62Z" fill="${o.top}"/>${o.body || ''}`)}
    ${arm(wave ? 'M71 130Q50 146 36 124' : 'M71 130Q50 148 54 170')}${wave ? hand(31, 111, 8) : hand(55, 181, 8)}
    ${arm('M129 130Q148 148 146 168')}
    ${headUp(inked(`<g fill="${skin}"><circle cx="66" cy="78" r="7"/><circle cx="134" cy="78" r="7"/><ellipse cx="100" cy="73" rx="35" ry="33"/></g>`) + face(look.kind === 'jente') + inked(cap, 2) + braids + (o.face || '') + inked(o.hat))}
    ${inked(o.hand)}${hand(147, 181, -8)}${inked(o.front)}</svg>`;
}
