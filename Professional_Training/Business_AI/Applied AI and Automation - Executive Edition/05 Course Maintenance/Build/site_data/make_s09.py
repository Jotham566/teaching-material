"""Data for the Session 9 live demos (retrieval-augmented generation, long context).
Run from the Build folder with the python that has sentence-transformers:   <mlenv>/bin/python site_data/make_s09.py
Model: sentence-transformers/all-MiniLM-L6-v2, vectors set to length 1 (cosine = dot product), exactly as demo_runs/s09/retrieve.py and chunking.py.
1. retrieval: the 30 handbook clauses, the ten recorded questions and eight extra questions, with their vectors; the page works out the cosine scores live.
   The ten recorded questions must reproduce retrieval_results.json (6 November 2026).
   The eight extra questions and the clause a reader would name for each were written BEFORE the first run and not changed after seeing the scores.
2. chunking: the same handbook cut three ways (by clause, every 150 characters, every 300 characters), every chunk with its vector, and the eight
   answerable questions with the answer fragments of chunking.py; the page finds the top chunk live. Must reproduce chunking_results.json.
3. budget: the recorded token counts (token_budget_output.txt, tokens_output.txt; tiktoken cl100k_base, 11 and 6 November 2026), read from those files."""
import csv, json, re, datetime
from pathlib import Path
import numpy as np
from sentence_transformers import SentenceTransformer
import sentence_transformers

HERE = Path('demo_runs/s09')
text = (HERE / 'staff_handbook_excerpt.txt').read_text()
model = SentenceTransformer('sentence-transformers/all-MiniLM-L6-v2')
enc = lambda texts: model.encode(list(texts), normalize_embeddings=True)
vec = lambda E: [[round(float(x), 4) for x in v] for v in E]

# ---------------- 1. retrieval
chunks = [dict(id=m.group(1), text=m.group(2)) for m in (re.match(r'^(\d+\.\d+)\s+(.*)', l) for l in text.splitlines()) if m]
assert len(chunks) == 30
sections = {m.group(1): m.group(2) for m in (re.match(r'^(\d+)\.\s+(.*)', l) for l in text.splitlines()) if m}
key = list(csv.DictReader(open(HERE / 'handbook_questions_key.csv')))
qs = [dict(id=k['id'], text=k['question'], clause=k['clause'], answer=k['exact_answer'], recorded=True) for k in key]
EXTRA = [('Can I carry unused leave days over into next year?', '2.3', 'Yes: up to 5 unused days, to be used by 31 March'),
         ('What time does the second warehouse shift start?', '1.2', '2:00 pm'),
         ('Who do I tell if I suspect a fraud?', '5.4', 'The Managing Director, directly'),
         ('Can I install software on my company laptop myself?', '4.5', 'No: only the Operations office installs software'),
         ('I lost my receipt. Can my claim still be paid?', '3.6', 'Only if the line manager signs a short written explanation'),
         ('I will be an hour late tomorrow. What must I do?', '1.4', 'Tell the line manager before the shift starts'),
         ('How many days of maternity leave does the company give?', 'none', 'The handbook does not mention maternity leave.'),
         ('What should office staff wear to work?', 'none', 'The handbook does not mention what to wear.')]
qs += [dict(id='X%02d' % (i + 1), text=t, clause=c, answer=a, recorded=False) for i, (t, c, a) in enumerate(EXTRA)]
C = enc([c['text'] for c in chunks]); Q = enc([q['text'] for q in qs])
RC, RQ = np.array(vec(C)), np.array(vec(Q))            # the rounded vectors the page uses
rec = json.load(open(HERE / 'retrieval_results.json'))
assert [c['id'] for c in rec['chunks']] == [c['id'] for c in chunks] and [c['text'] for c in rec['chunks']] == [c['text'] for c in chunks]
for qi, r in enumerate(rec['results']):
    s = RC @ RQ[qi]; o = np.argsort(-s)[:3]
    assert qs[qi]['id'] == r['id'] and [chunks[i]['id'] for i in o] == [t['clause'] for t in r['top5'][:3]], r['id']
    assert all(abs(s[i] - t['score']) < 0.0015 for i, t in zip(o, r['top5'])), (r['id'], s[o], r['top5'][:3])
