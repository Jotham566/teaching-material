/* Session 12: workflow mapping. Data: DATA.s12 (made by Build/site_data/make_s12.py from customer_messages.csv, its key,
   demo_runs/s12_rule_vs_ai.md and the money slides). The rule runs live in the browser; the AI result is the recorded one. */
DEMOS[12] = {
  title: 'Workflow mapping',
  demos: [
    {
      title: 'Write the rule yourself',
      intro: 'A keyword rule sends each customer message to a queue by its words. The boxes start with the lecturer’s rule. Change the words and watch the same twelve messages move.',
      build(box) {
        const D = DATA.s12, out = K.el('div');
        const hint = ['Checked first', 'Checked second', 'Checked last. A message with no matching word also comes here'];
        let showOthers = false;
        const inputs = D.rule.map(([q, words], k) => {
          const inp = K.el('input', { type: 'text', value: words.join(', '), style: 'width:100%', placeholder: k === 2 ? 'no words: every other message' : 'words, with commas between' });
          inp.addEventListener('input', () => draw());
          return { q, inp, el: K.el('div', { class: 'col ctl', style: 'min-width:14rem' }, K.el('label', {}, 'Words for ' + q), inp, K.el('div', { class: 'label' }, hint[k])) };
        });
        const rule = () => inputs.map(x => [x.q, x.inp.value.split(',').map(w => w.trim()).filter(Boolean)]);
        /* a word counts wherever it appears in the text, capitals ignored; the first queue with a matching word wins */
        const route = (text, R) => {
          const t = text.toLowerCase();
          for (const [q, words] of R) for (const w of words) { const at = t.indexOf(w.toLowerCase()); if (at >= 0) return { q, w, at }; }
          return { q: 'Sales desk', w: null, at: -1 };
        };
        const marked = (text, r) => r.w == null ? text : K.el('span', {}, text.slice(0, r.at),
          K.el('b', { style: 'background:#E0BE36;padding:0 .2rem' }, text.slice(r.at, r.at + r.w.length)), text.slice(r.at + r.w.length));
        const aiTag = m => m.ai === 'exact' ? K.el('span', { class: 'tag green' }, 'exact') : m.ai === 'unsure' ? K.el('span', { class: 'tag gold' }, 'UNSURE') : K.el('span', { class: 'tag red' }, 'wrong');
        const draw = () => {
          const R = rule(), res = D.twelve.map(m => route(m.text, R)), ok = res.map((r, k) => r.q === D.twelve[k].queue), n = ok.filter(Boolean).length;
          const c = s => D.twelve.filter(m => m.ai === s).length;
          const stats = [K.stat('Your rule: sent to the right queue', n + ' of 12', n >= 10 ? 'green' : n < 7 ? 'red' : '')];
          if (showOthers) { const o = D.others.filter(m => route(m.text, R).q === m.queue).length; stats.push(K.stat('Same rule on the other 28 messages', o + ' of 28', o / 28 < n / 12 ? 'red' : '')); }
          K.clear(out).append(
            K.el('div', { class: 'row' },
              K.el('div', { class: 'col' }, K.el('div', { class: 'stats' }, stats),
                K.el('p', { class: 'label' }, 'The lecturer’s rule scores 7 of 12. Its words were chosen after reading the twelve messages, so the score flatters the rule.')),
              K.el('div', { class: 'col card' }, K.el('h3', {}, 'The AI sort on the same twelve: recorded run, 4 November 2026'),
                K.el('p', {}, K.el('b', {}, c('exact') + ' exact'), ', ', K.el('b', {}, c('unsure') + ' UNSURE'), ' (sent to a person: acceptable), ', K.el('b', {}, c('wrong') + ' wrong'), ' with confidence (M14).'),
                K.el('p', { class: 'label' }, D.ai_run + '. This row is fixed: nothing is rerun here. The two counts use different measures, a queue for the rule and a category for the AI, so read them side by side and do not subtract one from the other.'))),
            K.table(['Id', 'What the customer wrote', 'Your rule sent it to', 'Right queue', '', 'AI (recorded)'],
              D.twelve.map((m, k) => [m.id, marked(m.text, res[k]),
                K.el('span', {}, K.el('b', {}, res[k].q), K.el('div', { class: 'label' }, res[k].w == null ? 'no word matched' : 'because of “' + res[k].w + '”')),
                K.el('span', {}, m.queue, K.el('div', { class: 'label' }, 'Key: ' + m.category)),
                K.el('b', { style: 'font-size:1.3rem;color:' + (ok[k] ? '#2E7D4F' : '#AE2525') }, ok[k] ? '✓' : '✗'), aiTag(m)]),
              { hits: ok.map((v, k) => v ? -1 : k).filter(k => k >= 0) }));
        };
        box.append(K.el('div', { class: 'row' }, inputs.map(x => x.el)),
          K.button('Back to the lecturer’s rule', () => { inputs.forEach((x, k) => { x.inp.value = D.rule[k][1].join(', '); }); draw(); }, true),
          K.button('Try the rule on the other 28 messages', () => { showOthers = true; draw(); }, true), out,
          K.say('Ask the room: which word would rescue M03, the wet sugar? Add it. Now find a word that catches M10 or M32 without breaking another message. Then press the 28 button: does the rule you adjusted on twelve messages still work on messages it has not seen?'),
          K.note('Twelve of the 40 invented messages in customer_messages.csv, the NVF practice file, with the answer key written before any run. The rule runs live on this page. A word counts wherever it appears, capitals ignored. The count on the other 28 messages is computed here from the same file and key; it is not on the slides. Not measured: the time a person takes to check the AI.'));
        draw();
      }
    },
    {
      title: 'Does the kettle pay for itself?',
      intro: 'You make tea on charcoal and are considering an electric kettle. Before you buy, measure what you spend today: that is the baseline. Then see how many months of savings repay the kettle.',
      build(box) {
        const D = DATA.s12.kettle, out = K.el('div');
        let base = D.charcoal, run = D.electricity;
        const draw = () => {
          const price = sl.get(), save = base - run, pay = save > 0 ? price / save : Infinity;
          const ben = 12 * base, cost = price + 12 * run, net = ben - cost, roi = net / cost;
          const W = 900, H = 300, top = Math.max(12 * Math.max(save, 0), price, 1) * 1.1, bw = 56, x0 = 150, y0 = H - 40;
          const y = v => y0 - (y0 - 30) * v / top;
          const svg = K.el('svg', { viewBox: `0 0 ${W} ${H}`, width: '100%', style: `max-width:${W}px` });
          for (let m = 1; m <= 12; m++) {
            const cum = Math.max(save, 0) * m;
            svg.append(K.el('rect', { x: x0 + (m - 1) * bw + 6, y: y(cum), width: bw - 12, height: y0 - y(cum), fill: cum >= price ? '#2E7D4F' : '#666666' }),
              K.el('text', { x: x0 + (m - 1) * bw + bw / 2, y: y0 + 24, 'text-anchor': 'middle', 'font-size': 16 }, m));
          }
          svg.append(K.el('line', { x1: x0, x2: x0 + 12 * bw, y1: y(price), y2: y(price), stroke: '#AE2525', 'stroke-width': 4 }),
            K.el('text', { x: x0 - 8, y: y(price) + 6, 'text-anchor': 'end', 'font-size': 16, 'font-weight': 700, fill: '#AE2525' }, 'Kettle ' + K.n(price)),
            K.el('text', { x: x0 + 12 * bw + 10, y: y0 + 24, 'font-size': 16 }, 'month'));
          K.clear(out).append(
            K.el('div', { class: 'stats' }, K.stat('Net saving a month', K.ugx(save), save <= 0 ? 'red' : ''),
              K.stat('Payback period', isFinite(pay) ? K.n(pay, pay % 1 ? 1 : 0) + ' months' : 'never', isFinite(pay) && pay <= 12 ? 'green' : 'red'),
              K.stat('Net benefit, first year', K.ugx(net), net < 0 ? 'red' : ''), K.stat('ROI, first year', K.pct(roi), roi < 0 ? 'red' : '')),
            K.el('div', { class: 'card' }, K.el('h3', {}, 'Savings added up month by month. Green: the kettle has paid for itself'), svg),
            K.el('p', {}, 'Net saving a month = ' + K.n(base) + ' − ' + K.n(run) + ' = ' + K.n(save) + '. Payback period = one-off cost ÷ net saving a month = ' + K.n(price) + ' ÷ ' + K.n(save) + (isFinite(pay) ? ' = ' + K.n(pay, pay % 1 ? 1 : 0) + ' months.' : ': no saving, so it never pays back.')),
            K.el('p', {}, 'First year: benefits 12 × ' + K.n(base) + ' = ' + K.n(ben) + '; costs ' + K.n(price) + ' + 12 × ' + K.n(run) + ' = ' + K.n(cost) + '. Net benefit = benefits − costs = ' + K.n(net) + '. ROI = net benefit ÷ costs × 100% = ' + K.n(net) + ' ÷ ' + K.n(cost) + ' × 100% = ' + K.pct(roi) + '.'));
        };
        const sl = K.slider({ label: 'Price of the kettle, paid once (UGX):', min: 20000, max: 240000, step: 10000, value: D.price, fmt: v => K.n(v), oninput: draw });
        const a = K.number({ label: 'Charcoal for tea each month today (UGX)', value: base, step: 5000, min: 0, oninput: v => { base = v; draw(); } });
        const b = K.number({ label: 'Electricity each month with the kettle (UGX)', value: run, step: 5000, min: 0, oninput: v => { run = v; draw(); } });
        box.append(sl.el, K.el('div', { class: 'row' }, a.el, b.el), out,
          K.say('Ask the room: the kettle doubles in price. What happens to the payback period, and what happens to the ROI? Which of the two would you show your finance manager?'),
          K.note('An invented example with round numbers, the same as on the slides: charcoal UGX 30,000 a month, electricity UGX 10,000 a month, kettle UGX 60,000. Payback 3 months, net benefit UGX 180,000, ROI 100%.'));
        draw();
      }
    },
    {
      title: 'Hours saved, after review',
      intro: 'At work the saving is often time. The Monday sales email at Nile Valley Foods takes 90 minutes today. The plan is 10 minutes with the new routine, and a person still reviews each run. Move the review time and watch the saving change.',
      build(box) {
        const D = DATA.s12.hours, out = K.el('div');
        let today = D.today, neu = D.new;
        const draw = () => {
          const rv = sl.get(), n = D.runs, before = n * (today - neu), after = n * (today - neu - rv);
          const h = m => K.n(m / 60, (m / 60) % 1 ? 1 : 0);
          K.clear(out).append(
            K.bars([{ label: 'Today: ' + n + ' × ' + today + ' minutes', value: n * today, text: K.n(n * today) + ' min', colour: '#666666' },
              { label: 'New routine: ' + n + ' × ' + neu + ' minutes', value: n * neu, text: K.n(n * neu) + ' min', colour: '#2E7D4F' },
              { label: 'Review by a person: ' + n + ' × ' + rv + ' minutes', value: n * rv, text: K.n(n * rv) + ' min', colour: '#E0BE36' }], { max: Math.max(n * today, n * rv, 1), labelWidth: 340, width: 900 }),
            K.el('div', { class: 'stats' }, K.stat('Saved a month before review', K.n(before) + ' min = ' + h(before) + ' hours'),
              K.stat('Saved a month after review', K.n(after) + ' min = ' + h(after) + ' hours', after <= 0 ? 'red' : 'green'),
              K.stat('Time saved, priced', K.ugx(before / 60 * D.rate)), K.stat('Review, priced as a cost', K.ugx(n * rv / 60 * D.rate), 'red')),
            K.el('p', {}, 'Hours saved = runs a month × minutes saved on each run ÷ 60 = ' + n + ' × ' + (today - neu) + ' ÷ 60 = ' + K.n(before / 60, 1) + ' hours. With ' + rv + ' minutes of review a run: ' + n + ' × ' + (today - neu - rv) + ' = ' + K.n(after) + ' minutes, ' + h(after) + ' hours.'),
            rv > 30 ? K.el('p', {}, K.el('span', { class: 'tag red' }, 'Stop rule'), 'The example stop rule on the slide: revise if review rises above 30 minutes a run.') : null);
        };
        const sl = K.slider({ label: 'Review minutes each run:', min: 0, max: 90, step: 5, value: D.review, oninput: draw });
        const a = K.number({ label: 'Minutes each time today (the baseline)', value: today, step: 5, min: 0, oninput: v => { today = v; draw(); } });
        const b = K.number({ label: 'Minutes with the new routine', value: neu, step: 5, min: 0, oninput: v => { neu = v; draw(); } });
        box.append(sl.el, K.el('div', { class: 'row' }, a.el, b.el), out,
          K.say('Ask the room: at how many minutes of review does the saving disappear? Why should review never be set to zero?'),
          K.note('Invented plan numbers for Nile Valley Foods, the same as on the slides: 4 runs a month, 90 minutes today, 10 with the new routine, 20 of review, UGX 30,000 for one staff hour. 4 × 80 = 320 minutes (5.3 hours) before review; 4 × 60 = 240 minutes (4 hours) after.'));
        draw();
      }
    }
  ]
};
