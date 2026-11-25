"""Data for the Session 0 live demos. Run from the Build folder:  python site_data/make_s00.py
1. A MADE-UP table of 12 houses (floor area, sale price in UGX millions), always the same (fixed seed).
   One of them is the house of the Session 0 slides: 100 square metres, sold for UGX 300 million.
2. The one-house worked example of the slides (weights 2 and 10, bias 30, price 300), with the slide's numbers asserted."""
import json
from pathlib import Path
import numpy as np

rng = np.random.default_rng(2026)
area = [100, 55, 70, 80, 90, 115, 125, 140, 150, 165, 180, 200]
houses = [[100, 300]]                                   # the slide's house
for a in area[1:]:
    price = 2.2 * a + 70 + rng.normal(0, 28)            # an invented pattern plus invented noise
    houses.append([a, int(round(price / 5) * 5)])
houses.sort()
x = np.array([h[0] for h in houses], float); y = np.array([h[1] for h in houses], float)
w, b = np.polyfit(x, y, 1)                               # the line with the smallest mean squared error (for the note on the page)
best = dict(weight=float(w), bias=float(b), mse=float(((y - (w * x + b)) ** 2).mean()), mae=float(np.abs(y - (w * x + b)).mean()))

# the slide's worked example: one house, one step of gradient descent on the floor-area weight
ex = dict(area=100, bedrooms=3, w_area=2.0, w_bed=10.0, bias=30.0, price=300.0, rate=0.00001)
pred = ex['w_area'] * ex['area'] + ex['w_bed'] * ex['bedrooms'] + ex['bias']
err = ex['price'] - pred
grad = -2 * ex['area'] * err
w1 = ex['w_area'] - ex['rate'] * grad
pred1 = w1 * ex['area'] + ex['w_bed'] * ex['bedrooms'] + ex['bias']
assert (pred, err, err * err, grad) == (260, 40, 1600, -8000)            # as on the slides
assert abs(w1 - 2.08) < 1e-9 and abs(pred1 - 268) < 1e-9 and abs((ex['price'] - pred1) ** 2 - 1024) < 1e-6
# the slide's errors of 40 and 20: MAE 30, MSE 1,000
assert (abs(40) + abs(20)) / 2 == 30 and (40 * 40 + 20 * 20) / 2 == 1000

data = dict(houses=houses, best=best, example=ex)
out = Path('../../06 Live Demos/data/s00.js')
out.write_text('DATA.s00 = ' + json.dumps(data, separators=(',', ':')) + ';\n')
print('wrote', out, out.stat().st_size, 'bytes'); print(houses); print(best)