for c, v in zip(chunks, vec(C)):
    c['v'] = v
for q, v in zip(qs, vec(Q)):
    q['v'] = v

# ---------------- 2. chunking (the code of chunking.py)
body = '\n'.join(l for l in text.splitlines() if re.match(r'^\d+\.\d+\s', l))
NEEDLES = {'Q01': ['21 working days'], 'Q02': ['14 days before'], 'Q03': ['200,001 to UGX 2,000,000', 'Finance Manager'], 'Q04': ['within 14 days of the spending'],
           'Q05': ['2 times the normal hourly rate on Sundays'], 'Q06': ['unless the Managing Director has approved'], 'Q07': ['Operations Manager within 4 hours'],
           'Q08': ['180,000 a night']}
flat = body.replace('\n', ' ')
ways = [('clause', 'By clause', [re.sub(r'^\d+\.\d+\s+', '', l) for l in body.splitlines()]),
        ('fixed 150 characters', 'Every 150 characters', [flat[i:i + 150] for i in range(0, len(flat), 150)]),
        ('fixed 300 characters', 'Every 300 characters', [flat[i:i + 300] for i in range(0, len(flat), 300)])]
crec = json.load(open(HERE / 'chunking_results.json'))
cq = [q for q in qs if q['id'] in NEEDLES]
CQ = np.array([q['v'] for q in cq])
chunking = []
for name, label, ch in ways:
    E = np.array(vec(enc(ch)))
    S = CQ @ E.T
    ok = 0
    for qi, q in enumerate(cq):
        top = int(np.argmax(S[qi])); full = all(nd in ch[top] for nd in NEEDLES[q['id']])
        r = crec[name]['rows'][qi]
        assert r['q'] == q['id'] and r['top_chunk'] == ch[top] and r['top_chunk_holds_answer'] == full and abs(r['top_score'] - S[qi, top]) < 0.0015, (name, q['id'])
        ok += full
    assert ok == crec[name]['answered_by_top_chunk'] and len(ch) == crec[name]['n_chunks']
    print(name, len(ch), 'chunks,', ok, 'of 8')
    chunking.append(dict(key=name, label=label, chunks=ch, v=E.tolist()))

# ---------------- 3. token budget: numbers read from the recorded output files
tb = (HERE / 'token_budget_output.txt').read_text()
num = lambda pat, s: int(re.search(pat, s).group(1))
budget = dict(instructions=num(r'instructions \+ question (\d+)', tb), retrieved=num(r"retrieved clauses \[.*?\] (\d+)", tb), handbook=num(r'whole handbook (\d+)', tb),
              answer=num(r'answer allowance \(setting\) (\d+)', tb), rag_total=num(r'RAG total (\d+)', tb), whole_total=num(r'whole handbook total (\d+)', tb),
              handbook_words=num(r'staff_handbook_excerpt.txt words (\d+)', (HERE / 'tokens_output.txt').read_text()), gpt2_window=1024)
assert (budget['instructions'], budget['retrieved'], budget['handbook'], budget['answer'], budget['rag_total'], budget['whole_total'], budget['handbook_words']) == (94, 104, 1074, 300, 498, 1468, 829)

data = dict(model='all-MiniLM-L6-v2', st=sentence_transformers.__version__, made=datetime.date.today().isoformat(), sections=sections,
            chunks=chunks, questions=qs, needles=NEEDLES, chunking=chunking, budget=budget)
out = Path('../../06 Live Demos/data/s09.js')
out.write_text('DATA.s09 = ' + json.dumps(data, separators=(',', ':'), ensure_ascii=False) + ';\n', encoding='utf-8')
print('wrote', out, out.stat().st_size, 'bytes')
for qi, q in enumerate(qs):
    s = RC @ RQ[qi]; o = np.argsort(-s)[:3]
    print(q['id'], q['clause'], '|', ', '.join(f"{chunks[i]['id']} ({s[i]:.2f})" for i in o), '|', q['text'])
