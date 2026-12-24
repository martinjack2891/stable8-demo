const view = document.getElementById('view');
const dayLabel = document.getElementById('dayLabel');
const slipCount = document.getElementById('slipCount');
const SLIP_KEY = 'stable8-basic-slip';

let DATA = null;
let SPEED = null;
let dayIndex = 0;
let slip = loadSlip();

function loadSlip() {
  try { return JSON.parse(localStorage.getItem(SLIP_KEY) || '[]'); }
  catch { return []; }
}
function saveSlip() {
  localStorage.setItem(SLIP_KEY, JSON.stringify(slip));
  const n = slip.length;
  slipCount.hidden = n === 0;
  slipCount.textContent = String(n);
}
function money(n) {
  return '£' + n.toFixed(2);
}
function prizeText(p) {
  if (!p) return '';
  const n = Number(String(p).replace(/[^\d.]/g, ''));
  if (!Number.isFinite(n) || n <= 0) return String(p);
  return '£' + Math.round(n).toLocaleString('en-GB');
}
function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function day() { return DATA.days[dayIndex]; }
function meetings(festivalOnly) {
  return day().meetings.filter((m) => !festivalOnly || m.festival || true).filter((m) => festivalOnly ? true : true);
}
function allRaces() {
  return day().meetings.flatMap((m) => m.races.map((r) => ({ ...r, meeting: m.name, going: r.going || m.going })));
}
function findRace(id) {
  for (const m of day().meetings) {
    const race = m.races.find((r) => String(r.id) === String(id));
    if (race) return { meeting: m, race };
  }
  for (let i = 0; i < DATA.days.length; i += 1) {
    for (const m of DATA.days[i].meetings) {
      const race = m.races.find((r) => String(r.id) === String(id));
      if (race) {
        dayIndex = i;
        return { meeting: m, race, date: DATA.days[i].date };
      }
    }
  }
  return null;
}
function findMeeting(name) {
  const here = day().meetings.find((m) => m.name === name);
  if (here) return here;
  for (let i = 0; i < DATA.days.length; i += 1) {
    const found = DATA.days[i].meetings.find((m) => m.name === name);
    if (found) {
      dayIndex = i;
      return found;
    }
  }
  return null;
}
let enteredApp = false;
function appBack(fallback) {
  if (enteredApp) history.back();
  else {
    history.replaceState({ s8: 0 }, '', fallback);
    route();
  }
}
function inSlip(raceId, no) {
  return slip.some((s) => s.raceId === raceId && s.no === no);
}
function toggleSlip(item) {
  const i = slip.findIndex((s) => s.raceId === item.raceId && s.no === item.no);
  if (i >= 0) slip.splice(i, 1);
  else slip.push(item);
  saveSlip();
}
function setTab() {
  const hash = location.hash.replace('#', '') || 'home';
  const tab = hash.split('/')[0];
  document.querySelectorAll('.nav a').forEach((a) => a.classList.toggle('on', a.dataset.tab === tab || (tab === 'race' || tab === 'meeting' || tab === 'horse' ? a.dataset.tab === 'cards' : false)));
}
function daySwitch() {
  return `<div class="chips">${DATA.days.map((d, i) => `<button type="button" class="day${i === dayIndex ? ' on' : ''}" data-day="${i}">${esc(d.label.replace(' 2026', ''))}</button>`).join('')}</div>`;
}
function bindDays() {
  view.querySelectorAll('[data-day]').forEach((btn) => {
    btn.addEventListener('click', () => {
      dayIndex = Number(btn.dataset.day);
      route();
    });
  });
}
function foot() {
  return `<p class="foot">Cards checked ${esc(DATA.asOf)}. 18+ · Opinion only, not advice · BeGambleAware.org</p>`;
}

