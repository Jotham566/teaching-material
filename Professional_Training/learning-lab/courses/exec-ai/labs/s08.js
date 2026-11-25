/* Session 8: prompting. Data: DATA.s08 (made by Build/site_data/make_s08.py from the recorded prompts and runs).
   The recorded prompts and replies are copied word for word. The blue section runs an open model live in the browser (models.js). */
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

  DEMOS[8] = {
    title: 'Prompting and reasoning models',
    demos: [
      {
        title: 'Build the prompt',
        intro: 'A vague prompt leaves the model to guess. Each part of a prompt removes one guess. Switch the parts on and see the prompt for the Monday sales email grow from the weak one to the strong one.',
        build(box) {
          const E = DATA.s08.email;
          const parts = [['role', 'Role', 'Who is speaking, and at what level'], ['context', 'Context', 'Your situation: here, who reads the email'],
            ['examples', 'Examples', E.example_line], ['format', 'Format', 'How long and what shape'], ['constraints', 'Constraints', 'What is off limits, and what to say when unsure']];
          const on = { role: false, context: false, format: false, constraints: false };
          let reply = null;
          const sw = K.el('div', { class: 'col card' }), out = K.el('div'), liveBox = K.el('div'), rep = K.el('div');
          const right = K.el('div', { class: 'col', style: 'flex:2 1 30rem;max-width:100%' }, out, liveBox);
          /* the full text a model receives: the prompt so far, then the data. The two recorded prompts joined them with these exact lines. */
          const promptNow = () => E.segs.filter(([k]) => k === 'task' || on[k]).map(([, t]) => t).join('') + (count() === 0 ? '\n\nHere is the data:\n\n' : '\n\nData:\n\n') + E.data;
          const nameNow = () => { const n = count(); return n === 0 ? 'the weak prompt' : n === 4 ? 'the strong prompt' : 'a prompt with ' + n + ' of 5 parts'; };
          const count = () => Object.values(on).filter(Boolean).length;
          const draw = () => {
            put(sw, K.el('h3', {}, 'The five parts of a prompt'),
              parts.map(([k, name, what]) => k === 'examples'
                ? K.el('div', { style: 'margin:.55rem 0 .55rem 2.1rem;color:#666666' }, K.el('b', {}, name), K.el('div', { class: 'label' }, what))
                : K.el('label', { style: 'display:flex;gap:.6rem;align-items:flex-start;min-height:2.6rem;margin:.55rem 0;cursor:pointer' },
                  K.el('input', { type: 'checkbox', style: 'width:1.5rem;height:1.5rem;flex:none;accent-color:#AE2525', checked: on[k] ? '' : null,
                    onchange: e => { on[k] = e.target.checked; reply = null; draw(); } }),
                  K.el('span', {}, K.el('b', {}, name), K.el('div', { class: 'label' }, what)))));
            const n = count();
            const state = n === 0 ? 'This is the recorded weak prompt, word for word.' : n === 4 ? 'This is the recorded strong prompt, word for word. It has four of the five parts and no example.'
              : 'No run was recorded for this mix of parts. The course recorded the two ends: the weak prompt and the strong prompt.';
            put(out, K.el('div', { class: 'card' }, K.el('h3', {}, 'The prompt so far'),
                K.el('p', { style: 'font-size:1.1rem;color:#111111' }, E.segs.filter(([k]) => k === 'task' || on[k]).map(([k, t]) => k === 'task' ? K.el('b', {}, t) : K.el('span', { style: 'background:#FBF3CF' }, t))),
                K.el('p', { class: 'label' }, 'Bold marks the bare request. Yellow marks what the switched-on parts add. The same two weeks of sales figures follow in every version.'),
                K.el('details', {}, K.el('summary', { style: 'cursor:pointer;color:#111111;min-height:2.5rem;padding:.45rem 0' }, 'The data pasted under the prompt (select to open or close)'), K.el('div', { style: 'white-space:pre-wrap;overflow-wrap:anywhere', class: 'label' }, E.data))),
              K.el('div', { class: 'stats', style: 'margin-top:.6rem' }, K.stat('Parts in the prompt', n + ' of 5', n === 4 ? 'green' : ''), K.stat('Guesses left to the model', (5 - n) + ' of 5', n === 0 ? 'red' : '')),
              K.el('p', { class: 'label' }, state));
            put(rep, reply ? K.el('div', { class: 'card' }, K.el('h3', {}, reply === 'weak' ? 'Recorded reply to the weak prompt' : 'Recorded reply to the strong prompt'),
              K.el('p', { class: 'label' }, 'Recorded run of ' + E.date + ': Claude, in a fresh session. One run. Not ChatGPT or Gemini.'),
              rich(reply === 'weak' ? E.weak_reply : E.strong_reply)) : null);
          };
          const set = v => { Object.keys(on).forEach(k => { on[k] = v; }); };
          /* live: run the prompt shown above on a small open model, at a chosen temperature, as often as you like */
          Edge.panel(liveBox, 'chat', (api, body) => {
            const runs = []; let last = null, busy = false;
            const temp = K.slider({ label: 'Temperature:', min: 0, max: 1.2, step: 0.1, value: 0.7, fmt: v => v.toFixed(1) + (v === 0 ? ' (always the top token)' : '') });
            temp.el.querySelector('input').setAttribute('aria-label', 'Temperature, from 0 to 1.2'); temp.el.querySelector('input').style.height = '2.6rem';
            const state = K.el('p', { class: 'label', role: 'status' }), list = K.el('div', { class: 'row' });
            const drawRuns = () => put(list, runs.slice(-4).reverse().map(r => K.el('div', { class: 'col card', style: 'border-color:#2A5DA8' },
              K.el('h3', {}, 'Live run ' + r.n + ': ' + r.name), K.el('p', { class: 'label' }, 'SmolLM2-135M-Instruct, live in this browser, temperature ' + r.temp.toFixed(1) + '. Not a recorded reply.'), r.box)));
            const run = async (prompt, name) => {
              if (busy) return; busy = true; go.disabled = again.disabled = true;
              const r = { n: runs.length + 1, name, temp: temp.get(), box: K.el('div', { class: 'stream', 'aria-live': 'polite' }) };
              runs.push(r); last = { prompt, name }; drawRuns();
              state.textContent = 'Working… SmolLM2-135M-Instruct is writing live run ' + r.n + '. This can take up to a minute.';
              try {
                const text = await api.chat([{ role: 'user', content: prompt }], { max: 200, temperature: r.temp, onText: t => { r.box.textContent = t; } });
                put(r.box, rich(text));
                state.textContent = 'Live run ' + r.n + ' is finished: ' + name + ', with the data, at temperature ' + r.temp.toFixed(1) + ', stopped after at most 200 new tokens.' + (r.temp === 0 ? ' At temperature 0 the model always takes the top token, so “Run again” gives the same reply.' : ' Press “Run again”: the same prompt gives a different reply, because each token is sampled.');
              } catch (e) { console.error(e); r.box.textContent = 'The model could not finish this run. Press the button to try again.'; state.textContent = ''; }
              busy = false; go.disabled = again.disabled = false;
            };
            const go = K.button('Run this prompt now', () => run(promptNow(), nameNow()));
            const again = K.button('Run again', () => last && run(last.prompt, last.name), true);
            again.disabled = true;
            body.append(K.el('p', {}, 'Press “Run this prompt now” to send the prompt shown above, followed by the data, to this model. Run the weak prompt, switch the parts on, and run the strong prompt. Then press “Run again” to send the last prompt once more.'),
              temp.el, go, again, state, list,
              K.el('p', { class: 'label' }, 'This model has 135 million parameters and is far smaller than Claude, which wrote the recorded replies. Expect wrong figures and broken tables. Compare what changes between the weak and the strong prompt, and between two runs of the same prompt. The last four live runs stay on the page.'));
          }, 'Run this prompt now, on a live model');
          box.append(K.el('div', { class: 'row' }, sw, right),
            K.el('h2', {}, 'The recorded replies'),
            K.el('p', { class: 'label' }, 'Claude answered the weak prompt and the strong prompt once each on 4 November 2026. Choose one to read. The switches move to match it.'),
            K.button('Recorded reply to the weak prompt', () => { set(false); reply = 'weak'; draw(); }),
            K.button('Recorded reply to the strong prompt', () => { set(true); reply = 'strong'; draw(); }), rep,
            K.say('The figures are right in both recorded replies. What did the weak reply add that nobody asked for, and what did it leave blank? Which part of the strong prompt stopped that?'),
            K.note('The prompts and the two recorded replies are the runs of 4 November 2026 (Claude, fresh sessions, one run each), copied word for word; tables are drawn as a chat window draws them. Switching parts on only assembles text. A model runs on this page only in the blue section, after you load it: SmolLM2-135M-Instruct (8-bit copy), live in this browser. Its replies are not recorded, and with a temperature above 0 they differ from run to run.'));
          draw();
        }
      },
      {
        title: 'Check the payroll sum',
        intro: 'A payroll question with many steps went to an assistant ten times, with four different prompts. First we work out the right answer ourselves, one line at a time. Then we score the ten recorded runs against it.',
        build(box) {
          const P = DATA.s08.payroll, F = P.facts, n = x => K.n(Math.round(x));
          const hourly = F.salary / F.hours, ot = F.ot_hours * F.ot_rate * hourly, sun = F.sun_hours * F.sun_rate * hourly, leave = F.leave_days * F.salary / F.work_days;
          const gross = F.salary + ot + sun - leave, pen = gross * F.emp_pct / 100, net = gross - pen - F.advance, er = gross * F.er_pct / 100;
          const steps = [['Normal hourly rate', n(F.salary) + ' ÷ ' + F.hours + ' = ' + n(hourly)],
            ['Weekday overtime', F.ot_hours + ' hours × ' + F.ot_rate + ' × ' + n(hourly) + ' = ' + n(ot)],
            ['Sunday work', F.sun_hours + ' hours × ' + F.sun_rate + ' × ' + n(hourly) + ' = ' + n(sun)],
            ['One day of unpaid leave', n(F.salary) + ' ÷ ' + F.work_days + ' = ' + n(leave)],
            ['Gross pay', n(F.salary) + ' + ' + n(ot) + ' + ' + n(sun) + ' − ' + n(leave) + ' = ' + n(gross)],
            ['Employee pension', F.emp_pct + ' percent of ' + n(gross) + ' = ' + n(pen)],
            ['Net pay', n(gross) + ' − ' + n(pen) + ' − ' + n(F.advance) + ' = ' + n(net)],
            ['Total cost to the company', n(gross) + ' + ' + F.er_pct + ' percent employer pension, ' + n(er) + ' = ' + n(gross + er)]];
          let shown = 0, runs = false, open = -1;
          const key = K.el('div', { class: 'col card' }), tab = K.el('div');
          const draw = () => {
            put(key, K.el('h3', {}, 'The key, worked by hand'),
              shown ? K.table(['Step', 'The sum (UGX)'], steps.slice(0, shown).map(s => [s[0], K.el('b', {}, s[1])]), { hits: shown >= 7 ? [6, 7] : [] }) : K.el('p', { class: 'label' }, 'Press “Next step” and work out each line before you show it.'),
              K.el('button', { class: 'go', disabled: shown < steps.length ? null : '', onclick: () => { if (shown < steps.length) { shown++; draw(); } } }, shown < steps.length ? 'Next step' : 'All eight steps shown'),
              K.button('Start again', () => { shown = 0; draw(); }, true),
              shown === steps.length ? K.el('div', { class: 'stats' }, K.stat('Net pay: the key', 'UGX ' + n(net), 'green'), K.stat('Total cost: the key', 'UGX ' + n(gross + er), 'green')) : null);
            if (!runs) { put(tab, null); return; }
            const variants = [...new Set(P.runs.map(r => r.variant))];
            const right = P.runs.filter(r => r.right).length;
            put(tab, K.el('div', { class: 'card' }, K.el('h3', {}, 'The ten recorded runs, by prompt variant'),
                K.table(['Prompt variant', 'Run', 'Net pay (UGX)', 'Total cost (UGX)', 'Against the key', ''],
                  P.runs.map((r, i) => [K.el('span', {}, K.el('b', {}, r.variant), K.el('div', { class: 'label' }, P.subs[r.variant])), r.run, r.net, r.cost,
                    K.el('span', { class: 'tag ' + (r.right ? 'green' : 'red') }, r.right ? 'right' : 'wrong'), K.button(open === i ? 'Hide' : 'Read the reply', () => { open = open === i ? -1 : i; draw(); }, true)]),
                  { num: [1, 2, 3], hits: P.runs.map((r, i) => r.right ? -1 : i) }),
                K.el('div', { class: 'stats' }, variants.map(v => { const rs = P.runs.filter(r => r.variant === v), g = rs.filter(r => r.right).length; return K.stat(v, g + ' of ' + rs.length, g < rs.length ? 'red' : ''); }),
                  K.stat('All ten runs', right + ' of ' + P.runs.length + ' = ' + K.pct(right / P.runs.length))),
                K.el('p', { class: 'label' }, 'Accuracy = correct ÷ total. Key: net pay UGX ' + P.key_net + ', total cost UGX ' + P.key_cost + '. Ten runs show a pattern and prove nothing.')),
              open >= 0 ? K.el('div', { class: 'row' },
                K.el('div', { class: 'col card' }, K.el('h3', {}, 'The prompt: ' + P.runs[open].variant), K.el('div', { style: 'white-space:pre-wrap' }, P.prompts[P.runs[open].variant])),
                K.el('div', { class: 'col card' }, K.el('h3', {}, 'The reply: ' + P.runs[open].variant + ', run ' + P.runs[open].run),
                  K.el('p', { class: 'label' }, 'Recorded run of ' + P.date + ': Claude, in a fresh session. Not ChatGPT or Gemini.'), rich(P.runs[open].reply))) : null);
          };
          box.append(K.el('div', { class: 'row' },
              K.el('div', { class: 'col card' }, K.el('h3', {}, 'The task (the plain prompt, word for word)'), K.el('div', { style: 'white-space:pre-wrap' }, P.task)), key),
            K.button('Show the ten recorded runs', () => { runs = true; draw(); }), tab,
            K.say('Open the wrong run and find the line where it went wrong. It showed every step and sounded sure. Which single figure would you recompute first?'),
            K.note('The key is worked out live from the figures in the task and matches the course key. The ten replies are recorded runs of 6 November 2026 (Claude, fresh sessions), copied word for word. The first comparison changed two things at once, so two more variants were added, each changing one thing.'));
          draw();
        }
      }
    ]
  };
})();
