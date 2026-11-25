/* Session 6: foundation models and benchmarks. Data: DATA.s06 (made by Build/site_data/make_s06.py from the recorded runs).
   Every reply on this page is a recorded run, copied word for word. */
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
  const taskBox = D => K.el('details', { class: 'card', style: 'margin:.6rem 0' },
    K.el('summary', { style: 'font-weight:700;cursor:pointer;color:#111111' }, 'The task, word for word (click to open or close)'),
    K.el('div', { style: 'white-space:pre-wrap;margin-top:.5rem' }, D.task));

  DEMOS[6] = {
    title: 'Foundation models and benchmarks',
    demos: [
      {
        title: 'One complaint, two assistants',
        intro: 'One task was sent word for word to two assistants and the answers were recorded. Pick a reply, read it, and tick each check it passes. This is a benchmark on our own task: fixed questions, a key and a scoring rule.',
        build(box) {
          const D = DATA.s06, R = D.replies, C = D.checks;
          const ticks = R.map(() => C.map(() => false));
          let sel = 0, shown = false;
          const pick = K.el('div'), out = K.el('div'), score = K.el('div');
          const mark = v => K.el('span', { class: 'tag ' + (v ? 'green' : 'red') }, v ? 'pass' : 'fail');
          const drawScore = () => {
            const head = ['Check'].concat(R.map(r => r.short));
            const rows = [['Our ticks so far'].concat(R.map((r, j) => K.el('b', {}, ticks[j].filter(Boolean).length + ' of ' + C.length)))];
            if (shown) {
              C.forEach(c => rows.push([c.name].concat(c.marks.map(mark))));
              rows.push(['Recorded score'].concat(R.map((r, j) => K.el('b', {}, C.filter(c => c.marks[j]).length + ' of ' + C.length))));
            }
            put(score, K.el('div', { class: 'card' }, K.el('h3', {}, shown ? 'Our ticks, and the scoring recorded on the slide' : 'Running score'),
              K.table(head, rows, { hit: 0 }),
              shown ? K.el('p', { class: 'label' }, 'The recorded scoring is the lecturer’s own judgement of one task. It shows a pattern, and ranks no product. Claude ran once, the small model three times.') : null));
          };
          const draw = () => {
            put(pick, R.map((r, j) => K.button(r.short, () => { sel = j; draw(); }, j !== sel)));
            const r = R[sel];
            put(out, K.el('div', { class: 'row' },
              K.el('div', { class: 'col card', style: 'flex:2 1 30rem' }, K.el('h3', {}, 'Reply of ' + r.who),
                K.el('p', { class: 'label' }, 'Recorded run of ' + D.date + '. ' + r.how), rich(r.text)),
              K.el('div', { class: 'col card' }, K.el('h3', {}, 'Does this reply pass? Tick with the room'),
                C.map((c, i) => K.el('label', { style: 'display:flex;gap:.6rem;align-items:flex-start;margin:.5rem 0;cursor:pointer' },
                  K.el('input', { type: 'checkbox', style: 'width:1.5rem;height:1.5rem;flex:none;accent-color:#2E7D4F', checked: ticks[sel][i] ? '' : null,
                    onchange: e => { ticks[sel][i] = e.target.checked; draw(); } }), K.el('span', {}, c.name))),
                K.el('div', { class: 'stats' }, K.stat('Our score for this reply', ticks[sel].filter(Boolean).length + ' of ' + C.length)))));
            drawScore();
          };
          box.append(taskBox(D), pick, out, score,
            K.button('Show the recorded scoring', () => { shown = true; drawScore(); }),
            K.say('Ask the room: which check did the small model pass every time, and what did it invent in each run? A fluent reply proves nothing, whereas a test on your own task is evidence.'),
            K.note('Recorded runs of 6 November 2026, copied word for word: Claude in a fresh session (one run) and Qwen2.5-1.5B-Instruct, a small open model run on a laptop (three runs). Neither is ChatGPT or Gemini. The small model’s formula marks are shown as it wrote them. The five checks and the recorded scoring are those of the slide.'));
          draw();
        }
      },
      {
        title: 'A base model only continues',
        intro: 'The same task text went to two models, both with greedy decoding: always the top token. One had pretraining only. The other had post-training as well.',
        build(box) {
          const D = DATA.s06, left = K.el('div', { class: 'col card' }), right = K.el('div', { class: 'col card' });
          const wait = t => K.el('p', { class: 'label' }, t);
          left.append(K.el('h3', {}, 'GPT-2 small: a base model, pretraining only'), wait('Press the button to see what it wrote.'));
          right.append(K.el('h3', {}, 'Qwen2.5-1.5B-Instruct: an instruction-tuned model'), wait('Press the button to see what it wrote.'));
          const show = (card, head, sub, text) => { put(card, K.el('h3', {}, head), K.el('p', { class: 'label' }, sub), rich(text)); };
          box.append(taskBox(D),
            K.button('Show the base model', () => show(left, 'GPT-2 small: a base model, pretraining only', 'Recorded run of ' + D.date + '. The task text was given as the start of a document; 80 new tokens.', D.gpt2)),
            K.button('Show the instruction-tuned model', () => show(right, 'Qwen2.5-1.5B-Instruct: an instruction-tuned model', 'Recorded run of ' + D.date + '. The same task text, greedy run.', D.instruct)),
            K.el('div', { class: 'row' }, left, right),
            K.say('Ask the room: both models were pretrained on a huge amount of text. Why does only one of them follow the three instructions? Then ask: did following the instructions make the reply right?'),
            K.note('Recorded runs of 6 November 2026, copied word for word: GPT-2 small and Qwen2.5-1.5B-Instruct, both run on a laptop. The base model treats the task as the start of a page and continues it.'));
        }
      }
    ]
  };
})();
