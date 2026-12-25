const STORE = 'skrivetreneren-v1';
const fresh = () => ({ profile: null, focus: null, log: {}, srs: {}, garden: null, look: { skin: 1, hair: 0, kind: null }, step: 1, ai: null, measured: [], texts: [] });
let state = fresh();
try { state = { ...state, ...JSON.parse(localStorage.getItem(STORE) || '{}') }; } catch { /* starter på nytt */ }
if (state.profile && !state.measured.length) state.measured = [{ ai: state.ai || 'KI-en din', profile: state.profile }]; // eldre versjoner hadde bare ett svar
const save = () => { try { localStorage.setItem(STORE, JSON.stringify(state)); } catch { toast('Fikk ikke lagret fremgangen'); } };

const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const main = $('#main');
const person = (i, locked) => drawPerson(i, state.look, locked);
const TABS = { idag: 'I dag', spraket: 'Språket mitt', karakter: 'Karakter' };
const AIS = { ChatGPT: 'https://chatgpt.com/', Claude: 'https://claude.ai/new', Gemini: 'https://gemini.google.com/app', Copilot: 'https://copilot.microsoft.com/', 'En annen': null };
const touch = matchMedia('(pointer: coarse)').matches;
let drawn = '', session = null, toastTimer, copied = false;

function toast(t) { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toastTimer); toastTimer = setTimeout(() => e.classList.remove('on'), 2200); }
async function copy(text) {
  let ok = false;
  try { await navigator.clipboard.writeText(text); ok = true; } catch {
    const t = document.createElement('textarea'); t.value = text; document.body.append(t); t.select();
    try { ok = document.execCommand('copy'); } catch { /* håndteres under */ } t.remove();
  }
  toast(ok ? 'Kopiert' : 'Kunne ikke kopiere. Prøv igjen.');
  return ok;
}
// Nye brukere må hente svaret fra sin egen KI før de kan øve. Den som allerede har øvd eller har en profil, merker ingenting.
const isNew = () => !state.profile && !Object.keys(state.log).length && !Object.keys(state.srs).length;
const APPLE = (/iPhone|iPad/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) && !navigator.standalone;
const suggested = () => state.profile ? state.profile.weaknesses.slice(0, 3).map(w => w.area) : [];
const focus = () => state.focus || suggested()[0] || 'Presisjon';
// Personlige øvinger uten en kjent kilde brukes ikke.
const exercises = () => [...(state.profile ? state.profile.exercises.filter(x => x.src && x.src.length) : []), ...BANK];
// Flere ord fra ordboka på rad: bare det første viser navnet på ordboka.
const links = src => src.map((s, i) => `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.word && i && src[i - 1].word ? `«${s.word}»` : s.name)}</a>`).join(' · ');
const sourceLine = x => `<p class="src">${x.own ? 'KI-en din viser til' : 'Kilde'}: ${links(x.src)}</p>`;
const learned = area => { const e = Object.entries(state.srs).filter(([k]) => k.startsWith(area + '|')); return { done: e.length, ok: e.filter(([, v]) => v.box > 0).length }; };
migrate(state, k => learned(k).ok);
const score = () => totalScore(state.garden);
const stageOf = area => stepOf(STAGES, areaScore(state.garden, area));
// Planten har vokst så langt øving alene rekker, og trenger en ny måling.
const full = area => state.garden[area].growth >= GROWTH_CAP && stageOf(area) < STAGES.length - 1;
const hint = () => (full(focus()) ? `<a href="#profil">Mål språket på nytt for å vokse mer</a>` : rankHint(score()));
const stages = () => Object.fromEntries(Object.keys(AREAS).map(k => [k, stageOf(k)]));
const progressText = () => Object.keys(AREAS).map(a => [a, learned(a)]).filter(([, l]) => l.done).map(([a, l]) => `${a} (${l.ok >= l.done / 2 ? 'går bra' : 'trenger mer øving'})`).join(', ');

