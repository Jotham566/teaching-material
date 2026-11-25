/* Session 2: learning from examples. Data: DATA.s02 (made by Build/site_data/make_s02.py from demo_runs/s02: 240 fictional expense claims and the recorded tree). */
const S2 = { green: '#2E7D4F', red: '#AE2525', word: q => (q ? 'queried' : 'paid') };

DEMOS[2] = {
  title: 'Learning from examples',
  demos: [
    {
      title: 'Nearest neighbours vote',
      intro: 'Each dot is a past expense claim with a receipt: green was paid, red was queried. The gold star is a new claim. k-nearest neighbours finds the k closest past claims and lets them vote.',
      build(box) {
        const D = DATA.s02, P = D.claims.filter(c => c[2] === 1), out = K.el('div');            /* the 163 claims with a receipt, as in the recorded run */
        const lg = P.map(c => Math.log10(c[1])), dy = P.map(c => c[3]);
        const mean = a => a.reduce((s, x) => s + x, 0) / a.length, sd = a => { const m = mean(a); return Math.sqrt(mean(a.map(x => (x - m) * (x - m)))); };
        const mA = mean(lg), sA = sd(lg), mD = mean(dy), sD = sd(dy);
        const W = 780, Ht = 500, L = 70, R = 20, T = 20, B = 60, lx0 = Math.log10(4000), lx1 = Math.log10(2000000);
        const X = a => L + (W - L - R) * (Math.log10(a) - lx0) / (lx1 - lx0), Y = d => T + (Ht - T - B) * (1 - d / 70);
        let scaled = true;
        const draw = () => {
          const a = sa.get(), d = sdy.get(), k = sk.get();
          const dist = P.map((c, i) => scaled ? Math.hypot((lg[i] - mA) / sA - (Math.log10(a) - mA) / sA, (dy[i] - mD) / sD - (d - mD) / sD) : Math.hypot(c[1] - a, c[3] - d));
          const order = P.map((c, i) => i).sort((i, j) => dist[i] - dist[j]).slice(0, k);
          const q = order.filter(i => P[i][4]).length, paid = k - q, verdict = q > paid ? 'queried' : 'paid';
          const svg = K.el('svg', { viewBox: `0 0 ${W} ${Ht}`, width: '100%', style: `max-width:${W}px` });
          [10000, 100000, 1000000].forEach(v => svg.append(K.el('line', { x1: X(v), x2: X(v), y1: T, y2: Y(0), stroke: '#F1F1F1' }), K.el('text', { x: X(v), y: Ht - B + 24, 'text-anchor': 'middle', 'font-size': 16 }, 'UGX ' + K.n(v))));
          for (let v = 0; v <= 70; v += 10) svg.append(K.el('line', { x1: L, x2: W - R, y1: Y(v), y2: Y(v), stroke: '#F1F1F1' }), K.el('text', { x: L - 8, y: Y(v) + 6, 'text-anchor': 'end', 'font-size': 16 }, v));
          svg.append(K.el('line', { x1: L, x2: W - R, y1: Y(0), y2: Y(0), stroke: '#111111' }), K.el('line', { x1: L, x2: L, y1: T, y2: Y(0), stroke: '#111111' }),
            K.el('text', { x: (L + W - R) / 2, y: Ht - 8, 'text-anchor': 'middle', 'font-size': 17 }, 'Amount (each step is ten times the one before)'),
            K.el('text', { x: 18, y: (T + Ht - B) / 2, 'text-anchor': 'middle', 'font-size': 17, transform: `rotate(-90 18 ${(T + Ht - B) / 2})` }, 'Days to file'));
          P.forEach(c => svg.append(K.el('circle', { cx: X(c[1]), cy: Y(c[3]), r: 6, fill: c[4] ? S2.red : S2.green, opacity: 0.55 })));
          order.forEach(i => svg.append(K.el('line', { x1: X(a), y1: Y(d), x2: X(P[i][1]), y2: Y(P[i][3]), stroke: '#111111', 'stroke-width': 2 }),
            K.el('circle', { cx: X(P[i][1]), cy: Y(P[i][3]), r: 9, fill: P[i][4] ? S2.red : S2.green, stroke: '#111111', 'stroke-width': 3 })));
          const star = []; for (let i = 0; i < 10; i++) { const r = i % 2 ? 7 : 16, t = Math.PI * i / 5 - Math.PI / 2; star.push((X(a) + r * Math.cos(t)) + ',' + (Y(d) + r * Math.sin(t))); }
          svg.append(K.el('polygon', { points: star.join(' '), fill: '#E0BE36', stroke: '#111111', 'stroke-width': 2 }));
          const onSlide = scaled && a === D.slide.amount && d === D.slide.days && k === D.slide.k;
          const same = onSlide && order.map(i => P[i][0]).join() === D.slide.ids.join();
          K.clear(out).append(K.el('div', { class: 'row' },
            K.el('div', { class: 'col', style: 'flex:2 1 30rem' }, svg),
            K.el('div', { class: 'col' },
              K.el('div', { class: 'stats' }, K.stat('Paid', paid, 'green'), K.stat('Queried', q, 'red'), K.stat('The vote says', verdict, verdict === 'paid' ? 'green' : 'red')),
              Math.abs(paid - q) === 1 && k > 1 ? K.el('p', {}, K.el('b', {}, 'A close call. '), 'Close votes are the ones to send to a person.') : null,
              K.table(['Claim', 'Amount', 'Days', 'Outcome', scaled ? 'Distance' : 'Distance (raw)'], order.slice(0, 7).map(i => [P[i][0], K.ugx(P[i][1]), P[i][3], S2.word(P[i][4]), scaled ? K.n(dist[i], 2) : K.n(dist[i], 0)]), { num: [1, 2, 4] }),
              k > 7 ? K.el('p', { class: 'label' }, 'The 7 nearest of the ' + k + ' are listed.') : null,
              onSlide ? K.el('p', { class: 'label' }, same ? 'These are the five claims on the slide: E040, E178, E010, E071 and E012.' : 'Warning: these do not match the slide.') : null,
              !scaled ? K.el('p', {}, K.el('b', {}, 'Raw numbers: '), 'amounts run to over a million and days only to 66, so the amount decides and the days are almost ignored. Look at where the lines go.') : null)));
        };
        const sa = K.slider({ label: 'New claim, amount:', min: 10000, max: 1500000, step: 10000, value: D.slide.amount, fmt: K.ugx, oninput: draw });
        const sdy = K.slider({ label: 'New claim, days to file:', min: 0, max: 66, step: 1, value: D.slide.days, fmt: v => v + ' days', oninput: draw });
        const sk = K.slider({ label: 'k, the number of neighbours that vote:', min: 1, max: 15, step: 2, value: D.slide.k, fmt: String, oninput: draw });
        const tick = K.el('input', { type: 'checkbox', checked: 'checked', onchange: ev => { scaled = ev.target.checked; draw(); } });
        box.append(K.el('div', { class: 'row' }, K.el('div', { class: 'col', style: 'flex:1 1 14rem;min-width:14rem' }, sa.el), K.el('div', { class: 'col', style: 'flex:1 1 14rem;min-width:14rem' }, sdy.el), K.el('div', { class: 'col', style: 'flex:1 1 14rem;min-width:14rem' }, sk.el)),
          K.el('label', { style: 'font-weight:700;color:#111111' }, tick, ' Put both features on the same scale first'), out,
          K.say('Ask the room: the new claim was filed after 31 days. Would you pay it? Move k from 5 to 1, then to 15. Does the answer hold? Then untick the box.'),
          K.note('Fictional claims: the 163 with a receipt, from the 240 made by the course script. Neighbours are found live in your browser with the method of the recorded run of ' + D.recorded + ': straight-line (Euclidean) distance after both features are put on one scale. The page starts on the slide’s claim, UGX 450,000 after 31 days.'));
        draw();
      }
    },
    {
      title: 'A tree asks questions',
      intro: 'This is the tree the computer grew from the 240 claims, three questions deep. Set a claim, then follow it down the tree one question at a time until it reaches a leaf.',
      build(box) {
        const D = DATA.s02, out = K.el('div'); let asked = 0, receipt = false;
        /* lay the tree out: leaves left to right, each question above the middle of its two branches */
        const nodes = []; let leafX = 0;
        const W = 1120, bw = 148, bh = 62, rowH = 112, top = 14;
        const place = (nd, depth, parent, side) => {
          const me = { nd, depth, parent, side }; nodes.push(me);
          if (nd.leaf) { me.x = 80 + leafX * ((W - 160) / 6); leafX++; } else { me.l = place(nd.left, depth + 1, me, 'no'); me.r = place(nd.right, depth + 1, me, 'yes'); me.x = (me.l.x + me.r.x) / 2; }
          me.y = top + depth * rowH; return me;
        };
        const root = place(D.tree, 0, null, null);
        const qText = nd => nd.feature.startsWith('receipt') ? ['Receipt', 'attached?'] : nd.feature.startsWith('amount') ? ['Amount over', K.ugx(nd.thr * 1000) + '?'] : ['Filed after more', 'than ' + Math.floor(nd.thr) + ' days?'];
        const yes = (nd, c) => (nd.feature.startsWith('receipt') ? c.receipt : nd.feature.startsWith('amount') ? c.amount / 1000 : c.days) > nd.thr;
        const draw = () => {
          const c = { amount: sa.get(), days: sdy.get(), receipt: receipt ? 1 : 0 };
          const path = [root]; while (!path[path.length - 1].nd.leaf) { const m = path[path.length - 1]; path.push(yes(m.nd, c) ? m.r : m.l); }
          asked = Math.min(asked, path.length - 1);
          const seen = new Set(path.slice(0, asked + 1)), here = path[asked], atLeaf = !!here.nd.leaf;
          const svg = K.el('svg', { viewBox: `0 0 ${W} ${top + 3 * rowH + bh + 10}`, width: '100%', style: `max-width:${W}px` });
          nodes.forEach(m => { if (!m.parent) return; const on = seen.has(m);
            svg.append(K.el('line', { x1: m.parent.x, y1: m.parent.y + bh, x2: m.x, y2: m.y, stroke: on ? '#AE2525' : '#CFCFCF', 'stroke-width': on ? 5 : 2 }),
              K.el('text', { x: (m.parent.x + m.x) / 2 + (m.side === 'no' ? -12 : 12), y: (m.parent.y + bh + m.y) / 2 + 2, 'text-anchor': m.side === 'no' ? 'end' : 'start', 'font-size': 16, 'font-weight': on ? 700 : 400, style: on ? 'fill:#AE2525' : 'fill:#666666' }, m.side)); });
          nodes.forEach(m => { const on = seen.has(m), cur = m === here, nd = m.nd;
            const fill = nd.leaf ? (on ? (nd.leaf === 'paid' ? S2.green : S2.red) : '#FFFFFF') : cur ? '#E0BE36' : on ? '#FBF3CF' : '#FFFFFF';
            const ink = nd.leaf && on ? 'fill:#FFFFFF' : on ? 'fill:#111111' : 'fill:#666666';
            const lines = nd.leaf ? [nd.leaf, nd.counts[nd.leaf] + ' of ' + nd.n] : qText(nd);
            svg.append(K.el('rect', { x: m.x - bw / 2, y: m.y, width: bw, height: bh, rx: nd.leaf ? 28 : 6, fill, stroke: on ? '#111111' : '#CFCFCF', 'stroke-width': cur ? 4 : 2 }),
              K.el('text', { x: m.x, y: m.y + 25, 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 700, style: ink }, lines[0]),
              K.el('text', { x: m.x, y: m.y + 47, 'text-anchor': 'middle', 'font-size': 16, style: ink }, lines[1])); });
          const steps = path.slice(0, asked).map((m, i) => K.el('li', {}, qText(m.nd).join(' ') + ' ', K.el('b', {}, path[i + 1].side === 'yes' ? 'Yes.' : 'No.')));
          next.disabled = atLeaf; next.textContent = asked === 0 ? 'Ask the first question' : 'Ask the next question';
          K.clear(out).append(svg, K.el('div', { class: 'row' },
            K.el('div', { class: 'col' }, K.el('p', {}, 'The claim: ', K.el('b', {}, K.ugx(c.amount)), ', ', K.el('b', {}, receipt ? 'receipt attached' : 'no receipt'), ', filed after ', K.el('b', {}, c.days + ' days'), '.'),
              steps.length ? K.el('ol', { style: 'margin:.2rem 0' }, steps) : K.el('p', { class: 'label' }, 'A new claim starts at the top.')),
            K.el('div', { class: 'col' }, atLeaf ? [K.el('div', { class: 'stats' }, K.stat('The tree says', here.nd.leaf, here.nd.leaf === 'paid' ? 'green' : 'red'), K.stat('Questions asked', asked)),
              K.el('p', {}, here.nd.n + (here.nd.n === 1 ? ' past claim' : ' past claims') + ' reached this leaf. ' + here.nd.counts[here.nd.leaf] + ' of them ' + (here.nd.counts[here.nd.leaf] === 1 ? 'was ' : 'were ') + here.nd.leaf + '.' + (here.nd.n < 6 ? ' A rule built on so few claims deserves little trust.' : ''))]
              : K.el('p', { class: 'label' }, 'Gold box: the question the claim is waiting at. Round boxes are leaves: the answer, and how many of the past claims that reached the leaf had it.'))));
        };
        const reset = () => { asked = 0; draw(); };
        const sa = K.slider({ label: 'Amount:', min: 5000, max: 1500000, step: 5000, value: 40000, fmt: K.ugx, oninput: reset });
        const sdy = K.slider({ label: 'Days to file:', min: 0, max: 66, step: 1, value: 9, fmt: v => v + ' days', oninput: reset });
        const tick = K.el('input', { type: 'checkbox', onchange: ev => { receipt = ev.target.checked; reset(); } });
        const next = K.button('Ask the first question', () => { asked++; draw(); });
        const again = K.button('Back to the top', reset, true);
        box.append(K.el('div', { class: 'row' }, K.el('div', { class: 'col', style: 'flex:1 1 14rem;min-width:14rem' }, sa.el), K.el('div', { class: 'col', style: 'flex:1 1 14rem;min-width:14rem' }, sdy.el),
          K.el('div', { class: 'col', style: 'flex:1 1 14rem;min-width:14rem' }, K.el('label', { style: 'font-weight:700;color:#111111;display:block;margin-top:1.2rem' }, tick, ' Receipt attached'))), next, again, out,
          K.say('Ask the room before each press: which way will the claim go? Then ask: could you hand these questions to an auditor? Each path from top to leaf is one plain rule.'),
          K.note('The recorded tree (run of ' + D.recorded + ', fictional claims), the same as on the slides: seven leaves. The page starts on the slide’s claim: UGX 40,000, no receipt, filed after 9 days. The path is worked out live in your browser.'));
        draw();
      }
    },
    {
      title: 'A deeper tree memorises',
      intro: 'When the tree is allowed more questions, it scores better on the claims it learned from. Watch its score on claims it has never seen.',
      build(box) {
        const D = DATA.s02, out = K.el('div');
        const draw = () => {
          const r = D.depths[sl.get()], gap = r.train - r.fair, bestFair = Math.max(...D.depths.map(d => d.fair));
          K.clear(out).append(
            K.bars([{ label: 'Claims it trained on (all 240)', value: r.train, text: K.pct(r.train, 1), colour: '#666666' },
              { label: 'Held-out claims (fair test)', value: r.fair, text: K.pct(r.fair, 1), colour: r.fair >= bestFair - 0.01 ? S2.green : S2.red },
              { label: 'Always say paid', value: D.majority, text: K.pct(D.majority, 1), colour: '#E0BE36' }], { max: 1, labelWidth: 320, width: 900 }),
            K.el('div', { class: 'stats' }, K.stat('Leaves (rules) in the tree', r.leaves), K.stat('Gap between training and held-out', K.n(Math.max(0, Math.round(1000 * gap) / 10), 1) + ' points', gap > 0.05 ? 'red' : '')),
            K.el('p', {}, r.depth === 1 ? 'One question is too few: the tree misses the rule.' : r.depth === null ? 'No limit: every training claim is right, because the tree has grown rules for single slips. On new claims it does worse. That is overfitting.' : 'Two to four questions all score about 93% on held-out claims.'));
        };
        const sl = K.slider({ label: 'Questions the tree may ask (depth):', min: 0, max: D.depths.length - 1, step: 1, value: 0, fmt: i => (D.depths[i].depth === null ? 'no limit' : String(D.depths[i].depth)), oninput: draw });
        box.append(sl.el, out,
          K.say('Ask the room: which tree would you put to work, the one that is 100% right on the claims it has seen, or the one with three questions? A training score flatters; judge a model by its held-out score.'),
          K.note('Recorded results (' + D.recorded + ', fictional claims). Held-out score: the mean of 100 fold scores from 5-fold cross-validation repeated 20 times, as on the slides. Training score: the tree trained on all 240 claims and scored on the same 240, computed by make_s02.py with the same settings. About 8 labels in 100 were flipped at random to imitate slips.'));
        draw();
      }
    }
  ]
};