function renderHome() {
  const races = allRaces();
  const festival = day().meetings.filter((m) => m.festival);
  const next = races[0];
  view.innerHTML = `
    ${daySwitch()}
    <h1>${esc(day().label)}</h1>
    <p class="muted">${day().meetings.length} meetings · ${races.length} races. Tap a horse for form. Tap a price to add it to your slip.</p>
    <a class="meet" href="../pay/?from=app"><div class="row"><strong>Join Stable8</strong><span>Join</span></div><p class="meta">Leave your email, confirm you are 18 or over, and continue to payment.</p></a>
    ${festival.length ? `<div class="banner"><strong>Festival cards</strong><p class="meta">${festival.map((m) => esc(m.name)).join(' and ')} are on this card.</p><a class="meet" href="#festival">Open festival cards</a></div>` : ''}
    ${next ? `<h2>First race</h2><a class="race" href="#race/${next.id}"><div class="row"><strong>${esc(next.time)} ${esc(next.meeting)}</strong><span>${next.runners.filter((h) => !h.nr).length} runners</span></div><p class="meta">${esc(next.name)}</p></a>` : '<p>No races on this card.</p>'}
    <h2>Meetings</h2>
    ${day().meetings.map((m) => `<a class="meet" href="#meeting/${encodeURIComponent(m.name)}"><div class="row"><strong>${esc(m.name)}</strong><span>${m.races.length} races</span></div><p class="meta">${esc(m.country)} · ${esc(m.going || m.surface || 'Going to be confirmed')}</p></a>`).join('')}
    ${foot()}`;
  bindDays();
}

function renderCards() {
  view.innerHTML = `
    ${daySwitch()}
    <h1>Cards</h1>
    <p class="muted">Choose a meeting, then a race.</p>
    ${day().meetings.map((m) => `<a class="meet" href="#meeting/${encodeURIComponent(m.name)}"><div class="row"><strong>${esc(m.name)}</strong><span>${esc(m.races[0]?.time || '')}–${esc(m.races.at(-1)?.time || '')}</span></div><p class="meta">${esc(m.going || '')}</p></a>`).join('')}
    ${foot()}`;
  bindDays();
}

function renderFestival() {
  const names = ['Kempton', 'Leopardstown'];
  const blocks = DATA.days.map((d) => {
    const fest = d.meetings.filter((m) => names.includes(m.name));
    return `<h2>${esc(d.label)}</h2>` + (fest.length ? fest.map((m) => `<a class="meet" href="#meeting/${encodeURIComponent(m.name)}" data-jump="${d.date}"><div class="row"><strong>${esc(m.name)}</strong><span>${m.races.length} races</span></div><p class="meta">${esc(m.going)}</p></a>`).join('') : '<p class="muted">No festival meeting on this day.</p>');
  }).join('');
  view.innerHTML = `<h1>Festival</h1><p class="muted">Kempton and Leopardstown, with the rest of the card one tap away.</p>${blocks}<p><a class="meet" href="#cards">See every meeting</a></p>${foot()}`;
  view.querySelectorAll('[data-jump]').forEach((a) => {
    a.addEventListener('click', () => {
      const idx = DATA.days.findIndex((d) => d.date === a.dataset.jump);
      if (idx >= 0) dayIndex = idx;
    });
  });
}

function renderMeeting(name) {
  const m = findMeeting(name);
  if (!m) { view.innerHTML = `<button class="back" type="button" data-back="#cards">Back</button><p class="err">That meeting is not on this card.</p>`; return; }
  view.innerHTML = `
    <button class="back" type="button" data-back="#cards">Back to cards</button>
    <h1>${esc(m.name)}</h1>
    <p class="muted">${esc(m.country)} · ${esc(m.going || m.surface || '')}</p>
    ${m.races.map((r) => `<a class="race" href="#race/${r.id}"><div class="row"><strong>${esc(r.time)}</strong><span>${r.runners.filter((x) => !x.nr).length} runners</span></div><p class="meta">${esc(r.name)}</p><p class="meta">${esc(r.distance)}${r.class ? ' · Class ' + esc(r.class) : ''}</p></a>`).join('')}
    ${foot()}`;
}