// Viser hvor langt det er til neste yrke. Bevisst uten tall og prosent.
const bar = (now, from = now) => `<div class="level" role="img" aria-label="${rankHint(now)}"><div class="track"><i style="width:${fill(from)}%" data-to="${fill(now)}"></i></div><span>${rankIndex(now) === RANKS.length - 1 ? 'Toppen' : 'Neste nivå'}</span></div>`;
const fill = s => Math.max(5, rankPart(s) * 100);
const runBars = () => setTimeout(() => main.querySelectorAll('[data-to]').forEach(b => { b.style.width = b.dataset.to + '%'; }), 250);
function startSession() { session = { list: pickSession(exercises(), state.srs, focus()), i: 0, ok: 0, from: score(), stages: stages() }; drawExercise(); }

const plantBar = k => `<i class="grow"><i style="width:${Math.max(6, partOf(STAGES, areaScore(state.garden, k)) * 100)}%"></i></i>`;

// To planter ved siden av hverandre i samme målestokk, så det synes at den neste er større.
const step = (area, i, fit) => `<div>${drawPlant(area, i, fit)}<em class="kind">${STAGES[i].name}</em></div>`;

const VIEWS = {
  velkommen() {
    main.innerHTML = `<div class="stage"><div class="trio">${[[1, 'jente', 5, 0], [11, 'gutt', 0, 3], [19, 'jente', 1, 1]].map(([i, kind, hair, skin]) => drawPerson(i, { kind, hair, skin })).join('')}</div><h1>Bli bedre til å skrive</h1><p class="soft">Øv noen minutter hver dag. Slik kommer du i gang:</p></div>
      <ol class="intro card"><li><strong>Velg KI-en du bruker</strong><span>For eksempel ChatGPT. Du får et ferdig spørsmål.</span></li><li><strong>Send spørsmålet til den</strong><span>Kopier svaret, og lim det inn her.</span></li><li><strong>Få karakteren din</strong><span>Så kan du begynne å øve.</span></li></ol>
      ${APPLE ? '<p class="fb info"><strong>Gjør dette først:</strong> Trykk på del-knappen i Safari, og velg «Legg til på Hjem-skjerm». Åpne appen derfra, så tar du bedre vare på fremgangen din.</p>' : ''}
      <a class="btn" href="#profil">Kom i gang</a><p class="center soft small">Fremgangen din lagres bare på denne enheten. Andre som bruker appen på sin egen enhet, kan ikke se den.</p>`;
  },
  idag() {
    if (isNew()) { VIEWS.velkommen(); return; }
    const done = state.log[day()], at = rankIndex(score());
    main.innerHTML = `<div class="stage home">${state.profile ? `<a href="#karakter">${person(at)}</a><h1>${RANKS[at].name}</h1>${bar(score())}<p class="soft">${hint()}</p>`
      : `${person(0, true)}<h1>Hvem er du?</h1><p class="soft">Finn karakteren som passer språket ditt.</p>`}</div>
      ${state.profile ? '' : '<a class="btn" href="#profil">Finn karakteren min</a>'}
      <button class="btn ${state.profile ? '' : 'alt'}" id="start">${done ? 'Øv mer' : 'Start dagens øving'}</button>
      <p class="center soft">Du øver på <a href="#spraket">${focus().toLowerCase()}</a></p>`;
    $('#start').onclick = startSession;
  },
  spraket() {
    const p = state.profile, weak = p ? p.weaknesses : [], names = weak.map(w => w.area);
    const areas = [...names, ...Object.keys(AREAS).filter(k => !names.includes(k))];
    const dry = areas.reduce((m, k) => (areaScore(state.garden, k) < areaScore(state.garden, m) ? k : m));
    main.innerHTML = `<h1>Språkhagen din</h1>
      <div class="tip">${p ? person(rankIndex(score())) : ''}<p>${p ? (stageOf(dry) === STAGES.length - 1 ? 'Hele skogen er din!' : `<strong>${dry}</strong> trenger mest vann. Alle plantene bestemmer yrket ditt sammen.`) : 'Trykk på en plante. Den vokser når du øver.'}</p></div>
      <div class="garden">${areas.map(k => `<button class="plot ${focus() === k ? 'now' : ''}" data-area="${k}" style="--c:${PLANTS[k].c}"><strong>${k}</strong>${drawPlant(k, stageOf(k))}<em class="kind">${STAGES[stageOf(k)].name}</em><span class="ex"><span><small>${exampleLabels(k)[0]}:</small> ${ERRORS.includes(k) ? `<s>${EXAMPLES[k][0]}</s>` : EXAMPLES[k][0]}</span><b><small>${exampleLabels(k)[1]}:</small> ${EXAMPLES[k][1]}</b></span>${plantBar(k)}</button>`).join('')}</div>
      ${p && p.strengths.length ? `<details class="card area"><summary><strong>Dette er du god på</strong></summary><ul>${p.strengths.map(s => `<li>${esc(s)}</li>`).join('')}</ul></details>` : ''}
      ${p ? `<details class="card area" id="basis"><summary><strong>Profilen bygger på</strong></summary><ul class="plain">${state.measured.map((m, i) => `<li><span>${esc(m.ai)}</span>${state.measured.length > 1 ? `<button class="link" data-drop="${i}" aria-label="Fjern ${esc(m.ai)}">Fjern</button>` : ''}</li>`).join('')}</ul><p class="soft">Bruker du flere KI-er? Legg til svar fra dem også. <a href="#profil">Legg til en KI</a></p></details>` : ''}
      <a class="btn alt" href="#profil">${p ? 'Mål språket på nytt' : 'Finn karakteren min'}</a>
      <p class="center"><a href="#tekster">Dine egne tekster</a></p>
      <p class="center soft small">Alt lagres bare på denne enheten. <button class="link" id="reset">Slett alt</button></p>
      <dialog id="sheet"></dialog>`;
    main.querySelectorAll('[data-area]').forEach(b => b.onclick = () => openPlant(b.dataset.area));
    main.querySelectorAll('[data-drop]').forEach(b => b.onclick = () => { state.measured.splice(+b.dataset.drop, 1); state.profile = mergeProfiles(state.measured.map(m => m.profile)); save(); VIEWS.spraket(); $('#basis').open = true; });
    $('#reset').onclick = () => { if (confirm('Slette karakteren og all fremgang? Dette kan ikke angres.')) { state = fresh(); state.garden = emptyGarden(); save(); location.hash = 'idag'; render(); toast('Alt er slettet'); } };
  },
  karakter() {
    if (!state.profile) { VIEWS.idag(); return; }
    const at = rankIndex(score()), x = RANKS[at];
    main.innerHTML = `<div class="stage">${person(at)}<h1>${x.name}</h1><p><strong>Du bruker språket som ${x.name === 'Avisbud' ? 'et' : 'en'} ${x.name.toLowerCase()}.</strong><br>${x.line}</p>${bar(score())}</div>
      ${Object.keys(state.log).length ? '' : '<button class="btn" id="first">Start første øving</button>'}
      <details class="card area" id="looks" ${VIEWS.open || !state.look.kind ? 'open' : ''}><summary><strong>Lag figuren din</strong></summary><div class="looks two-up">${[['gutt', 'Gutt'], ['jente', 'Jente']].map(([k, t]) => `<button class="chip" data-kind="${k}" aria-pressed="${state.look.kind === k}">${t}</button>`).join('')}</div>
      <p class="soft">Frisyre</p><div class="looks">${HAIRS.map((h, i) => `<button class="chip" data-hair="${i}" aria-pressed="${state.look.hair === i}">${h}</button>`).join('')}</div>
      <p class="soft">Hudfarge</p><div class="looks">${SKINS.map((c, i) => `<button class="dot" data-skin="${i}" style="background:${c}" aria-label="Hudfarge ${i + 1}" aria-pressed="${state.look.skin === i}"></button>`).join('')}</div></details>
      <h2>Garderoben</h2><p class="soft">Yrkene er en lek. De viser hvor langt du har kommet.</p><div class="closet">${RANKS.map((k, i) => `<div class="card ${i === at ? 'now' : ''}">${person(i, i > at)}<strong>${i > at ? 'Låst' : k.name}</strong></div>`).join('')}</div>`;
    if ($('#first')) $('#first').onclick = startSession;
    const redraw = () => { save(); const y = scrollY; VIEWS.open = true; VIEWS.karakter(); VIEWS.open = false; scrollTo(0, y); };
    main.querySelectorAll('[data-kind]').forEach(b => b.onclick = () => {
      state.look.kind = b.dataset.kind;
      if (!state.look.picked) state.look.hair = b.dataset.kind === 'jente' ? 1 : 0; // forslag til man velger selv
      redraw();
    });
    main.querySelectorAll('[data-skin]').forEach(b => b.onclick = () => { state.look.skin = +b.dataset.skin; redraw(); });
    main.querySelectorAll('[data-hair]').forEach(b => b.onclick = () => { state.look.hair = +b.dataset.hair; state.look.picked = true; redraw(); });
  },
  // Tre korte steg. Steget lagres, fordi mobilen kan laste siden på nytt når man kommer tilbake fra KI-appen.
  profil() {
    const go = n => { state.step = n; save(); VIEWS.profil(); scrollTo(0, 0); };
    const step = state.ai ? state.step : 1, url = AIS[state.ai], name = url ? state.ai : 'KI-en din';
    const send = async () => { copied = await copy(buildPrompt(progressText(), state.texts)); go(2); };
    const has = k => k !== 'En annen' && state.measured.some(m => m.ai === k);
    const kinds = [...Object.keys(AIS).filter(k => AIS[k]), ...state.measured.map(m => m.ai).filter(k => !(k in AIS)), 'En annen'];
    const top = `<div class="row"><button class="link" id="back">Tilbake</button><span class="dots" role="img" aria-label="Steg ${step} av 3">${[1, 2, 3].map(n => `<i class="${n <= step ? 'on' : ''}"></i>`).join('')}</span></div>`;
    if (step === 1) {
      main.innerHTML = `${top}<h1>${state.profile ? 'Hvilken KI vil du spørre?' : 'Hvilken KI bruker du mest?'}</h1><p class="soft">${state.profile ? 'Svar fra flere KI-er blir til én profil.' : 'Den kjenner allerede måten du skriver på.'}</p>${kinds.map(k => `<button class="pick" data-ai="${esc(k)}"><strong>${esc(k)}</strong>${has(k) ? '<small class="soft">Lagt til. Trykk for å oppdatere.</small>' : ''}</button>`).join('')}
        <form id="other" hidden><label for="ainame">Hva heter den?</label><input id="ainame" maxlength="30" autocomplete="off" required><button class="btn">Videre</button></form>
        <a class="pick extra" href="#tekster"><strong>${state.texts.length ? 'Dine egne tekster er med' : 'Legg ved egne tekster'}</strong><small class="soft">${state.texts.length ? 'Se eller endre dem' : 'Valgfritt. Gjør svaret bedre.'}</small></a>`;
      main.querySelectorAll('[data-ai]').forEach(b => b.onclick = () => { if (b.dataset.ai === 'En annen') { $('#other').hidden = false; $('#ainame').focus(); return; } state.ai = b.dataset.ai; send(); });
      $('#other').onsubmit = e => { e.preventDefault(); const n = $('#ainame').value.trim(); if (n) { state.ai = Object.keys(AIS).find(k => AIS[k] && k.toLowerCase() === n.toLowerCase()) || n; send(); } };
    } else if (step === 2) {
      main.innerHTML = `${top}<h1>Lim inn og send</h1>${copied ? `<p>Vi har kopiert et spørsmål${state.texts.length ? ' og tekstene dine' : ''} for deg. ${touch ? 'Hold fingeren i skrivefeltet og velg «Lim inn».' : `Trykk ${/Mac/.test(navigator.platform) ? 'Cmd' : 'Ctrl'} + V i skrivefeltet.`}</p>` : '<p>Kopier spørsmålet først.</p>'}${state.texts.length ? `<p class="soft">Når du sender, får ${name} tekstene dine.</p>` : ''}
        <div class="mock" aria-hidden="true"><div class="field"><mark>Lim inn her</mark><b>↑</b></div></div>
        ${copied ? (url ? `<a class="btn" id="open" href="${url}" target="_blank" rel="noopener">Åpne ${state.ai}</a>` : '<button class="btn" id="open">Jeg har sendt det</button>') : ''}
        <button class="btn ${copied ? 'alt' : ''}" id="again">${copied ? 'Kopier på nytt' : 'Kopier spørsmålet'}</button>`;
      if (copied) $('#open').onclick = () => setTimeout(() => go(3), url ? 400 : 0);
      $('#again').onclick = send;
    } else {
      main.innerHTML = `${top}<h1>Hent svaret</h1><p>Vent til ${name} er ferdig. Trykk på kopier-knappen ved svaret, og kom tilbake hit.</p>
        <div class="mock" aria-hidden="true"><div class="answer"><span></span><span></span><span></span><mark>Kopier</mark></div></div>
        <button class="btn" id="paste">Lim inn svaret</button>
        <div id="manual" hidden><label for="text">Lim inn svaret her</label><textarea id="text"></textarea><button class="btn" id="use">Ferdig</button></div><div id="msg" role="alert"></div>
        <p class="center"><label class="link file">Fikk du en fil? Velg den her<input type="file" id="file" accept=".md,.markdown,.txt,text/markdown,text/plain" class="hidden-file"></label></p>`;
      const manual = () => { $('#manual').hidden = false; $('#paste').hidden = true; $('#text').focus(); };
      $('#paste').onclick = async () => {
        let t = '';
        try { t = await navigator.clipboard.readText(); } catch { manual(); return; }
        if (!importProfile(t)) manual();
      };
      $('#use').onclick = () => importProfile($('#text').value);
      $('#file').onchange = async e => { const f = e.target.files[0]; if (f) importProfile(await decode(f)); e.target.value = ''; };
    }
    $('#back').onclick = () => { if (step === 1) location.hash = 'idag'; else go(step - 1); };
  },
  tekster() {
    const long = state.texts.reduce((n, t) => n + words(t.text), 0) > MAX_WORDS;
    main.innerHTML = `<div class="row"><a class="link" href="#profil">Tilbake</a></div><h1>Dine egne tekster</h1><p>Legg ved noe du har skrevet selv, for eksempel en e-post eller en skoleoppgave.</p>
      ${state.texts.length ? `<ul class="plain card">${state.texts.map((t, i) => `<li><span>${esc(t.name)}</span><button class="link" data-del="${i}" aria-label="Fjern ${esc(t.name)}">Fjern</button></li>`).join('')}</ul>` : ''}${long ? '<p class="soft">Det er mye tekst, så KI-en får utdrag.</p>' : ''}
      <label class="btn ${state.texts.length ? 'alt' : ''}">Velg filer<input type="file" id="docs" multiple accept=".docx,.odt,.txt,.md,.markdown,.pdf" class="hidden-file"></label>
      <div id="msg" role="alert"></div>
      <label for="own">Eller lim inn tekst</label><textarea id="own"></textarea><button class="btn alt" id="add" disabled>Legg til teksten</button>
      ${state.texts.length ? '<a class="btn" href="#profil">Videre</a>' : ''}
      <p class="soft small">Tekstene lagres bare på denne enheten. De sendes først når du limer dem inn hos KI-en du velger. Ta bort navn og private ting først.</p>`;
    const redraw = () => { const t = $('#own').value; VIEWS.tekster(); $('#own').value = t; $('#add').disabled = !t.trim(); }; // det som er skrevet, skal ikke forsvinne
    const add = (name, text) => state.texts.push({ name, text: cut(text, MAX_WORDS) });
    $('#own').oninput = e => { $('#add').disabled = !e.target.value.trim(); };
    $('#add').onclick = () => { const t = tidy($('#own').value); add('«' + t.split(/\s+/).slice(0, 5).join(' ').slice(0, 40) + ' …»', t); save(); VIEWS.tekster(); toast('Lagt til'); };
    $('#docs').onchange = async e => {
      const bad = [], files = [...e.target.files];
      for (const f of files) { const r = await readText(f); if (r.text) { state.texts = state.texts.filter(t => t.name !== f.name); add(f.name, r.text); } else bad.push([f.name, r.error]); }
      save(); if (location.hash !== '#tekster') return;
      redraw(); if (files.length > bad.length) toast('Lagt til');
      if (bad.length) $('#msg').innerHTML = bad.map(([n, m]) => `<div class="fb no"><strong>${esc(n)}</strong><p>${m}</p></div>`).join('');
    };
    main.querySelectorAll('[data-del]').forEach(b => b.onclick = () => { state.texts.splice(+b.dataset.del, 1); save(); redraw(); });
  }
};
function openPlant(area) {
  const w = (state.profile && state.profile.weaknesses.find(x => x.area === area)) || {}, d = $('#sheet');
  d.innerHTML = `<button class="close" aria-label="Lukk">×</button><div class="stage">${stageOf(area) === STAGES.length - 1 ? `<div class="pair">${step(area, stageOf(area))}</div>` : `<div class="pair ahead">${step(area, stageOf(area), stageOf(area) + 1)}${step(area, stageOf(area) + 1, stageOf(area) + 1)}</div>`}<h2>${area}</h2><p class="soft">${AREAS[area]}</p><div style="--c:${PLANTS[area].c}">${plantBar(area)}</div><p class="soft">${stageOf(area) === STAGES.length - 1 ? 'Mestret!' : full(area) ? '<a href="#profil">Mål språket på nytt for å vokse mer</a>' : 'Neste plante er enda større.'}</p></div>
    ${w.example ? '' : `<p class="bubble you ${ERRORS.includes(area) ? 'bad' : ''}"><small>${exampleLabels(area)[0]}</small>${EXAMPLES[area][0]}</p><p class="bubble try"><small>${exampleLabels(area)[1]}</small>${EXAMPLES[area][1]}</p>`}
    ${w.example ? `<p class="bubble you"><small>Du skrev</small>${esc(w.example)}</p>` : ''}${w.example && w.better ? `<p class="bubble try"><small>Et forslag</small>${esc(w.better)}</p>` : ''}
    ${w.why ? `<details><summary>Hvorfor?</summary><p>${esc(w.why)}</p></details>` : ''}<p class="src">Bygger på: ${links(AREA_SOURCES[area])}</p><button class="btn" id="water">Øv på dette</button>`;
  d.querySelector('.close').onclick = () => d.close();
  d.onclick = e => { const r = d.getBoundingClientRect(); if (e.target === d && (e.clientY < r.top || e.clientY > r.bottom || e.clientX < r.left || e.clientX > r.right)) d.close(); };
  $('#water').onclick = () => { d.close(); state.focus = area; save(); startSession(); };
  d.showModal();
}
VIEWS.oversikt = VIEWS.fokus = VIEWS.spraket; // gamle lenker

