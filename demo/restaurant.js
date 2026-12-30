const MENU = [
  // id, name, category, price, minutes to cook, stock used, other words people say
  ['cfr', 'Chicken fried rice', 'Mains', 1250, 12, { Rice: 1, Chicken: 1 }, ['chicken rice']],
  ['vfr', 'Vegetable fried rice', 'Mains', 950, 10, { Rice: 1, Vegetables: 1 }, ['veg fried rice', 'veg rice']],
  ['bir', 'Chicken biriyani', 'Mains', 1450, 14, { Rice: 1, Chicken: 1 }, ['biriyani', 'biryani']],
  ['noo', 'Seafood noodles', 'Mains', 1750, 13, { Noodles: 1, Seafood: 1 }, ['noodles']],
  ['dev', 'Devilled chicken', 'Mains', 1600, 11, { Chicken: 2 }, []],
  ['fis', 'Grilled fish', 'Mains', 1900, 15, { Seafood: 2 }, ['fish']],
  ['chk', 'Cheese kottu', 'Kottu', 1400, 10, { Roti: 1, Cheese: 1 }, []],
  ['ckk', 'Chicken kottu', 'Kottu', 1300, 10, { Roti: 1, Chicken: 1 }, ['kottu']],
  ['lim', 'Lime juice', 'Drinks', 450, 3, { Lime: 1 }, ['lime']],
  ['fal', 'Faluda', 'Drinks', 700, 4, { Milk: 1 }, []],
  ['tea', 'Milk tea', 'Drinks', 250, 3, { Milk: 1 }, ['tea']],
  ['wat', 'Watalappan', 'Desserts', 500, 2, { Milk: 1 }, []],
  ['ice', 'Fruit ice cream', 'Desserts', 600, 2, { Milk: 1 }, ['ice cream']],
].map(([id, name, cat, price, mins, uses, words]) => ({ id, name, cat, price, mins, uses, words: [name.toLowerCase(), ...words] }));
const item = id => MENU.find(m => m.id === id);

// Stock: [now, full, reorder below, supplier]
const stock = { Rice: [34, 60, 15, 'Rice supplier'], Chicken: [15, 40, 12, 'Poultry supplier'], Vegetables: [22, 30, 8, 'Market supplier'], Noodles: [14, 25, 6, 'Dry goods supplier'], Seafood: [11, 24, 8, 'Fish supplier'], Roti: [18, 40, 10, 'Bakery'], Cheese: [9, 20, 6, 'Dairy supplier'], Lime: [26, 50, 12, 'Market supplier'], Milk: [21, 40, 10, 'Dairy supplier'] };
const tables = Array.from({ length: 8 }, (_, i) => ({ n: i + 1, lines: [], guests: 2 }));
let table = 6, cat = 'Mains', ticketNo = 142, tickets = [], buying = [];
const sales = { hours: [['11', 18400], ['12', 46200], ['13', 52900], ['14', 24100], ['17', 15800], ['18', 38700], ['Now', 9200]], bills: 61, sold: { 'Chicken fried rice': 24, 'Cheese kottu': 19, 'Lime juice': 31, 'Seafood noodles': 9 }, pay: { Card: 28, Cash: 21, QR: 12 } };

const now = () => tables[table - 1];
const subtotal = t => t.lines.reduce((s, l) => s + item(l.id).price * l.q, 0);
const total = t => subtotal(t) * 1.1;
const unsent = t => t.lines.filter(l => l.q > l.sent);
const state = t => {
  const mine = tickets.filter(k => k.table === t.n && k.status !== 'Served');
  if (mine.some(k => k.status === 'Ready')) return 'Food ready';
  if (mine.length) return 'In kitchen';
  return !t.lines.length ? 'Free' : unsent(t).length ? 'Ordering' : 'Eating';
};
// Food in open orders counts as used, so two tables can't be sold the last portion
const left = ing => stock[ing][0] - tables.flatMap(unsent).reduce((s, l) => s + (item(l.id).uses[ing] || 0) * (l.q - l.sent), 0);
const canAdd = id => Object.entries(item(id).uses).every(([ing, q]) => left(ing) >= q);

