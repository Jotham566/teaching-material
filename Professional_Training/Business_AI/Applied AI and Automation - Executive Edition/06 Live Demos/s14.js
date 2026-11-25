/* Session 14: data readiness and the 90-day plan. Data: DATA.s14 (made by Build/site_data/make_s14.py from the NVF practice
   files and the Information Inventory template). The checks are the ones of demo_runs/s14/nvf_file_check.py, run here in
   the browser. No AI model is used. */
DEMOS[14] = {
  title: 'Data readiness and your plan',
  demos: [
    {
      title: 'Check the file',
      intro: 'This is the real practice file of supplier invoices at Nile Valley Foods: 60 rows. It looks tidy. Press the button, and a few lines of simple counting, with no AI, find what an assessor would find.',
      build(box) {
        const D = DATA.s14, out = K.el('div'), C = D.columns, col = n => C.indexOf(n);
        const cQty = col('qty'), cPrice = col('unit_price_ugx'), cVat = col('vat_pct'), cTot = col('total_ugx'), cPo = col('po_number'), cId = col('invoice_id');
        const KIND = { total: ['Wrong total', 'accuracy'], po: ['No PO number', 'completeness'], vat: ['VAT 0%', 'validity'], dup: ['Duplicate', 'uniqueness'] };
        let ran = false, only = false, phones = false;
        /* the same four checks as nvf_file_check.py */
        const check = () => {
          const seen = {}; D.invoices.forEach(r => { seen[r[cId]] = (seen[r[cId]] || 0) + 1; });
          const rows = D.invoices.map(r => {
            const f = [], calc = Math.round(r[cQty] * r[cPrice] * (1 + r[cVat] / 100));
            if (Math.abs(calc - r[cTot]) > 0.5) f.push({ k: 'total', c: cTot, why: 'qty × unit price × (1 + VAT) = ' + K.n(calc) });
            if (r[cPo] === '') f.push({ k: 'po', c: cPo });
            if (r[cVat] === 0) f.push({ k: 'vat', c: cVat });
            if (seen[r[cId]] > 1) f.push({ k: 'dup', c: cId });
            return f;
          });
          const n = k => rows.filter(f => f.some(x => x.k === k)).length, distinct = Object.keys(seen).length;
          const count = { total: n('total'), po: n('po'), vat: n('vat'), dup: D.invoices.length - distinct };
          return { rows, count, distinct, faults: count.total + count.po + count.vat + count.dup };
        };
        const draw = () => {
          const R = ran ? check() : null, N = D.invoices.length, rec = D.recorded;
          const th = t => K.el('th', { style: 'position:sticky;top:0;background:#FFFFFF' }, t);
          const body = D.invoices.map((r, ri) => {
            const f = R ? R.rows[ri] : [];
            if (only && !f.length) return null;
            return K.el('tr', { class: f.length ? 'hit' : null }, K.el('td', { class: 'num' }, ri + 1),
              r.map((v, ci) => K.el('td', { class: typeof v === 'number' ? 'num' : null, style: f.some(x => x.c === ci) ? 'outline:3px solid #AE2525;outline-offset:-3px;font-weight:700' : null },
                typeof v === 'number' ? K.n(v) : v === '' && f.length ? '(empty)' : v)),
              K.el('td', {}, f.map(x => K.el('div', {}, K.el('span', { class: 'tag red' }, KIND[x.k][0]), x.why ? K.el('span', { class: 'label' }, x.why) : null))));
          });
          const same = R && R.count.total === rec.wrong_total && R.count.po === rec.missing_po && R.count.vat === rec.vat_zero && R.count.dup === rec.duplicate && N === rec.rows;
          const q = k => R ? R.count[k] : '?';
          K.clear(out).append(
            K.el('div', { class: 'stats' }, K.stat('Rows', N), K.stat('Wrong totals (accuracy)', q('total'), R ? 'red' : ''), K.stat('No PO number (completeness)', q('po'), R ? 'red' : ''),
              K.stat('VAT 0% (validity)', q('vat'), R ? 'red' : ''), K.stat('Duplicate (uniqueness)', q('dup'), R ? 'red' : ''), K.stat('Faults in all', R ? R.faults : '?', R ? 'red' : '')),
            R ? K.el('p', {}, 'Completeness of the PO numbers = filled values ÷ all values × 100% = (' + N + ' − ' + R.count.po + ') ÷ ' + N + ' × 100% = ' + K.pct((N - R.count.po) / N, 1) + '. Uniqueness of the invoice numbers = distinct records ÷ all records = ' + R.distinct + ' ÷ ' + N + ' = ' + K.pct(R.distinct / N, 1) + '. ',
              K.el('b', {}, same ? 'The same counts as the recorded run of ' + rec.date + '.' : 'These counts differ from the recorded run of ' + rec.date + ': check the data file.')) : null,
            R ? K.el('button', { class: 'go quiet', onclick: () => { only = !only; draw(); } }, only ? 'Show all 60 rows' : 'Show only the faulty rows') : null,
            K.el('div', { style: 'max-height:28rem;overflow:auto;border:1px solid #CFCFCF;border-radius:.5rem;margin:.5rem 0' },
              K.el('table', { style: 'margin:0;width:100%' }, K.el('thead', {}, K.el('tr', {}, th('Row'), C.map(th), th('What the check found'))), K.el('tbody', {}, body))));
          if (phones) {
            const re = new RegExp(D.phone_pattern), hit = D.senders.filter(s => re.test(s));
            out.append(K.el('div', { class: 'card' }, K.el('h3', {}, 'customer_messages.csv: the sender column'),
              K.el('div', { class: 'stats' }, K.stat('Sender cells holding a phone number', hit.length + ' of ' + D.senders.length, 'red')),
              K.el('p', {}, 'Three example cells. The numbers are invented, like everything in the file:'),
              K.el('ul', {}, hit.slice(0, 3).map(s => K.el('li', { class: 'mono' }, s))),
              K.el('p', {}, 'A phone number is personal data hiding in an ordinary column. Which readiness area does it touch? Rights.'),
              K.el('p', { class: 'label' }, 'weekly_sales.csv: ' + K.n(D.sales.rows) + ' rows from ' + D.sales.first + ' to ' + D.sales.last + ', columns ' + D.sales.columns.join(', ') + '. Nothing in the file says whether revenue includes VAT: readable, and still unclear.')));
          }
          run.textContent = ran ? 'Clear the check' : 'Run the check';
        };
        const run = K.button('Run the check', () => { ran = !ran; if (!ran) only = false; draw(); });
        box.append(run, K.button('Look for phone numbers in the messages file', () => { phones = !phones; draw(); }, true), out,
          K.say('Before you press the button, ask the room to find one fault by eye in the first ten rows. Afterwards ask: which of the eight faults could cost money this week? (The duplicate: an invoice paid twice.)'),
          K.note('supplier_invoices.csv and customer_messages.csv from the NVF practice files; invented data. The check is the same as the course script nvf_file_check.py, run here in your browser: total against qty × unit price × (1 + VAT), empty PO number, VAT of 0, a repeated invoice number. Recorded run of 6 November 2026: 60 rows, 4 wrong totals, 2 with no PO number, 1 with VAT 0%, 1 duplicate, 8 faults.'));
        draw();
      }
    },
    {
      title: 'Readiness scorecard',
      intro: 'Six areas, each rated Green, Amber or Red by a written rule. Green scores 2, Amber 1, Red 0, so the total is out of 12. Click a colour for each area, for your own organisation or for the case company.',
      build(box) {
        const D = DATA.s14, out = K.el('div'), PTS = { Green: 2, Amber: 1, Red: 0 }, COL = { Green: '#2E7D4F', Amber: '#E0BE36', Red: '#AE2525' };
        let rate = D.areas.map(() => null), nvf = false;
        const draw = () => {
          const done = rate.filter(Boolean).length, total = rate.reduce((s, r) => s + (r ? PTS[r] : 0), 0);
          const rightsRed = rate[D.areas.findIndex(a => a.area === 'Rights')] === 'Red';
          const btn = (k, r) => K.el('button', { onclick: () => { rate[k] = rate[k] === r ? null : r; nvf = false; draw(); },
            style: 'font:inherit;font-weight:700;cursor:pointer;margin:.1rem;padding:.3rem .7rem;border-radius:.3rem;border:3px solid ' + COL[r] + ';background:' + (rate[k] === r ? COL[r] : '#FFFFFF') + ';color:' + (rate[k] === r && r !== 'Amber' ? '#FFFFFF' : '#111111') }, r);
          K.clear(out).append(
            K.table(['Area', 'Green when', 'Red when', 'Rating', 'Points', nvf ? 'NVF reason (evidence)' : ''],
              D.areas.map((a, k) => [K.el('b', {}, a.area), a.green, a.red, K.el('span', { style: 'white-space:nowrap' }, ['Green', 'Amber', 'Red'].map(r => btn(k, r))),
                rate[k] ? PTS[rate[k]] : '', nvf ? a.nvf_why : '']), { num: [4] }),
            K.el('div', { class: 'stats' }, K.stat('Readiness score', total + ' of 12', done === 6 ? (total >= 9 ? 'green' : total <= 4 ? 'red' : '') : ''),
              K.stat('Areas rated', done + ' of 6'), K.stat('Red areas', rate.filter(r => r === 'Red').length, rate.includes('Red') ? 'red' : '')),
            done ? K.el('p', {}, 'Readiness score = the points of the areas added up = ' + rate.filter(Boolean).map(r => PTS[r]).join(' + ') + ' = ' + total + (done < 6 ? ' so far.' : ' of 12.')) : null,
            rightsRed ? K.el('div', { class: 'card', style: 'border:3px solid #AE2525' }, K.el('h3', {}, K.el('span', { class: 'tag red' }, 'STOP'), 'Rights is Red'),
              K.el('p', {}, 'A Red on rights stops the work until a lawyer has looked, whatever the total. Fix rights before any test.')) : null);
        };
        box.append(K.button('Fill in the NVF example', () => { rate = D.areas.map(a => a.nvf); nvf = true; draw(); }), K.button('Clear', () => { rate = D.areas.map(() => null); nvf = false; draw(); }, true), out,
          K.say('Ask the room: where is your first Red? What one line of evidence would you write beside it? A rating without evidence is only an opinion.'),
          K.note('Areas, rules and the NVF example column are read from the Readiness scorecard sheet of the Information Inventory template. Amber means usable after a named fix. The NVF ratings are invented teaching values: 1 + 2 + 1 + 1 + 0 + 1 = 6 of 12, with one Red on rights.'));
        draw();
      }
    }
  ]
};
