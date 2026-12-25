const STORE = 'skrivetreneren-v1';
const fresh = () => ({ profile: null, focus: null, log: {}, srs: {}, rank: null, look: { skin: 1, hair: 0 } });
let state = fresh();
try { state = { ...state, ...JSON.parse(localStorage.getItem(STORE) || '{}') }; } catch { /* starter på nytt */ }
if (state.profile && !state.rank) state.rank = measure(null, state.profile);
const save = () => { try { localStorage.setItem(STORE, JSON.stringify(state)); } catch { toast('Fikk ikke lagret fremgangen'); } };

const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const main = $('#main');
const person = (i, locked) => drawPerson(i, state.look, locked);
const levelWord = n => n <= 2 ? 'Øv mest på dette' : n === 3 ? 'På god vei' : 'Dette kan du';
const TABS = { idag: 'I dag', oversikt: 'Oversikt', fokus: 'Fokus', profil: 'Profil' };
let session = null, toastTimer;

function toast(t) { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toastTimer); toastTimer = setTimeout(() => e.classList.remove('on'), 2200); }
async function copy(text) {
  let ok = false;
  try { await navigator.clipboard.writeText(text); ok = true; } catch {
    const t = document.createElement('textarea'); t.value = text; document.body.append(t); t.select();
    try { ok = document.execCommand('copy'); } catch { /* håndteres under */ } t.remove();
  }
  toast(ok ? 'Kopiert' : 'Kunne ikke kopiere. Marker teksten og kopier selv.');
}
const suggested = () => state.profile ? state.profile.weaknesses.slice(0, 3).map(w => w.area) : [];
const focus = () => state.focus || suggested()[0] || 'Presisjon';
const exercises = () => [...(state.profile ? state.profile.exercises : []), ...BANK];
const learned = area => { const e = Object.entries(state.srs).filter(([k]) => k.startsWith(area + '|')); return { done: e.length, ok: e.filter(([, v]) => v.box > 0).length }; };
const progressText = () => Object.keys(AREAS).map(a => [a, learned(a)]).filter(([, l]) => l.done).map(([a, l]) => `${a} (${l.ok >= l.done / 2 ? 'går bra' : 'trenger mer øving'})`).join(', ');

