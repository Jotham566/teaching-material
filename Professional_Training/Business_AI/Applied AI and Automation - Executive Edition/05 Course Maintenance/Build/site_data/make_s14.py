"""Data for the Session 14 live demos: the real NVF invoice practice file (60 rows), the sender column of the customer
messages file (for the phone number count; the page shows the count and three example rows only), and the readiness
scorecard of Templates/Information Inventory.xlsx with its NVF example column.
The checks of demo_runs/s14/nvf_file_check.py are re-run here and must equal the recorded output. Run from the Build folder."""
import csv, json, math, re
from pathlib import Path
import pandas as pd
import openpyxl

CASE = Path('../../03 Learner Materials/Practice Files/01 Case Company')
recorded = Path('demo_runs/s14/nvf_file_check_output.txt').read_text()

# ---- the same checks as nvf_file_check.py
inv = pd.read_csv(CASE / 'supplier_invoices.csv')
calc = (inv.qty * inv.unit_price_ugx * (1 + inv.vat_pct / 100)).round()
wrong = inv[(calc - inv.total_ugx).abs() > 0.5]
no_po = inv[inv.po_number.isna()]
vat0 = inv[inv.vat_pct == 0]
dup = inv[inv.duplicated('invoice_id', keep=False)]
assert len(inv) == 60 and 'supplier_invoices.csv rows: 60' in recorded
assert list(wrong.invoice_id) == ['LL-2026-0449', 'PP-2026-0159', 'EM-2026-0250', 'PP-2026-0174']
assert f'missing PO number: {len(no_po)} {list(no_po.invoice_id)}' in recorded and len(no_po) == 2
assert f'rows with VAT 0 percent: {len(vat0)} {list(vat0.invoice_id)}' in recorded and len(vat0) == 1
assert f'rows sharing an invoice_id: {len(dup)} {list(dup.invoice_id.unique())}' in recorded and dup.invoice_id.nunique() == 1
for _, r in wrong.iterrows():
    assert re.search(rf"{r.invoice_id}\s+{r.vat_pct}\s+{r.total_ugx}\s", recorded), r.invoice_id
faults = len(wrong) + len(no_po) + len(vat0) + dup.invoice_id.nunique()
assert (len(wrong), len(no_po), len(vat0), dup.invoice_id.nunique(), faults) == (4, 2, 1, 1, 8)

# ---- the rows for the page, and the page's own arithmetic (JavaScript Math.round) checked against pandas
rows = list(csv.DictReader(open(CASE / 'supplier_invoices.csv', newline='')))
table = [[r['invoice_id'], r['date'], r['supplier'], r['description'], int(r['qty']), int(r['unit_price_ugx']), int(r['vat_pct']), int(r['total_ugx']), r['po_number']] for r in rows]
js_wrong = [t[0] for t in table if abs(math.floor(t[4] * t[5] * (1 + t[6] / 100) + 0.5) - t[7]) > 0.5]
assert js_wrong == list(wrong.invoice_id)
assert [t[0] for t in table if t[8] == ''] == list(no_po.invoice_id)
assert round(100 * (60 - 2) / 60, 1) == 96.7 and round(100 * inv.invoice_id.nunique() / 60, 1) == 98.3

# ---- customer messages: sender cells holding a phone number
msg = pd.read_csv(CASE / 'customer_messages.csv')
PHONE = r'\(0\d{3} \d{3} \d{3}\)'
ph = msg.sender.str.contains(PHONE, regex=True)
assert len(msg) == 40 and int(ph.sum()) == 32 and 'sender cells holding a phone number (personal data): 32' in recorded
senders = list(msg.sender)

# ---- weekly sales: counts only
sal = pd.read_csv(CASE / 'weekly_sales.csv')
sales = dict(rows=len(sal), first=sal.week_start.min(), last=sal.week_start.max(), columns=list(sal.columns))
assert f"weekly_sales.csv rows: {sales['rows']} from {sales['first']} to {sales['last']}" in recorded and sales['rows'] == 360

# ---- the readiness scorecard and its NVF example column
ws = openpyxl.load_workbook('../../03 Learner Materials/Templates/Information Inventory.xlsx')['Readiness scorecard']
head = [ws.cell(3, c).value for c in range(1, 6)]
assert head == ['Area', 'Green when', 'Red when', 'NVF example rating', 'NVF example reason'], head
areas = [dict(area=ws.cell(r, 1).value, green=ws.cell(r, 2).value, red=ws.cell(r, 3).value, nvf=ws.cell(r, 4).value, nvf_why=ws.cell(r, 5).value) for r in range(4, 10)]
assert [a['area'] for a in areas] == ['Inventory', 'Readable', 'Complete and unique', 'Metadata', 'Rights', 'Current']
pts = {'Green': 2, 'Amber': 1, 'Red': 0}
total = sum(pts[a['nvf']] for a in areas)
assert total == 6 and ws['D10'].value == '6 of 12' and next(a for a in areas if a['area'] == 'Rights')['nvf'] == 'Red'

data = dict(columns=list(rows[0].keys()), invoices=table, senders=senders, phone_pattern=PHONE, sales=sales, areas=areas,
            recorded=dict(rows=60, wrong_total=4, missing_po=2, vat_zero=1, duplicate=1, faults=8, phones=32, messages=40, date='6 November 2026'))
out = Path('../../06 Live Demos/data/s14.js')
out.write_text('DATA.s14 = ' + json.dumps(data, separators=(',', ':'), ensure_ascii=False) + ';\n')
print('wrote', out, out.stat().st_size, 'bytes')