function renderRace(id) {
  const found = findRace(id);
  if (!found) { view.innerHTML = `<button class="back" type="button" data-back="#cards">Back</button><p class="err">That race is not on this card.</p>`; return; }
  const { meeting, race } = found;
  view.innerHTML = `
    <button class="back" type="button" data-back="#meeting/${encodeURIComponent(meeting.name)}">Back to ${esc(meeting.name)}</button>
    <h1>${esc(race.time)} ${esc(meeting.name)}</h1>
    <p>${esc(race.name)}</p>
    <p class="muted">${esc(race.distance)}${race.class ? ' · Class ' + esc(race.class) : ''}${race.going ? ' · ' + esc(race.going) : ''}${race.prize ? ' · ' + esc(prizeText(race.prize)) : ''}</p>
    ${trackMapHTML(meeting.name, race)}
    ${speedSimHTML(race)}
    ${race.runners.map((h) => `
      <div class="runner">
        <div class="row">
          <a class="horse" href="#horse/${esc(race.id)}/${esc(h.no)}">
            <strong>${esc(h.no)}. ${esc(h.name)}</strong>
            <p class="meta">${esc(h.age)}yo ${esc(h.sex)} · ${esc(h.weight || '—')} · Form ${esc(h.form || '—')}${h.or ? ' · OR ' + esc(h.or) : ''}</p>
            <p class="meta">${esc(h.jockey || 'Jockey TBC')} · ${esc(h.trainer || 'Trainer TBC')}${h.draw ? ' · Draw ' + esc(h.draw) : ''}${h.headgear ? ' · ' + esc(h.headgear) : ''}</p>
            ${h.nr ? '' : `<p class="meta place">Form place ${esc(h.simPlace || '—')} of ${esc(h.simField || race.runners.filter((x) => !x.nr).length)}</p>`}
            ${h.nr ? '' : `<p class="meta">${speedLine(race.id, h.no)}</p>`}
          </a>
          <button type="button" class="price${inSlip(race.id, h.no) ? ' on' : ''}" data-race="${esc(race.id)}" data-no="${esc(h.no)}" ${h.nr ? 'disabled' : ''}>${h.nr ? 'NR' : esc(h.odds || 'SP')}</button>
        </div>
      </div>`).join('')}
    ${foot()}`;
  view.querySelectorAll('.price').forEach((btn) => {
    btn.addEventListener('click', () => {
      const runner = race.runners.find((h) => h.no === btn.dataset.no);
      toggleSlip({
        raceId: race.id,
        no: runner.no,
        horse: runner.name,
        odds: runner.odds,
        dec: runner.dec,
        race: `${race.time} ${meeting.name}`,
        day: day().label,
      });
      btn.classList.toggle('on', inSlip(race.id, runner.no));
    });
  });
}

