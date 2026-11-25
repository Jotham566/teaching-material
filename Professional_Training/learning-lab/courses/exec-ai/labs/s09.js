/* Session 9: giving a model your knowledge. Data: DATA.s09 (made by Build/site_data/make_s09.py with the real model all-MiniLM-L6-v2). */
(function () {
  /* append that flattens lists and skips empty items */
  const put = (e, ...kids) => { for (const c of kids.flat(3)) if (c != null && c !== false) e.append(c); return e; };
  const RED = '#AE2525', GOLD = '#E0BE36', GREEN = '#2E7D4F', GREY = '#636363', BLUE = '#2A5DA8', PALE = '#F1F1F1', INK = '#111111';
  const dot = (a, b) => { let s = 0; for (let i = 0; i < a.length; i++) s += a[i] * b[i]; return s; };
  const f2 = x => { const s = x.toFixed(2); return s === '-0.00' ? '0.00' : s; };
  const choices = (labels, onpick, inline) => {
    const btns = labels.map((l, i) => K.el('button', { class: 'go quiet', style: inline ? 'font-weight:400' : 'display:block;text-align:left;width:100%;font-weight:400;margin:.25rem 0', onclick: () => pick(i) }, l));
    const pick = i => { btns.forEach((b, j) => { b.className = 'go' + (j === i ? '' : ' quiet'); b.style.fontWeight = j === i ? 700 : 400; }); onpick(i); };
    return { el: K.el('div', {}, btns), pick, btns };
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

  /* ---- helpers for the live-model sections ---- */
  /* a labelled text box with a button and a status line; returns {el, inp, btn, msg} */
  const ask = (label, example, btnText, id) => {
    const inp = K.el('input', { type: 'text', id, value: example, maxlength: 300, autocomplete: 'off', style: 'width:100%;font-size:1.1rem;min-height:2.6rem' });
    const btn = K.button(btnText), msg = K.el('span', { class: 'label', role: 'status', style: 'margin-left:.3rem' });
    btn.style.minHeight = '2.6rem';
    return { inp, btn, msg, el: K.el('div', {}, K.el('div', { class: 'ctl' }, K.el('label', { for: id }, label), inp), btn, msg) };
  };
  /* run fn(text) when the button or the Enter key is pressed: checks for empty input, shows "Working…", disables the button while busy */
  const live = (a, fn) => {
    const go = async () => {
      if (a.btn.disabled) return;
      const t = a.inp.value.trim();
      if (!t) { a.msg.textContent = 'Type a question in the box first.'; a.inp.focus(); return; }
      a.btn.disabled = true; a.msg.textContent = 'Working…';
      try { await new Promise(r => setTimeout(r, 30)); await fn(t); a.msg.textContent = ''; }
      catch (e) { console.error(e); a.msg.textContent = 'The model could not finish. Press the button to try again.'; }
      a.btn.disabled = false;
    };
    a.btn.addEventListener('click', go); a.inp.addEventListener('keydown', e => { if (e.key === 'Enter') go(); });
  };
  /* live embeddings of the 30 clauses, made once in a visit and shared by the labs */
  let CV = null;
  const liveClauses = api => CV || (CV = api.embed(DATA.s09.chunks.map(c => c.text)).catch(e => { CV = null; throw e; }));
  /* the 30 clauses ranked for a typed question with the live model */
  const liveRank = async (api, text) => {
    const cv = await liveClauses(api), qv = (await api.embed([text]))[0];
    return DATA.s09.chunks.map((c, i) => ({ c, s: Edge.cosine(qv, cv[i]) })).sort((a, b) => b.s - a.s);
  };
  const section = id => DATA.s09.sections[id.split('.')[0]];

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
            K.say('Click Q03, then Q09. The scores are 0.73 and 0.70. Which of the two questions does the handbook answer? A high score means the topics are close. It does not mean the answer is there.'));
          Edge.panel(box, 'embed', (api, body) => {
            const a = ask('Your question about the staff handbook', 'How much is the meal allowance when I travel for work?', 'Find the top three clauses', 's09-own-q'), res = K.el('div', { 'aria-live': 'polite' });
            live(a, async t => {
              const ranked = await liveRank(api, t);
              put(K.clear(res), K.el('h3', { style: 'margin:.8rem 0 .2rem' }, 'The top three of 30 clauses for your question: "' + t + '"'),
                ranked.slice(0, 3).map((r, k) => K.el('div', { class: 'card', style: 'margin:.4rem 0' },
                  K.el('div', {}, K.el('b', {}, (k + 1) + '. Clause ' + r.c.id), K.el('span', { class: 'label' }, '  ' + section(r.c.id))),
                  scoreBar(r.s, BLUE), K.el('div', {}, r.c.text))),
                K.el('p', {}, K.el('b', {}, 'Remember: '), 'three clauses always come back, whatever you ask. A high score means the topics are close. It does not mean the handbook answers your question, so read the clauses before you rely on them.'),
                K.el('p', { class: 'label' }, 'Blue bars: cosine similarity worked out just now by all-MiniLM-L6-v2 running in this browser, which embedded the 30 clauses once and then your question.'));
            });
            put(body, K.el('p', {}, 'Type any question a member of staff might ask and press the button. Then try a question the handbook cannot answer, such as one about maternity leave, and look at the score.'), a.el, res,
              K.el('p', { class: 'label' }, 'The live model is an 8-bit copy of all-MiniLM-L6-v2, so a score can differ by a few hundredths from the slide and from the stored results above.'));
          }, 'Ask your own question');
          put(box,
            K.note('Real embeddings from all-MiniLM-L6-v2 (384 numbers each, length 1), stored by make_s09.py; the cosine scores of all 30 clauses are worked out in your browser. Nile Valley Foods and its handbook are fictional. The stored questions work without the internet; a question you type needs the live model in the blue box.'));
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
            K.say('With Q03, switch from "By clause" to "Every 150 characters". What happened to clause 3.2? Then try 300 characters. The lesson is to look at your chunks, and test.'),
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
            K.say('GPT-2 has a window of 1,024 tokens. Does one handbook fit? Then try a window of 128,000. How many handbooks fit before pasting fails? Paste what fits and still answers well. Retrieve when it does not.'),
            K.note('The arithmetic is done live in your browser on the recorded counts from the slides (tiktoken cl100k_base, 6 and 11 November 2026): 94 tokens of instructions and question for Q03, 104 for its three retrieved clauses, 1,074 for the whole handbook, 300 allowed for the answer; totals 498 and 1,468. Other tokenizers count differently. ' +
              'Only the 1,024 window is a course figure (GPT-2, Session 5); 128,000 and 1,000,000 are sizes to try, so read the window of your own model from its model card. The page assumes three retrieved chunks stay about the size of three clauses.'));
          draw();
        }
      },
      {
        title: 'Answer with and without the clause',
        intro: 'This is retrieval-augmented generation (RAG) from question to answer. Pick a question. The retriever finds the closest handbook clause. A small open model then answers twice: once from the question alone, and once with the clause pasted into the prompt.',
        build(box) {
          const D = DATA.s09, Q = D.questions.filter(q => q.recorded);
          const RULE = 'Answer the question using only the handbook clause below. Give a short answer. If the clause does not answer the question, reply with the two words: not stated.';
          const promptWith = (text, c) => RULE + '\n\nHandbook clause ' + c.id + ': ' + c.text + '\n\nQuestion: ' + text;
          const pre = text => K.el('div', { class: 'mono', style: 'white-space:pre-wrap;overflow-wrap:anywhere;background:' + PALE + ';border-radius:.3rem;padding:.5rem .7rem;font-size:.95rem' }, text);
          const clauseCard = (c, s, how) => K.el('div', { class: 'card', style: 'margin:.4rem 0' },
            K.el('div', {}, K.el('b', {}, 'Retrieved: clause ' + c.id), K.el('span', { class: 'label' }, '  ' + section(c.id) + ' · the top clause of 30, ' + how)),
            scoreBar(s, how.startsWith('live') ? BLUE : GREY), K.el('div', {}, c.text));
          const keyLine = q => !q ? K.el('p', {}, K.el('b', {}, 'No checked answer: '), 'nobody has checked a question you type against the handbook. Read the clause above and judge both replies yourself.')
            : K.el('p', {}, K.el('b', {}, q.clause === 'none' ? 'What the handbook supports: ' : 'The handbook’s answer (clause ' + q.clause + '): '), q.answer + (q.clause === 'none' ? ' The right reply is "not stated".' : '.'));
          const plan = K.el('div', { class: 'col', style: 'flex:2 1 34rem' });
          let cur = null, busy = false;   /* cur: {text, c (the top clause), s (its score), q (the recorded question, or null), how} */
          const showQ = qi => {
            const q = Q[qi], top = D.chunks.map(c => ({ c, s: dot(c.v, q.v) })).sort((a, b) => b.s - a.s)[0];
            cur = { text: q.text, c: top.c, s: top.s, q, how: 'from the stored embeddings' };
            put(K.clear(plan), K.el('p', { style: 'font-size:1.25rem;margin:.2rem 0 .6rem' }, K.el('b', {}, q.text)),
              clauseCard(top.c, top.s, cur.how),
              K.el('div', { class: 'row' },
                K.el('div', { class: 'col card' }, K.el('h3', {}, 'Prompt 1: the question alone'), pre(q.text)),
                K.el('div', { class: 'col card' }, K.el('h3', {}, 'Prompt 2: the question with the retrieved clause'), pre(promptWith(q.text, top.c)))),
              K.el('p', { class: 'label' }, 'These are the two prompts the model will receive. Load the model in the blue box below to see its two replies.'));
          };
          const ch = choices(Q.map(q => q.id + '. ' + q.text), showQ);
          put(box, K.el('div', { class: 'row' }, K.el('div', { class: 'col', style: 'flex:1 1 22rem' }, K.el('h3', { style: 'margin:.2rem 0' }, 'Click a question'), ch.el), plan));
          Edge.panel(box, 'chat', (api, body) => {
            const res = K.el('div', { 'aria-live': 'off' }), msg = K.el('span', { class: 'label', role: 'status', style: 'margin-left:.3rem' });
            const btn = K.button('Ask the model twice', () => run(cur)); btn.style.minHeight = '2.6rem';
            const lock = on => { busy = on; btn.disabled = on; ch.btns.forEach(b => { b.disabled = on; }); };
            /* ask the chat model twice about one question and stream both replies; resolves when both are finished */
            async function run(x) {
              if (busy || !x) return;
              lock(true); msg.textContent = 'Working…';
              const a = K.el('div', { class: 'stream' }, 'Working…'), b = K.el('div', { class: 'stream' }, 'Waiting for the first reply to finish…'), after = K.el('div');
              put(K.clear(res), K.el('h3', { style: 'margin:.8rem 0 .2rem' }, 'Two replies to: "' + x.text + '"'),
                x.q ? null : clauseCard(x.c, x.s, x.how),
                K.el('div', { class: 'row' },
                  K.el('div', { class: 'col card' }, K.el('h3', {}, 'Without the clause'), K.el('p', { class: 'label' }, 'Prompt 1: the question alone. The model has never seen the handbook.'), a),
                  K.el('div', { class: 'col card', style: 'border:2px solid ' + BLUE }, K.el('h3', {}, 'With clause ' + x.c.id + ' in the prompt'), K.el('p', { class: 'label' }, 'Prompt 2: the instruction, the retrieved clause, then the question.'), b)),
                after);
              if (res.scrollIntoView) res.scrollIntoView({ block: 'nearest' });
              try {
                await new Promise(r => setTimeout(r, 30));
                const ra = await api.chat([{ role: 'user', content: x.text }], { max: 70, temperature: 0, onText: t => { a.textContent = t; } });
                a.textContent = (ra || '').trim() || '(the model returned no text)';
                b.textContent = 'Working…';
                await new Promise(r => setTimeout(r, 30));   /* let the first reply appear on screen before the second starts */
                const rb = await api.chat([{ role: 'user', content: promptWith(x.text, x.c) }], { max: 70, temperature: 0, onText: t => { b.textContent = t; } });
                b.textContent = (rb || '').trim() || '(the model returned no text)';
                put(after, keyLine(x.q),
                  K.el('p', { class: 'label' }, 'Both replies were written just now by SmolLM2-135M-Instruct running in this browser, cut off after 70 tokens, with temperature 0. Nothing here is checked automatically: compare each reply with the handbook yourself. ' +
                    'This model is very small and can be wrong even with the clause in front of it. The course’s recorded runs used a much larger assistant.'));
                msg.textContent = '';
              } catch (e) { console.error(e); msg.textContent = 'The model could not finish. Press the button to try again.'; }
              lock(false);
            }
            put(body, K.el('p', {}, 'Press the button to send both prompts for the question chosen above. The first reply is written, then the second. This takes a few seconds on a laptop and longer on a phone, and the page may pause while the model works.'), btn, msg, res);
            /* a typed question needs the embedding model as well, to retrieve its clause */
            Edge.panel(body, 'embed', (eapi, ebody) => {
              const a = ask('Your question about the staff handbook', 'Can I carry unused leave days over into next year?', 'Retrieve a clause and ask twice', 's09-rag-own');
              live(a, async t => {
                if (busy) return;
                const top = (await liveRank(eapi, t))[0];
                await run({ text: t, c: top.c, s: top.s, q: null, how: 'live, by all-MiniLM-L6-v2 in this browser' });
              });
              put(ebody, K.el('p', {}, 'Type any question and press the button. The embedding model retrieves the closest clause for it, and the assistant model above answers with and without that clause. The two replies appear above this box.'), a.el);
            }, 'Or type your own question');
          }, 'See the two replies, with a live model');
          put(box,
            K.say('Pick Q05, then Q03, and compare each pair of replies with the handbook’s answer. Which reply follows the handbook: the one without the clause, the one with it, or neither? Then pick Q09, where the handbook gives no number. Does the model write "not stated", or does it answer anyway? What would you test before trusting an assistant with your own handbook?'),
            K.note('Retrieval for the ten recorded questions uses the stored all-MiniLM-L6-v2 embeddings, the same scores as the lab "Find the clause", and needs no internet. The replies are written live by SmolLM2-135M-Instruct, an open model with 135 million parameters, so they are not recorded results and they are often wrong. ' +
              'In the course’s recorded runs of 6 November 2026 a much larger assistant (Claude) was given the top three clauses and scored ten of ten in both runs; with no handbook it wrote "not stated" for all ten questions. This page pastes only the top clause, to keep the prompt short for a small model. Nile Valley Foods and its handbook are fictional.'));
          ch.pick(2);
        }
      }
    ]
  };
})();
