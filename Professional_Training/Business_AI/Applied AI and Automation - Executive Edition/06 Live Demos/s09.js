/* Session 9: giving a model your knowledge. Data: DATA.s09 (made by Build/site_data/make_s09.py with the real model all-MiniLM-L6-v2). */
(function () {
  /* append that flattens lists and skips empty items */
  const put = (e, ...kids) => { for (const c of kids.flat(3)) if (c != null && c !== false) e.append(c); return e; };
  const RED = '#AE2525', GOLD = '#E0BE36', GREEN = '#2E7D4F', GREY = '#666666', PALE = '#F1F1F1', INK = '#111111';
  const dot = (a, b) => { let s = 0; for (let i = 0; i < a.length; i++) s += a[i] * b[i]; return s; };
  const f2 = x => x.toFixed(2);
  const choices = (labels, onpick, inline) => {
    const btns = labels.map((l, i) => K.el('button', { class: 'go quiet', style: inline ? 'font-weight:400' : 'display:block;text-align:left;width:100%;font-weight:400;margin:.25rem 0', onclick: () => pick(i) }, l));
    const pick = i => { btns.forEach((b, j) => { b.className = 'go' + (j === i ? '' : ' quiet'); b.style.fontWeight = j === i ? 700 : 400; }); onpick(i); };
    return { el: K.el('div', {}, btns), pick };
  };
  const scoreBar = (value, colour) => K.el('div', { style: 'display:flex;gap:.6rem;align-items:center' },
    K.el('div', { style: 'flex:1;background:' + PALE + ';height:1.2rem;border-radius:3px' }, K.el('div', { style: `width:${Math.max(0, 100 * value)}%;height:100%;background:${colour};border-radius:3px` })),
    K.el('div', { style: 'flex:0 0 3rem;font-weight:700;font-size:1.2rem;text-align:right' }, f2(value)));
  /* text with the given fragments shown in bold green */
  const mark = (text, frags) => {
    let parts = [text];
    frags.forEach(f => { parts = parts.flatMap(p => typeof p !== 'string' ? [p] : p.split(f).flatMap((s, i) => i ? [K.el('b', { style: 'color:' + GREEN }, f), s] : [s])); });
    return K.el('span', {}, parts);
  };

  DEMOS[9] = {
    title: 'Giving a model your knowledge',
    demos: [
      {
        title: 'Find the clause',
        intro: 'This is the retriever of RAG at work. The staff handbook is cut into 30 chunks, one per clause, and each has an embedding. Click a question: the page scores all 30 clauses by cosine similarity and keeps the top three (k = 3).',
        build(box) {
          const D = DATA.s09, out = K.el('div', { class: 'col', style: 'flex:2 1 34rem' });
          const showQ = qi => {
            const q = D.questions[qi], ranked = D.chunks.map(c => ({ c, s: dot(c.v, q.v) })).sort((a, b) => b.s - a.s);
            const has = q.clause !== 'none', rank = ranked.findIndex(r => r.c.id === q.clause) + 1;
            put(K.clear(out), 
              K.el('p', { style: 'font-size:1.25rem;margin:.2rem 0 .6rem' }, K.el('b', {}, q.text)),
              K.el('div', { class: 'stats' },
                K.stat('Does the handbook answer it?', has ? 'Yes, clause ' + q.clause : 'No', has ? 'green' : 'red'),
                K.stat('Top score', f2(ranked[0].s)),
                has ? K.stat('The right clause came', ['first', 'second', 'third'][rank - 1] || 'place ' + rank, rank === 1 ? 'green' : 'red') : K.stat('A clause still came back', 'clause ' + ranked[0].c.id, 'red')),
              K.el('h3', { style: 'margin:.8rem 0 .2rem' }, 'The top three of 30 clauses, sent to the model'),
              ranked.slice(0, 3).map((r, k) => K.el('div', { class: 'card', style: 'margin:.4rem 0;' + (r.c.id === q.clause ? 'border:2.5px solid ' + GREEN : '') },
                K.el('div', {}, K.el('b', {}, (k + 1) + '. Clause ' + r.c.id), K.el('span', { class: 'label' }, '  ' + D.sections[r.c.id.split('.')[0]]), r.c.id === q.clause ? K.el('span', { class: 'tag green', style: 'margin-left:.5rem' }, 'holds the answer') : null),
                scoreBar(r.s, r.c.id === q.clause ? GREEN : has ? GREY : RED), K.el('div', {}, r.c.text))),
              K.el('p', {}, K.el('b', {}, has ? 'Checked answer: ' : 'What a careful answer says: '), q.answer + (has ? '.' : '')),
              K.el('p', { class: 'label' }, q.recorded ? 'Question ' + q.id + ' of the recorded run of 6 November 2026; the scores match it.' : 'An extra question, embedded on ' + D.made + ' with the same model. The answer was read from the handbook by a person.'));
          };
          const ch = choices(D.questions.map(q => (q.recorded ? q.id + '. ' : '') + q.text + (q.recorded ? '' : '  (extra)')), showQ);
          put(box, K.el('div', { class: 'row' }, K.el('div', { class: 'col', style: 'flex:1 1 22rem' }, K.el('h3', { style: 'margin:.2rem 0' }, 'Click a question'), ch.el), out),
            K.say('Click Q03, then Q09. The scores are 0.73 and 0.70. Ask the room which question the handbook answers. A high score means the topics are close. It does not mean the answer is there.'),
            K.note('Real embeddings from all-MiniLM-L6-v2 (384 numbers each, length 1), stored by make_s09.py; the cosine scores of all 30 clauses are worked out in your browser. Nile Valley Foods and its handbook are fictional. The page cannot embed a question you type, because that needs the model.'));
          ch.pick(2);
        }
      },
      {
        title: 'Chunk size',
        intro: 'Chunking is cutting a document into chunks. The retriever can only fetch the chunks we made. Switch the way the same handbook is cut and see whether the top chunk still holds the whole answer.',
        build(box) {
          const D = DATA.s09, out = K.el('div'), Q = D.questions.filter(q => D.needles[q.id]);
          let way = 0, qi = 2;
          const top = (W, q) => { let b = 0, bs = -2; const s = W.v.map(v => dot(v, q.v)); s.forEach((x, i) => { if (x > bs) { bs = x; b = i; } }); return { i: b, s: bs, all: s }; };
          const holds = (text, q) => D.needles[q.id].every(f => text.includes(f));
          const draw = () => {
            const W = D.chunking[way], q = Q[qi], t = top(W, q), ok = holds(W.chunks[t.i], q), nOk = Q.filter(x => holds(W.chunks[top(W, x).i], x)).length;
            const order = t.all.map((s, i) => ({ s, i })).sort((a, b) => b.s - a.s);
            const where = D.needles[q.id].map(f => { const i = W.chunks.findIndex(c => c.includes(f)); return { f, i, rank: order.findIndex(o => o.i === i) + 1 }; });
            const whole = W.chunks.findIndex(c => holds(c, q));
            let why = null;
            if (!ok) why = whole >= 0 ? 'The whole answer sits in another chunk, ranked ' + (order.findIndex(o => o.i === whole) + 1) + ' of ' + W.chunks.length + ' (score ' + f2(t.all[whole]) + ').'
              : 'No chunk holds the whole answer: the cut went through the rule. ' + where.map(w => w.i >= 0 ? '"' + w.f + '" is in the chunk ranked ' + w.rank + ' (score ' + f2(t.all[w.i]) + ')' : '"' + w.f + '" was cut in two').join('; ') + '.';
            put(K.clear(out), 
              K.el('div', { class: 'stats' },
                K.stat('Chunks', W.chunks.length), K.stat('Top chunk holds the whole answer', nOk + ' of ' + Q.length + ' questions', nOk === Q.length ? 'green' : 'red'),
                K.stat('This question', ok ? 'Found' : 'Missed', ok ? 'green' : 'red'), K.stat('Top score', f2(t.s))),
              K.el('div', { class: 'card', style: 'margin:.8rem 0;border:2.5px solid ' + (ok ? GREEN : RED) },
                K.el('h3', {}, 'The top chunk for "' + q.text + '"'),
                K.el('p', { style: 'font-size:1.2rem;font-family:"Courier New",monospace;background:' + PALE + ';padding:.5rem .7rem;border-radius:.3rem' }, mark(W.chunks[t.i], D.needles[q.id])),
                K.el('p', {}, K.el('b', {}, 'The answer must contain: '), D.needles[q.id].map(f => '"' + f + '"').join(' and '), '. ', K.el('b', { style: 'color:' + (ok ? GREEN : RED) }, ok ? 'It is all there, shown in green.' : 'It is not all there.')),
                why ? K.el('p', {}, why) : null),
              K.el('p', { class: 'label' }, 'This is a text check and makes no judgement: the question counts as found when the top chunk contains every listed fragment.'));
          };
          const ways = choices(D.chunking.map(w => w.label), i => { way = i; draw(); }, true);
          const qs = choices(Q.map(q => q.id + '. ' + q.text), i => { qi = i; draw(); });
          put(box, K.el('div', { class: 'ctl' }, K.el('label', {}, 'Cut the handbook:'), ways.el),
            K.el('div', { class: 'row' }, K.el('div', { class: 'col', style: 'flex:1 1 22rem' }, K.el('h3', { style: 'margin:.2rem 0' }, 'The eight questions the handbook answers'), qs.el), K.el('div', { class: 'col', style: 'flex:2 1 34rem' }, out)),
            K.say('With Q03, switch from "By clause" to "Every 150 characters", and ask the room what happened to clause 3.2. Then try 300 characters. The lesson is to look at your chunks, and test.'),
            K.note('The same cuts, model and text check as the recorded run of 6 November 2026 (chunking.py): by clause 8 of 8, every 150 characters 5 of 8, every 300 characters 8 of 8. make_s09.py embedded every chunk again and checks that the result matches; the top chunk is found live in your browser.'));
          qi = 2; ways.pick(0); qs.pick(2);
        }
      },
      {
        title: 'Will it fit?',
        intro: 'Long context means pasting everything into the prompt. One rule sets the limit: instructions and question, plus the pasted or retrieved text, plus the answer, must together be no more than the context window. Move the slider to change the amount of text and see what still fits.',
        build(box) {
          const Bg = DATA.s09.budget, out = K.el('div'), STEPS = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000];
          let win = Bg.gpt2_window;
          const bar = (label, segs, total) => {
            const full = Math.max(win, total), wp = 100 * win / full;
            return K.el('div', { style: 'margin-top:.6rem' },
              K.el('div', { style: 'font-weight:700;color:' + RED + ';text-align:' + (wp > 50 ? 'right' : 'left') + ';' + (wp > 50 ? 'width:' + wp + '%' : 'margin-left:' + wp + '%') }, 'context window: ' + K.n(win)),
              K.el('div', { style: 'position:relative;height:2.6rem;margin:.2rem 0' },
                K.el('div', { style: 'display:flex;height:2rem;margin-top:.3rem;position:absolute;left:0;right:0;top:0' }, segs.map(([v, fill]) => K.el('div', { style: `flex:0 0 ${100 * v / full}%;min-width:2px;background:${fill};border:1.5px solid ${INK}` }))),
                K.el('div', { style: `position:absolute;top:0;bottom:0;left:calc(${wp}% - 3px);width:5px;background:${RED}` })),
              K.el('div', { class: 'label' }, label));
          };
          const draw = () => {
            const n = STEPS[sl.get()], text = n * Bg.handbook, long = Bg.instructions + text + Bg.answer, rag = Bg.rag_total, fitL = long <= win, fitR = rag <= win;
            put(K.clear(out), 
              K.el('div', { class: 'row' },
                K.el('div', { class: 'col card', style: 'border:2.5px solid ' + (fitL ? GREEN : RED) }, K.el('h3', {}, 'Long context: paste it all'),
                  K.el('div', { class: 'big ' + (fitL ? 'green' : 'red') }, K.n(long) + ' tokens'),
                  K.el('p', { style: 'font-size:1.2rem;font-weight:700;color:' + (fitL ? GREEN : RED) }, fitL ? 'Fits, with ' + K.n(win - long) + ' tokens to spare.' : 'Does not fit: ' + K.n(long - win) + ' tokens too many.'),
                  K.el('p', {}, K.n(Bg.instructions) + ' instructions and question + ' + K.n(n) + ' × ' + K.n(Bg.handbook) + ' pasted text + ' + K.n(Bg.answer) + ' answer = ' + K.n(long) + '.'),
                  bar('Pale: instructions and question. Gold: pasted text. White: answer.', [[Bg.instructions, PALE], [text, GOLD], [Bg.answer, '#FFFFFF']], long)),
                K.el('div', { class: 'col card', style: 'border:2.5px solid ' + (fitR ? GREEN : RED) }, K.el('h3', {}, 'RAG: retrieve the top three chunks'),
                  K.el('div', { class: 'big ' + (fitR ? 'green' : 'red') }, K.n(rag) + ' tokens'),
                  K.el('p', { style: 'font-size:1.2rem;font-weight:700;color:' + (fitR ? GREEN : RED) }, fitR ? 'Fits, with ' + K.n(win - rag) + ' tokens to spare.' : 'Does not fit: ' + K.n(rag - win) + ' tokens too many.'),
                  K.el('p', {}, K.n(Bg.instructions) + ' instructions and question + ' + K.n(Bg.retrieved) + ' for three clauses + ' + K.n(Bg.answer) + ' answer = ' + K.n(rag) + ', however many documents are stored.'),
                  bar('Pale: instructions and question. Gold: three retrieved clauses. White: answer.', [[Bg.instructions, PALE], [Bg.retrieved, GOLD], [Bg.answer, '#FFFFFF']], rag))),
              K.el('p', { class: 'label' }, 'Your text: about ' + K.n(n * Bg.handbook_words) + ' words, ' + K.n(text) + ' tokens (' + K.n(Bg.handbook) + ' ÷ ' + K.n(Bg.handbook_words) + ' is about 1.3 tokens a word). ' +
                'Long context sends ' + K.n(long / rag, 1) + ' times as many tokens as RAG for each question, and more tokens mean slower and more expensive answers. The 300 for the answer is a limit you choose.'));
          };
          const sl = K.slider({ label: 'Text to give the model:', min: 0, max: STEPS.length - 1, step: 1, value: 0, fmt: i => K.n(STEPS[i]) + (STEPS[i] === 1 ? ' handbook (829 words, 1,074 tokens)' : ' documents the size of the handbook (' + K.n(STEPS[i] * Bg.handbook_words) + ' words)'), oninput: draw });
          const wn = K.number({ label: 'Context window of the model (tokens)', value: win, step: 1000, min: 1, oninput: v => { if (v > 0) { win = v; draw(); } } });
          const setW = v => { win = v; wn.set(v); draw(); };
          put(box, sl.el, K.el('div', { class: 'row', style: 'align-items:flex-end' }, wn.el,
            K.el('div', { class: 'ctl' }, K.button('1,024: GPT-2 of Session 5', () => setW(1024), true), K.button('Try 128,000', () => setW(128000), true), K.button('Try 1,000,000', () => setW(1000000), true))),
            out,
            K.say('Ask the room: GPT-2 has a window of 1,024 tokens. Does one handbook fit? Then try a window of 128,000 and ask how many handbooks fit before pasting fails. Paste what fits and still answers well. Retrieve when it does not.'),
            K.note('The arithmetic is done live in your browser on the recorded counts from the slides (tiktoken cl100k_base, 6 and 11 November 2026): 94 tokens of instructions and question for Q03, 104 for its three retrieved clauses, 1,074 for the whole handbook, 300 allowed for the answer; totals 498 and 1,468. Other tokenizers count differently. ' +
              'Only the 1,024 window is a course figure (GPT-2, Session 5); 128,000 and 1,000,000 are sizes to try, so read the window of your own model from its model card. The page assumes three retrieved chunks stay about the size of three clauses.'));
          draw();
        }
      }
    ]
  };
})();
