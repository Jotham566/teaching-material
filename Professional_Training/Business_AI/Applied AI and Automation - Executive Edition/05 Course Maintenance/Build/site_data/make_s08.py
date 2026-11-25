"""Data for the Session 8 live demos: the recorded weak and strong prompts and replies (Case Runs F1a, F1b) and the
recorded payroll task, key and ten runs. Every prompt and reply is copied word for word. Run from the Build folder."""
import json, re
from pathlib import Path

CR = Path('../Case Runs')
def request(name):
    t = (CR / 'prompts' / name).read_text()
    return t.split('=== THE REQUEST FROM THE MANAGER BEGINS ===')[1].split('=== THE REQUEST ENDS ===')[0].strip()
weak, strong = request('F1a_weak_brief.md'), request('F1b_strong_brief.md')
w_ins, w_data = weak.split('\n\nHere is the data:\n\n')
s_ins, s_data = strong.split('\n\nData:\n\n')
assert w_data == s_data and w_ins == 'Write the Monday sales email.'
# the strong prompt cut into its parts, as on the slide "The strong prompt had four of the five parts and no example"
segs = [('role', 'You are the sales analyst at Nile Valley Foods Ltd, a food distributor in Jinja, Uganda. '),
        ('task', 'Write the Monday sales email'),
        ('context', ' to the Sales Director, Sarah Namukasa'),
        ('task', '.'),
        ('format', ' Format: a subject line, a two-sentence summary, then a short table with one row per product (units and revenue for the latest week and the change from the week before, in percent), then at most three plain sentences saying what changed and one thing to check.'),
        ('constraints', ' Use only the figures below. Do not invent any number, cause or customer. If something cannot be explained from the data, say so.'),
        ('format', ' Currency is Ugandan shillings (UGX). Tone: brief, plain, no hype. Keep it under 150 words plus the table.')]
assert ''.join(t for _, t in segs) == s_ins                                   # all parts on = the recorded strong prompt
assert ''.join(t for k, t in segs if k == 'task') == w_ins                   # all parts off = the recorded weak prompt
fig = Path('kit/diagrams_t08.py').read_text()
for part in ('Role', 'Context', 'Examples', 'Format', 'Constraints'):
    assert "('%s', " % part in fig
example_line = 'None in this prompt. Add one finished email when the format matters.'
assert example_line in fig
weak_reply = (CR / 'runs/F1a_weak_brief_run1.md').read_text().strip()
strong_reply = (CR / 'runs/F1b_strong_brief_run1.md').read_text().strip()

# payroll: the task, the key (recomputed here and checked against the record) and the ten runs
md = Path('demo_runs/s08_prompting_runs.md').read_text()
P = Path('demo_runs/s08')
task = (P / 'prompts/P2_plain.txt').read_text().strip()
for bit in ('UGX 1,800,000 for 160 working hours', '12 hours of weekday overtime', '6 hours of Sunday work', '1 day of unpaid leave',
            '1.5 times', 'Sunday work at 2 times', 'divided by 22 working days', '5 percent of gross pay', 'adds 10 percent', 'UGX 150,000'):
    assert bit in task, bit
f = dict(salary=1800000, hours=160, ot_hours=12, ot_rate=1.5, sun_hours=6, sun_rate=2, leave_days=1, work_days=22,
         emp_pct=5, er_pct=10, advance=150000)
hourly = f['salary'] / f['hours']; ot = f['ot_hours'] * f['ot_rate'] * hourly; sun = f['sun_hours'] * f['sun_rate'] * hourly
leave = f['leave_days'] * f['salary'] / f['work_days']; gross = f['salary'] + ot + sun - leave
pen = gross * f['emp_pct'] / 100; net = gross - pen - f['advance']; er = gross * f['er_pct'] / 100
key = 'hourly 11,250; overtime 202,500; Sunday 135,000; leave 81,818.18; gross 2,055,681.82; employee pension 102,784.09; net 1,802,897.73 (UGX 1,802,898); employer pension 205,568.18; total cost 2,261,250.'
assert key in md
mine = 'hourly %s; overtime %s; Sunday %s; leave %s; gross %s; employee pension %s; net %s (UGX %s); employer pension %s; total cost %s.' % (
    f'{hourly:,.0f}', f'{ot:,.0f}', f'{sun:,.0f}', f'{leave:,.2f}', f'{gross:,.2f}', f'{pen:,.2f}', f'{net:,.2f}', f'{round(net):,}', f'{er:,.2f}', f'{gross + er:,.0f}')
assert mine == key, mine
runs = []
for line in md.splitlines():
    m = re.match(r'\| (Plain|Plain \+ re-add|Framed, no re-add|Framed \+ re-add) \| (\S+) \| (\d) \| (\S+) \| ([\d,]+) \| ([\d,]+) \| (.+?) \|$', line)
    if m:
        v, pf, n, rf, netpay, cost, res = m.groups()
        runs.append(dict(variant=v, run=int(n), net=netpay, cost=cost, right=res == 'right', note='' if res == 'right' else res,
                         prompt=(P / 'prompts' / pf).read_text().strip(), reply=(P / 'runs' / rf).read_text().strip()))
assert len(runs) == 10 and sum(r['right'] for r in runs) == 9
assert all((r['net'] == '1,802,898') == r['right'] for r in runs)
subs = {'Plain': 'facts and a question', 'Plain + re-add': 'plain, plus one re-add sentence',
        'Framed, no re-add': 'goal, rules, output; no re-add', 'Framed + re-add': 'framed, plus re-add sentence'}
for v, sub in subs.items():
    assert "('%s', '%s'" % (v, sub) in fig, v                                 # the variant names of the slide table
prompts = {}
for r in runs:
    prompts.setdefault(r['variant'], r.pop('prompt'))
    r.pop('prompt', None)
data = dict(email=dict(date='4 November 2026', segs=[list(x) for x in segs], data=s_data, example_line=example_line,
                       weak_reply=weak_reply, strong_reply=strong_reply),
            payroll=dict(date='6 November 2026', task=task, facts=f, key_net='1,802,898', key_cost='2,261,250',
                         runs=runs, subs=subs, prompts=prompts))
out = Path('../../06 Live Demos/data/s08.js')
out.write_text('DATA.s08 = ' + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';\n')
print('wrote', out, out.stat().st_size, 'bytes')
