"""Data for the Session 6 live demos: the recorded task, the recorded replies (copied word for word) and the course's own scorecard.
Nothing here is written by hand except labels; every reply is read from the recorded files. Run from the Build folder."""
import ast, json, re
from pathlib import Path

R = Path('demo_runs/s06')
task = (R / 'prompts/comparison_task.txt').read_text().strip()
claude = (R / 'prompts/claude_reply_verbatim.txt').read_text().strip()
q = json.load(open(R / 'qwen_runs.json'))
md = Path('demo_runs/s06_comparison_runs.md').read_text()
assert q['model'] == 'Qwen/Qwen2.5-1.5B-Instruct' and len(q['runs']) == 3
assert claude in md and '6 November 2026' in md
for r in q['runs']:                      # the record in the .md file and the raw .json must agree word for word
    assert r['reply'].strip() in md, r['setting']
gpt2 = q['gpt2_base_greedy'].strip()
assert gpt2 in md

# the course's own scorecard, read from the slide figure (kit/diagrams_t06.py, figure x_t06_scorecard)
src = Path('kit/diagrams_t06.py').read_text()
body = src[src.index("@fig('x_t06_scorecard')"):]
rows = ast.literal_eval(re.search(r"rows = (\[.*?\]\)\])", body, re.S).group(1))
assert len(rows) == 5 and all(len(v) == 4 for _, v in rows)
assert [sum(v[j] for _, v in rows) for j in range(4)] == [5, 1, 1, 1]      # Claude 5 of 5; the small model 1 of 5 in each run

names = ['Greedy run (always the top token)', 'Sampled run 1 (temperature 0.7)', 'Sampled run 2 (temperature 0.7)']
assert [r['setting'] for r in q['runs']] == ['greedy', 'sampled temp 0.7 seed 1', 'sampled temp 0.7 seed 2']
replies = [dict(who='Claude', short='Claude (1 run)', how='Claude, in a fresh session with no hints. One run. Not ChatGPT or Gemini.', text=claude)]
for nm, r in zip(names, q['runs']):
    replies.append(dict(who='Qwen2.5-1.5B-Instruct', short='Qwen 1.5B, ' + nm.split(' (')[0].lower(),
                        how='Qwen2.5-1.5B-Instruct, a small open model run on a laptop. ' + nm + '.', text=r['reply'].strip()))
data = dict(date='6 November 2026', task=task, replies=replies,
            checks=[dict(name=n, marks=v) for n, v in rows],
            gpt2=gpt2, instruct=q['runs'][0]['reply'].strip())
out = Path('../../06 Live Demos/data/s06.js')
out.write_text('DATA.s06 = ' + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';\n')
print('wrote', out, out.stat().st_size, 'bytes')