function add(id, q = 1) {
  let done = 0;
  for (; done < q && canAdd(id); done++) {
    const line = now().lines.find(l => l.id === id);
    line ? line.q++ : now().lines.push({ id, q: 1, sent: 0 });
  }
  return done;
}
function suggestion() {
  const cats = now().lines.map(l => item(l.id).cat);
  if (!cats.length) return null;
  const pick = !cats.includes('Drinks') ? 'lim' : !cats.includes('Desserts') ? 'wat' : null;
  return pick && canAdd(pick) ? item(pick) : null;
}
const NUM = { a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6 };
function understand(text) {
  let rest = ` ${text.toLowerCase()} `;
  const found = [];
  MENU.flatMap(m => m.words.map(w => [w, m.id])).sort((a, b) => b[0].length - a[0].length).forEach(([w, id]) => {
    rest = rest.replace(new RegExp(`(?:\\b(\\d+|${Object.keys(NUM).join('|')})\\s+(?:x\\s+)?)?\\b${w}s?\\b`, 'g'), (_, n) => {
      found.push([id, Math.min(20, n ? NUM[n] || +n : 1)]);
      return ' ';
    });
  });
  return found;
}
function restock() {
  return Object.entries(stock).filter(([ing, s]) => s[0] < s[2] && !buying.some(b => b.ing === ing)).map(([ing, s]) => {
    buying.push({ ing, q: s[1] - s[0], from: s[3] });
    return `${ing} is low, so an order for ${s[1] - s[0]} portions is drafted to the ${s[3].toLowerCase()}`;
  });
}
function sendOrder(t) {
  const items = unsent(t).map(l => ({ id: l.id, q: l.q - l.sent }));
  if (!items.length) return;
  items.forEach(({ id, q }) => Object.entries(item(id).uses).forEach(([ing, u]) => { stock[ing][0] -= u * q; }));
  t.lines.forEach(l => { l.sent = l.q; });
  const waiting = tickets.filter(k => ['New', 'Cooking'].includes(k.status)).length;
  const mins = Math.max(...items.map(x => item(x.id).mins)) + waiting * 2;
  const k = { no: ++ticketNo, table: t.n, items, status: 'New', at: Date.now(), mins };
  tickets.push(k);
  app.auto(`Table ${t.n} sent to kitchen`, [`Ticket ${k.no} appears on the kitchen screen`, 'Ingredients are taken out of stock', `Ready time worked out: about ${mins} minutes, with ${waiting} ticket${waiting === 1 ? '' : 's'} ahead`, ...restock()]);
}
const clock = k => { const s = Math.floor((Date.now() - k.at) / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
setInterval(() => document.querySelectorAll('[data-clock]').forEach(e => { e.textContent = clock(tickets.find(k => k.no == e.dataset.clock)); }), 1000);

const views = {
  order: { name: 'Order', html() {
    const t = now(), tip = suggestion(), open = unsent(t).length;
    return `<div class="tables">${tables.map(x => btn(`<b>Table ${x.n}</b><span>${state(x)}</span>`, 'table', x.n, x.n === table ? 'on' : '')).join('')}</div>
    <div class="two"><div class="stack">
      <form data-form="say" class="panel"><label for="say">Type an order the way a customer says it</label><div class="row" style="flex-wrap:nowrap;margin-top:8px"><input id="say" value="2 chicken fried rice, a cheese kottu and 3 lime juice" autocomplete="off"><button class="b">Add</button></div></form>
      <div class="row">${['Mains', 'Kottu', 'Drinks', 'Desserts'].map(c => btn(c, 'cat', c, 'b o' + (c === cat ? ' on' : ''))).join('')}</div>
      <div class="menu">${MENU.filter(m => m.cat === cat).map(m => btn(`${m.name}<span>${canAdd(m.id) ? money(m.price) : 'Sold out'}</span>`, 'add', m.id, t.lines.some(l => l.id === m.id) ? 'has' : '', !canAdd(m.id))).join('')}</div></div>
    <section class="panel stack"><div class="row end"><h2>Table ${t.n}</h2><span class="soft">${state(t)}</span></div>
      <div>${t.lines.map(l => `<div class="line"><div>${item(l.id).name}<br><small>${money(item(l.id).price * l.q)}${l.sent ? `, ${l.sent} sent` : ''}</small></div><div class="q"><button type="button" data-do="less" data-v="${l.id}" aria-label="One less ${item(l.id).name}"${l.q <= l.sent ? ' disabled' : ''}>&minus;</button><b>${l.q}</b><button type="button" data-do="add" data-v="${l.id}" aria-label="One more ${item(l.id).name}"${canAdd(l.id) ? '' : ' disabled'}>+</button></div></div>`).join('') || '<p class="soft">No items yet. Tap a dish or type an order.</p>'}</div>
      ${tip ? `<div class="hint"><p>Suggest ${tip.name.toLowerCase()}? This order has no ${tip.cat === 'Drinks' ? 'drink' : 'dessert'}.</p>${btn('Add it', 'tip', tip.id, 'b o')}</div>` : ''}
      ${t.lines.length ? `<div><div class="line"><span class="soft">Service charge 10%</span><span>${money(subtotal(t) * .1)}</span></div><div class="line"><b>Total</b><b class="num a" style="font-size:25px">${money(total(t))}</b></div><div class="line"><span>Split between ${t.guests}<br><small>${money(Math.ceil(total(t) / t.guests))} each</small></span><div class="q"><button type="button" data-do="split" data-v="-1" aria-label="Fewer people">&minus;</button><button type="button" data-do="split" data-v="1" aria-label="More people">+</button></div></div></div>` : ''}
      ${btn('Send to kitchen', 'send', '', 'b', !open)}
      <div class="row">${['Card', 'Cash', 'QR'].map(p => btn(`Pay by ${p === 'QR' ? p : p.toLowerCase()}`, 'pay', p, 'b o', !t.lines.length || open > 0)).join('')}</div>${t.lines.length && open ? '<small>Send the order before taking payment.</small>' : ''}</section></div>`;
  } },
  kitchen: { name: 'Kitchen', html() {
    const live = tickets.filter(k => k.status !== 'Served');
    return `<div class="row end"><h2>Kitchen screen</h2>${btn('Simulate a rush', 'rush', '', 'b o')}</div><div class="cards">${live.map(k => `<section class="panel stack"><div class="row end"><h3>Table ${k.table}</h3><span class="num" data-clock="${k.no}">${clock(k)}</span></div><small>Ticket ${k.no}, due in about ${k.mins} min</small><div>${k.items.map(x => `<div class="line"><span>${item(x.id).name}</span><b class="a">${x.q}</b></div>`).join('')}</div><p>${k.status}</p>${btn({ New: 'Start cooking', Cooking: 'Mark ready', Ready: 'Served' }[k.status], 'step', k.no, 'b')}</section>`).join('') || '<p class="soft">No tickets waiting. Send an order, or simulate a rush.</p>'}</div>`;
  } },
  stock: { name: 'Stock', html: () => `<h2>Stock and buying</h2><div class="two"><section class="panel">${Object.entries(stock).map(([ing, s]) => `<div class="line" style="display:block"><div class="row end"><b>${ing}</b><span class="${s[0] < s[2] ? 'bad' : 'soft'}">${s[0]} of ${s[1]} portions${s[0] < s[2] ? ', low' : ''}</span></div><div style="margin-top:8px">${bar(s[0] / s[1] * 100, s[0] < s[2])}</div></div>`).join('')}</section>
    <section class="panel stack"><h3>Orders waiting for approval</h3>${buying.map(b => `<div class="line"><span>${b.ing}<br><small>${b.q} portions, ${b.from.toLowerCase()}</small></span>${btn('Approve', 'buy', b.ing, 'b')}</div>`).join('') || '<p class="soft">Nothing to approve. An order is drafted here when an ingredient runs low.</p>'}</section></div>` },
  reports: { name: 'Reports', html() {
    const sum = sales.hours.reduce((s, h) => s + h[1], 0), max = Math.max(...sales.hours.map(h => h[1]));
    const best = Object.entries(sales.sold).sort((a, b) => b[1] - a[1]).slice(0, 5);
    return `<h2>Today</h2><div class="cards"><section class="panel"><p class="soft">Sales</p><p class="num big a">${money(sum)}</p></section><section class="panel"><p class="soft">Bills paid</p><p class="num big">${sales.bills}</p></section><section class="panel"><p class="soft">Average bill</p><p class="num big">${money(sum / sales.bills)}</p></section></div>
    <div class="two"><section class="panel stack"><h3>Sales by hour, in thousands of rupees</h3><div class="hours">${sales.hours.map(h => `<div>${(h[1] / 1000).toFixed(1)}<i style="height:${h[1] / max * 130}px"></i>${h[0]}</div>`).join('')}</div></section><section class="panel"><h3>Best sellers</h3>${best.map(b => `<div class="line"><span>${b[0]}</span><b>${b[1]}</b></div>`).join('')}</section></div><div>${btn('Close the day', 'close_day', '', 'b')}</div>`;
  } },
};

const actions = {
  table: v => { table = +v; },
  cat: v => { cat = v; },
  add: v => { add(v); },
  tip: v => { add(v); app.auto('Suggestion added', ['The till looked at what the order was missing', `${item(v).name} added to table ${table}`]); },
  less: v => { const l = now().lines.find(x => x.id === v); if (l.q > l.sent && !--l.q) now().lines = now().lines.filter(x => x !== l); },
  split: v => { now().guests = Math.max(1, Math.min(12, now().guests + +v)); },
  say() {
    const found = understand($('#say')?.value || '2 chicken fried rice, a cheese kottu and 3 lime juice');
    app.auto('Order understood', found.length ? found.map(([id, q]) => { const n = add(id, q); return n === q ? `${q} x ${item(id).name}` : `${n} of ${q} x ${item(id).name} added, not enough stock for the rest`; }) : ['No dish on the menu matched. Try "2 chicken kottu and a tea"']);
  },
  send: () => sendOrder(now()),
  step(v) {
    const k = tickets.find(x => (v === 'table3' ? x.table === 3 : x.no == v) && x.status !== 'Served');
    if (!k) return;
    const i = ['New', 'Cooking', 'Ready', 'Served'].indexOf(k.status);
    k.status = ['Cooking', 'Ready', 'Served'][i];
    app.auto(`Table ${k.table}: ${k.status.toLowerCase()}`, [['Table status stays in kitchen until the food is ready', `Cooking started after ${clock(k)}`], ['Waiter alerted to collect the food', `Table ${k.table} now shows food ready`], ['Ticket cleared from the kitchen screen', 'Bill is ready to pay']][i]);
  },
  rush() {
    const free = tables.filter(t => !t.lines.length).slice(0, 3), keep = table;
    if (!free.length) return app.auto('Every table is busy', ['Take a payment to free a table']);
    [['cfr', 'lim'], ['ckk', 'fal'], ['noo', 'tea']].slice(0, free.length).forEach((ids, i) => { table = free[i].n; ids.forEach(id => add(id, 2)); sendOrder(free[i]); });
    table = keep;
  },
  buy(v) { const b = buying.find(x => x.ing === v); stock[v][0] += b.q; buying = buying.filter(x => x !== b); app.auto(`${v} approved`, [`Order sent to the ${b.from.toLowerCase()}`, 'Delivery received (instant in this demo)', 'Stock level updated, and sold out dishes return to the menu']); },
  pay(v) {
    const t = now(), sum = total(t), lines = t.lines;
    sales.hours.at(-1)[1] += sum; sales.bills++; sales.pay[v]++;
    lines.forEach(l => { const n = item(l.id).name; sales.sold[n] = (sales.sold[n] || 0) + l.q; });
    app.dialog(`<h2>Payment complete</h2><p class="soft">Tamarind Table, table ${t.n}, paid by ${v === 'QR' ? v : v.toLowerCase()}</p><div style="margin-top:14px">${lines.map(l => `<div class="line"><span>${l.q} x ${item(l.id).name}</span><span>${money(item(l.id).price * l.q)}</span></div>`).join('')}<div class="line"><span>Service charge</span><span>${money(sum / 11)}</span></div><div class="line"><b>Total</b><b class="a">${money(sum)}</b></div></div>`);
    tickets.filter(k => k.table === t.n).forEach(k => { k.status = 'Served'; });
    Object.assign(t, { lines: [], guests: 2 });
    app.auto(`Table ${t.n} paid`, ['Receipt created', `${money(sum)} added to today's sales`, 'Best sellers updated', `Table ${t.n} is free for the next guests`]);
  },
  close_day() {
    const sum = sales.hours.reduce((s, h) => s + h[1], 0), open = tables.filter(t => t.lines.length).length, low = buying.length;
    app.dialog(`<h2>End of day summary</h2><div style="margin-top:14px"><div class="line"><span>Sales</span><b class="a">${money(sum)}</b></div>${Object.entries(sales.pay).map(p => `<div class="line"><span>${p[0]} payments</span><b>${p[1]}</b></div>`).join('')}<div class="line"><span>Tables still open</span><b>${open}</b></div><div class="line"><span>Stock orders to approve</span><b>${low}</b></div></div>`);
    app.auto('Day summary prepared', ['Card, cash and QR payments counted', open ? `${open} open table${open > 1 ? 's' : ''} flagged for the manager` : 'All tables are closed', 'Summary ready for the owner']);
  },
};
table = 2; add('bir', 2); add('lim', 2);
tickets.push({ no: ticketNo, table: 2, items: [{ id: 'bir', q: 2 }, { id: 'lim', q: 2 }], status: 'Cooking', at: Date.now() - 254000, mins: 14 });
now().lines.forEach(l => { l.sent = l.q; });
table = 6; add('cfr', 2); add('chk');
app.start({ views, actions, intro: 'Add dishes, send them to the kitchen and take payment. Each step shows here.',
  tour: [['view', 'order'], ['table', 3], ['say'], ['tip', 'wat'], ['send'], ['view', 'kitchen'], ['rush'], ['step', 'table3'], ['step', 'table3'], ['step', 'table3'], ['view', 'stock'], ['view', 'order'], ['table', 3], ['pay', 'Card'], ['close'], ['view', 'reports'], ['close_day']] });
