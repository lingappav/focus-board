/* EB-1A top 5 plan: criteria cards with counters, sample file, Trader+ work, quarterly roadmap. Plain JS. */
(() => {
  'use strict';
  const STORE_KEY = 'focus-board-eb1a-plan:v1';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  /* [text] in data becomes a highlighted placeholder */
  const ph = (s) => esc(s).replace(/\[([^\]]+)\]/g, '<span class="ph">[$1]</span>');

  const saved = (() => { try { return JSON.parse(localStorage.getItem(STORE_KEY)) || {}; } catch (_) { return {}; } })();
  saved.n = saved.n || {};
  saved.done = saved.done || {};
  const persist = () => { try { localStorage.setItem(STORE_KEY, JSON.stringify(saved)); } catch (_) { /* storage blocked */ } };

  const today = (() => { const n = new Date(); return new Date(n.getFullYear(), n.getMonth(), n.getDate()); })();
  const daysTo = (y, m, d) => Math.round((new Date(y, m - 1, d) - today) / 864e5);

  /* ---------------- the five (plus insurance) ---------------- */
  const CRIT = [
    { id: 'judging', rank: 1, cfr: 'iv', name: 'Judging the work of others', odds: ['ok', 'High'], control: 'Mostly yours',
      first: 'First reviews by mid-2027',
      wins: 'Completed (not just invited) reviews for recognized fintech and ML venues, spread over 2027–28; one program-committee seat; a national-level hackathon judged alongside senior professionals.',
      trap: 'Invitations without proof of completion; student or high-school panels; all reviews in the last few months.',
      counts: [['reviews', 'Completed peer reviews', 30], ['pc', 'Program-committee seats', 1], ['hack', 'National competitions judged', 2]] },
    { id: 'role', rank: 2, cfr: 'viii', name: 'Leading or critical role for a distinguished organization', odds: ['ok', 'High'], control: 'Shared with Fidelity',
      first: 'L6 by early 2028',
      wins: 'You named as owner of the margin and risk area; L6 promotion; an org chart placing your area inside Fidelity; a VP letter with a counterfactual ("without Vishwa\'s design of X, Fidelity could not Y"); independent proof that Fidelity is distinguished.',
      trap: 'Team size with no org context; titles instead of impact; letters that praise without specifics.',
      counts: [['promo', 'L6 promotion', 1], ['vp', 'VP-or-above letters', 2], ['org', 'Scope documents (goals naming you, org chart, scope memo)', 3]] },
    { id: 'salary', rank: 3, cfr: 'ix', name: 'High salary relative to others in the field', odds: ['warn', 'Check now'], control: 'Decided by one W-2',
      first: 'Answer in January 2027',
      wins: 'Total pay (base, bonus, stock) above the Dallas–Fort Worth 90th percentile for software developers (about $179,400, BLS May 2025; confirm), backed by W-2s, an offer or promotion letter, and three matching sources at your level.',
      trap: 'Wrong comparison group; Glassdoor printouts; one source only. If you\'re below the bar, drop it and promote Press to the top 5.',
      counts: [['w2', 'W-2 compared with the bar', 1], ['src', 'Wage sources at your level (BLS, OFLC level IV, a survey)', 3]] },
    { id: 'articles', rank: 4, cfr: 'vi', name: 'Authorship of scholarly articles', odds: ['warn', 'Medium-high'], control: 'Yours, with Fidelity approval',
      first: 'Paper 1 by Q3 2027',
      wins: 'Three or four papers spread from 2027: one engineering paper on real-time margin computation (synthetic data), one with UTD faculty from FTEC 6331 or 6334, one SSRN working paper. Peer-reviewed where possible, tracked on Google Scholar.',
      trap: 'Predatory journals; blog posts; every paper in the same short window.',
      counts: [['papers', 'Papers published or accepted', 3], ['peer', 'Of which peer-reviewed', 2], ['cites', 'Citations (Google Scholar)', 10]] },
    { id: 'original', rank: 5, cfr: 'v', name: 'Original contributions of major significance', odds: ['warn', 'Medium'], control: 'Shared: needs outsiders',
      first: 'Metrics package by Q4 2027',
      wins: 'Margin What-If and the AI explainer with before-and-after numbers signed off by a VP; a patent application; open-source code on public data that others use; external platform reviews noting the features; three or four independent experts explaining the field-level impact.',
      trap: '"Internal adoption is not field adoption." Letters that assert significance without showing it. This is the hardest criterion, and final merits leans on it.',
      counts: [['metrics', 'Signed-off metrics packages', 2], ['patent', 'Patent applications', 1], ['indep', 'Independent expert letters', 4], ['ext', 'Outside uses or mentions (reviews, downloads, citations)', 3]] },
    { id: 'press', rank: 6, cfr: 'iii', name: 'Published material about you (insurance)', odds: ['bad', 'Medium-low'], control: 'Needs Fidelity PR and editors',
      first: 'First feature by Q1 2028',
      wins: 'Two or three trade-press features or interviews about you and your work (title, date, author), plus the publication\'s circulation. Talks create the hooks for them. Replaces salary in the top 5 if your pay is below the bar.',
      trap: 'Passing mentions, company press releases, a single article.',
      counts: [['feat', 'Features or interviews about you', 2], ['talks', 'Conference talks given', 2]] },
  ];
  const critProgress = (c) => c.counts.reduce((s, [k, , t]) => s + Math.min((saved.n[`${c.id}.${k}`] || 0) / t, 1), 0) / c.counts.length;

  function renderCards() {
    $('#critCards').innerHTML = CRIT.map((c) => {
      const pct = Math.round(critProgress(c) * 100);
      return `<div class="panel crit ${c.id === 'press' ? 'insurance' : ''}">
        <div class="crit-head"><span class="rank">${c.id === 'press' ? '+' : c.rank}</span>
          <div><h4>${esc(c.name)}</h4><div class="meta">Criterion ${c.cfr} · ${esc(c.control)} · ${esc(c.first)}</div></div>
          <span class="pill ${c.odds[0]}">${esc(c.odds[1])}</span></div>
        <p class="wins"><b>What wins it:</b> ${esc(c.wins)}</p>
        <p class="trap"><b>2026 trap:</b> ${esc(c.trap)}</p>
        <div class="counts">${c.counts.map(([k, label, t]) => {
          const v = saved.n[`${c.id}.${k}`] || 0;
          return `<label class="count"><span>${esc(label)}</span><span class="nums"><input type="number" min="0" max="999" inputmode="numeric" data-n="${c.id}.${k}" value="${v}"> / ${t}</span></label>`;
        }).join('')}</div>
        <div class="crit-meter"><div class="meter"><span style="width:${pct}%"></span></div><span>${pct}% of target</span></div>
      </div>`;
    }).join('');
  }

  /* ---------------- sample file ---------------- */
  const SAMPLE = [
    { h: 'Criterion iv · Judging the work of others', lines: [
      'Peer reviewer, ACM International Conference on AI in Finance (ICAIF), 2027 and 2028: [14] completed reviews.',
      'Peer reviewer, IEEE Computational Intelligence for Financial Engineering and Economics (CIFEr), 2028: [8] completed reviews.',
      'Reviewer, [journal in financial data science or ML]: [9] completed reviews, 2027–2028.',
      'Program committee, [workshop at a recognized conference], 2028.',
      'Judge, [national fintech hackathon], 2027: [N] teams; fellow judges [senior titles at named firms].'],
      ex: 'Invitations; completed-review confirmations or reviewer-dashboard screenshots; each venue\'s acceptance rate and standing; hackathon rules, entrant numbers and judges\' bios.' },
    { h: 'Criterion viii · Leading or critical role for a distinguished organization', lines: [
      '[Lead Software Engineer (L6)], Trader+ Pro, Fidelity Investments: owner of the risk and margin area (Margin What-If, Quick Locates) used by [~200K] professional and active traders.',
      '[N] engineering teams depend on the services Vishwa designed; Trader+ serves [50M+] customers and competes with Interactive Brokers for professional traders.',
      '"Without Vishwa\'s design of [the real-time margin engine], Fidelity could not have [offered pre-trade margin impact on every order] by [date]." — [Name], [VP title].'],
      ex: 'Promotion letter; org chart placing the area inside Fidelity; 2027 and 2028 goals naming Vishwa as owner; VP letter; independent rankings and scale data showing Fidelity is distinguished.' },
    { h: 'Criterion ix · High salary (only if the W-2 clears the bar)', lines: [
      '2027 total compensation [$X] (base, bonus, stock), above the Dallas–Fort Worth 90th percentile for software developers ([$179,400], BLS OEWS) and OFLC level IV ([$Y]).'],
      ex: 'W-2s for [2026–2027]; promotion or offer letter; three wage sources at the same level and area; a short comparison table.' },
    { h: 'Criterion vi · Authorship of scholarly articles', lines: [
      '[Real-time pre-trade margin computation for professional traders on a retail platform], [workshop or conference], 2027.',
      '[With Prof. X, UT Dallas] [Stress-testing margin accounts with machine learning on public data], [venue], 2028.',
      '[Working paper on short-squeeze risk from public short-interest data], SSRN, 2027: [N] downloads, [N] citations.'],
      ex: 'Papers; proof of peer review and indexing; Google Scholar profile with citation list; the venues\' standing.' },
    { h: 'Criterion v · Original contributions of major significance', lines: [
      'Designed the Margin What-If engine: [X%] of pro users model margin before trading; [margin calls or support contacts down X%]; feature parity with Interactive Brokers noted in [external platform review].',
      'Built the first AI explanation of margin changes on Trader+ ("why did my requirement change?"): [adoption and result].',
      'Inventor, [patent application title and number].',
      'Open-source [library] on public data: [N] downloads; used by [named outside teams or researchers].',
      'Independent experts [A, B, C] (no shared employer or co-authorship) describe the work\'s impact on the field.'],
      ex: 'Metrics package signed off by a VP; patent filing; download and usage stats; external reviews; citations; 3–4 independent letters.' },
    { h: 'Criterion iii · Published material about you (insurance)', lines: [
      '"[Headline]", [trade publication], [date], by [author]: interview on pre-trade risk tools for professional traders.',
      '[Coverage of your conference talk], [publication], [date].'],
      ex: 'Full articles with title, date and author; circulation or readership data for each publication.' },
  ];
  function renderSample() {
    $('#sampleFile').innerHTML = SAMPLE.map((s) => `<div class="tpl-sec"><h4>${esc(s.h)}</h4>
      <ul>${s.lines.map((l) => `<li>${ph(l)}</li>`).join('')}</ul>
      <div class="exhibits"><b>Exhibits:</b> ${esc(s.ex)}</div></div>`).join('');
  }

  /* ---------------- Trader+ work ---------------- */
  const CONTRIB = [
    { t: 'Margin What-If engine', tag: 'Anchor', build: 'Pre-trade margin impact on every order ticket, a stress slider ("what if this stock drops 20%?"), and distance to a margin call.',
      measure: 'Share of pro users who model before trading; margin calls and support contacts before and after; latency.',
      ack: 'Paper 1 on synthetic data; invention disclosure, then a patent; talk 1; the core of the VP letter.', crit: ['original', 'articles', 'role'] },
    { t: '"Why did my requirement change?" AI explainer', tag: 'Differentiator', build: 'A plain-English explanation on top of the deterministic margin engine. Low risk, because the math underneath is provable.',
      measure: 'Usage, support contacts avoided, trader feedback.',
      ack: 'A press story Fidelity PR can pitch; paper 2 with UTD faculty (FTEC 6334); patent disclosure 2.', crit: ['original', 'press', 'articles'] },
    { t: 'Borrow module: Quick Locates + short insights', tag: 'Second contribution', build: 'One-click and bulk locates, then borrow fee, utilization and squeeze-risk signals on the same data.',
      measure: 'Locate time before and after; locates per day; parity with Interactive Brokers.',
      ack: 'SSRN working paper on squeeze risk (public data); the Series 57 domain tie-in; platform-review mentions.', crit: ['original', 'role', 'articles'] },
    { t: 'Real-time risk pipeline at desktop scale', tag: 'Engineering depth', build: 'Low-latency margin recomputation and observability (OpenTelemetry on EKS) that other teams reuse.',
      measure: 'Latency, error rates, teams and services that depend on it.',
      ack: 'Engineering conference talk; open-source component on public data; scope evidence for L6.', crit: ['role', 'original', 'press'] },
  ];
  const CNAME = { judging: 'Judging', role: 'Critical role', salary: 'Salary', articles: 'Articles', original: 'Original', press: 'Press' };
  function renderContrib() {
    $('#contribCards').innerHTML = CONTRIB.map((c) => `<div class="panel contrib">
      <h4>${esc(c.t)} <span class="pill skip">${esc(c.tag)}</span></h4>
      <dl><dt>Build</dt><dd>${esc(c.build)}</dd><dt>Measure</dt><dd>${esc(c.measure)}</dd><dt>Acknowledged by</dt><dd>${esc(c.ack)}</dd></dl>
      <div class="tags">${c.crit.map((k) => `<span class="pill crit-${k}">${CNAME[k]}</span>`).join('')}</div></div>`).join('');
  }

  /* ---------------- roadmap ---------------- */
  /* lane: b = build, a = acknowledged, c = capture */
  const Q = [
    { id: 'q1-27', t: 'Q1 2027', note: 'Set the foundations', items: [
      ['b', 'Agree 2027 goals that name you owner of Margin What-If and the margin area', 'role'],
      ['b', 'Capture baseline metrics for Margin What-If and Quick Locates', 'original'],
      ['a', 'Get Fidelity approval for outside activity: reviews, papers, talks, open source', 'articles', 'press'],
      ['a', 'Join IEEE and ACM; register as a reviewer with ICAIF, IEEE CIFEr and two journals', 'judging'],
      ['c', 'Compare your 2026 W-2 with the DFW 90th percentile; decide salary or press', 'salary'],
      ['c', 'Set up the evidence vault and the weekly impact log', 'original', 'role'],
      ['c', 'Paid attorney consult: criteria choice, priority-date porting, the 2030 India plan', 'role'] ] },
    { id: 'q2-27', t: 'Q2 2027', items: [
      ['b', 'Ship a Margin What-If improvement (stress view or call distance) with a measured result', 'original'],
      ['b', 'File invention disclosure 1 on the margin engine', 'original'],
      ['a', 'Complete your first 5 reviews', 'judging'],
      ['a', 'Draft paper 1 on real-time margin computation, using synthetic data', 'articles'],
      ['a', 'Submit talk proposal 1 to an engineering or fintech conference', 'press'],
      ['c', 'Save review confirmations and a usage-dashboard snapshot', 'judging', 'original'] ] },
    { id: 'q3-27', t: 'Q3 2027', note: 'UTD starts in late August', items: [
      ['b', 'Prototype the "why did my requirement change?" AI explainer', 'original'],
      ['a', 'Post paper 1 to SSRN and submit it to a peer-reviewed workshop', 'articles'],
      ['a', 'Judge a national-level fintech hackathon', 'judging'],
      ['a', 'First UTD term: find a faculty co-author for paper 2', 'articles'],
      ['c', 'File the hackathon\'s rules, entrant count and judges\' bios', 'judging'] ] },
    { id: 'q4-27', t: 'Q4 2027', note: 'Midpoint check', items: [
      ['b', 'Ship the AI explainer to pro users with a measured result', 'original', 'press'],
      ['b', 'Put in the L6 promotion case, with an org chart showing your scope', 'role', 'salary'],
      ['a', 'Reach 15 completed reviews; ask for a program-committee seat', 'judging'],
      ['a', 'Give talk 1; pitch Fidelity PR on the AI explainer story', 'press'],
      ['c', 'Metrics package 1 signed off by a VP', 'original'],
      ['c', 'List 8–10 letter writers, at least 4 independent', 'original'],
      ['c', 'Attorney midpoint review: score all five', 'role'] ] },
    { id: 'q1-28', t: 'Q1 2028', items: [
      ['b', 'L6: own the risk and margin area across teams', 'role', 'salary'],
      ['b', 'Patent application filed from disclosure 1', 'original'],
      ['a', 'Submit paper 2 with UTD faculty; give talk 2', 'articles', 'press'],
      ['a', 'Reach 25 completed reviews; serve on a program committee', 'judging'],
      ['a', 'First trade-press feature about you', 'press'],
      ['c', 'Keep the promotion letter and new pay; send letter writers a fact sheet (not a draft)', 'role', 'salary'] ] },
    { id: 'q2-28', t: 'Q2 2028', note: 'Freeze evidence 30 April · file in June', milestone: true, items: [
      ['b', 'Ship one more measured result (Quick Locates speed or borrow insights)', 'original'],
      ['a', 'Collect 6–8 signed letters with CVs, at least half independent', 'original', 'role'],
      ['a', 'Second press item about you', 'press'],
      ['c', 'Salary package: W-2s, promotion letter, three wage sources', 'salary'],
      ['c', 'Exhibit binder and RFE kit done; file the I-140 with premium processing in June', 'role'] ] },
    { id: 'q3-28', t: 'Q3 2028', items: [
      ['b', 'AI screener or borrow-insights prototype with the FTEC ML courses', 'original'],
      ['a', 'Reach 30+ reviews; paper 3 (SSRN or workshop)', 'judging', 'articles'],
      ['c', 'If an RFE comes, answer every point within the ~30-day window', 'role'] ] },
    { id: 'q4-28', t: 'Q4 2028', note: 'Second shot if needed', milestone: true, items: [
      ['b', 'Year-end results for Trader+; groundwork for L7', 'role'],
      ['a', 'Keep reviewing and speaking: acclaim has to stay sustained', 'judging', 'press'],
      ['c', 'If denied: refile by December with every gap closed. If approved: plan the I-485 with the attorney', 'role'] ] },
  ];
  const LANE = { b: 'Build on Trader+', a: 'Get acknowledged', c: 'Capture the proof' };
  let fCrit = 'all';
  function renderQuarters() {
    $('#quarters').innerHTML = Q.map((q) => {
      const all = q.items.map((it, i) => ({ id: `${q.id}-${i}`, lane: it[0], text: it[1], crit: it.slice(2) }));
      const shown = all.filter((it) => fCrit === 'all' || it.crit.includes(fCrit));
      if (!shown.length) return '';
      const done = all.filter((it) => saved.done[it.id]).length;
      return `<div class="panel phase ${q.milestone ? 'milestone' : ''}">
        <h4>${esc(q.t)}${q.note ? ` · ${esc(q.note)}` : ''} <small>${done}/${all.length} done</small></h4>
        <div class="lanes">${['b', 'a', 'c'].map((ln) => `<div class="lane"><div class="lane-h">${LANE[ln]}</div>
          ${shown.filter((it) => it.lane === ln).map((it) => `<label class="task ${saved.done[it.id] ? 'done' : ''}">
            <input type="checkbox" data-done="${it.id}" ${saved.done[it.id] ? 'checked' : ''}>
            <span><span class="t">${esc(it.text)}</span><span class="tags">${it.crit.map((k) => `<span class="pill crit-${k}">${CNAME[k]}</span>`).join('')}</span></span>
          </label>`).join('') || '<p class="empty">—</p>'}</div>`).join('')}</div></div>`;
    }).join('');
  }

  function renderKpis() {
    const top = CRIT.filter((c) => c.id !== 'press');
    const onTrack = top.filter((c) => critProgress(c) >= 0.5).length;
    const total = Q.reduce((n, q) => n + q.items.length, 0);
    const done = Object.keys(saved.done).length;
    const freeze = daysTo(2028, 4, 30), file = daysTo(2028, 6, 30);
    $('#kpis').innerHTML = `
      <div class="panel"><div class="k">Evidence freeze, 30 Apr 2028</div><div class="v">${freeze > 0 ? `${freeze} days` : 'Passed'}</div><div class="s">about ${Math.max(0, Math.round(freeze / 30.4))} months</div></div>
      <div class="panel"><div class="k">First filing, June 2028</div><div class="v">${file > 0 ? `${file} days` : 'Due'}</div><div class="s">refile by Dec 2028 if needed</div></div>
      <div class="panel"><div class="k">Criteria at 50%+ of target</div><div class="v">${onTrack} / 5</div><div class="s">you need 3; aim for 5</div></div>
      <div class="panel"><div class="k">Roadmap</div><div class="v">${done} / ${total}</div><div class="meter"><span style="width:${(done / total) * 100}%"></span></div></div>`;
  }

  /* ---------------- events ---------------- */
  document.addEventListener('change', (e) => {
    const el = e.target, d = el.dataset || {};
    if (d.n) { const v = Math.max(0, Math.min(999, parseInt(el.value, 10) || 0)); if (v) saved.n[d.n] = v; else delete saved.n[d.n]; persist(); renderCards(); renderKpis(); $(`[data-n="${d.n}"]`).focus(); }
    else if (d.done) { if (el.checked) saved.done[d.done] = true; else delete saved.done[d.done]; persist(); renderQuarters(); renderKpis(); $(`[data-done="${d.done}"]`)?.focus(); }
  });
  $$('.seg button[data-c]').forEach((b) => b.addEventListener('click', () => {
    $$('.seg button[data-c]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    fCrit = b.dataset.c;
    renderQuarters();
  }));
  $$('[data-copy]').forEach((btn) => btn.addEventListener('click', async () => {
    const text = document.getElementById(btn.dataset.copy).innerText.replace(/\n{3,}/g, '\n\n');
    const note = document.getElementById(`${btn.dataset.copy}-copied`);
    try { await navigator.clipboard.writeText(text); } catch (_) {
      const ta = Object.assign(document.createElement('textarea'), { value: text });
      document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove();
    }
    note.textContent = 'Copied';
    setTimeout(() => { note.textContent = ''; }, 1800);
  }));
  const links = $$('.toc a');
  const io = new IntersectionObserver((entries) => entries.forEach((en) => {
    if (en.isIntersecting) links.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === `#${en.target.id}`));
  }), { rootMargin: '-80px 0px -70% 0px' });
  $$('section.block[id]').forEach((s) => io.observe(s));

  renderKpis(); renderCards(); renderSample(); renderContrib(); renderQuarters();
})();
