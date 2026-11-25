"""Writes learning-lab/courses/exec-ai/course.js from the session sources (content/sNN.py, kit/chain.py), so the learning tool
uses the same question, outcomes, terms, self-check questions and key points as the slides. Run from the Build folder."""
import importlib, json, sys
from pathlib import Path
sys.path.insert(0, '.'); sys.path.insert(0, 'kit')
import chain
OUT = Path('../../../../learning-lab/courses/exec-ai/course.js')
sessions = []
S = {n: importlib.import_module('content.s%02d' % n).SESSION for n in range(15)}
for n in range(15):
    s = S[n]; f = s['facilitator']
    check = [list(q) for q in f.get('questions', [])]
    if n + 1 in S:                                   # the next session's recall questions are about this session
        for q in S[n + 1].get('recall', []):
            if list(q) not in check:
                check.append(list(q))
    c = chain.CHAIN.get(n, {})
    sessions.append(dict(n=n, title=s['title'], short=chain.SHORT[n], question=s['question'], outcomes=s['outcomes'],
                         words=[list(w) for w in s['words']], check=check, myths=[list(m) for m in f.get('misconceptions', [])],
                         takeaway=f.get('takeaway') or [], keep=s['keep'],
                         builds=[[k, t] for k, t in c.get('on', [])], adds=c.get('adds', ''), leads=c.get('leads', '')))
course = dict(id='exec-ai', title='Applied AI and Automation', edition='Executive Edition',
              blurb='How AI works and how to put it to work, for managers and executives. No coding and no mathematics background needed.',
              parts=[dict(title='The map', sessions=[0]), dict(title='How AI works', sessions=list(range(1, 12))), dict(title='Putting it to work', sessions=[12, 13, 14])],
              sessions=sessions)
OUT.write_text('COURSES.register(' + json.dumps(course, ensure_ascii=False, separators=(',', ':')) + ');\n')
print('wrote', OUT.resolve(), OUT.stat().st_size, 'bytes;', sum(len(x['check']) for x in sessions), 'self-check questions')
