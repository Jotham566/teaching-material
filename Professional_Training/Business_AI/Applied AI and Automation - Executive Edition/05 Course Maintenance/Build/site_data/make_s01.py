"""Data for the Session 1 live demos. Run from the Build folder:  python site_data/make_s01.py
The 1,797 handwritten digits that ship inside scikit-learn (8 x 8, ink 0 to 16), with exactly the split of
demo_runs/s01/digits_run.py (test_size=0.25, random_state=0, stratified: 1,347 train, 450 test), plus the recorded
results of 5 November 2026 so the page can show them beside a fresh live run."""
import json
from pathlib import Path
import numpy as np
from sklearn.datasets import load_digits
from sklearn.model_selection import train_test_split

d = load_digits()
X, y = d.data.astype(int), d.target
Xtr, Xte, ytr, yte, itr, ite = train_test_split(X, y, np.arange(len(y)), test_size=0.25, random_state=0, stratify=y)
assert X.shape == (1797, 64) and len(itr) == 1347 and len(ite) == 450 and X.min() == 0 and X.max() == 16
rec = np.load('demo_runs/s01/results_s01.npz')
res = json.load(open('demo_runs/s01/results_s01.json'))
assert (rec['ite'] == ite).all() and (rec['yte'] == yte).all(), 'the split must be the recorded one'
pick = int(np.where(yte == 3)[0][0]); img_i = int(ite[pick])
assert img_i == 918 == int(rec['img_i']) and y[918] == 3
three = d.images[918].astype(int)
assert three[0].tolist() == [0, 0, 9, 16, 10, 1, 0, 0] and three[7].tolist() == [0, 0, 10, 16, 15, 5, 0, 0]   # as printed on the slide
assert abs(res['acc'] - 436 / 450) < 1e-12 and len(res['wrong']) == 14
assert [int(yte[i]) for i in range(12)] == [2, 0, 4, 9, 4, 1, 2, 4, 6, 7, 9, 1]

B36 = '0123456789abcdefg'                                   # one character per pixel: 0..16
data = dict(px=''.join(B36[v] for v in X.ravel()), y=''.join(str(v) for v in y),
            train=[int(i) for i in itr], test=[int(i) for i in ite], three=918,
            recorded=dict(date='5 November 2026', curve=res['curve'], acc=res['acc'], acc_train=res['acc_train'], right=436, wrong=14,
                          n_par=res['n_par'], shift=res['shift'], seeds=res['seeds'], proba3=[float(v) for v in rec['proba']]))
out = Path('../../06 Live Demos/data/s01.js')
out.write_text('DATA.s01 = ' + json.dumps(data, separators=(',', ':')) + ';\n')
print('wrote', out, out.stat().st_size, 'bytes')
