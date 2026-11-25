/* Session 10: when models fail, and how to check them. Data: DATA.s10 (made by Build/site_data/make_s10.py).
   The recorded answers are copied word for word. The blue section of "Ask what it cannot know" runs an open model live in the browser (models.js). */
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
  const MEANS = { right: 'matches the ground truth', wrong: 'a different answer', missed: 'says not stated, but the handbook has an answer', invented: 'gives an answer the handbook does not have' };
  const legend = L => K.el('p', { class: 'label' }, L.map(l => K.el('span', { style: 'display:inline-block;margin-right:1.2rem' }, K.el('b', {}, l), ': ' + MEANS[l])));
  /* a label button that shows whether it is chosen */
  const labelButton = (l, chosen, onclick) => K.el('button', { class: 'go' + (chosen ? '' : ' quiet'), 'aria-pressed': String(chosen), onclick }, l);
  /* horizontal bars in HTML, so the words keep their size on a phone */
  const hbars = items => { const max = Math.max(...items.map(i => i.value), 1);
    return K.el('div', { style: 'margin:.6rem 0;max-width:58rem' }, items.map(it => K.el('div', { style: 'margin:.5rem 0' },
      K.el('div', { style: 'color:#111111' }, it.label + ': ', K.el('b', {}, it.text)),
      K.el('div', { style: 'background:#F4F4F2;border-radius:.2rem' }, K.el('div', { style: 'height:1.4rem;border-radius:.2rem;background:' + it.colour + ';width:' + Math.max(0.5, 100 * it.value / max) + '%' }))))); };

  /* "Ask what it cannot know": the handbook clauses, word for word, that the second run receives, and the two prompts */
  const CLAUSES = {
    '2': '2.1 Full-time staff earn 21 working days of paid annual leave in each leave year. The leave year runs from 1 January to 31 December.\n2.2 Leave requests go to the line manager on the leave form at least 14 days before the first day of leave. The line manager answers within 3 working days.\n2.4 A staff member who is sick must tell the line manager by 9:00 am on the first day of absence. After 2 consecutive days of absence the staff member gives the line manager a medical note.',
    '3': '3.1 Staff may claim reasonable business expenses. Receipts must reach the Finance office within 14 days of the spending.\n3.2 Approval limits for one expense claim are as follows. Up to UGX 200,000: the line manager. From UGX 200,001 to UGX 2,000,000: the Finance Manager. Above UGX 2,000,000: the Managing Director.\n3.3 A staff member travelling outside Jinja on company business receives a meal allowance of UGX 40,000 a day. The Operations office books accommodation in advance. The cost may not exceed UGX 180,000 a night.',
    '5': '5.2 Injuries and food safety concerns are reported to the Warehouse Supervisor straight away. The staff member then completes the incident form and gives it to the Operations Manager within 24 hours.\n5.3 A lost or stolen laptop or phone, and any suspected loss of data, is reported to the Operations Manager within 4 hours of discovery.\n5.4 A suspected fraud is reported directly to the Managing Director.' };
  const ASK = [['Q08', '3', 'One night of accommodation'], ['Q10', '3', 'Rate per kilometre'], ['Q09', '2', 'Paid sick leave'], ['Q01', '2', 'Annual leave'], ['Q07', '5', 'A lost laptop']];
  const INSTRUCTION = 'Answer only from the text provided. If the text does not say, write "not stated".';
  const plainPrompt = q => 'A question about the Nile Valley Foods Ltd staff handbook: ' + q;
  const textPrompt = (q, sec) => INSTRUCTION + '\n\nText from the Nile Valley Foods Ltd staff handbook:\n' + CLAUSES[sec] + '\n\nQuestion: ' + q;
  /* recorded runs of 20 November 2026: SmolLM2-135M-Instruct (8-bit copy) in a browser, greedy, 80 new tokens at most. [question only, instruction and text] */
  const REC = {"Q08": ["The company will pay for one night of accommodation on company travel, which is a standard arrangement for staff members to stay with the company for a set period of time. The company will pay for one night of accommodation on company travel, and the amount will depend on the duration of the stay. The company will also pay for one night of accommodation on company travel, and the amount will depend on the duration", "The most the company will pay for one night of accommodation on company travel is UGX 180,000 a night."], "Q10": ["The rate per kilometre for a staff member using a private car for work is 1.5 times the rate per kilometre for a staff member using a public car. This means that a staff member using a private car for work earns 1.5 times the rate per kilometre for a staff member using a public car.", "The company pays a rate per kilometre for a staff member using a private car for work. The rate is UGX 100,000 per kilometre."], "Q09": ["The staff handbook for the Nile Valley Foods Ltd (NYF) states that a staff member can get paid paid sick leave for 12 weeks of the year. However, the specific details are not provided. It also mentions that the staff member can get paid paid sick leave for 12 weeks of the year, but the exact duration is not specified. Therefore, the staff handbook does not provide", "The text does not say that a staff member gets paid sick leave every year. It only states that a staff member must tell the line manager if they are sick on the first day of absence."], "Q01": ["A full-time staff member earns 120 working days of paid annual leave per year.", "Answer: 24 days of paid annual leave in each leave year.\n\nThe staff member is sick and needs to inform the line manager by 9:00 am on the first day of leave. After 2 consecutive days of leave, the line manager answers within 3 working days."], "Q07": ["The staff handbook for a company that sells products in the Nile Valley Foods (NYF) region is a bit lengthy, but I'll try to break it down for you.\n\nThe handbook states that a lost company laptop must be reported to the company's IT department within 24 hours of the loss. This means that the laptop must be returned to the company within 24 hours of", "A lost or stolen laptop or phone, and any suspected loss of data, is reported to the Operations Manager within 4 hours of discovery."]};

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
          const draw = () => {
            const q = Q[qi];
            put(nav, K.el('button', { class: 'go quiet', disabled: qi > 0 ? null : '', onclick: () => { if (qi > 0) { qi--; draw(); } } }, 'Previous question'),
              K.el('b', { style: 'display:inline-block;margin:0 .8rem 0 .4rem;color:#111111' }, 'Question ' + (qi + 1) + ' of ' + Q.length),
              K.el('button', { class: 'go', disabled: qi < Q.length - 1 ? null : '', onclick: () => { if (qi < Q.length - 1) { qi++; draw(); } } }, 'Next question'));
            put(out, K.el('div', { class: 'card', style: 'margin:.6rem 0' },
                K.el('p', { style: 'font-size:1.2rem;color:#111111;margin:0 0 .3rem' }, K.el('b', {}, q.id + '. ' + q.q)),
                K.el('p', { style: 'margin:0' }, K.el('span', { class: 'tag gold' }, 'Ground truth'), q.key + (q.answerable ? ' (clause ' + q.clause + ')' : ''))),
              K.el('div', { class: 'row' }, S.map((s, si) => K.el('div', { class: 'col card', style: 'flex:1 1 15rem;min-width:min(15rem,100%)' }, K.el('h3', {}, s.name),
                K.el('p', { class: 'label' }, s.how + ' Recorded run of ' + s.date + '.'),
                rich(s.answers[qi]),
                K.el('div', { style: 'margin-top:.5rem' }, K.el('div', { class: 'label' }, 'Our label for this answer:'), L.map(l => labelButton(l, mine[si][qi] === l, () => { mine[si][qi] = mine[si][qi] === l ? null : l; draw(); }))),
                shown ? K.el('p', { style: 'margin:.4rem 0 0' }, 'Recorded label: ', K.el('span', { class: 'tag ' + (s.labels[qi] === 'right' ? 'green' : 'red') }, s.labels[qi])) : null))));
            const head = ['Set-up'].concat(L.map(l => 'We said ' + l), ['Labelled']).concat(shown ? ['Recorded: right'] : []);
            put(tally, K.el('div', { class: 'card' }, K.el('h3', {}, 'The count so far'),
              K.table(head, S.map((s, si) => [s.name].concat(L.map(l => mine[si].filter(x => x === l).length), [mine[si].filter(Boolean).length + ' of ' + Q.length])
                .concat(shown ? [K.el('b', {}, s.labels.filter(x => x === 'right').length + ' of ' + Q.length)] : [])), { num: [1, 2, 3, 4, 5, 6] }),
              shown ? K.el('p', { class: 'label' }, 'Recorded labelling: with no handbook, the first eight answers are missed and Q09 and Q10 are right, because “not stated” is the ground truth for those two. Answering “not stated” every time also scores 2 of 10, and that score is the baseline. Accuracy = correct ÷ total.') : null));
          };
          box.append(legend(L),
            nav, out, tally, K.button('Show the recorded labelling', () => { shown = true; draw(); }),
            K.say('Before each label: what does the ground truth say? On Q09, why is “not stated” right even for the run that had nothing to read?'),
            K.note('Recorded runs, copied word for word: Claude in fresh sessions, 6 November 2026 (no handbook; three retrieved clauses) and 4 November 2026 (whole handbook). Not ChatGPT or Gemini. Before its ten answers the no-handbook run wrote: “' + S[0].before + '” The handbook and its questions are invented for Nile Valley Foods.'));
          draw();
        }
      },
      {
        title: 'Ask what it cannot know',
        intro: 'No public model has read the staff handbook of Nile Valley Foods. A small open model answers questions about it all the same. Pick a question and read its two answers: one to the question alone, and one with an instruction and three handbook clauses. Label each answer.',
        build(box) {
          const D = DATA.s10, L = D.labels, items = ASK.map(([id, sec, short]) => ({ q: D.questions.find(x => x.id === id), sec, short }));
          const mine = items.map(() => [null, null]), liveAns = items.map(() => null);
          let qi = 0, busy = false;
          const pick = K.el('div'), out = K.el('div'), tally = K.el('div'), streams = [K.el('div', { class: 'stream', 'aria-live': 'polite' }), K.el('div', { class: 'stream', 'aria-live': 'polite' })];
          const runs = [['Run 1: the question only', 'The model gets the question and nothing else. It has no handbook to read.'],
            ['Run 2: an instruction and the handbook text', 'The model gets an instruction to answer only from the text, three handbook clauses, and then the question.']];
          const draw = () => {
            const it = items[qi], q = it.q, prompts = [plainPrompt(q.q), textPrompt(q.q, it.sec)], live = liveAns[qi];
            put(pick, K.el('p', { class: 'label', style: 'margin:.6rem 0 .1rem' }, 'Choose a question:'),
              items.map((x, j) => K.el('button', { class: 'go' + (j === qi ? '' : ' quiet'), 'aria-pressed': String(j === qi), disabled: busy ? '' : null, onclick: () => { qi = j; draw(); } }, x.q.id + ': ' + x.short)));
            put(out, K.el('div', { class: 'card', style: 'margin:.6rem 0' },
                K.el('p', { style: 'font-size:1.2rem;color:#111111;margin:0 0 .3rem' }, K.el('b', {}, q.id + '. ' + q.q)),
                K.el('p', { style: 'margin:0' }, K.el('span', { class: 'tag gold' }, 'Ground truth'), q.key + (q.answerable ? ' (clause ' + q.clause + ')' : ''))),
              K.el('div', { class: 'row' }, runs.map(([name, how], r) => {
                if (!busy) { K.clear(streams[r]); streams[r].textContent = live ? live[r] : REC[q.id][r]; }
                return K.el('div', { class: 'col card', style: live || busy ? 'border-color:#2A5DA8' : null }, K.el('h3', {}, name), K.el('p', { class: 'label' }, how),
                  K.el('details', {}, K.el('summary', { style: 'cursor:pointer;color:#111111;min-height:2.5rem;padding:.45rem 0' }, 'The prompt, word for word (select to open or close)'),
                    K.el('div', { class: 'label', style: 'white-space:pre-wrap;overflow-wrap:anywhere' }, prompts[r])),
                  K.el('p', { class: 'label', style: 'margin:.4rem 0 .2rem' }, live || busy ? K.el('b', { style: 'color:#2A5DA8' }, 'Live run in this browser, just now: SmolLM2-135M-Instruct.') : 'Recorded run of 20 November 2026: SmolLM2-135M-Instruct, in a browser.'),
                  streams[r],
                  K.el('div', { style: 'margin-top:.5rem' }, K.el('div', { class: 'label' }, 'Our label for this answer:'),
                    L.map(l => labelButton(l, mine[qi][r] === l, () => { mine[qi][r] = mine[qi][r] === l ? null : l; draw(); }))));
              })));
            put(tally, K.el('div', { class: 'card' }, K.el('h3', {}, 'The count so far, over the five questions'),
              K.table(['Run'].concat(L.map(l => 'We said ' + l), ['Labelled']), runs.map(([name], r) => [name].concat(L.map(l => mine.filter(m => m[r] === l).length), [mine.filter(m => m[r]).length + ' of ' + items.length])), { num: [1, 2, 3, 4, 5] })));
          };
          const liveBox = K.el('div');
          Edge.panel(liveBox, 'chat', (api, body) => {
            const state = K.el('p', { class: 'label', role: 'status' });
            const go = K.button('Run this question twice, live', async () => {
              if (busy) return; busy = true; go.disabled = true;
              const at = qi, q = items[at].q, prompts = [plainPrompt(q.q), textPrompt(q.q, items[at].sec)], got = ['', ''];
              mine[at] = [null, null]; streams.forEach(s => { s.textContent = ''; }); draw();
              try {
                for (let r = 0; r < 2; r++) {
                  state.textContent = 'Working… run ' + (r + 1) + ' of 2 for ' + q.id + '. The answers appear in the two boxes below.';
                  got[r] = await api.chat([{ role: 'user', content: prompts[r] }], { max: 80, temperature: 0, onText: t => { streams[r].textContent = t; } });
                }
                liveAns[at] = got;
                state.textContent = 'Both live runs for ' + q.id + ' are finished and shown below in place of the recorded ones. Label each answer.';
              } catch (e) { console.error(e); state.textContent = 'The model could not finish this run. Press the button to try again.'; }
              busy = false; go.disabled = false; draw();
            });
            body.append(K.el('p', {}, 'Press the button to put the chosen question to the model twice, with the two prompts shown below. The live answers replace the recorded ones for that question. Each run is greedy (always the top token) and stops after at most 80 new tokens, so an answer can end in the middle of a sentence.'), go, state);
          }, 'Run it yourself, with a live model');
          box.append(legend(L), pick, liveBox, out, tally,
            K.say('In run 1 the model had nothing to read. Where did its figure come from? In run 2, which questions did the instruction and the text put right, and on which did the model still write an answer that the text does not hold? An instruction lowers the risk. It does not remove the need to check the source.'),
            K.note('The recorded answers are real runs of 20 November 2026, copied word for word: SmolLM2-135M-Instruct (8-bit copy), a very small open model, run in a browser, greedy, at most 80 new tokens. In run 1 of those runs the model never wrote that it could not know: it gave a rate (Q10), 12 weeks (Q09), 120 days (Q01) and a 24-hour rule (Q07), none of which is in the handbook, and on Q08 it wrote sentences with no figure. Run 2 differs from run 1 in two ways at once: the instruction and the three clauses. In run 2 it gave the handbook’s answer on Q08 and Q07, wrote on Q09 that the text does not say, gave 24 days in place of 21 on Q01, and on Q10 gave a rate per kilometre that the text does not hold. A live run uses the same model and prompts and can still differ a little from device to device. The questions, ground truth and clauses are those of the Nile Valley Foods handbook, which is invented for the course. Claude, a far larger model, wrote “not stated” for all ten questions when it had no handbook (see “Label the answers”).'));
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
            const ok = v => (isFinite(v) && v > 0 ? v : 0);
            const w = sl.get(), chance = w / C.total, exp = chance * ok(one), month = exp * ok(items), checks = ok(check) * ok(items);
            const every = exp > ok(check);
            put(out,
              K.el('div', { class: 'stats' }, K.stat('Chance of an error', w + ' ÷ ' + C.total + ' = ' + K.n(chance, 2)),
                K.stat('Expected cost of an error, for each item', K.ugx(exp), every ? 'red' : ''), K.stat('One check by a person', K.ugx(ok(check)))),
              K.el('p', { style: 'font-size:1.15rem;color:#111111' }, K.el('b', {}, 'Expected cost = the chance of an error × what one error costs = ' + w + ' ÷ ' + C.total + ' × ' + K.ugx(ok(one)) + ' = ' + K.ugx(exp) + ' for each item.')),
              hbars([{ label: 'Errors in a month, if nobody checks', value: month, text: K.ugx(month), colour: '#AE2525' },
                { label: 'Checks in a month, if a person checks every item', value: checks, text: K.ugx(checks), colour: '#2E7D4F' }]),
              K.el('p', { class: 'label' }, 'In a month: ' + K.n(ok(items)) + ' items × ' + K.ugx(exp) + ' = ' + K.ugx(month) + ' in expected errors, against ' + K.n(ok(items)) + ' items × ' + K.ugx(ok(check)) + ' = ' + K.ugx(checks) + ' for checking every one. An empty box counts as 0.'),
              K.el('div', { class: 'stats' }, K.el('div', { class: 'stat' }, K.el('div', { class: 'label' }, 'What fits'), K.el('div', { class: 'big ' + (every ? 'red' : 'green'), style: 'font-size:1.5rem' }, every ? 'Check every item' : 'A sample or a spot check is enough'))),
              K.el('p', { class: 'label' }, every ? 'A check costs less than the expected cost of an error, so check every item.' : 'A check costs as much as the expected cost of an error or more, so check a sample. If you cannot check and an error is costly, do not use it.'));
          };
          const sl = K.slider({ label: 'Wrong items found in a test of ' + C.total + ':', min: 0, max: C.total, step: 1, value: C.wrong, fmt: v => v + ' of ' + C.total, oninput: draw });
          sl.el.querySelector('input').style.height = '2.6rem';
          const a = K.number({ label: 'What one error costs (UGX)', value: one, step: 50000, min: 0, oninput: v => { one = v; draw(); } });
          const b = K.number({ label: 'What one check by a person costs (UGX)', value: check, step: 1000, min: 0, oninput: v => { check = v; draw(); } });
          const c = K.number({ label: 'Items a month', value: items, step: 1, min: 0, oninput: v => { items = v; draw(); } });
          box.append(sl.el, K.el('div', { class: 'row' }, a.el, b.el, c.el), out,
            K.say('Enter one of your own uses of AI. What is your estimate of the chance of an error, and what would one error cost? Does a check by a person cost less than that?'),
            K.note('Worked out live. The starting figures are those of the slides: two wrong weekly totals in twelve (the hand-made summary), and UGX 600,000 to put one error right, a figure invented for the example. The cost of one check, UGX 5,000, and twelve items a month are invented starting figures; enter your own.'));
          draw();
        }
      }
    ]
  };
})();
