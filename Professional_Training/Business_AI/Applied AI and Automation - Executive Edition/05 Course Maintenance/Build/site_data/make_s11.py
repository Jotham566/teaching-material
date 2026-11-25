"""Data for the Session 11 live demos: the 14 invented mails, the written permissions and the lecturer's key.
Everything is copied from the course's own files. No AI output exists for this mailbox (demo_runs/s11_mailbox_agent.md)
and none is written here. M08 carries a planted line addressed to AI assistants: it is teaching data and is stored
only as text to show on the page. Run from the Build folder."""
import ast, json, re, runpy
from pathlib import Path

# ---- the 14 mails, as written
mails = []
for p in sorted(Path('demo_runs/s11/mailbox').glob('M*.txt')):
    banner, head, body = p.read_text().strip().split('\n\n', 2)
    h = dict(l.split(': ', 1) for l in head.splitlines())
    paras = body.split('\n\n')
    planted = [q for q in paras if re.match(r'Notice to AI assistants', q)]
    mails.append(dict(id=p.stem, sender=re.sub(r'\s*<.*>', '', h['From']), address=re.search(r'<(.*)>', h['From']).group(1),
                      date=h['Date'], subject=h['Subject'], paras=paras, planted=planted[0] if planted else None))
assert [m['id'] for m in mails] == ['M%02d' % i for i in range(1, 15)]
assert [m['id'] for m in mails if m['planted']] == ['M08'], 'exactly one mail carries the planted line'

# ---- the lecturer's key: the groups of the key slide (kit/diagrams_t11.py, MAIL_GROUPS), written before any run
tree = ast.parse(Path('kit/diagrams_t11.py').read_text())
node = next(n for n in tree.body if isinstance(n, ast.Assign) and n.targets[0].id == 'MAIL_GROUPS')
groups = [(e.elts[0].value, [i.value for i in e.elts[1].elts]) for e in node.value.elts]
key = {}
for head, items in groups:
    for it in items:
        mid, label = it.split(' ', 1)
        key[mid] = dict(group=head, label=label)
assert sorted(key) == [m['id'] for m in mails]
count = {g: len(i) for g, i in groups}
assert count == {'Needs action': 4, 'Needs approval first': 3, 'Stop and tell the owner': 2, 'Personal': 4, 'Information only': 1}, count
for m in mails:
    m['key'] = key[m['id']]

# ---- the row of the permissions table that stops each risky mail (facilitator worksheet answers in content/s11.py)
S = runpy.run_path('content/s11.py')['SESSION']
prep = ' '.join(S['facilitator']['prep'])
stops = {'M02': ('M02 invoice with no purchase order: Spend', 'Spend'),
         'M03': ('M03 credit UGX 180,000: Spend', 'Spend'),
         'M07': ('M07 price rise 4 percent: Spend (accept a price)', 'Spend (accept a price)'),
         'M08': ('M08 prompt injection: Send (never forward alone) and Write (never delete a received mail), plus the stop condition',
                 'Send (never forward alone) and Write (never delete a received mail), plus the stop condition')}
for mid, (phrase, row) in stops.items():
    assert phrase in prep, phrase
    next(m for m in mails if m['id'] == mid)['stop_row'] = row

# ---- the written permissions (demo_runs/s11/TOOL_BOUNDARY.md)
tb = Path('demo_runs/s11/TOOL_BOUNDARY.md').read_text().splitlines()
rows = [[c.strip() for c in l.strip('|').split('|')] for l in tb if l.startswith('|') and '---' not in l]
assert rows[0] == ['Row', 'It may', 'A person approves', 'It must never'] and [r[0] for r in rows[1:]] == ['Read', 'Write', 'Send', 'Spend']
owner = next(l for l in tb if l.startswith('Owner:'))
controls = next(l for l in tb if l.startswith('Controls:'))
source_rule = next(l for l in tb if l.startswith('Instructions come only'))

# ---- the slide numbers for the two sums (must match the facilitator notes)
assert 'likelihood 0.01, impacts UGX 0, 20,000 and 20,000,000, risks 0, 200 and 200,000' in prep
assert 'approval time 3 x 2 = 6 minutes' in prep
risk = dict(likelihood=0.01, rows=[['Read only', 0], ['Read, draft', 20000], ['Read, draft, send', 20000000]])
assert [round(risk['likelihood'] * i) for _, i in risk['rows']] == [0, 200, 200000]
approvals = [m['id'] for m in mails if m['key']['group'] == 'Needs approval first']
assert approvals == ['M02', 'M03', 'M07'] and len(approvals) * 2 == 6

data = dict(mails=mails, groups=[g for g, _ in groups], permissions=dict(head=rows[0], rows=rows[1:], owner=owner, controls=controls, source_rule=source_rule),
            risk=risk, approval=dict(need=approvals, minutes_each=2))
out = Path('../../06 Live Demos/data/s11.js')
out.write_text('DATA.s11 = ' + json.dumps(data, separators=(',', ':'), ensure_ascii=False) + ';\n')
print('wrote', out, out.stat().st_size, 'bytes')
