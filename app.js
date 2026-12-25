const STORE = 'skrivetreneren-v1';
const fresh = () => ({ profile: null, focus: null, log: {}, srs: {}, rank: null, look: { skin: 1, hair: 0, kind: null }, step: 1, ai: null });
let state = fresh();
try { state = { ...state, ...JSON.parse(localStorage.getItem(STORE) || '{}') }; } catch { /* starter på nytt */ }
if (state.profile && !state.rank) state.rank = measure(null, state.profile);
const save = () => { try { localStorage.setItem(STORE, JSON.stringify(state)); } catch { toast('Fikk ikke lagret fremgangen'); } };

const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const main = $('#main');
const person = (i, locked) => drawPerson(i, state.look, locked);
const TABS = { idag: 'I dag', spraket: 'Språket mitt', karakter: 'Karakter' };
const AIS = { ChatGPT: 'https://chatgpt.com/', Claude: 'https://claude.ai/new', Gemini: 'https://gemini.google.com/app', 'En annen': null };
const touch = matchMedia('(pointer: coarse)').matches;
let session = null, toastTimer, copied = false;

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
const suggested = () => state.profile ? state.profile.weaknesses.slice(0, 3).map(w => w.area) : [];
const focus = () => state.focus || suggested()[0] || 'Presisjon';
const exercises = () => [...(state.profile ? state.profile.exercises : []), ...BANK];
const learned = area => { const e = Object.entries(state.srs).filter(([k]) => k.startsWith(area + '|')); return { done: e.length, ok: e.filter(([, v]) => v.box > 0).length }; };
// Plantens trinn: nivået fra profilen, pluss ett trinn for hver tredje øvelse som sitter.
const stageOf = area => { const w = state.profile && state.profile.weaknesses.find(x => x.area === area); return Math.min(5, (w ? w.level : 1) + Math.floor(learned(area).ok / 3)); };
const stages = () => Object.fromEntries(Object.keys(AREAS).map(k => [k, stageOf(k)]));
const progressText = () => Object.keys(AREAS).map(a => [a, learned(a)]).filter(([, l]) => l.done).map(([a, l]) => `${a} (${l.ok >= l.done / 2 ? 'går bra' : 'trenger mer øving'})`).join(', ');

// Viser hvor langt det er til neste yrke. Bevisst uten tall og prosent.
const bar = (rank, from = rank) => `<div class="level" role="img" aria-label="${rankHint(rank)}"><div class="track"><i style="width:${fill(from)}%" data-to="${fill(rank)}"></i></div><span>${rankIndex(rank) === RANKS.length - 1 ? 'Toppen' : 'Neste nivå'}</span></div>`;
const fill = rank => Math.max(5, rankPart(rank) * 100);
const runBars = () => setTimeout(() => main.querySelectorAll('[data-to]').forEach(b => { b.style.width = b.dataset.to + '%'; }), 250);
function startSession() { session = { list: pickSession(exercises(), state.srs, focus()), i: 0, ok: 0, from: state.rank, stages: stages() }; drawExercise(); }

