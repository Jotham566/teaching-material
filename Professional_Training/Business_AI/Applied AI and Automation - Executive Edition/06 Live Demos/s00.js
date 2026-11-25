/* Session 0: the map of AI and machine learning. Data: DATA.s00 (made by Build/site_data/make_s00.py; a made-up table of houses). */
DEMOS[0] = {
  title: 'How a machine learns',
  demos: [
    {
      title: 'Fit a line to house prices',
      intro: 'Each dot is one of twelve houses, with floor area along the bottom and sale price up the side. The model is one line: price = weight × floor area + bias. Move the weight and the bias to make the errors small, then let the machine do it.',
      build(box) {
        const D = DATA.s00, H = D.houses, n = H.length, out = K.el('div');
        const W = 760, Ht = 470, L = 80, R = 20, T = 20, B = 60, x0 = 40, x1 = 210, y0 = 0, y1 = 600;
        const X = v => L + (W - L - R) * (v - x0) / (x1 - x0), Y = v => T + (Ht - T - B) * (1 - (v - y0) / (y1 - y0));
        const start = { w: 0.5, b: 150 };
        let w = start.w, b = start.b, steps = 0, timer = null;
        const measure = (w, b) => { let se = 0, ae = 0; H.forEach(([a, p]) => { const e = p - (w * a + b); se += e * e; ae += Math.abs(e); }); return { mse: se / n, mae: ae / n }; };
        const draw = () => {
          const m = measure(w, b);
          const svg = K.el('svg', { viewBox: `0 0 ${W} ${Ht}`, width: '100%', style: `max-width:${W}px` });
          for (let p = 0; p <= 600; p += 100) svg.append(K.el('line', { x1: L, x2: W - R, y1: Y(p), y2: Y(p), stroke: '#F1F1F1' }), K.el('text', { x: L - 8, y: Y(p) + 6, 'text-anchor': 'end', 'font-size': 16 }, p));
          for (let a = 50; a <= 200; a += 50) svg.append(K.el('text', { x: X(a), y: Ht - B + 24, 'text-anchor': 'middle', 'font-size': 16 }, a));
          svg.append(K.el('line', { x1: L, x2: W - R, y1: Y(0), y2: Y(0), stroke: '#111111' }), K.el('line', { x1: L, x2: L, y1: T, y2: Y(0), stroke: '#111111' }),
            K.el('text', { x: (L + W - R) / 2, y: Ht - 8, 'text-anchor': 'middle', 'font-size': 17 }, 'Floor area (square metres)'),
            K.el('text', { x: 18, y: (T + Ht - B) / 2, 'text-anchor': 'middle', 'font-size': 17, transform: `rotate(-90 18 ${(T + Ht - B) / 2})` }, 'Price (UGX millions)'));
          const clampY = v => Math.max(T, Math.min(Y(0), Y(v)));
          H.forEach(([a, p]) => svg.append(K.el('line', { x1: X(a), x2: X(a), y1: Y(p), y2: clampY(w * a + b), stroke: '#E0BE36', 'stroke-width': 5 })));
          /* the line, cut to the plot area */
          const pts = []; for (let a = x0; a <= x1; a += 1) { const p = w * a + b; if (p >= y0 && p <= y1) pts.push(X(a) + ',' + Y(p)); }
          if (pts.length > 1) svg.append(K.el('polyline', { points: pts.join(' '), fill: 'none', stroke: '#AE2525', 'stroke-width': 4 }));
          H.forEach(([a, p]) => svg.append(K.el('circle', { cx: X(a), cy: Y(p), r: 7, fill: '#111111' })));
          K.clear(out).append(K.el('div', { class: 'row' },
            K.el('div', { class: 'col', style: 'flex:2 1 30rem' }, svg, K.el('p', { class: 'label' }, 'The black dots are the houses, the red line is the model, and the gold bars are the errors: actual price minus predicted price.')),
            K.el('div', { class: 'col' },
              K.el('div', { class: 'stats' },
                K.stat('Mean absolute error: the average size of the errors', 'UGX ' + K.n(m.mae, 1) + ' million', m.mae < 20 ? 'green' : 'red'),
                K.stat('Loss: mean squared error', K.n(m.mse)),
                K.stat('Steps the machine has taken', K.n(steps))),
              K.el('p', {}, 'The model now: price = ', K.el('b', {}, K.n(w, 2)), ' × floor area + ', K.el('b', {}, K.n(b, 0)), ' (UGX millions).'),
              K.el('p', { class: 'label' }, 'For the mean absolute error, ignore the sign of each error, add the errors and divide by 12. Nothing is squared. The loss squares each error first, so large errors count for more. The machine works on the loss.'))));
        };
        const stop = () => { if (timer) { clearTimeout(timer); timer = null; } go.disabled = false; };
        const sw = K.slider({ label: 'Weight: UGX millions for each square metre', min: 0, max: 4, step: 0.05, value: w, fmt: v => v.toFixed(2), oninput: v => { stop(); w = v; steps = 0; draw(); } });
        const sb = K.slider({ label: 'Bias: the base price, UGX millions', min: 0, max: 200, step: 5, value: b, fmt: v => String(v), oninput: v => { stop(); b = v; steps = 0; draw(); } });
        /* gradient descent on the mean squared error. Floor area is measured from the average house so that one learning rate suits both numbers. */
        const xm = H.reduce((s, h) => s + h[0], 0) / n, xv = H.reduce((s, h) => s + (h[0] - xm) * (h[0] - xm), 0) / n, rate = 0.05;
        const step = () => {
          let gw = 0, gc = 0;
          H.forEach(([a, p]) => { const e = p - (w * a + b); gw += -2 * (a - xm) * e / n; gc += -2 * e / n; });
          const before = measure(w, b).mse;
          const c = (b + w * xm) - rate * gc;
          w = w - (rate / xv) * gw; b = c - w * xm; steps++;
          sw.set(w); sb.set(b); draw();
          if (!box.isConnected) return;
          if (steps < 120 && before - measure(w, b).mse > 0.01) timer = setTimeout(step, 110); else stop();
        };
        const go = K.button('Let the machine find it', () => { if (timer) return; go.disabled = true; steps = 0; step(); });
        const again = K.button('Start again', () => { stop(); w = start.w; b = start.b; steps = 0; sw.set(w); sb.set(b); draw(); }, true);
        box.append(K.el('div', { class: 'row' }, K.el('div', { class: 'col' }, sw.el), K.el('div', { class: 'col' }, sb.el)), go, again, out,
          K.say('Ask the room: can anyone do better than the machine by hand? Then ask what the machine did at each step: predict, measure the loss, update the parameters, repeat.'),
          K.note('An invented example: twelve houses, one of which is the house from the slides (100 square metres, sold for UGX 300 million). The slides use two features, floor area and bedrooms; this demo uses one, so that the model can be drawn as a line. The machine runs gradient descent live in your browser.'));
        draw();
      }
    },
    {
      title: 'One step of gradient descent',
      intro: 'This is the house from the slides: 100 square metres, 3 bedrooms, sold for UGX 300 million. The floor-area weight starts at 2, so the prediction is 260 and the loss is 1,600. Each step moves the weight against the gradient. The learning rate is the size of the step.',
      build(box) {
        const E0 = DATA.s00.example, out = K.el('div');
        const W = 760, Ht = 430, L = 90, R = 20, T = 20, B = 60, x0 = 1.4, x1 = 3.4, y1 = 10000;
        const X = v => L + (W - L - R) * (v - x0) / (x1 - x0), Y = v => T + (Ht - T - B) * (1 - v / y1);
        const rest = E0.w_bed * E0.bedrooms + E0.bias;                       /* 10 × 3 + 30 = 60 */
        const pred = w => w * E0.area + rest, loss = w => Math.pow(E0.price - pred(w), 2);
        let trail = [E0.w_area];
        const draw = () => {
          const w = trail[trail.length - 1], svg = K.el('svg', { viewBox: `0 0 ${W} ${Ht}`, width: '100%', style: `max-width:${W}px` });
          for (let v = 0; v <= y1; v += 2000) svg.append(K.el('line', { x1: L, x2: W - R, y1: Y(v), y2: Y(v), stroke: '#F1F1F1' }), K.el('text', { x: L - 8, y: Y(v) + 6, 'text-anchor': 'end', 'font-size': 16 }, K.n(v)));
          for (let v = 1.4; v <= 3.41; v += 0.4) svg.append(K.el('text', { x: X(v), y: Ht - B + 24, 'text-anchor': 'middle', 'font-size': 16 }, v.toFixed(1)));
          svg.append(K.el('line', { x1: L, x2: W - R, y1: Y(0), y2: Y(0), stroke: '#111111' }),
            K.el('text', { x: (L + W - R) / 2, y: Ht - 8, 'text-anchor': 'middle', 'font-size': 17 }, 'Floor-area weight (UGX millions for each square metre)'),
            K.el('text', { x: 18, y: (T + Ht - B) / 2, 'text-anchor': 'middle', 'font-size': 17, transform: `rotate(-90 18 ${(T + Ht - B) / 2})` }, 'Loss'));
          const pts = []; for (let v = x0; v <= x1 + 1e-9; v += 0.02) pts.push(X(v) + ',' + Y(loss(v)));
          svg.append(K.el('polyline', { points: pts.join(' '), fill: 'none', stroke: '#666666', 'stroke-width': 3 }));
          const inside = v => v >= x0 && v <= x1;
          for (let i = 1; i < trail.length; i++) if (inside(trail[i - 1]) && inside(trail[i]))
            svg.append(K.el('line', { x1: X(trail[i - 1]), y1: Y(loss(trail[i - 1])), x2: X(trail[i]), y2: Y(loss(trail[i])), stroke: '#E0BE36', 'stroke-width': 3 }));
          trail.forEach((v, i) => { if (inside(v)) svg.append(K.el('circle', { cx: X(v), cy: Y(loss(v)), r: i === trail.length - 1 ? 10 : 6, fill: i === trail.length - 1 ? '#AE2525' : '#E0BE36', stroke: '#111111' })); });
          const rows = trail.map((v, i) => [i, K.n(v, 3), K.n(pred(v), 1), K.n(E0.price - pred(v), 1), K.n(loss(v), loss(v) < 10 ? 2 : 0)]).slice(-6);
          const l0 = loss(trail[0]), ln = loss(w);
          const verdict = trail.length < 2 ? 'Press the button to take the first step.' : !inside(w) ? 'The weight has moved off the chart. The learning rate is too large.'
            : ln > l0 * 1.0001 ? 'The loss is rising. The steps overshoot: the learning rate is too large.' : (Math.abs(ln - l0) < 1e-6 && l0 > 1) ? 'It jumps from one side of the valley to the other and the loss is no smaller: the learning rate is too large.'
              : ln < 1 ? 'The loss is close to 0: the weight has reached the bottom, near 2.4.' : 'The loss is falling, step by step.';
          K.clear(out).append(K.el('div', { class: 'row' },
            K.el('div', { class: 'col', style: 'flex:2 1 30rem' }, svg, K.el('p', { class: 'label' }, 'The grey curve is the loss for every possible weight. The red dot shows where the weight is now, and the gold dots show where it has been.')),
            K.el('div', { class: 'col' },
              K.el('div', { class: 'stats' }, K.stat('Weight', K.n(w, 2)), K.stat('Prediction', 'UGX ' + K.n(pred(w), 0) + ' million'), K.stat('Loss: error × error', K.n(ln, 0), ln < l0 ? 'green' : trail.length > 1 ? 'red' : '')),
              K.el('p', {}, K.el('b', {}, verdict)),
              K.table(['Step', 'Weight', 'Prediction', 'Error', 'Loss'], rows, { num: [0, 1, 2, 3, 4], hit: rows.length - 1 }))));
        };
        const lr = K.slider({ label: 'Learning rate (the size of each step):', min: 0.000005, max: 0.00011, step: 0.000005, value: E0.rate, fmt: v => v.toFixed(6), oninput: () => { trail = [E0.w_area]; draw(); } });
        const one = K.button('Take one step', () => {
          const w = trail[trail.length - 1], grad = -2 * E0.area * (E0.price - pred(w));     /* as on the slide: minus 2 × input × error */
          trail.push(w - lr.get() * grad); draw();
        });
        const again = K.button('Start again', () => { trail = [E0.w_area]; draw(); }, true);
        box.append(lr.el, one, again, out,
          K.say('Ask the room: what happens with a learning rate ten times larger? Try 0.000100 and step a few times. Then try the smallest rate: how many steps would it need?'),
          K.note('This is the worked example from the slides, computed live. With the learning rate 0.000010 the first step gives the slide’s numbers: weight 2.08, prediction 268, loss 1,024. The gradient is minus 2 × the input 100 × the error.'));
        draw();
      }
    }
  ]
};
