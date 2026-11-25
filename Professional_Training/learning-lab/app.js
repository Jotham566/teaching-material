/* KLAi Learning Lab: page shell. Home (courses) > course (sessions) > session (guided steps).
   Routes:  #/   #/c/<course>   #/c/<course>/glossary   #/c/<course>/<session>/<step>
   A course registers itself with COURSES.register({...}) (see courses/<id>/course.js). Labs are loaded on demand from
   courses/<id>/data/sNN.js and courses/<id>/labs/sNN.js, which set DATA.sNN and DEMOS[N]. */
const COURSES = {
  list: [],
  /* courses that are planned but not built yet: shown on the home page as "coming soon" */
  planned: [
    { title: 'Leading with AI', edition: 'Leadership Edition', blurb: 'Strategy, risk and decisions for leaders who sponsor AI work.' },
    { title: 'Enterprise Data Readiness for AI', edition: '', blurb: 'Getting an organisation’s data into a state that AI projects can use.' },
    { title: 'Applied AI and Automation', edition: 'Practitioner Edition', blurb: 'The hands-on edition, for people who build and run the tools.' },
    { title: 'AI and Data Science Professional', edition: '', blurb: 'Data science and machine learning practice, with code.' },
    { title: 'Mathematics for AI and ML', edition: '', blurb: 'The mathematics behind the models, built up step by step.' },
    { title: 'Data Analysis', edition: '', blurb: 'From a spreadsheet of raw data to a clear, defensible answer.' }
  ],
  register(c) { COURSES.list.push(c); },
  get(id) { return COURSES.list.find(c => c.id === id); }
};