function importProfile(md) {
  // Følger spørsmålet med i kopien, ser vi bare på det som kommer etter det.
  const own = md.includes('Lag en skriveprofil av meg');
  const p = parseProfile(own ? md.split(FORMAT.split('\n').pop()).slice(1).join('') : md);
  if (!p.weaknesses.length) {
    $('#msg').innerHTML = `<div class="fb no"><strong>${own ? 'Dette er spørsmålet, ikke svaret.' : 'Dette ser ikke ut som svaret.'}</strong><p>${own ? 'Send det til KI-en først, og kopier det du får tilbake.' : 'Kopier hele svaret, og prøv igjen. Ba KI-en deg om å skrive noe først? Svar den, og kopier det du får etterpå.'}</p></div>`;
    return false;
  }
  const ai = state.ai || 'KI-en din';
  state.measured = [...state.measured.filter(m => m.ai !== ai), { ai, profile: p }];
  state.profile = mergeProfiles(state.measured.map(m => m.profile));
  state.focus = null; state.garden = measure(state.garden, state.profile); state.step = 1; save();
  toast(state.measured.length > 1 ? `Profilen bygger nå på ${state.measured.length} KI-er` : 'Her er karakteren din');
  location.hash = 'karakter';
  return true;
}

function drawExercise() {
  const x = session.list[session.i], last = session.i === session.list.length - 1;
  $('#nav').hidden = true;
  main.innerHTML = `<div class="row"><span class="soft">${x.area}</span><button class="link" id="quit">Avslutt</button></div>
    <div class="track thin"><i style="width:${session.i / session.list.length * 100}%"></i></div>
    <h1>${esc(x.task)}</h1>${x.text ? `<p class="quote card">${esc(x.text)}</p>` : ''}<div id="body"></div><div id="fb" aria-live="polite"></div>`;
  $('#quit').onclick = () => { session = null; render(); };
  scrollTo(0, 0); main.focus({ preventScroll: true });
  const finish = (ok, near) => {
    const id = exId(x), old = state.srs[id];
    if (ok && (!old || old.due <= day())) state.garden = grow(state.garden, x.area);
    state.srs[id] = schedule(old, ok, near); if (ok) session.ok++; if (near) session.near = (session.near || 0) + 1;
    if (last) state.log[day()] = (state.log[day()] || 0) + 1;
    save();
  };
  const next = () => { if (last) drawDone(); else { session.i++; drawExercise(); } };
  if (x.type === 'velg') {
    $('#body').innerHTML = shuffle(x.options.map((o, i) => `<button class="pick" data-i="${i}">${esc(o)}</button>`)).join('');
    $('#body').querySelectorAll('.pick').forEach(b => b.onclick = () => {
      const ok = +b.dataset.i === x.answer, near = !ok && (x.near || []).includes(+b.dataset.i), best = esc(x.options[x.answer]);
      const head = ok ? 'Riktig' : near ? `Riktig norsk, men dette passer best her: «${best}»` : `Ikke helt. Svaret er «${best}»`;
      $('#body').querySelectorAll('.pick').forEach(o => { o.disabled = true; if (+o.dataset.i === x.answer) o.classList.add('right'); });
      if (!ok) b.classList.add(near ? 'near' : 'wrong');
      finish(ok, near);
      $('#fb').innerHTML = `<div class="fb ${ok ? 'ok' : near ? 'info' : 'no'}"><strong>${head}</strong><p>${esc(x.why)}</p>${sourceLine(x)}</div><button class="btn" id="next">${last ? 'Fullfør' : 'Neste'}</button>`;
      $('#next').onclick = next; $('#next').focus();
    });
    return;
  }
  $('#body').innerHTML = `<label for="ans"><strong>Skriv den på nytt</strong></label><textarea id="ans"></textarea>
    <div class="row"><button class="link" id="fill">Start med setningen</button>${x.hint ? '<button class="link" id="hint">Vis hint</button>' : ''}</div><div id="tip" aria-live="polite"></div><button class="btn" id="check" disabled>Se et forslag</button>`;
  $('#ans').oninput = e => { $('#check').disabled = !e.target.value.trim(); };
  $('#fill').onclick = () => { $('#ans').value = x.text; $('#check').disabled = false; $('#ans').focus(); };
  if (x.hint) $('#hint').onclick = () => { $('#tip').innerHTML = `<div class="fb info">${esc(x.hint)}</div>`; $('#hint').remove(); };
  $('#check').onclick = () => {
    const a = $('#ans').value.trim();
    $('#ans').readOnly = true; $('#check').remove(); $('#fill').parentElement.remove(); $('#tip').remove();
    $('#fb').innerHTML = `<div class="fb info"><strong>Slik kan det skrives</strong><p>${esc(x.suggestion)}</p><p class="soft">${esc(x.why)}</p>${sourceLine(x)}</div>
      ${checkText(a, x.text).map(n => `<p class="fb info">${esc(n)}</p>`).join('')}
      <p><strong>Er svaret ditt like tydelig?</strong></p><div class="two"><button class="btn alt" id="again">Nei, øv mer</button><button class="btn" id="good">Ja</button></div><p class="center"><button class="link" id="ask">Kopier svaret og spør KI-en din</button></p>`;
    $('#ask').onclick = () => copy(reviewPrompt(x, a));
    $('#again').onclick = () => { finish(false); next(); };
    $('#good').onclick = () => { finish(true); next(); };
  };
}
function drawDone() {
  const { ok, near = 0, list, from, stages: before } = session, grown = Object.keys(AREAS).filter(k => stageOf(k) > before[k]), n = streak(state.log); session = null;
  drawChrome('idag');
  const at = rankIndex(score()), up = state.profile && at > rankIndex(from);
  const how = ok === list.length ? 'Alt satt!' : ok + near >= list.length / 2 ? 'Bra jobbet!' : 'Bra at du øvde!';
  main.innerHTML = `<div class="stage">${state.profile ? person(at) : ''}<h1>${up ? 'Nytt antrekk! Du er ' + RANKS[at].name.toLowerCase() : how}</h1>
    ${state.profile ? bar(score(), up ? RANKS[at].min : from) + `<p class="soft">${hint()}</p>` : `<p class="soft">Du har øvd ${n} ${n === 1 ? 'dag' : 'dager på rad'}.</p>`}</div>
    ${grown.length ? `<div class="grown">${grown.map(k => `<div><div class="pair">${step(k, before[k], stageOf(k))}${step(k, stageOf(k), stageOf(k))}</div><strong>${k} vokste til ${STAGES[stageOf(k)].name.toLowerCase()}!</strong></div>`).join('')}</div>` : ''}<button class="btn" id="home">Ferdig</button>`;
  runBars();
  $('#home').onclick = () => { location.hash = 'idag'; render(); };
}
function drawChrome(tab) {
  const n = streak(state.log);
  $('#streak').textContent = n ? `${n} ${n === 1 ? 'dag' : 'dager'} på rad` : '';
  $('#nav').hidden = false;
  $('#nav').innerHTML = Object.entries(TABS).map(([k, t]) => `<a href="#${k}" ${(k === tab || (k === 'spraket' && /oversikt|fokus/.test(tab))) ? 'aria-current="page"' : ''}>${t}</a>`).join('');
}
function render() {
  session = null;
  const hash = location.hash.slice(1), tab = Object.hasOwn(VIEWS, hash) && typeof VIEWS[hash] === 'function' && (!isNew() || hash === 'profil' || hash === 'tekster') ? hash : 'idag';
  drawn = day();
  drawChrome(tab); $('#nav').hidden = tab === 'profil' || tab === 'tekster' || isNew(); VIEWS[tab](); scrollTo(0, 0);
}
addEventListener('hashchange', render);
// Lenker til siden man allerede er på gir ingen hashchange. Uten dette er menyen død etter en fullført økt.
document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (a && a.hash === location.hash) { e.preventDefault(); render(); } });
// Er appen åpen i to faner, skal den ene ikke skrive over fremgangen fra den andre.
addEventListener('storage', e => {
  if (e.key !== STORE && e.key !== null) return;
  try { state = { ...fresh(), ...JSON.parse(e.newValue || '{}') }; } catch { return; }
  migrate(state, k => learned(k).ok);
  if (!session && !/profil|tekster/.test(location.hash)) render();
});
// Står appen åpen over natten, skal den vise den nye dagen.
document.addEventListener('visibilitychange', () => { if (!document.hidden && !session && drawn !== day() && !/profil|tekster/.test(location.hash)) render(); });
render();
