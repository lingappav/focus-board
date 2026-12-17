/* Six-month EB-1A refile plan: 5 attempts from the US to June 2030, 4 from India to June 2032. Attempt cards with saved status. */
(() => {
  'use strict';
  const KEY = 'focus-board-eb1a-iterate:v1';
  const HARD = new Date(2030, 5, 30);
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const day = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const add = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
  const fmt = (d) => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  const today = (() => { const n = new Date(); return new Date(n.getFullYear(), n.getMonth(), n.getDate()); })();
  const daysTo = (d) => Math.round((d - today) / 864e5);

  const ATT = [
    { id: 'a1', file: '2028-06-30', title: 'First file: the core five', adds: [
      'L6 promotion letter, VP letter with a counterfactual, org chart',
      '25–30 completed reviews across recognized venues',
      'Two papers (one peer-reviewed); patent application filed',
      'Signed-off metrics package for Margin What-If and the AI explainer',
      'One trade-press feature about you; 6–8 letters, at least half independent',
      'Salary package, if total pay clears the DFW 90th percentile'] },
    { id: 'a2', file: '2028-12-29', title: 'Fix what the first denial named', adds: [
      '40+ reviews and a program-committee seat',
      'Paper 3 and the first citations on Google Scholar',
      'Second press item; six more months of usage metrics',
      'New independent letters answering each denial point'] },
    { id: 'a3', file: '2029-06-29', title: 'Show it is sustained', adds: [
      '50+ reviews; a second committee seat or a national competition judged',
      '15+ citations; a talk at a recognized conference',
      'Outside use of your open-source code (downloads, named users)',
      'Faculty paper from the FTEC ML courses; a full year at L6 with wider scope'] },
    { id: 'a4', file: '2029-12-31', title: 'Show reach beyond Fidelity', adds: [
      'Patent application published or granted',
      '60+ reviews; an award entry (best paper or a recognized industry team award)',
      '2029 pay at L6 or L7; an L7 case or org-wide scope',
      'MS nearly complete, with research tied to Trader+ problems'] },
    { id: 'a5', file: '2030-04-05', title: 'Final file from the US', last: true, adds: [
      'Everything above, argued from the strongest angle',
      'Letters dated 2030; an attorney-led final-merits argument',
      'Filed by 5 Apr 2030 so even an RFE is decided by 28 Jun 2030'] },
    { id: 'a6', file: '2030-12-31', india: true, title: 'First file from Bangalore', adds: [
      'Six months in the Fidelity India role: team, products, global users',
      'A Fidelity US letter on bringing you back (transfer or rehire) for the statement of plans',
      'Everything from attempt 5, with every denial point answered',
      'Salary likely dropped: Indian pay is compared with India'] },
    { id: 'a7', file: '2031-06-30', india: true, title: 'Keep the acclaim going from India', adds: [
      '70+ reviews; talks at international venues (India counts)',
      'A new paper or citations growth; patent granted if it comes',
      'One year at Fidelity India: you now qualify for L-1 and can start EB-1C'] },
    { id: 'a8', file: '2031-12-31', india: true, title: 'Leadership across both countries', adds: [
      'Managerial scope at Fidelity India for a year or more (also the basis for EB-1C)',
      'Independent letters from experts in India and the US',
      'Press in Indian and US trade media about your work'] },
    { id: 'a9', file: '2032-06-30', india: true, last: true, title: 'Last attempt before the H-1B window closes', adds: [
      'Your strongest file from India',
      'Decided by 22 Sep 2032 even with an RFE, which leaves Oct–Dec 2032 to fly back',
      'Prepare the return route (L-1 or H-1B) in parallel, not after the decision'] },
  ];
  const STATUS = [['plan', 'Planned'], ['prep', 'Preparing'], ['filed', 'Filed'], ['rfe', 'RFE received'], ['denied', 'Denied'], ['approved', 'Approved']];

  const saved = (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (_) { return {}; } })();
  const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch (_) { /* blocked */ } };

  function render() {
    const approvedIdx = ATT.findIndex((a) => saved[a.id] === 'approved');
    $('#attempts').innerHTML = ATT.map((a, i) => {
      const f = day(a.file), fast = add(f, 21), worst = add(f, 84);
      const st = saved[a.id] || 'plan';
      const moot = approvedIdx >= 0 && i > approvedIdx;
      const head = i === 0 ? '<h4 class="phase-h">US phase · from Dallas · attempts 1–5</h4>' : a.id === 'a6' ? '<h4 class="phase-h india">India phase · from Bangalore · attempts 6–9</h4>' : '';
      return `${head}<div class="panel attempt ${a.india ? 'india' : ''} ${a.optional ? 'optional' : ''} ${a.last ? 'milestone' : ''} ${moot ? 'moot' : ''} st-${st}">
        <div class="att-head">
          <span class="rank">${i + 1}</span>
          <div><h4>${esc(a.title)}</h4>
            <div class="meta">File <b>${fmt(f)}</b> · fast denial ~${fmt(fast)} · worst case ${fmt(worst)}</div></div>
          ${moot ? '<span class="pill ok">Not needed</span>' : `<select class="status" data-att="${a.id}" data-v="${st}" aria-label="Status of attempt ${i + 1}">${STATUS.map(([v, l]) => `<option value="${v}" ${v === st ? 'selected' : ''}>${l}</option>`).join('')}</select>`}
        </div>
        <ul class="tight">${a.adds.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
      </div>`;
    }).join('');

    const next = approvedIdx < 0 ? ATT.find((a) => !['denied', 'approved'].includes(saved[a.id] || 'plan')) : null;
    const usLeft = ATT.filter((a) => !a.india && day(a.file) >= today && !saved[a.id]).length;
    const inLeft = ATT.filter((a) => a.india && day(a.file) >= today && !saved[a.id]).length;
    const hard = daysTo(HARD), back = daysTo(new Date(2032, 11, 31));
    $('#itKpis').innerHTML = approvedIdx >= 0
      ? `<div class="panel ok-panel"><div class="k">EB-1A I-140</div><div class="v">Approved</div><div class="s">Attempt ${approvedIdx + 1}. Stop refiling; open the NVC case and interview in Mumbai when your date is current.</div></div>
         <div class="panel"><div class="k">Fly-back window closes</div><div class="v small">31 Dec 2032</div><div class="s">${back > 0 ? `${back} days` : 'Passed'}</div></div>`
      : `<div class="panel"><div class="k">Next attempt</div><div class="v small">${next ? `#${ATT.indexOf(next) + 1} · ${fmt(day(next.file))}` : 'None left'}</div><div class="s">${next ? `${Math.max(0, daysTo(day(next.file)))} days away` : ''}</div></div>
         <div class="panel"><div class="k">Attempts still ahead</div><div class="v">${usLeft + inLeft} / 9</div><div class="s">${usLeft} from the US, ${inLeft} from India</div></div>
         <div class="panel"><div class="k">Move to Bangalore, 30 Jun 2030</div><div class="v">${hard > 0 ? `${hard} days` : 'Done'}</div><div class="s">stamp in Jan–Feb 2030 first</div></div>
         <div class="panel"><div class="k">Fly-back window closes</div><div class="v small">31 Dec 2032</div><div class="s">${back > 0 ? `${back} days; last decision by 22 Sep 2032` : 'Passed'}</div></div>`;
  }

  document.addEventListener('change', (e) => {
    const id = e.target.dataset && e.target.dataset.att;
    if (!id) return;
    if (e.target.value === 'plan') delete saved[id]; else saved[id] = e.target.value;
    persist(); render();
    const back = document.querySelector(`[data-att="${id}"]`);
    if (back) back.focus();
  });
  render();
})();
