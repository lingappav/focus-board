/* EB-1C parallel track: dated tasks with saved progress, and the qualifying-year clock. */
(() => {
  'use strict';
  const KEY = 'focus-board-eb1c:v1';
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const day = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const fmt = (d) => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  const today = (() => { const n = new Date(); return new Date(n.getFullYear(), n.getMonth(), n.getDate()); })();
  const diff = (d) => Math.round((d - today) / 864e5);
  const YEAR_START = new Date(2030, 5, 30), YEAR_END = new Date(2031, 5, 30), LOOKBACK = new Date(2033, 6, 1);

  /* [id, due, task, detail] */
  const PHASES = [
    { t: 'Become a manager in the US', r: '2027 – 2029', tasks: [
      ['goal', '2027-03-31', 'Tell your manager you want the people-manager path', 'Put "lead and grow engineers" in your 2027 goals, next to Margin What-If ownership.'],
      ['lead', '2028-06-30', 'Lead 2+ engineers as tech lead; take on hiring panels and review input', 'Builds the record that you already direct professionals.'],
      ['policy', '2029-03-31', 'Ask Fidelity immigration about its EB-1C policy', 'Do they sponsor employees who managed abroad? Any wait after returning? Will they file from India?'],
      ['em', '2029-12-31', 'Engineering manager title with direct reports', 'Professional engineers reporting to you. This makes the Bangalore manager role an easy step.'] ] },
    { t: 'Set up the India role correctly', r: 'Jan – Jun 2030', milestone: true, tasks: [
      ['entity', '2030-01-31', 'Confirm your Bangalore employer belongs to Fidelity Investments (FMR)', 'Fidelity International is a separate company. Get the qualifying relationship confirmed in writing.'],
      ['title', '2030-03-31', 'Engineering manager title in Bangalore with professional direct reports', 'Not an individual-contributor role. Ask for the team size and reporting line in writing.'],
      ['jd', '2030-04-15', 'Written job description with the percentage of time on management', 'Hiring, reviews, priorities, budget and roadmap should clearly outweigh hands-on work.'],
      ['structure', '2030-04-30', 'Choose international assignment or local transfer with both tracks in mind', 'Ask the attorney whether an assignment counts as employment abroad for EB-1C. It may keep the H-1B usable as well.'],
      ['offer', '2030-05-31', 'Offer letter and org chart: your manager, you, your reports', 'The first exhibits of the EB-1C file.'],
      ['start', '2030-06-30', 'Start managing in Bangalore: the qualifying year begins', 'Note the exact first day you manage the team.'] ] },
    { t: 'The qualifying year', r: '30 Jun 2030 – 30 Jun 2031', tasks: [
      ['monthly', '2030-07-31', 'Start a monthly record: org chart and team list with titles and degrees', 'Keep it going all year; a gap invites an RFE.'],
      ['authority', '2030-09-30', 'Keep proof of authority each quarter', 'Hires you approved, reviews you wrote, promotions, budget lines, roadmap decisions.'],
      ['trips', '2030-10-31', 'Keep US trips short, for meetings only', 'Time in the US doesn\'t count toward the year. Ask the attorney which visa to use for these trips.'],
      ['halfway', '2030-12-31', 'Half-year check with the attorney', 'Does the role read as managerial, not first-line or hands-on? Fix it now, not after the year.'],
      ['done', '2031-06-30', 'One full year complete: EB-1C and L-1A open', 'From 1 Jul 2031.'] ] },
    { t: 'File: the last-option green card', r: 'Jul 2031 – Jul 2033', milestone: true, tasks: [
      ['role', '2031-07-31', 'Agree a US engineering-manager role with Fidelity US', 'The job you are "coming to". It must be managerial too.'],
      ['ask', '2031-08-31', 'Ask Fidelity to file the EB-1C I-140', 'Route A: from India now. Route B: after an L-1A transfer. Route C: after you return on the H-1B in 2032.'],
      ['file', '2031-12-31', 'EB-1C I-140 filed with premium processing (45 days), carrying the 20 Dec 2024 priority date', 'If EB-1A has been approved by then, this becomes a backup, not a need.'],
      ['next', '2032-12-31', 'After approval: NVC and Mumbai (from India), or I-485 (from the US) when your date is current', 'Same EB-1 India queue as EB-1A.'],
      ['last', '2033-07-01', 'Latest filing from India that still counts the 2030–31 year', 'Later than this needs a new qualifying year, unless you\'re back in the US with Fidelity (route C).'] ] },
  ];

  const saved = (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (_) { return {}; } })();
  const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch (_) { /* blocked */ } };

  function render() {
    const all = PHASES.flatMap((p) => p.tasks);
    $('#cPhases').innerHTML = PHASES.map((p) => {
      const done = p.tasks.filter(([id]) => saved[id]).length;
      return `<div class="panel phase ${p.milestone ? 'milestone' : ''}">
        <h4>${esc(p.t)} · ${esc(p.r)} <small>${done}/${p.tasks.length} done</small></h4>
        ${p.tasks.map(([id, due, t, d]) => {
          const on = !!saved[id], n = diff(day(due));
          const cls = on ? 'ok' : n < 0 ? 'late' : n <= 14 ? 'soon' : '';
          return `<div class="item ${on ? 'done' : ''}">
            <input type="checkbox" id="c1c-${id}" data-c1c="${id}" ${on ? 'checked' : ''}>
            <div><label class="t" for="c1c-${id}">${esc(t)}</label>${d ? `<div class="d">${esc(d)}</div>` : ''}</div>
            <span class="due ${cls}">${fmt(day(due))}</span></div>`;
        }).join('')}</div>`;
    }).join('');
    const done = all.filter(([id]) => saved[id]).length;
    $('#cCount').textContent = `${done}/${all.length} done`;

    const managed = Math.max(0, Math.min(365, Math.round((today - YEAR_START) / 864e5)));
    const opens = diff(new Date(2031, 6, 1));
    $('#cKpis').innerHTML = `
      <div class="panel"><div class="k">Qualifying year</div><div class="v">${managed} / 365</div><div class="meter"><span style="width:${(managed / 365) * 100}%"></span></div><div class="s">days managed in Bangalore (from 30 Jun 2030)</div></div>
      <div class="panel"><div class="k">EB-1C opens</div><div class="v small">1 Jul 2031</div><div class="s">${opens > 0 ? `${opens} days away` : 'Open now'}</div></div>
      <div class="panel"><div class="k">File from India by</div><div class="v small">${fmt(LOOKBACK)}</div><div class="s">keeps the 2030–31 year in the 3-year window</div></div>
      <div class="panel"><div class="k">Tasks</div><div class="v">${done} / ${all.length}</div><div class="meter"><span style="width:${(done / all.length) * 100}%"></span></div></div>`;
  }
  document.addEventListener('change', (e) => {
    const id = e.target.dataset && e.target.dataset.c1c;
    if (!id) return;
    if (e.target.checked) saved[id] = true; else delete saved[id];
    persist(); render();
    $(`[data-c1c="${id}"]`).focus();
  });
  render();
})();
