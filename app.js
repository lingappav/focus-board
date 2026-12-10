/* Focus Board 2027–2030: plain JS, no framework. State lives in localStorage. */
(() => {
  'use strict';

  const STORE_KEY = 'focus-board-2027-2030:v1';
  const RANGE = { from: '2027-01', to: '2030-12' };

  const LANE_THEMES = {
    career:  { color: 'var(--eng)', soft: 'var(--eng-soft)', ink: 'var(--eng-ink)' },
    masters: { color: 'var(--masters)', soft: 'var(--masters-soft)', ink: 'var(--masters-ink)' },
    eb1a:    { color: '#a47be8', soft: '#2e2342', ink: '#d3bcff' },
  };
  const FALLBACK_THEME = { color: 'var(--politics)', soft: 'var(--politics-soft)', ink: 'var(--politics-ink)' };

  const STICKY_COLORS = ['#fff3b0', '#ffd9e2', '#d6f5d3', '#d8e8ff', '#e8dcff'];
  const STATUSES = [
    ['planned', 'Planned'],
    ['active', 'In progress'],
    ['risk', 'At risk'],
    ['done', 'Done'],
  ];

  const uid = () => Math.random().toString(36).slice(2, 10);
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const monthIdx = (ym) => { const [y, m] = String(ym || '').split('-').map(Number); return y && m ? y * 12 + (m - 1) : NaN; };
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const today = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
  const fmtMonth = (ym) => { const i = monthIdx(ym); if (isNaN(i)) return '—'; return new Date(Math.floor(i / 12), i % 12, 1).toLocaleString(undefined, { month: 'short', year: 'numeric' }); };

  /* ------------------------------------------------------------------ */
  /* Starter template (from "Focus Plan 2027 to 2030")                   */
  /* ------------------------------------------------------------------ */
  function seed() {
    const items = (...texts) => texts.map((t) => ({ id: uid(), text: t, done: false }));
    const W = (title, start, end, target, list, status = 'planned') => ({ id: uid(), title, start, end, target, status, items: items(...list) });
    const S = (text, link = null, color = STICKY_COLORS[0]) => ({ id: uid(), text, link, color, created: new Date().toISOString() });

    return {
      version: 1,
      title: 'Next 4 years · 2027 → 2030',
      subtitle: 'Three paths that feed each other. Anything that does not move one of them is a distraction.',
      keyDates: [
        { id: uid(), label: 'Masters application deadline (verify)', date: '2027-05-01' },
        { id: uid(), label: 'Fall 2027 term starts (approx.)', date: '2027-08-23' },
        { id: uid(), label: 'L6 promotion target', date: '2028-06-30' },
        { id: uid(), label: 'EB-1A I-140 approved', date: '2028-12-31' },
        { id: uid(), label: 'I-485 filed + Advance Parole', date: '2029-12-31' },
        { id: uid(), label: 'L7 target · exit plan ready', date: '2030-12-31' },
      ],
      lanes: [
        {
          id: 'career',
          title: 'Career within Fidelity',
          outcome: 'Use the FinTech domain to grow from Senior Software Engineer (L5) to L6 by end of 2027/28, then to Principal or Engineering Manager (L7) by end of 2030.',
          widgets: [
            W('L5 → L6: build the promotion case', '2027-01', '2028-06', 'L6 by end of 2027, mid-2028 at the latest.', [
              'Get named lead of one Trader+ Pro module in 2027 goals',
              'Start a weekly impact log with numbers',
              'Mentor 2 engineers',
              'File an invention disclosure',
              'Ship an AI feature with measured results',
              'Write the year-end promotion case with my manager',
            ], 'active'),
            W('L6: lead people and the domain', '2028-01', '2029-12', 'Seen as the FinTech / trading domain lead with a team or cross-team scope.', [
              'Ask for direct reports',
              'Take a cross-team AI or risk role',
              'Lead 3 or more engineers',
              'Apply masters coursework to a live Fidelity problem',
              'Present at an internal tech forum',
            ]),
            W('L6 → L7: Principal or Engineering Manager', '2029-06', '2030-12', 'L7 by end of 2030, after I have fully contributed my skills.', [
              'Choose the track: Principal (IC) or EM',
              'Strategy doc adopted beyond my own team',
              'Skip-level sponsor who will back the L7 case',
              'Succession plan for my current scope',
              'L7 promotion packet',
            ]),
          ],
          stickies: [
            S('Every leadership win here is EB-1A "leading or critical role" evidence. Log it with numbers the week it happens.', 'eb1a', STICKY_COLORS[0]),
          ],
        },
        {
          id: 'masters',
          title: 'Masters in FinTech + Analytics (UTD)',
          outcome: 'Learn the finance domain deeply enough to lead in it, and turn coursework and research into evidence for both the promotion and EB-1A.',
          widgets: [
            W('Apply and begin', '2027-01', '2027-12', 'Admitted, and the first term finished.', [
              'Confirm program requirements and deadline',
              'Confirm Fidelity tuition reimbursement',
              'Submit application',
              'Accept offer',
              'Fall 2027: 2 courses',
            ], 'active'),
            W('Core courses + research', '2028-01', '2028-12', 'Half the credits done and one paper with faculty.', [
              'Pick courses tied to my work (risk, trading analytics, ML in finance)',
              'Find a faculty advisor for research',
              'Co-author a paper (submit before the EB-1A filing)',
              'Present at a student or industry conference',
            ]),
            W('Capstone and graduate', '2029-01', '2029-12', 'Degree in hand, Dec 2029.', [
              'Capstone on a Fidelity-relevant problem',
              'Publish or present the capstone results',
              'Finish all credits',
              'Graduate',
            ]),
          ],
          stickies: [
            S('A research paper with faculty counts as a scholarly article for EB-1A. Aim to submit it before the 2028 filing.', 'eb1a', STICKY_COLORS[3]),
            S('Choose projects that solve a real Fidelity problem, so the same work strengthens the L6 case.', 'career', STICKY_COLORS[2]),
          ],
        },
        {
          id: 'eb1a',
          title: 'EB-1A path',
          outcome: 'Build a niche, well-documented profile from masters, research, finance and FinTech leadership: approved I-140 by end of 2028, I-485 and Advance Parole in 2029, a safe exit plan for 2030.',
          widgets: [
            W('Build the evidence', '2027-01', '2028-06', 'At least 3 criteria met, each with strong documents.', [
              'Attorney consult: map the criteria and the gaps',
              'Peer review for IEEE / ACM venues (5+ papers)',
              'Publish 2 papers or articles',
              'Give talks or judge hackathons',
              'Press or trade-media coverage',
              'Original contribution evidence (patent, adoption metrics)',
              'Leading / critical role letters from Fidelity',
              'High-salary comparison data',
              '6–8 recommendation letters, half independent',
            ], 'active'),
            W('File the I-140', '2028-01', '2028-12', 'Approved EB-1A I-140 by end of 2028.', [
              'Attorney reviews the full file',
              'File with premium processing',
              'Answer any RFE',
              'Approval notice saved in the document vault',
            ]),
            W('I-485, Advance Parole and safe exit', '2029-01', '2030-12', 'Every route back to the US documented and open.', [
              'Check the visa bulletin: is my priority date current?',
              'Decide with attorney whether to file I-485',
              'If filed: request EAD and Advance Parole',
              'Document vault: every I-797, the I-140, pay stubs, travel log',
              'Attorney sign-off on the exit plan',
            ]),
          ],
          stickies: [
            S('Check with attorney: Advance Parole works only while an I-485 is pending. The approved I-140 priority date is the fallback that lasts.', null, STICKY_COLORS[1]),
          ],
        },
      ],
    };
  }

  /* ------------------------------------------------------------------ */
  /* State + persistence                                                 */
  /* ------------------------------------------------------------------ */
  let state = load();
  let saveTimer = null;

  function load() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (raw) {
        const s = JSON.parse(raw);
        if (valid(s)) return s;
      }
    } catch (_) { /* fall through to seed */ }
    return seed();
  }
  function valid(s) {
    return s && Array.isArray(s.lanes) && s.lanes.every((l) => l.id && Array.isArray(l.widgets) && Array.isArray(l.stickies));
  }
  function save() {
    clearTimeout(saveTimer);
    $('#saved').textContent = 'Saving…';
    saveTimer = setTimeout(() => {
      try {
        localStorage.setItem(STORE_KEY, JSON.stringify(state));
        $('#saved').textContent = 'Saved';
      } catch (e) {
        $('#saved').textContent = 'Not saved!';
        console.error(e);
      }
    }, 250);
  }

  const theme = (lane) => LANE_THEMES[lane.id] || FALLBACK_THEME;
  const themeVars = (lane) => { const t = theme(lane); return `--accent:${t.color};--accent-soft:${t.soft};--accent-ink:${t.ink}`; };
  const laneById = (id) => state.lanes.find((l) => l.id === id);
  const progress = (widgets) => {
    const all = widgets.flatMap((w) => w.items);
    const done = all.filter((i) => i.done).length;
    return { done, total: all.length, pct: all.length ? Math.round((done / all.length) * 100) : 0 };
  };

  /* ------------------------------------------------------------------ */
  /* Rendering                                                           */
  /* ------------------------------------------------------------------ */
  function renderAll() {
    renderHeader();
    renderTimeline();
    renderKeyDates();
    renderLanes();
  }

  function renderHeader() {
    const h1 = $('[data-field="board.title"]');
    const sub = $('[data-field="board.subtitle"]');
    if (document.activeElement !== h1) h1.textContent = state.title || '';
    if (document.activeElement !== sub) sub.textContent = state.subtitle || '';
    document.title = `${state.title || 'Focus Board'}`;
    $('#stats').innerHTML = state.lanes.map((l) => {
      const p = progress(l.widgets);
      return `<a class="stat-chip" href="#lane-${esc(l.id)}" style="${themeVars(l)}" title="${p.done} of ${p.total} steps done">
        <i></i>${esc(shortName(l.title))} <b>${p.pct}%</b></a>`;
    }).join('');
  }
  const shortName = (t) => {
    let n = String(t || '').split(/[(:·]/)[0].trim();
    if (n.length > 24) n = n.split(/\s+/).slice(0, 3).join(' ');
    return n || 'Untitled';
  };

  function renderTimeline() {
    const r0 = monthIdx(RANGE.from), r1 = monthIdx(RANGE.to) + 1, T = r1 - r0;
    const y0 = Math.floor(r0 / 12), years = Array.from({ length: Math.ceil(T / 12) }, (_, i) => y0 + i);
    const ROW_H = 24;

    const rows = state.lanes.map((l) => {
      // Greedy packing so overlapping widgets go onto separate sub-rows.
      const tracks = [];
      const bars = l.widgets.map((w) => {
        let s = monthIdx(w.start), e = monthIdx(w.end);
        if (isNaN(s) || isNaN(e)) return '';
        if (e < s) [s, e] = [e, s];
        s = clamp(s - r0, 0, T); e = clamp(e - r0 + 1, 0, T);
        if (e <= s) return '';
        let t = tracks.findIndex((end) => end <= s);
        if (t === -1) { t = tracks.length; tracks.push(0); }
        tracks[t] = e;
        return `<button class="tl-bar st-${esc(w.status)}" data-goto="${esc(w.id)}" data-lane-id="${esc(l.id)}"
          style="left:calc(${(s / T) * 100}% + 1px);width:calc(${((e - s) / T) * 100}% - 2px);top:${t * ROW_H + 2}px"
          title="${esc(w.title)} · ${fmtMonth(w.start)} – ${fmtMonth(w.end)}">${esc(w.title)}</button>`;
      }).join('');
      const h = Math.max(1, tracks.length) * ROW_H + 2;
      return `<div class="tl-label" style="${themeVars(l)}"><i></i><span>${esc(l.title)}</span></div>
        <div class="tl-track" style="${themeVars(l)};height:${h}px">${bars}${todayLine(r0, T)}</div>`;
    }).join('');

    const startDate = new Date(y0, (r0 % 12), 1), endDate = new Date(Math.floor(r1 / 12), r1 % 12, 1);
    const span = endDate - startDate;
    const keys = state.keyDates.map((k) => {
      const d = new Date(k.date + 'T00:00:00');
      if (isNaN(d) || d < startDate || d >= endDate) return '';
      const x = ((d - startDate) / span) * 100;
      return `<span class="tl-key" style="left:${x}%" data-tip="${esc(k.label)} · ${d.toLocaleDateString(undefined, { month: 'short', year: 'numeric' })}"></span>`;
    }).join('');

    const t = today();
    const note = t < startDate
      ? `Plan starts in ${daysBetween(t, startDate)} days.`
      : t >= endDate ? 'The plan window has ended.' : 'Red line = today.';

    $('#timeline').innerHTML = `
      <p class="panel-title"><span>Timeline · how the three paths overlap</span><span>Click a bar to jump to it</span></p>
      <div class="tl-grid">
        <div></div><div class="tl-years">${years.map((y) => `<div>${y}</div>`).join('')}</div>
        ${rows}
        <div class="tl-label"><span>Key dates</span></div>
        <div class="tl-track" style="height:20px">${keys}${todayLine(r0, T)}</div>
      </div>
      <p class="tl-note">${note}</p>`;
  }
  function todayLine(r0, T) {
    const t = today();
    const m = t.getFullYear() * 12 + t.getMonth() - r0 + (t.getDate() - 1) / 31;
    return m >= 0 && m < T ? `<span class="tl-today" style="left:${(m / T) * 100}%"></span>` : '';
  }
  const daysBetween = (a, b) => Math.round((b - a) / 86400000);

  function renderKeyDates() {
    const t = today();
    const list = [...state.keyDates].sort((a, b) => String(a.date).localeCompare(String(b.date)));
    $('#keydates').innerHTML = `
      <p class="panel-title"><span>Key dates</span><button class="icon-btn" data-act="add-keydate" title="Add a key date">＋</button></p>
      <ul class="kd-list">
        ${list.map((k) => {
          const d = new Date(k.date + 'T00:00:00');
          const n = isNaN(d) ? null : daysBetween(t, d);
          const label = n == null ? 'No date set' : n > 0 ? `in ${n.toLocaleString()} days` : n === 0 ? 'today' : `${(-n).toLocaleString()} days ago`;
          return `<li data-keydate="${esc(k.id)}">
            <span class="ed" contenteditable="plaintext-only" data-field="keydate.label" data-single data-placeholder="Label">${esc(k.label)}</span>
            <input type="date" value="${esc(k.date)}" data-field="keydate.date">
            <button class="icon-btn danger" data-act="del-keydate" title="Remove">×</button>
            <span class="kd-count ${n != null && n < 0 ? 'past' : ''}">${label}</span>
          </li>`;
        }).join('')}
      </ul>`;
  }

  function renderLanes() {
    const scroll = {};
    $$('.scroller').forEach((s) => { scroll[s.dataset.scroller] = s.scrollLeft; });
    const collapsed = new Set($$('.lane.collapsed').map((l) => l.dataset.lane));

    $('#lanes').innerHTML = state.lanes.map((l, i) => laneHTML(l, i, collapsed.has(l.id))).join('');

    $$('.scroller').forEach((s) => { if (scroll[s.dataset.scroller] != null) s.scrollLeft = scroll[s.dataset.scroller]; });
  }

  function laneHTML(l, i, isCollapsed) {
    const p = progress(l.widgets);
    const own = l.stickies.map((s) => stickyHTML(l, s)).join('');
    const refs = state.lanes.filter((o) => o.id !== l.id)
      .flatMap((o) => o.stickies.filter((s) => s.link === l.id).map((s) => refStickyHTML(o, s))).join('');

    return `<section class="lane ${isCollapsed ? 'collapsed' : ''}" id="lane-${esc(l.id)}" data-lane="${esc(l.id)}" style="${themeVars(l)}">
      <header class="lane-head">
        <div class="lane-index">${String(i + 1).padStart(2, '0')}</div>
        <div class="lane-titles">
          <h2 class="ed" contenteditable="plaintext-only" data-field="lane.title" data-single data-placeholder="Path name">${esc(l.title)}</h2>
          <p class="ed lane-outcome" contenteditable="plaintext-only" data-field="lane.outcome" data-placeholder="What outcome does this path deliver?">${esc(l.outcome)}</p>
        </div>
        <div class="lane-side">
          <div class="lane-meter"><span>${p.done}/${p.total} steps</span><div class="meter"><span style="width:${p.pct}%"></span></div><b>${p.pct}%</b></div>
          <div class="lane-ctl">
            <button class="icon-btn" data-act="scroll" data-dir="-1" title="Scroll left">‹</button>
            <button class="icon-btn" data-act="scroll" data-dir="1" title="Scroll right">›</button>
            <button class="icon-btn" data-act="toggle-lane" title="${isCollapsed ? 'Expand' : 'Collapse'}">${isCollapsed ? '▾' : '▴'}</button>
          </div>
        </div>
      </header>

      <div class="scroller" data-scroller="${esc(l.id)}">
        ${l.widgets.map((w, j) => cardHTML(l, w, j)).join('')}
        <button class="card add-card" data-act="add-widget">＋ Add widget</button>
      </div>

      <div class="notes">
        <div class="notes-head">
          <h4>Notes &amp; stickies <span class="hint">Link a sticky to another path and it shows up there too.</span></h4>
          <button class="btn accent" data-act="add-sticky">＋ Sticky</button>
        </div>
        <div class="board">
          ${own || refs ? own + refs : '<div class="board-empty">No notes yet. Add a sticky for ideas, risks or links to the other paths.</div>'}
        </div>
      </div>
    </section>`;
  }

  function cardHTML(l, w, j) {
    const p = progress([w]);
    return `<article class="card" data-widget="${esc(w.id)}">
      <div class="card-top">
        <span class="card-num">${j + 1} / ${l.widgets.length}</span>
        <select class="status st-${esc(w.status)}" data-field="widget.status" title="Status">
          ${STATUSES.map(([v, t]) => `<option value="${v}" ${w.status === v ? 'selected' : ''}>${t}</option>`).join('')}
        </select>
        <span class="card-tools">
          <button class="icon-btn" data-act="move-widget" data-dir="-1" title="Move left">←</button>
          <button class="icon-btn" data-act="move-widget" data-dir="1" title="Move right">→</button>
          <button class="icon-btn danger" data-act="del-widget" title="Delete widget">×</button>
        </span>
      </div>
      <h3 class="ed" contenteditable="plaintext-only" data-field="widget.title" data-single data-placeholder="Widget title">${esc(w.title)}</h3>
      <div class="card-meta">
        <input type="month" value="${esc(w.start)}" data-field="widget.start" title="Start month" placeholder="YYYY-MM"> →
        <input type="month" value="${esc(w.end)}" data-field="widget.end" title="End month" placeholder="YYYY-MM">
      </div>
      <p class="ed target" contenteditable="plaintext-only" data-field="widget.target">${esc(w.target)}</p>
      <div class="card-progress"><div class="meter"><span style="width:${p.pct}%"></span></div>${p.done}/${p.total}</div>
      <ul class="checklist">
        ${w.items.map((it) => `<li class="${it.done ? 'done' : ''}" data-item="${esc(it.id)}">
          <input type="checkbox" ${it.done ? 'checked' : ''} data-field="item.done" aria-label="Done">
          <span class="ed" contenteditable="plaintext-only" data-field="item.text" data-single data-placeholder="Step…">${esc(it.text)}</span>
          <button class="icon-btn danger" data-act="del-item" title="Remove step">×</button>
        </li>`).join('')}
      </ul>
      <form class="add-item" data-act="add-item"><input placeholder="＋ Add a step and press Enter" aria-label="Add a step"></form>
    </article>`;
  }

  function linkOptions(l, s) {
    const others = state.lanes.filter((o) => o.id !== l.id);
    return `<select class="link-select" data-field="sticky.link" title="Link this note to another path">
      <option value="">No link</option>
      ${others.map((o) => `<option value="${esc(o.id)}" ${s.link === o.id ? 'selected' : ''}>→ ${esc(shortName(o.title))}</option>`).join('')}
    </select>`;
  }

  function stickyHTML(l, s) {
    const d = s.created ? new Date(s.created) : null;
    return `<div class="sticky" data-sticky="${esc(s.id)}" style="--s:${esc(s.color || STICKY_COLORS[0])}">
      <div class="sticky-top">
        ${linkOptions(l, s)}
        <button class="icon-btn" data-act="del-sticky" title="Delete note">×</button>
      </div>
      <div class="ed" contenteditable="plaintext-only" data-field="sticky.text" data-placeholder="Write a note…">${esc(s.text)}</div>
      <div class="sticky-foot">
        <span>${d && !isNaN(d) ? d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : ''}</span>
        <span class="swatches">${STICKY_COLORS.map((c) => `<button class="swatch ${c === s.color ? 'on' : ''}" style="background:${c}" data-act="sticky-color" data-color="${c}" title="Colour"></button>`).join('')}</span>
      </div>
    </div>`;
  }

  function refStickyHTML(from, s) {
    const t = theme(from);
    return `<div class="sticky ref" style="--s:${esc(s.color || STICKY_COLORS[0])}">
      <div class="sticky-top">
        <span class="link-tag" style="--tag:${t.color}"><i></i>From ${esc(shortName(from.title))}</span>
        <button class="ref-open" data-act="open-ref" data-lane-id="${esc(from.id)}" data-sticky-id="${esc(s.id)}">Open ↗</button>
      </div>
      <div class="ref-text">${esc(s.text) || '<em>(empty note)</em>'}</div>
    </div>`;
  }

  /* ------------------------------------------------------------------ */
  /* Context helpers                                                     */
  /* ------------------------------------------------------------------ */
  function ctx(el) {
    const laneEl = el.closest('[data-lane]');
    const lane = laneEl ? laneById(laneEl.dataset.lane) : null;
    const wEl = el.closest('[data-widget]');
    const widget = lane && wEl ? lane.widgets.find((w) => w.id === wEl.dataset.widget) : null;
    const iEl = el.closest('[data-item]');
    const item = widget && iEl ? widget.items.find((i) => i.id === iEl.dataset.item) : null;
    const sEl = el.closest('[data-sticky]');
    const sticky = lane && sEl ? lane.stickies.find((s) => s.id === sEl.dataset.sticky) : null;
    const kEl = el.closest('[data-keydate]');
    const keydate = kEl ? state.keyDates.find((k) => k.id === kEl.dataset.keydate) : null;
    return { lane, widget, item, sticky, keydate };
  }

  function readValue(el) {
    if (el.type === 'checkbox') return el.checked;
    if ('value' in el && el.tagName !== 'LI') return el.value;
    return el.innerText.replace(/ /g, ' ').replace(/\n$/, '');
  }

  function setField(el) {
    const field = el.dataset.field;
    if (!field) return false;
    const [scope, key] = field.split('.');
    const c = ctx(el);
    const target = { board: state, lane: c.lane, widget: c.widget, item: c.item, sticky: c.sticky, keydate: c.keydate }[scope];
    if (!target) return false;
    let v = readValue(el);
    if (scope === 'sticky' && key === 'link') v = v || null;
    target[key] = v;
    save();
    return { scope, key };
  }

  function flash(el) {
    if (!el) return;
    el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash');
  }

  function focusEnd(el) {
    if (!el) return;
    el.focus();
    const r = document.createRange(); r.selectNodeContents(el); r.collapse(false);
    const s = getSelection(); s.removeAllRanges(); s.addRange(r);
  }

  /* ------------------------------------------------------------------ */
  /* Events (delegated)                                                  */
  /* ------------------------------------------------------------------ */
  document.addEventListener('input', (e) => {
    const el = e.target;
    if (!el.dataset || !el.dataset.field) return;
    if (el.isContentEditable) setField(el); // text: save without re-rendering, keeps the caret
  });

  document.addEventListener('change', (e) => {
    const el = e.target;
    if (!el.dataset || !el.dataset.field || el.isContentEditable) return;
    const r = setField(el);
    if (!r) return;
    if (r.scope === 'keydate') { renderKeyDates(); renderTimeline(); return; }
    renderAll();
  });

  // Text edits only refresh dependent views once the field loses focus.
  document.addEventListener('focusout', (e) => {
    const f = e.target.dataset && e.target.dataset.field;
    if (!f || !e.target.isContentEditable) return;
    if (f.startsWith('item.') || f.startsWith('widget.') || f.startsWith('lane.') || f.startsWith('board.')) {
      renderHeader(); renderTimeline();
      if (f === 'lane.title') setTimeout(renderLanes, 0); // link labels use lane titles
    } else if (f.startsWith('sticky.')) {
      // Only linked notes have mirrored copies in another lane that need refreshing.
      const { sticky } = ctx(e.target);
      if (!sticky || !sticky.link) return;
      setTimeout(() => {
        const a = document.activeElement;
        if (!a || a === document.body || !(a.isContentEditable || a.tagName === 'SELECT')) renderLanes();
      }, 0);
    } else if (f.startsWith('keydate.')) {
      setTimeout(() => {
        if (!$('#keydates').contains(document.activeElement)) renderKeyDates();
        renderTimeline();
      }, 0);
    }
  });

  document.addEventListener('keydown', (e) => {
    const el = e.target;
    if (el.isContentEditable && el.hasAttribute('data-single') && e.key === 'Enter') {
      e.preventDefault();
      // Enter on a checklist step jumps to the "add step" box; elsewhere it just finishes editing.
      const card = el.closest('[data-widget]');
      if (el.dataset.field === 'item.text' && card) { $('.add-item input', card).focus(); } else { el.blur(); }
    }
    if (e.key === 'Escape' && el.isContentEditable) el.blur();
  });

  document.addEventListener('submit', (e) => {
    const form = e.target;
    if (form.dataset.act !== 'add-item') return;
    e.preventDefault();
    const input = $('input', form);
    const text = input.value.trim();
    if (!text) return;
    const { lane, widget } = ctx(form);
    widget.items.push({ id: uid(), text, done: false });
    save();
    renderAll();
    const again = $(`#lane-${lane.id} [data-widget="${widget.id}"] .add-item input`);
    if (again) again.focus();
  });

  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-act], [data-goto]');
    if (!btn || btn.tagName === 'FORM') return;

    if (btn.dataset.goto) return gotoWidget(btn.dataset.laneId, btn.dataset.goto);

    const act = btn.dataset.act;
    const c = ctx(btn);

    switch (act) {
      case 'scroll': {
        const sc = $(`.scroller[data-scroller="${c.lane.id}"]`);
        const cardW = ($('.card', sc)?.offsetWidth || 340) + 14;
        sc.scrollBy({ left: Number(btn.dataset.dir) * cardW, behavior: 'smooth' });
        break;
      }
      case 'toggle-lane': {
        const sec = btn.closest('.lane');
        sec.classList.toggle('collapsed');
        btn.textContent = sec.classList.contains('collapsed') ? '▾' : '▴';
        btn.title = sec.classList.contains('collapsed') ? 'Expand' : 'Collapse';
        break;
      }
      case 'add-widget': {
        const last = c.lane.widgets[c.lane.widgets.length - 1];
        const w = { id: uid(), title: '', start: last?.end || RANGE.from, end: RANGE.to, target: '', status: 'planned', items: [] };
        c.lane.widgets.push(w);
        save(); renderAll();
        const sc = $(`.scroller[data-scroller="${c.lane.id}"]`);
        sc.scrollTo({ left: sc.scrollWidth, behavior: 'smooth' });
        focusEnd($(`[data-widget="${w.id}"] h3`));
        break;
      }
      case 'del-widget': {
        const name = c.widget.title || 'this widget';
        if (!confirm(`Delete "${name}" and its ${c.widget.items.length} steps?`)) return;
        c.lane.widgets = c.lane.widgets.filter((w) => w !== c.widget);
        save(); renderAll();
        break;
      }
      case 'move-widget': {
        const arr = c.lane.widgets, i = arr.indexOf(c.widget), j = i + Number(btn.dataset.dir);
        if (j < 0 || j >= arr.length) return;
        [arr[i], arr[j]] = [arr[j], arr[i]];
        save(); renderAll();
        flash($(`[data-widget="${c.widget.id}"]`));
        break;
      }
      case 'del-item': {
        c.widget.items = c.widget.items.filter((i) => i !== c.item);
        save(); renderAll();
        break;
      }
      case 'add-sticky': {
        const s = { id: uid(), text: '', link: null, color: STICKY_COLORS[c.lane.stickies.length % STICKY_COLORS.length], created: new Date().toISOString() };
        c.lane.stickies.unshift(s);
        save(); renderLanes(); renderHeader();
        focusEnd($(`[data-sticky="${s.id}"] .ed`));
        break;
      }
      case 'del-sticky': {
        if (c.sticky.text.trim() && !confirm('Delete this note?')) return;
        c.lane.stickies = c.lane.stickies.filter((s) => s !== c.sticky);
        save(); renderLanes();
        break;
      }
      case 'sticky-color': {
        c.sticky.color = btn.dataset.color;
        save(); renderLanes();
        break;
      }
      case 'open-ref': {
        const el = $(`#lane-${btn.dataset.laneId} [data-sticky="${btn.dataset.stickyId}"]`);
        const sec = $(`#lane-${btn.dataset.laneId}`);
        if (sec && sec.classList.contains('collapsed')) sec.classList.remove('collapsed');
        if (el) { el.scrollIntoView({ behavior: 'smooth', block: 'center' }); flash(el); }
        break;
      }
      case 'add-keydate': {
        const k = { id: uid(), label: '', date: '' };
        state.keyDates.push(k);
        save(); renderKeyDates();
        focusEnd($(`[data-keydate="${k.id}"] .ed`));
        break;
      }
      case 'del-keydate': {
        state.keyDates = state.keyDates.filter((k) => k !== c.keydate);
        save(); renderKeyDates(); renderTimeline();
        break;
      }
    }
  });

  function gotoWidget(laneId, widgetId) {
    const sec = $(`#lane-${laneId}`);
    if (!sec) return;
    sec.classList.remove('collapsed');
    const card = $(`[data-widget="${widgetId}"]`, sec);
    const sc = $('.scroller', sec);
    sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
    if (card && sc) sc.scrollTo({ left: card.offsetLeft - sc.offsetLeft - 20, behavior: 'smooth' });
    setTimeout(() => flash(card), 350);
  }

  /* ------------------------------------------------------------------ */
  /* Export / import / reset                                             */
  /* ------------------------------------------------------------------ */
  $('#exportBtn').addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `focus-board-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });

  $('#importInput').addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const s = JSON.parse(reader.result);
        if (!valid(s)) throw new Error('Not a focus board file');
        if (!confirm('Replace the current board with the imported file?')) return;
        s.keyDates = Array.isArray(s.keyDates) ? s.keyDates : [];
        state = s; save(); renderAll();
      } catch (err) {
        alert(`Could not import: ${err.message}`);
      } finally {
        e.target.value = '';
      }
    };
    reader.readAsText(file);
  });

  $('#resetBtn').addEventListener('click', () => {
    if (!confirm('Reset to the starter template? Your current notes will be lost unless you exported them.')) return;
    state = seed(); save(); renderAll();
  });

  // contenteditable="plaintext-only" is not supported everywhere; fall back to plain "true".
  const probe = document.createElement('div');
  probe.setAttribute('contenteditable', 'plaintext-only');
  const plaintextOK = probe.contentEditable === 'plaintext-only';
  if (!plaintextOK) {
    new MutationObserver(() => $$('[contenteditable="plaintext-only"]').forEach((n) => n.setAttribute('contenteditable', 'true')))
      .observe(document.body, { subtree: true, childList: true });
    document.addEventListener('paste', (e) => {
      if (!e.target.isContentEditable) return;
      e.preventDefault();
      document.execCommand('insertText', false, e.clipboardData.getData('text/plain'));
    });
  }

  renderAll();
  if (!plaintextOK) $$('[contenteditable="plaintext-only"]').forEach((n) => n.setAttribute('contenteditable', 'true'));
  $('#saved').textContent = localStorage.getItem(STORE_KEY) ? 'Saved' : 'Template';
})();
