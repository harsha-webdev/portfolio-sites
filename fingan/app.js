const $ = s => document.querySelector(s);
const C = { Espresso: '#4a1a10', Coffee: '#3d140d', 'Cold brew': '#5a2414', 'Steamed milk': '#efbd84', 'Cold milk': '#f9dfba', 'Milk foam': '#fffaf0', Chocolate: '#7a2a17', Cream: '#fff6e6', 'Coffee foam': '#b8743c' };
// parts are listed from the bottom of the cup to the top, in ml
const MENU = [
  { n: 'Espresso', k: 'Hot', p: 45, t: 'Two short shots, thick and bright.', parts: [['Espresso', 60]], s: .72, bg: '#ffb45e' },
  { n: 'Ahwa', k: 'Hot', p: 40, t: 'Brewed in a brass pot. Tell us how sweet.', parts: [['Coffee', 70], ['Coffee foam', 10]], s: .74, bg: '#ffe2a6' },
  { n: 'Cortado', k: 'Hot', p: 60, t: 'Equal espresso and milk. Small and smooth.', parts: [['Espresso', 60], ['Steamed milk', 60]], s: .84, bg: '#f59a7c' },
  { n: 'Flat white', k: 'Hot', p: 70, t: 'Double espresso under silky milk.', parts: [['Espresso', 60], ['Steamed milk', 120], ['Milk foam', 10]], bg: '#ffcf87' },
  { n: 'Cappuccino', k: 'Hot', p: 75, t: 'Even parts espresso, milk and foam.', parts: [['Espresso', 60], ['Steamed milk', 60], ['Milk foam', 60]], bg: '#ffe2a6' },
  { n: 'Latte', k: 'Hot', p: 75, t: 'Lots of steamed milk. Easy to love.', parts: [['Espresso', 60], ['Steamed milk', 200], ['Milk foam', 20]], bg: '#f59a7c' },
  { n: 'Mocha', k: 'Hot', p: 85, t: 'Espresso over dark chocolate, with cream.', parts: [['Chocolate', 30], ['Espresso', 60], ['Steamed milk', 150], ['Cream', 30]], bg: '#ffb45e' },
  { n: 'Iced latte', k: 'Iced', p: 80, t: 'Cold milk first, espresso poured on top.', parts: [['Cold milk', 170], ['Espresso', 60]], ice: 1, bg: '#ffcf87' },
  { n: 'Cold brew', k: 'Iced', p: 80, t: 'Steeped for 16 hours. Mellow, never bitter.', parts: [['Cold brew', 240]], ice: 1, bg: '#f59a7c' },
  { n: 'House beans', k: 'Beans', p: 320, t: 'Cocoa and toasted nuts. Good for espresso.', bag: '#c8391a', bg: '#ffe2a6' },
  { n: 'Ethiopia beans', k: 'Beans', p: 390, t: 'Floral and light, with a lemon finish.', bag: '#e58a1f', bg: '#f59a7c' },
  { n: 'Colombia beans', k: 'Beans', p: 360, t: 'Caramel and red apple. Good for filter.', bag: '#3a0f12', bg: '#ffb45e' }
];
const total = d => d.parts.reduce((a, x) => a + x[1], 0);
const level = d => 30 + 60 * Math.min(1, total(d) / 280);
// Every layer stays visible, even a thin line of foam
const heights = d => { const L = level(d), T = total(d), h = d.parts.map(x => Math.max(5, x[1] / T * L)), k = L / h.reduce((a, b) => a + b); return h.map(v => v * k); };
const ice = '<span class="ice" style="left:22%;top:20%;rotate:14deg"></span><span class="ice" style="left:52%;top:27%;rotate:-18deg"></span><span class="ice" style="left:33%;top:43%;rotate:30deg"></span>';
const fill = d => `<div class="fill">${d.parts.map((x, i) => `<i style="height:${heights(d)[i]}%;background-color:${C[x[0]]}"></i>`).join('')}${d.ice ? ice : ''}</div>`;
const bag = d => `<svg class="bag" viewBox="0 0 100 140" aria-hidden="true"><path fill="${d.bag}" d="M8 14h84l6 118a8 8 0 0 1-8 8H10a8 8 0 0 1-8-8Z"/><path fill="#fffaf2" d="M8 14 12 0h76l4 14ZM20 52h60v52H20Z"/><path fill="${d.bag}" d="M50 60c-12 0-17 9-17 18s5 18 17 18 17-9 17-18-5-18-17-18Zm1 3c-8 9 7 20-2 30-7-10 6-21 2-30Z"/></svg>`;
const art = d => d.bag ? bag(d) : `<div class="cup" style="scale:${d.s || 1};transform-origin:bottom">${fill(d)}</div>`;
const egp = n => `${n} EGP`;

