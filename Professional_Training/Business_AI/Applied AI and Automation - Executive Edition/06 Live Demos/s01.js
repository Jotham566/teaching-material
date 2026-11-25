/* Session 1: seeing. Data: DATA.s01 (made by Build/site_data/make_s01.py: the 1,797 scikit-learn digits and the split of demo_runs/s01/digits_run.py). */
const S1 = {
  net: null, acc: null,                     /* the network trained in this visit to the page, shared by demos 2 and 3 */
  X: null,
  load() {                                  /* decode the pixel string once: ink 0..16 divided by 16, as in the recorded script */
    if (S1.X) return;
    const D = DATA.s01, n = D.y.length; S1.X = new Float64Array(n * 64); S1.y = new Uint8Array(n);
    for (let i = 0; i < n * 64; i++) S1.X[i] = parseInt(D.px[i], 36) / 16;
    for (let i = 0; i < n; i++) S1.y[i] = +D.y[i];
  },
  ink(i) { const a = []; for (let j = 0; j < 64; j++) a.push(parseInt(DATA.s01.px[i * 64 + j], 36)); return a; },
  /* a network with 64 inputs, 16 hidden neurons (ReLU) and 10 outputs: 1,210 parameters, random start */
  newNet(rand) {
    const u = (n, b) => Float64Array.from({ length: n }, () => (2 * rand() - 1) * b);
    const p = { W1: u(1024, Math.sqrt(6 / 80)), b1: u(16, Math.sqrt(6 / 80)), W2: u(160, Math.sqrt(6 / 26)), b2: u(10, Math.sqrt(6 / 26)), t: 0, m: {}, v: {} };
    for (const k of ['W1', 'b1', 'W2', 'b2']) { p.m[k] = new Float64Array(p[k].length); p.v[k] = new Float64Array(p[k].length); }
    return p;
  },
  /* forward pass for one image x (64 numbers, offset o): hidden activations h and output shares s (they add to 1) */
  forward(p, x, o, h, s) {
    for (let k = 0; k < 16; k++) { let z = p.b1[k]; const r = k * 64; for (let j = 0; j < 64; j++) z += p.W1[r + j] * x[o + j]; h[k] = z > 0 ? z : 0; }
    let mx = -Infinity;
    for (let c = 0; c < 10; c++) { let z = p.b2[c]; const r = c * 16; for (let k = 0; k < 16; k++) z += p.W2[r + k] * h[k]; s[c] = z; if (z > mx) mx = z; }
    let sum = 0; for (let c = 0; c < 10; c++) { s[c] = Math.exp(s[c] - mx); sum += s[c]; }
    let best = 0; for (let c = 0; c < 10; c++) { s[c] /= sum; if (s[c] > s[best]) best = c; }
    return best;
  },
  /* one epoch: one full pass over the training images in batches of 200; predict, measure the loss, adjust every weight (gradient descent, Adam variant, as in the recorded script) */
  epoch(p, idx, rand) {
    const X = S1.X, y = S1.y, h = new Float64Array(16), s = new Float64Array(10), dh = new Float64Array(16);
    for (let i = idx.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); const t = idx[i]; idx[i] = idx[j]; idx[j] = t; }
    const g = { W1: new Float64Array(1024), b1: new Float64Array(16), W2: new Float64Array(160), b2: new Float64Array(10) };
    for (let a = 0; a < idx.length; a += 200) {
      const z = Math.min(idx.length, a + 200), m = z - a;
      for (const k in g) g[k].fill(0);
      for (let q = a; q < z; q++) {
        const o = idx[q] * 64; S1.forward(p, X, o, h, s);
        dh.fill(0);
        for (let c = 0; c < 10; c++) { const d = s[c] - (c === y[idx[q]] ? 1 : 0); g.b2[c] += d; const r = c * 16; for (let k = 0; k < 16; k++) { g.W2[r + k] += d * h[k]; dh[k] += d * p.W2[r + k]; } }
        for (let k = 0; k < 16; k++) if (h[k] > 0) { const d = dh[k]; g.b1[k] += d; const r = k * 64; for (let j = 0; j < 64; j++) g.W1[r + j] += d * X[o + j]; }
      }
      p.t++;
      const lr = 0.001 * Math.sqrt(1 - Math.pow(0.999, p.t)) / (1 - Math.pow(0.9, p.t));
      for (const k in g) {
        const G = g[k], P = p[k], M = p.m[k], V = p.v[k], decay = (k[0] === 'W') ? 0.0001 : 0;
        for (let i = 0; i < G.length; i++) { const gr = (G[i] + decay * P[i]) / m; M[i] = 0.9 * M[i] + 0.1 * gr; V[i] = 0.999 * V[i] + 0.001 * gr * gr; P[i] -= lr * M[i] / (Math.sqrt(V[i]) + 1e-8); }
      }
    }
  },
  /* accuracy on a list of images; also returns the mistakes as [dataset index, said, was] */
  score(p, idx) {
    const h = new Float64Array(16), s = new Float64Array(10), wrong = []; let ok = 0;
    for (const i of idx) { const said = S1.forward(p, S1.X, i * 64, h, s); if (said === S1.y[i]) ok++; else wrong.push([i, said, S1.y[i]]); }
    return { right: ok, n: idx.length, acc: ok / idx.length, wrong };
  },
  /* train in small chunks so the page stays responsive. onTick(epoch, testScore), onDone(net, testScore), alive() false stops */
  train(o) {
    S1.load();
    const D = DATA.s01, rand = Math.random, p = S1.newNet(rand), idx = D.train.slice(), total = o.epochs || 200;
    let e = 0;
    const tick = () => {
      if (o.alive && !o.alive()) return;
      for (let c = 0; c < (o.chunk || 1) && e < total; c++) { S1.epoch(p, idx, rand); e++; }
      const sc = S1.score(p, D.test);
      o.onTick && o.onTick(e, sc);
      if (e < total) setTimeout(tick, 20); else { S1.net = p; S1.acc = sc; o.onDone && o.onDone(p, sc); }
    };
    setTimeout(tick, 20);
  },
  grey(v) { const g = Math.round(255 - 255 * v / 16); return `rgb(${g},${g},${g})`; },
  /* a small picture of 64 ink values */
  pic(vals, size) {
    const c = size / 8, svg = K.el('svg', { viewBox: `0 0 ${size} ${size}`, width: size, height: size, style: 'border:1px solid #CFCFCF' });
    vals.forEach((v, i) => svg.append(K.el('rect', { x: (i % 8) * c, y: Math.floor(i / 8) * c, width: c + 0.5, height: c + 0.5, fill: S1.grey(v) })));
    return svg;
  }
};

