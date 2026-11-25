/* Session 4: words as numbers. Data: DATA.s04 (made by Build/site_data/make_s04.py with the real model all-MiniLM-L6-v2). */
(function () {
  /* append that flattens lists and skips empty items */
  const put = (e, ...kids) => { for (const c of kids.flat(3)) if (c != null && c !== false) e.append(c); return e; };
  const RED = '#AE2525', GOLD = '#E0BE36', GREEN = '#2E7D4F', GREY = '#666666', PALE = '#F1F1F1';
  const dot = (a, b) => { let s = 0; for (let i = 0; i < a.length; i++) s += a[i] * b[i]; return s; };
  const f2 = x => x.toFixed(2);
  /* a column of clickable choices; returns {el, pick(i)} */
  const choices = (labels, onpick, o = {}) => {
    const btns = labels.map((l, i) => K.el('button', { class: 'go quiet', style: 'display:block;text-align:left;width:100%;font-weight:400;margin:.25rem 0', onclick: () => pick(i) }, l));
    const pick = i => { btns.forEach((b, j) => { b.className = 'go' + (j === i ? '' : ' quiet'); b.style.fontWeight = j === i ? 700 : 400; }); onpick(i); };
    return { el: K.el('div', o.inline ? { class: 'subtabs', style: 'border:0' } : {}, btns), pick, btns };
  };
  /* one row of a ranked list: text on the left, a bar and a score on the right */
  const barRow = (left, value, colour, max) => K.el('div', { style: 'display:flex;gap:.8rem;align-items:center;border-bottom:1px solid #CFCFCF;padding:.35rem 0' },
    K.el('div', { style: 'flex:1 1 55%' }, left),
    K.el('div', { style: 'flex:1 1 30%;background:' + PALE + ';height:1.3rem;border-radius:3px' }, K.el('div', { style: `width:${Math.max(0, 100 * value / (max || 1))}%;height:100%;background:${colour};border-radius:3px` })),
    K.el('div', { style: 'flex:0 0 3.2rem;font-weight:700;text-align:right' }, f2(value)));
  const markWord = (text, word, plain) => { const parts = text.split(new RegExp('\\b(' + word + ')\\b', 'i')); return K.el('span', {}, parts.map((p, i) => i % 2 ? K.el('b', { style: plain ? 'text-decoration:underline' : 'color:' + RED }, p) : p)); };

  DEMOS[4] = {
    title: 'Words as numbers',
    demos: [
      {
        title: 'Count the words',
        intro: 'A bag of words turns a message into word counts. Type two short messages. The page counts the words of each and works out the cosine similarity of the two count vectors, step by step.',
        build(box) {
          const out = K.el('div');
          const words = t => (t.toLowerCase().match(/[\p{L}\p{N}']+/gu) || []);
          const mk = (label, value) => { const inp = K.el('input', { type: 'text', value, style: 'width:100%;font-size:1.2rem' }); inp.addEventListener('input', draw); return { inp, el: K.el('div', { class: 'ctl col' }, K.el('label', {}, label), inp) }; };
          function draw() {
            const wa = words(a.inp.value), wb = words(b.inp.value), vocab = [...new Set([...wa, ...wb])];
            const ca = vocab.map(w => wa.filter(x => x === w).length), cb = vocab.map(w => wb.filter(x => x === w).length);
            const prod = vocab.map((w, i) => ca[i] * cb[i]), d = prod.reduce((s, x) => s + x, 0);
            const sa = ca.reduce((s, x) => s + x * x, 0), sb = cb.reduce((s, x) => s + x * x, 0), la = Math.sqrt(sa), lb = Math.sqrt(sb);
            K.clear(out);
            if (!wa.length || !wb.length) { out.append(K.el('p', {}, 'Type at least one word in each box.')); return; }
            const cos = d / (la * lb), shared = vocab.filter((w, i) => prod[i] > 0);
            const sq = c => c.filter(x => x > 0).map(x => x + ' × ' + x).join(' + ');
            out.append(K.el('div', { class: 'row' },
              K.el('div', { class: 'col card' }, K.el('h3', {}, 'The vocabulary: ' + vocab.length + ' different words, so ' + vocab.length + ' dimensions'),
                K.table(['Word', 'Count in A', 'Count in B', 'A × B'], vocab.map((w, i) => [w, ca[i], cb[i], prod[i]]), { num: [1, 2, 3], hits: vocab.map((w, i) => prod[i] > 0 ? i : -1).filter(i => i >= 0) }),
                K.el('p', { class: 'label' }, 'Gold rows: words that both messages contain.')),
              K.el('div', { class: 'col' },
                K.el('div', { class: 'stats' }, K.stat('Cosine similarity', f2(cos), cos === 0 ? 'red' : ''), K.stat('Shared words', shared.length ? shared.join(', ') : 'none')),
                K.el('div', { class: 'card', style: 'margin-top:.8rem' }, K.el('h3', {}, 'The working, in words'),
                  K.el('p', {}, K.el('b', {}, 'Dot product: '), 'multiply the matching counts and add them up: ' + (shared.length ? prod.filter(x => x > 0).join(' + ') + ' = ' : '') + d + '.'),
                  K.el('p', {}, K.el('b', {}, 'Length of A: '), 'the square root of ' + sq(ca) + ' = square root of ' + sa + ' = ' + f2(la) + '.'),
                  K.el('p', {}, K.el('b', {}, 'Length of B: '), 'the square root of ' + sq(cb) + ' = square root of ' + sb + ' = ' + f2(lb) + '.'),
                  K.el('p', {}, K.el('b', {}, 'Cosine similarity: '), 'the dot product divided by both lengths: ' + d + ' ÷ (' + f2(la) + ' × ' + f2(lb) + ') = ', K.el('b', {}, f2(cos)), '.')))));
          }
          const a = mk('Message A', 'the invoice is late'), b = mk('Message B', 'the rice is late');
          const set = (x, y) => { a.inp.value = x; b.inp.value = y; draw(); };
          put(box, K.el('div', { class: 'row' }, a.el, b.el),
            K.el('div', {}, K.button('Slide: S2 with S3', () => set('the invoice is late', 'the rice is late'), true), K.button('Slide: S2 with S1', () => set('the invoice is late', 'send the invoice'), true),
              K.button('Same words, other order', () => set('dog bites man', 'man bites dog'), true), K.button('Same meaning, no shared word', () => set('heavy rain floods the road', 'flood stops delivery'), true)),
            out,
            K.say('Ask the room: which shared words say something about the topic, and which are filler such as "the" and "is"? Then type two messages that mean the same with no shared word. What score do they get?'),
            K.note('Worked live in your browser for anything you type. The first two buttons are the three short invented messages of the slides: S2 with S3 gives 0.75 and S2 with S1 gives 0.58. Every word counts the same here; TF-IDF weights come next in the session.'));
          draw();
        }
      },
      {
        title: 'The word "bank"',
        intro: 'Each sentence below was turned into an embedding of 384 numbers by a real model. Click a sentence. The others are ranked by cosine similarity with it. Watch what sets the score: the shared word "bank", or the meaning.',
        build(box) {
          const B = DATA.s04.bank, out = K.el('div', { class: 'col', style: 'flex:2 1 30rem' });
          const hasBank = s => /\bbank\b/i.test(s);
          const show = i => {
            const rows = B.sentences.map((s, j) => ({ s, j, c: dot(B.v[i], B.v[j]) })).filter(r => r.j !== i).sort((x, y) => y.c - x.c);
            put(K.clear(out), K.el('h3', { style: 'margin:.2rem 0' }, 'Closest in meaning to: "' + B.sentences[i] + '"'),
              rows.map(r => barRow(K.el('span', {}, markWord(r.s, 'bank'), hasBank(r.s) && hasBank(B.sentences[i]) ? K.el('span', { class: 'tag gold', style: 'margin-left:.4rem' }, 'shares "bank"') : null), r.c, hasBank(r.s) ? GOLD : GREY, 1)),
              K.el('p', { class: 'label' }, 'Gold bars: sentences that contain the word "bank". Scores are cosine similarity, from 0 (nothing in common) to 1 (same direction). Compare scores only within one ranking.'));
          };
          const ch = choices(B.sentences.map(s => markWord(s, 'bank', true)), show);
          put(box, K.el('div', { class: 'row' }, K.el('div', { class: 'col' }, K.el('h3', { style: 'margin:.2rem 0' }, 'Click a sentence'), ch.el), out),
            K.say('Ask the room before you click "The bank approved my loan.": which will come first, the picnic on the river bank, or the lender sentence that has no word in common?'),
            K.note('Real embeddings from all-MiniLM-L6-v2, made on ' + DATA.s04.made + ' by make_s04.py; the scores are worked out in your browser from the stored vectors. The first four sentences are the recorded run of 20 November 2026 on the slide (0.28, 0.49, 0.71, 0.18). All sentences are invented. A keyword search for "bank" would return every gold sentence.'));
          ch.pick(1);
        }
      },
      {
        title: 'Search by meaning',
        intro: 'Semantic search: describe something in plain words and the model finds the passage closest in meaning. Beside it, a keyword search sees only shared words. Click a description and compare the two top threes.',
        build(box) {
          const D = DATA.s04, out = K.el('div'), qbox = K.el('div');
          let S = D.sets[0];
          const top3 = (S, scores) => scores.map((c, i) => ({ c, p: S.passages[i] })).sort((x, y) => y.c - x.c);
          const card = (title, rows, want, empty, colour) => K.el('div', { class: 'col card' }, K.el('h3', {}, title),
            rows.length ? rows.map((r, k) => K.el('div', { style: 'border-bottom:1px solid #CFCFCF;padding:.4rem 0' },
              barRow(K.el('span', {}, K.el('b', {}, (k + 1) + '. ' + r.p.head), r.p.id === want ? K.el('span', { class: 'tag green', style: 'margin-left:.5rem' }, 'right answer') : null), r.c, r.p.id === want ? GREEN : colour, 1),
              K.el('div', { class: 'label' }, r.p.text))) : K.el('p', { style: 'font-size:1.2rem;color:' + RED + ';font-weight:700' }, empty));
          const showQ = qi => {
            const q = S.questions[qi], sem = top3(S, S.passages.map(p => dot(p.v, q.v))), kw = top3(S, q.kw).filter(r => r.c > 0);
            const rank = sem.findIndex(r => r.p.id === q.want) + 1, krank = kw.findIndex(r => r.p.id === q.want) + 1;
            const right = S.passages.find(p => p.id === q.want);
            const place = r => r === 0 ? 'not found' : ['first', 'second', 'third'][r - 1] || 'place ' + r;
            put(K.clear(out), 
              K.el('p', { style: 'font-size:1.25rem;margin:.6rem 0' }, 'Description: ', K.el('b', {}, '"' + q.text + '"')),
              K.el('div', { class: 'stats' }, K.stat('The right answer', right.head), K.stat('Search by meaning puts it', place(rank), rank === 1 ? 'green' : 'red'), K.stat('Keyword search puts it', place(krank), krank === 1 ? 'green' : 'red')),
              K.el('div', { class: 'row' },
                card('Search by meaning: top three by cosine similarity', sem.slice(0, 3), q.want, '', GREY),
                card('Keyword search: top three by shared words (TF-IDF)', kw.slice(0, 3), q.want, 'No passage shares a word with the description.', GOLD)),
              K.el('p', { class: 'label' }, (q.recorded ? 'This description is in the recorded run of 6 November 2026 (' + q.id + ' on the slides); the scores match it. ' : 'An extra description, embedded on ' + D.made + ' with the same model. ') +
                'The keyword search ignores common English words such as "the" and "our", and a word must match exactly.'));
          };
          const showSet = si => {
            S = D.sets[si];
            const ch = choices(S.questions.map(q => q.text + (q.recorded ? '' : '  (extra)')), showQ);
            put(K.clear(qbox), K.el('h3', { style: 'margin:.2rem 0' }, 'Click a plain description'), ch.el);
            ch.pick(0);
          };
          const sets = choices(D.sets.map(s => s.title + ' (10 passages)'), showSet, { inline: true });
          sets.btns.forEach(b => { b.style.display = 'inline-block'; b.style.width = 'auto'; });
          put(box, sets.el, K.el('div', { class: 'row' }, K.el('div', { class: 'col', style: 'flex:1 1 20rem' }, qbox), K.el('div', { class: 'col', style: 'flex:2.2 1 34rem' }, out)),
            K.say('Ask the room: in Finance, click "Make sure our books match what the bank says." Why does bad debt write-off beat bank reconciliation? Semantic search gives a shortlist, and a person picks from it.'),
            K.note('Real embeddings from all-MiniLM-L6-v2 (384 numbers each, length 1); cosine similarity worked out in your browser from the stored vectors. Keyword scores: the same TF-IDF as the recorded run, computed by make_s04.py. Recorded run of 6 November 2026, 12 searches: right answer first ' +
              D.summary.emb_hit1 + ', in the top three ' + D.summary.emb_hit3 + '; keyword search first ' + D.summary.kw_hit1 + '. All passages are invented. The page cannot embed a description you type: that needs the model.'));
          sets.pick(0);
        }
      }
    ]
  };
})();
