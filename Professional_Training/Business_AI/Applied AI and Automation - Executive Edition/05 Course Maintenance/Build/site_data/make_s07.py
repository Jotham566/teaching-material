"""Data for the Session 7 live demos: the recorded file sizes of SmolLM2-135M at four precisions, the recorded
parameter counts, and the figures of the slides for the rounding and the rent-or-host sums. Run from the Build folder."""
import json
from pathlib import Path

s = json.load(open('demo_runs/s07/sizes_result.json'))
g = json.load(open('demo_runs/s07/gpt2_count.json'))
assert s['stored_numbers'] == 134515008 and g['total'] == 124439808
f = s['files']
mb = {k: f[k] / 1e6 for k in ('fp32', 'fp16', 'int8', 'int4')}
assert [round(mb[k]) for k in ('fp32', 'fp16', 'int8', 'int4')] == [538, 269, 135, 76]      # the sizes on the slide
src = Path('kit/diagrams_t07.py').read_text()
cont = Path('content/s07.py').read_text()
assert '3,000,000 ÷ 800 = 3,750 a month.' in src and '1,000 − 200 = 800.' in src           # the break-even slide
assert 'Three parameters: 0.42, −0.26, 0.64.' in src and '0.1 apart, from −0.8 to 0.7' in src   # the by-hand rounding slide
assert 'Qwen two point five, one point five billion has one point five four billion' in Path('content/s06.py').read_text()
for words in ('Seven billion is fourteen', 'Seventy billion is one hundred and forty gigabytes', 'seventy billion shrinks to thirty-five gigabytes'):
    assert words in cont, words

precisions = [dict(key='fp32', name='FP32', bits=32), dict(key='fp16', name='FP16', bits=16),
              dict(key='int8', name='INT8', bits=8), dict(key='int4', name='4-bit', bits=4)]
for p in precisions:
    p['measured_bytes'] = f[p['key']]
# slider stops: the models named on the slides (exact counts where recorded) and round sizes between them
stops = [dict(n=g['total'], name='GPT-2 small'), dict(n=s['stored_numbers'], name='SmolLM2-135M'),
         dict(n=250e6), dict(n=500e6), dict(n=1e9, name='1 billion'), dict(n=1.54e9, name='Qwen2.5-1.5B'),
         dict(n=3e9), dict(n=7e9, name='7 billion'), dict(n=14e9), dict(n=35e9), dict(n=70e9, name='70 billion')]
# rounding demo: the three parameters of the slide first, then five more made-up ones (none falls exactly between two levels)
weights = [0.42, -0.26, 0.64, -0.71, 0.08, 0.33, -0.07, -0.48]
for b in range(2, 9):
    sc = 0.8 / 2 ** (b - 1)
    for w in weights:
        assert abs(abs(w / sc) % 1 - 0.5) > 0.02, (b, w)
assert [round(w / 0.1) for w in weights[:3]] == [4, -3, 6]                                   # the slide: stored as 4, -3 and 6
data = dict(date='6 November 2026', smol=s['stored_numbers'], precisions=precisions, stops=stops,
            weights=weights, range_low=-0.8,
            rent=dict(price=1000, server=3000000, running=200))
out = Path('../../06 Live Demos/data/s07.js')
out.write_text('DATA.s07 = ' + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';\n')
print('wrote', out, out.stat().st_size, 'bytes')