function speedEntry(raceId, no) {
  return SPEED && SPEED.races[String(raceId)] && SPEED.races[String(raceId)].runners[String(no)];
}
function spfText(value) {
  return value == null ? '—' : Number(value).toFixed(2);
}
function marginText(lengths) {
  const n = Number(lengths);
  if (n > 0 && n <= 0.05) return 'a nose';
  if (n > 0.05 && n <= 0.1) return 'a short head';
  if (n > 0.1 && n <= 0.2) return 'a head';
  if (n > 0.2 && n <= 0.3) return 'a neck';
  return `${lengths} lengths`;
}
function speedLine(raceId, no) {
  const entry = speedEntry(raceId, no);
  if (!entry || entry.bestSpf == null) return 'No timed course-and-distance run in the last 10';
  const place = entry.simPlace ? `Speed place ${entry.simPlace}` : 'Speed place —';
  const basis = entry.exact ? 'recorded winning time' : 'worked from the winning time and beaten distances';
  return `${place} · ${spfText(entry.bestSpf)}s per furlong · ${basis}`;
}
function speedSimHTML(race) {
  const block = SPEED && SPEED.races[String(race.id)];
  const note = SPEED ? SPEED.note : 'Speed figures are not loaded.';
  if (!block) return `<div class="sim"><strong>Course and distance speed</strong><p class="meta">${esc(note)}</p></div>`;
  const ranked = race.runners
    .filter((h) => !h.nr && speedEntry(race.id, h.no) && speedEntry(race.id, h.no).bestSpf != null)
    .sort((a, b) => speedEntry(race.id, a.no).bestSpf - speedEntry(race.id, b.no).bestSpf);
  const missing = race.runners.filter((h) => !h.nr && !(speedEntry(race.id, h.no) && speedEntry(race.id, h.no).bestSpf != null));
  return `<div class="sim">
    <strong>Course and distance speed</strong>
    <p class="meta">Last 10 runs, then only the same course, distance, race type and surface. Same going is used when that run is held. Lower seconds per furlong is faster. This does not make the result certain.</p>
    ${ranked.length ? `<ol>${ranked.map((h) => {
      const entry = speedEntry(race.id, h.no);
      return `<li><strong>${esc(h.name)}</strong> ${spfText(entry.bestSpf)}s/f · ${esc(entry.bestDate || '')} · ${esc(entry.filter)}${entry.exact ? ' · recorded winning time' : ' · worked figure'}</li>`;
    }).join('')}</ol>` : '<p class="meta">No runner has a timed course-and-distance run in the last 10.</p>'}
    ${missing.length ? `<p class="meta">No timed course-and-distance figure: ${missing.map((h) => esc(h.name)).join(', ')}.</p>` : ''}
    <p class="meta">${esc(note)}</p>
  </div>`;
}
function speedRunsHTML(raceId, no) {
  const entry = speedEntry(raceId, no);
  if (!entry || !entry.runs.length) return '<p class="meta">No timed course-and-distance run in the last 10.</p>';
  return entry.runs.map((run) => `<div class="runner"><strong>${esc(run.date)} ${esc(run.course)}</strong><p class="meta">${esc(run.distance)} · ${esc(run.going)} · ${esc(run.pos)}/${esc(run.ran)}</p><p class="meta">${spfText(run.spf)}s per furlong · ${run.exact ? 'Recorded winning time ' + esc(run.winningTime) : 'Worked from winning time ' + esc(run.winningTime) + ' and ' + esc(marginText(run.lengths))}</p></div>`).join('');
}
function recText(rec) {
  if (!rec || !rec.runs) return 'No run held';
  return `${rec.runs} run${rec.runs === 1 ? '' : 's'}, ${rec.wins} win${rec.wins === 1 ? '' : 's'}, ${rec.places} place${rec.places === 1 ? '' : 's'}`;
}
function posText(run) {
  if (run.pos > 0) return run.ran ? `${run.pos}/${run.ran}` : String(run.pos);
  const labels = { PulledUp: 'Pulled up', UnseatedRider: 'Unseated', BroughtDown: 'Brought down', RanOut: 'Ran out', RefusedToRace: 'Refused', CarriedOut: 'Carried out' };
  return labels[run.off] || run.off || 'Did not finish';
}
function renderHorse(raceId, no) {
  const found = findRace(raceId);
  const runner = found?.race.runners.find((h) => String(h.no) === String(no));
  if (!found || !runner) {
    view.innerHTML = `<button class="back" type="button" data-back="#cards">Back</button><p class="err">That horse is not on this card.</p>`;
    return;
  }
  const { meeting, race } = found;
  const last = runner.last || [];
  view.innerHTML = `
    <button class="back" type="button" data-back="#race/${esc(race.id)}">Back to ${esc(race.time)} ${esc(meeting.name)}</button>
    <h1>${esc(runner.no)}. ${esc(runner.name)}</h1>
    <p class="muted">${esc(race.time)} ${esc(meeting.name)} · ${esc(race.name)}</p>
    <p class="meta">${esc(runner.age)}yo ${esc(runner.sex)} · ${esc(runner.weight || '—')} · ${esc(runner.jockey || 'Jockey TBC')} · ${esc(runner.trainer || 'Trainer TBC')}</p>
    ${runner.nr
      ? '<div class="banner"><strong>Non-runner</strong><p class="meta">No simulated place for a horse that is not running.</p></div>'
      : `<div class="banner"><strong>Simulated place ${esc(runner.simPlace)} of ${esc(runner.simField)}</strong><p class="meta">Worked from the official rating, the last runs, and the course and distance record held for this card.</p></div>`}
    <div class="card">
      <div class="row"><strong>Form</strong><span>${esc(runner.form || '—')}</span></div>
      <p class="meta">Official rating ${runner.or ? esc(runner.or) : 'not held'}</p>
      <p class="meta">Stable8 speed rating ${runner.speed ? esc(runner.speed) : 'not held for this card'}</p>
      <button type="button" class="price${inSlip(race.id, runner.no) ? ' on' : ''}" data-slip ${runner.nr ? 'disabled' : ''}>${runner.nr ? 'NR' : esc(runner.odds)}</button>
    </div>
    <h2>Course and distance speed</h2>
    <p class="meta">${runner.nr ? 'No speed figure for a non-runner.' : speedLine(race.id, runner.no)}</p>
    ${runner.nr ? '' : speedRunsHTML(race.id, runner.no)}
    <h2>Course and distance</h2>
    <div class="card">
      <p class="meta">From ${esc(runner.hist || 0)} previous run${(runner.hist || 0) === 1 ? '' : 's'} held.</p>
      <div class="row"><strong>Course and distance</strong><span>${esc(recText(runner.cdRec))}</span></div>
      <div class="row"><strong>Course</strong><span>${esc(recText(runner.courseRec))}</span></div>
      <div class="row"><strong>Distance</strong><span>${esc(recText(runner.distRec))}</span></div>
    </div>
    <h2>Last 6 races</h2>
    ${last.length === 0 ? '<p class="muted">No previous run is held for this horse.</p>' : last.map((run) => `
      <div class="card">
        <div class="row"><strong>${esc(run.date)} · ${esc(run.course)}</strong><span>${esc(posText(run))}</span></div>
        <p class="meta">${esc(run.dist)}${run.going ? ' · ' + esc(run.going) : ''}${run.cls ? ' · Class ' + esc(run.cls) : ''}${run.odds ? ' · ' + esc(run.odds) : ''}${run.rating ? ' · Rating ' + esc(run.rating) : ''}</p>
        ${run.note ? `<p class="meta">${esc(run.note)}</p>` : ''}
      </div>`).join('')}
    ${foot()}`;
  view.querySelector('[data-slip]')?.addEventListener('click', (ev) => {
    const btn = ev.currentTarget;
    toggleSlip({
      raceId: race.id,
      no: runner.no,
      horse: runner.name,
      odds: runner.odds,
      dec: runner.dec,
      race: `${race.time} ${meeting.name}`,
      day: day().label,
    });
    btn.classList.toggle('on', inSlip(race.id, runner.no));
  });
}

