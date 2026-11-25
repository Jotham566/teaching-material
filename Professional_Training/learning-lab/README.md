# KLAi Learning Lab

An interactive learning site for KLAi professional courses. The lecturer projects it in class; learners open it on a laptop or phone to explore and revise. It is a plain static site: no build step, no framework, no server code.

## Open it
- Locally: serve this folder (`python3 -m http.server 8792 --directory .`) and open `http://localhost:8792/`. Double-clicking `index.html` also works for everything except the live models in some browsers.
- Online: publish this folder as a static site (for example GitHub Pages).

## How it is organised
- `index.html`, `app.js`, `app.css`: the shell. Home (courses) > course (sessions) > session (steps: Start here, Words to know, one step per lab, Check yourself, Key points). Progress is kept in the browser only.
- `kit.js`: small helpers the labs use (`K.slider`, `K.table`, `K.bars`, ...).
- `models.js`: open models that run inside the browser through Transformers.js (`Edge.panel`). They download once from the internet when the learner presses Load, and the browser keeps them. Every lab also works without them, from stored real results.
- `courses/<id>/course.js`: one course: its sessions, questions, outcomes, terms, self-check questions and key points.
- `courses/<id>/labs/sNN.js` and `courses/<id>/data/sNN.js`: the labs of session NN and their data.

## The Executive Edition (`courses/exec-ai`)
`course.js` and the data files are generated from the course source, so the site says what the slides say:
```
cd "Business_AI/Applied AI and Automation - Executive Edition/05 Course Maintenance/Build"
python site_data/make_course.py        # course.js from content/sNN.py and kit/chain.py
python site_data/make_sNN.py           # data/sNN.js from the recorded runs (some need the ML environment)
```
Do not edit `course.js` by hand: edit `content/sNN.py` and run the script again.

## Adding a course
1. Create `courses/<id>/course.js` that calls `COURSES.register({id, title, edition, blurb, parts:[{title, sessions:[...]}], sessions:[{n, title, short, question, outcomes, words, check, myths, takeaway, keep, builds, adds, leads}]})`.
2. Add `<script src="courses/<id>/course.js"></script>` to `index.html` and remove the course from `COURSES.planned` in `app.js`.
3. Add labs as `courses/<id>/labs/sNN.js` (each sets `DEMOS[N] = {title, demos:[{title, intro, build(box)}]}`) and data as `courses/<id>/data/sNN.js` (even an empty file). A lab from another course can be reused by loading the same file.

## Honesty rules
Every number a lab shows is either computed live in the browser, taken from a recorded run kept in the course's `demo_runs` folder, or labelled as an invented example. Live model output is labelled as live and can differ from the recorded numbers on the slides.

## Cost: nothing
Everything here is free and open. Do not add a paid service, an API key or a server without a decision to do so.

| Part | What is used | Licence or plan |
|---|---|---|
| Site code | Plain HTML, CSS and JavaScript written for this project | Ours |
| Model runtime | Transformers.js 4.3.2, loaded from the jsDelivr CDN | Apache 2.0; free CDN |
| Embedding model | all-MiniLM-L6-v2 | Apache 2.0 |
| Language model | GPT-2 small (16-bit and 8-bit copies) | MIT |
| Assistant model | SmolLM2-135M-Instruct (and 360M) | Apache 2.0 |
| Model files | Downloaded by the learner's browser from the Hugging Face Hub, then kept by the browser | Free public hosting |
| Hosting | Any static host. Cloudflare Pages free plan: static requests are free and unlimited, up to 20,000 files, 25 MiB for each file, 500 builds a month (Cloudflare docs, checked 20 November 2026). GitHub Pages also works. | Free |

The site is about 60 small files (the largest is under 1 MB), far inside those limits. The models run on the learner's own device, so there is no inference bill however many people use the site.

## Design benchmarks
- Brilliant: short steps, a prediction before each interactive, immediate feedback, visible progress, little text.
- PhET: open simulations with big controls, a Reset on every one, guidance built into the interface, topic tags and a browsable library, works on phones.
These are built into the shell: `predict` and `learn` text for each lab lives in `courses/<id>/guide.js`; Reset, progress and the lab library need nothing from the lab author.