const VIEWS = {
  idag() {
    const done = state.log[day()], at = state.rank && rankIndex(state.rank);
    main.innerHTML = `<div class="stage home">${state.rank ? `<a href="#karakter">${person(at)}</a><h1>${RANKS[at].name}</h1>${bar(state.rank)}<p class="soft">${state.rank.growth >= GROWTH_CAP && at < RANKS.length - 1 ? `<a href="#profil">${rankHint(state.rank)}</a>` : rankHint(state.rank)}</p>`
      : `${person(0, true)}<h1>Hvem er du?</h1><p class="soft">Finn karakteren som passer språket ditt.</p>`}</div>
      ${state.rank ? '' : '<a class="btn" href="#profil">Finn karakteren min</a>'}
      <button class="btn ${state.rank ? '' : 'alt'}" id="start">${done ? 'Øv mer' : 'Start dagens øving'}</button>
      <p class="center soft">Du øver på <a href="#spraket">${focus().toLowerCase()}</a></p>`;
    $('#start').onclick = startSession;
  },
  spraket() {
    const p = state.profile, weak = p ? p.weaknesses : [], names = weak.map(w => w.area);
    const areas = [...names, ...Object.keys(AREAS).filter(k => !names.includes(k))];
    const dry = areas.reduce((m, k) => (stageOf(k) < stageOf(m) ? k : m));
    main.innerHTML = `<h1>Språkhagen din</h1>
      <div class="tip">${state.rank ? person(rankIndex(state.rank)) : ''}<p>${p ? (stageOf(dry) === 5 ? 'Hele hagen blomstrer!' : `<strong>${dry}</strong> trenger mest vann.`) : 'Trykk på en plante. Den vokser når du øver.'}</p></div>
      <div class="garden">${areas.map(k => `<button class="plot ${focus() === k ? 'now' : ''}" data-area="${k}" style="--c:${PLANTS[k].c}">${drawPlant(k, stageOf(k))}<strong>${k}</strong><span>${focus() === k ? 'Øver nå' : STAGES[stageOf(k) - 1]}</span></button>`).join('')}</div>
      ${p && p.strengths.length ? `<details class="card area"><summary><strong>Dette er du god på</strong></summary><ul>${p.strengths.map(s => `<li>${esc(s)}</li>`).join('')}</ul></details>` : ''}
      <a class="btn alt" href="#profil">${p ? 'Mål språket på nytt' : 'Finn karakteren min'}</a>
      <p class="center soft small">Alt lagres bare på denne enheten. <button class="link" id="reset">Slett alt</button></p>
      <dialog id="sheet"></dialog>`;
    main.querySelectorAll('[data-area]').forEach(b => b.onclick = () => openPlant(b.dataset.area));
    $('#reset').onclick = () => { if (confirm('Slette karakteren og all fremgang? Dette kan ikke angres.')) { state = fresh(); save(); location.hash = 'idag'; render(); toast('Alt er slettet'); } };
  },
  karakter() {
    if (!state.rank) { VIEWS.idag(); return; }
    const at = rankIndex(state.rank), x = RANKS[at];
    main.innerHTML = `<div class="stage">${person(at)}<h1>${x.name}</h1><p>${x.line}</p>${bar(state.rank)}</div>
      <details class="card area" id="looks" ${VIEWS.open || !state.look.kind ? 'open' : ''}><summary><strong>Lag figuren din</strong></summary><div class="looks two-up">${[['gutt', 'Gutt'], ['jente', 'Jente']].map(([k, t]) => `<button class="chip" data-kind="${k}" aria-pressed="${state.look.kind === k}">${t}</button>`).join('')}</div>
      <p class="soft">Frisyre</p><div class="looks">${HAIRS.map((h, i) => `<button class="chip" data-hair="${i}" aria-pressed="${state.look.hair === i}">${h}</button>`).join('')}</div>
      <p class="soft">Hudfarge</p><div class="looks">${SKINS.map((c, i) => `<button class="dot" data-skin="${i}" style="background:${c}" aria-label="Hudfarge ${i + 1}" aria-pressed="${state.look.skin === i}"></button>`).join('')}</div></details>
      <h2>Garderoben</h2><div class="closet">${RANKS.map((k, i) => `<div class="card ${i === at ? 'now' : ''}">${person(i, i > at)}<strong>${i > at ? 'Låst' : k.name}</strong></div>`).join('')}</div>`;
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
    const send = async () => { copied = await copy(buildPrompt(progressText())); go(2); };
    const top = `<div class="row"><button class="link" id="back">Tilbake</button><span class="dots" role="img" aria-label="Steg ${step} av 3">${[1, 2, 3].map(n => `<i class="${n <= step ? 'on' : ''}"></i>`).join('')}</span></div>`;
    if (step === 1) {
      main.innerHTML = `${top}<h1>Hvilken KI bruker du mest?</h1><p class="soft">Den kjenner allerede måten du skriver på.</p>${Object.keys(AIS).map(k => `<button class="pick" data-ai="${k}"><strong>${k}</strong></button>`).join('')}`;
      main.querySelectorAll('[data-ai]').forEach(b => b.onclick = () => { state.ai = b.dataset.ai; send(); });
    } else if (step === 2) {
      main.innerHTML = `${top}<h1>Lim inn og send</h1>${copied ? `<p>Vi har kopiert et spørsmål for deg. ${touch ? 'Hold fingeren i skrivefeltet og velg «Lim inn».' : `Trykk ${/Mac/.test(navigator.platform) ? 'Cmd' : 'Ctrl'} + V i skrivefeltet.`}</p>` : '<p>Kopier spørsmålet først.</p>'}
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
      $('#file').onchange = async e => { const f = e.target.files[0]; if (f) importProfile(await f.text()); e.target.value = ''; };
    }
    $('#back').onclick = () => { if (step === 1) location.hash = 'idag'; else go(step - 1); };
  }
};
function openPlant(area) {
  const w = (state.profile && state.profile.weaknesses.find(x => x.area === area)) || {}, d = $('#sheet');
  d.innerHTML = `<button class="close" aria-label="Lukk">×</button><div class="stage">${drawPlant(area, stageOf(area))}<h2>${area}</h2><p class="soft">${AREAS[area]}</p></div>
    ${w.example ? `<p class="bubble you"><small>Du skrev</small>${esc(w.example)}</p>` : ''}${w.better ? `<p class="bubble try"><small>Prøv heller</small>${esc(w.better)}</p>` : ''}
    ${w.why ? `<details><summary>Hvorfor?</summary><p>${esc(w.why)}</p></details>` : ''}<button class="btn" id="water">Øv på dette</button>`;
  d.querySelector('.close').onclick = () => d.close();
  d.onclick = e => { if (e.target === d) d.close(); };
  $('#water').onclick = () => { d.close(); state.focus = area; save(); startSession(); };
  d.showModal();
}
VIEWS.oversikt = VIEWS.fokus = VIEWS.spraket; // gamle lenker

function importProfile(md) {
  // Følger spørsmålet med i kopien, ser vi bare på det som kommer etter det.
  const own = md.includes('Lag en skriveprofil av meg');
  const p = parseProfile(own ? md.split(FORMAT.split('\n').pop()).slice(1).join('') : md);
  if (!p.weaknesses.length) {
    $('#msg').innerHTML = `<div class="fb no"><strong>${own ? 'Dette er spørsmålet, ikke svaret.' : 'Dette ser ikke ut som svaret.'}</strong><p>${own ? 'Send det til KI-en først, og kopier det du får tilbake.' : 'Kopier hele svaret, og prøv igjen.'}</p></div>`;
    return false;
  }
  state.profile = p; state.focus = null; state.rank = measure(state.rank, p); state.step = 1; save();
  toast('Her er karakteren din');
  location.hash = 'karakter';
  return true;
}

function drawExercise() {
  const x = session.list[session.i], last = session.i === session.list.length - 1;
  $('#nav').hidden = true;
  main.innerHTML = `<div class="row"><span class="soft">${x.area}</span><button class="link" id="quit">Avslutt</button></div>
    <div class="track thin"><i style="width:${session.i / session.list.length * 100}%"></i></div>
    <h1>${esc(x.task)}</h1><p class="quote card">${esc(x.text)}</p><div id="body"></div><div id="fb" aria-live="polite"></div>`;
  $('#quit').onclick = () => { session = null; render(); };
  scrollTo(0, 0); main.focus({ preventScroll: true });
  const finish = ok => {
    const id = exId(x), old = state.srs[id];
    if (ok && state.rank && (!old || old.due <= day())) state.rank = grow(state.rank);
    state.srs[id] = schedule(old, ok); if (ok) session.ok++;
    if (last) state.log[day()] = (state.log[day()] || 0) + 1;
    save();
  };
  const next = () => { if (last) drawDone(); else { session.i++; drawExercise(); } };
  if (x.type === 'velg') {
    $('#body').innerHTML = shuffle(x.options.map((o, i) => `<button class="pick" data-i="${i}">${esc(o)}</button>`)).join('');
    $('#body').querySelectorAll('.pick').forEach(b => b.onclick = () => {
      const ok = +b.dataset.i === x.answer;
      $('#body').querySelectorAll('.pick').forEach(o => { o.disabled = true; if (+o.dataset.i === x.answer) o.classList.add('right'); });
      if (!ok) b.classList.add('wrong');
      finish(ok);
      $('#fb').innerHTML = `<div class="fb ${ok ? 'ok' : 'no'}"><strong>${ok ? 'Riktig' : 'Ikke helt. Svaret er «' + esc(x.options[x.answer]) + '»'}</strong><p>${esc(x.why)}</p></div><button class="btn" id="next">${last ? 'Fullfør' : 'Neste'}</button>`;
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
    $('#fb').innerHTML = `<div class="fb info"><strong>Slik kan det skrives</strong><p>${esc(x.suggestion)}</p><p class="soft">${esc(x.why)}</p></div>
      ${checkText(a, x.text).map(n => `<p class="fb info">${esc(n)}</p>`).join('')}
      <p><strong>Er svaret ditt like tydelig?</strong></p><div class="two"><button class="btn alt" id="again">Nei, øv mer</button><button class="btn" id="good">Ja</button></div><p class="center"><button class="link" id="ask">Kopier svaret og spør KI-en din</button></p>`;
    $('#ask').onclick = () => copy(reviewPrompt(x, a));
    $('#again').onclick = () => { finish(false); next(); };
    $('#good').onclick = () => { finish(true); next(); };
  };
}
function drawDone() {
  const { ok, list, from, stages: before } = session, grown = Object.keys(AREAS).filter(k => stageOf(k) > before[k]), n = streak(state.log); session = null;
  drawChrome('idag');
  const at = state.rank ? rankIndex(state.rank) : 0, up = state.rank && at > rankIndex(from);
  const how = ok === list.length ? 'Alt satt!' : ok >= list.length / 2 ? 'Bra jobbet!' : 'Bra at du øvde!';
  main.innerHTML = `<div class="stage">${state.rank ? person(at) : ''}<h1>${up ? 'Nytt antrekk! Du er ' + RANKS[at].name.toLowerCase() : how}</h1>
    ${state.rank ? bar(state.rank, up ? { base: RANKS[at].min, growth: 0 } : from) + `<p class="soft">${rankHint(state.rank)}</p>` : `<p class="soft">Du har øvd ${n} ${n === 1 ? 'dag' : 'dager på rad'}.</p>`}</div>
    ${grown.length ? `<div class="grown">${grown.map(k => `<div>${drawPlant(k, stageOf(k))}<strong>${k} vokste!</strong></div>`).join('')}</div>` : ''}<button class="btn" id="home">Ferdig</button>`;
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
  const tab = typeof VIEWS[location.hash.slice(1)] === 'function' ? location.hash.slice(1) : 'idag';
  drawChrome(tab); $('#nav').hidden = tab === 'profil'; VIEWS[tab](); scrollTo(0, 0);
}
addEventListener('hashchange', render);
render();
