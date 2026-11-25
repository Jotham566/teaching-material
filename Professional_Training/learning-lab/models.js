/* Open models that run inside the browser (no server, no account). Used by the labs for "type your own" sections.
   The library (Transformers.js) and each model are downloaded from the internet the first time and then kept by the browser.
   Without internet the labs still work from their stored results; only the typing sections stay switched off.

   Edge.panel(box, kind, onReady)  draws the "load the model" card for one kind and calls onReady(api) when it is ready.
   Kinds and what onReady receives:
     'embed'   {embed(texts) -> arrays of 384 numbers, each of length 1}            all-MiniLM-L6-v2
     'tokens'  {tokens(text) -> [{id, text}]}                                        the GPT-2 tokenizer
     'next', 'next8'    {next(prompt) -> {tokens:[{id,text}], scores: Float32Array (one raw score per vocabulary token), text(id)}}   GPT-2
     'chat', 'chat2'    {chat(messages, {max, temperature, onText}) -> reply text}            SmolLM2-135M-Instruct
*/
const Edge = {
  LIB: 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@4.3.2',
  KINDS: {
    embed: { name: 'all-MiniLM-L6-v2', size: 'about 25 MB', what: 'an embedding model: it turns a sentence into 384 numbers', repo: 'Xenova/all-MiniLM-L6-v2' },
    tokens: { name: 'the GPT-2 tokenizer', size: 'about 2 MB', what: 'the part of a language model that cuts text into tokens', repo: 'Xenova/gpt2' },
    next: { name: 'GPT-2 small', size: 'about 250 MB', what: 'a small language model from 2019 that predicts the next token (16-bit copy)', repo: 'Xenova/gpt2', file: 'model', dtype: 'fp16' },
    next8: { name: 'GPT-2 small at 8 bits', size: 'about 130 MB', what: 'the same language model with every weight rounded to 8 bits', repo: 'Xenova/gpt2', file: 'decoder_model_merged', dtype: 'q8' },
    chat2: { name: 'SmolLM2-360M-Instruct', size: 'about 365 MB', what: 'a small open assistant model with 360 million parameters, nearly three times the size of the smallest one', repo: 'HuggingFaceTB/SmolLM2-360M-Instruct' },
    chat: { name: 'SmolLM2-135M-Instruct', size: 'about 140 MB', what: 'a very small open assistant model with 135 million parameters', repo: 'HuggingFaceTB/SmolLM2-135M-Instruct' }
  },
  _lib: null, _ready: {}, _w: null, _n: 0, _wait: {},
  lib() { return Edge._lib || (Edge._lib = import(Edge.LIB)); },
  /* The heavy work runs in a worker (edge-worker.js), so the page does not freeze while a model computes. */
  worker() {
    if (!Edge._w) {
      Edge._w = new Worker('edge-worker.js', { type: 'module' });
      Edge._w.onmessage = ({ data: m }) => { const w = Edge._wait[m.id]; if (!w) return;
        if (m.progress != null) return w.progress && w.progress(m.progress, m.file);
        if (m.text != null) return w.text && w.text(m.text);
        delete Edge._wait[m.id]; m.ok ? w.ok(m.result) : w.bad(new Error(m.error)); };
      Edge._w.onerror = e => { Object.values(Edge._wait).forEach(w => w.bad(new Error('the model worker failed: ' + (e.message || 'could not start')))); Edge._wait = {}; };
    }
    return Edge._w;
  },
  ask(msg, hooks = {}) { return new Promise((ok, bad) => { const id = ++Edge._n; Edge._wait[id] = Object.assign({ ok, bad }, hooks); Edge.worker().postMessage(Object.assign({ id }, msg)); }); },
  /* load one kind once; progress(fraction 0..1, label) is called while files download */
  load(kind, progress) {
    if (Edge._ready[kind]) return Edge._ready[kind];
    const k = Edge.KINDS[kind], task = kind === 'embed' ? 'embed' : kind.startsWith('next') ? 'next' : kind.startsWith('chat') ? 'chat' : 'tokens';
    const run = async () => {
      let tok = null, tokens = null;
      if (task === 'tokens' || task === 'next') {            // the tokenizer is small and stays on the page, so tokens(text) answers at once
        const T = await Edge.lib(); tok = await T.AutoTokenizer.from_pretrained(k.repo);
        tokens = text => Array.from(tok.encode(text)).map(id => ({ id, text: tok.decode([id]) }));
        if (task === 'tokens') return { tokens };
      }
      await Edge.ask({ op: 'load', kind, spec: { task, repo: k.repo, dtype: k.dtype || 'q8', file: k.file } }, { progress });
      if (task === 'embed') return { embed: texts => Edge.ask({ op: 'embed', kind, texts }) };
      if (task === 'next') { const text = id => tok.decode([id]);
        return { tokens, text, async next(prompt) { return { tokens: tokens(prompt), scores: await Edge.ask({ op: 'next', kind, prompt }), text }; } }; }
      return { chat: (messages, o = {}) => Edge.ask({ op: 'chat', kind, messages, max: o.max, temperature: o.temperature }, { text: o.onText }) };
    };
    Edge._ready[kind] = run().catch(e => { delete Edge._ready[kind]; throw e; });
    return Edge._ready[kind];
  },
  /* the card a lab shows: explains the model, loads it on request, then hands the lab its api */
  panel(box, kind, onReady, title) {
    const k = Edge.KINDS[kind], body = K.el('div'), fill = K.el('i'), bar = K.el('div', { class: 'bar', hidden: '' }, fill), msg = K.el('p', { class: 'label' });
    const card = K.el('div', { class: 'edge' }, K.el('h3', {}, title || 'Type your own, with a live model'),
      K.el('p', {}, 'This part runs ' + k.name + ', ' + k.what + ', inside your browser. It needs the internet once to download (' + k.size + '); after that your browser keeps it. Nothing you type leaves this device.'));
    const go = K.button('Load ' + k.name, async () => {
      go.disabled = true; bar.hidden = false; msg.textContent = 'Downloading…';
      try {
        const api = await Edge.load(kind, (f, file) => { fill.style.width = Math.round(100 * f) + '%'; msg.textContent = 'Downloading ' + (file || '') + ' ' + Math.round(100 * f) + '%'; });
        go.remove(); bar.remove(); msg.textContent = k.name.charAt(0).toUpperCase() + k.name.slice(1) + ' is running in this browser.'; card.classList.add('ready');
        onReady(api, body);
      } catch (e) {
        console.error(e); go.disabled = false; bar.hidden = true;
        msg.textContent = 'The model could not be loaded. Check the internet connection and try again. The rest of this lab works without it.';
      }
    });
    card.append(go, bar, msg, body); box.append(card);
    if (Edge._ready[kind]) go.click();   // already loaded earlier in this visit
    return card;
  },
  /* small maths helpers the labs share */
  cosine(a, b) { let d = 0, x = 0, y = 0; for (let i = 0; i < a.length; i++) { d += a[i] * b[i]; x += a[i] * a[i]; y += b[i] * b[i]; } return d / Math.sqrt(x * y); },
  /* softmax over raw scores at a temperature; returns the top k as [{id, p}] plus the rest */
  top(scores, temperature, k) {
    let m = -Infinity; for (const s of scores) if (s > m) m = s;
    const e = new Float64Array(scores.length); let sum = 0;
    for (let i = 0; i < scores.length; i++) { e[i] = Math.exp((scores[i] - m) / temperature); sum += e[i]; }
    const idx = Array.from(e.keys()).sort((a, b) => e[b] - e[a]).slice(0, k), top = idx.map(id => ({ id, p: e[id] / sum }));
    return { top, rest: 1 - top.reduce((t, x) => t + x.p, 0), probs: e, sum };
  }
};
