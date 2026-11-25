/* Session 7: open weights, file size and running cost. Data: DATA.s07 (made by Build/site_data/make_s07.py). */
(function () {
  /* empty a box and fill it again; lists are flattened and empty items dropped */
  const put = (box, ...kids) => { K.clear(box); kids.flat().forEach(k => { if (k != null && k !== false) box.append(k); }); };
  const minus = s => String(s).replace('-', '−');
  const trim = (x, d) => minus(Number(x).toFixed(d).replace(/\.?0+$/, ''));
  const size = b => b >= 1e9 ? K.n(b / 1e9, (b >= 1e11 || b % 1e9 === 0) ? 0 : 1) + ' GB' : K.n(b / 1e6, 0) + ' MB';
  const count = n => (n % 1e6 !== 0) ? K.n(n) : n >= 1e9 ? trim(n / 1e9, 2) + ' billion' : K.n(n / 1e6) + ' million';

  DEMOS[7] = {
    title: 'Open weights, size and running cost',
    demos: [
      {
        title: 'How big is the file?',
        intro: 'A model file is a long table of parameters. Its size is the number of parameters times the bytes each one takes. Choose a model size and a precision, and see whether the file fits in the memory of a laptop.',
        build(box) {
          const D = DATA.s07, P = D.precisions, out = K.el('div'), pbar = K.el('div'), presets = K.el('div');
          let pi = 1;
          const bytesEach = p => p.bits / 8;
          const draw = () => {
            const stop = D.stops[sl.get()], n = stop.n, p = P[pi], bytes = n * bytesEach(p), gb = bytes / 1e9;
            put(pbar, K.el('span', { style: 'font-weight:700;color:#111111;margin-right:.6rem' }, 'Precision:'),
              P.map((q, i) => K.button(q.name, () => { pi = i; draw(); }, i !== pi)));
            /* four boxes whose areas follow the four sizes of this model */
            const svg = K.el('svg', { viewBox: '0 0 900 300', width: '100%', style: 'max-width:900px' });
            let x = 10;
            P.forEach((q, i) => {
              const side = 220 * Math.sqrt(q.bits / 32);
              svg.append(K.el('rect', { x, y: 235 - side, width: side, height: side, fill: i === pi ? '#AE2525' : '#F1F1F1', stroke: '#111111', 'stroke-width': 2 }),
                K.el('text', { x: x + side / 2, y: 260, 'text-anchor': 'middle', 'font-size': 18, 'font-weight': 700 }, q.name),
                K.el('text', { x: x + side / 2, y: 284, 'text-anchor': 'middle', 'font-size': 18 }, size(n * q.bits / 8)));
              x += Math.max(side, 110) + 40;
            });
            const fit = gb <= 8 ? ['Fits in the memory of an 8 GB laptop', 'green'] : gb <= 16 ? ['Too big for 8 GB, but it fits in a 16 GB laptop', ''] : ['Too big for a 16 GB laptop: it needs a server', 'red'];
            const each = p.bits === 4 ? 'half a byte' : bytesEach(p) + (bytesEach(p) === 1 ? ' byte' : ' bytes');
            put(out, 
              K.el('div', { class: 'row' },
                K.el('div', { class: 'col', style: 'flex:2 1 30rem' },
                  K.el('p', { style: 'font-size:1.25rem;color:#111111' }, K.el('b', {}, count(n) + ' parameters × ' + each + ' for each = ' + size(bytes))),
                  K.el('p', { class: 'label' }, p.name + ' stores each parameter in ' + p.bits + ' bits, and 8 bits make a byte. In full: ' + K.n(bytes) + ' bytes.'),
                  svg,
                  K.el('p', { class: 'label' }, 'The area of each box follows the size of the file at that precision. Red is the precision you chose.'),
                  K.el('div', { class: 'stats' }, K.stat('Size of the weights', size(bytes)), K.stat('Where can it run?', fit[0], fit[1])),
                  K.bars([{ label: 'This model', value: gb, text: size(bytes), colour: '#AE2525' }, { label: 'Laptop with 8 GB', value: 8, text: '8 GB', colour: '#666666' },
                    { label: 'Laptop with 16 GB', value: 16, text: '16 GB', colour: '#666666' }], { max: Math.max(16, gb), labelWidth: 210 }),
                  K.el('p', { class: 'label' }, 'This is the size of the weights alone. Running a model needs working memory as well, so real needs are higher.')),
                K.el('div', { class: 'col card' }, K.el('h3', {}, 'Check against real files: SmolLM2-135M, recorded run of ' + D.date),
                  K.table(['Precision', 'The sum', 'The file on disk'], P.map(q => [q.name, K.n(D.smol * q.bits / 8 / 1e6, 0) + ' MB', K.el('b', {}, K.n(q.measured_bytes / 1e6, 0) + ' MB')]), { num: [1, 2], hit: pi }),
                  K.el('p', { class: 'label' }, K.n(D.smol) + ' parameters, saved four times and measured. The sum and the file agree until 4-bit, where every group of 32 parameters also carries a scale number, which adds about 8 MB.'))));
          };
          const sl = K.slider({ label: 'Number of parameters:', min: 0, max: D.stops.length - 1, step: 1, value: 1, fmt: i => count(D.stops[i].n) + (D.stops[i].name && D.stops[i].name !== count(D.stops[i].n) ? ' (' + D.stops[i].name + ')' : ''), oninput: draw });
          put(presets, D.stops.map((s, i) => s.name ? K.button(s.name, () => { sl.set(i); draw(); }, true) : null));
          box.append(sl.el, presets, pbar, out,
            K.say('Ask the room: someone says a 70 billion parameter model runs on a laptop. Which precision would it need, and does the sum agree? Then halve the bytes and see the size halve.'),
            K.note('The sum is worked out live. Parameter counts: SmolLM2-135M and GPT-2 small as counted in the recorded runs; Qwen2.5-1.5B from its model card (1.54 billion). File sizes: recorded run of 6 November 2026. 1 MB is a million bytes and 1 GB is a billion bytes. The 8 GB and 16 GB laptops are common sizes, used here as examples.'));
          draw();
        }
      },
      {
        title: 'Round the numbers',
        intro: 'Quantisation stores each parameter with fewer bits by rounding it to the nearest of a few evenly spaced levels. Lower the bits and see the levels become fewer and the rounding error grow.',
        build(box) {
          const D = DATA.s07, W = D.weights, out = K.el('div');
          const draw = () => {
            const b = sl.get(), levels = Math.pow(2, b), lo = -levels / 2, hi = levels / 2 - 1, scale = -D.range_low / (levels / 2);
            const rows = W.map(w => { const raw = w / scale, st = Math.max(lo, Math.min(hi, Math.round(raw))); return { w, raw, st, back: st * scale, err: Math.abs(w - st * scale), clip: Math.round(raw) !== st }; });
            const worst = Math.max(...rows.map(r => r.err)), clipped = rows.filter(r => r.clip);
            const X = v => 60 + (v + 0.85) / 1.7 * 880;
            const svg = K.el('svg', { viewBox: '0 0 1000 210', width: '100%', style: 'max-width:1000px' });
            svg.append(K.el('line', { x1: X(-0.85), y1: 150, x2: X(0.85), y2: 150, stroke: '#111111', 'stroke-width': 2 }));
            for (let k = lo; k <= hi; k++) svg.append(K.el('line', { x1: X(k * scale), y1: 132, x2: X(k * scale), y2: 168, stroke: '#666666', 'stroke-width': levels > 64 ? 1 : 2 }));
            [-0.8, -0.4, 0, 0.4, 0.8].forEach(v => svg.append(K.el('text', { x: X(v), y: 196, 'text-anchor': 'middle', 'font-size': 17 }, trim(v, 1))));
            rows.forEach(r => svg.append(
              K.el('line', { x1: X(r.w), y1: 60, x2: X(r.back), y2: 150, stroke: '#AE2525', 'stroke-width': 2 }),
              K.el('circle', { cx: X(r.w), cy: 60, r: 9, fill: '#E0BE36', stroke: '#111111', 'stroke-width': 1.5 }),
              K.el('circle', { cx: X(r.back), cy: 150, r: 7, fill: '#AE2525' }),
              K.el('text', { x: X(r.w), y: 38, 'text-anchor': 'middle', 'font-size': 17, 'font-weight': 700 }, trim(r.w, 2))));
            put(out, 
              K.el('div', { class: 'stats' }, K.stat('Levels: ' + b + ' bits give', K.n(levels)), K.stat('Step between levels (the scale)', trim(scale, 5)),
                K.stat('Largest rounding error below', trim(worst, 4), worst > 0.05 ? 'red' : ''), K.stat('Half a step', trim(scale / 2, 5))),
              K.el('p', { class: 'label' }, 'Gold marks the eight parameters. Grey ticks mark the ' + K.n(levels) + ' allowed levels, from ' + trim(lo * scale, 1) + ' to ' + trim(hi * scale, 5) + '. Red shows where each parameter lands.'),
              svg,
              K.table(['Parameter', 'Divide by the scale', 'Round: the stored whole number', 'Read back: stored × scale', 'Rounding error'],
                rows.map(r => [trim(r.w, 2), trim(r.raw, 2), K.el('b', {}, minus(r.st)), trim(r.back, 5), trim(r.err, 5)]), { num: [0, 1, 2, 3, 4], hits: [0, 1, 2] }),
              K.el('p', { class: 'label' }, 'To store a parameter, divide it by the scale, then round. To read it back, multiply the stored number by the scale. The first three rows are the three parameters on the slide.'),
              clipped.length ? K.el('p', { class: 'label' }, 'With ' + b + ' bits the top level is ' + trim(hi * scale, 2) + ', so ' + clipped.map(r => trim(r.w, 2)).join(' and ') + ' can only take the top level, and its error is more than half a step.') : null);
          };
          const sl = K.slider({ label: 'Bits for each parameter:', min: 2, max: 8, step: 1, value: 8, fmt: b => b + ' bits', oninput: draw });
          box.append(sl.el, out,
            K.say('Ask the room: at 4 bits, what is 0.42 stored as, and what do we read back? (It is stored as 4 and read back as 0.4, an error of 0.02.) Then ask what we gained in return for that error.'),
            K.note('Worked out live with the method of the by-hand slides: the levels are spaced evenly from −0.8, with no zero point. The eight parameters are invented examples; the first three are those on the slide. At 4 bits the scale is 0.1; at 8 bits it is about 0.006.'));
          draw();
        }
      },
      {
        title: 'Rent or host?',
        intro: 'Renting a model costs a set price for each request. Hosting costs a server every month, busy or idle, plus a small running cost for each request. Move the volume slider and see which bill is lower.',
        build(box) {
          const D = DATA.s07.rent, out = K.el('div');
          let price = D.price, server = D.server, running = D.running;
          const draw = () => {
            const v = sl.get(), rent = v * price, host = server + v * running, saving = price - running;
            const be = saving > 0 ? server / saving : null;
            const win = rent < host ? 'Rent' : rent > host ? 'Host' : 'The same';
            put(out, 
              K.el('div', { class: 'row' },
                K.el('div', { class: 'col', style: 'flex:2 1 30rem' },
                  K.bars([{ label: 'Rent: bill for the month', value: rent, text: K.ugx(rent), colour: rent <= host ? '#2E7D4F' : '#AE2525' },
                    { label: 'Host: bill for the month', value: host, text: K.ugx(host), colour: host <= rent ? '#2E7D4F' : '#AE2525' }], { max: Math.max(rent, host, 1), labelWidth: 250, width: 860 }),
                  K.el('p', { class: 'label' }, 'Rent = ' + K.n(v) + ' requests × ' + K.ugx(price) + ' = ' + K.ugx(rent) + '.'),
                  K.el('p', { class: 'label' }, 'Host = ' + K.ugx(server) + ' for the server + ' + K.n(v) + ' requests × ' + K.ugx(running) + ' = ' + K.ugx(host) + '.')),
                K.el('div', { class: 'col' },
                  K.el('div', { class: 'stats' }, K.stat('Cheaper at this volume', win, win === 'Host' ? 'green' : ''),
                    K.stat('Break-even volume', be == null ? 'never' : K.n(Math.ceil(be)) + ' requests a month')),
                  be == null ? K.el('p', { class: 'label' }, 'Each hosted request costs as much to run as the rent price, so the server is never paid back.')
                    : K.el('p', { class: 'label' }, 'Break-even volume = the fixed monthly cost ÷ the saving on each request. Each hosted request saves ' + K.n(price) + ' − ' + K.n(running) + ' = ' + K.n(saving) + ', so ' + K.n(server) + ' ÷ ' + K.n(saving) + ' = ' + K.n(be, be % 1 ? 1 : 0) + ' requests a month.'))));
          };
          const sl = K.slider({ label: 'Requests a month:', min: 0, max: 10000, step: 250, value: 2000, fmt: v => K.n(v), oninput: draw });
          const a = K.number({ label: 'Rent: price for each request (UGX)', value: price, step: 100, min: 0, oninput: v => { price = v; draw(); } });
          const b = K.number({ label: 'Host: the server for a month (UGX)', value: server, step: 250000, min: 0, oninput: v => { server = v; draw(); } });
          const c = K.number({ label: 'Host: running cost for each request (UGX)', value: running, step: 50, min: 0, oninput: v => { running = v; draw(); } });
          box.append(sl.el, K.el('div', { class: 'row' }, a.el, b.el, c.el), out,
            K.say('Ask the room: at 2,000 requests a month, which is cheaper? And at 5,000? Then set the running cost to 0 and see the break-even move from 3,750 to 3,000, as on the slides.'),
            K.note('Worked out live. The starting figures are those on the slides for Nile Valley Foods: UGX 1,000 a request, UGX 3,000,000 a month for the server, UGX 200 to run each hosted request. They are invented to show the method; real prices change often. The bills leave out the people needed to run a server.'));
          draw();
        }
      }
    ]
  };
})();
