/* Session 10: when models fail, and how to check them. Data: DATA.s10 (made by Build/site_data/make_s10.py).
   Every answer on this page is a recorded run, copied word for word. */
(function () {
  /* empty a box and fill it again; lists are flattened and empty items dropped */
  const put = (box, ...kids) => { K.clear(box); kids.flat().forEach(k => { if (k != null && k !== false) box.append(k); }); };
  /* show a recorded reply: words unchanged; tables and bold are drawn as a chat window draws them */
  function rich(text) {
    const box = K.el('div', { style: 'white-space:pre-wrap;overflow-wrap:anywhere' });
    const inline = s => s.split(/\*\*(.+?)\*\*/g).map((p, j) => j % 2 ? K.el('b', {}, p) : p);
    let buf = [], rows = [];
    const flushText = () => { if (buf.length) { box.append(K.el('div', {}, inline(buf.join('\n')))); buf = []; } };
    const flushRows = () => {
      if (!rows.length) return;
      const cells = rows.map(r => r.replace(/^\s*\|/, '').replace(/\|\s*$/, '').split('|').map(c => c.trim())).filter(r => !r.every(c => /^:?-+:?$/.test(c)));
      box.append(K.table(cells[0], cells.slice(1))); rows = [];
    };
    text.split('\n').forEach(line => { if (/^\s*\|/.test(line)) { flushText(); rows.push(line); } else { flushRows(); buf.push(line); } });
    flushText(); flushRows();
    return box;
  }

  DEMOS[10] = {
    title: 'When models fail, and how to check them',
    demos: [
      {
        title: 'Label the answers',
        intro: 'Ten handbook questions, each with its ground truth, were put to an assistant in three set-ups. For each recorded answer, choose one label: right, wrong, missed or invented. The page counts as you go.',
        build(box) {
          const D = DATA.s10, Q = D.questions, S = D.setups, L = D.labels;
          const mine = S.map(() => Q.map(() => null));
          let qi = 0, shown = false;
          const nav = K.el('div'), out = K.el('div'), tally = K.el('div');
          const means = { right: 'matches the ground truth', wrong: 'a different answer', missed: 'says not stated, but the handbook has an answer', invented: 'gives an answer the handbook does not have' };
          const draw = () => {
            const q = Q[qi];
            put(nav, K.button('Previous question', () => { if (qi > 0) { qi--; draw(); } }, true),
              K.el('b', { style: 'margin:0 .8rem;color:#111111' }, 'Question ' + (qi + 1) + ' of ' + Q.length),
              K.button('Next question', () => { if (qi < Q.length - 1) { qi++; draw(); } }));
            put(out, K.el('div', { class: 'card', style: 'margin:.6rem 0' },
                K.el('p', { style: 'font-size:1.2rem;color:#111111;margin:0 0 .3rem' }, K.el('b', {}, q.id + '. ' + q.q)),
                K.el('p', { style: 'margin:0' }, K.el('span', { class: 'tag gold' }, 'Ground truth'), q.key + (q.answerable ? ' (clause ' + q.clause + ')' : ''))),
              K.el('div', { class: 'row' }, S.map((s, si) => K.el('div', { class: 'col card', style: 'flex:1 1 15rem;min-width:15rem' }, K.el('h3', {}, s.name),
                K.el('p', { class: 'label' }, s.how + ' Recorded run of ' + s.date + '.'),
                rich(s.answers[qi]),
                K.el('div', { style: 'margin-top:.5rem' }, L.map(l => K.button(l, () => { mine[si][qi] = mine[si][qi] === l ? null : l; draw(); }, mine[si][qi] !== l))),
                shown ? K.el('p', { style: 'margin:.4rem 0 0' }, 'Recorded label: ', K.el('span', { class: 'tag ' + (s.labels[qi] === 'right' ? 'green' : 'red') }, s.labels[qi])) : null))));
            const head = ['Set-up'].concat(L.map(l => 'We said ' + l), ['Labelled']).concat(shown ? ['Recorded: right'] : []);
            put(tally, K.el('div', { class: 'card' }, K.el('h3', {}, 'The count so far'),
              K.table(head, S.map((s, si) => [s.name].concat(L.map(l => mine[si].filter(x => x === l).length), [mine[si].filter(Boolean).length + ' of ' + Q.length])
                .concat(shown ? [K.el('b', {}, s.labels.filter(x => x === 'right').length + ' of ' + Q.length)] : [])), { num: [1, 2, 3, 4, 5, 6] }),
              shown ? K.el('p', { class: 'label' }, 'Recorded labelling: with no handbook, the first eight answers are missed and Q09 and Q10 are right, because “not stated” is the ground truth for those two. Answering “not stated” every time also scores 2 of 10, and that score is the baseline. Accuracy = correct ÷ total.') : null));
          };
          box.append(K.el('p', { class: 'label' }, L.map(l => K.el('span', { style: 'margin-right:1.2rem' }, K.el('b', {}, l), ': ' + means[l]))),
            nav, out, tally, K.button('Show the recorded labelling', () => { shown = true; draw(); }),
            K.say('Ask the room before each label: what does the ground truth say? On Q09, why is “not stated” right even for the run that had nothing to read?'),
            K.note('Recorded runs, copied word for word: Claude in fresh sessions, 6 November 2026 (no handbook; three retrieved clauses) and 4 November 2026 (whole handbook). Not ChatGPT or Gemini. Before its ten answers the no-handbook run wrote: “' + S[0].before + '” The handbook and its questions are invented for Nile Valley Foods.'));
          draw();
        }
      },
      {
        title: 'What does an error cost?',
        intro: 'How much checking is worth its cost? Multiply the chance of an error by what one error costs. The result is the expected cost of an error for each item. Compare it with the cost of a check by a person.',
        build(box) {
          const C = DATA.s10.cost, out = K.el('div');
          let one = C.one_error, items = C.total, check = 5000;
          const draw = () => {
            const w = sl.get(), chance = w / C.total, exp = chance * one, month = exp * items, checks = check * items;
            const every = exp > check;
            put(out,
              K.el('div', { class: 'stats' }, K.stat('Chance of an error', w + ' ÷ ' + C.total + ' = ' + K.n(chance, 2)),
                K.stat('Expected cost of an error, for each item', K.ugx(exp), every ? 'red' : ''), K.stat('One check by a person', K.ugx(check))),
              K.el('p', { style: 'font-size:1.15rem;color:#111111' }, K.el('b', {}, 'Expected cost = the chance of an error × what one error costs = ' + w + ' ÷ ' + C.total + ' × ' + K.ugx(one) + ' = ' + K.ugx(exp) + ' for each item.')),
              K.bars([{ label: 'Errors in a month, if nobody checks', value: month, text: K.ugx(month), colour: '#AE2525' },
                { label: 'Checks in a month, if a person checks every item', value: checks, text: K.ugx(checks), colour: '#2E7D4F' }], { max: Math.max(month, checks, 1), labelWidth: 340, width: 980 }),
              K.el('p', { class: 'label' }, 'In a month: ' + K.n(items) + ' items × ' + K.ugx(exp) + ' = ' + K.ugx(month) + ' in expected errors, against ' + K.n(items) + ' items × ' + K.ugx(check) + ' = ' + K.ugx(checks) + ' for checking every one.'),
              K.el('div', { class: 'stats' }, K.stat('What fits', every ? 'Check every item' : 'A sample or a spot check is enough', every ? 'red' : 'green')),
              K.el('p', { class: 'label' }, every ? 'A check costs less than the expected cost of an error, so check every item.' : 'A check costs as much as the expected cost of an error or more, so check a sample. If you cannot check and an error is costly, do not use it.'));
          };
          const sl = K.slider({ label: 'Wrong items found in a test of ' + C.total + ':', min: 0, max: C.total, step: 1, value: C.wrong, fmt: v => v + ' of ' + C.total, oninput: draw });
          const a = K.number({ label: 'What one error costs (UGX)', value: one, step: 50000, min: 0, oninput: v => { one = v; draw(); } });
          const b = K.number({ label: 'What one check by a person costs (UGX)', value: check, step: 1000, min: 0, oninput: v => { check = v; draw(); } });
          const c = K.number({ label: 'Items a month', value: items, step: 1, min: 0, oninput: v => { items = v; draw(); } });
          box.append(sl.el, K.el('div', { class: 'row' }, a.el, b.el, c.el), out,
            K.say('Ask the room to enter one of their own uses of AI. What is your estimate of the chance of an error, and what would one error cost? Does a check by a person cost less than that?'),
            K.note('Worked out live. The starting figures are those of the slides: two wrong weekly totals in twelve (the hand-made summary), and UGX 600,000 to put one error right, a figure invented for the example. The cost of one check, UGX 5,000, and twelve items a month are invented starting figures; enter your own.'));
          draw();
        }
      }
    ]
  };
})();
