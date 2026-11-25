/* Shared helpers for the live demo pages. No libraries, works from a double-clicked file. */
window.DATA = window.DATA || {};
window.DEMOS = window.DEMOS || {};
const K = {
  /* K.el('div', {class:'card', onclick:fn}, child, 'text', ...) */
  el(tag, attrs, ...kids) {
    const e = document.createElementNS(K._svgTags.has(tag) ? 'http://www.w3.org/2000/svg' : 'http://www.w3.org/1999/xhtml', tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (k.startsWith('on') && typeof v === 'function') e.addEventListener(k.slice(2), v);
      else if (k === 'html') e.innerHTML = v;
      else if (v !== false && v != null) e.setAttribute(k, v);
    }
    for (const c of kids.flat()) if (c != null && c !== false) e.append(c.nodeType ? c : document.createTextNode(String(c)));
    return e;
  },
  _svgTags: new Set(['svg', 'g', 'rect', 'circle', 'line', 'path', 'text', 'polyline', 'polygon']),
  clear(e) { while (e.firstChild) e.removeChild(e.firstChild); return e; },
  /* number formats */
  n(x, d = 0) { return Number(x).toLocaleString('en-GB', { minimumFractionDigits: d, maximumFractionDigits: d }); },
  ugx(x) { return 'UGX ' + K.n(Math.round(x)); },
  pct(x, d = 0) { return isFinite(x) ? K.n(100 * x, d) + '%' : 'none'; },
  /* K.slider({label, min, max, step, value, fmt, oninput}) returns {el, get(), set(v)} */
  slider(o) {
    const out = K.el('output', {}, (o.fmt || String)(o.value));
    const inp = K.el('input', { type: 'range', min: o.min, max: o.max, step: o.step || 1, value: o.value });
    inp.addEventListener('input', () => { out.textContent = (o.fmt || String)(+inp.value); o.oninput && o.oninput(+inp.value); });
    return { el: K.el('div', { class: 'ctl' }, K.el('label', {}, o.label, out), inp), get: () => +inp.value,
      set(v) { inp.value = v; out.textContent = (o.fmt || String)(+inp.value); } };
  },
  /* K.number({label, value, step, min, oninput}) a labelled number box */
  number(o) {
    const inp = K.el('input', { type: 'number', value: o.value, step: o.step || 1, min: o.min });
    inp.addEventListener('input', () => o.oninput && o.oninput(+inp.value));
    return { el: K.el('div', { class: 'ctl' }, K.el('label', {}, o.label), inp), get: () => +inp.value, set(v) { inp.value = v; } };
  },
  button(text, onclick, quiet) { return K.el('button', { class: 'go' + (quiet ? ' quiet' : ''), onclick }, text); },
  /* K.stat('Recall', '42%', 'red') one big number with a label */
  stat(label, value, colour) { return K.el('div', { class: 'stat' }, K.el('div', { class: 'label' }, label), K.el('div', { class: 'big ' + (colour || '') }, value)); },
  /* K.table(['A','B'], [[1,2],[3,4]], {num:[1], hit:rowIndex}) */
  table(head, rows, o = {}) {
    const num = new Set(o.num || []);
    const cell = (t, c, i) => K.el(t, { class: num.has(i) ? 'num' : null }, c);
    return K.el('table', {}, K.el('thead', {}, K.el('tr', {}, head.map((h, i) => cell('th', h, i)))),
      K.el('tbody', {}, rows.map((r, ri) => K.el('tr', { class: (o.hit === ri || (o.hits && o.hits.includes(ri))) ? 'hit' : null }, r.map((c, i) => cell('td', c, i))))));
  },
  /* K.bars([{label, value, colour, text}], {max, width}) horizontal bar chart as SVG */
  bars(items, o = {}) {
    const W = o.width || 720, lh = 38, lw = o.labelWidth || 200, max = o.max || Math.max(...items.map(i => i.value), 1e-9);
    const svg = K.el('svg', { viewBox: `0 0 ${W} ${items.length * lh + 6}`, width: '100%', style: `max-width:${W}px` });
    items.forEach((it, i) => {
      const w = Math.max(1, (W - lw - 110) * it.value / max), y = i * lh + 4;
      svg.append(K.el('text', { x: lw - 10, y: y + 22, 'text-anchor': 'end', 'font-size': 18 }, it.label),
        K.el('rect', { x: lw, y, width: w, height: lh - 10, fill: it.colour || '#AE2525', rx: 3 }),
        K.el('text', { x: lw + w + 8, y: y + 22, 'font-size': 18, 'font-weight': 700 }, it.text != null ? it.text : it.value));
    });
    return svg;
  },
  say(text) { return K.el('div', { class: 'say' }, text); },
  note(text) { return K.el('div', { class: 'note' }, text); },
  /* seeded random numbers, so a demo can be repeated: const r = K.rng(1); r() gives 0..1 */
  rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; },
  /* page shell: session tabs, then one sub-tab per demo */
  start() {
    const tabs = document.getElementById('tabs'), main = document.getElementById('main');
    const nums = Object.keys(DEMOS).map(Number).sort((a, b) => a - b);
    const show = (n, di) => {
      const S = DEMOS[n]; if (!S) return;
      location.hash = 's' + n + (di ? '-' + (di + 1) : '');
      [...tabs.children].forEach(b => b.classList.toggle('on', +b.dataset.n === n));
      K.clear(main);
      main.append(K.el('h1', {}, 'Session ' + n + ': ' + S.title));
      const sub = K.el('div', { class: 'subtabs' }), box = K.el('div', { class: 'demo' });
      S.demos.forEach((d, i) => sub.append(K.el('button', { class: i === (di || 0) ? 'on' : null, onclick: () => show(n, i) }, (i + 1) + '. ' + d.title)));
      if (S.demos.length > 1) main.append(sub);
      const d = S.demos[di || 0];
      box.append(K.el('h2', {}, d.title), K.el('p', { class: 'intro' }, d.intro || ''));
      main.append(box);
      try { d.build(box); } catch (e) { box.append(K.el('p', { class: 'note' }, 'This demo could not start: ' + e.message)); console.error(e); }
      window.scrollTo(0, 0);
    };
    nums.forEach(n => tabs.append(K.el('button', { 'data-n': n, onclick: () => show(n, 0) }, 'S' + n)));
    const m = /^#s(\d+)(?:-(\d+))?$/.exec(location.hash);
    show(m && DEMOS[+m[1]] ? +m[1] : nums[0], m && m[2] ? +m[2] - 1 : 0);
  }
};
