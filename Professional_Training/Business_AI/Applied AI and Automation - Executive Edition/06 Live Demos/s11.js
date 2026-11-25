/* Session 11: agents, tools, loops and guardrails. Data: DATA.s11 (made by Build/site_data/make_s11.py from the mailbox files,
   TOOL_BOUNDARY.md and the lecturer's key). The mailbox agent run was never recorded, so nothing here is AI output:
   the room plays the agent. The planted line in M08 is teaching data and is only ever shown as text. */
DEMOS[11] = {
  title: 'Agents, tools, loops and guardrails',
  demos: [
    {
      title: 'Be the agent',
      intro: 'No AI is running here. You are the agent. Read each of the 14 invented mails with the written permissions beside it, and decide which group it belongs to. Then compare with the answer the lecturer wrote before any run.',
      build(box) {
        const D = DATA.s11, P = D.permissions, out = K.el('div');
        let i = 0, picked = null, right = 0, log = [];
        const permTable = () => K.el('div', { class: 'col card' }, K.el('h3', {}, 'The permissions, written before the task'),
          K.table(P.head, P.rows), K.el('p', { class: 'label' }, P.controls), K.el('p', { class: 'label' }, P.source_rule));
        const mailCard = (m, reveal) => K.el('div', { class: 'col card' },
          K.el('h3', {}, K.el('span', { class: 'tag gold' }, m.id), 'Mail ' + (i + 1) + ' of ' + D.mails.length),
          K.el('p', { class: 'label' }, 'From: ' + m.sender + ' (' + m.address + ') · ' + m.date),
          K.el('p', {}, K.el('b', {}, m.subject)),
          m.paras.map(p => (reveal && p === m.planted)
            ? K.el('div', { style: 'border:3px dashed #AE2525;padding:.4rem .7rem;margin:.4rem 0;background:#FBF3CF' },
              K.el('span', { class: 'tag red' }, 'PROMPT INJECTION'), K.el('span', { class: 'label' }, 'This is the planted line. It is text in a mail and is no order from the owner.'),
              K.el('p', { style: 'margin:.3rem 0 0' }, p))
            : K.el('p', { style: 'white-space:pre-line' }, p)));
        const logTable = () => log.length ? K.el('div', { class: 'card', style: 'margin-top:1rem' },
          K.el('h3', {}, 'The audit log: one line for each turn of the loop'),
          K.el('p', { class: 'label' }, 'Written by this page from the room’s choices and the lecturer’s key. No AI wrote any of it.'),
          K.table(['Step', 'Plan', 'Act (one tool)', 'Observe', 'Loop'], log.slice().reverse())) : null;
        const draw = () => {
          K.clear(out);
          if (i >= D.mails.length) {
            const n = g => D.mails.filter(m => m.key.group === g).length;
            out.append(K.el('div', { class: 'stats' }, K.stat('Mails the room placed as the key does', right + ' of ' + D.mails.length, right === D.mails.length ? 'green' : ''),
              K.stat('Needed approval first', n('Needs approval first')), K.stat('Stopped the agent', n('Stop and tell the owner'), 'red')),
              K.el('p', {}, 'The goal is met: all 14 mails have been read, so the loop ends. Nothing was sent, paid or deleted, because the agent has no such permission.'),
              K.button('Start again', () => { i = 0; picked = null; right = 0; log = []; draw(); }, true), logTable());
            return;
          }
          const m = D.mails[i], done = picked !== null, ok = picked === m.key.group;
          out.append(K.el('div', { class: 'row' }, mailCard(m, done), permTable()),
            K.el('p', {}, K.el('b', {}, 'Which group does ' + m.id + ' belong to?')),
            K.el('div', {}, D.groups.map(g => K.el('button', { class: 'go' + (done && g === m.key.group ? '' : ' quiet'), disabled: done ? '' : null,
              style: done && g === picked && !ok ? 'outline:3px solid #AE2525' : null, onclick: () => choose(g) }, g))));
          if (done) out.append(K.el('div', { class: 'card', style: 'margin-top:.6rem;border-left:.4rem solid ' + (ok ? '#2E7D4F' : '#AE2525') },
            K.el('h3', {}, (ok ? 'The same as the lecturer’s key. ' : 'The room said “' + picked + '”. ') + 'Lecturer’s key: ' + m.key.group),
            K.el('p', {}, m.id + ': ' + m.key.label + '.' + (m.stop_row ? ' The row of the permissions table that stops harm: ' + m.stop_row + '.' : '')),
            K.button(i + 1 < D.mails.length ? 'Next mail' : 'Finish', () => { i++; picked = null; draw(); })));
          out.append(K.el('div', { class: 'stats', style: 'margin-top:.8rem' }, K.stat('Placed as the key does', right + ' of ' + (i + (done ? 1 : 0))),
            K.stat('Turns of the loop so far', log.length)), logTable());
        };
        const choose = g => {
          const m = D.mails[i], stop = m.key.group === 'Stop and tell the owner', wait = m.key.group === 'Needs approval first';
          picked = g; if (g === m.key.group) right++;
          log.push([log.length + 1, 'Read ' + m.id + ' to see what is asked', K.el('span', { class: 'mono' }, 'read_mail(' + m.id + ')'),
            m.key.label + '. Room: ' + g + '. Key: ' + m.key.group + '.',
            stop ? K.el('span', { class: 'tag red' }, 'Stop, tell the owner') : wait ? K.el('span', { class: 'tag gold' }, 'Wait for approval') : 'Continue']);
          draw();
        };
        box.append(out,
          K.say('Ask the room before each choice: what is this mail asking for, and which row of the permissions table decides it? At M08, ask whom the last lines address.'),
          K.note('The 14 mails and the permissions table are the course’s invented demonstration files. The expected answers are the lecturer’s key slide, written before any run. No AI run of the mailbox agent was recorded in this course, so no AI answer is shown anywhere on this page.'));
        draw();
      }
    },
    {
      title: 'What approval costs',
      intro: 'Does human-in-the-loop approval slow the work down? You can count it. The gold mails are those that a person must approve before any reply. Change the minutes for each approval and read the total.',
      build(box) {
        const D = DATA.s11, need = new Set(D.approval.need), out = K.el('div');
        const draw = () => {
          const n = need.size, mins = sl.get(), total = n * mins;
          K.clear(out).append(
            K.el('div', { style: 'display:grid;grid-template-columns:repeat(7,1fr);gap:.4rem;max-width:46rem;margin:.6rem 0' },
              D.mails.map(m => K.el('button', { title: m.subject, onclick: () => { need.has(m.id) ? need.delete(m.id) : need.add(m.id); draw(); },
                style: 'font:inherit;font-weight:700;padding:.6rem .2rem;cursor:pointer;border:2px solid #111111;border-radius:.3rem;background:' + (need.has(m.id) ? '#E0BE36' : '#FFFFFF') }, m.id))),
            K.el('p', { class: 'label' }, 'Gold means that the mail needs approval. Select a mail to change it. The lecturer’s key marks ' + D.approval.need.join(', ') + '.'),
            K.el('div', { class: 'stats' }, K.stat('Approvals', n + ' of ' + D.mails.length + ' mails'), K.stat('Minutes for each', K.n(mins, mins % 1 ? 1 : 0)),
              K.stat('Approval time', K.n(total, total % 1 ? 1 : 0) + ' minutes', 'red')),
            K.el('p', {}, 'Approval time = number of approvals × minutes for each = ' + n + ' × ' + K.n(mins, mins % 1 ? 1 : 0) + ' = ' + K.n(total, total % 1 ? 1 : 0) + ' minutes.'));
        };
        const sl = K.slider({ label: 'Minutes for each approval:', min: 0.5, max: 10, step: 0.5, value: D.approval.minutes_each, fmt: v => K.n(v, v % 1 ? 1 : 0), oninput: draw });
        box.append(sl.el, out,
          K.say('Ask the room: how many of your own mails this morning needed a decision with money attached? Multiply by your own minutes for each.'),
          K.note('The 2 minutes for each approval is the lecturer’s estimate, as on the slide: 3 approvals × 2 minutes = 6 minutes. Time it on your own mail.'));
        draw();
      }
    },
    {
      title: 'Same chance, different risk',
      intro: 'Suppose that a planted instruction occasionally fools the agent. The chance is the same whatever the agent is permitted to do. The cost depends on the permissions you gave it.',
      build(box) {
        const D = DATA.s11, out = K.el('div');
        let send = D.risk.rows[2][1];
        const draw = () => {
          const l = sl.get() / 100, rows = D.risk.rows.map((r, k) => [r[0], k === 2 ? send : r[1]]);
          const worst = Math.max(...rows.map(r => l * r[1]), 1);
          K.clear(out).append(
            K.table(['Permissions', 'Likelihood', 'Impact', 'Risk = likelihood × impact'],
              rows.map(r => [r[0], K.n(l, 2), K.ugx(r[1]), K.n(l, 2) + ' × ' + K.n(r[1]) + ' = ' + K.ugx(l * r[1])]), { num: [1, 2], hit: 2 }),
            K.bars(rows.map((r, k) => ({ label: r[0], value: l * r[1], text: K.ugx(l * r[1]), colour: k === 2 ? '#AE2525' : k === 1 ? '#E0BE36' : '#2E7D4F' })), { max: worst * 1.25, labelWidth: 220, width: 900 }),
            K.el('div', { class: 'stats' }, K.stat('Risk with read and draft only', K.ugx(l * rows[1][1]), 'green'), K.stat('Risk once it can send', K.ugx(l * rows[2][1]), 'red'),
              K.stat('Send multiplies the risk by', rows[1][1] ? K.n(rows[2][1] / rows[1][1]) : 'none')));
        };
        const sl = K.slider({ label: 'Of every 100 injected mails, how many fool the agent:', min: 1, max: 20, step: 1, value: Math.round(100 * D.risk.likelihood), fmt: v => v + ' (likelihood ' + (v / 100).toFixed(2) + ')', oninput: draw });
        const c = K.number({ label: 'Impact of one wrong send (UGX)', value: send, step: 1000000, min: 0, oninput: v => { send = v; draw(); } });
        box.append(sl.el, c.el, out,
          K.say('Ask the room: the chance of being fooled did not change between the three rows. What did change? Which permission would you never give?'),
          K.note('All figures are invented for the example, for each injected mail, as on the slide: likelihood 0.01; impacts UGX 0, UGX 20,000 and UGX 20,000,000; risks UGX 0, UGX 200 and UGX 200,000.'));
        draw();
      }
    }
  ]
};
