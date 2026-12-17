/* Masters checklist: dated tasks, follow-ups, filters, calendar export, copy buttons. Plain JS. */
(() => {
  'use strict';
  const STORE_KEY = 'focus-board-masters:v1';
  const TARGET = '2027-02-05';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const saved = (() => { try { return JSON.parse(localStorage.getItem(STORE_KEY)) || {}; } catch (_) { return {}; } })();
  saved.done = saved.done || {};
  saved.asked = saved.asked || {};
  saved.fq = saved.fq || {};
  saved.rf = saved.rf || {};
  const persist = () => { try { localStorage.setItem(STORE_KEY, JSON.stringify(saved)); } catch (_) { /* storage full or blocked */ } };

  /* dates are local calendar days, never UTC */
  const day = (iso) => { const [y, m, d] = iso.split('-').map(Number); return new Date(y, m - 1, d); };
  const iso = (dt) => `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
  const addDays = (dt, n) => new Date(dt.getFullYear(), dt.getMonth(), dt.getDate() + n);
  const today = (() => { const n = new Date(); return new Date(n.getFullYear(), n.getMonth(), n.getDate()); })();
  const diff = (dt) => Math.round((dt - today) / 864e5);
  const fmt = (dt) => dt.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });

  const TRACK = { app: 'Application', fid: 'Fidelity', ft: 'FinTech readiness' };

  /* [id, due, track, title, detail, followUpDays?] */
  const PHASES = [
    { id: 'p1', title: 'Before the holidays', range: '17 – 23 Dec 2026', note: 'Start the slow, outside-dependent items first.', tasks: [
      ['ftec-q', '2026-12-18', 'app', 'Email FTEC@utdallas.edu your questions', 'Use email 1 in section 6: summer start, evening or online classes, TOEFL waiver, transcript evaluation, FTEC 6002 on an H-1B, fee and deposit.', 7],
      ['portal', '2026-12-18', 'app', 'Open your UT Dallas graduate application', 'From the FTEC admission page. Choose MS Financial Technology and Analytics, Fall 2027, part-time. Note the fee and every required upload.'],
      ['transcripts', '2026-12-19', 'app', 'Request official VTU transcripts, degree certificate and medium-of-instruction letter', 'All semesters. Ask the college about sealed copies or direct e-delivery to UT Dallas. Pay for tracked courier. This is the slowest item.', 14],
      ['prereq-check', '2026-12-20', 'app', 'Check your prerequisite grades on your marksheets', 'Calculus (including multivariate), linear algebra, probability and statistics, programming: B or better. Write down any gap; UT Dallas reviews gaps case by case.'],
      ['fid-policy', '2026-12-21', 'fid', 'Find and save the Educational Assistance policy', 'Internal benefits portal. Save a PDF dated today. Fill in what it answers in section 5; leave the rest for HR.'],
      ['fid-partner', '2026-12-22', 'fid', 'Check the Fully Funded Degree Program partner list', 'If UT Dallas or a comparable fintech master\'s is on it, the economics change completely.'],
      ['sie-book', '2026-12-23', 'ft', 'Buy SIE prep: one book plus a question bank', 'Aim for about 70 hours from January to April, around 5 hours a week.'],
    ] },
    { id: 'p2', title: 'Holiday window', range: '24 Dec 2026 – 3 Jan 2027', note: 'Quiet weeks: write.', tasks: [
      ['sop-1', '2026-12-29', 'app', 'Statement of purpose, first draft', 'About 1 to 1.5 pages: 15+ years of engineering → Trader+ Pro and the five tools → the gap (risk, financial statistics, ML) → why FTEC → what you\'ll build with it.'],
      ['resume-1', '2026-12-30', 'app', 'Résumé, application version', 'Start from the draft in section 2. Fill the bracketed facts, show Fidelity as Feb 2023 – Present with two roles, and match your H-1B record and LinkedIn.'],
      ['rec-pick', '2026-12-31', 'app', 'Choose a recommender and a backup', 'Someone who has seen your Trader+ work closely, ideally your manager or a director.'],
      ['gre', '2027-01-02', 'app', 'Decide: no GRE or GMAT unless FTEC asks', 'They are optional. Admitted averages are GMAT 600+ and GRE 310+. Your experience is the stronger signal.'],
      ['sie-plan', '2027-01-03', 'ft', 'Put SIE study blocks on your calendar', 'Two weekday evenings and one weekend block a week, through mid-April.'],
    ] },
    { id: 'p3', title: 'The asks go out', range: '4 – 17 Jan 2027', note: 'Everyone who has to do something for you hears about it this fortnight.', tasks: [
      ['rec-ask', '2027-01-06', 'app', 'Ask the recommender in person, then send email 2', 'Letter due Friday 29 January. Attach your résumé and statement draft.', 10],
      ['mgr-1on1', '2027-01-07', 'fid', '1:1 with your manager', 'Cover the degree plan, the recommendation, support for education assistance, no change to hours, and that you\'ll ask about Series 7/57 sponsorship in May.'],
      ['toefl', '2027-01-08', 'app', 'TOEFL: get the waiver in writing or book the test', 'If FTEC won\'t waive it, book a TOEFL iBT on or before 23 Jan and send the score to UT Dallas. Scores take about a week.'],
      ['ftec-chase', '2027-01-08', 'app', 'No FTEC reply yet? Call the Jindal School graduate office', 'Same questions. Note the name of the person and their answers.'],
      ['transcript-chase', '2027-01-11', 'app', 'Confirm transcripts are on their way', 'Get the tracking number, or a date from the college.'],
      ['hr-ask', '2027-01-12', 'fid', 'Send HR or Benefits the reimbursement questions', 'Email 3 in section 6. Ask for written answers.', 10],
      ['imm-ask', '2027-01-12', 'fid', 'Confirm with Fidelity HR or immigration: part-time study on your H-1B', 'Evening study with no change to role, hours or worksite. Keep the reply.', 10],
      ['sie-enroll', '2027-01-15', 'ft', 'Enroll for the SIE with FINRA and book a mid-April test date', 'No sponsor needed. The enrollment window lasts 120 days, so booking in January covers mid-April with room for a retake.'],
      ['sop-2', '2027-01-15', 'app', 'Statement draft 2, read by one person', 'A peer or mentor in finance or tech. Ask them: "Is it clear why this degree, now?"'],
    ] },
    { id: 'p4', title: 'Write and assemble', range: '18 – 31 Jan 2027', note: 'Everything uploaded by Friday 29 January.', tasks: [
      ['form', '2027-01-19', 'app', 'Complete the application form sections', 'Education history, employment, visa status, contact details. Add the recommender so they get the upload link.'],
      ['supp', '2027-01-21', 'app', 'Gather supporting documents', 'Certifications, awards and recognitions: the form lists "professional designation, certification, award."'],
      ['sop-final', '2027-01-22', 'app', 'Statement of purpose, final PDF', ''],
      ['resume-final', '2027-01-22', 'app', 'Résumé, final PDF', ''],
      ['rec-nudge', '2027-01-25', 'app', 'Friendly reminder to the recommender', 'Four days before the 29th. Offer to answer questions.'],
      ['uploads', '2027-01-27', 'app', 'Upload transcripts and the degree certificate', 'Scanned copies now if the portal allows; official copies follow.'],
      ['rec-in', '2027-01-29', 'app', 'Recommendation shows as received in the portal', 'If it isn\'t there, call rather than email.'],
      ['fid-answers', '2027-01-29', 'fid', 'Fidelity\'s answers in writing, filed with your papers', 'Tick the questions in section 5 as they come back.'],
    ] },
    { id: 'p5', title: 'Submit week', range: '1 – 5 Feb 2027', note: 'Your target: application complete in the first week of February.', milestone: true, tasks: [
      ['proof', '2027-02-01', 'app', 'Final read of the whole application', 'Name spelling matches your passport everywhere. Dates match your résumé and H-1B record.'],
      ['submit', '2027-02-02', 'app', 'Pay the fee and submit', 'Leaves three days for any portal problems.'],
      ['receipt', '2027-02-03', 'app', 'Save the submitted PDF and the payment receipt', 'Keep them in the masters folder alongside the Fidelity answers.'],
      ['confirm', '2027-02-05', 'app', 'Email FTEC: confirm the file is complete; ask when decisions go out', '', 7],
    ] },
    { id: 'p6', title: 'After you submit', range: 'Feb – May 2027', note: 'Decision, deposit, SIE and the formal Fidelity request.', tasks: [
      ['missing', '2027-02-12', 'app', 'Check the portal for missing items', 'Official transcripts are the usual gap.'],
      ['proposal', '2027-02-15', 'fid', 'Send the formal proposal to your manager, copying HR', 'Section 9 of your UTD plan: degree support, plus Series 7/57 sponsorship in principle.', 14],
      ['thanks', '2027-02-15', 'app', 'Thank the recommender', ''],
      ['decision', '2027-04-01', 'app', 'Admission decision (expected March to April)', 'If nothing by 1 April, email FTEC.'],
      ['deposit', '2027-04-10', 'app', 'Accept the offer and pay the seat deposit', 'About $300 (non-refundable). Confirm whether Fidelity covers it; probably not.'],
      ['sie-exam', '2027-04-15', 'ft', 'Sit the SIE', '75 questions, 70 to pass. A failed attempt can be retaken after 15 days (FINRA rule from 19 Jan 2027).'],
      ['sponsor', '2027-05-14', 'ft', 'Ask your manager about Series 7 and 57 sponsorship', 'Both need a FINRA member firm to file for you. If Fidelity says no, the fallback is the Series 65, which you can take without a sponsor.', 14],
      ['offer-docs', '2027-05-31', 'app', 'Clear any conditions on your admission', 'Final official transcripts, the degree certificate, and anything else the offer letter lists.'],
    ] },
    { id: 'p7', title: 'Ready for day one', range: 'Jun – Aug 2027', note: 'Summer 2027 is your on-ramp.', tasks: [
      ['math', '2027-06-30', 'ft', 'Refresh the prerequisites', 'Multivariate calculus, linear algebra, probability and statistics, Python (pandas, numpy). Free courses are enough; 4 to 5 hours a week over 6 weeks.'],
      ['reading', '2027-07-10', 'ft', 'Domain reading: margin and short-sale rules', 'Reg T and FINRA 4210 (margin), Reg SHO rules 200, 203 and 204 (locates), the first chapters of Harris, Trading and Exchanges.'],
      ['director', '2027-07-15', 'app', 'Meet the program director about your Fall 2027 courses', 'Ask for FTEC 6302, 6331 and 6320 (6310 as the swap-in), and to leave out InsurTech courses.'],
      ['register', '2027-07-22', 'app', 'Register for fall courses (9 SCH)', 'Nine credits in the first year is the part-time minimum.'],
      ['preapprove', '2027-07-29', 'fid', 'File Fidelity pre-approval for the Fall 2027 courses', 'Before the term starts, with the course list and costs. Keep the approval.', 7],
      ['margin-scope', '2027-08-06', 'ft', 'Agree a term-project scope that helps Margin What-If', 'Public or synthetic data only. Check with your manager that it\'s fine to talk about the work in class.'],
      ['start', '2027-08-23', 'app', 'Classes start (late August; check the UT Dallas academic calendar)', 'Set a weekly routine for study time, 6 to 9 hours.'],
    ] },
  ];

  const FID_QS = [
    ['eligible', 'Is UT Dallas MS FTEC eligible (accredited school, related to your job)?'],
    ['cap', 'Annual cap, and whether it runs by calendar year or plan year'],
    ['tax', 'Is anything above $5,250 taxed as income?'],
    ['preapp', 'Pre-approval: per course or per program, and how many days before the term'],
    ['costs', 'Which costs are covered: tuition, fees, deposit, application fee, books'],
    ['grade', 'Minimum grade, and the proof needed (grade report, itemized bill, proof of payment)'],
    ['timing', 'When the money arrives: after grades post, or at enrollment'],
    ['payback', 'Repayment if you leave: how long after each payment, and whether it is pro-rated'],
    ['tenure', 'Eligibility: time in role, performance rating, any effect of a promotion or team move'],
    ['finra', 'Series 7 and 57 sponsorship for technology staff, and who pays the exam fees'],
  ];

  const RESUME_FACTS = [
    ['titles', 'Your exact Fidelity titles for both roles, and the dates in your HR record'],
    ['mwi', 'Your role on Margin What-If, the rules it covers, and one number (users, orders, latency)'],
    ['locates', 'Your role on Quick Locates, and one number'],
    ['analytics', 'Which of Advanced Analytics, Screener, Accruals and Summaries you built, and the result'],
    ['checks', 'What the 2023 AI/ML "complex checks" API does, in words Fidelity allows outside, plus volume or latency'],
    ['opsworx', 'The OpsWorx load-time improvement, as a percentage'],
    ['vtu', 'VTU math and programming course names and grades, from your marksheets'],
    ['earlier', 'Titles at Dell, Mobiveil and Value Soft, and which projects belong to each'],
    ['python', 'One Python or statistics item you can list honestly (a course or a small project)'],
    ['confid', 'Fidelity OK to name internal products (Margin What-If, Quick Locates, myWS, OpsWorx) in an outside document'],
  ];

  /* ---------------- state helpers ---------------- */
  const ALL = PHASES.flatMap((p) => p.tasks.map((t) => ({ phase: p, id: t[0], due: day(t[1]), track: t[2], title: t[3], detail: t[4], wait: t[5] })));
  const isDone = (t) => !!saved.done[t.id];
  const nudgeDate = (t) => (t.wait && saved.asked[t.id] ? addDays(day(saved.asked[t.id]), t.wait) : null);
  const isLate = (t) => !isDone(t) && diff(t.due) < 0;
  const isWaiting = (t) => !!t.wait && !!saved.asked[t.id] && !isDone(t);

  let fShow = 'all', fTrack = 'all';
  const visible = (t) => {
    if (fTrack !== 'all' && t.track !== fTrack) return false;
    if (fShow === 'open') return !isDone(t);
    if (fShow === 'soon') return !isDone(t) && diff(t.due) >= 0 && diff(t.due) <= 14;
    if (fShow === 'late') return isLate(t);
    if (fShow === 'wait') return !!t.wait && !isDone(t);
    return true;
  };

  /* ---------------- render ---------------- */
  function dueBadge(t) {
    if (isDone(t)) return `<span class="due ok">${fmt(t.due)}</span>`;
    const n = diff(t.due);
    const cls = n < 0 ? 'late' : n <= 7 ? 'soon' : '';
    const word = n < 0 ? `${-n} day${n === -1 ? '' : 's'} late` : n === 0 ? 'today' : n === 1 ? 'tomorrow' : fmt(t.due);
    return `<span class="due ${cls}" title="${esc(fmt(t.due))}">${esc(word)}</span>`;
  }
  function followUp(t) {
    if (!t.wait || isDone(t)) return '';
    const nd = nudgeDate(t);
    let nudge = `<span>Chase ${t.wait} days after you ask</span>`;
    if (nd) {
      const n = diff(nd);
      const cls = n < 0 ? 'late' : n <= 2 ? 'soon' : '';
      nudge = `<span class="nudge ${cls}">${n < 0 ? 'Chase now: due ' : 'Chase on '}${esc(fmt(nd))}</span>`;
    }
    return `<div class="follow"><label>Asked on <input type="date" data-asked="${t.id}" value="${esc(saved.asked[t.id] || '')}"></label>${nudge}</div>`;
  }
  function renderPhases() {
    $('#phases').innerHTML = PHASES.map((p) => {
      const items = ALL.filter((t) => t.phase === p);
      const shown = items.filter(visible);
      if (!shown.length && fShow !== 'all') return '';
      const done = items.filter(isDone).length;
      const first = items[0].due, last = items[items.length - 1].due;
      const now = diff(first) <= 0 && diff(last) >= 0 && done < items.length;
      return `<div class="panel phase ${p.milestone ? 'milestone' : ''} ${now ? 'now' : ''}">
        <h4>${esc(p.title)} · ${esc(p.range)} <small>${done}/${items.length} done</small></h4>
        <p class="qnote">${esc(p.note)}${now ? ' <b>You are here.</b>' : ''}</p>
        ${shown.map((t) => `<div class="item ${isDone(t) ? 'done' : ''}">
            <input type="checkbox" id="c-${t.id}" data-task="${t.id}" ${isDone(t) ? 'checked' : ''}>
            <div><label class="t" for="c-${t.id}">${esc(t.title)}</label><span class="tags"><span class="pill ${t.track}">${TRACK[t.track]}</span>${t.wait ? '<span class="pill wait">Follow-up</span>' : ''}</span>
              ${t.detail ? `<div class="d">${esc(t.detail)}</div>` : ''}</div>
            ${dueBadge(t)}
            ${followUp(t)}
          </div>`).join('') || '<p class="empty">Nothing here for this filter.</p>'}
      </div>`;
    }).join('') || '<p class="empty">Nothing matches this filter.</p>';
  }
  function renderKpis() {
    const done = ALL.filter(isDone).length;
    const late = ALL.filter(isLate).length;
    const chase = ALL.filter((t) => isWaiting(t) && diff(nudgeDate(t)) < 0).length;
    const next = ALL.filter((t) => !isDone(t)).sort((a, b) => a.due - b.due)[0];
    const toGo = diff(day(TARGET));
    const subDone = !!saved.done.submit;
    $('#kpis').innerHTML = `
      <div class="panel"><div class="k">Submit target, 5 Feb</div><div class="v">${subDone ? 'Done' : toGo >= 0 ? `${toGo} days` : `${-toGo} days late`}</div><div class="s">${subDone ? 'Application submitted' : 'to finish the application'}</div></div>
      <div class="panel"><div class="k">Progress</div><div class="v">${done} / ${ALL.length}</div><div class="meter"><span style="width:${(done / ALL.length) * 100}%"></span></div></div>
      <div class="panel ${late ? 'late' : ''}"><div class="k">Overdue</div><div class="v">${late}</div><div class="s">${chase ? `${chase} follow-up${chase > 1 ? 's' : ''} to chase` : 'no follow-ups to chase'}</div></div>
      <div class="panel"><div class="k">Next up</div><div class="v small">${next ? esc(next.title) : 'All done'}</div><div class="s">${next ? esc(fmt(next.due)) : ''}</div></div>`;
  }
  function renderFidQs() {
    $('#fidQs').innerHTML = FID_QS.map(([id, q]) => `<label class="task ${saved.fq[id] ? 'done' : ''}">
      <input type="checkbox" data-fq="${id}" ${saved.fq[id] ? 'checked' : ''}><span><span class="t">${esc(q)}</span></span></label>`).join('');
    $('#fqCount').textContent = `${FID_QS.filter(([id]) => saved.fq[id]).length}/${FID_QS.length} answered`;
  }
  function renderFacts() {
    $('#rfList').innerHTML = RESUME_FACTS.map(([id, q]) => `<label class="task ${saved.rf[id] ? 'done' : ''}">
      <input type="checkbox" data-rf="${id}" ${saved.rf[id] ? 'checked' : ''}><span><span class="t">${esc(q)}</span></span></label>`).join('');
    $('#rfCount').textContent = `${RESUME_FACTS.filter(([id]) => saved.rf[id]).length}/${RESUME_FACTS.length} filled`;
  }
  const renderAll = () => { renderKpis(); renderPhases(); renderFidQs(); renderFacts(); };

  /* ---------------- events ---------------- */
  document.addEventListener('change', (e) => {
    const el = e.target, d = el.dataset || {};
    if (d.task) { if (el.checked) saved.done[d.task] = new Date().toISOString().slice(0, 10); else delete saved.done[d.task]; }
    else if (d.asked) { if (el.value) saved.asked[d.asked] = el.value; else delete saved.asked[d.asked]; }
    else if (d.fq) { if (el.checked) saved.fq[d.fq] = true; else delete saved.fq[d.fq]; }
    else if (d.rf) { if (el.checked) saved.rf[d.rf] = true; else delete saved.rf[d.rf]; }
    else return;
    persist();
    renderAll();
    const back = document.querySelector(`[data-task="${d.task}"], [data-asked="${d.asked}"], [data-fq="${d.fq}"], [data-rf="${d.rf}"]`);
    if (back) back.focus();
  });
  $$('.seg button').forEach((b) => b.addEventListener('click', () => {
    const group = b.dataset.f ? '[data-f]' : '[data-t]';
    $$(`.seg button${group}`).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    if (b.dataset.f) fShow = b.dataset.f; else fTrack = b.dataset.t;
    renderPhases();
  }));

  /* calendar file: one all-day event per open task, plus chase dates */
  $('#icsBtn').addEventListener('click', () => {
    const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
    const icsEsc = (s) => String(s).replace(/[\\;,]/g, (c) => `\\${c}`).replace(/\n/g, '\\n');
    const ev = (uid, dt, summary, desc) => [
      'BEGIN:VEVENT', `UID:${uid}@focus-board-masters`, `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${iso(dt).replace(/-/g, '')}`, `DTEND;VALUE=DATE:${iso(addDays(dt, 1)).replace(/-/g, '')}`,
      `SUMMARY:${icsEsc(summary)}`, desc ? `DESCRIPTION:${icsEsc(desc)}` : '', 'END:VEVENT',
    ].filter(Boolean).join('\r\n');
    const events = ALL.filter((t) => !isDone(t)).flatMap((t) => {
      const out = [ev(t.id, t.due, `Masters: ${t.title}`, t.detail)];
      const nd = nudgeDate(t);
      if (nd) out.push(ev(`${t.id}-chase`, nd, `Chase: ${t.title}`, 'Follow up if no reply yet.'));
      return out;
    });
    const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//focus-board//masters checklist//EN', 'CALSCALE:GREGORIAN', ...events, 'END:VCALENDAR'].join('\r\n');
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([ics], { type: 'text/calendar' })), download: 'masters-checklist-2027.ics' });
    document.body.appendChild(a); a.click(); a.remove();
  });

  /* copy buttons */
  $$('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const text = document.getElementById(btn.dataset.copy).innerText.replace(/\n{3,}/g, '\n\n');
      const note = document.getElementById(`${btn.dataset.copy}-copied`);
      try { await navigator.clipboard.writeText(text); } catch (_) {
        const ta = Object.assign(document.createElement('textarea'), { value: text });
        document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove();
      }
      note.textContent = 'Copied';
      setTimeout(() => { note.textContent = ''; }, 1800);
    });
  });

  /* contents highlight */
  const links = $$('.toc a');
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      links.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === `#${en.target.id}`));
    });
  }, { rootMargin: '-80px 0px -70% 0px' });
  $$('section.block[id]').forEach((s) => io.observe(s));

  renderAll();
})();
