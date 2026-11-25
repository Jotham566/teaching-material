"""Data for the Session 2 live demos. Run from the Build folder:  python site_data/make_s02.py
The 240 FICTIONAL expense claims of demo_runs/s02/expenses_fictional.csv, the recorded three-question tree and the
recorded cross-validation scores from demo_runs/s02/results_s02.json (run of 11 November 2026).
Checks that the nearest-neighbour method the page uses (the method of learn_run.py) gives the slide's five neighbours."""
import csv, json
from pathlib import Path
import numpy as np
from sklearn.tree import DecisionTreeClassifier
from sklearn.model_selection import RepeatedStratifiedKFold, cross_val_score

R = Path('demo_runs/s02')
rows = list(csv.DictReader(open(R / 'expenses_fictional.csv')))
res = json.load(open(R / 'results_s02.json'))
assert len(rows) == 240 and sum(r['outcome'] == 'queried' for r in rows) == 75

# nearest neighbours exactly as in learn_run.py: claims with a receipt; log10(amount) and days; each minus its mean, divided by its standard deviation
sub = [r for r in rows if r['receipt_attached'] == '1']
assert len(sub) == 163
F = np.array([[np.log10(int(r['amount_ugx'])), int(r['days_to_file'])] for r in sub])
mean, sd = F.mean(0), F.std(0)
q = (np.array([np.log10(450_000), 31]) - mean) / sd
dist = np.sqrt((((F - mean) / sd - q) ** 2).sum(1))
nn = np.argsort(dist)[:5]
ids = [sub[j]['claim_id'] for j in nn]
assert ids == ['E040', 'E178', 'E010', 'E071', 'E012'] == [n['id'] for n in res['knn_demo']['neighbours']], ids
assert [round(float(dist[j]), 2) for j in nn] == [0.39, 0.56, 0.78, 0.82, 0.84]
vote = [sub[j]['outcome'] for j in nn]
assert vote.count('paid') == 3 and vote.count('queried') == 2 and res['knn_demo']['vote'] == {'queried': 2, 'paid': 3}

# the tree at each depth: accuracy on the 240 claims it trained on and number of leaves (same model as learn_run.py),
# beside the recorded fair-test score (mean of 100 fold scores)
X = np.array([[int(r['amount_ugx']) / 1000, int(r['receipt_attached']), int(r['days_to_file'])] for r in rows])
y = np.array([r['outcome'] for r in rows])
cv = RepeatedStratifiedKFold(n_splits=5, n_repeats=20, random_state=0)
depths = []
for d in (1, 2, 3, 4, None):
    t = DecisionTreeClassifier(max_depth=d, random_state=0).fit(X, y)
    fair = float(cross_val_score(DecisionTreeClassifier(max_depth=d, random_state=0), X, y, cv=cv).mean())
    assert abs(fair - res['tree_cv'][str(d)][0]) < 1e-9, (d, fair)           # the page shows the recorded number
    depths.append(dict(depth=d, leaves=int(t.get_n_leaves()), train=float(t.score(X, y)), fair=res['tree_cv'][str(d)][0]))
assert abs(depths[2]['train'] - res['tree_train_acc']) < 1e-12 and depths[4]['train'] == res['deep_train_acc'] == 1.0
assert depths[2]['leaves'] == 7 and depths[4]['leaves'] == 33                # as on the slides
tree = res['tree']
assert tree['feature'] == 'receipt attached' and tree['left']['n'] == 77 and tree['right']['n'] == 163

data = dict(claims=[[r['claim_id'], int(r['amount_ugx']), int(r['receipt_attached']), int(r['days_to_file']), 1 if r['outcome'] == 'queried' else 0] for r in rows],
            slide=dict(amount=450000, days=31, k=5, ids=ids, dist=[float(dist[j]) for j in nn]),
            tree=tree, depths=depths, majority=res['majority_expense'], one_split=res['claims_one_split'],
            recorded='11 November 2026')
out = Path('../../06 Live Demos/data/s02.js')
out.write_text('DATA.s02 = ' + json.dumps(data, separators=(',', ':')) + ';\n')
print('wrote', out, out.stat().st_size, 'bytes'); print(depths)
