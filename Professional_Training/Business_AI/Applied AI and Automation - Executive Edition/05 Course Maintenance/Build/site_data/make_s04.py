"""Data for the Session 4 live demos (words as numbers).
Run from the Build folder with the python that has sentence-transformers:   <mlenv>/bin/python site_data/make_s04.py
Model: all-MiniLM-L6-v2, every vector set to length 1 (so cosine = dot product), exactly as demo_runs/s04/bank_run.py and s04_run.py.
Keyword scores: TfidfVectorizer(stop_words='english') fitted on the ten passages of a set, exactly as demo_runs/s04/s04_search.py.
The recorded sentences and questions must reproduce the recorded numbers; the asserts below check it.
The extra sentences and extra questions were written for the demo page BEFORE this script was first run and were not changed after seeing the scores."""
import json, sys, datetime
from pathlib import Path
import numpy as np
from sentence_transformers import SentenceTransformer
import sentence_transformers
from sklearn.feature_extraction.text import TfidfVectorizer
sys.path.insert(0, 'demo_runs/s04')
from s04_corpus import SKINS

model = SentenceTransformer('all-MiniLM-L6-v2')
enc = lambda texts: model.encode(list(texts), normalize_embeddings=True)
vec = lambda E: [[round(float(x), 4) for x in v] for v in E]

# ---------------- the word "bank": the four recorded sentences first, then everyday sentences
rec = json.load(open('demo_runs/s04/bank_results.json'))
BANK = [rec['sentences'][k] for k in ('river_bank', 'money_bank', 'river_other', 'money_other')] + [
    'The river burst its bank after the heavy rain.',
    'She opened a savings account at the bank.',
    'The children swam in the lake all afternoon.',
    'He paid back the loan with interest.',
    'We fished from the bank until sunset.',
    'The bank charges a fee for every transfer.',
    'Our team won the football match on Saturday.',
    'She fried onions and tomatoes for the stew.',
    'The referee blew the whistle and the game ended.',
    'Add salt to the soup and let it boil.',
]
EB = enc(BANK)
keys = ['river_bank', 'money_bank', 'river_other', 'money_other']
for pair, want in rec['cosine'].items():
    a, b = pair.split('|')
    got = float(EB[keys.index(a)] @ EB[keys.index(b)])
    assert abs(got - want) < 0.002, (pair, got, want)
    rv = np.array(vec(EB))                       # the rounded vectors the page uses must give the same two decimals
    assert round(float(rv[keys.index(a)] @ rv[keys.index(b)]), 2) == round(want, 2), pair

# ---------------- search by meaning: three sets of ten passages, the four recorded questions and four more per set
# EXTRA_WANT: for each extra question, the passage a reader would call the right answer (named before the first run, as in s04_corpus.py)
EXTRA_WANT = {'contracts': ['K7', 'K5', 'K8', 'K9'], 'finance': ['F6', 'F7', 'F10', 'F2'], 'hr': ['H7', 'H1', 'H10', 'H8']}
EXTRA = {
 'contracts': ['Can the supplier put the prices up whenever it likes?',
               'Are we allowed to tell other people what we learn about their business?',
               'If we end up in a dispute, which country\'s courts decide?',
               'Can the supplier hand our contract over to another company?'],
 'finance': ['We bought a delivery truck. How do we spread its cost over several years?',
             'Where do we get coins to buy tea and airtime for the office?',
             'This customer has closed down and will never pay us.',
             'Shops that took goods on credit and have not paid us yet.'],
 'hr': ['Can I be paid for staying late to finish the stock count?',
        'How long before a new employee is confirmed in the job?',
        'Who is allowed to look at my personal file?',
        'I paid for a bus ticket to Mbale for work. How do I get my money back?'],
}
res = json.load(open('demo_runs/s04/results.json'))
sets = []
for sk, d in SKINS.items():
    ids = [i for i, _, _ in d['passages']]; heads = [h for _, h, _ in d['passages']]; P = [t for _, _, t in d['passages']]
    qs = [dict(id=q, text=t, want=w, recorded=True) for q, t, w in d['queries']] + [dict(id='', text=t, want=w, recorded=False) for t, w in zip(EXTRA[sk], EXTRA_WANT[sk])]
    E = enc(P); EQ = enc([q['text'] for q in qs])
    tf = TfidfVectorizer(stop_words='english').fit(P)
    KW = (tf.transform(P) @ tf.transform([q['text'] for q in qs]).T).toarray().T      # questions x passages
    for qi, q in enumerate(qs):
        q['kw'] = [round(float(x), 3) for x in KW[qi]]
        q['v'] = vec(EQ[qi:qi + 1])[0]
    # check against the recorded run of 6 November 2026 (results.json), using the rounded vectors the page will use
    RE = np.array(vec(E))
    for qi, r in enumerate(res['skins'][sk]['queries']):
        cos = RE @ np.array(qs[qi]['v'])
        order = list(np.argsort(-cos)[:3])
        assert [ids[i] for i in order] == [t['id'] for t in r['top3']], (r['qid'], [ids[i] for i in order])
        for i, t in zip(order, r['top3']):
            assert abs(cos[i] - t['cosine']) < 0.0015, (r['qid'], cos[i], t)
        kw = np.array(qs[qi]['kw'])
        got = [(ids[i], round(float(kw[i]), 3)) for i in np.argsort(-kw)[:3] if kw[i] > 0]
        want = [(t['id'], t['score']) for t in r['keyword_top'] if t['score'] > 0]
        assert got == want, (r['qid'], got, want)
    sets.append(dict(key=sk, title=d['title'], passages=[dict(id=i, head=h, text=t, v=v) for i, h, t, v in zip(ids, heads, P, vec(E))], questions=qs))
q7 = [q for q in sets[1]['questions'] if q['id'] == 'Q7'][0]     # the recorded miss stays a miss: bank reconciliation second
c7 = np.array([p['v'] for p in sets[1]['passages']]) @ np.array(q7['v'])
assert [sets[1]['passages'][i]['id'] for i in np.argsort(-c7)[:2]] == ['F10', 'F5']

data = dict(model='all-MiniLM-L6-v2', st=sentence_transformers.__version__, made=datetime.date.today().isoformat(), dim=int(EB.shape[1]),
            bank=dict(recorded=4, sentences=BANK, v=vec(EB)), sets=sets, summary=res['summary'])
out = Path('../../06 Live Demos/data/s04.js')
out.write_text('DATA.s04 = ' + json.dumps(data, separators=(',', ':'), ensure_ascii=False) + ';\n', encoding='utf-8')
print('wrote', out, out.stat().st_size, 'bytes')
# a printout for the builder's report: how the extra sentences and questions came out
for i, s in enumerate(BANK):
    o = [j for j in np.argsort(-(EB @ EB[i])) if j != i][:2]
    print(f'{s}  ->  ' + ' | '.join(f'{BANK[j]} ({float(EB[i] @ EB[j]):.2f})' for j in o))
for S in sets:
    P = np.array([p['v'] for p in S['passages']])
    for q in S['questions']:
        c = P @ np.array(q['v']); o = np.argsort(-c)[:3]; kw = np.array(q['kw']); ko = [i for i in np.argsort(-kw)[:3] if kw[i] > 0]
        print(S['key'], q['id'] or 'extra', q['text'][:60], '| meaning:', ', '.join(f"{S['passages'][i]['head']} {c[i]:.2f}" for i in o), '| words:', ', '.join(f"{S['passages'][i]['head']} {kw[i]:.2f}" for i in ko) or 'none')
