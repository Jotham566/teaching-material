/* Session 7: open weights, file size and running cost. Data: DATA.s07 (made by Build/site_data/make_s07.py). */
(function () {
  /* empty a box and fill it again; lists are flattened and empty items dropped */
  const put = (box, ...kids) => { K.clear(box); kids.flat().forEach(k => { if (k != null && k !== false) box.append(k); }); };
  const minus = s => String(s).replace('-', '−');
  const trim = (x, d) => minus(Number(x).toFixed(d).replace(/\.?0+$/, ''));
  const size = b => b >= 1e9 ? K.n(b / 1e9, (b >= 1e11 || b % 1e9 === 0) ? 0 : 1) + ' GB' : K.n(b / 1e6, 0) + ' MB';
  const count = n => (n % 1e6 !== 0) ? K.n(n) : n >= 1e9 ? trim(n / 1e9, 2) + ' billion' : K.n(n / 1e6) + ' million';
  const RED = '#AE2525', GOLD = '#E0BE36', GREY = '#636363', BLUE = '#2A5DA8';

  /* styles only this file needs: bars that keep their text size on a phone, and touch targets of 40 px */
  if (!document.getElementById('x7-style')) document.head.append(K.el('style', { id: 'x7-style' },
    '.x7 input[type=range]{height:2.6rem}.x7 button.go{min-height:2.6rem}.x7 input[type=number]{min-height:2.6rem;width:100%;max-width:16rem}.x7 input[type=text]{width:100%;max-width:44rem;min-height:2.6rem;display:block}' +
    '.x7-bars{display:grid;grid-template-columns:minmax(5rem,max-content) minmax(0,1fr) max-content;gap:.35rem .6rem;align-items:center;margin:.5rem 0;max-width:56rem}' +
    '.x7-bars .l{text-align:right;white-space:pre-wrap;overflow-wrap:anywhere;max-width:20rem;color:#111111}.x7-bars .t{background:#F1F1F1;border-radius:.2rem;height:1.5rem;overflow:hidden}' +
    '.x7-bars .t i{display:block;height:100%;border-radius:.2rem;transition:width .15s}.x7-bars .v{font-weight:700;color:#111111;font-variant-numeric:tabular-nums}' +
    '.x7-scroll{overflow-x:auto;max-width:100%}' +
    '@media (max-width:600px){.x7-bars{grid-template-columns:minmax(0,1fr) max-content}.x7-bars .l{grid-column:1/-1;text-align:left;max-width:none;margin-top:.25rem}}'));
  /* horizontal bars as HTML: [{label, value, text, colour}] against a largest value */
  const bars = (items, max) => K.el('div', { class: 'x7-bars' }, items.flatMap(it => [
    K.el('div', { class: 'l' }, it.label),
    K.el('div', { class: 't' }, K.el('i', { style: `width:${Math.max(0.4, Math.min(100, 100 * it.value / max))}%;background:${it.colour || RED}` })),
    K.el('div', { class: 'v' }, it.text)]));
  /* give a kit slider or number box a name that screen readers can read */
  const named = (ctl, name) => { ctl.el.querySelector('input').setAttribute('aria-label', name); return ctl; };
  const show = t => '"' + t.replace(/\n/g, '\\n') + '"';        /* a token in quotes, so its leading space can be seen */
  const p1 = x => x >= 0.0995 ? K.n(100 * x, 0) + '%' : x >= 0.00095 ? K.n(100 * x, 1) + '%' : 'under 0.1%';

  /* Recorded on 20 November 2026 in a browser, by the same code as the live section: the five likeliest next tokens (temperature 1) from two published copies of GPT-2 small,
     the 16-bit file (model_fp16.onnx, 250,753,380 bytes) and the 8-bit file (decoder_model_merged_quantized.onnx, 128,315,766 bytes). ba: the share the 8-bit copy gives to the 16-bit copy's likeliest token. */
  const REC8 = [
    { prompt: 'Thank you for your', a: [[' support', 0.2977], [' continued', 0.1029], [' patience', 0.0551], [' interest', 0.0429], [' help', 0.0334]], b: [[' contribution', 0.0468], [' help', 0.0431], [' support', 0.0363], [' time', 0.0239], [' service', 0.0223]], ba: 0.0363 },
    { prompt: 'Please pay the invoice within thirty', a: [[' (', 0.6924], [' days', 0.1778], ['-', 0.1029], [' minutes', 0.0043], [' business', 0.0038]], b: [[' (', 0.4855], [' days', 0.3739], ['-', 0.0869], [' minutes', 0.0099], [' business', 0.0034]], ba: 0.4855 },
    { prompt: 'The customer was angry because the delivery was', a: [[' delayed', 0.1135], [' not', 0.0884], [' late', 0.0536], [' so', 0.0368], [' too', 0.0368]], b: [[' not', 0.081], [' delayed', 0.0541], [' a', 0.0406], [' late', 0.0398], [' so', 0.031]], ba: 0.0541 },
    { prompt: 'The capital of Uganda is', a: [[' the', 0.0906], [' a', 0.0663], [' located', 0.0549], [' now', 0.0485], [' home', 0.0428]], b: [[' a', 0.0762], [' the', 0.0683], [' now', 0.0477], [' in', 0.0322], [' located', 0.0283]], ba: 0.0683 }
  ].map(r => ({ prompt: r.prompt, ba: r.ba, a: r.a.map(c => ({ t: c[0], p: c[1] })), b: r.b.map(c => ({ t: c[0], p: c[1] })) }));
  const FILES = [{ name: '16-bit copy (FP16)', bytes: 250753380, bits: 16 }, { name: '8-bit copy (INT8)', bytes: 128315766, bits: 8 }];

  DEMOS[7] = {
    title: 'Open weights, size and running cost',
    demos: [
      {
        title: 'How big is the file?',
        intro: 'A model file is a long table of parameters. Its size is the number of parameters times the bytes each one takes. Choose a model size and a precision, and see whether the file fits in the memory of a laptop.',
        build(box) {
          box.classList.add('x7');
          const D = DATA.s07, P = D.precisions, out = K.el('div'), pbar = K.el('div'), presets = K.el('div');
          let pi = 1;
          const bytesEach = p => p.bits / 8;
          const draw = () => {
            const stop = D.stops[sl.get()], n = stop.n, p = P[pi], bytes = n * bytesEach(p), gb = bytes / 1e9;
            put(pbar, K.el('span', { style: 'font-weight:700;color:#111111;margin-right:.6rem' }, 'Precision:'),
              P.map((q, i) => { const b = K.button(q.name, () => { pi = i; draw(); }, i !== pi); b.setAttribute('aria-pressed', i === pi); return b; }));
            /* four boxes whose areas follow the four sizes of this model */
            const svg = K.el('div', { style: 'display:flex;flex-wrap:wrap;gap:1rem 1.4rem;align-items:flex-end;margin:.6rem 0' }, P.map((q, i) => {
              const side = 11 * Math.sqrt(q.bits / 32);
              return K.el('div', { style: 'text-align:center;min-width:5.5rem;color:#111111' },
                K.el('div', { style: `width:${side}rem;height:${side}rem;margin:0 auto .3rem;background:${i === pi ? '#AE2525' : '#F1F1F1'};border:2px solid #111111` }),
                K.el('div', { style: 'font-weight:700' }, q.name), K.el('div', {}, size(n * q.bits / 8)));
            }));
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
                  bars([{ label: 'This model', value: gb, text: size(bytes), colour: RED }, { label: 'Laptop with 8 GB', value: 8, text: '8 GB', colour: GREY },
                    { label: 'Laptop with 16 GB', value: 16, text: '16 GB', colour: GREY }], Math.max(16, gb)),
                  K.el('p', { class: 'label' }, 'This is the size of the weights alone. Running a model needs working memory as well, so real needs are higher.')),
                K.el('div', { class: 'col card' }, K.el('h3', {}, 'Check against real files: SmolLM2-135M, recorded run of ' + D.date),
                  K.table(['Precision', 'The sum', 'The file on disk'], P.map(q => [q.name, K.n(D.smol * q.bits / 8 / 1e6, 0) + ' MB', K.el('b', {}, K.n(q.measured_bytes / 1e6, 0) + ' MB')]), { num: [1, 2], hit: pi }),
                  K.el('p', { class: 'label' }, K.n(D.smol) + ' parameters, saved four times and measured. The sum and the file agree until 4-bit, where every group of 32 parameters also carries a scale number, which adds about 8 MB.'))));
          };
          const sl = named(K.slider({ label: 'Number of parameters:', min: 0, max: D.stops.length - 1, step: 1, value: 1, fmt: i => count(D.stops[i].n) + (D.stops[i].name && D.stops[i].name !== count(D.stops[i].n) ? ' (' + D.stops[i].name + ')' : ''), oninput: draw }), 'Number of parameters');
          put(presets, D.stops.map((s, i) => s.name ? K.button(s.name, () => { sl.set(i); draw(); }, true) : null));
          box.append(sl.el, presets, pbar, out,
            K.say('Someone says a 70 billion parameter model runs on a laptop. Which precision would it need, and does the sum agree? Then halve the bytes and see the size halve.'),
            K.note('The sum is worked out live. Parameter counts: SmolLM2-135M and GPT-2 small as counted in the recorded runs; Qwen2.5-1.5B from its model card (1.54 billion). File sizes: recorded run of 6 November 2026. 1 MB is a million bytes and 1 GB is a billion bytes. The 8 GB and 16 GB laptops are common sizes, used here as examples.'));
          draw();
        }
      },
      {
        title: 'Round the numbers',
        intro: 'Quantisation stores each parameter with fewer bits by rounding it to the nearest of a few evenly spaced levels. Lower the bits and see the levels become fewer and the rounding error grow.',
        build(box) {
          box.classList.add('x7');
          const D = DATA.s07, W = D.weights, out = K.el('div');
          const draw = () => {
            const b = sl.get(), levels = Math.pow(2, b), lo = -levels / 2, hi = levels / 2 - 1, scale = -D.range_low / (levels / 2);
            const rows = W.map(w => { const raw = w / scale, st = Math.max(lo, Math.min(hi, Math.round(raw))); return { w, raw, st, back: st * scale, err: Math.abs(w - st * scale), clip: Math.round(raw) !== st }; });
            const worst = Math.max(...rows.map(r => r.err)), clipped = rows.filter(r => r.clip);
            const X = v => 60 + (v + 0.85) / 1.7 * 880;
            /* never drawn narrower than 640 px, so its text stays readable; on a phone it scrolls sideways inside its own box */
            const svg = K.el('svg', { viewBox: '0 -14 1000 238', width: '100%', style: 'max-width:1000px;min-width:640px', role: 'img', 'aria-label': 'Number line: eight parameters and the levels they are rounded to' });
            const order = rows.map((r, i) => i).sort((a, b) => rows[a].w - rows[b].w), high = new Set(order.filter((_, k) => k % 2));
            svg.append(K.el('line', { x1: X(-0.85), y1: 150, x2: X(0.85), y2: 150, stroke: '#111111', 'stroke-width': 2 }));
            for (let k = lo; k <= hi; k++) svg.append(K.el('line', { x1: X(k * scale), y1: 132, x2: X(k * scale), y2: 168, stroke: '#666666', 'stroke-width': levels > 64 ? 1 : 2 }));
            [-0.8, -0.4, 0, 0.4, 0.8].forEach(v => svg.append(K.el('text', { x: X(v), y: 200, 'text-anchor': 'middle', 'font-size': 22 }, trim(v, 1))));
            rows.forEach((r, i) => svg.append(
              K.el('line', { x1: X(r.w), y1: 60, x2: X(r.back), y2: 150, stroke: '#AE2525', 'stroke-width': 2 }),
              K.el('circle', { cx: X(r.w), cy: 60, r: 9, fill: '#E0BE36', stroke: '#111111', 'stroke-width': 1.5 }),
              K.el('circle', { cx: X(r.back), cy: 150, r: 7, fill: '#AE2525' }),
              K.el('text', { x: X(r.w), y: high.has(i) ? 14 : 40, 'text-anchor': 'middle', 'font-size': 22, 'font-weight': 700 }, trim(r.w, 2))));
            put(out, 
              K.el('div', { class: 'stats' }, K.stat('Levels: ' + b + ' bits give', K.n(levels)), K.stat('Step between levels (the scale)', trim(scale, 5)),
                K.stat('Largest rounding error below', trim(worst, 4), worst > 0.05 ? 'red' : ''), K.stat('Half a step', trim(scale / 2, 5))),
              K.el('p', { class: 'label' }, 'Gold marks the eight parameters. Grey ticks mark the ' + K.n(levels) + ' allowed levels, from ' + trim(lo * scale, 1) + ' to ' + trim(hi * scale, 5) + '. Red shows where each parameter lands.'),
              K.el('div', { class: 'x7-scroll' }, svg),
              K.table(['Parameter', 'Divide by the scale', 'Round: the stored whole number', 'Read back: stored × scale', 'Rounding error'],
                rows.map(r => [trim(r.w, 2), trim(r.raw, 2), K.el('b', {}, minus(r.st)), trim(r.back, 5), trim(r.err, 5)]), { num: [0, 1, 2, 3, 4], hits: [0, 1, 2] }),
              K.el('p', { class: 'label' }, 'To store a parameter, divide it by the scale, then round. To read it back, multiply the stored number by the scale. The first three rows are the three parameters on the slide.'),
              clipped.length ? K.el('p', { class: 'label' }, 'With ' + b + ' bits the top level is ' + trim(hi * scale, 2) + ', so ' + clipped.map(r => trim(r.w, 2)).join(' and ') + ' can only take the top level, and its error is more than half a step.') : null);
          };
          const sl = named(K.slider({ label: 'Bits for each parameter:', min: 2, max: 8, step: 1, value: 8, fmt: b => b + ' bits', oninput: draw }), 'Bits for each parameter');
          box.append(sl.el, out,
            K.say('At 4 bits, what is 0.42 stored as, and what do we read back? (It is stored as 4 and read back as 0.4, an error of 0.02.) What did we gain in return for that error?'),
            K.note('Worked out live with the method of the by-hand slides: the levels are spaced evenly from −0.8, with no zero point. The eight parameters are invented examples; the first three are those on the slide. At 4 bits the scale is 0.1; at 8 bits it is about 0.006.'));
          draw();
        }
      },
      {
        title: 'What 8 bits does to a real model',
        intro: 'Quantisation makes the file smaller and leaves a rounding error in every parameter. Here are two published copies of one model, GPT-2 small: one stores each parameter in 16 bits and the other in 8 bits. Choose a prompt and compare the next token that each copy predicts.',
        build(box) {
          box.classList.add('x7');
          const N = DATA.s07.stops[0].n, out = K.el('div');
          /* one comparison on screen: r = {prompt, a:[{t,p}], b:[{t,p}], ba} */
          const compare = (el, r, live) => {
            const A = r.a[0], B = r.b[0], same = A.t === B.t;
            const col = (title, list, other) => K.el('div', { class: 'col card' }, K.el('h3', {}, title),
              bars(list.map(c => ({ label: show(c.t), value: c.p, text: p1(c.p), colour: c.t === A.t ? GOLD : other.some(o => o.t === c.t) ? GREY : RED })), 1));
            K.clear(el).append(
              K.el('p', { style: 'font-size:1.25rem;margin:.4rem 0;color:#111111' }, 'Prompt: ', K.el('b', {}, r.prompt), K.el('span', { style: 'color:' + RED + ';font-weight:700' }, ' ___')),
              K.el('div', { class: 'stats' }, K.stat('Likeliest next token, 16-bit copy', show(A.t) + ' ' + p1(A.p)), K.stat('Likeliest next token, 8-bit copy', show(B.t) + ' ' + p1(B.p), same ? '' : 'red'),
                K.stat('Same likeliest token?', same ? 'Yes' : 'No', same ? 'green' : 'red')),
              K.el('div', { class: 'row' }, col('16-bit copy, a file of about 250 MB: its five likeliest next tokens', r.a, r.b), col('8-bit copy, a file of about 130 MB: its five likeliest next tokens', r.b, r.a)),
              K.el('p', {}, 'The 16-bit copy gives ' + show(A.t) + ' a share of ' + p1(A.p) + '. The 8-bit copy gives the same token ' + p1(r.ba) + '.'),
              K.el('p', { class: 'label' }, 'Gold marks the likeliest token of the 16-bit copy. Red marks a token that is among the five likeliest in one copy only. ' +
                (live ? 'Worked out live in this browser by both copies.' : 'Recorded result of 20 November 2026.')));
          };
          const btns = REC8.map((r, i) => K.el('button', { class: 'go quiet', style: 'display:block;text-align:left;width:100%;font-weight:400;margin:.25rem 0', onclick: () => pick(i) }, r.prompt + ' ___'));
          const pick = i => { btns.forEach((b, j) => { b.className = 'go' + (j === i ? '' : ' quiet'); b.style.fontWeight = j === i ? 700 : 400; b.setAttribute('aria-pressed', j === i); }); compare(out, REC8[i], false); };
          box.append(
            K.el('div', { class: 'row' },
              K.el('div', { class: 'col', style: 'flex:1 1 18rem' }, K.el('h3', { style: 'margin:.2rem 0' }, 'The two files'),
                bars(FILES.map((f, i) => ({ label: f.name, value: f.bytes, text: size(f.bytes), colour: i ? RED : GREY })), FILES[0].bytes),
                K.el('p', { class: 'label' }, 'The memory sum from the first lab agrees: ' + K.n(N) + ' parameters at 2 bytes each are ' + size(N * 2) + ', and at 1 byte each ' + size(N) + '. Half the bits give about half the file.'),
                K.el('h3', { style: 'margin:.8rem 0 .2rem' }, 'Click a prompt'), btns),
              K.el('div', { class: 'col', style: 'flex:2.4 1 34rem' }, out)),
            K.el('div', { class: 'card', style: 'max-width:58rem' }, K.el('h3', {}, 'How to read this'),
              K.el('p', {}, 'Fewer bits give a smaller file, and the predictions can shift. For some prompts the likeliest token stays the same; for others it changes. This is a published 8-bit copy of the model; we did not make it and do not know exactly how its parameters were rounded. GPT-2 small is also a small model, and small models lose more.'),
              K.el('p', { style: 'margin-bottom:0' }, 'In the recorded run of this session, on another small model (SmolLM2-135M) and three sentences, INT8 barely changed the answers. Both results are real. The loss depends on the model and on how carefully the rounding is done, and careful published methods lose less than this simple rounding. Test any quantised model on your own cases.')));

          /* live: both copies in the browser, on any typed prompt */
          const apis = {}, lid = 'x7-own-prompt';
          const inp = K.el('input', { type: 'text', id: lid, value: 'Our company will open a new branch in', maxlength: 300, autocomplete: 'off', spellcheck: 'false' });
          const msg = K.el('p', { class: 'label', 'aria-live': 'polite' }), res = K.el('div');
          const ready = () => apis.next && apis.next8;
          const state = () => { go.disabled = !ready(); msg.textContent = ready() ? 'Both copies are running in this browser.' : apis.next ? 'The 16-bit copy is loaded. Load the 8-bit copy above as well.' : apis.next8 ? 'The 8-bit copy is loaded. Load the 16-bit copy above as well.' : 'Load both copies above first. The button then becomes active.'; };
          const go = K.button('Compare the two copies', async () => {
            const prompt = inp.value.trimEnd();
            if (!prompt.trim()) { msg.textContent = 'Type a few words first.'; return; }
            go.disabled = true; msg.textContent = 'Working…';
            try {
              const ra = await apis.next.next(prompt), da = Edge.top(ra.scores, 1, 5);
              const rb = await apis.next8.next(prompt), db = Edge.top(rb.scores, 1, 5);
              compare(res, { prompt, a: da.top.map(c => ({ t: apis.next.text(c.id), p: c.p })), b: db.top.map(c => ({ t: apis.next8.text(c.id), p: c.p })), ba: db.probs[da.top[0].id] / db.sum }, true);
              msg.textContent = 'Both copies are running in this browser.';
            } catch (e) { console.error(e); msg.textContent = 'The models could not read this prompt. Shorten it and try again.'; }
            go.disabled = false;
          });
          inp.addEventListener('keydown', e => { if (e.key === 'Enter' && !go.disabled) go.click(); });
          box.append(K.el('h2', {}, 'Type your own prompt, with both copies running live'),
            K.el('p', {}, 'This part needs both copies of GPT-2 small in your browser: about 250 MB and about 130 MB, a download of about 380 MB in total. It needs the internet once; after that your browser keeps the files. Load one, then the other.'));
          Edge.panel(box, 'next', (api, body) => { apis.next = api; state(); }, 'Step 1: load the 16-bit copy');
          Edge.panel(box, 'next8', (api, body) => { apis.next8 = api; state(); }, 'Step 2: load the 8-bit copy');
          box.append(K.el('div', { class: 'edge ready' }, K.el('h3', {}, 'Step 3: compare the two copies on your own prompt'),
            K.el('div', { class: 'ctl' }, K.el('label', { for: lid }, 'Your prompt. Each copy predicts the token that comes next.'), inp), K.el('div', {}, go), msg, res),
            K.say('The 8-bit file is about half the size. For which prompts does the likeliest token change, and for which does it stay? How would you find out, before you relied on a quantised model, whether its answers are still good enough for your task?'),
            K.note('Two copies of GPT-2 small published in the Xenova/gpt2 repository on Hugging Face: model_fp16.onnx (' + K.n(FILES[0].bytes) + ' bytes) and decoder_model_merged_quantized.onnx (' + K.n(FILES[1].bytes) + ' bytes). The stored results were recorded on 20 November 2026 by running both copies in a browser with the code of the live section, at temperature 1. They are four prompts and one run, on one small model from 2019. A live result on another device can differ slightly in the last digit.'));
          state(); pick(0);
        }
      },
      {
        title: 'Rent or host?',
        intro: 'Renting a model costs a set price for each request. Hosting costs a server every month, busy or idle, plus a small running cost for each request. Move the volume slider and see which bill is lower.',
        build(box) {
          box.classList.add('x7');
          const D = DATA.s07.rent, out = K.el('div');
          let price = D.price, server = D.server, running = D.running;
          const draw = () => {
            const v = sl.get(), rent = v * price, host = server + v * running, saving = price - running;
            const be = saving > 0 ? server / saving : null;
            const win = rent < host ? 'Rent' : rent > host ? 'Host' : 'The same';
            put(out, 
              K.el('div', { class: 'row' },
                K.el('div', { class: 'col', style: 'flex:2 1 30rem' },
                  bars([{ label: 'Rent: bill for the month', value: rent, text: K.ugx(rent), colour: rent <= host ? '#2E7D4F' : '#AE2525' },
                    { label: 'Host: bill for the month', value: host, text: K.ugx(host), colour: host <= rent ? '#2E7D4F' : '#AE2525' }], Math.max(rent, host, 1)),
                  K.el('p', { class: 'label' }, 'Rent = ' + K.n(v) + ' requests × ' + K.ugx(price) + ' = ' + K.ugx(rent) + '.'),
                  K.el('p', { class: 'label' }, 'Host = ' + K.ugx(server) + ' for the server + ' + K.n(v) + ' requests × ' + K.ugx(running) + ' = ' + K.ugx(host) + '.')),
                K.el('div', { class: 'col' },
                  K.el('div', { class: 'stats' }, K.stat('Cheaper at this volume', win, win === 'Host' ? 'green' : ''),
                    K.stat('Break-even volume', be == null ? 'never' : K.n(Math.ceil(be)) + ' requests a month')),
                  be == null ? K.el('p', { class: 'label' }, 'Each hosted request costs as much to run as the rent price, so the server is never paid back.')
                    : K.el('p', { class: 'label' }, 'Break-even volume = the fixed monthly cost ÷ the saving on each request. Each hosted request saves ' + K.n(price) + ' − ' + K.n(running) + ' = ' + K.n(saving) + ', so ' + K.n(server) + ' ÷ ' + K.n(saving) + ' = ' + K.n(be, be % 1 ? 1 : 0) + ' requests a month.'))));
          };
          const pos = v => (isFinite(v) && v > 0) ? v : 0;        /* an empty or negative box counts as 0 */
          const sl = named(K.slider({ label: 'Requests a month:', min: 0, max: 10000, step: 250, value: 2000, fmt: v => K.n(v), oninput: draw }), 'Requests a month');
          const a = named(K.number({ label: 'Rent: price for each request (UGX)', value: price, step: 100, min: 0, oninput: v => { price = pos(v); draw(); } }), 'Rent: price for each request, in UGX');
          const b = named(K.number({ label: 'Host: the server for a month (UGX)', value: server, step: 250000, min: 0, oninput: v => { server = pos(v); draw(); } }), 'Host: the server for a month, in UGX');
          const c = named(K.number({ label: 'Host: running cost for each request (UGX)', value: running, step: 50, min: 0, oninput: v => { running = pos(v); draw(); } }), 'Host: running cost for each request, in UGX');
          box.append(sl.el, K.el('div', { class: 'row' }, a.el, b.el, c.el), out,
            K.say('At 2,000 requests a month, which is cheaper? And at 5,000? Then set the running cost to 0 and see the break-even move from 3,750 to 3,000, as on the slides.'),
            K.note('Worked out live. The starting figures are those on the slides for Nile Valley Foods: UGX 1,000 a request, UGX 3,000,000 a month for the server, UGX 200 to run each hosted request. They are invented to show the method; real prices change often. The bills leave out the people needed to run a server.'));
          draw();
        }
      }
    ]
  };
})();
