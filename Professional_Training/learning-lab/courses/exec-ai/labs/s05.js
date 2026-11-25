/* Session 5: language models. Data: DATA.s05 (made by Build/site_data/make_s05.py with the real GPT-2 small).
   The stored labs work without internet. The sections in Edge.panel run open models live in the browser (models.js). */
(function () {
  /* append that flattens lists and skips empty items */
  const put = (e, ...kids) => { for (const c of kids.flat(3)) if (c != null && c !== false) e.append(c); return e; };
  const RED = '#AE2525', GOLD = '#E0BE36', GREEN = '#2E7D4F', GREY = '#636363', PALE = '#F1F1F1', INK = '#111111', BLUE = '#2A5DA8', BLUEPALE = '#DCE7F7';

  /* styles only this file needs: bars that keep their text size on a phone, and touch targets of 40 px */
  if (!document.getElementById('x5-style')) document.head.append(K.el('style', { id: 'x5-style' },
    '.x5 input[type=range]{height:2.6rem}.x5 button.go{min-height:2.6rem}.x5 input[type=text],.x5 textarea{width:100%;max-width:44rem;min-height:2.6rem;display:block}' +
    '.x5-bars{display:grid;grid-template-columns:minmax(5rem,max-content) minmax(0,1fr) max-content;gap:.35rem .6rem;align-items:center;margin:.5rem 0;max-width:56rem}' +
    '.x5-bars .l{text-align:right;white-space:pre-wrap;overflow-wrap:anywhere;max-width:20rem;color:#111111}.x5-bars .t{background:#F1F1F1;border-radius:.2rem;height:1.5rem;overflow:hidden}' +
    '.x5-bars .t i{display:block;height:100%;border-radius:.2rem;transition:width .15s}.x5-bars .v{font-weight:700;color:#111111;font-variant-numeric:tabular-nums}' +
    '.x5-bars .hit{background:#FFF8DC;outline:.25rem solid #FFF8DC;font-weight:700}' +
    '.x5-scroll{overflow-x:auto;max-width:100%}' +
    '.x5-text{font-size:1.25rem;line-height:1.7;min-height:6rem;color:#111111}.x5-text span{white-space:pre-wrap}' +
    '.x5-tok{display:inline-block;white-space:pre;line-height:1.3;text-align:center;font-family:"Courier New",monospace;font-weight:700;color:#111111;border:1.5px solid #111111;border-radius:.3rem;padding:.15rem .35rem;margin:.15rem .12rem}' +
    '@media (max-width:600px){.x5-bars{grid-template-columns:minmax(0,1fr) max-content}.x5-bars .l{grid-column:1/-1;text-align:left;max-width:none;margin-top:.25rem}}'));

  /* horizontal bars as HTML: [{label, value, text, colour, hit}] against a largest value */
  const bars = (items, max) => K.el('div', { class: 'x5-bars' }, items.flatMap(it => [
    K.el('div', { class: 'l' + (it.hit ? ' hit' : '') }, it.label),
    K.el('div', { class: 't' }, K.el('i', { style: `width:${Math.max(0.4, Math.min(100, 100 * it.value / max))}%;background:${it.colour || RED}` })),
    K.el('div', { class: 'v' + (it.hit ? ' hit' : '') }, it.text)]));
  /* a labelled text box; the label is tied to the box */
  let uid = 0;
  const field = (label, value, rows) => {
    const id = 'x5f' + (++uid);
    const inp = rows ? K.el('textarea', { id, rows, maxlength: 600, spellcheck: 'false' }, value) : K.el('input', { type: 'text', id, value, maxlength: 300, autocomplete: 'off', spellcheck: 'false' });
    return { el: K.el('div', { class: 'ctl' }, K.el('label', { for: id }, label), inp), inp, get: () => inp.value };
  };
  /* give a kit slider a name that screen readers can read */
  const named = (ctl, name) => { ctl.el.querySelector('input').setAttribute('aria-label', name); return ctl; };
  const choices = (labels, onpick) => {
    const btns = labels.map((l, i) => K.el('button', { class: 'go quiet', style: 'display:block;text-align:left;width:100%;font-weight:400;margin:.25rem 0', onclick: () => pick(i) }, l));
    const pick = i => { btns.forEach((b, j) => { b.className = 'go' + (j === i ? '' : ' quiet'); b.style.fontWeight = j === i ? 700 : 400; b.setAttribute('aria-pressed', j === i); }); onpick(i); };
    return { el: K.el('div', {}, btns), pick };
  };
  const show = t => '"' + t.replace(/\n/g, '\\n') + '"';        /* a token in quotes, so its leading space can be seen */
  const p1 = x => x >= 0.0995 ? K.n(100 * x, 0) + '%' : x >= 0.00095 ? K.n(100 * x, 1) + '%' : 'under 0.1%';
  const tempWord = v => v.toFixed(1) + (v < 0.95 ? '  (low: sharpens)' : v > 1.05 ? '  (high: flattens)' : '  (the model as trained)');
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const words = text => text.trim().split(/\s+/).filter(Boolean).length;
  const tokenBox = (piece, k, id, a, b, sizeRem) => K.el('span', { class: 'x5-tok', style: `font-size:${sizeRem}rem;background:${k % 2 ? a : b}` },
    piece.replace(/\n/g, '↵'), id != null ? K.el('div', { style: 'font-size:.85rem;font-weight:400' }, K.n(id)) : null);

  /* Recorded runs for "Watch it write": GPT-2 small (16-bit copy) run in a browser on 20 November 2026 by the same code as the live section,
     sampling from all 50,257 tokens. Each step: [place of the pick among the five shown (-1 = outside), picked token, its share, then five candidates as token, share]. */
  const REC = { prompt: 'The customer was angry because the delivery was', runs: [
    { T: 0.2, steps: [
      [0," delayed",0.7584," delayed",0.7584," not",0.2173," late",0.0178," so",0.0027," too",0.0027],
      [1," and",0.2005,".",0.6998," and",0.2005,",",0.0574," for",0.0307," by",0.0088],
      [0," the",0.9744," the",0.9744," he",0.0168," they",0.0066," she",0.0019," it",0.0001],
      [0," customer",0.9758," customer",0.9758," delivery",0.0229," service",0.0007," company",0.0004," order",0.0001],
      [0," was",0.9986," was",0.9986," had",0.001," said",0.0001," did",0.0001," didn",0.0001],
      [0," upset",0.5479," upset",0.5479," not",0.2933," angry",0.157," very",0.0014," unhappy",0.0002],
      [0," because",1," because",1," that",0,".",0," about",0,",",0],
      [0," the",0.9949," the",0.9949," they",0.0036," he",0.001," it",0.0004," of",0.0001],
      [0," delivery",0.9933," delivery",0.9933," customer",0.0067," service",0," package",0," order",0],
      [0," was",1," was",1," wasn",0," had",0," didn",0," did",0],
      [0," delayed",0.9999," delayed",0.9999," not",0.0001," late",0," delivered",0," a",0],
      [0,".",0.9956,".",0.9956," and",0.0036,",\"",0.0006," because",0.0001," for",0],
      [0,"\n",0.8655,"\n",0.8655," The",0.1327," He",0.0009," I",0.0005," We",0.0003],
      [0,"\n",1,"\n",1,"\"",0,"The",0,"A",0,"I",0],
      [0,"\n",1,"\n",1,".",0," (",0,",",0,":",0],
      [0,"The",0.9922,"The",0.9922,"\"",0.0036,"I",0.0036,"We",0.0005,"This",0],
      [0," customer",1," customer",1," Customer",0," delivery",0," company",0," customers",0],
      [0," was",0.9982," was",0.9982," said",0.0014," is",0.0003," asked",0.0001," also",0],
      [0," upset",0.9661," upset",0.9661," angry",0.0311," also",0.0025," not",0.0002," very",0.0002],
      [0," because",1," because",1," that",0," about",0," for",0," with",0]] },
    { T: 1, steps: [
      [-1," tough",0.0001," delayed",0.1135," not",0.0884," late",0.0536," so",0.0368," too",0.0368],
      [4," on",0.0752," and",0.2625,",",0.1804,".",0.1592," to",0.0752," on",0.0752],
      [-1," their",0.0359," him",0.2343," them",0.1942," her",0.161," the",0.1254," his",0.0491],
      [-1," loved",0.0029," customers",0.0523," family",0.0263," kids",0.0247," business",0.0205," children",0.017],
      [0," ones",0.936," ones",0.936," one",0.0637,"one",0.0001,"-",0,"ones",0],
      [1," and",0.2187,".",0.3387," and",0.2187,",",0.193,",\"",0.0431,".\"",0.0261],
      [-1," didn",0.0128," they",0.1765," the",0.0783," their",0.0394," it",0.0254," that",0.0239],
      [0,"'t",0.9992,"'t",0.9992,"\n",0.0001,".",0.0001,"�",0.0001,"`",0.0001],
      [1," deliver",0.0614," have",0.1301," deliver",0.0614," want",0.0542," give",0.0542," get",0.0329],
      [0,".",0.2166,".",0.2166," the",0.0661," on",0.0583," fast",0.0483," as",0.0401],
      [-1," Mr",0.0008,"\n",0.1564," I",0.0949," The",0.0949," They",0.0949," He",0.0575],
      [-1," Hind",0.0001,".",0.2873," B",0.0082," Smith",0.0056," C",0.0053," P",0.0049],
      [0,"ley",0.1321,"ley",0.1321," said",0.0967,"s",0.0908," was",0.026,"man",0.023],
      [3,",",0.039," said",0.2709," was",0.0729," told",0.0568,",",0.039," says",0.0286],
      [0," who",0.3979," who",0.3979," a",0.0834," the",0.0649," from",0.0506," of",0.0419],
      [3," has",0.0723," was",0.135," is",0.1191," lives",0.1051," has",0.0723," works",0.0723],
      [-1," owned",0.0078," been",0.1775," a",0.122," worked",0.074," lived",0.0449," two",0.035],
      [0," the",0.3445," the",0.3445," a",0.1436," and",0.0562," his",0.0341," several",0.0207],
      [-1," domain",0.0007," business",0.1108," property",0.0811," company",0.0523," house",0.036," shop",0.036],
      [1," name",0.2453," for",0.3353," name",0.2453," since",0.1159,",",0.0547," and",0.0167]] },
    { T: 1.8, steps: [
      [-1," traveled",0," delayed",0.012," not",0.0105," late",0.0079," so",0.0064," too",0.0064],
      [-1," supposedly",0.0001," by",0.0262," to",0.0198," from",0.0161," in",0.014," on",0.0099],
      [-1," up",0.0019," by",0.0398," to",0.0281," from",0.0262," in",0.014," on",0.014],
      [-1," Prim",0," to",0.0345," the",0.0244," and",0.0122," from",0.0102," a",0.0083],
      [-1," and",0.0009,"rose",0.0524,"ark",0.0291,"us",0.0244,"o",0.0161,"itive",0.0096],
      [-1," DI",0," down",0.0085," not",0.0044," back",0.0041," out",0.004," then",0.0038],
      [-1,"unc",0,".",0.0067,",",0.0065," and",0.0047,"W",0.0046,"'s",0.0036],
      [-1,"ache",0.0002,"ia",0.0084,"ion",0.0058,".",0.0047,",",0.0045,"io",0.0044],
      [-1,"olerance",0,".",0.01,",",0.0097,"'s",0.0084," and",0.0052," Road",0.0039],
      [-1," lo",0.0001,".",0.0121,",",0.0067,"'s",0.0036," and",0.0033," to",0.0025],
      [-1," Bulgar",0,"om",0.0082,"fts",0.0056,"it",0.0035,"omed",0.0035,"z",0.0034],
      [-1," david",0,"ians",0.0155,"ia",0.008,"o",0.0067,"ica",0.0051,".",0.0037],
      [-1," Powell",0,".",0.0038,",",0.0027," and",0.0025," was",0.0016," from",0.0013],
      [0,".",0.0075,".",0.0075,",",0.0063," and",0.0045,"\n",0.004,"'s",0.0032],
      [-1," Cut",0.0001,"\n",0.009," He",0.0082," I",0.0079," The",0.0071,"\n\n",0.0039],
      [-1,"reg",0," off",0.0127," the",0.0078," to",0.0073," a",0.0043," it",0.0042],
      [-1,"fusc",0,"ards",0.0024,"ard",0.0024,"al",0.0022,"s",0.0021,".",0.0018],
      [-1,"ext",0.0002,"ate",0.0082,"ator",0.0049,"ation",0.0045,"ated",0.0037,"fusc",0.003],
      [-1," Fallout",0,"r",0.0056,".",0.0054,"ra",0.0031,"he",0.0029,"o",0.0028],
      [-1," Frag",0,' 4',0.0041,":",0.0037," 2",0.0034," 3",0.0032,".",0.0025]] }] };

  /* The writing loop shown on screen. o.step(text, i, T) returns {cands:[{t,p}], rest, pick:{t,p,at}, end}. */
  const player = o => {
    const textBox = K.el('div', { class: 'stream x5-text', 'aria-live': 'off' }), status = K.el('p', { class: 'label', 'aria-live': 'polite' }), cand = K.el('div');
    let base = o.prompt(), gen = [], last = null, running = false, busy = false, done = false, run = 0;
    const bStart = K.button('Start', () => start()), bStep = K.button('Step: one token', () => one(), true), bStop = K.button('Stop', () => { running = false; sync(); }, true),
      bClear = K.button('Clear', () => reset(), true);
    const sync = () => { bStart.disabled = running || busy; bStep.disabled = running || busy; bStop.disabled = !running; bClear.disabled = running || busy || !gen.length; };
    const draw = msg => {
      put(K.clear(textBox), K.el('span', {}, base), gen.map((g, i) => K.el('span', { style: 'font-weight:700;background:' + (i === gen.length - 1 ? GOLD : o.live ? BLUEPALE : PALE) }, g.t)));
      status.textContent = msg || (gen.length ? gen.length + (gen.length === 1 ? ' token' : ' tokens') + ' written, of at most ' + o.total() + '. ' +(done ? (last && last.end ? 'The model picked its end-of-text token, so it stopped.' : 'Finished. Press Start to write again from the prompt.') : '') : 'Nothing written yet. Press Start, or Step for one token at a time.');
      K.clear(cand);
      if (last) {
        const pk = last.pick, items = last.cands.map((c, i) => ({ label: show(c.t), value: c.p, text: p1(c.p), colour: i === pk.at ? GOLD : GREY, hit: i === pk.at }));
        items.push({ label: pk.at < 0 ? 'all other tokens, including the one picked: ' + show(pk.t) + ' (' + p1(pk.p) + ')' : 'all other tokens', value: last.rest, text: p1(last.rest), colour: RED, hit: pk.at < 0 });
        put(cand, K.el('h3', { style: 'margin-top:.7rem' }, 'Token ' + gen.length + ': the five likeliest candidates. Picked: ' + show(pk.t)), bars(items, 1),
          K.el('p', { class: 'label' }, 'The highlighted row holds the token that the draw picked. It is not always the likeliest one.'));
      }
      sync();
    };
    const reset = keep => { run++; if (keep !== true) running = false; busy = false; base = o.prompt(); gen = []; last = null; done = false; draw(); };
    const one = async () => {
      if (busy) return false;
      if (done || base !== o.prompt()) reset(true);
      if (!base) { draw('Type a few words in the prompt box first.'); return false; }
      const mine = run; busy = true; sync(); if (o.live) status.textContent = 'Working…';
      try {
        const r = await o.step(base + gen.map(g => g.t).join(''), gen.length, o.temp());
        if (mine !== run) return false;
        gen.push(r.pick); last = r; done = r.end || gen.length >= o.total();
      } catch (e) { console.error(e); busy = false; running = false; draw('The model could not continue. Press Clear and try again.'); return false; }
      busy = false; draw(); return true;
    };
    const start = async () => {
      if (running) return; running = true; sync();
      if (done) reset(true);
      while (running && !done) { const t0 = performance.now(); if (!await one()) break; if (!done) await sleep(Math.max(60, 260 - (performance.now() - t0))); }
      running = false; sync();
    };
    draw();
    return { el: K.el('div', {}, K.el('div', {}, bStart, bStep, bStop, bClear), K.el('h3', { style: 'margin-top:.6rem' }, 'The text so far (the prompt, then the tokens written)'), textBox, status, cand), reset };
  };

  DEMOS[5] = {
    title: 'Language models',
    demos: [
      {
        title: 'Tokens',
        intro: 'A model does not read words. A tokenizer first cuts the text into tokens, and each token has an id, its place in a fixed vocabulary of 50,257. Click a sentence to see how GPT-2 cuts it.',
        build(box) {
          box.classList.add('x5');
          const T = DATA.s05.tokens, out = K.el('div', { class: 'col', style: 'flex:2 1 32rem' });
          let ids = false, cur = 0;
          const draw = i => {
            cur = i; const t = T[i], n = t.ids.length;
            put(K.clear(out),
              K.el('div', { class: 'stats' }, K.stat('Words', t.n_words), K.stat('Tokens', n, n > t.n_words ? 'red' : ''), K.stat('Tokens for each word', K.n(n / t.n_words, 1))),
              K.el('div', { style: 'margin:1rem 0;line-height:2.9' }, t.pieces.map((p, k) => tokenBox(p, k, ids ? t.ids[k] : null, GOLD, PALE, 1.5))),
              bars([{ label: 'Words', value: t.n_words, text: t.n_words, colour: GREY }, { label: 'Tokens', value: n, text: n, colour: GOLD }], 20),
              K.button(ids ? 'Hide the token ids' : 'Show the token ids', () => { ids = !ids; draw(cur); }, true),
              K.el('p', { class: 'label' }, 'Each box is one token. A space before a word belongs to the token, so some boxes start with a gap. The same token always has the same id.'));
          };
          const ch = choices(T.map(t => t.text), draw);
          put(box, K.el('div', { class: 'row' }, K.el('div', { class: 'col' }, K.el('h3', { style: 'margin:.2rem 0' }, 'Click a sentence'), ch.el), out));

          /* live: cut any typed text */
          Edge.panel(box, 'tokens', (api, body) => {
            const f = field('Type or paste any text. The tokens update as you type.', 'Dr Nakato Ssemwanga paid UGX 2,750,000. Asante sana, tutaonana kesho.', 3), res = K.el('div');
            let liveIds = false;
            const drawLive = () => {
              const text = f.get();
              if (!text.trim()) { put(K.clear(res), K.el('p', { class: 'label' }, 'The box is empty. Type some text to see its tokens.')); return; }
              const toks = api.tokens(text), n = toks.length, w = words(text);
              put(K.clear(res),
                K.el('div', { class: 'stats' }, K.stat('Words', K.n(w)), K.stat('Tokens', K.n(n), n > w ? 'red' : ''), K.stat('Tokens for each word', K.n(n / w, 1))),
                K.el('div', { style: 'margin:.8rem 0;line-height:2.6' }, toks.map((t, k) => tokenBox(t.text, k, liveIds ? t.id : null, BLUEPALE, '#FFFFFF', 1.25))),
                bars([{ label: 'Words', value: w, text: K.n(w), colour: GREY }, { label: 'Tokens', value: n, text: K.n(n), colour: BLUE }], Math.max(20, n)),
                K.button(liveIds ? 'Hide the token ids' : 'Show the token ids', () => { liveIds = !liveIds; drawLive(); }, true));
            };
            f.inp.addEventListener('input', drawLive);
            put(body, K.el('p', {}, 'Try your own name, an amount of money such as UGX 1,250,000, and a sentence in another language. Watch which of them need the most tokens.'), f.el, res,
              K.el('p', { class: 'label' }, 'Cut live in this browser by the GPT-2 tokenizer, the same one as in the stored sentences above. A word is counted here as anything between two spaces. Other models use other tokenizers and give different counts.'));
            drawLive();
          }, 'Type your own text, with a live tokenizer');

          put(box,
            K.say('Which sentences need the most tokens for each word, and why? Providers set prices and limits in tokens, so what does that mean for amounts, names and local languages?'),
            K.note('Stored sentences: cut by the real GPT-2 tokenizer on ' + DATA.s05.made + ' (make_s05.py). The first five sentences are the recorded run of 6 November 2026 and match it: the Mbale sentence is 8 words and 11 tokens. Other models cut text differently. Text you type is cut on this device, after the tokenizer files (about 2 MB) have been loaded once.'));
          ch.pick(0);
        }
      },
      {
        title: 'Next token and temperature',
        intro: 'GPT-2 gives every possible next token a score, called a logit. Softmax turns the scores into probabilities, and sampling draws one token by chance. Temperature divides every score first. Move the slider, then press "Pick one" several times.',
        build(box) {
          box.classList.add('x5');
          const D = DATA.s05, out = K.el('div'), tallyBox = K.el('div'), SHOWN = 10;
          let P = D.next[0], tally = {}, seq = [];
          const probs = () => {
            const T = sl.get(), w = P.top.map(t => Math.exp(t.z / T)), other = Math.exp(P.rest[T.toFixed(1)]);
            const tot = w.reduce((s, x) => s + x, 0) + other;
            return { p: w.map(x => x / tot), rest: other / tot };
          };
          const drawTally = () => {
            const n = seq.length, rows = Object.entries(tally).sort((a, b) => b[1] - a[1]);
            put(K.clear(tallyBox), K.el('h3', {}, n ? n + ' picks at temperature ' + sl.get().toFixed(1) + ': ' + rows.length + (rows.length === 1 ? ' token, every time' : ' different tokens') : 'No picks yet'),
              n ? K.el('div', { style: 'line-height:2.2' }, seq.slice(-40).map(t => K.el('span', { class: 'chip', style: 'white-space:pre-wrap;font-size:1.05rem' }, t))) : null,
              n ? K.table(['Token', 'Times picked'], rows.slice(0, 8).map(r => [r[0], r[1]]), { num: [1] }) : K.el('p', { class: 'label' }, 'Each pick draws one next token by chance, in proportion to the bars.'),
              rows.length > 8 ? K.el('p', { class: 'label' }, 'and ' + (rows.length - 8) + ' more tokens picked less often.') : null);
          };
          const reset = () => { tally = {}; seq = []; drawTally(); };
          const pick = k => {
            const { p } = probs();
            for (let j = 0; j < k; j++) {
              let r = Math.random(), name = 'a rare token (outside the top ' + D.keep + ')';
              for (let i = 0; i < p.length; i++) { r -= p[i]; if (r < 0) { name = show(P.top[i].t); break; } }
              tally[name] = (tally[name] || 0) + 1; seq.push(name);
            }
            drawTally();
          };
          const draw = () => {
            const T = sl.get(), { p } = probs(), shown = p.slice(0, SHOWN), others = 1 - shown.reduce((s, x) => s + x, 0);
            const a = P.top[0], b = P.top[1], gap = a.logit - b.logit;
            const items = shown.map((x, i) => ({ label: show(P.top[i].t), value: x, text: p1(x), colour: i === 0 ? GOLD : GREY }));
            items.push({ label: 'all other ' + K.n(P.vocab - SHOWN) + ' tokens', value: others, text: p1(others), colour: RED });
            put(K.clear(out),
              K.el('p', { style: 'font-size:1.3rem;margin:.4rem 0' }, 'Prompt: ', K.el('b', {}, P.prompt), K.el('span', { style: 'color:' + RED + ';font-weight:700' }, ' ___')),
              bars(items, 1),
              K.el('p', { class: 'label' }, 'In words: divide every score by the temperature (' + T.toFixed(1) + '), take e to each result, then divide each by the total so that the shares add up to 100%. Temperature 1 changes nothing. ' +
                'Example: the scores of ' + show(a.t) + ' and ' + show(b.t) + ' are ' + K.n(a.logit, 2) + ' and ' + K.n(b.logit, 2) + ', a gap of ' + K.n(gap, 2) + '. Divided by ' + T.toFixed(1) + ' the gap is ' + K.n(gap / T, 2) +
                ', so ' + show(a.t) + ' is ' + K.n(Math.exp(gap / T), Math.exp(gap / T) < 100 ? 1 : 0) + ' times as likely as ' + show(b.t) + '.'));
          };
          const sl = named(K.slider({ label: 'Temperature:', min: 0.1, max: 2, step: 0.1, value: 1, fmt: tempWord, oninput: () => { draw(); reset(); } }), 'Temperature for the stored prompts');
          const ch = choices(D.next.map(n => n.prompt + ' ___'), i => { P = D.next[i]; draw(); reset(); });
          put(box, K.el('div', { class: 'row' },
            K.el('div', { class: 'col', style: 'flex:1 1 18rem' }, K.el('h3', { style: 'margin:.2rem 0' }, 'Click a prompt'), ch.el),
            K.el('div', { class: 'col', style: 'flex:2.4 1 36rem' }, sl.el, out,
              K.el('div', {}, K.button('Pick one', () => pick(1)), K.button('Pick 20', () => pick(20)), K.button('Clear the picks', reset, true)),
              K.el('div', { class: 'card', style: 'margin-top:.6rem' }, tallyBox))));

          /* live: any typed prompt, scored by GPT-2 small in the browser */
          Edge.panel(box, 'next', (api, body) => {
            const f = field('Your prompt. The model predicts the token that comes next.', 'The best way to grow a business is to'), res = K.el('div'), picks = K.el('div'), msg = K.el('p', { class: 'label', 'aria-live': 'polite' });
            let cur = null, drawn = [];
            const drawLive = () => {
              if (!cur) return;
              const T = ls.get(), d = Edge.top(cur.scores, T, SHOWN); cur.d = d;
              const items = d.top.map((c, i) => ({ label: show(api.text(c.id)), value: c.p, text: p1(c.p), colour: i === 0 ? BLUE : GREY }));
              items.push({ label: 'all other ' + K.n(cur.scores.length - SHOWN) + ' tokens', value: Math.max(0, d.rest), text: p1(Math.max(0, d.rest)), colour: RED });
              put(K.clear(res), K.el('p', { style: 'font-size:1.2rem;margin:.4rem 0' }, 'Prompt: ', K.el('b', {}, cur.prompt), K.el('span', { style: 'color:' + RED + ';font-weight:700' }, ' ___'),
                K.el('span', { class: 'label' }, '  (' + cur.n + (cur.n === 1 ? ' token' : ' tokens') + ')')),
                K.el('h3', {}, 'The ten likeliest next tokens at temperature ' + T.toFixed(1)), bars(items, 1));
            };
            const drawPicks = () => put(K.clear(picks), drawn.length ? [K.el('h3', {}, drawn.length + (drawn.length === 1 ? ' pick' : ' picks') + ', each drawn by chance from all ' + K.n(cur.scores.length) + ' tokens'),
              K.el('div', { style: 'line-height:2.2' }, drawn.slice(-40).map(t => K.el('span', { class: 'chip', style: 'white-space:pre-wrap;font-size:1.05rem' }, t)))] : null);
            const go = K.button('Show the next tokens', async () => {
              const prompt = f.get().trimEnd();
              if (!prompt.trim()) { msg.textContent = 'Type a few words first.'; return; }
              go.disabled = one.disabled = true; msg.textContent = 'Working…';
              try {
                const r = await api.next(prompt);
                cur = { prompt, scores: r.scores, n: r.tokens.length }; drawn = []; drawLive(); drawPicks(); msg.textContent = '';
              } catch (e) { console.error(e); msg.textContent = 'The model could not read this prompt. Shorten it and try again.'; }
              go.disabled = false; one.disabled = !cur;
            });
            const one = K.button('Pick one', () => {
              const d = cur.d; let x = Math.random() * d.sum, id = d.probs.length - 1;
              for (let j = 0; j < d.probs.length; j++) { x -= d.probs[j]; if (x < 0) { id = j; break; } }
              drawn.push(show(api.text(id))); drawPicks();
            }, true);
            one.disabled = true;
            const ls = named(K.slider({ label: 'Temperature for your prompt:', min: 0.1, max: 2, step: 0.1, value: 1, fmt: tempWord, oninput: () => { drawn = []; drawLive(); if (cur) drawPicks(); } }), 'Temperature for your prompt');
            f.inp.addEventListener('keydown', e => { if (e.key === 'Enter' && !go.disabled) go.click(); });
            put(body, K.el('p', {}, 'Type the start of a sentence and press the button. Then move the temperature and press "Pick one" several times.'), f.el, K.el('div', {}, go), msg, ls.el, res, K.el('div', {}, one), picks,
              K.el('p', { class: 'label' }, 'Worked out live in this browser by GPT-2 small, a model from 2019, over all 50,257 tokens. This is a 16-bit copy, so for the stored prompts above its shares can differ a little from the recorded ones: after "Thank you for your" it gives " support" about 30% in both.'));
          }, 'Type your own prompt, with a live model');

          put(box,
            K.say('At temperature 0.2, press "Pick 20". How many different tokens come out? Then try 1.8. Which setting would you want for a contract summary, and which for naming products?'),
            K.note('Stored prompts: real GPT-2 small scores, stored by make_s05.py on ' + D.made + ' (one pass, no sampling); they match the recorded runs of 6 and 11 November 2026. The shares are exact over all 50,257 tokens: the page holds the scores of the top ' + D.keep +
              ' tokens and, for each temperature step, the combined weight of all the others. The bars and the picks are worked out live in your browser, so your picks will differ each time. A pick outside the top ' + D.keep + ' is shown as "a rare token".'));
          ch.pick(0);
        }
      },
      {
        title: 'Watch it write',
        intro: 'A language model writes one token at a time. It scores every possible next token, draws one by chance, adds it to the text, and then reads the longer text to choose the next one. Choose a temperature, press Start and watch the loop.',
        build(box) {
          box.classList.add('x5');
          /* stored: recorded runs, replayed */
          const recBox = K.el('div');
          if (REC) {
            let ri = 1;
            const tb = K.el('div'), run = () => REC.runs[ri];
            const pl = player({ prompt: () => REC.prompt, temp: () => run().T, total: () => run().steps.length, live: false,
              step: async (text, i) => { const s = run().steps[i], c = []; for (let k = 3; k < s.length; k += 2) c.push({ t: s[k], p: s[k + 1] });
                return { cands: c, rest: Math.max(0, 1 - c.reduce((a, x) => a + x.p, 0)), pick: { t: s[1], p: s[2], at: s[0] }, end: false }; } });
            const drawT = () => put(K.clear(tb), K.el('span', { style: 'font-weight:700;color:' + INK + ';margin-right:.6rem' }, 'Temperature:'),
              REC.runs.map((r, i) => K.el('button', { class: 'go' + (i === ri ? '' : ' quiet'), 'aria-pressed': i === ri, onclick: () => { ri = i; drawT(); pl.reset(); } }, r.T.toFixed(1) + (r.T < 1 ? ' (low)' : r.T > 1 ? ' (high)' : ' (as trained)'))));
            drawT();
            put(recBox, K.el('h3', {}, 'Recorded runs of GPT-2 small'), K.el('p', {}, 'Prompt: ', K.el('b', {}, REC.prompt), '. Choose a temperature, then press Start, or press Step to move one token at a time.'), tb, pl.el);
          }
          put(box, recBox,
            K.el('p', {}, 'At a low temperature the draw almost always takes the likeliest token, so the text is repeatable and often repeats itself. At a high temperature unlikely tokens are drawn, so the text wanders and then turns into noise.'));

          /* live: the same loop on any prompt */
          Edge.panel(box, 'next', (api, body) => {
            const f = field('Your prompt. The model continues it.', 'The customer was angry because the delivery was');
            const sl = named(K.slider({ label: 'Temperature:', min: 0.1, max: 2, step: 0.1, value: 1, fmt: tempWord }), 'Temperature for the live writing');
            const pl = player({ prompt: () => f.get().trimEnd(), temp: () => sl.get(), total: () => 25, live: true,
              step: async (text, i, T) => {
                const r = await api.next(text), d = Edge.top(r.scores, T, 5);
                let x = Math.random() * d.sum, id = d.probs.length - 1;
                for (let j = 0; j < d.probs.length; j++) { x -= d.probs[j]; if (x < 0) { id = j; break; } }
                return { cands: d.top.map(c => ({ t: api.text(c.id), p: c.p })), rest: Math.max(0, d.rest), pick: { t: api.text(id), p: d.probs[id] / d.sum, at: d.top.findIndex(c => c.id === id) }, end: id === 50256 };
              } });
            put(body, K.el('p', {}, 'Type the start of a sentence, set the temperature and press Start. The model writes up to 25 tokens. Run the same prompt twice at 0.2, then twice at 1.8, and compare.'), f.el, sl.el, pl.el,
              K.el('p', { class: 'label' }, 'Written live in this browser by GPT-2 small (16-bit copy). Each token is drawn by chance, so every run differs. You can move the temperature while it writes.'));
          }, 'Type your own prompt and watch a live model write');

          put(box,
            K.say('Run the low temperature twice and the high temperature twice. Which pair of runs is alike? Which setting would you want for a contract summary, and which for naming products?'),
            K.note('GPT-2 small is a small model from 2019, so its text is often poor, off the subject or untrue. That is the model, not a fault of the page. Each token is drawn from all 50,257 tokens in proportion to its probability, as the session describes sampling; nothing shortens the list first (no top-k or top-p). Assistants in use today are far larger and usually shorten the list. ' +
              (REC ? 'The recorded runs were made on 20 November 2026 by the same code as the live section, with the 16-bit copy of GPT-2 small, and are replayed here exactly as drawn.' : '')));
        }
      },
      {
        title: 'The token "bank" inside the model',
        intro: 'The token " bank" has one id, 3,331, so it starts as the same vector whether it is a river bank or a money bank. The model has 12 blocks. Move the slider through them and watch the vectors for the two meanings move apart.',
        build(box) {
          box.classList.add('x5');
          const Bk = DATA.s05.bank, out = K.el('div');
          const L = [['river_1|river_2', 'River with river', GREEN], ['money_1|money_2', 'Money with money', GOLD], ['river_2|money_1', 'River with money', RED]];
          const chart = b => {
            const W = 760, H = 330, x0 = 70, y0 = 20, pw = W - x0 - 30, ph = H - y0 - 60, lo = 0.6, X = i => x0 + pw * i / 12, Y = v => y0 + ph * (1 - (v - lo) / (1 - lo));
            /* never drawn narrower than 600 px, so its text stays readable; on a phone it scrolls sideways inside its own box */
            const svg = K.el('svg', { viewBox: `0 0 ${W} ${H}`, width: '100%', style: `max-width:${W}px;min-width:600px`, role: 'img', 'aria-label': 'Line chart of the three similarity scores after each of the 12 blocks' });
            [0.6, 0.7, 0.8, 0.9, 1].forEach(v => svg.append(K.el('line', { x1: x0, x2: x0 + pw, y1: Y(v), y2: Y(v), stroke: '#CFCFCF' }), K.el('text', { x: x0 - 8, y: Y(v) + 6, 'text-anchor': 'end', 'font-size': 18 }, v.toFixed(1))));
            for (let i = 0; i <= 12; i += 2) svg.append(K.el('text', { x: X(i), y: H - 34, 'text-anchor': 'middle', 'font-size': 18 }, i));
            svg.append(K.el('text', { x: x0 + pw / 2, y: H - 8, 'text-anchor': 'middle', 'font-size': 18 }, 'Blocks passed (0 is the input to block 1)'));
            svg.append(K.el('line', { x1: X(b), x2: X(b), y1: y0, y2: y0 + ph, stroke: INK, 'stroke-width': 2, 'stroke-dasharray': '6 4' }));
            L.forEach(([k, , col]) => {
              svg.append(K.el('polyline', { points: Bk.pairs[k].map((v, i) => X(i) + ',' + Y(v)).join(' '), fill: 'none', stroke: col, 'stroke-width': 4 }));
              svg.append(K.el('circle', { cx: X(b), cy: Y(Bk.pairs[k][b]), r: 8, fill: col, stroke: INK, 'stroke-width': 1.5 }));
            });
            return K.el('div', {}, K.el('div', { class: 'x5-scroll' }, svg), K.el('p', { class: 'label' }, 'The lines have the colours of the bars. The scale starts at 0.6, not at 0.'));
          };
          const draw = () => {
            const b = sl.get();
            put(K.clear(out), K.el('div', { class: 'row' },
              K.el('div', { class: 'col', style: 'flex:1 1 24rem' },
                K.el('div', { class: 'stats' }, L.map(([k, lab, col]) => K.stat(lab, Bk.pairs[k][b].toFixed(2), col === RED ? 'red' : col === GREEN ? 'green' : ''))),
                bars(L.map(([k, lab, col]) => ({ label: lab, value: Bk.pairs[k][b], text: Bk.pairs[k][b].toFixed(2), colour: col })), 1),
                K.el('p', { class: 'label' }, 'Cosine similarity of the 768 numbers of " bank" in two sentences. 1.00 means the same direction.'),
                K.table(['', 'Sentence (the last token is " bank")'], [['River 1', Bk.sentences.river_1], ['River 2', Bk.sentences.river_2], ['Money 1', Bk.sentences.money_1], ['Money 2', Bk.sentences.money_2]]),
                K.el('p', { class: 'label' }, 'River with river: River 1 and River 2. Money with money: Money 1 and Money 2. River with money: River 2 and Money 1, the pair on the slide.')),
              K.el('div', { class: 'col', style: 'flex:1.3 1 28rem;min-width:0' }, chart(b))));
          };
          const sl = named(K.slider({ label: 'After block:', min: 0, max: 12, step: 1, value: 0, fmt: v => v === 0 ? '0  (the input: token row plus position row)' : v + ' of 12', oninput: draw }), 'Number of blocks passed');
          put(box, sl.el, out,
            K.say('At the input all three scores are about 1.00. Why? Then move the slider to block 6. What let " bank" take in "river" or "loan" from the earlier tokens? That step is self-attention.'),
            K.note('Real GPT-2 small, the same method as the recorded run of 20 November 2026 (bank_run.py), which kept blocks 0, 6 and 12; make_s05.py recomputed every block on ' + DATA.s05.made + ' and checks that those three match (0.75 for river with money after block 6, as on the slide). After block 12 all pairs are near 0.99 again; the course did not investigate why, so say so if asked. Four invented sentences.'));
          draw();
        }
      }
    ]
  };
})();
