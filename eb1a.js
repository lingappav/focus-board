/* EB-1A Case Lab: chart, saved statuses, task checklist, copy buttons. Plain JS. */
(() => {
  'use strict';
  const STORE_KEY = 'focus-board-eb1a-lab:v1';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const saved = (() => { try { return JSON.parse(localStorage.getItem(STORE_KEY)) || {}; } catch (_) { return {}; } })();
  saved.status = saved.status || {};
  saved.tasks = saved.tasks || {};
  const persist = () => { try { localStorage.setItem(STORE_KEY, JSON.stringify(saved)); } catch (_) { /* storage full or blocked */ } };

  /* ---------------- 1. Approval-rate chart ---------------- */
  const RATES = [
    ['FY25 Q1', 74.7], ['FY25 Q2', 72.7], ['FY25 Q3', 66.5], ['FY25 Q4', 53.4],
    ['FY26 Q1', 47.5], ['FY26 Q2', 41.8], ['FY26 Q3', 32.2],
  ];
  function renderChart() {
    const host = $('#rateChart');
    const W = 520, H = 230, padL = 34, padR = 8, padT = 22, padB = 26;
    const plotW = W - padL - padR, plotH = H - padT - padB;
    const slot = plotW / RATES.length, barW = Math.min(24, slot - 2), r = 4;
    const y = (v) => padT + plotH - (v / 100) * plotH;
    const ticks = [0, 25, 50, 75, 100];
    let svg = `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" font-family="inherit">`;
    ticks.forEach((t) => {
      svg += `<line x1="${padL}" x2="${W - padR}" y1="${y(t)}" y2="${y(t)}" style="stroke:var(--line)" stroke-width="1"/>`;
      svg += `<text x="${padL - 6}" y="${y(t) + 4}" text-anchor="end" font-size="12" style="fill:var(--ink-3)">${t}%</text>`;
    });
    RATES.forEach(([q, v], i) => {
      const cx = padL + slot * i + slot / 2, x = cx - barW / 2, top = y(v), base = y(0);
      svg += `<path d="M${x},${base} V${top + r} Q${x},${top} ${x + r},${top} H${x + barW - r} Q${x + barW},${top} ${x + barW},${top + r} V${base} Z" style="fill:var(--accent)"/>`;
      // hit target wider and taller than the mark
      svg += `<rect class="hit" x="${cx - slot / 2}" y="${padT}" width="${slot}" height="${plotH}" fill="transparent" data-i="${i}"/>`;
      svg += `<text x="${cx}" y="${H - 8}" text-anchor="middle" font-size="12" style="fill:var(--ink-2)">${q}</text>`;
      if (i === 0 || i === RATES.length - 1) {
        svg += `<text x="${cx}" y="${top - 6}" text-anchor="middle" font-size="12" font-weight="600" style="fill:var(--ink)">${v}%</text>`;
      }
    });
    svg += '</svg><div class="tip" id="rateTip"></div>';
    host.innerHTML = svg;

    const tip = $('#rateTip');
    const svgEl = $('svg', host);
    $$('.hit', host).forEach((el) => {
      const show = () => {
        const i = +el.dataset.i, [q, v] = RATES[i];
        const scale = svgEl.getBoundingClientRect().width / W;
        const cx = (padL + slot * i + slot / 2) * scale;
        tip.innerHTML = `<b>${q}</b> · ${v}% approved`;
        tip.style.left = `${cx}px`;
        tip.style.top = `${y(v) * scale}px`;
        tip.classList.add('on');
      };
      el.addEventListener('mouseenter', show);
      el.addEventListener('mouseleave', () => tip.classList.remove('on'));
    });
    $('#rateTable').innerHTML = RATES.map(([q, v]) => `<tr><td>${q}</td><td>${v}%</td></tr>`).join('');
  }

  /* ---------------- 2. Criteria status ---------------- */
  const STATUS = [['na', 'N/A'], ['none', 'Not started'], ['building', 'Building'], ['documented', 'Documented'], ['strong', 'Strong']];
  const DEFAULTS = { awards: 'none', membership: 'none', press: 'none', judging: 'none', original: 'building', articles: 'none', exhibitions: 'na', role: 'building', salary: 'none', performing: 'na' };
  function renderStatus() {
    $$('select.status').forEach((sel) => {
      const key = sel.dataset.key;
      const v = saved.status[key] || DEFAULTS[key] || 'none';
      sel.innerHTML = STATUS.map(([k, t]) => `<option value="${k}" ${k === v ? 'selected' : ''}>${t}</option>`).join('');
      sel.dataset.v = v;
      sel.addEventListener('change', () => { saved.status[key] = sel.value; sel.dataset.v = sel.value; persist(); countStatus(); });
    });
    countStatus();
  }
  function countStatus() {
    const n = $$('select.status').filter((s) => s.value === 'documented' || s.value === 'strong').length;
    $('#docCount').textContent = n;
    $('#docMeter').style.width = `${Math.min(100, (n / 5) * 100)}%`;
  }

  /* ---------------- 3. Tasks ---------------- */
  const TAG = {
    found: ['skip', 'Foundation'], judging: ['core', 'Judging'], articles: ['core', 'Articles'], role: ['core', 'Critical role'],
    salary: ['core', 'Salary'], original: ['core', 'Original'], press: ['stretch', 'Press'], awards: ['stretch', 'Awards'],
    merits: ['stretch', 'Final merits'], masters: ['masters', 'Masters'], career: ['career', 'Career'], letters: ['core', 'Letters'],
  };
  const QUARTERS = [
    { id: 'q4-26', title: 'Dec 2026', note: 'Set up before the year starts', tasks: [
      ['Fix the Fidelity start date (Feb 2023 or Feb 2024) everywhere, matching your H-1B record', 'found'],
      ['Create the evidence vault: one folder per criterion, plus letters and RFE kit', 'found'],
      ['Start a weekly impact log with numbers for Margin What-If, Quick Locates, Analytics and the screener', 'role', 'original'],
      ['Pull W-2s and compute DFW OFLC level IV and BLS 90th percentile for your exact role', 'salary'],
    ] },
    { id: 'q1-27', title: 'Q1 2027', note: 'Attorney first; reviewing starts now', tasks: [
      ['Paid attorney consult: criteria gap analysis, EB-2 priority-date porting, the 2030 India plan versus "continue work in the US"', 'found'],
      ['Get Fidelity approval for outside activity, publications, talks and press', 'found'],
      ['Join IEEE and ACM; register as a reviewer with 3–5 fintech and ML venues', 'judging'],
      ['Agree 2027 goals naming you owner of the margin or risk module', 'role', 'career'],
      ['Capture baseline metrics for each module you built (usage, latency, calls avoided)', 'original'],
      ['Pick paper 1: real-time margin what-if computation, using synthetic data', 'articles'],
      ['Apply to UTD MS FTEC (verify the deadline)', 'masters'],
    ] },
    { id: 'q2-27', title: 'Q2 2027', tasks: [
      ['Complete your first 5 peer reviews and keep every confirmation', 'judging'],
      ['Post paper 1 to SSRN and submit it to a peer-reviewed workshop', 'articles'],
      ['File invention disclosure 1 (margin what-if or locates)', 'original'],
      ['Take the FINRA SIE exam', 'found'],
      ['Accept the FTEC offer; ask about the courses planned for Fall 2027', 'masters'],
    ] },
    { id: 'q3-27', title: 'Q3 2027', tasks: [
      ['Ship the AI feature on Trader+ with a measured result', 'role', 'original'],
      ['Give talk 1 at an industry or engineering conference (approved by Fidelity)', 'merits'],
      ['Judge one recognized fintech hackathon at national level', 'judging'],
      ['Fall term: find a faculty co-author and agree paper 2 (risk or ML)', 'masters', 'articles'],
      ['Release open-source code on public data and track downloads', 'original'],
    ] },
    { id: 'q4-27', title: 'Q4 2027', note: 'Midpoint review', tasks: [
      ['Reach 15 completed reviews; ask for a program-committee seat', 'judging'],
      ['Year-end promotion case for L6, including an org chart showing your scope', 'role', 'career'],
      ['Pitch a trade-press feature through Fidelity PR', 'press'],
      ['List 8–10 letter writers, at least 4 independent (people who know you through papers, reviews or talks)', 'letters'],
      ['Score yourself on all 10 criteria; get the attorney\'s midpoint review', 'found'],
    ] },
    { id: 'q1-28', title: 'Q1 2028', tasks: [
      ['L6 promotion: keep the letter and the new pay for the salary package', 'role', 'salary', 'career'],
      ['Submit paper 2 with faculty', 'articles', 'masters'],
      ['Patent application filed from disclosure 1', 'original'],
      ['Give talk 2; reach 25+ completed reviews', 'merits', 'judging'],
      ['Send each letter writer a fact sheet (not a draft)', 'letters'],
      ['Enter one recognized award with your team, if a credible one exists', 'awards'],
    ] },
    { id: 'q2-28', title: 'Q2 2028', note: 'Evidence freeze end of April', milestone: true, tasks: [
      ['Collect 6–8 signed letters with CVs, at least half independent', 'letters'],
      ['Metrics package signed off by a manager or VP', 'original', 'role'],
      ['Salary package: W-2s and offer letter against 3 matched sources', 'salary'],
      ['Second published item about you (feature or interview)', 'press'],
      ['Attorney drafts the petition; build the RFE kit in parallel', 'found'],
    ] },
    { id: 'q3-28', title: 'Q3 2028', note: 'File in June with premium processing', milestone: true, tasks: [
      ['File the I-140 (EB-1A) with premium processing', 'found'],
      ['If an RFE comes, answer every point within the ~30-day window', 'found'],
      ['If your priority date is current, decide on an I-485 with the attorney', 'found'],
      ['Keep reviewing and speaking: acclaim has to stay sustained', 'merits', 'judging'],
    ] },
    { id: 'q4-28', title: 'Q4 2028', note: 'Second shot if needed', tasks: [
      ['If denied: refile in Oct–Nov with every gap closed', 'found'],
      ['If approved: put the approval notice in the vault; plan the I-485 and Advance Parole decision for 2029', 'found'],
      ['Update the resume with everything earned in 2028', 'merits'],
    ] },
  ];
  function renderTasks() {
    $('#taskList').innerHTML = QUARTERS.map((q) => {
      const done = q.tasks.filter((_, i) => saved.tasks[`${q.id}-${i}`]).length;
      return `<div class="panel quarter ${q.milestone ? 'milestone' : ''}">
        <h4>${esc(q.title)} <small>${done}/${q.tasks.length}</small></h4>
        ${q.note ? `<p class="qnote">${esc(q.note)}</p>` : ''}
        ${q.tasks.map(([text, ...tags], i) => {
          const id = `${q.id}-${i}`, on = !!saved.tasks[id];
          return `<label class="task ${on ? 'done' : ''}">
            <input type="checkbox" data-task="${id}" ${on ? 'checked' : ''}>
            <span><span class="t">${esc(text)}</span><span class="tags">${tags.map((t) => `<span class="pill ${TAG[t][0]}">${TAG[t][1]}</span>`).join('')}</span></span>
          </label>`;
        }).join('')}
      </div>`;
    }).join('');
    countTasks();
  }
  function countTasks() {
    const total = QUARTERS.reduce((n, q) => n + q.tasks.length, 0);
    const done = Object.values(saved.tasks).filter(Boolean).length;
    $('#taskCount').textContent = `${done} / ${total} tasks`;
    $('#taskMeter').style.width = `${(done / total) * 100}%`;
  }
  document.addEventListener('change', (e) => {
    const id = e.target.dataset && e.target.dataset.task;
    if (!id) return;
    saved.tasks[id] = e.target.checked;
    if (!e.target.checked) delete saved.tasks[id];
    persist();
    renderTasks();
  });

  /* ---------------- 4. Copy buttons ---------------- */
  $$('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const el = document.getElementById(btn.dataset.copy);
      const text = el.innerText.replace(/\n{3,}/g, '\n\n');
      const note = document.getElementById(`${btn.dataset.copy}-copied`);
      try {
        await navigator.clipboard.writeText(text);
      } catch (_) {
        const ta = Object.assign(document.createElement('textarea'), { value: text });
        document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove();
      }
      note.textContent = 'Copied';
      setTimeout(() => { note.textContent = ''; }, 1800);
    });
  });

  /* ---------------- 5. Table-of-contents highlight ---------------- */
  const links = $$('.toc a');
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      links.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === `#${en.target.id}`));
    });
  }, { rootMargin: '-80px 0px -70% 0px' });
  $$('section.block[id]').forEach((s) => io.observe(s));

  renderChart();
  renderStatus();
  renderTasks();
})();