function renderSlip() {
  const stakeDefault = 1;
  view.innerHTML = `
    <h1>Slip</h1>
    ${slip.length === 0 ? '<p class="muted">No selections yet. Open a race and tap a price.</p>' : ''}
    ${slip.map((s, i) => `<div class="card"><div class="row"><strong>${esc(s.horse)}</strong><span>${esc(s.odds)}</span></div><p class="meta">${esc(s.race)} · ${esc(s.day)}</p><button type="button" class="ghost" data-remove="${i}">Remove</button></div>`).join('')}
    ${slip.length ? `<label class="muted" for="stake">Stake on each selection</label><input class="stake" id="stake" type="number" min="0.1" step="0.1" value="${stakeDefault}"><p id="returns" class="banner"></p>` : ''}
    ${foot()}`;
  const stakeEl = document.getElementById('stake');
  const paint = () => {
    if (!stakeEl) return;
    const stake = Number(stakeEl.value) || 0;
    const ret = slip.reduce((sum, s) => sum + (s.dec ? stake * s.dec : 0), 0);
    document.getElementById('returns').textContent = `${slip.length} single${slip.length === 1 ? '' : 's'} · stake ${money(stake * slip.length)} · return if each wins ${money(ret)}`;
  };
  paint();
  stakeEl?.addEventListener('input', paint);
  view.querySelectorAll('[data-remove]').forEach((btn) => {
    btn.addEventListener('click', () => {
      slip.splice(Number(btn.dataset.remove), 1);
      saveSlip();
      renderSlip();
    });
  });
}

function renderInstall() {
  view.innerHTML = `
    <button class="back" type="button" data-back="#home">Back</button>
    <h1>Install Stable8</h1>
    <p>This is the basic app for race day. It opens like an app once it is on the home screen.</p>
    <div class="banner"><strong>iPhone</strong><p class="meta">Open this page in Safari, tap Share, then Add to Home Screen.</p></div>
    <div class="banner"><strong>Android</strong><p class="meta">Open this page in Chrome, tap the menu, then Install app or Add to Home screen.</p></div>
    <p class="muted">The intelligence pack is separate and keeps the full premium card.</p>
    ${foot()}`;
}

function route() {
  if (!DATA) return;
  const hash = location.hash.replace(/^#/, '') || 'home';
  const [page, arg, extra] = hash.split('/');
  setTab();
  if (page === 'cards') renderCards();
  else if (page === 'festival') renderFestival();
  else if (page === 'slip') renderSlip();
  else if (page === 'install') renderInstall();
  else if (page === 'meeting') renderMeeting(decodeURIComponent(arg || ''));
  else if (page === 'race') renderRace(arg || '');
  else if (page === 'horse') renderHorse(arg || '', extra || '');
  else renderHome();
  dayLabel.textContent = day().label;
  view.querySelectorAll('[data-back]').forEach((btn) => btn.addEventListener('click', () => appBack(btn.dataset.back)));
  window.scrollTo(0, 0);
}

document.getElementById('installBtn').addEventListener('click', () => { location.hash = '#install'; });
history.replaceState({ s8: 0 }, '', location.href);
window.addEventListener('hashchange', () => {
  enteredApp = true;
  route();
});

Promise.all([
  fetch('./data.json').then((r) => {
    if (!r.ok) throw new Error('Cards did not load');
    return r.json();
  }),
  fetch('./speed.json').then((r) => (r.ok ? r.json() : null)).catch(() => null),
]).then(([data, speed]) => {
  DATA = data;
  SPEED = speed;
  saveSlip();
  route();
}).catch(() => {
  view.innerHTML = '<p class="err">The cards could not be loaded. Check the connection and open the app again.</p>';
});

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}