const APP = {
  store: {
    get(k, d) { try { const v = localStorage.getItem('klai.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('klai.' + k, JSON.stringify(v)); } catch (e) { /* private window: carry on without saving */ } }
  },
  loaded: {},
  /* load a script once; resolves when it has run */
  script(src) {
    if (!APP.loaded[src]) APP.loaded[src] = new Promise((ok, bad) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => { delete APP.loaded[src]; bad(new Error('could not load ' + src)); }; document.head.append(s); });
    return APP.loaded[src];
  },
  async labs(course, n) {
    const nn = String(n).padStart(2, '0'), base = 'courses/' + course.id + '/';
    APP.bank = APP.bank || {}; const mine = APP.bank[course.id] = APP.bank[course.id] || { DEMOS: {}, DATA: {} };
    window.DEMOS = mine.DEMOS; window.DATA = mine.DATA;   // each course keeps its own labs and data, so session numbers never clash
    await APP.script(base + 'data/s' + nn + '.js');
    await APP.script(base + 'labs/s' + nn + '.js');
    return (window.DEMOS[n] && window.DEMOS[n].demos) || [];
  },
  /* the steps of one session: start, words, one per lab, check, key points */
  steps(s, labs) {
    const st = [{ id: 'start', title: 'Start here', kind: 'start' }];
    if (s.words.length) st.push({ id: 'words', title: 'Words to know', kind: 'words' });
    labs.forEach((d, i) => st.push({ id: 'lab' + (i + 1), title: d.title, kind: 'lab', lab: d, tag: 'Try it' }));
    if (s.check.length) st.push({ id: 'check', title: 'Check yourself', kind: 'check' });
    st.push({ id: 'keep', title: 'Key points', kind: 'keep' });
    return st;
  },
  done(course, n) { return APP.store.get('done.' + course.id + '.' + n, []); },
  mark(course, n, id) { const d = APP.done(course, n); if (!d.includes(id)) { d.push(id); APP.store.set('done.' + course.id + '.' + n, d); } },
  crumbs(items) {
    const c = K.clear(document.getElementById('crumbs'));
    items.forEach((it, i) => { if (i) c.append(K.el('span', { class: 'sep' }, '›')); c.append(it.href ? K.el('a', { href: it.href }, it.text) : K.el('span', { class: 'here' }, it.text)); });
  },

  /* ---------- home ---------- */
  home(main) {
    APP.crumbs([]);
    main.append(K.el('section', { class: 'hero' },
      K.el('h1', {}, 'See each idea at work'),
      K.el('p', {}, 'Interactive lessons for KLAi professional courses. Move a slider, press a button, type a sentence, and watch what a model does. No installation and no coding.')));
    const grid = K.el('div', { class: 'cards' });
    COURSES.list.forEach(c => {
      const total = c.sessions.length, begun = c.sessions.filter(s => APP.done(c, s.n).length).length;
      grid.append(K.el('a', { class: 'ccard live', href: '#/c/' + c.id },
        K.el('div', { class: 'tagline' }, c.edition || 'Course'), K.el('h2', {}, c.title), K.el('p', {}, c.blurb),
        K.el('div', { class: 'meta' }, total + ' sessions' + (begun ? ' · you have opened ' + begun : '')), K.el('span', { class: 'cta' }, begun ? 'Continue' : 'Open the course')));
    });
    COURSES.planned.forEach(c => grid.append(K.el('div', { class: 'ccard soon' },
      K.el('div', { class: 'tagline' }, c.edition || 'Course'), K.el('h2', {}, c.title), K.el('p', {}, c.blurb), K.el('div', { class: 'meta' }, 'Coming soon'))));
    main.append(K.el('h2', { class: 'sec' }, 'Courses'), grid, K.el('h2', { class: 'sec' }, 'Explore'),
      K.el('a', { class: 'ccard live wide', href: '#/labs' }, K.el('h2', {}, 'Lab library'), K.el('p', {}, 'Browse every interactive by topic, and open any one on its own.'), K.el('span', { class: 'cta' }, 'Open the library')));
  },

  /* ---------- course ---------- */
  course(main, c) {
    APP.crumbs([{ text: c.title }]);
    main.append(K.el('section', { class: 'hero small' }, K.el('div', { class: 'tagline' }, c.edition), K.el('h1', {}, c.title), K.el('p', {}, c.blurb),
      K.el('p', {}, K.el('a', { class: 'btn quiet', href: '#/c/' + c.id + '/glossary' }, 'Glossary: every term in the course'), ' ', K.el('a', { class: 'btn quiet', href: '#/labs' }, 'Lab library: every interactive'))));
    const fins = c.sessions.filter(x => { const t = APP.store.get('total.' + c.id + '.' + x.n, 0); return t && APP.done(c, x.n).length >= t; }).length;
    if (fins) main.append(K.el('p', { class: 'meta' }, 'You have completed ' + fins + ' of ' + c.sessions.length + ' sessions. Progress is kept in this browser only.'));
    c.parts.forEach(p => {
      main.append(K.el('h2', { class: 'sec' }, p.title));
      const grid = K.el('div', { class: 'cards sessions' });
      p.sessions.forEach(n => {
        const s = c.sessions.find(x => x.n === n), d = APP.done(c, n).length, tot = APP.store.get('total.' + c.id + '.' + n, 0), fin = tot && d >= tot;
        grid.append(K.el('a', { class: 'scard' + (fin ? ' finished' : d ? ' begun' : ''), href: '#/c/' + c.id + '/' + n },
          K.el('div', { class: 'num' }, fin ? '✓' : n), K.el('div', {}, K.el('h3', {}, s.title), K.el('p', {}, s.question),
            d ? K.el('div', { class: 'prog', title: d + ' of ' + tot + ' steps' }, K.el('i', { style: 'width:' + Math.round(100 * d / (tot || d)) + '%' })) : null,
            d ? K.el('div', { class: 'meta' }, fin ? 'Completed' : d + ' of ' + tot + ' steps done') : null)));
      });
      main.append(grid);
    });
  },

  /* ---------- lab library: every interactive, across courses, to browse by topic ---------- */
  async library(main) {
    APP.crumbs([{ text: 'Lab library' }]);
    main.append(K.el('h1', {}, 'Lab library'), K.el('p', { class: 'sub' }, 'Every interactive on the site. Open one to explore it on its own, or follow a course to meet them in order.'), K.el('p', { class: 'note' }, 'Loading…'));
    const all = [];
    for (const c of COURSES.list) for (const s of c.sessions) {
      let labs = []; try { labs = await APP.labs(c, s.n); } catch (e) { /* a session without labs */ }
      labs.forEach((d, i) => all.push({ c, s, d, href: '#/c/' + c.id + '/' + s.n + '/lab' + (i + 1), live: /Edge\.panel/.test(String(d.build)) }));
    }
    main.lastChild.remove();
    const topics = [...new Set(all.map(x => x.s.short))], bar = K.el('div', { class: 'filters' }), grid = K.el('div', { class: 'cards' });
    let topic = '', q = '', live = false;
    const draw = () => { K.clear(grid);
      const f = all.filter(x => (!topic || x.s.short === topic) && (!live || x.live) && (!q || (x.d.title + ' ' + (x.d.intro || '')).toLowerCase().includes(q)));
      f.forEach(x => grid.append(K.el('a', { class: 'ccard lab', href: x.href }, K.el('div', { class: 'tagline' }, x.s.short + ' · Session ' + x.s.n), K.el('h2', {}, x.d.title), K.el('p', {}, x.d.intro || ''), x.live ? K.el('div', {}, K.el('span', { class: 'tag blue' }, 'Live model')) : null)));
      if (!f.length) grid.append(K.el('p', { class: 'note' }, 'No lab matches.')); };
    const chip = (text, on, fn) => { const b = K.el('button', { class: 'fchip' + (on ? ' on' : ''), type: 'button', onclick: () => { fn(); [...bar.querySelectorAll('.fchip')].forEach(x => x.classList.remove('on')); b.classList.add('on'); draw(); } }, text); return b; };
    bar.append(chip('All ' + all.length, true, () => { topic = ''; live = false; }), chip('Live model', false, () => { topic = ''; live = true; }), ...topics.map(t => chip(t, false, () => { topic = t; live = false; })));
    main.append(K.el('input', { type: 'search', placeholder: 'Search the labs', 'aria-label': 'Search the labs', oninput: e => { q = e.target.value.toLowerCase(); draw(); } }), bar, grid);
    draw();
  },

  /* ---------- glossary ---------- */
  glossary(main, c) {
    APP.crumbs([{ text: c.title, href: '#/c/' + c.id }, { text: 'Glossary' }]);
    const all = []; c.sessions.forEach(s => s.words.forEach(w => all.push({ term: w[0], def: w[1], n: s.n })));
    all.sort((a, b) => a.term.localeCompare(b.term));
    const list = K.el('div', { class: 'gloss' });
    const draw = q => { K.clear(list); const f = all.filter(w => !q || (w.term + ' ' + w.def).toLowerCase().includes(q.toLowerCase()));
      f.forEach(w => list.append(K.el('div', { class: 'gitem' }, K.el('h3', {}, w.term), K.el('p', {}, w.def), K.el('a', { href: '#/c/' + c.id + '/' + w.n + '/words' }, 'Session ' + w.n))));
      if (!f.length) list.append(K.el('p', { class: 'note' }, 'No term matches that search.')); };
    const inp = K.el('input', { type: 'search', placeholder: 'Search ' + all.length + ' terms', 'aria-label': 'Search the glossary', oninput: e => draw(e.target.value) });
    main.append(K.el('h1', {}, 'Glossary'), K.el('p', { class: 'sub' }, 'Every term the course defines, with the session where you meet it.'), inp, list);
    draw('');
  },

  /* ---------- session ---------- */
  async session(main, c, n, stepId) {
    const s = c.sessions.find(x => x.n === n);
    if (!s) return APP.course(main, c);
    APP.crumbs([{ text: c.title, href: '#/c/' + c.id }, { text: 'Session ' + n }]);
    main.append(K.el('p', { class: 'note' }, 'Loading the session…'));
    let labs = [];
    try { labs = await APP.labs(c, n); } catch (e) { console.error(e); }
    const steps = APP.steps(s, labs), i = Math.max(0, steps.findIndex(x => x.id === stepId)), step = steps[i];
    APP.mark(c, n, step.id); APP.store.set('total.' + c.id + '.' + n, steps.length);
    const done = APP.done(c, n), base = '#/c/' + c.id + '/' + n + '/';
    K.clear(main);
    const side = K.el('nav', { class: 'steps', 'aria-label': 'Steps in this session' },
      K.el('div', { class: 'stitle' }, K.el('span', { class: 'num' }, n), s.short),
      K.el('ol', {}, steps.map((x, k) => K.el('li', { class: (k === i ? 'on ' : '') + (done.includes(x.id) ? 'done' : '') },
        K.el('a', { href: base + x.id }, x.tag ? K.el('span', { class: 'tag gold' }, x.tag) : null, x.title)))));
    const body = K.el('article', { class: 'step' });
    const nav = K.el('div', { class: 'pager' },
      i > 0 ? K.el('a', { class: 'btn quiet', href: base + steps[i - 1].id }, '‹ ' + steps[i - 1].title) : K.el('span'),
      K.el('span', { class: 'count' }, 'Step ' + (i + 1) + ' of ' + steps.length),
      i < steps.length - 1 ? K.el('a', { class: 'btn', href: base + steps[i + 1].id }, steps[i + 1].title + ' ›')
        : (c.sessions.find(x => x.n === n + 1) ? K.el('a', { class: 'btn', href: '#/c/' + c.id + '/' + (n + 1) }, 'Session ' + (n + 1) + ' ›') : K.el('a', { class: 'btn', href: '#/c/' + c.id }, 'Back to the course')));
    main.append(K.el('div', { class: 'layout' }, side, K.el('div', { class: 'content' }, body, nav)));
    APP['step_' + step.kind](body, c, s, step);
  },
  step_start(body, c, s) {
    body.append(K.el('div', { class: 'tagline' }, 'Session ' + s.n), K.el('h1', {}, s.title), K.el('p', { class: 'question' }, s.question));
    body.append(K.el('h2', {}, 'By the end you can'), K.el('ul', { class: 'ticks' }, s.outcomes.map(o => K.el('li', {}, o))));
    if (s.builds.length || s.adds) {
      const row = K.el('div', { class: 'chain' });
      if (s.builds.length) row.append(K.el('div', { class: 'card' }, K.el('h3', {}, 'Builds on'), K.el('ul', {}, s.builds.map(b => K.el('li', {}, K.el('a', { href: '#/c/' + c.id + '/' + b[0] }, 'Session ' + b[0]), ': ' + b[1])))));
      if (s.adds) row.append(K.el('div', { class: 'card gold' }, K.el('h3', {}, 'This session adds'), K.el('p', {}, s.adds)));
      if (s.leads) row.append(K.el('div', { class: 'card' }, K.el('h3', {}, 'Leads to'), K.el('p', {}, s.leads)));
      body.append(row);
    }
  },
  step_words(body, c, s) {
    body.append(K.el('h1', {}, 'Words to know'), K.el('p', { class: 'sub' }, 'Try to say what each term means, then press the card to check.'));
    const grid = K.el('div', { class: 'flips' });
    s.words.forEach(w => { const card = K.el('button', { class: 'flip', type: 'button', 'aria-expanded': 'false' }, K.el('h3', {}, w[0]), K.el('p', { class: 'def' }, w[1]), K.el('span', { class: 'hint' }, 'Show the meaning'));
      card.addEventListener('click', () => { const o = card.classList.toggle('open'); card.setAttribute('aria-expanded', o); }); grid.append(card); });
    body.append(grid, K.button('Show all', () => grid.querySelectorAll('.flip').forEach(f => { f.classList.add('open'); f.setAttribute('aria-expanded', 'true'); }), true));
  },
  /* A lab step, in the order a learner needs it: predict, try, then why.
     A lab may carry  predict: {q, options:[...], answer: index, why}  and  learn: 'what you should have noticed'. */
  step_lab(body, c, s, step) {
    const extra = ((window.GUIDE || {})[c.id] || {})[s.n + ':' + step.lab.title] || {};   // guide.js adds predict and learn text without touching the lab files
    const lab = Object.assign({}, extra, step.lab), key = 'pred.' + c.id + '.' + s.n + '.' + step.id, box = K.el('div', { class: 'demo', 'aria-live': 'polite' });
    body.append(K.el('div', { class: 'tagline' }, 'Try it'), K.el('h1', {}, lab.title));
    const run = () => {
      K.clear(box).append(K.el('p', { class: 'intro' }, lab.intro || ''));
      try { lab.build(box); } catch (e) { box.append(K.el('p', { class: 'note' }, 'This lab could not start: ' + e.message)); console.error(e); }
      if (lab.learn) box.append(K.el('details', { class: 'why' }, K.el('summary', {}, 'What you should have noticed'), K.el('p', {}, lab.learn)));
      box.append(K.el('p', {}, K.button('Reset this lab', run, true)));
    };
    const p = lab.predict;
    if (!p || APP.store.get(key, null) != null) { if (p) body.append(APP.predicted(p, APP.store.get(key, null))); body.append(box); return run(); }
    const q = K.el('div', { class: 'predict' }, K.el('div', { class: 'tagline' }, 'Predict first'), K.el('h3', {}, p.q));
    p.options.forEach((o, i) => q.append(K.el('button', { class: 'opt', type: 'button', onclick: () => { APP.store.set(key, i); q.replaceWith(APP.predicted(p, i)); body.append(box); run(); } }, o)));
    q.append(K.el('button', { class: 'skip-pred', type: 'button', onclick: () => { APP.store.set(key, -1); q.remove(); body.append(box); run(); } }, 'Skip and go to the lab'));
    body.append(q);
  },
  predicted(p, chosen) {
    if (chosen == null || chosen < 0) return K.el('span');
    const ok = chosen === p.answer;
    return K.el('div', { class: 'predict done ' + (ok ? 'right' : 'wrong') }, K.el('strong', {}, ok ? 'Your prediction was right. ' : 'Your prediction: “' + p.options[chosen].replace(/\.$/, '') + '”. The answer is “' + p.options[p.answer].replace(/\.$/, '') + '”. '), p.why || 'Now see it in the lab.');
  },
  step_check(body, c, s) {
    const key = 'check.' + c.id + '.' + s.n, got = APP.store.get(key, {});
    const tally = K.el('p', { class: 'sub' });
    const count = () => { const y = Object.values(got).filter(v => v === 1).length; tally.textContent = 'Answer each question in your head or aloud, then reveal the answer. You have marked ' + y + ' of ' + s.check.length + ' as known.'; };
    body.append(K.el('h1', {}, 'Check yourself'), tally);
    s.check.forEach((qa, i) => {
      const ans = K.el('div', { class: 'answer', hidden: '' }, K.el('p', {}, qa[1]));
      const mark = v => { got[i] = v; APP.store.set(key, got); card.classList.toggle('known', v === 1); card.classList.toggle('again', v === 0); count(); };
      ans.append(K.button('I knew it', () => mark(1), true), K.button('Not yet', () => mark(0), true));
      const show = K.button('Reveal the answer', () => { ans.hidden = false; show.remove(); });
      const card = K.el('div', { class: 'qa' + (got[i] === 1 ? ' known' : got[i] === 0 ? ' again' : '') }, K.el('h3', {}, (i + 1) + '. ' + qa[0]), show, ans);
      body.append(card);
    });
    count();
  },
  step_keep(body, c, s) {
    body.append(K.el('h1', {}, 'Key points'), K.el('p', { class: 'sub' }, s.keep));
    if (s.takeaway.length) {
      const [head, ...rest] = s.takeaway;
      body.append(K.el('div', { class: 'card sheet' }, K.el('h3', {}, head.charAt(0) + head.slice(1).toLowerCase()), K.el('ul', {}, rest.map(t => K.el('li', {}, t)))),
        K.button('Print this page', () => window.print(), true));
    }
    if (s.myths.length) {
      body.append(K.el('h2', {}, 'Common misunderstandings'));
      s.myths.forEach(m => body.append(K.el('div', { class: 'myth' }, K.el('h3', {}, '“' + m[0] + '”'), K.el('p', {}, m[1]))));
    }
  },

  /* ---------- router ---------- */
  route() {
    const main = K.clear(document.getElementById('main')), p = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
    window.scrollTo(0, 0);
    if (p[0] === 'labs') return APP.library(main);
    if (p[0] !== 'c') return APP.home(main);
    const c = COURSES.get(p[1]);
    if (!c) return APP.home(main);
    if (p[2] === 'glossary') return APP.glossary(main, c);
    if (p[2] == null) return APP.course(main, c);
    return APP.session(main, c, +p[2], p[3] || 'start');
  },
  start() {
    const b = document.getElementById('present');
    const set = on => { document.body.classList.toggle('present', on); document.documentElement.classList.toggle('present', on); b.textContent = on ? 'Reading view' : 'Presenter view'; b.setAttribute('aria-pressed', on); APP.store.set('present', on); };
    b.addEventListener('click', () => set(!document.body.classList.contains('present')));
    set(APP.store.get('present', false));
    window.addEventListener('hashchange', APP.route);
    document.addEventListener('keydown', e => {   // left and right arrows turn the step, unless you are typing or moving a slider
      if (e.target.closest('input, textarea, select, [contenteditable]') || e.altKey || e.metaKey || e.ctrlKey) return;
      const a = document.querySelectorAll('.pager a'); if (!a.length) return;
      if (e.key === 'ArrowRight') a[a.length - 1].click(); if (e.key === 'ArrowLeft' && a.length > 1) a[0].click();
    });
    APP.route();
  }
};
