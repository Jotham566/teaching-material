"""Data for the Session 10 live demos: the ten handbook questions with the answer key, the recorded answers of the three
set-ups (copied word for word) and the course's recorded labelling; and the figures of the expected cost slide.
Run from the Build folder."""
import csv, json, re
from pathlib import Path

key = list(csv.DictReader(open('demo_runs/s09/handbook_questions_key.csv')))
assert [k['id'] for k in key] == ['Q%02d' % i for i in range(1, 11)]
setups = [dict(name='No handbook', date='6 November 2026', file='demo_runs/s09/runs/A_no_document_run1.md',
               how='The assistant got the ten questions and no handbook text.'),
          dict(name='Three retrieved clauses', date='6 November 2026', file='demo_runs/s09/runs/B_retrieved_passages_run1.md',
               how='For each question the assistant got the three closest handbook clauses (Session 9).'),
          dict(name='Whole handbook', date='4 November 2026', file='../Case Runs/runs/F2b_handbook_questions_run1.md',
               how='The assistant got the whole handbook with the questions.')]
for s in setups:
    text = Path(s.pop('file')).read_text().strip()
    parts = re.split(r'^(Q\d\d)\. ', text, flags=re.M)
    s['before'] = parts[0].strip()
    ans = {}
    for qid, body in zip(parts[1::2], parts[2::2]):
        ans[qid] = body.strip()
    assert list(ans) == [k['id'] for k in key], s['name']
    last = ans['Q10'].split('\n\n', 1)                      # a closing paragraph after the last answer is kept apart
    ans['Q10'] = last[0]
    s['after'] = last[1].strip() if len(last) > 1 else ''
    s['answers'] = [ans[k['id']] for k in key]
    rebuilt = (s['before'] + '\n\n' if s['before'] else '') + '\n'.join('%s. %s' % (k['id'], a) for k, a in zip(key, s['answers'])) + ('\n\n' + s['after'] if s['after'] else '')
    assert re.sub(r'\s+', ' ', rebuilt) == re.sub(r'\s+', ' ', text), s['name']     # nothing lost, nothing changed

# the recorded labelling (demo_runs/s10_scoring.md): no handbook 2 right (Q09, Q10) and 8 missed; the other two 10 right
md = Path('demo_runs/s10_scoring.md').read_text()
assert '| No handbook, A run 1 and 2 | 2 (Q09, Q10) | 8 | 0 |' in md
assert '| Three retrieved clauses, B run 1 and 2 | 10 | 0 | 0 |' in md and '| Whole handbook, F2b run 1 and 2 | 10 | 0 | 0 |' in md
setups[0]['labels'] = ['right' if k['id'] in ('Q09', 'Q10') else 'missed' for k in key]
setups[1]['labels'] = ['right'] * 10
setups[2]['labels'] = ['right'] * 10
assert [s['labels'].count('right') for s in setups] == [2, 10, 10]
cont = Path('content/s10.py').read_text()
assert 'Each answer is right, wrong, missed or invented' in cont
assert 'Two wrong totals in twelve, at UGX 600,000 each, cost UGX 100,000 a total on average' in cont
assert 2 / 12 * 600000 == 100000
questions = [dict(id=k['id'], q=k['question'], answerable=k['answerable'] == 'yes', key=k['exact_answer'], clause=k['clause']) for k in key]
data = dict(labels=['right', 'wrong', 'missed', 'invented'], questions=questions, setups=setups,
            cost=dict(wrong=2, total=12, one_error=600000))
out = Path('../../06 Live Demos/data/s10.js')
out.write_text('DATA.s10 = ' + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';\n')
print('wrote', out, out.stat().st_size, 'bytes')
