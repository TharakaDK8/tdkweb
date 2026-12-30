// Shared shell for the demo apps: views, actions, the automation panel and
// "Watch it run". Everything stays in the page; nothing is sent or saved.
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const money = n => 'Rs. ' + Math.round(n).toLocaleString('en-US');
const btn = (label, action, value = '', cls = '', off = false) =>
  `<button type="button" class="${cls}" data-do="${action}" data-v="${esc(value)}"${off ? ' disabled' : ''}>${label}</button>`;
const bar = (pct, low) => `<div class="bar"><i class="${low ? 'low' : ''}" style="width:${Math.max(0, Math.min(100, pct))}%"></i></div>`;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

const app = {
  start({ views, actions, tour, intro }) {
    Object.assign(this, { views, tour });
    this.actions = { view: v => { this.view = v; }, close: () => $('#dlg').close(), ...actions };
    const hash = location.hash.slice(1);
    this.view = views[hash] ? hash : Object.keys(views)[0];
    document.addEventListener('click', e => {
      const b = e.target.closest('[data-do]');
      if (!b) return;
      if (e.isTrusted) this.stop();
      this.run(b.dataset.do, b.dataset.v);
    });
    document.addEventListener('input', e => {
      if (!e.target.dataset.in) return;
      if (e.isTrusted) this.stop();
      this.actions[e.target.dataset.in](e.target.value);
      this.live();
    });
    document.addEventListener('submit', e => { e.preventDefault(); this.stop(); this.run(e.target.dataset.form); });
    $('#watch').onclick = () => this.timer ? this.stop() : this.play();
    $('#reset').onclick = () => { history.replaceState(null, '', location.pathname); location.reload(); };
    $('#sheet').onclick = () => $('#sheet').setAttribute('aria-expanded', $('#rail').classList.toggle('open'));
    this.draw();
    this.auto('Ready', [intro]);
  },
  run(name, value) { this.actions[name](value); this.draw(); },
  draw() {
    const el = document.activeElement, key = el?.dataset?.do && [el.dataset.do, el.dataset.v];
    $('#tabs').innerHTML = Object.entries(this.views).map(([id, v]) =>
      `<button type="button" data-do="view" data-v="${id}"${id === this.view ? ' aria-current="page"' : ''}>${v.name}</button>`).join('');
    $('#view').innerHTML = this.views[this.view].html();
    if (key) [...document.querySelectorAll('[data-do]')].find(b => b.dataset.do === key[0] && b.dataset.v === key[1])?.focus({ preventScroll: true });
  },
  // Refresh only the results while someone drags a slider or types
  live() {
    const t = document.createElement('template');
    t.innerHTML = this.views[this.view].html();
    t.content.querySelectorAll('[data-live]').forEach(n => { const now = $('#' + n.id); if (now) now.innerHTML = n.innerHTML; });
  },
  auto(title, steps) {
    const li = document.createElement('li');
    li.innerHTML = `<b>${esc(title)}</b><ol>${steps.map(s => `<li class="hide">${esc(s)}</li>`).join('')}</ol>`;
    $('#runs').prepend(li);
    while ($('#runs').children.length > 10) $('#runs').lastChild.remove();
    [...li.querySelectorAll('li')].forEach((s, i) => setTimeout(() => {
      s.classList.remove('hide');
      $('#latest').textContent = s.textContent;
    }, calm ? 0 : i * 450));
  },
  dialog(html) { $('#dlgbody').innerHTML = html; if (!$('#dlg').open) $('#dlg').showModal(); },
  play() {
    let i = 0;
    $('#watch').textContent = 'Stop';
    const next = () => {
      if (i >= this.tour.length) return this.stop();
      const [name, value] = this.tour[i++];
      this.run(name, value);
      this.timer = setTimeout(next, 2300);
    };
    this.timer = setTimeout(next, 100);
  },
  stop() { clearTimeout(this.timer); this.timer = null; $('#watch').textContent = 'Watch it run'; },
};
