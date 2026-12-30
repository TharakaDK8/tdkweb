const RATE = { Standard: 12500, Comfort: 15500, Premium: 21000 };
const EXTRA = { Solar: 1450000, 'Smart home': 850000, Garage: 1200000, 'Rainwater tank': 320000, Garden: 480000 };
const home = { floors: 2, area: 2000, finish: 'Comfort', roof: 'Flat', extras: ['Solar', 'Garage', 'Garden'] };
let night = false, budget = 35, quote = null, visit = null, project = null;
const DAYS = [['Mon', 'Sunny', 0], ['Tue', 'Heavy rain', 1], ['Wed', 'Cloudy', 0], ['Thu', 'Sunny', 0], ['Fri', 'Heavy rain', 1]];
const STAGES = ['Foundation', 'Structure', 'Roof', 'Wiring and plumbing', 'Finishing', 'Handover'];
const cost = h => h.area * RATE[h.finish] * (1 + (h.floors - 1) * .04) + (h.roof === 'Pitched' ? h.area / h.floors * 900 : 0) + h.extras.reduce((s, e) => s + EXTRA[e], 0);
const weeks = h => Math.round(14 + h.area / 130 + h.floors * 3 + h.extras.length);
const mil = n => `Rs. ${(n / 1e6).toFixed(1)} million`;

