/* Session 6: foundation models and benchmarks. Data: DATA.s06 (made by Build/site_data/make_s06.py from the recorded runs).
   The recorded replies are copied word for word. The blue sections run an open model live in the browser (models.js). */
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
    K.el('summary', { style: 'font-weight:700;cursor:pointer;color:#111111;min-height:2.5rem;padding:.45rem 0' }, 'The task, word for word (select to open or close)'),
    K.el('div', { style: 'white-space:pre-wrap;overflow-wrap:anywhere;margin-top:.5rem' }, D.task));
  const BLUE = '#2A5DA8';
  const tickRow = (text, checked, onchange, colour) => K.el('label', { style: 'display:flex;gap:.6rem;align-items:center;min-height:2.6rem;margin:.2rem 0;cursor:pointer' },
    K.el('input', { type: 'checkbox', style: 'width:1.5rem;height:1.5rem;flex:none;accent-color:' + colour, checked: checked ? '' : null, onchange }), K.el('span', {}, text));
  /* one live run of the recorded task on an open model in the browser, with the same five checks */
  function liveTask(box, kind, heading, D) {
    Edge.panel(box, kind, (api, body) => {
      const name = Edge.KINDS[kind].name, ticks = D.checks.map(() => false);
      const out = K.el('div', { class: 'stream', 'aria-live': 'polite' }, 'The reply will appear here.'), state = K.el('p', { class: 'label' }), marks = K.el('div');
      const drawMarks = done => put(marks, ...(done ? [K.el('h3', { style: 'margin-top:.8rem' }, 'Does this live reply pass? Tick each check'),
        K.el('div', {}, D.checks.map((c, i) => tickRow(c.name, ticks[i], e => { ticks[i] = e.target.checked; drawMarks(true); }, BLUE))),
        K.el('div', { class: 'stats' }, K.stat('Our score for the live reply', ticks.filter(Boolean).length + ' of ' + D.checks.length))] : []));
      const go = K.button('Run the task on ' + name, async () => {
        go.disabled = true; ticks.fill(false); drawMarks(false); out.textContent = ''; state.textContent = 'Working… ' + name + ' is writing its reply in this browser.';
        try {
          const reply = await api.chat([{ role: 'user', content: D.task }], { max: 260, temperature: 0, onText: t => { out.textContent = t; } });
          out.textContent = reply;
          state.textContent = 'Live run in this browser: ' + name + ', greedy (always the top token), stopped after at most 260 new tokens. The task was sent word for word.';
          drawMarks(true);
        } catch (e) { console.error(e); state.textContent = 'The model could not finish this run. Press the button to try again.'; }
        go.disabled = false; go.textContent = 'Run the task again';
      });
      body.append(K.el('p', {}, 'Press the button to send the task above, word for word, to this model. Then read its reply and tick the same five checks.'), go, state, out, marks);
    }, heading);
  }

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
            put(pick, K.el('p', { class: 'label', style: 'margin:.6rem 0 .1rem' }, 'Choose a recorded reply to read:'), R.map((r, j) => K.el('button', { class: 'go' + (j !== sel ? ' quiet' : ''), 'aria-pressed': String(j === sel), onclick: () => { sel = j; draw(); } }, r.short)));
            const r = R[sel];
            put(out, K.el('div', { class: 'row' },
              K.el('div', { class: 'col card', style: 'flex:2 1 30rem;max-width:100%' }, K.el('h3', {}, 'Reply of ' + r.who),
                K.el('p', { class: 'label' }, 'Recorded run of ' + D.date + '. ' + r.how), rich(r.text)),
              K.el('div', { class: 'col card' }, K.el('h3', {}, 'Does this reply pass? Tick each check'),
                C.map((c, i) => tickRow(c.name, ticks[sel][i], e => { ticks[sel][i] = e.target.checked; draw(); }, '#2E7D4F')),
                K.el('div', { class: 'stats' }, K.stat('Our score for this reply', ticks[sel].filter(Boolean).length + ' of ' + C.length)))));
            drawScore();
          };
          box.append(taskBox(D), pick, out, score,
            K.button('Show the recorded scoring', () => { shown = true; drawScore(); }),
            K.say('Which check did the small model pass every time, and what did it invent in each run? A fluent reply proves nothing, whereas a test on your own task is evidence.'));
          const live = K.el('div');
          live.append(K.el('h2', { style: 'color:' + BLUE }, 'Run the same task on a model in your browser'),
            K.el('p', { style: 'max-width:58rem' }, 'The replies above are recorded. Here the same task runs live on an open model inside this browser. Both models offered here are far smaller than both recorded assistants: SmolLM2-135M has 135 million parameters and SmolLM2-360M has 360 million, against 1.5 billion for the recorded Qwen model, and Claude is far larger again. Expect a weak reply. Scoring it with the same five checks is the benchmark at work.'));
          liveTask(live, 'chat', 'Live run 1: the smallest assistant model', D);
          liveTask(live, 'chat2', 'Live run 2: a larger small model', D);
          live.append(K.el('p', { class: 'label' }, 'The larger model is optional. In our test on 20 November 2026 the browser did not keep its 365 MB file, so it may download again on a later visit.'));
          live.append(K.say('Compare the live reply with the recorded ones. Does the reply get better as the model gets larger? Which of the five checks would you trust a model of this size to pass?'));
          box.append(live,
            K.note('Recorded runs of 6 November 2026, copied word for word: Claude in a fresh session (one run) and Qwen2.5-1.5B-Instruct, a small open model run on a laptop (three runs). Neither is ChatGPT or Gemini. The small model’s formula marks are shown as it wrote them. The five checks and the recorded scoring are those of the slide. The live runs are produced in this browser when you press the button, by 8-bit copies of SmolLM2-135M-Instruct and SmolLM2-360M-Instruct; they are not recorded and have no recorded scoring.'));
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
            K.say('Both models were pretrained on a huge amount of text. Why does only one of them follow the three instructions? Did following the instructions make the reply right?'));

          /* live: the same typed text goes to a base model (continue) and to a post-trained model (answer) */
          const live = K.el('div'), ta = K.el('textarea', { id: 's06-own-text', rows: 7, style: 'min-height:9rem' });
          ta.value = D.task;
          const warn = K.el('p', { class: 'label', role: 'status' });
          const text = () => { const t = ta.value; if (!t.trim()) { warn.textContent = 'Type some text in the box first.'; ta.focus(); return null; } warn.textContent = ''; return t; };
          live.append(K.el('h2', { style: 'color:' + BLUE }, 'Try it live: one text, two models'),
            K.el('p', { style: 'max-width:58rem' }, 'The box holds the task from the session. Keep it, or type your own text: a question, an instruction or the start of a sentence. Then load one model or both and press its button. The base model continues your text. The post-trained model replies to it.'),
            K.el('div', { class: 'ctl' }, K.el('label', { for: 's06-own-text' }, 'The text both models receive'), ta,
              K.button('Put the session’s task back', () => { ta.value = D.task; warn.textContent = ''; }, true)), warn);
          const pick = (scores, temperature) => { const o = Edge.top(scores, temperature, 1); let r = Math.random() * o.sum, i = 0; for (; i < o.probs.length - 1; i++) { r -= o.probs[i]; if (r <= 0) break; } return i; };
          Edge.panel(live, 'next', (api, body) => {
            const out = K.el('div', { class: 'stream', 'aria-live': 'polite' }, 'The continuation will appear here.'), state = K.el('p', { class: 'label' });
            const go = K.button('Continue it (GPT-2, a base model)', async () => {
              const start = text(); if (start == null) return;
              if (api.tokens(start).length > 900) { state.textContent = 'This text is too long for GPT-2, whose context window is 1,024 tokens. Shorten it and try again.'; return; }
              go.disabled = true; const added = K.el('b', { style: 'color:' + BLUE });
              put(out, K.el('span', { style: 'color:#636363' }, start), added);
              try {
                let all = start, n = 0, ended = false;
                for (; n < 20; n++) {
                  state.textContent = 'Working… GPT-2 is choosing token ' + (n + 1) + ' of 20.';
                  const o = await api.next(all), id = pick(o.scores, 0.8);
                  if (id === 50256) { ended = true; break; }   // GPT-2's end-of-text token
                  const t = o.text(id); all += t; added.textContent += t;
                }
                state.textContent = 'Live run in this browser: GPT-2 small, ' + n + ' new tokens, each sampled at temperature 0.8, so another run gives other words.' + (ended ? ' The model then chose its end-of-text token, so it stopped early.' : '') + ' Grey is your text. Blue is what the model added.';
              } catch (e) { console.error(e); state.textContent = 'The model could not finish this run. Press the button to try again.'; }
              go.disabled = false;
            });
            body.append(K.el('p', {}, 'GPT-2 has had pretraining only. It receives your text as the start of a page and writes 20 more tokens, one at a time. With the session’s task this takes about half a minute; a short text is quicker.'), go, state, out);
          }, 'Download 1 of 2. Continue it: GPT-2, a base model');
          Edge.panel(live, 'chat', (api, body) => {
            const out = K.el('div', { class: 'stream', 'aria-live': 'polite' }, 'The reply will appear here.'), state = K.el('p', { class: 'label' });
            const go = K.button('Answer it (SmolLM2-Instruct, post-trained)', async () => {
              const start = text(); if (start == null) return;
              go.disabled = true; out.textContent = ''; state.textContent = 'Working… SmolLM2-135M-Instruct is writing its reply in this browser.';
              try {
                const reply = await api.chat([{ role: 'user', content: start }], { max: 200, temperature: 0, onText: t => { out.textContent = t; } });
                out.textContent = reply;
                state.textContent = 'Live run in this browser: SmolLM2-135M-Instruct, greedy (always the top token), at most 200 new tokens. Your text was sent as a message from a user.';
              } catch (e) { console.error(e); state.textContent = 'The model could not finish this run. Press the button to try again.'; }
              go.disabled = false;
            });
            body.append(K.el('p', {}, 'SmolLM2-135M-Instruct has had post-training on instructions and answers. It receives your text as a message and writes a reply to it.'), go, state, out);
          }, 'Download 2 of 2. Answer it: SmolLM2-Instruct, a post-trained model');
          live.append(K.say('Read the two live results side by side. Which one treats your text as a request? The post-trained model here is small, and its reply may be poor or wrong. What does that tell you about the difference between following an instruction and being right?'));
          box.append(live,
            K.note('Recorded runs of 6 November 2026, copied word for word: GPT-2 small and Qwen2.5-1.5B-Instruct, both run on a laptop. The base model treats the task as the start of a page and continues it. The live section runs GPT-2 small (16-bit copy) and SmolLM2-135M-Instruct (8-bit copy) in this browser. The live post-trained model is SmolLM2, not the recorded Qwen model, and it is about eleven times smaller. The live GPT-2 run samples its tokens and the recorded run was greedy, so the live words differ from the recorded ones.'));
        }
      }
    ]
  };
})();