/* Hero: the glass refills when you choose a drink */
const HERO = ['Espresso', 'Cortado', 'Flat white', 'Cappuccino', 'Latte', 'Mocha', 'Iced latte'].map(n => MENU.find(d => d.n === n));
$('#picker').innerHTML = HERO.map(d => `<button type="button" data-n="${d.n}">${d.n}</button>`).join('');
$('#big').innerHTML = '<div class="fill"><i style="height:0"></i><i style="height:0"></i><i style="height:0"></i><i style="height:0"></i></div>';
function pour(d) {
  document.querySelectorAll('#picker button').forEach(b => b.setAttribute('aria-pressed', b.dataset.n === d.n));
  const h = heights(d), I = [...document.querySelectorAll('#big i')], f = $('#big .fill');
  I.forEach((el, i) => { el.style.height = (h[i] || 0) + '%'; if (d.parts[i]) el.style.backgroundColor = C[d.parts[i][0]]; });
  f.querySelectorAll('.ice').forEach(e => e.remove()); if (d.ice) f.insertAdjacentHTML('beforeend', ice);
  $('#now').textContent = `${d.n}, ${egp(d.p)}`;
  if (window.cup3d) { label(d); if (d !== shown) cup3d.choose(d, h, C); shown = d; return; }
  let y = 4, last = -99; const gap = 46 / $('#pour').clientHeight * 100;
  const at = h.map(v => { const m = Math.max(y + v / 2, last + gap); y += v; last = m; return m; });
  label(d); at.forEach((v, i) => { $('#tags').children[i].style.bottom = v + '%'; });
}
let shown = null;
function label(d) {
  while ($('#tags').children.length < d.parts.length) $('#tags').append(document.createElement('span'));
  while ($('#tags').children.length > d.parts.length) $('#tags').lastChild.remove();
  d.parts.forEach(([n, ml], i) => { $('#tags').children[i].innerHTML = `${n}<small>${ml} ml</small>`; });
}
const current = () => HERO.find(d => d.n === $('#picker [aria-pressed=true]')?.dataset.n) || HERO[4];
addEventListener('cup3d', () => pour(current()));
$('#picker').onclick = e => { const b = e.target.closest('[data-n]'); if (b) pour(HERO.find(d => d.n === b.dataset.n)); };
requestAnimationFrame(() => pour(current())); let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => pour(current()), 150); });

/* Menu cards and filter */
const KINDS = ['All', 'Hot', 'Iced', 'Beans'];
$('#filter').innerHTML = KINDS.map((k, i) => `<li class="nav-item"><button type="button" class="nav-link${i ? '' : ' active'}" aria-pressed="${!i}" data-k="${k}">${k}</button></li>`).join('');
const cards = k => { $('#cards').innerHTML = MENU.map((d, i) => k === 'All' || d.k === k ? `<div class="col"><article class="card"><div class="tile" style="--bg:${d.bg}">${art(d)}</div><div class="card-body"><div class="d-flex flex-wrap justify-content-between column-gap-2"><h3 class="card-title">${d.n}</h3><p class="price">${egp(d.p)}</p></div><p class="card-text">${d.t}</p><button type="button" class="stretched-link" data-i="${i}" aria-label="More about ${d.n}">${d.bag ? 'About these beans' : 'What’s in it'}</button></div></article></div>` : '').join(''); };
cards('All');
$('#filter').onclick = e => { const b = e.target.closest('[data-k]'); if (!b) return; document.querySelectorAll('#filter button').forEach(x => { x.classList.toggle('active', x === b); x.setAttribute('aria-pressed', x === b); }); cards(b.dataset.k); };
$('#cards').onclick = e => { const b = e.target.closest('[data-i]'); if (!b) return; const d = MENU[b.dataset.i];
  $('#iName').textContent = d.n; $('#iText').textContent = d.t; $('#iPrice').textContent = egp(d.p); $('#iArt').style.setProperty('--bg', d.bg); $('#iArt').innerHTML = art(d);
  $('#iParts').innerHTML = d.bag ? '<li>250 g bag, whole or ground</li>' : [...d.parts].reverse().map(([n, ml]) => `<li><b style="background:${C[n]}"></b>${n}, ${ml} ml</li>`).join('');
  bootstrap.Modal.getOrCreateInstance('#info').show(b); };
document.querySelectorAll('#menuNav .nav-link').forEach(a => a.addEventListener('click', () => bootstrap.Collapse.getInstance('#menuNav')?.hide()));
