"""Session 5, the "bank" example: one token, one row in the embedding table, and a meaning set by the tokens before it.
Recorded run, 20 November 2026.  Run from Build/:  python demo_runs/s05/bank_run.py   (writes demo_runs/s05/bank_results.json)

GPT-2 small (transformers). Four invented sentences that end in " bank". For each we take the 768 numbers of the last token, " bank",
at three points: the input to block 1 (token row + position row), after block 6, and after block 12, and compare them with cosine similarity.
"""
import json
from pathlib import Path

import numpy as np
import torch
import transformers
from transformers import GPT2Model, GPT2Tokenizer

SENT = {'river_1': 'We had a picnic on the river bank', 'river_2': 'The boat drifted to the river bank',
        'money_1': 'The loan was approved by the bank', 'money_2': 'She paid the money into the bank'}
PAIRS = [('river_1', 'river_2'), ('money_1', 'money_2'), ('river_2', 'money_1'), ('river_1', 'money_1'), ('river_1', 'money_2'), ('river_2', 'money_2')]

tok = GPT2Tokenizer.from_pretrained('gpt2')
model = GPT2Model.from_pretrained('gpt2', output_hidden_states=True)
model.eval()
H, info = {}, {}
for k, s in SENT.items():
    ids = tok(s, return_tensors='pt')
    with torch.no_grad():
        out = model(**ids)
    H[k] = [h[0, -1].numpy() for h in out.hidden_states]
    info[k] = {'text': s, 'tokens': [tok.decode(i) for i in ids['input_ids'][0]], 'last_token_id': int(ids['input_ids'][0][-1])}


def cos(a, b):
    return float(a @ b / np.linalg.norm(a) / np.linalg.norm(b))


res = {'model': 'gpt2 (GPT-2 small, 124M parameters)', 'transformers': transformers.__version__, 'date': '2026-11-20', 'sentences': info,
       'cosine_of_bank': {f'{a}|{b}': {'input': round(cos(H[a][0], H[b][0]), 4), 'after_block_6': round(cos(H[a][6], H[b][6]), 4),
                                         'after_block_12': round(cos(H[a][12], H[b][12]), 4)} for a, b in PAIRS}}
Path(__file__).with_name('bank_results.json').write_text(json.dumps(res, indent=2))
for k, v in info.items():
    print(v['last_token_id'], v['tokens'])
for k, v in res['cosine_of_bank'].items():
    print(k, v)
