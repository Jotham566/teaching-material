"""Data for the Session 3 live demo: the model's score and the true outcome for the 900 test invoices.
Rebuilds exactly the dataset and model of demo_runs/s03/s03_threshold.py (same seeds). Run from the Build folder."""
import json
from pathlib import Path
import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import make_pipeline
from sklearn.model_selection import train_test_split

rng = np.random.default_rng(2026)
N = 3000
amount = np.round(rng.lognormal(mean=13.0, sigma=0.7, size=N) / 1000) * 1000
years = np.round(rng.gamma(2.0, 2.0, size=N), 1)
late12 = rng.poisson(0.7, size=N)
days_since = rng.integers(1, 120, size=N)
momo = rng.integers(0, 2, size=N)
util = np.clip(rng.normal(0.55, 0.25, size=N), 0, 1.2)
z = -4.1 + 0.75 * late12 + 1.0 * (amount > 700000) + 1.5 * (util > 0.75) - 0.12 * years - 0.4 * momo + 0.012 * days_since
late = (rng.random(N) < 1 / (1 + np.exp(-z))).astype(int)
X = np.column_stack([amount, years, late12, days_since, momo, util])
Xtr, Xte, ytr, yte = train_test_split(X, late, test_size=0.3, random_state=42, stratify=late)
m = make_pipeline(StandardScaler(), LogisticRegression(max_iter=1000)).fit(Xtr, ytr)
score = m.predict_proba(Xte)[:, 1]
for t, want in ((0.5, (9, 6)), (0.2, (102, 35)), (0.05, (526, 78))):   # must match the recorded table
    p = score >= t
    assert (int(p.sum()), int((p & (yte == 1)).sum())) == want, (t, p.sum())
res = json.load(open('demo_runs/s03/results.json'))
data = dict(score=[float(s) for s in score], late=[int(v) for v in yte], chase=20000, miss=300000,
            deep_tree=res['deep_tree'], small_tree=res['small_tree'], depth_curve=res['depth_curve'], always_no=res['always_no'])
out = Path('../../06 Live Demos/data/s03.js')
out.write_text('DATA.s03 = ' + json.dumps(data, separators=(',', ':')) + ';\n')
print('wrote', out, out.stat().st_size, 'bytes')
