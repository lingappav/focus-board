/* One menu for every page. To rename or move something, change it here only. */
(() => {
  'use strict';
  // file, label, short line under it, focus colour
  const MAIN = [
    ['index.html', 'Seven years', '2027–2034', 'goal'],
    ['plan-a.html', 'Engineering', 'Plan A, 2027–2030', 'eng'],
    ['plan-b.html', 'Passion', 'Plan B, 2030–2034', 'passion'],
    ['plan-c.html', 'Politics', 'Plan C, 2034', 'politics'],
    ['full-circle.html', 'Story', 'Family and questions', 'goal'],
  ];
  const ENGINEERING = [
    ['plan-a.html', 'Route'],
    ['board.html', 'Workboard'],
    ['eb1a.html', 'EB-1A case lab'],
    ['eb1a-plan.html', 'EB-1A top 5 plan'],
    ['masters.html', 'Masters checklist'],
  ];
  // reading order for the links at the foot of each page
  const ORDER = [
    ['index.html', 'Seven years', 'goal'],
    ['plan-a.html', 'Engineering: route to the green card', 'eng'],
    ['board.html', 'Engineering: workboard', 'eng'],
    ['eb1a.html', 'Engineering: EB-1A case lab', 'eng'],
    ['eb1a-plan.html', 'Engineering: EB-1A top 5 plan', 'eng'],
    ['masters.html', 'Engineering: masters checklist', 'eng'],
    ['plan-b.html', 'Passion', 'passion'],
    ['plan-c.html', 'Politics', 'politics'],
    ['full-circle.html', 'Story, family and questions', 'goal'],
  ];

  const file = decodeURIComponent(location.pathname.split('/').pop()) || 'index.html';
  const inEng = ENGINEERING.some(([f]) => f === file);
  const here = (on, page) => (on ? ` aria-current="${page ? 'page' : 'true'}"` : '');

  const main = MAIN.map(([f, label, sub, c]) => {
    const on = f === file || (f === 'plan-a.html' && inEng);
    return `<a class="${c}${on ? ' here' : ''}" href="${f}"${here(on, f === file)}><span>${label}</span><small>${sub}</small></a>`;
  }).join('');
  const sub = inEng
    ? `<nav class="subnav" aria-label="Engineering pages">${ENGINEERING.map(([f, l]) => `<a class="${f === file ? 'here' : ''}" href="${f}"${here(f === file, true)}>${l}</a>`).join('')}</nav>`
    : '';

  document.currentScript.insertAdjacentHTML('beforebegin',
    `<a class="skip" href="#main">Skip to content</a>
     <header class="nav"><a class="nav-brand" href="index.html">King of my destiny</a><nav class="nav-main" aria-label="Main">${main}</nav></header>${sub}`);

  document.addEventListener('DOMContentLoaded', () => {
    const mainEl = document.querySelector('main');
    if (mainEl) { if (!mainEl.id) mainEl.id = 'main'; else document.querySelector('.skip').href = `#${mainEl.id}`; }

    // Small screens: the side contents list becomes a drop-down under the menu.
    const toc = document.querySelector('.toc ol');
    if (toc) {
      const d = document.createElement('details');
      d.className = 'toc-m';
      d.innerHTML = `<summary>On this page</summary>${toc.outerHTML}`;
      document.querySelector('.layout').before(d);
      d.addEventListener('click', (e) => { if (e.target.closest('a')) d.open = false; });
    }

    const i = ORDER.findIndex(([f]) => f === file);
    if (i < 0) return;
    const link = (o, cls, word) => (o ? `<a class="${cls} ${o[2]}" href="${o[0]}"><small>${word}</small>${o[1]}</a>` : '');
    const foot = document.createElement('nav');
    foot.className = 'pager';
    foot.setAttribute('aria-label', 'Previous and next page');
    foot.innerHTML = link(ORDER[i - 1], 'prev', 'Previous') + link(ORDER[i + 1], 'next', 'Next');
    document.body.append(foot);
  });
})();
