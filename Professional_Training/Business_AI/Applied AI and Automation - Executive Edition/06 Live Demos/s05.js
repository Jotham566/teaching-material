/* Session 5: language models. Data: DATA.s05 (made by Build/site_data/make_s05.py with the real GPT-2 small). */
(function () {
  /* append that flattens lists and skips empty items */
  const put = (e, ...kids) => { for (const c of kids.flat(3)) if (c != null && c !== false) e.append(c); return e; };
  const RED = '#AE2525', GOLD = '#E0BE36', GREEN = '#2E7D4F', GREY = '#666666', PALE = '#F1F1F1', INK = '#111111';
  const choices = (labels, onpick) => {
    const btns = labels.map((l, i) => K.el('button', { class: 'go quiet', style: 'display:block;text-align:left;width:100%;font-weight:400;margin:.25rem 0', onclick: () => pick(i) }, l));
    const pick = i => { btns.forEach((b, j) => { b.className = 'go' + (j === i ? '' : ' quiet'); b.style.fontWeight = j === i ? 700 : 400; }); onpick(i); };
    return { el: K.el('div', {}, btns), pick };
  };
  const show = t => '"' + t.replace(/\n/g, '\\n') + '"';        /* a token in quotes, so its leading space can be seen */
  const p1 = x => x >= 0.0995 ? K.n(100 * x, 0) + '%' : x >= 0.00095 ? K.n(100 * x, 1) + '%' : 'under 0.1%';

  DEMOS[5] = {
    title: 'Language models',
    demos: [
      {
        title: 'Tokens',
        intro: 'A model does not read words. A tokenizer first cuts the text into tokens, and each token has an id, its place in a fixed vocabulary of 50,257. Click a sentence to see how GPT-2 cuts it.',
        build(box) {
          const T = DATA.s05.tokens, out = K.el('div', { class: 'col', style: 'flex:2 1 32rem' });
          let ids = false, cur = 0;
          const draw = i => {
            cur = i; const t = T[i], n = t.ids.length;
            put(K.clear(out), 
              K.el('div', { class: 'stats' }, K.stat('Words', t.n_words), K.stat('Tokens', n, n > t.n_words ? 'red' : ''), K.stat('Tokens for each word', K.n(n / t.n_words, 1))),
              K.el('div', { style: 'margin:1rem 0;line-height:2.9' }, t.pieces.map((p, k) => K.el('span', { style: `display:inline-block;white-space:pre;line-height:1.3;text-align:center;font-family:"Courier New",monospace;font-size:1.5rem;font-weight:700;color:${INK};background:${k % 2 ? GOLD : PALE};border:1.5px solid ${INK};border-radius:.3rem;padding:.15rem .35rem;margin:.15rem .12rem` },
                p, ids ? K.el('div', { style: 'font-size:.8rem;font-weight:400' }, K.n(t.ids[k])) : null))),
              K.bars([{ label: 'Words', value: t.n_words, colour: GREY }, { label: 'Tokens', value: n, colour: GOLD }], { max: 20, labelWidth: 110 }),
              K.button(ids ? 'Hide the token ids' : 'Show the token ids', () => { ids = !ids; draw(cur); }, true),
              K.el('p', { class: 'label' }, 'Each box is one token. A space before a word belongs to the token, so some boxes start with a gap. The same token always has the same id.'));
          };
          const ch = choices(T.map(t => t.text), draw);
          put(box, K.el('div', { class: 'row' }, K.el('div', { class: 'col' }, K.el('h3', { style: 'margin:.2rem 0' }, 'Click a sentence'), ch.el), out),
            K.say('Ask the room: which sentences need the most tokens for each word, and why? Providers set prices and limits in tokens, so what does that mean for amounts, names and local languages?'),
            K.note('Cut by the real GPT-2 tokenizer on ' + DATA.s05.made + ' (make_s05.py). The first five sentences are the recorded run of 6 November 2026 and match it: the Mbale sentence is 8 words and 11 tokens. Other models cut text differently. The page cannot cut a sentence you type: that needs the tokenizer files.'));
          ch.pick(0);
        }
      },
      {
        title: 'Next token and temperature',
        intro: 'GPT-2 gives every possible next token a score, called a logit. Softmax turns the scores into probabilities, and sampling draws one token by chance. Temperature divides every score first. Move the slider, then press "Pick one" several times.',
        build(box) {
          const D = DATA.s05, out = K.el('div'), tallyBox = K.el('div'), SHOWN = 10;
          let P = D.next[0], tally = {}, seq = [];
          const probs = () => {
            const T = sl.get(), w = P.top.map(t => Math.exp(t.z / T)), other = Math.exp(P.rest[T.toFixed(1)]);
            const tot = w.reduce((s, x) => s + x, 0) + other;
            return { p: w.map(x => x / tot), rest: other / tot };
          };
          const drawTally = () => {
            const n = seq.length, rows = Object.entries(tally).sort((a, b) => b[1] - a[1]);
            put(K.clear(tallyBox), K.el('h3', {}, n ? n + ' picks at temperature ' + sl.get().toFixed(1) + ': ' + rows.length + (rows.length === 1 ? ' token, every time' : ' different tokens') : 'No picks yet'),
              n ? K.el('div', { style: 'line-height:2.2' }, seq.slice(-40).map(t => K.el('span', { class: 'chip', style: 'white-space:pre;font-size:1.05rem' }, t))) : null,
              n ? K.table(['Token', 'Times picked'], rows.slice(0, 8).map(r => [r[0], r[1]]), { num: [1] }) : K.el('p', { class: 'label' }, 'Each pick draws one next token by chance, in proportion to the bars.'),
              rows.length > 8 ? K.el('p', { class: 'label' }, 'and ' + (rows.length - 8) + ' more tokens picked less often.') : null);
          };
          const reset = () => { tally = {}; seq = []; drawTally(); };
          const pick = k => {
            const { p } = probs();
            for (let j = 0; j < k; j++) {
              let r = Math.random(), name = 'a rare token (outside the top ' + D.keep + ')';
              for (let i = 0; i < p.length; i++) { r -= p[i]; if (r < 0) { name = show(P.top[i].t); break; } }
              tally[name] = (tally[name] || 0) + 1; seq.push(name);
            }
            drawTally();
          };
          const draw = () => {
            const T = sl.get(), { p } = probs(), shown = p.slice(0, SHOWN), others = 1 - shown.reduce((s, x) => s + x, 0);
            const a = P.top[0], b = P.top[1], gap = a.logit - b.logit;
            const items = shown.map((x, i) => ({ label: show(P.top[i].t), value: x, text: p1(x), colour: i === 0 ? GOLD : GREY }));
            items.push({ label: 'all other ' + K.n(P.vocab - SHOWN) + ' tokens', value: others, text: p1(others), colour: RED });
            put(K.clear(out), 
              K.el('p', { style: 'font-size:1.3rem;margin:.4rem 0' }, 'Prompt: ', K.el('b', {}, P.prompt), K.el('span', { style: 'color:' + RED + ';font-weight:700' }, ' ___')),
              K.bars(items, { max: 1, labelWidth: 290, width: 900 }),
              K.el('p', { class: 'label' }, 'In words: divide every score by the temperature (' + T.toFixed(1) + '), take e to each result, then divide each by the total so that the shares add up to 100%. Temperature 1 changes nothing. ' +
                'Example: the scores of ' + show(a.t) + ' and ' + show(b.t) + ' are ' + K.n(a.logit, 2) + ' and ' + K.n(b.logit, 2) + ', a gap of ' + K.n(gap, 2) + '. Divided by ' + T.toFixed(1) + ' the gap is ' + K.n(gap / T, 2) +
                ', so ' + show(a.t) + ' is ' + K.n(Math.exp(gap / T), Math.exp(gap / T) < 100 ? 1 : 0) + ' times as likely as ' + show(b.t) + '.'));
          };
          const sl = K.slider({ label: 'Temperature:', min: 0.1, max: 2, step: 0.1, value: 1, fmt: v => v.toFixed(1) + (v < 0.95 ? '  (low: sharpens)' : v > 1.05 ? '  (high: flattens)' : '  (the model as trained)'), oninput: () => { draw(); reset(); } });
          const ch = choices(D.next.map(n => n.prompt + ' ___'), i => { P = D.next[i]; draw(); reset(); });
          put(box, K.el('div', { class: 'row' },
            K.el('div', { class: 'col', style: 'flex:1 1 18rem' }, K.el('h3', { style: 'margin:.2rem 0' }, 'Click a prompt'), ch.el),
            K.el('div', { class: 'col', style: 'flex:2.4 1 36rem' }, sl.el, out,
              K.el('div', {}, K.button('Pick one', () => pick(1)), K.button('Pick 20', () => pick(20)), K.button('Clear the picks', reset, true)),
              K.el('div', { class: 'card', style: 'margin-top:.6rem' }, tallyBox))),
            K.say('Ask the room: at temperature 0.2, press "Pick 20". How many different tokens come out? Then try 1.8. Which setting would you want for a contract summary, and which for naming products?'),
            K.note('Real GPT-2 small scores, stored by make_s05.py on ' + D.made + ' (one pass, no sampling); they match the recorded runs of 6 and 11 November 2026. The shares are exact over all 50,257 tokens: the page holds the scores of the top ' + D.keep +
              ' tokens and, for each temperature step, the combined weight of all the others. The bars and the picks are worked out live in your browser, so your picks will differ each time. A pick outside the top ' + D.keep + ' is shown as "a rare token".'));
          ch.pick(0);
        }
      },
      {
        title: 'The token "bank" inside the model',
        intro: 'The token " bank" has one id, 3,331, so it starts as the same vector whether it is a river bank or a money bank. The model has 12 blocks. Move the slider through them and watch the vectors for the two meanings move apart.',
        build(box) {
          const Bk = DATA.s05.bank, out = K.el('div');
          const L = [['river_1|river_2', 'River with river', GREEN], ['money_1|money_2', 'Money with money', GOLD], ['river_2|money_1', 'River with money', RED]];
          const chart = b => {
            const W = 760, H = 330, x0 = 70, y0 = 20, pw = W - x0 - 30, ph = H - y0 - 60, lo = 0.6, X = i => x0 + pw * i / 12, Y = v => y0 + ph * (1 - (v - lo) / (1 - lo));
            const svg = K.el('svg', { viewBox: `0 0 ${W} ${H}`, width: '100%', style: `max-width:${W}px` });
            [0.6, 0.7, 0.8, 0.9, 1].forEach(v => svg.append(K.el('line', { x1: x0, x2: x0 + pw, y1: Y(v), y2: Y(v), stroke: '#CFCFCF' }), K.el('text', { x: x0 - 8, y: Y(v) + 6, 'text-anchor': 'end', 'font-size': 16 }, v.toFixed(1))));
            for (let i = 0; i <= 12; i += 2) svg.append(K.el('text', { x: X(i), y: H - 34, 'text-anchor': 'middle', 'font-size': 16 }, i));
            svg.append(K.el('text', { x: x0 + pw / 2, y: H - 8, 'text-anchor': 'middle', 'font-size': 16 }, 'Blocks passed (0 = the input to block 1). The scale starts at 0.6, not 0.'));
            svg.append(K.el('line', { x1: X(b), x2: X(b), y1: y0, y2: y0 + ph, stroke: INK, 'stroke-width': 2, 'stroke-dasharray': '6 4' }));
            L.forEach(([k, , col]) => {
              svg.append(K.el('polyline', { points: Bk.pairs[k].map((v, i) => X(i) + ',' + Y(v)).join(' '), fill: 'none', stroke: col, 'stroke-width': 4 }));
              svg.append(K.el('circle', { cx: X(b), cy: Y(Bk.pairs[k][b]), r: 8, fill: col, stroke: INK, 'stroke-width': 1.5 }));
            });
            return svg;
          };
          const draw = () => {
            const b = sl.get();
            put(K.clear(out), K.el('div', { class: 'row' },
              K.el('div', { class: 'col', style: 'flex:1 1 24rem' },
                K.el('div', { class: 'stats' }, L.map(([k, lab, col]) => K.stat(lab, Bk.pairs[k][b].toFixed(2), col === RED ? 'red' : col === GREEN ? 'green' : ''))),
                K.bars(L.map(([k, lab, col]) => ({ label: lab, value: Bk.pairs[k][b], text: Bk.pairs[k][b].toFixed(2), colour: col })), { max: 1, labelWidth: 190 }),
                K.el('p', { class: 'label' }, 'Cosine similarity of the 768 numbers of " bank" in two sentences. 1.00 means the same direction.'),
                K.table(['', 'Sentence (the last token is " bank")'], [['River 1', Bk.sentences.river_1], ['River 2', Bk.sentences.river_2], ['Money 1', Bk.sentences.money_1], ['Money 2', Bk.sentences.money_2]]),
                K.el('p', { class: 'label' }, 'River with river: River 1 and River 2. Money with money: Money 1 and Money 2. River with money: River 2 and Money 1, the pair on the slide.')),
              K.el('div', { class: 'col', style: 'flex:1.3 1 28rem' }, chart(b))));
          };
          const sl = K.slider({ label: 'After block:', min: 0, max: 12, step: 1, value: 0, fmt: v => v === 0 ? '0  (the input: token row plus position row)' : v + ' of 12', oninput: draw });
          put(box, sl.el, out,
            K.say('Ask the room: at the input all three scores are about 1.00. Why? Then move the slider to block 6. What let " bank" take in "river" or "loan" from the earlier tokens? That step is self-attention.'),
            K.note('Real GPT-2 small, the same method as the recorded run of 20 November 2026 (bank_run.py), which kept blocks 0, 6 and 12; make_s05.py recomputed every block on ' + DATA.s05.made + ' and checks that those three match (0.75 for river with money after block 6, as on the slide). After block 12 all pairs are near 0.99 again; the course did not investigate why, so say so if asked. Four invented sentences.'));
          draw();
        }
      }
    ]
  };
})();
