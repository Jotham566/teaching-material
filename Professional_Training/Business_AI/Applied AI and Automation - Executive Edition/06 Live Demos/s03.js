/* Session 3: measuring a model. Data: DATA.s03 (made by Build/site_data/make_s03.py from the recorded model). */
DEMOS[3] = {
  title: 'Measuring a model',
  demos: [
    {
      title: 'Move the threshold',
      intro: 'The model gives each of 900 test invoices a score from 0 to 1: its estimate of the chance the invoice is paid late. We flag every invoice at or above the threshold. Move the slider and watch what we catch and what we miss.',
      build(box) {
        const D = DATA.s03, out = K.el('div');
        let chase = D.chase, miss = D.miss;
        const draw = () => {
          const t = th.get();
          let tp = 0, fp = 0, fn = 0, tn = 0;
          D.score.forEach((s, i) => { const flag = s >= t; if (flag && D.late[i]) tp++; else if (flag) fp++; else if (D.late[i]) fn++; else tn++; });
          const prec = tp / (tp + fp), rec = tp / (tp + fn), acc = (tp + tn) / 900, cost = chase * (tp + fp) + miss * fn;
          K.clear(out).append(
            K.el('div', { class: 'row' },
              K.el('div', { class: 'col card' }, K.el('h3', {}, 'What happened to the 900 invoices'),
                K.table(['', 'We flagged it', 'We did not flag it'], [
                  ['Truly late (83)', K.el('span', {}, K.el('b', {}, tp), ' caught'), K.el('span', {}, K.el('b', {}, fn), ' missed')],
                  ['Paid on time (817)', K.el('span', {}, K.el('b', {}, fp), ' false alarms'), K.el('span', {}, K.el('b', {}, tn), ' rightly left alone')]]),
                K.bars([{ label: 'Caught', value: tp, colour: '#2E7D4F' }, { label: 'Missed', value: fn, colour: '#AE2525' }, { label: 'False alarms', value: fp, colour: '#E0BE36' }], { max: 900 })),
              K.el('div', { class: 'col' },
                K.el('div', { class: 'stats' },
                  K.stat('Recall: of the 83 late, we caught', K.pct(rec)),
                  K.stat('Precision: of the ' + (tp + fp) + ' flagged, truly late', K.pct(prec)),
                  K.stat('Accuracy: right out of 900', K.pct(acc, 1), acc < 0.908 ? 'red' : ''),
                  K.stat('Cost of this threshold', K.ugx(cost))),
                K.el('p', { class: 'label' }, 'Cost = ' + K.n(tp + fp) + ' flagged × ' + K.ugx(chase) + ' to chase + ' + fn + ' missed × ' + K.ugx(miss) + '.'),
                K.el('p', { class: 'label' }, 'Flagging nothing at all scores 90.8% accuracy and costs ' + K.ugx(83 * miss) + '.'))));
        };
        const th = K.slider({ label: 'Threshold: flag when the score is at least', min: 0.02, max: 0.6, step: 0.01, value: 0.5, fmt: v => v.toFixed(2), oninput: draw });
        const c1 = K.number({ label: 'Cost to chase one flagged invoice (UGX)', value: chase, step: 5000, min: 0, oninput: v => { chase = v; draw(); } });
        const c2 = K.number({ label: 'Cost of one missed late invoice (UGX)', value: miss, step: 50000, min: 0, oninput: v => { miss = v; draw(); } });
        const best = K.button('Find the cheapest threshold', () => {
          let bt = 0.5, bc = Infinity;
          for (let t = 0.02; t <= 0.6001; t += 0.01) { let c = 0; D.score.forEach((s, i) => { if (s >= t) c += chase; else if (D.late[i]) c += miss; }); if (c < bc) { bc = c; bt = t; } }
          th.set(bt.toFixed(2)); draw();
        });
        box.append(th.el, K.el('div', { class: 'row' }, c1.el, c2.el), best, out,
          K.say('Ask the room: as the threshold falls, which number gets better and which gets worse? Then raise the cost of a miss and find the cheapest threshold again.'),
          K.note('Invented invoices for Nile Valley Foods; the same model and test set as the slides (recorded 6 November 2026). At 0.50, 0.20 and 0.05 the counts match the slide table.'));
        draw();
      }
    },
    {
      title: 'A deeper tree memorises',
      intro: 'A decision tree asks one question after another. When it is allowed more questions, it scores better on the invoices it trained on. Watch what happens on invoices it has never seen.',
      build(box) {
        const D = DATA.s03, out = K.el('div');
        const draw = () => {
          const r = D.depth_curve[sl.get()], gap = r.train_acc - r.test_acc;
          K.clear(out).append(
            K.bars([{ label: 'Training invoices', value: r.train_acc, text: K.pct(r.train_acc, 1), colour: '#666666' },
              { label: 'Test invoices (new)', value: r.test_acc, text: K.pct(r.test_acc, 1), colour: r.test_acc < D.always_no.accuracy ? '#AE2525' : '#2E7D4F' },
              { label: 'Flag nothing (baseline)', value: D.always_no.accuracy, text: K.pct(D.always_no.accuracy, 1), colour: '#E0BE36' }], { max: 1, labelWidth: 240 }),
            K.el('div', { class: 'stats' }, K.stat('Gap between training and test', K.n(100 * gap, 1) + ' points', gap > 0.03 ? 'red' : '')));
        };
        const sl = K.slider({ label: 'Questions deep:', min: 0, max: D.depth_curve.length - 1, step: 1, value: 0, fmt: i => String(D.depth_curve[i].depth), oninput: draw });
        box.append(sl.el, out,
          K.say('Ask the room: at which depth does the tree stop learning the pattern and start memorising the training invoices? That is overfitting.'),
          K.note('Recorded results for each depth (6 November 2026). The red bar means the tree does worse on new invoices than flagging nothing.'));
        draw();
      }
    }
  ]
};