DEMOS[1] = {
  title: 'Seeing: pixels, features and neurons',
  demos: [
    {
      title: 'A picture is numbers',
      intro: 'On the right is a handwritten 3. On the left is what the computer receives: 64 numbers, one for each square, from 0 (white) to 16 (darkest ink). Click any square to add ink, and watch both sides change.',
      build(box) {
        const D = DATA.s01; let cur = D.three, orig = S1.ink(cur), v = orig.slice();
        const numG = K.el('div', { style: 'display:grid;grid-template-columns:repeat(8,3.1rem);gap:2px' }), picG = K.el('div', { style: 'display:grid;grid-template-columns:repeat(8,3.1rem);gap:0;border:1px solid #CFCFCF;width:max-content' });
        const info = K.el('p', {}), cells = [];
        const paint = () => {
          let changed = 0;
          v.forEach((x, i) => {
            const diff = x !== orig[i]; if (diff) changed++;
            cells[i].n.textContent = x; cells[i].n.style.background = diff ? '#FBF3CF' : (x ? '#FFFFFF' : '#F1F1F1'); cells[i].n.style.color = x ? '#111111' : '#666666'; cells[i].n.style.borderColor = diff ? '#E0BE36' : '#CFCFCF';
            cells[i].p.style.background = S1.grey(x);
          });
          K.clear(info).append('The picture is ', K.el('b', {}, '8 × 8 = 64 numbers'), '. Total ink: ', K.el('b', {}, K.n(v.reduce((a, b) => a + b, 0))), '. Squares you changed: ', K.el('b', {}, changed), '.');
        };
        const bump = i => { v[i] = v[i] >= 16 ? 0 : Math.min(16, v[i] + 4); paint(); };
        for (let i = 0; i < 64; i++) {
          const n = K.el('div', { style: 'height:3.1rem;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:1.15rem;border:2px solid #CFCFCF;cursor:pointer;user-select:none', onclick: () => bump(i) });
          const p = K.el('div', { style: 'height:3.1rem;cursor:pointer', onclick: () => bump(i) });
          cells.push({ n, p }); numG.append(n); picG.append(p);
        }
        const show = i => { cur = i; orig = S1.ink(i); v = orig.slice(); paint(); };
        box.append(K.el('div', { class: 'row' },
          K.el('div', { class: 'card' }, K.el('h3', {}, 'What the computer receives'), numG),
          K.el('div', { class: 'card' }, K.el('h3', {}, 'What we see'), picG)),
          info,
          K.button('Put the 3 back', () => show(D.three)),
          K.button('Show another digit', () => show(Math.floor(Math.random() * D.y.length)), true),
          K.say('Ask the room: where is the 3 in the numbers on the left? The computer never sees a 3. It sees 64 numbers. Each click adds 4 to one number; after 16 it goes back to 0.'),
          K.note('A real image: number 918 of the 1,797 handwritten digits that come with scikit-learn, the same 3 as on the slides. A square of the picture is a pixel.'));
        paint();
      }
    },
    {
      title: 'Watch a network learn',
      intro: 'A network with 64 inputs, a hidden layer of 16 neurons and 10 outputs starts with random weights. It trains on 1,347 handwritten digits. After every epoch we test it on 450 digits it never trains on.',
      build(box) {
        const D = DATA.s01, R = D.recorded, out = K.el('div'), gal = K.el('div'); let curve = [], busy = false;
        const W = 760, Ht = 400, L = 70, Rm = 20, T = 20, B = 56, X = e => L + (W - L - Rm) * e / 200, Y = a => T + (Ht - T - B) * (1 - a);
        const draw = (e, sc, done) => {
          const svg = K.el('svg', { viewBox: `0 0 ${W} ${Ht}`, width: '100%', style: `max-width:${W}px` });
          for (let a = 0; a <= 1.001; a += 0.25) svg.append(K.el('line', { x1: L, x2: W - Rm, y1: Y(a), y2: Y(a), stroke: '#F1F1F1' }), K.el('text', { x: L - 8, y: Y(a) + 6, 'text-anchor': 'end', 'font-size': 16 }, K.pct(a)));
          for (let x = 0; x <= 200; x += 50) svg.append(K.el('text', { x: X(x), y: Ht - B + 24, 'text-anchor': 'middle', 'font-size': 16 }, x));
          svg.append(K.el('line', { x1: L, x2: W - Rm, y1: Y(0), y2: Y(0), stroke: '#111111' }),
            K.el('line', { x1: L, x2: W - Rm, y1: Y(0.1), y2: Y(0.1), stroke: '#666666', 'stroke-dasharray': '6 6' }), K.el('text', { x: W - Rm - 4, y: Y(0.1) - 6, 'text-anchor': 'end', 'font-size': 16 }, 'guessing: about 10%'),
            K.el('text', { x: (L + W - Rm) / 2, y: Ht - 6, 'text-anchor': 'middle', 'font-size': 17 }, 'Epochs (full passes over the 1,347 training images)'));
          R.curve.forEach(([ep, a]) => svg.append(K.el('circle', { cx: X(ep), cy: Y(a), r: 7, fill: '#E0BE36', stroke: '#111111' })));
          if (curve.length) svg.append(K.el('polyline', { points: curve.map(([ep, a]) => X(ep) + ',' + Y(a)).join(' '), fill: 'none', stroke: '#AE2525', 'stroke-width': 4 }));
          K.clear(out).append(K.el('div', { class: 'row' },
            K.el('div', { class: 'col', style: 'flex:2 1 30rem' }, svg, K.el('p', { class: 'label' }, 'The red line is this run, live. The gold dots are the recorded run of ' + R.date + ' shown on the slides.')),
            K.el('div', { class: 'col' }, K.el('div', { class: 'stats' },
              K.stat('Epoch', e + ' of 200'),
              K.stat('Right on the 450 unseen test images', sc ? K.pct(sc.acc, 1) : 'not trained', sc && sc.acc > 0.9 ? 'green' : ''),
              K.stat('Right, wrong', sc ? sc.right + ', ' + (sc.n - sc.right) : '0, 0')),
              K.el('p', { class: 'label' }, 'This is a fresh run from a new random start, so the numbers differ a little each time. The slide shows the recorded run of ' + R.date + ': ' + R.right + ' of 450 right, ' + K.pct(R.acc, 1) + '.'))));
          K.clear(gal);
          if (done && sc) {
            gal.append(K.el('h3', {}, sc.wrong.length ? 'The ' + sc.wrong.length + ' mistakes of this run' : 'No mistakes in this run'),
              K.el('div', { style: 'display:flex;flex-wrap:wrap;gap:1rem' }, sc.wrong.map(([i, said, was]) => K.el('div', { style: 'text-align:center' }, S1.pic(S1.ink(i), 104),
                K.el('div', {}, 'said ', K.el('b', { style: 'color:#AE2525' }, said), ', was ', K.el('b', {}, was))))),
              K.say('Ask the room: which of these would a person also get wrong? Point out that the network never says "I do not know".'));
          }
        };
        const go = K.button('Train the network', () => {
          if (busy) return; busy = true; go.disabled = true; curve = [];
          S1.train({ alive: () => box.isConnected, onTick: (e, sc) => { curve.push([e, sc.acc]); draw(e, sc, false); },
            onDone: (p, sc) => { busy = false; go.disabled = false; go.textContent = 'Train again from a new random start'; draw(200, sc, true); } });
        });
        box.append(go, out, gal,
          K.say('Ask the room before you press: what share will it get right after one epoch, when it has seen every training image once? Guessing among ten digits gives about 10%.'),
          K.note('The 1,797 handwritten digits that come with scikit-learn, split exactly as in the recorded script digits_run.py: 1,347 to train, 450 held back. The training runs in your browser: 1,210 parameters, each adjusted by gradient descent.'));
        if (S1.net && S1.acc) { go.textContent = 'Train again from a new random start'; draw(200, S1.acc, true); } else draw(0, null, false);
      }
    },
    {
      title: 'Draw a digit',
      intro: 'Draw a digit in the 8 by 8 grid with the mouse. The network you trained reads the 64 numbers and gives ten scores, one for each digit. The scores add to 100%: the highest is the answer.',
      build(box) {
        const D = DATA.s01, v = new Array(64).fill(0), cells = [], bars = K.el('div'), gate = K.el('div');
        let down = false, rub = false;
        const grid = K.el('div', { style: 'display:grid;grid-template-columns:repeat(8,3rem);border:2px solid #111111;width:max-content;user-select:none;cursor:crosshair' });
        const read = () => {
          K.clear(bars);
          if (!S1.net) { bars.append(K.el('p', { class: 'label' }, 'Train the network first.')); return; }
          const x = Float64Array.from(v, a => a / 16), h = new Float64Array(16), s = new Float64Array(10), ink = v.reduce((a, b) => a + b, 0);
          const best = S1.forward(S1.net, x, 0, h, s);
          bars.append(K.el('div', { class: 'stats' }, K.stat('The network says', ink ? String(best) : 'nothing drawn', 'red'), K.stat('Its score for that digit', ink ? K.pct(s[best]) : 'none')),
            K.bars(Array.from(s, (p, c) => ({ label: 'Digit ' + c, value: ink ? p : 0, text: ink ? K.pct(p) : '', colour: c === best && ink ? '#AE2525' : '#666666' })), { max: 1, labelWidth: 110, width: 620 }),
            K.el('p', { class: 'label' }, 'Hidden neurons that fired for this picture: ' + (ink ? Array.from(h).filter(a => a > 0).length : 0) + ' of 16.'));
        };
        const set = (i, x) => { v[i] = x; cells[i].style.background = S1.grey(x); };
        const dab = i => { set(i, rub ? 0 : 16); read(); };
        for (let i = 0; i < 64; i++) {
          const c = K.el('div', { style: 'height:3rem;border:1px solid #F1F1F1;background:#fff', onmousedown: ev => { ev.preventDefault(); down = true; dab(i); }, onmouseenter: () => { if (down) dab(i); } });
          cells.push(c); grid.append(c);
        }
        const up = () => { down = false; if (!box.isConnected) window.removeEventListener('mouseup', up); };
        window.addEventListener('mouseup', up);
        const load = a => { a.forEach((x, i) => set(i, x)); read(); };
        const rubBox = K.el('input', { type: 'checkbox', onchange: ev => { rub = ev.target.checked; } });
        const ready = () => { K.clear(gate); read(); };
        if (!S1.net) {
          const msg = K.el('span', { class: 'label' }, ' No network has been trained in this visit yet.');
          const b = K.button('Train the network now (a few seconds)', () => { b.disabled = true;
            S1.train({ chunk: 5, alive: () => box.isConnected, onTick: (e, sc) => { msg.textContent = ' Epoch ' + e + ' of 200: ' + K.pct(sc.acc, 1) + ' right on the 450 test images.'; }, onDone: ready }); });
          gate.append(b, msg);
        }
        box.append(gate, K.el('div', { class: 'row' },
          K.el('div', {}, grid,
            K.el('div', { style: 'margin-top:.6rem' }, K.button('Clear', () => load(new Array(64).fill(0))), K.button('Load the handwritten 3', () => load(S1.ink(D.three)), true),
              K.button('Move it one square to the right', () => { const n = v.map((x, i) => (i % 8 === 0 ? 0 : v[i - 1])); load(n); }, true)),
            K.el('label', { style: 'display:block;margin-top:.4rem' }, rubBox, ' Erase instead of drawing')),
          K.el('div', { class: 'col' }, bars)),
          K.say('Ask the room: load the handwritten 3, then move it one square to the right, and again. Does the network still read a 3? A person would still read it. It learned pixel patterns in fixed places.'),
          K.note('This is live: the network trained in this visit to the page reads your drawing. It learned from tidy research digits with soft grey edges, so a bold mouse drawing can mislead it. On the slides, moving all 450 test digits one pixel to the right cut the recorded network from 97% to 46%.'));
        read();
      }
    }
  ]
};
