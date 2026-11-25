"""Session 4, the "bank" example: one word, two meanings. Recorded run, 20 November 2026.

Run from Build/:  python demo_runs/s04/bank_run.py     (writes demo_runs/s04/bank_results.json)
Model: all-MiniLM-L6-v2 (sentence-transformers), the same model as s04_run.py. Every vector is set to length 1, so cosine = dot product.
The four sentences are invented. Two contain the word "bank" with different meanings; two say something close to each without the word.
"""
import json
from pathlib import Path

from sentence_transformers import SentenceTransformer
import sentence_transformers

SENT = {'river_bank': 'We had a picnic on the river bank.',
        'money_bank': 'The bank approved my loan.',
        'river_other': 'We ate lunch on the grass beside the water.',
        'money_other': 'I borrowed money from a lender.'}
PAIRS = [('river_bank', 'money_bank'), ('river_bank', 'river_other'), ('money_bank', 'money_other'), ('river_other', 'money_other')]

model = SentenceTransformer('all-MiniLM-L6-v2')
keys = list(SENT)
E = model.encode([SENT[k] for k in keys], normalize_embeddings=True)
vec = dict(zip(keys, E))
out = {'model': 'all-MiniLM-L6-v2', 'sentence_transformers': sentence_transformers.__version__, 'date': '2026-11-20',
       'sentences': SENT, 'cosine': {f'{a}|{b}': round(float(vec[a] @ vec[b]), 4) for a, b in PAIRS}}
Path(__file__).with_name('bank_results.json').write_text(json.dumps(out, indent=2))
for k, v in out['cosine'].items():
    a, b = k.split('|')
    print(f'{v:.2f}  {SENT[a]}  |  {SENT[b]}')
