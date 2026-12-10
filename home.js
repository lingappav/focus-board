/* Seven-year map. Edit YEARS to change what each year says, STRANDS to change the picture. */
(() => {
  'use strict';

  const LEVEL = { lead: 'Leads the year', along: 'Alongside', ground: 'Groundwork', rest: 'At rest' };
  const F = { eng: 'Engineering', passion: 'Passion', politics: 'Politics' };

  // Each focus: [level, what I do, done when]
  const YEARS = {
    2027: { q: 'Can I become an engineer whose case is hard to deny?',
      eng: ['lead', 'Start the masters at UT Dallas in the fall. Own one Trader+ module, log its impact every week, review papers and submit my first one.', 'the L6 case is with my manager in December'],
      passion: ['ground', 'Write The Governor in a fixed early-morning slot, five days a week.', 'the first draft is finished'],
      politics: ['ground', 'Only reading. Start with the Arthashastra and write one page of notes a month.', 'I have twelve pages of notes'],
      not: 'No film and no public politics. Fidelity clears anything I publish first.',
      family: 'One evening and one weekend day every week stay free, even in the busiest month.' },
    2028: { q: 'Is the evidence strong enough to file?',
      eng: ['lead', 'Reach L6, my minimum. File the engineering EB-1A in June with premium processing. Keep a second attempt ready for the fall.', 'the I-140 is approved by December'],
      passion: ['along', 'Publish The Governor by June and keep the film rights. Start 9th Sem Mech.', 'the book is on sale and 40,000 words of the next one exist'],
      politics: ['ground', 'Read how villages and republics in ancient India chose their leaders. Follow the One Nation One Election debate.', 'I can explain the Uthiramerur election rules to a friend'],
      not: 'No new commitments. Filing, finals and the promotion all land in this one year.',
      family: 'We start telling the kids about India as an adventure.' },
    2029: { q: 'Which door opened, and what do I still need before I leave?',
      eng: ['lead', 'Finish the degree. Make the L7 case. Check the visa bulletin every month and file the I-485 if my date is current.', 'the degree is in hand and every immigration paper is in the vault'],
      passion: ['along', 'Publish 9th Sem Mech and outline Indrajaala. Fix how much the film fund is allowed to lose.', 'two books are out and one screenplay is registered'],
      politics: ['ground', 'Choose the city we will live in. It is probably the constituency too.', 'the city and the school are chosen'],
      not: 'No film spending yet. The return fund, education fund and care fund come first.',
      family: 'A scouting trip, where the kids help pick the school and the home.' },
    2030: { q: 'Can I leave without closing anything behind me?',
      eng: ['along', 'Take L7, my maximum, or leave proudly at L6. Hand over well and land in India in June.', 'the last day at work ends with letters, not loose ends'],
      passion: ['along', "Found the Writers' Club in Bengaluru, register the production company and choose the first feature.", 'the first 30 members meet every month'],
      politics: ['ground', 'Register as a voter where we live. Listen more than I speak.', 'my name is on the electoral roll by December'],
      not: 'No campaign talk. The first summer belongs to the grandparents.',
      family: 'Both kids start at one IB school. All four parents get health cover in the first month.' },
    2031: { q: 'Can I make the film, not just plan it?',
      eng: ['rest', "Engineering rests as a career. It lives on in the club's idea registry, which proves who wrote what and when.", 'the registry is in use by members'],
      passion: ['lead', 'Shoot the debut feature in the first half and edit in the second. Start the documentary on Indian influence on the West.', 'the film is locked and the club has 100 members'],
      politics: ['along', 'Hold a town hall every month on one local issue. Open the leadership school with my ancient India notes.', 'twelve town halls are held and recorded'],
      not: 'Only one feature. The other scripts wait.',
      family: 'One big trip with the grandparents while travel is easy for them.' },
    2032: { q: 'Will strangers care about what I made?',
      eng: ['rest', 'One engineering check only: my H-1B approval may run to December 2032. Ask the attorney what is left of it.', 'I know exactly which US doors are open'],
      passion: ['lead', 'Certify the film this year, then take it to MAMI, IFFI, IFFK, BIFFes and one festival abroad.', 'at least one major Indian festival selects it'],
      politics: ['along', 'Form the party with at least 100 registered voters, and apply to the Election Commission within 30 days.', 'the application is filed and the public notice is out'],
      not: 'The club and the party stay separate, in money and in name.',
      family: "Record the grandparents' stories properly, on camera." },
    2033: { q: 'Does the record prove it without me explaining?',
      eng: ['rest', 'Nothing new. Twenty years of it goes into my public profile.', 'every claim on that profile has a document behind it'],
      passion: ['lead', 'Awards season, a jury seat and an FTII masterclass. Release the documentary, sign the US backers, file the second EB-1A around October.', 'the second I-140 is approved by about November'],
      politics: ['along', 'Publish the platform. Let others stand for the party first, since Karnataka votes this year. Choose my constituency.', 'go or no-go is decided in December, with the family'],
      not: 'No US money anywhere near the party. Indian law bars it.',
      family: 'A care team for our parents is in place before I file.' },
    2034: { q: 'Serve here, or fly?',
      eng: ['along', 'Twenty years of building technology becomes half of my story to voters.', 'people know what I would build for them'],
      passion: ['along', 'The immigrant visa interview in Mumbai around May. Twenty years of stories becomes the other half.', 'the visas are in our passports'],
      politics: ['lead', 'Ninety days from March to June, Lok Sabha. One honest campaign with a limit on what it can cost.', 'the result is in, and the party has a leader whatever it says'],
      not: 'No borrowing from the education or care funds, however close the race looks.',
      family: 'My son starts Grade 9 and my daughter Grade 5, in the US or in India.' },
  };

  // Thickness per year, 2027 to 2034: 4 leads, 2 alongside, 1 groundwork, .5 at rest.
  const STRANDS = {
    eng:      { w: [4, 4, 4, 2, .5, .5, .5, 2], marks: [[2027.65, 'Masters begins', 1], [2028.45, 'L6, EB-1A filed', -1], [2029.95, 'Degree', 1], [2030.35, 'L7', -1]] },
    passion:  { w: [1, 1, 2, 2, 4, 4, 4, 2], marks: [[2028.4, 'The Governor', -1], [2030.8, "Writers' Club", -1], [2031.4, 'First feature', 1], [2032.5, 'Festivals', -1], [2033.8, 'Second EB-1A', -1, 'end']] },
    politics: { w: [1, 1, 1, 1, 2, 2, 2, 4], marks: [[2027.3, 'Start reading', -1], [2030.9, 'Voter roll', 1], [2031.6, 'Town halls', -1], [2032.5, 'Party founded', 1], [2034.3, 'Lok Sabha', 1]] },
  };
  const KEYS = Object.keys(STRANDS), Y0 = 2027, N = 8;
  const $ = (id) => document.getElementById(id);
  let current = 2027;

  const smooth = (t) => t * t * (3 - 2 * t);
  function widthAt(w, year) { // value sits at the middle of each year, eased between
    const p = Math.min(N - 1, Math.max(0, year - Y0 - .5)), i = Math.floor(p), b = Math.min(N - 1, i + 1);
    return w[i] + (w[b] - w[i]) * smooth(p - i);
  }

  function drawMap() {
    const host = $('strands'), W = host.clientWidth;
    if (!W) return;
    const small = W < 820, H = small ? 170 : 330, unit = small ? 5 : 7.5;
    const lanes = { eng: H * .2, passion: H * .5, politics: H * .8 };
    const END = 2034.62, x = (y) => ((y - Y0) / N) * W;
    const yAt = (k, year) => {
      const t = Math.min(1, Math.max(0, (year - 2033.7) / (END - 2033.7)));
      return lanes[k] + (H / 2 - lanes[k]) * smooth(t);
    };
    let s = `<svg viewBox="0 0 ${W} ${H}" height="${H}" aria-hidden="true">`;
    for (let i = 0; i < N; i++) {
      s += `<rect class="col${Y0 + i === current ? ' on' : ''}" data-year="${Y0 + i}" x="${x(Y0 + i)}" y="0" width="${W / N}" height="${H}"/>`;
      if (i) s += `<line class="rule" x1="${x(Y0 + i)}" x2="${x(Y0 + i)}" y1="0" y2="${H}"/>`;
    }
    KEYS.forEach((k) => {
      const up = [], dn = [];
      for (let y = Y0; y <= END + .001; y += 1 / 24) {
        const taper = y > 2034.4 ? Math.max(.25, 1 - (y - 2034.4) * 3) : 1;
        const h = widthAt(STRANDS[k].w, y) * unit / 2 * taper, c = yAt(k, y);
        up.push(`${x(y).toFixed(1)},${(c - h).toFixed(1)}`); dn.unshift(`${x(y).toFixed(1)},${(c + h).toFixed(1)}`);
      }
      s += `<path class="strand" d="M${up.join('L')}L${dn.join('L')}Z" style="fill:var(--${k})"/>`;
    });
    KEYS.forEach((k) => STRANDS[k].marks.forEach(([y, label, side, anchor]) => {
      const cx = x(y), cy = yAt(k, y), h = widthAt(STRANDS[k].w, y) * unit / 2;
      s += `<circle class="dot" cx="${cx}" cy="${cy}" r="${small ? 4 : 6}" style="stroke:var(--ink)"/>`;
      if (!small) s += `<text class="lab" x="${anchor ? cx + 7 : Math.max(4, cx - 7)}" text-anchor="${anchor || 'start'}" y="${side < 0 ? cy - Math.max(h, 6) - 9 : cy + Math.max(h, 6) + 19}">${label}</text>`;
    }));
    const r = small ? 9 : 15;
    s += `<circle class="crown" cx="${x(END)}" cy="${H / 2}" r="${r}"/>`;
    if (!small) s += `<line x1="${x(END)}" x2="${x(END)}" y1="${H * .16 + 10}" y2="${H / 2 - r}" style="stroke:var(--goal);stroke-width:1.5;pointer-events:none"/><text class="lab" x="${W - 4}" y="${H * .16}" text-anchor="end" style="fill:var(--goal)">King of my destiny</text>`;
    s += '</svg>';
    host.innerHTML = s;
  }

  function drawYears() {
    $('years').innerHTML = Object.keys(YEARS).map((y) => `<button role="tab" id="tab-${y}" data-year="${y}" aria-controls="year" aria-selected="${+y === current}" tabindex="${+y === current ? 0 : -1}">${y}</button>`).join('');
  }

  function drawYear() {
    const d = YEARS[current];
    $('year').setAttribute('aria-labelledby', `tab-${current}`);
    $('year').innerHTML = `
      <div class="year-top"><h3>${current}</h3><p>${d.q}</p></div>
      <div class="rows">${KEYS.map((k) => { const [lv, what, done] = d[k]; return `
        <div class="row ${k}"><h4>${F[k]}<span>${LEVEL[lv]}</span></h4><p>${what}</p><p class="done"><b>Done when</b> ${done}.</p></div>`; }).join('')}
      </div>
      <div class="year-foot"><p><b>Not this year.</b> ${d.not}</p><p><b>Family.</b> ${d.family}</p></div>`;
  }

  function go(y, focus) {
    if (!YEARS[y]) return;
    current = y;
    drawMap(); drawYear();
    $('years').querySelectorAll('button').forEach((b) => { const on = +b.dataset.year === y; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; });
    if (focus) $(`tab-${y}`).focus();
    try { history.replaceState(null, '', `#${y}`); } catch (_) { /* some browsers block this for local files */ }
  }

  document.addEventListener('click', (e) => {
    const el = e.target.closest('#years [data-year], #strands [data-year]');
    if (el) go(+el.dataset.year);
  });
  $('years').addEventListener('keydown', (e) => {
    const to = { ArrowRight: current + 1, ArrowLeft: current - 1, Home: Y0, End: Y0 + N - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault(); go(to, true);
  });

  // Open on the year in the link (index.html#2031), else on this year, else on 2027.
  const fromHash = +location.hash.slice(1), now = new Date().getFullYear();
  if (YEARS[fromHash]) current = fromHash; else if (YEARS[now]) current = now;
  drawYears(); drawMap(); drawYear();
  addEventListener('hashchange', () => { const y = +location.hash.slice(1); if (YEARS[y]) go(y); });
  let w = innerWidth;
  addEventListener('resize', () => { if (innerWidth !== w) { w = innerWidth; drawMap(); } });
})();
