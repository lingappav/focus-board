/* Worst-case calculator: I-140 attempts before leaving, last safe filing date, and when the final action date may reach the priority date. */
(() => {
  'use strict';
  const KEY = 'focus-board-eb1a-worst:v2';
  const DEF = { pd: '2024-12-20', fad: '2023-02-01', rate: 8, file: '2028-12-31', leave: '2030-06-30' };
  const BULLETIN = new Date(2026, 11, 1);           // December 2026 bulletin
  const DECIDE = 84, REFILE = 56;                    // days: worst case per attempt (12 weeks); time to fix and refile (8 weeks)
  const $ = (s) => document.querySelector(s);
  const day = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const fmt = (d) => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  const mon = (d) => d.toLocaleDateString('en-GB', { month: 'short', year: 'numeric' });
  const addMonths = (d, m) => new Date(d.getFullYear(), d.getMonth() + m, d.getDate());
  const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
  const daysBetween = (a, b) => Math.round((b - a) / 864e5);
  const monthsBetween = (a, b) => (b.getFullYear() - a.getFullYear()) * 12 + (b.getMonth() - a.getMonth()) + (b.getDate() - a.getDate()) / 30.4;

  let v = (() => { try { return { ...DEF, ...JSON.parse(localStorage.getItem(KEY)) }; } catch (_) { return { ...DEF }; } })();
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (_) { /* blocked */ } };
  const inputs = [...document.querySelectorAll('[data-w]')];

  function compute() {
    const pd = day(v.pd), fad = day(v.fad), file = day(v.file), leave = day(v.leave), rate = +v.rate;
    const approveBy = addMonths(leave, -2);
    const span = daysBetween(file, approveBy);
    const attempts = span < DECIDE ? 0 : Math.floor((span + REFILE) / (DECIDE + REFILE));
    const firstDecision = addDays(file, DECIDE);
    const lastSafeFirst = addDays(approveBy, -(2 * DECIDE + REFILE));
    const lastRefile = addDays(approveBy, -DECIDE);
    const gap = monthsBetween(fad, pd);
    let reach = null;
    if (gap <= 0) reach = BULLETIN;
    else if (rate > 0) reach = addMonths(BULLETIN, Math.round((gap / rate) * 12));
    return { pd, fad, file, leave, approveBy, attempts, firstDecision, lastSafeFirst, lastRefile, gap, reach, rate };
  }

  function render() {
    inputs.forEach((el) => { el.value = v[el.dataset.w]; });
    $('#rateOut').textContent = +v.rate === 0 ? 'not at all' : `${v.rate} months a year`;
    const r = compute();
    const ok = r.attempts >= 2, tight = r.attempts === 1;
    let path;
    if (!r.reach) path = ['bad', 'Final action date not moving: no green card in view. Path A keeps the option open from India.'];
    else {
      const gcInUS = addDays(r.reach > r.firstDecision ? r.reach : r.firstDecision, 90);
      if (gcInUS < r.leave) path = ['ok', `Path B could work: the date is current around ${mon(r.reach)}, so an I-485 filed with the I-140 could be approved around ${mon(gcInUS)}, before you leave. You'd then hold a green card that expects you to live in the US.`];
      else path = ['warn', `Path A: the date reaches ${fmt(r.pd)} around ${mon(r.reach)}, after you leave, so the interview is in Mumbai around ${mon(addMonths(r.reach, 4))}. Apply within a year of being notified (by about ${mon(addMonths(r.reach, 12))}).`];
    }
    $('#wOut').innerHTML = `
      <div class="res ${ok ? 'ok' : tight ? 'warn' : 'bad'}"><div class="k">I-140 attempts before ${fmt(r.approveBy)}</div><div class="v">${r.attempts}</div>
        <div class="s">${ok ? 'Room for at least one refile after a denial.' : tight ? 'One shot: a denial has to be fixed from India.' : 'Too late to get approval before you leave.'}</div></div>
      <div class="res"><div class="k">Worst-case first decision</div><div class="v sm">${fmt(r.firstDecision)}</div><div class="s">RFE, answer, decision: 12 weeks</div></div>
      <div class="res"><div class="k">Worst-case filing deadline</div><div class="v sm">${fmt(r.lastSafeFirst)}</div><div class="s">Last first filing that still leaves one refile. Final refile by ${fmt(r.lastRefile)}</div></div>
      <div class="res"><div class="k">Final action date reaches your date</div><div class="v sm">${r.reach ? `~${mon(r.reach)}` : 'Not in view'}</div><div class="s">${r.gap > 0 ? `${Math.round(r.gap)} months of movement needed` : 'Already current'}</div></div>
      <p class="verdict ${path[0]}">${path[1]}</p>`;
    timeline(r);
  }

  function timeline(r) {
    const y0 = 2027, y1 = 2033, Wd = 900, H = 92, pad = 20;
    const x = (d) => pad + ((d.getFullYear() + d.getMonth() / 12 + d.getDate() / 365 - y0) / (y1 - y0)) * (Wd - 2 * pad);
    const clamp = (d) => Math.max(pad, Math.min(Wd - pad, x(d)));
    const marks = [
      [r.file, 'File I-140', 'var(--eng-ink)', 0],
      [r.firstDecision, 'Worst-case decision', 'var(--ink-2)', 1],
      [r.lastSafeFirst, 'Worst-case deadline', 'var(--warn-ink)', 2],
      [r.leave, 'Leave for India', 'var(--bad-ink)', 0],
    ];
    if (r.reach) marks.push([r.reach, 'Date current', 'var(--ok-ink)', 1]);
    let s = `<svg viewBox="0 0 ${Wd} ${H}" xmlns="http://www.w3.org/2000/svg" font-family="inherit">`;
    s += `<line x1="${pad}" x2="${Wd - pad}" y1="60" y2="60" style="stroke:var(--line-strong)"/>`;
    for (let y = y0; y <= y1; y += 1) s += `<line x1="${x(new Date(y, 0, 1))}" x2="${x(new Date(y, 0, 1))}" y1="56" y2="64" style="stroke:var(--line-strong)"/><text x="${x(new Date(y, 0, 1))}" y="82" text-anchor="middle" font-size="12" style="fill:var(--ink-3)">${y}</text>`;
    marks.forEach(([d, label, c, row]) => {
      const cx = clamp(d), ty = 16 + row * 14;
      s += `<line x1="${cx}" x2="${cx}" y1="${ty + 4}" y2="60" style="stroke:${c}" stroke-dasharray="2 2"/><circle cx="${cx}" cy="60" r="5" style="fill:${c}"/>`;
      s += `<text x="${cx}" y="${ty}" text-anchor="middle" font-size="12" font-weight="600" style="fill:${c}">${label}</text>`;
    });
    document.getElementById('wTimeline').innerHTML = `${s}</svg>`;
  }

  inputs.forEach((el) => el.addEventListener('input', () => {
    if (el.type === 'date' && !el.value) return;
    v[el.dataset.w] = el.type === 'range' ? +el.value : el.value;
    save(); render();
  }));
  $('#wReset').addEventListener('click', () => { v = { ...DEF }; save(); render(); });
  render();
})();
