"""Data for the Session 13 live demos: the two 1 to 5 scales, the levels and the eight typical AI risks of
Templates/Risk Register.xlsx, the car examples of the slides, and the contract terms of the OrbitDesk proposal.
Run from the Build folder."""
import json, re, runpy
from pathlib import Path
import openpyxl

S = runpy.run_path('content/s13.py')['SESSION']
wb = openpyxl.load_workbook('../../03 Learner Materials/Templates/Risk Register.xlsx')
sc, reg = wb['Scale'], wb['Register']

likelihood = [sc.cell(r, 2).value for r in range(4, 9)]
impact = [sc.cell(r, 3).value for r in range(4, 9)]
assert [sc.cell(r, 1).value for r in range(4, 9)] == [1, 2, 3, 4, 5]
assert likelihood[0].startswith('Rare') and likelihood[4].startswith('Almost certain') and impact[0].startswith('Small') and impact[4].startswith('Severe')
levels = {sc.cell(r, 1).value: sc.cell(r, 2).value for r in range(11, 14)}
assert levels['High'].startswith('Score 15 to 25') and levels['Medium'].startswith('Score 8 to 14') and levels['Low'].startswith('Score 1 to 7')

# the eight grey rows of the template, with the short names used on the slide
slide = next(s for s in S['slides'] if s.get('visual', {}).get('kind') == 't13_riskgrid' and len(s['visual']['risks']) == 8)['visual']['risks']
risks = []
for k, sr in enumerate(slide):
    r = 4 + k
    assert reg.cell(r, 1).value == sr['n'] and (reg.cell(r, 5).value, reg.cell(r, 6).value) == (sr['l'], sr['i']), sr
    risks.append(dict(n=sr['n'], name=sr['name'], l=sr['l'], i=sr['i'], cause=reg.cell(r, 3).value, owner=reg.cell(r, 9).value,
                      control=reg.cell(r, 10).value, residual=reg.cell(r, 11).value))
level = lambda s: 'High' if s >= 15 else 'Medium' if s >= 8 else 'Low'
assert sum(level(r['l'] * r['i']) == 'High' for r in risks) == 3 and sum(level(r['l'] * r['i']) == 'Medium' for r in risks) == 5

# the car examples of the slides
car_slide = next(s for s in S['slides'] if s.get('visual', {}).get('kind') == 't13_riskgrid' and len(s['visual']['risks']) == 2)['visual']['risks']
car = [dict(n=c['n'], name=c['name'], l=c['l'], i=c['i']) for c in car_slide]
assert [(c['name'], c['l'], c['i']) for c in car] == [('Flat tyre', 4, 2), ('Car stolen', 1, 5)]
car[0].update(control='A spare tyre in the boot', residual_i=1)
assert any(row[0] == 'Flat tyre' and row[5] == 'A spare tyre in the boot' and row[6] == '4 × 1 = 4, Low' for s in S['slides'] if s['kind'] == 'table' for row in s['rows'])

# the contract terms, read from the proposal itself
prop = Path('../../03 Learner Materials/Practice Files/01 Case Company/vendor_proposal_orbitdesk.txt').read_text()
fee = int(re.search(r'Platform fee: USD ([\d,]+) a month', prop).group(1).replace(',', ''))
per_action = float(re.search(r'USD ([\d.]+) an action, with no monthly cap', prop).group(1))
months = int(re.search(r'The initial term is (\d+) months', prop).group(1))
assert (fee, per_action, months) == (2400, 0.40, 36) and 'Set-up and onboarding are included' in prop
assert fee * months == 86400 and round(1000 * per_action) == 400
phone = dict(months=24, fee=100000)   # the everyday example of the slide: 0 + 24 x UGX 100,000
assert any('24 × 100,000 = 2,400,000' in p for s in S['slides'] for p in s.get('points', []))

data = dict(likelihood=likelihood, impact=impact, levels=levels, risks=risks, car=car,
            contract=dict(fee=fee, months=months, per_action=per_action, loop_actions=1000), phone=phone)
out = Path('../../06 Live Demos/data/s13.js')
out.write_text('DATA.s13 = ' + json.dumps(data, separators=(',', ':'), ensure_ascii=False) + ';\n')
print('wrote', out, out.stat().st_size, 'bytes')
