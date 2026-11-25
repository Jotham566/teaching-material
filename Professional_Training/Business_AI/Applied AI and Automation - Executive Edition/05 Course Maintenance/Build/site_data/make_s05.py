"""Data for the Session 5 live demos (language models).
Run from the Build folder with the python that has transformers and torch:   <mlenv>/bin/python site_data/make_s05.py
Model: GPT-2 small (Hugging Face 'gpt2'), the same weights as demo_runs/s05/run_s05.py, logits_s05.py and bank_run.py. One deterministic pass, no sampling.
1. tokens: ten sentences cut by the real GPT-2 tokenizer (the five recorded on 6 November 2026 must give the recorded ids).
2. next: for eight prompts, the raw scores (logits) of the 100 most likely next tokens, and, for each temperature from 0.1 to 2.0,
   the exact weight of ALL the other tokens together, so the page can draw an honest "all other tokens" bar and draw samples at any of those temperatures.
   Stored per prompt: z = score minus the top score (so the top token is 0); rest[T] = ln of the sum over the other tokens of e^(z / T).
3. bank: cosine similarity of the 768 numbers of the last token " bank" after every block 0 to 12, the same method as bank_run.py
   (which kept only blocks 0, 6 and 12; those three must match bank_results.json)."""
import json, datetime
from pathlib import Path
import numpy as np
import torch, transformers
from transformers import AutoTokenizer, AutoModelForCausalLM

tok = AutoTokenizer.from_pretrained('gpt2')
model = AutoModelForCausalLM.from_pretrained('gpt2', output_hidden_states=True).eval()
REC = json.load(open('demo_runs/s05/results.json'))
LOG = json.load(open('demo_runs/s05/logits_run_2026-11-11.json'))

# ---------------- 1. tokens
SENTS = [t['text'] for t in REC['tokens']] + [
    'Thank you for your support.',
    'Please pay the invoice within thirty days.',
    'The customer was angry because the delivery was late.',
    'Our depot in Jinja opens at 8:00 am.',
    'Webale nnyo, tujja kusasula enkya.',
]
tokens = []
for s in SENTS:
    ids = tok(s)['input_ids']
    tokens.append(dict(text=s, pieces=[tok.decode([i]) for i in ids], ids=ids, n_words=len(s.split())))
for got, want in zip(tokens, REC['tokens']):
    assert got['ids'] == want['ids'] and got['pieces'] == want['pieces'] and got['n_words'] == want['n_words'], want['text']
assert (tokens[0]['n_words'], len(tokens[0]['ids'])) == (8, 11)      # the Mbale sentence on the slide: 8 words, 11 tokens

# ---------------- 2. next token scores and temperature
PROMPTS = ['Thank you for your', 'Please pay the invoice within thirty', 'The customer was angry because the delivery was',
           'The capital of Uganda is', 'Nile Valley Foods is a food distributor based in',
           'Dear customer, we are sorry for the', 'The meeting will start at', 'Once upon a time there was a']
TEMPS = [round(0.1 * k, 1) for k in range(1, 21)]
KEEP = 100
nxt = []
for p in PROMPTS:
    ids = tok(p, return_tensors='pt')
    with torch.no_grad():
        z = model(**ids).logits[0, -1].double().numpy()
    order = np.argsort(-z)
    top, rest_ids = order[:KEEP], order[KEEP:]
    zz = z - z[top[0]]
    rest = {}
    for T in TEMPS:
        a = zz[rest_ids] / T
        rest[f'{T:.1f}'] = round(float(a.max() + np.log(np.exp(a - a.max()).sum())), 4)
    prob = np.exp(z - z.max()); prob /= prob.sum()
    nxt.append(dict(prompt=p, n_tokens=int(ids['input_ids'].shape[1]), top=[dict(t=tok.decode([int(i)]), logit=round(float(z[i]), 3), z=round(float(zz[i]), 4)) for i in top],
                    rest=rest, p1=[round(float(prob[i]), 5) for i in top[:10]], vocab=int(z.shape[0])))
    print(p, '|', ', '.join(f"{tok.decode([int(i)])!r} {100 * prob[i]:.1f}%" for i in top[:5]), '| outside the stored', KEEP, f'{100 * (1 - prob[top].sum()):.1f}%')
# checks against the recorded runs: logits_run_2026-11-11.json (raw scores) and results.json (6 November 2026)
for r in LOG['runs']:
    g = [n for n in nxt if n['prompt'] == r['prompt']][0]
    for a, b in zip(g['top'], r['top10']):
        assert a['t'] == b['token'] and abs(a['logit'] - b['logit']) < 0.01, (r['prompt'], a, b)
    assert max(abs(a - b['prob']) for a, b in zip(g['p1'], r['top10'])) < 0.0002
for r in REC['next']:
    g = [n for n in nxt if n['prompt'] == r['prompt']][0]
    assert [a['t'] for a in g['top'][:10]] == [b[0] for b in r['top10']] and max(abs(a - b[1]) for a, b in zip(g['p1'], r['top10'])) < 0.0002, r['prompt']


def shares(g, T, n):          # what the page computes in the browser
    w = np.exp(np.array([t['z'] for t in g['top']]) / T); other = np.exp(g['rest'][f'{T:.1f}'])
    return (w / (w.sum() + other))[:n]


g = [n for n in nxt if n['prompt'] == REC['temp']['prompt']][0]
for st in REC['temp']['settings']:     # the temperature slide: 0.2, 1.0 and 1.8
    got = shares(g, st['T'], 8)
    assert max(abs(a - b[1]) for a, b in zip(got, st['top8'])) < 0.0005, (st['T'], got, st['top8'])
for n in nxt:
    del n['p1']

# ---------------- 3. the token " bank" after each block
BR = json.load(open('demo_runs/s05/bank_results.json'))
H = {}
for k, v in BR['sentences'].items():
    ids = tok(v['text'], return_tensors='pt')
    assert int(ids['input_ids'][0][-1]) == v['last_token_id'] == 3331
    with torch.no_grad():
        out = model(**ids)
    H[k] = [h[0, -1].numpy() for h in out.hidden_states]          # 13 vectors: the input to block 1, then after blocks 1 to 12
cos = lambda a, b: float(a @ b / np.linalg.norm(a) / np.linalg.norm(b))
pairs = {}
for pk, want in BR['cosine_of_bank'].items():
    a, b = pk.split('|')
    c = [round(cos(H[a][L], H[b][L]), 4) for L in range(13)]
    assert abs(c[0] - want['input']) < 0.0005 and abs(c[6] - want['after_block_6']) < 0.0005 and abs(c[12] - want['after_block_12']) < 0.0005, (pk, c, want)
    pairs[pk] = c
    print(pk, c)
bank = dict(sentences={k: v['text'] for k, v in BR['sentences'].items()}, token_id=3331, pairs=pairs)

data = dict(model='GPT-2 small (124M)', transformers=transformers.__version__, made=datetime.date.today().isoformat(),
            tokens=tokens, next=nxt, temps=TEMPS, keep=KEEP, bank=bank)
out = Path('../../06 Live Demos/data/s05.js')
out.write_text('DATA.s05 = ' + json.dumps(data, separators=(',', ':'), ensure_ascii=False) + ';\n', encoding='utf-8')
print('wrote', out, out.stat().st_size, 'bytes')
for t in tokens:
    print(t['n_words'], 'words', len(t['ids']), 'tokens', t['pieces'])