const VIEWS = {
  idag() {
    const done = state.log[day()], f = focus();
    main.innerHTML = `<h1>${done ? 'Dagens økt er gjort' : 'Klar for dagens økt?'}</h1>
      <p class="soft">${done ? 'Kom tilbake i morgen, eller ta en runde til.' : 'Fem korte øvelser. Det tar omtrent fem minutter.'}</p>
      ${state.rank ? `<a class="card hero" href="#karakter">${person(rankIndex(state.rank))}<span><span class="soft">Du skriver som en</span><strong class="job">${RANKS[rankIndex(state.rank)].name}</strong><span class="soft">${rankHint(state.rank)}</span><span class="fake-link">Se garderoben</span></span></a>`
        : `<div class="card hero">${person(0, true)}<span><strong class="job">Hvem er du?</strong><span class="soft">Lag en skriveprofil, så får du en karakter med et yrke som passer språket ditt.</span><a class="fake-link" href="#profil">Lag skriveprofil</a></span></div>`}
      <div class="card"><div class="row"><strong>Fokus: ${f}</strong><a class="link" href="#fokus">Bytt</a></div><p class="soft">${AREAS[f]}</p>
      <button class="btn" id="start">${done ? 'Ta en økt til' : 'Start økten'}</button></div>`;
    $('#start').onclick = () => { session = { list: pickSession(exercises(), state.srs, focus()), i: 0, ok: 0, from: state.rank ? rankIndex(state.rank) : 0 }; drawExercise(); };
  },
  oversikt() {
    const p = state.profile;
    if (!p) { main.innerHTML = `<h1>Ingen profil ennå</h1><p>Når du har laget en skriveprofil, ser du styrker og svakheter her, med eksempler fra dine egne tekster.</p><a class="btn" href="#profil">Lag skriveprofil</a>`; return; }
    main.innerHTML = `<h1>Slik skriver du</h1>${p.summary ? `<p>${esc(p.summary)}</p>` : ''}
      ${p.strengths.length ? `<h2>Styrker</h2><ul>${p.strengths.map(s => `<li>${esc(s)}</li>`).join('')}</ul>` : ''}
      <h2>Dette kan du jobbe med</h2>${p.weaknesses.map(w => { return `<section class="card">
        <div class="row"><strong>${w.area}</strong><span class="tag">${levelWord(w.level)}</span></div>
        <p>${esc(w.why)}</p>${w.example ? `<p class="soft">Du skrev</p><p><mark>${esc(w.example)}</mark></p>` : ''}${w.better ? `<p class="soft">Prøv heller</p><p>${esc(w.better)}</p>` : ''}
        <button class="link" data-focus="${w.area}">${focus() === w.area ? 'Dette er fokuset ditt' : 'Jobb med dette'}</button></section>`; }).join('')}`;
    main.querySelectorAll('[data-focus]').forEach(b => b.onclick = () => { state.focus = b.dataset.focus; save(); toast('Fokus: ' + state.focus); location.hash = 'idag'; });
  },
  fokus() {
    const s = suggested(), rest = Object.keys(AREAS).filter(a => !s.includes(a));
    const pick = a => { const w = state.profile && state.profile.weaknesses.find(x => x.area === a); return `<button class="pick" data-a="${a}" aria-pressed="${focus() === a}"><strong>${a}</strong><span class="soft">${s.includes(a) && w.why ? esc(w.why) : AREAS[a]}</span></button>`; };
    main.innerHTML = `<h1>Hva vil du jobbe med?</h1><p class="soft">Du kan bytte når som helst.</p>
      ${s.length ? `<h2>Foreslått for deg</h2>${s.map(pick).join('')}<h2>Andre områder</h2>` : ''}${rest.map(pick).join('')}`;
    main.querySelectorAll('.pick').forEach(b => b.onclick = () => { state.focus = b.dataset.a; save(); toast('Fokus: ' + state.focus); location.hash = 'idag'; });
  },
  karakter() {
    if (!state.rank) { location.hash = 'profil'; return; }
    const at = rankIndex(state.rank), r = RANKS[at];
    main.innerHTML = `<div class="stage">${person(at)}<h1>${r.name}</h1><p>${r.line}</p><p class="soft">${rankHint(state.rank)}</p></div>
      <h2>Utseende</h2><div class="looks">${SKINS.map((c, i) => `<button class="dot" data-skin="${i}" style="background:${c}" aria-label="Hudfarge ${i + 1}" aria-pressed="${state.look.skin === i}"></button>`).join('')}</div>
      <div class="looks">${HAIRS.map((h, i) => `<button class="chip" data-hair="${i}" aria-pressed="${state.look.hair === i}">${h}</button>`).join('')}</div>
      <h2>Garderoben</h2><div class="closet">${RANKS.map((x, i) => `<div class="card ${i === at ? 'now' : ''}">${person(i, i > at)}<strong>${i > at ? 'Ikke låst opp' : x.name}</strong></div>`).join('')}</div>
      <p class="soft">Yrkene er bare på lek. De sier noe om hvordan du formulerer deg, ikke om hvor flink du er i en jobb.</p>`;
    const redraw = () => { save(); const y = scrollY; VIEWS.karakter(); scrollTo(0, y); };
    main.querySelectorAll('[data-skin]').forEach(b => b.onclick = () => { state.look.skin = +b.dataset.skin; redraw(); });
    main.querySelectorAll('[data-hair]').forEach(b => b.onclick = () => { state.look.hair = +b.dataset.hair; redraw(); });
  },
  profil() {
    const text = buildPrompt(progressText());
    main.innerHTML = `<h1>${state.profile ? 'Oppdater skriveprofilen' : 'Lag skriveprofilen din'}</h1>
      <ol class="steps"><li>Trykk på «Kopier teksten».</li><li>Lim den inn i ChatGPT, Claude eller KI-en du bruker mest, og send.</li><li>Du får en fil tilbake. Last den opp her, eller lim inn svaret.</li></ol>
      <button class="btn" id="copy">Kopier teksten</button>
      <details><summary>Se hva du kopierer</summary><pre class="card">${esc(text)}</pre></details>
      <h2>Legg inn svaret</h2>
      <label class="btn alt">Last opp .md-fil<input type="file" id="file" accept=".md,.markdown,.txt,text/markdown,text/plain" class="hidden-file"></label>
      <label for="paste" class="soft">Eller lim inn teksten her</label><textarea id="paste"></textarea>
      <button class="btn" id="use" disabled>Bruk teksten</button><div id="msg" role="alert"></div>
      <p class="soft">Profilen og fremgangen lagres bare i denne nettleseren.</p>
      <button class="link" id="reset">Slett alt</button>`;
    $('#copy').onclick = () => copy(text);
    $('#paste').oninput = e => { $('#use').disabled = !e.target.value.trim(); };
    $('#use').onclick = () => importProfile($('#paste').value);
    $('#file').onchange = async e => { const f = e.target.files[0]; if (f) importProfile(await f.text()); e.target.value = ''; };
    $('#reset').onclick = () => { if (confirm('Slette profil og all fremgang? Dette kan ikke angres.')) { state = fresh(); save(); render(); toast('Alt er slettet'); } };
  }
};

