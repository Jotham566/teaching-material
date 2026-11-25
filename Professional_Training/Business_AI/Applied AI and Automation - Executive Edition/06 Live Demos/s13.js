/* Session 13: governance and buying. Data: DATA.s13 (made by Build/site_data/make_s13.py from Risk Register.xlsx,
   the slides and the OrbitDesk proposal). Everything is computed in the browser; no AI is used. */
DEMOS[13] = {
  title: 'Governance and buying',
  demos: [
    {
      title: 'Score the risk',
      intro: 'A risk register scores each risk twice, from 1 to 5: how likely it is in the next 12 months, and how bad it is if it happens. Multiply the two. Click any square to see its score and what the register says to do.',
      build(box) {
        const D = DATA.s13, out = K.el('div'), sets = { car: D.car, ai: D.risks };
        let which = 'car', L = 4, I = 2;
        const level = s => s >= 15 ? 'High' : s >= 8 ? 'Medium' : 'Low';
        const fill = s => s >= 15 ? '#AE2525' : s >= 8 ? '#E0BE36' : '#FFFFFF';
        const draw = () => {
          const risks = sets[which], c = 92, gx = 70, gy = 14, H = gy + 5 * c + 70;
          const svg = K.el('svg', { viewBox: `0 0 ${gx + 5 * c + 14} ${H}`, width: '100%', style: 'max-width:560px' });
          for (let l = 1; l <= 5; l++) for (let i = 1; i <= 5; i++) {
            const s = l * i, x = gx + (l - 1) * c, y = gy + (5 - i) * c, on = l === L && i === I;
            svg.append(K.el('rect', { x, y, width: c, height: c, fill: fill(s), stroke: '#111111', 'stroke-width': 1.5, style: 'cursor:pointer', onclick: () => { L = l; I = i; draw(); } }),
              K.el('text', { x: x + 8, y: y + 22, 'font-size': 18, 'font-weight': 700, fill: s >= 15 ? '#FFFFFF' : '#333333', style: 'pointer-events:none' }, s));
            if (on) svg.append(K.el('rect', { x: x + 4, y: y + 4, width: c - 8, height: c - 8, fill: 'none', stroke: '#111111', 'stroke-width': 6, style: 'pointer-events:none' }));
            risks.filter(r => r.l === l && r.i === i).forEach((r, k, a) => {
              const cx = x + c / 2 + (a.length > 1 ? (k - (a.length - 1) / 2) * 34 : 0), cy = y + c / 2 + 10;
              svg.append(K.el('circle', { cx, cy, r: 16, fill: '#FFFFFF', stroke: '#111111', 'stroke-width': 2.5, style: 'pointer-events:none' }),
                K.el('text', { x: cx, y: cy + 6, 'text-anchor': 'middle', 'font-size': 17, 'font-weight': 700, style: 'pointer-events:none' }, r.n));
            });
          }
          for (let k = 1; k <= 5; k++) svg.append(K.el('text', { x: gx + (k - 0.5) * c, y: gy + 5 * c + 24, 'text-anchor': 'middle', 'font-size': 18, 'font-weight': 700 }, k),
            K.el('text', { x: gx - 14, y: gy + (5 - k + 0.5) * c + 6, 'text-anchor': 'end', 'font-size': 18, 'font-weight': 700 }, k));
          svg.append(K.el('text', { x: gx + 2.5 * c, y: gy + 5 * c + 54, 'text-anchor': 'middle', 'font-size': 18, 'font-weight': 700 }, 'Likelihood: how probable?'),
            K.el('text', { x: 20, y: gy + 2.5 * c, 'text-anchor': 'middle', 'font-size': 18, 'font-weight': 700, transform: `rotate(-90 20 ${gy + 2.5 * c})` }, 'Impact: how bad?'));
          const s = L * I, lv = level(s), here = risks.filter(r => r.l === L && r.i === I);
          K.clear(out).append(K.el('div', { class: 'row' },
            K.el('div', { class: 'col', style: 'flex:0 1 30rem' }, svg),
            K.el('div', { class: 'col' },
              K.el('div', { class: 'stats' }, K.stat('Risk score = likelihood × impact', L + ' × ' + I + ' = ' + s, lv === 'High' ? 'red' : lv === 'Low' ? 'green' : ''), K.stat('Level', lv, lv === 'High' ? 'red' : lv === 'Low' ? 'green' : '')),
              K.el('p', {}, K.el('b', {}, 'Likelihood ' + L + '. '), D.likelihood[L - 1] + '.'), K.el('p', {}, K.el('b', {}, 'Impact ' + I + '. '), D.impact[I - 1] + '.'),
              K.el('div', { class: 'card', style: 'border-left:.4rem solid ' + (lv === 'High' ? '#AE2525' : lv === 'Medium' ? '#E0BE36' : '#2E7D4F') }, K.el('h3', {}, 'What the register says for ' + lv), K.el('p', {}, D.levels[lv])),
              here.map(r => K.el('div', { class: 'card', style: 'margin-top:.6rem' }, K.el('h3', {}, K.el('span', { class: 'tag gold' }, r.n), r.name),
                r.cause ? K.el('p', {}, r.cause) : null,
                r.control ? K.el('p', {}, K.el('b', {}, 'Control: '), r.control + (r.owner ? ' Owner: ' + r.owner + '.' : '')) : null,
                r.residual_i ? K.el('p', {}, 'The control cuts the impact from ' + r.i + ' to ' + r.residual_i + '. Residual risk: ' + r.l + ' × ' + r.residual_i + ' = ' + r.l * r.residual_i + ', ' + level(r.l * r.residual_i) + '. ',
                  K.el('button', { class: 'go quiet', onclick: () => { I = r.residual_i; draw(); } }, 'Show it on the grid')) : null,
                r.residual ? K.el('p', { class: 'label' }, 'Residual risk after the control, in the template: ' + r.residual + '.') : null)),
              K.el('p', { class: 'label' }, (which === 'car' ? 'On the grid: ' : 'The eight typical AI risks of the template: ') + risks.map(r => r.n + ' ' + r.name + ' (' + r.l + ' × ' + r.i + ' = ' + r.l * r.i + ')').join('; ') + '.'))));
          pick.forEach(b => b.el.className = 'go' + (b.k === which ? '' : ' quiet'));
        };
        const pick = [['car', 'The car: a flat tyre and a theft', 4, 2], ['ai', 'Eight typical AI risks', 3, 5]].map(([k, t, l, i]) => ({ k, el: K.button(t, () => { which = k; L = l; I = i; draw(); }) }));
        box.append(K.el('div', {}, pick.map(b => b.el)), out,
          K.say('Ask the room: a flat tyre is likely but minor, a stolen car is rare but severe. Which one scores higher, and does that seem right to you? Then pick one AI risk and ask what control would move it down or to the left.'),
          K.note('Scales, levels, the eight typical AI risks, their owners and controls are read from the Risk Register template (sheets Scale and Register). Red: High, 15 to 25. Gold: Medium, 8 to 14. White: Low, 1 to 7. These are example scores; in your company some would sit higher and some lower.'));
        draw();
      }
    },
    {
      title: 'What will the contract cost?',
      intro: 'The OrbitDesk proposal charges a platform fee every month for a fixed term, and a price for each action above the plan, with no monthly cap. Move the slider for the number of actions to see what one month costs when an agent loops. Then set a cap.',
      build(box) {
        const D = DATA.s13, C = D.contract, out = K.el('div'), usd = v => 'USD ' + K.n(v, v % 1 ? 2 : 0);
        const capInp = K.el('input', { type: 'number', min: 0, step: 100, placeholder: 'no cap' });
        capInp.addEventListener('input', () => draw());
        const draw = () => {
          const acts = sl.get(), bill = acts * C.per_action, hasCap = capInp.value !== '' && +capInp.value >= 0, cap = hasCap ? +capInp.value : Infinity;
          const pay = Math.min(bill, cap), fees = C.fee * C.months;
          K.clear(out).append(
            K.el('div', { class: 'stats' }, K.stat('Fees you commit to, before usage', usd(fees)),
              K.stat('Usage bill for this month', usd(bill), bill > C.fee ? 'red' : ''),
              K.stat(hasCap ? 'With the cap you pay' : 'You pay (no cap)', usd(pay), !hasCap && bill > C.fee ? 'red' : ''),
              K.stat('The cap saves this month', hasCap ? usd(bill - pay) : 'USD 0', hasCap && bill > pay ? 'green' : '')),
            K.bars([{ label: 'Platform fee, one month', value: C.fee, text: usd(C.fee), colour: '#666666' },
              { label: 'Usage, no cap', value: bill, text: usd(bill), colour: '#AE2525' },
              { label: 'Usage, with your cap', value: hasCap ? pay : bill, text: hasCap ? usd(pay) : 'no cap set', colour: hasCap ? '#2E7D4F' : '#E0BE36' }], { max: Math.max(C.fee, bill, 1) * 1.2, labelWidth: 250, width: 900 }),
            K.el('p', {}, 'Total cost of ownership = set-up + months × monthly fee, plus usage = 0 + ' + C.months + ' × ' + K.n(C.fee) + ' = ' + usd(fees) + ' at least.'),
            K.el('p', {}, 'Usage = number of actions × price for each action = ' + K.n(acts) + ' × ' + C.per_action.toFixed(2) + ' = ' + usd(bill) + '.' + (hasCap ? ' With a cap of ' + usd(cap) + ' a month you pay ' + usd(pay) + ', so the cap saves ' + usd(bill - pay) + '.' : ' With no cap the bill has no ceiling.')),
            K.el('p', { class: 'label' }, 'The same sum on the slide’s phone plan: 0 + ' + D.phone.months + ' × ' + K.ugx(D.phone.fee) + ' = ' + K.ugx(D.phone.months * D.phone.fee) + '.'));
        };
        const sl = K.slider({ label: 'Actions above the plan in one month:', min: 0, max: 100000, step: 500, value: C.loop_actions, fmt: v => K.n(v), oninput: draw });
        box.append(sl.el, K.el('div', { class: 'ctl' }, K.el('label', {}, 'Monthly cap on usage that you negotiate (USD). Leave empty for no cap, as in the proposal'), capInp), out,
          K.say('Ask the room: nobody in the proposal defines an action. If the agent loops all night, who finds out, and how soon? What cap would you ask for before signing?'),
          K.note('Terms read from the invented OrbitDesk proposal (vendor_proposal_orbitdesk.txt): USD 2,400 a month, an initial term of 36 months, USD 0.40 an action with no monthly cap, set-up included. On the slide: 36 × 2,400 = USD 86,400, and 1,000 looping actions × USD 0.40 = USD 400. The cap is your own figure; the proposal offers none.'));
        draw();
      }
    }
  ]
};
