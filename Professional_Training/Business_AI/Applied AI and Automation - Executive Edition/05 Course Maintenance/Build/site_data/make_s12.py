"""Data for the Session 12 live demos: the twelve customer messages, their key, the lecturer's recorded keyword rule,
the recorded AI result (copied from demo_runs/s12_rule_vs_ai.md, never retyped as an answer) and the default figures
of the money slides. Run from the Build folder."""
import csv, json, re
from pathlib import Path

CASE = Path('../../03 Learner Materials/Practice Files/01 Case Company')
KEYS = Path('../../04 Facilitator Materials/Answer Keys')
QUEUE = {'payment': 'Finance', 'complaint': 'Customer Service', 'order': 'Sales desk', 'other': 'Sales desk'}

msgs = {r['id']: r for r in csv.DictReader(open(CASE / 'customer_messages.csv', newline=''))}
key = {r['id']: r for r in csv.DictReader(open(KEYS / 'customer_messages_key.csv', newline=''))}
assert len(msgs) == 40 and sorted(msgs) == sorted(key)

# ---- the recorded results, one row per message
md = Path('demo_runs/s12_rule_vs_ai.md').read_text()
rec = [[c.strip() for c in l.strip('|').split('|')] for l in md.splitlines() if re.match(r'\| M\d\d ', l)]
ids = [r[0] for r in rec]
assert ids == ['M01', 'M02', 'M03', 'M07', 'M10', 'M14', 'M15', 'M21', 'M26', 'M28', 'M32', 'M38']
assert 'AI 9 of 12 exact, 11 of 12 acceptable, 1 wrong with confidence (M14)' in md and 'rule 7 of 12 in the right queue' in md


def ai_state(s):
    return 'exact' if s == 'exact' else 'unsure' if s.startswith('UNSURE') else 'wrong' if s.startswith('wrong') else None


states = [ai_state(r[2]) for r in rec]
assert states.count('exact') == 9 and states.count('unsure') == 2 and states.count('wrong') == 1 and None not in states

# ---- the lecturer's recorded rule (v2 Session 6): payment words first, then complaint words, otherwise the Sales desk
RULE = [['Finance', ['paid', 'payment', 'MoMo']], ['Customer Service', ['late', 'delay']], ['Sales desk', []]]
assert 'a payment rule (paid, payment, MoMo: Finance) placed before the complaint rule (late, delay: Customer Service), otherwise Sales desk' in md


def route(text):   # the same test the page runs in JavaScript: a word counts wherever it appears, capitals ignored
    t = text.lower()
    for q, words in RULE:
        if any(w.lower() in t for w in words):
            return q
    return 'Sales desk'


right = [route(msgs[i]['text']) == QUEUE[key[i]['true_category']] for i in ids]
assert right == [r[1].startswith('right') for r in rec], 'the rule must reproduce the recorded right and wrong, message by message'
assert sum(right) == 7

twelve = [dict(id=i, text=msgs[i]['text'], category=key[i]['true_category'].capitalize(), queue=QUEUE[key[i]['true_category']],
               ai=st, ai_note=r[2]) for i, r, st in zip(ids, rec, states)]
# the other 28 messages of the same file, for the "new messages" test (text and right queue only; no sender column)
others = [dict(id=i, text=msgs[i]['text'], queue=QUEUE[key[i]['true_category']]) for i in msgs if i not in ids]
assert len(others) == 28

# ---- the money slides: recompute and compare with the recorded check (demo_runs/s12/teaching_numbers_output.txt)
out_txt = Path('demo_runs/s12/teaching_numbers_output.txt').read_text()
kettle = dict(charcoal=30000, electricity=10000, price=60000)
save = kettle['charcoal'] - kettle['electricity']
assert f"kettle net saving a month {save} " in out_txt and f"payback months {kettle['price'] / save}" in out_txt
ben, cost = 12 * kettle['charcoal'], kettle['price'] + 12 * kettle['electricity']
assert f'kettle first year benefits {ben} costs {cost} net {ben - cost} ' in out_txt and (ben - cost) / cost == 1.0
hours = dict(runs=4, today=90, new=10, review=20, rate=30000)
n, t0, t1, rv = hours['runs'], hours['today'], hours['new'], hours['review']
assert f'NVF minutes saved {n * (t0 - t1)} hours {round(n * (t0 - t1) / 60, 2)} | after review minutes {n * (t0 - t1 - rv)} hours {n * (t0 - t1 - rv) / 60}' in out_txt
assert (n * (t0 - t1), n * (t0 - t1 - rv)) == (320, 240)

data = dict(twelve=twelve, others=others, rule=RULE, kettle=kettle, hours=hours,
            ai_run='Claude, three fresh sessions, 4 November 2026; not ChatGPT or Gemini')
out = Path('../../06 Live Demos/data/s12.js')
out.write_text('DATA.s12 = ' + json.dumps(data, separators=(',', ':'), ensure_ascii=False) + ';\n')
print('wrote', out, out.stat().st_size, 'bytes')