function importProfile(md) {
  const p = parseProfile(md);
  if (!p.weaknesses.length) {
    $('#msg').innerHTML = `<div class="fb no"><strong>Fant ingen skriveprofil i teksten.</strong><p>Sjekk at hele svaret er med, og at det har overskriften «Svakheter». Du kan også be KI-en om å prøve en gang til.</p></div>`;
    return;
  }
  state.profile = p; state.focus = null; state.rank = measure(state.rank, p); save();
  toast(p.exercises.length ? 'Profilen er klar' : 'Profilen er klar, men uten egne øvelser');
  location.hash = 'karakter';
}

function drawExercise() {
  const x = session.list[session.i], last = session.i === session.list.length - 1;
  $('#nav').hidden = true;
  main.innerHTML = `<div class="row"><span class="soft">Øvelse ${session.i + 1} av ${session.list.length}: ${x.area}</span><button class="link" id="quit">Avslutt</button></div>
    <div class="bar"><i style="width:${session.i / session.list.length * 100}%"></i></div>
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
  $('#body').innerHTML = `<p class="soft">Skriv setningen på nytt med dine egne ord. Det finnes flere gode svar.</p><label for="ans"><strong>Ditt svar</strong></label><textarea id="ans"></textarea>
    <div class="row"><button class="link" id="fill">Hent setningen inn</button>${x.hint ? '<button class="link" id="hint">Vis hint</button>' : ''}</div><div id="tip" aria-live="polite"></div><button class="btn" id="check" disabled>Se et forslag</button>`;
  $('#ans').oninput = e => { $('#check').disabled = !e.target.value.trim(); };
  $('#fill').onclick = () => { $('#ans').value = x.text; $('#check').disabled = false; $('#ans').focus(); };
  if (x.hint) $('#hint').onclick = () => { $('#tip').innerHTML = `<div class="fb info">${esc(x.hint)}</div>`; $('#hint').remove(); };
  $('#check').onclick = () => {
    const a = $('#ans').value.trim();
    $('#ans').readOnly = true; $('#check').remove(); $('#fill').parentElement.remove(); $('#tip').remove();
    $('#fb').innerHTML = `<div class="fb info"><strong>Slik kan det skrives</strong><p>${esc(x.suggestion)}</p><p class="soft">${esc(x.why)}</p></div>
      <div class="fb info"><strong>Om svaret ditt</strong><ul>${checkText(a, x.text).map(n => `<li>${esc(n)}</li>`).join('')}</ul><button class="link" id="ask">Kopier og spør KI-en din</button></div>
      <p><strong>Ligner svaret ditt?</strong></p><div class="two"><button class="btn alt" id="again">Nei, øv mer</button><button class="btn" id="good">Ja, det gikk bra</button></div>`;
    $('#ask').onclick = () => copy(reviewPrompt(x, a));
    $('#again').onclick = () => { finish(false); next(); };
    $('#good').onclick = () => { finish(true); next(); };
  };
}
function drawDone() {
  const { ok, list, from } = session, n = streak(state.log); session = null;
  drawChrome('idag');
  const at = state.rank ? rankIndex(state.rank) : 0, up = state.rank && at > from;
  const how = ok === list.length ? 'Alt satt i dag!' : ok >= list.length / 2 ? 'Bra jobbet! Det meste satt.' : 'Bra at du øvde. Det blir lettere for hver gang.';
  main.innerHTML = `<div class="stage">${state.rank ? person(at) : ''}<h1>${up ? 'Nytt antrekk! Nå er du ' + RANKS[at].name.toLowerCase() : 'Økten er ferdig'}</h1>
    <p>${up ? RANKS[at].line : how}</p><p class="soft">Du har øvd ${n} ${n === 1 ? 'dag' : 'dager på rad'}.${ok < list.length ? ' Det du ikke fikk til, kommer tilbake i morgen.' : ''}</p>${state.rank && !up ? `<p class="soft">${rankHint(state.rank)}</p>` : ''}</div>
    <button class="btn" id="home">Til forsiden</button>`;
  $('#home').onclick = () => { location.hash = 'idag'; render(); };
}
function drawChrome(tab) {
  const n = streak(state.log);
  $('#streak').textContent = n ? `${n} ${n === 1 ? 'dag' : 'dager'} på rad` : '';
  $('#nav').hidden = false;
  $('#nav').innerHTML = Object.entries(TABS).map(([k, t]) => `<a href="#${k}" ${k === tab ? 'aria-current="page"' : ''}>${t}</a>`).join('');
}
function render() {
  session = null;
  const tab = VIEWS[location.hash.slice(1)] ? location.hash.slice(1) : 'idag';
  drawChrome(tab); VIEWS[tab](); scrollTo(0, 0);
}
addEventListener('hashchange', render);
render();