function house() {
  const { floors, area, roof, extras } = home, has = e => extras.includes(e), w = Math.max(190, Math.min(410, 150 + area / floors / 7)), x = 345 - w / 2, H = 64, G = 350;
  const glass = night ? '#ffd98a' : '#a9cbd8', wall = { Standard: '#d9d4c9', Comfort: '#efe9dc', Premium: '#f7f4ee' }[home.finish];
  let s = `<rect width="690" height="420" fill="${night ? '#0d1a2b' : '#7fa9bb'}"/><circle cx="590" cy="70" r="28" fill="${night ? '#e8edf2' : '#ffe2a0'}"/><path d="M0 330Q180 270 380 320T690 290V420H0Z" fill="${night ? '#14283a' : '#64907f'}"/><path d="M0 ${G}H690V420H0Z" fill="${night ? '#17302c' : '#3f6b57'}"/>`;
  if (has('Garage')) s += `<path d="M${x - 92} ${G - 58}h96v58h-96z" fill="#8f9ba0"/><path d="M${x - 80} ${G - 44}h72v44h-72z" fill="#cfd8db"/><path d="M${x - 80} ${G - 29}h72M${x - 80} ${G - 15}h72" stroke="#8f9ba0" stroke-width="2"/><path d="M${x - 98} ${G - 66}h102v8h-102z" fill="#27343b"/>`;
  let top = G, tx = x, tw = w;
  for (let f = 0; f < floors; f++) {
    tx = x + f * 20; tw = w - f * 40; top = G - (f + 1) * H;
    s += `<rect x="${tx}" y="${top}" width="${tw}" height="${H}" fill="${f % 2 ? '#c8683c' : wall}"/><rect x="${tx - 8}" y="${top - 6}" width="${tw + 16}" height="8" fill="#27343b"/>`;
    const n = Math.max(2, Math.floor(tw / 74)), door = f ? -1 : Math.floor(n / 2), step = tw / n;
    for (let i = 0; i < n; i++) s += i === door ? `<rect x="${tx + step * i + step / 2 - 15}" y="${G - 50}" width="30" height="50" fill="#5b3a28"/>` : `<rect x="${tx + step * i + step / 2 - 22}" y="${top + 15}" width="44" height="32" fill="${glass}"/><path d="M${tx + step * i + step / 2} ${top + 15}v32" stroke="#27343b" stroke-width="2"/>`;
  }
  const mid = tx + tw / 2, peak = top - 52;
  if (roof === 'Pitched') s += `<path d="M${tx - 14} ${top}L${mid} ${peak}L${tx + tw + 14} ${top}Z" fill="#3a4a52"/>`;
  if (has('Solar')) for (let i = 0; i < 3; i++) s += roof === 'Pitched' ? `<path d="M${mid - 38 + i * 26} ${top - 10}h20l4 -16h-20z" fill="#2f6fb0" stroke="#9cc9f0"/>` : `<path d="M${mid - 60 + i * 42} ${top - 8}l10 -18h28l-10 18z" fill="#2f6fb0" stroke="#9cc9f0"/>`;
  if (has('Rainwater tank')) s += `<rect x="${x + w + 14}" y="${G - 52}" width="34" height="52" rx="6" fill="#4d87a3"/>`;
  if (has('Garden')) s += [[34, 26], [640, 30]].map(([cx, r]) => `<path d="M${cx} ${G + 12}v-44" stroke="#5b3a28" stroke-width="7"/><circle cx="${cx}" cy="${G - 46}" r="${r}" fill="${night ? '#245044' : '#2f7a58'}"/>`).join('');
  if (has('Smart home')) s += `<circle cx="${tx + tw - 14}" cy="${top + 10}" r="5" fill="#ffab66"/><path d="M${tx + tw - 4} ${top + 2}a14 14 0 0 1 0 16" fill="none" stroke="#ffab66" stroke-width="2"/>`;
  return `<svg class="house" viewBox="0 0 690 420" role="img" aria-label="Drawing of a ${floors} floor home">${s}</svg>`;
}
const choose = (list, key, sel) => `<div class="row">${list.map(o => btn(o, key, o, 'b o' + (sel(o) ? ' on' : ''))).join('')}</div>`;
const views = {
  design: { name: 'Design a home', html: () => `<div class="two"><div class="stack"><div id="house" data-live>${house()}</div><section class="panel row end"><div id="price" data-live><p class="soft">Estimated cost</p><p class="num big a">${mil(cost(home))}</p><p>${weeks(home)} weeks to build, ${home.area.toLocaleString('en-US')} sq ft</p></div><div class="row">${btn(night ? 'See it by day' : 'See it at night', 'night', '', 'b o')}${btn('Create my quote', 'quote', '', 'b')}</div></section>
      <section class="panel stack"><h3>Fit a home to my budget</h3><label>Budget: <span id="bud" data-live>Rs. ${budget} million</span><input type="range" min="12" max="90" value="${budget}" data-in="budget"></label><div>${btn('Design it for me', 'fit', '', 'b o')}</div></section></div>
    <section class="panel stack"><label>Size: <span id="size" data-live>${home.area.toLocaleString('en-US')} sq ft</span><input type="range" min="800" max="4000" step="100" value="${home.area}" data-in="area"></label><p>Floors</p>${choose([1, 2, 3], 'floors', o => o === home.floors)}<p>Finish</p>${choose(Object.keys(RATE), 'finish', o => o === home.finish)}<p>Roof</p>${choose(['Flat', 'Pitched'], 'roof', o => o === home.roof)}<p>Extras</p>${choose(Object.keys(EXTRA), 'extra', o => home.extras.includes(o))}<small>Prices are examples, not real building rates.</small></section></div>` },
  visit: { name: 'Book a site visit', html: () => `<div class="row end"><h2>Book a site visit</h2>${btn('Pick the best time', 'best', '', 'b', !!visit)}</div><div class="slots">${DAYS.map(([d, w, rain]) => `<section class="panel"><h3>${d}</h3><small class="${rain ? 'warn' : ''}">${w}</small>${['9 am', '1 pm', '4 pm'].map(t => btn(t, 'book', `${d} ${t}`, 'b o' + (visit === `${d} ${t}` ? ' on' : ''), !!rain)).join('')}</section>`).join('')}</div><p class="soft">${visit ? `Your visit is on ${visit}. Choose another time to move it.` : 'Rainy days are closed automatically, because the ground cannot be measured.'}</p>` },
  project: { name: 'Track the build', html() {
    if (!project) return `<section class="panel stack"><h2>No build started yet</h2><p class="soft">Start one from your current design to see how a client follows the work.</p><div>${btn('Start the build', 'begin', '', 'b')}</div></section>`;
    const p = project, pct = Math.min(100, p.week / p.weeks * 100), at = Math.min(5, Math.floor(pct / 100 * 6)), done = pct >= 100;
    return `<div class="row end"><h2>${done ? 'Home completed' : `Week ${p.week} of ${p.weeks}`}</h2><div class="row">${btn('Next 4 weeks', 'week', '', 'b', done)}${btn('What if it rains?', 'rain', '', 'b o', done)}</div></div><section class="panel stack">${bar(pct)}<div class="stage">${STAGES.map((s, i) => `<div class="${i < at || done ? 'done' : ''}"><b>${s}</b><br><small>${i < at || done ? 'Done' : i === at ? 'In progress' : 'Waiting'}</small></div>`).join('')}</div></section>
    <div class="cards"><section class="panel"><p class="soft">Budget</p><p class="num big">${mil(p.cost)}</p></section><section class="panel"><p class="soft">Paid so far</p><p class="num big a">${mil(p.cost * p.paid / 6)}</p></section><section class="panel"><p class="soft">Rain days recovered</p><p class="num big">${p.rain}</p></section></div>
    <section class="panel"><h3>Stage payments</h3>${STAGES.map((s, i) => `<div class="line"><span>${s}<br><small>${mil(p.cost / 6)}</small></span>${i < p.paid ? '<b class="a">Paid</b>' : i < at || done ? btn('Approve payment', 'pay', i, 'b', i !== p.paid) : '<span class="soft">Not due</span>'}</div>`).join('')}</section>`;
  } },
};
const actions = {
  area: v => { home.area = +v; }, budget: v => { budget = +v; },
  floors: v => { home.floors = +v; }, finish: v => { home.finish = v; }, roof: v => { home.roof = v; },
  extra(v) { const on = home.extras.includes(v); home.extras = on ? home.extras.filter(e => e !== v) : [...home.extras, v]; app.auto(`${v} ${on ? 'removed' : 'added'}`, ['Drawing updated', `New estimate: ${mil(cost(home))}`, `Build time: ${weeks(home)} weeks`]); },
  night() { night = !night; },
  fit() {
    // Try every size and finish, and keep the best that stays inside the budget
    let best = null, tried = 0;
    for (const finish of Object.keys(RATE)) for (let area = 800; area <= 4000; area += 100) for (const floors of [1, 2]) for (const extras of [[], ['Garden'], ['Solar', 'Garden'], ['Solar', 'Garage', 'Garden'], ['Solar', 'Smart home', 'Garage', 'Garden']]) {
      tried++;
      const h = { floors, area, finish, roof: home.roof, extras };
      if (cost(h) > budget * 1e6 || (floors === 1 && area > 1800) || (floors === 2 && area < 1200)) continue;
      const score = area * { Standard: 1, Comfort: 1.28, Premium: 1.55 }[finish] + extras.length * 130;
      if (!best || score > best.score) best = { ...h, score };
    }
    if (!best) return app.auto('No match', ['This budget is below the smallest home']);
    const { score, ...h } = best; Object.assign(home, h);
    app.auto('Home designed for the budget', [`${tried} combinations compared`, `Chosen: ${home.area.toLocaleString('en-US')} sq ft, ${home.floors} floor${home.floors > 1 ? 's' : ''}, ${home.finish.toLowerCase()} finish`, `Cost ${mil(cost(home))}, inside the Rs. ${budget} million budget`]);
  },
  quote() {
    const base = cost(home) - home.extras.reduce((s, e) => s + EXTRA[e], 0);
    quote = 1048;
    app.dialog(`<h2>Quote ${quote}</h2><p class="soft">${home.area.toLocaleString('en-US')} sq ft, ${home.floors} floor${home.floors > 1 ? 's' : ''}, ${home.finish.toLowerCase()} finish</p><div style="margin-top:14px"><div class="line"><span>Building work</span><span>${mil(base)}</span></div>${home.extras.map(e => `<div class="line"><span>${e}</span><span>${mil(EXTRA[e])}</span></div>`).join('')}<div class="line"><b>Total</b><b class="a">${mil(cost(home))}</b></div><div class="line"><span>Build time</span><span>${weeks(home)} weeks</span></div></div>`);
    app.auto('Quote created', ['Costs listed for each part', 'Split into six stage payments', 'Site visit is the next step for the client']);
  },
  book(v) { const moved = visit; visit = v; app.auto(moved ? 'Visit moved' : 'Visit booked', [`${v} reserved for the engineer`, ...(moved ? [`${moved} is free again`] : []), 'Weather checked for that day', 'Reminder prepared for the day before']); },
  best() { const d = DAYS.find(x => x[1] === 'Sunny'); actions.book(`${d[0]} 9 am`); },
  begin() { project = { week: 0, weeks: weeks(home), cost: cost(home), paid: 0, rain: 0 }; app.auto('Build started', ['Weekly schedule created from the design', 'Six payments linked to finished stages', 'Materials for the foundation listed']); },
  week() {
    const p = project; if (!p) return;
    const before = Math.min(6, Math.floor(p.week / p.weeks * 6)); p.week = Math.min(p.weeks, p.week + 4);
    const after = Math.min(6, Math.floor(p.week / p.weeks * 6));
    app.auto(`Week ${p.week}`, ['Client progress page updated', ...STAGES.slice(before, after).map(s => `${s} finished, so its payment is ready to approve`), after < 6 ? `Materials checked for ${STAGES[after].toLowerCase()}` : 'Handover checklist completed']);
  },
  rain() { const p = project; if (!p) return; p.rain += 3; app.auto('3 days of rain forecast', ['Outdoor work moved to later in the week', 'Indoor work brought forward', 'Finish date stays the same, and the client is told why']); },
  pay(v) { if (+v !== project.paid) return; project.paid++; app.auto(`${STAGES[v]} payment approved`, ['Receipt created (no real money moves in this demo)', 'Paid total updated', 'Next stage released']); },
};
app.start({ views, actions, intro: 'Change the home, and the drawing, cost and build time follow. Each step shows here.',
  tour: [['view', 'design'], ['floors', 3], ['extra', 'Smart home'], ['night'], ['fit'], ['quote'], ['close'], ['view', 'visit'], ['best'], ['view', 'project'], ['begin'], ['week'], ['week'], ['pay', 0], ['rain'], ['week'], ['week']] });
