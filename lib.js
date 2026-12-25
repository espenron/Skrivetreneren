// Rene funksjoner: tolking av profilfil, prompt, datoer og øktvalg.
const clean = s => s.replace(/^\s*(?:[-*•>]\s+)*/, '').replace(/\*\*/g, '').trim().replace(/^["“«]([^"“”«»]*)["”»]$/, "$1");
const findArea = s => Object.keys(AREAS).find(a => s.toLowerCase().includes(a.toLowerCase()));
const KEYS = { 'nivå': 'level', forklaring: 'why', eksempel: 'example', bedre: 'better', oppgave: 'task', setning: 'text', a: 'a', b: 'b', c: 'c', d: 'd', riktig: 'right', forslag: 'suggestion', hint: 'hint' };
const LEVELS = { svak: 1, ujevn: 2, grei: 3, god: 4, sterk: 5 };
// Tar imot både ord og tall, så eldre profiler fortsatt virker. Null betyr at nivået mangler.
function levelOf(s) {
  const t = (s || '').toLowerCase(), w = Object.keys(LEVELS).find(k => t.startsWith(k)), n = parseInt(t, 10);
  return w ? LEVELS[w] : n >= 1 && n <= 5 ? n : null;
}

function parseProfile(md) {
  const p = { summary: '', strengths: [], weaknesses: [], exercises: [], overall: [], skipped: 0 };
  const items = [];
  let section = '', item = null, last = null;
  for (const raw of md.replace(/\r/g, '').split('\n')) {
    if (/^\s*```/.test(raw)) continue;
    const h = raw.match(/^\s*#{1,6}\s+(.*)$/);
    if (h) {
      const title = clean(h[1]);
      const s = title.toLowerCase().match(/^(sammendrag|styrker|helhet|svakheter|øvelser)/);
      item = last = null;
      if (s) section = s[1];
      else if (section === 'svakheter' || section === 'øvelser') items.push(item = { section, title });
      continue;
    }
    const line = clean(raw);
    if (!line || /^-{3,}$/.test(line)) continue;
    if (section === 'sammendrag') p.summary += (p.summary ? ' ' : '') + line;
    else if (section === 'styrker') p.strengths.push(line);
    else if (section === 'helhet') { const n = levelOf(line.split(':')[1]?.trim()); if (n) p.overall.push(n); }
    else if (item) {
      const m = line.match(/^([a-zæøå]{1,10})\s*:\s*(.*)$/i);
      const key = m && KEYS[m[1].toLowerCase()];
      if (key) { last = key; item[key] = clean(m[2]); }
      else if (last) item[last] += ' ' + line;
    }
  }
  for (const i of items) {
    const area = findArea(i.title);
    if (!area) { p.skipped++; continue; }
    if (i.section === 'svakheter') {
      if (!p.weaknesses.some(w => w.area === area)) p.weaknesses.push({ area, level: levelOf(i.level) || 3, why: i.why || '', example: i.example || '', better: i.better || '' });
      continue;
    }
    const options = [i.a, i.b, i.c, i.d].filter(Boolean);
    const answer = 'abcd'.indexOf((i.right || '').trim().charAt(0).toLowerCase() || '?');
    const base = { area, task: i.task || '', text: i.text || '', why: i.why || '', hint: i.hint || '' };
    if (options.length > 1 && answer >= 0 && answer < options.length) p.exercises.push({ ...base, type: 'velg', task: base.task || 'Velg det beste svaret.', options, answer });
    else if (!options.length && i.suggestion && base.text) p.exercises.push({ ...base, type: 'skriv', task: base.task || 'Skriv om setningen.', suggestion: i.suggestion });
    else p.skipped++;
  }
  p.weaknesses.sort((a, b) => a.level - b.level);
  return p;
}

function buildPrompt(progress) {
  return `Lag en skriveprofil av meg på norsk, basert på hvordan JEG skriver i samtalene våre. Profilen skal lastes opp i en skrivetrener.

Slik gjør du det:
1. Bruk bare tekst jeg selv har skrevet, ikke dine egne svar. Bruk minnet ditt og tidligere samtaler hvis du har tilgang til dem.
2. Har du for lite tekst fra meg (under omtrent 300 ord), så ikke gjett. Be meg først skrive to korte tekster om noe hverdagslig, og lag profilen etterpå.
3. Vurder disse områdene, og bruk navnene nøyaktig slik: ${Object.keys(AREAS).join(', ')}. Sett nivå med ett av ordene ${Object.keys(LEVELS).join(', ')}. Ta med alle seks områdene under «Svakheter». «Sterk» betyr like god som en profesjonell skribent, så vær streng.
4. Under «Helhet» vurderer du hvor godt jeg formulerer meg totalt. Se bort fra fagord fra for eksempel økonomi eller teknikk. De skal verken trekke opp eller ned. Skriv ikke tall eller poeng noe sted.
5. Vær ærlig og konkret. Eksemplene skal være ekte sitater fra meg.
6. Lag 18 øvelser: tre for hvert område, to av typen «velg» og én av typen «skriv». Bygg dem på ord og temaer jeg faktisk bruker. Bare ett alternativ skal være riktig, og plasseringen av det skal variere.
7. Bruk enkelt språk som en 12-åring forstår. Hver setning i øvelsene skal ha høyst 15 ord. Be om én ting om gangen, og unngå grammatiske faguttrykk.
8. Ikke ta med navn, adresser, helseopplysninger eller andre private detaljer.
${progress ? `9. Jeg har allerede øvd: ${progress}. Gjør øvelsene litt vanskeligere der det går bra.\n` : ''}
Gi svaret som en nedlastbar fil med navnet skriveprofil.md. Kan du ikke lage filer, så skriv alt i én kodeblokk. Ikke skriv noe annet enn profilen. Følg dette formatet nøyaktig, med ledeteksten først på hver linje:

${FORMAT}`;
}

const reviewPrompt = (x, answer) => `Jeg øver på å formulere meg bedre på norsk. Området er ${x.area.toLowerCase()}.
Oppgave: ${x.task}
Opprinnelig setning: ${x.text}
Svaret mitt: ${answer}

Gi meg kort tilbakemelding: én ting som fungerer, én ting jeg kan forbedre, og ett forslag til en bedre versjon.`;

const day = (offset = 0, d = new Date()) => {
  const x = new Date(d.getFullYear(), d.getMonth(), d.getDate() + offset);
  return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`;
};
function streak(log) {
  let i = log[day()] ? 0 : -1, n = 0;
  while (log[day(i)]) { n++; i--; }
  return n;
}
const exId = x => x.area + '|' + x.task + '|' + x.text;
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// Fem øvelser: opptil to repetisjoner som er klare, resten fra fokusområdet, helst nye.
function pickSession(all, srs, focus, size = 5) {
  const today = day();
  const seen = x => srs[exId(x)];
  const due = shuffle(all.filter(x => seen(x) && seen(x).due <= today)).slice(0, 2);
  const rank = x => (x.area === focus ? 0 : 1) + (!seen(x) ? 0 : seen(x).due <= today ? 2 : 4);
  const rest = shuffle(all.filter(x => !due.includes(x))).sort((a, b) => rank(a) - rank(b));
  return shuffle([...due, ...rest].slice(0, size)).sort((a, b) => (a.type === 'skriv') - (b.type === 'skriv'));
}
function schedule(old, ok) {
  const box = ok ? Math.min((old ? old.box : 0) + 1, 5) : 0;
  return { box, due: day([1, 2, 4, 8, 16, 30][box]) };
}
function checkText(answer, original) {
  const low = ' ' + answer.toLowerCase().replace(/[.,!?;:«»"]/g, ' ').replace(/\s+/g, ' ') + ' ';
  const words = s => s.trim().split(/\s+/).filter(Boolean).length;
  const hit = list => list.filter(w => low.includes(' ' + w + ' '));
  const notes = [], v = hit(VAGUE), f = hit(FILLER);
  if (answer.trim().toLowerCase() === original.trim().toLowerCase()) notes.push('Svaret er likt den opprinnelige setningen.');
  if (v.length) notes.push('Kan dette bli mer presist: ' + v.map(w => `«${w}»`).join(', ') + '?');
  if (f.length) notes.push('Trenger du dette: ' + f.map(w => `«${w}»`).join(', ') + '?');
  notes.push(`Du brukte ${words(answer)} ord. Den opprinnelige hadde ${words(original)}.`);
  return notes;
}

// Yrkesstigen. Poengene er skjult: de skal aldri vises i appen.
const RANKS = [
  { min: 0, name: 'Avisbud', line: 'Du får budskapet fram. Nå bygger vi videre.' },
  { min: 5, name: 'Fisker', line: 'Du er rolig og sier det som trengs.' },
  { min: 10, name: 'Gartner', line: 'Ordene dine har begynt å spire.' },
  { min: 15, name: 'Kokk', line: 'Du blander ordene godt.' },
  { min: 20, name: 'Barista', line: 'Du snakker lett med folk og holder det enkelt.' },
  { min: 25, name: 'Frisør', line: 'Du holder praten i gang og klipper bort det du ikke trenger.' },
  { min: 30, name: 'Røykdykker', line: 'Du sier det viktigste raskt og tydelig.' },
  { min: 35, name: 'Turguide', line: 'Du forklarer så andre henger med.' },
  { min: 40, name: 'Sykepleier', line: 'Du velger ord som gjør folk trygge.' },
  { min: 45, name: 'Politibetjent', line: 'Du er klar og lett å forstå.' },
  { min: 49, name: 'Pilot', line: 'Du har god styring på setningene dine.' },
  { min: 54, name: 'Journalist', line: 'Du finner poenget og får det ned på papiret.' },
  { min: 59, name: 'Lærer', line: 'Du gjør vanskelige ting enkle.' },
  { min: 64, name: 'Lege', line: 'Du er nøyaktig, og folk forstår deg.' },
  { min: 69, name: 'Forfatter', line: 'Du får leseren til å se det for seg.' },
  { min: 74, name: 'Advokat', line: 'Du velger ordene dine med omhu.' },
  { min: 79, name: 'Professor', line: 'Du har et rikt språk og full kontroll på det.' },
  { min: 84, name: 'Dommer', line: 'Du veier hvert ord før du bruker det.' },
  { min: 89, name: 'Diplomat', line: 'Du finner de rette ordene i enhver situasjon.' },
  { min: 94, name: 'President', line: 'Når du snakker, lytter hele landet.' }
];
const GAIN = 0.4, GROWTH_CAP = 22; // øving alene løfter omtrent fire yrker, så trengs en ny profil
const mean = a => a.reduce((s, n) => s + n, 0) / a.length;
function profileScore(p) {
  const areas = mean(p.weaknesses.map(w => w.level));
  const level = p.overall && p.overall.length ? 0.6 * mean(p.overall) + 0.4 * areas : areas;
  return (level - 1) * 25;
}
const totalScore = r => Math.min(100, r.base + r.growth);
const rankIndex = r => RANKS.reduce((best, x, i) => (totalScore(r) >= x.min ? i : best), 0);
// En ny profil kan løfte karakteren, men aldri senke den.
const measure = (old, p) => ({ base: Math.max(old ? totalScore(old) : 0, profileScore(p)), growth: 0 });
const grow = r => ({ ...r, growth: Math.min(GROWTH_CAP, r.growth + GAIN) });
function rankHint(r) {
  const i = rankIndex(r);
  if (i === RANKS.length - 1) return 'Du har nådd toppen.';
  if (r.growth >= GROWTH_CAP) return 'Lag en ny skriveprofil for å komme videre.';
  const part = (totalScore(r) - RANKS[i].min) / (RANKS[i + 1].min - RANKS[i].min);
  return part < 0.35 ? 'Øv litt hver dag for å få neste antrekk.' : part < 0.75 ? 'Du er godt på vei mot neste antrekk.' : 'Neste antrekk er rett rundt hjørnet.';
}
