"""Parent-shareable calendar for the DA track for schools: dates, times and places only (no topics).

Run from build/ (needs reportlab):
  python3 make_school_da_calendar.py
Writes ../Camp_Files/DA/Calendars/KLAi_DA_Schools_Study_Calendar_from_7_Dec_2026.pdf and a data file that
make_master_timetable.py reads for the clash check. The schedule is fixed below; edit the lists and rerun
make_master_timetable.py afterwards to confirm nothing overlaps.

Schedule agreed with the owner:
  - 7 to 21 December: in person on Mondays and Wednesdays, 9:00 am to 3:00 pm (class, then practicals).
    Only two days a week fit; see the note above INPERSON.
  - 23 December to 3 January: break.
  - From Monday 4 January: labs online on Mondays and Thursdays, 4:30 to 6:30 pm.
  - Wednesdays from 6 January: at the Hub, 9:00 am to 3:00 pm; final demo day Wednesday 27 January, 9:00 am to 3:00 pm.
    Weekday mornings only, because the parent must collect the learners at 3 pm.
"""
import datetime as dt, json
from pathlib import Path
from reportlab.lib.colors import HexColor, white
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import mm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import Image, Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle

CAMP = Path(__file__).resolve().parents[1]
HERE = CAMP / 'build'
FONTS = CAMP / 'brand' / 'fonts'
for name, f in [('Lato', 'Lato-Regular.ttf'), ('LatoB', 'Lato-Bold.ttf'), ('LatoBlack', 'Lato-Black.ttf')]:
    pdfmetrics.registerFont(TTFont(name, str(FONTS / f)))
LOGO = CAMP / 'brand' / 'logos' / 'klai_logo_on_black_cropped.png'
INK = HexColor('#111111'); MUTE = HexColor('#666666'); HAIR = HexColor('#CFCFCF'); GOLD = HexColor('#E0BE36'); PANEL = HexColor('#F4F4F4')
VENUE = 'The National ICT Innovation Hub, Nakawa'
TRACK = 'DA Schools'
FILE_STEM = 'KLAi_DA_Schools_Study_Calendar_from_7_Dec_2026'

# (date, start, end, where) where: person | online | hub | demo
# Parents' request: class from 9:00 am, supervised practicals until pickup at 3:00 pm. The whole 9:00 to 3:00 block
# is checked as one booking. Mondays and Wednesdays only: the Mon/Wed 10:00 to 1:30 trainings have been moved, and
# Fridays clash with the ML labs at 2:00 pm on 11 and 18 Dec.
INPERSON = [('2026-12-07', '09:00', '15:00'), ('2026-12-09', '09:00', '15:00'), ('2026-12-14', '09:00', '15:00'),
            ('2026-12-16', '09:00', '15:00'), ('2026-12-21', '09:00', '15:00')]
LAB_DAYS = {0, 3}  # Monday, Thursday
ONLINE = []
d = dt.date(2027, 1, 4)
while d < dt.date(2027, 1, 27):  # online labs stop before the demo day on Wed 27 Jan
    if d.weekday() in LAB_DAYS:
        ONLINE.append((d.isoformat(), '16:30', '18:30', 'online'))
    d += dt.timedelta(1)
# January in person: Wednesdays at the Hub, 9:00 am to 3:00 pm (parent's pickup). Demo day moved to Wed 27 Jan.
HUB = [('2027-01-06', '09:00', '15:00', 'hub'), ('2027-01-13', '09:00', '15:00', 'hub'), ('2027-01-20', '09:00', '15:00', 'hub'),
       ('2027-01-27', '09:00', '15:00', 'demo')]
SESSIONS = sorted([(a, b, c, 'person') for a, b, c in INPERSON] + ONLINE + HUB)

WHERE = {'person': 'In person: class, then practicals', 'online': 'Online', 'hub': 'In person, Hub: class, then practicals', 'demo': 'Demo day, Hub'}


def h12(t):
    h, m = [int(x) for x in t.split(':')]
    ap = 'pm' if h >= 12 else 'am'
    hh = h if h <= 12 else h - 12
    if hh == 0:
        hh = 12
    if (h, m) == (12, 0):
        return 'noon'
    return f'{hh}:{m:02d}' if m else f'{hh}'


def when(s, e):
    ap_e = 'pm' if int(e.split(':')[0]) >= 12 else 'am'
    if e == '12:00':
        return f'{h12(s)} am to noon' if int(s.split(':')[0]) < 12 else f'{h12(s)} to noon'
    ap_s = 'pm' if int(s.split(':')[0]) >= 12 else 'am'
    if ap_s == ap_e:
        return f'{h12(s)} to {h12(e)} {ap_e}'
    return f'{h12(s)} {ap_s} to {h12(e)} {ap_e}'


def day_label(iso):
    x = dt.date.fromisoformat(iso)
    return f'{x.strftime("%a")} {x.day} {x.strftime("%b")}'


def main():
    rows = []
    for n, (iso, s, e, w) in enumerate(SESSIONS, 1):
        rows.append(dict(date=iso, kind='core', code=f'S{n:02d}', time=f'{s}-{e}', where=w, timeText=when(s, e)))
    out_data = HERE / 'calendar_data' / f'{FILE_STEM}.json'
    out_data.parent.mkdir(parents=True, exist_ok=True)
    out_data.write_text(json.dumps(dict(track=TRACK, learner='', rows=rows), indent=1))

    styles = {
        'title': ParagraphStyle('t', fontName='LatoBlack', fontSize=22, leading=26, textColor=INK, spaceAfter=4),
        'sub': ParagraphStyle('s', fontName='Lato', fontSize=11, leading=15, textColor=MUTE, spaceAfter=10),
        'h': ParagraphStyle('h', fontName='LatoB', fontSize=12, leading=15, textColor=INK, spaceBefore=10, spaceAfter=4),
        'p': ParagraphStyle('p', fontName='Lato', fontSize=9.5, leading=13, textColor=INK, spaceAfter=3),
        'cell': ParagraphStyle('c', fontName='Lato', fontSize=9.5, leading=12, textColor=INK),
        'cellb': ParagraphStyle('cb', fontName='LatoB', fontSize=9.5, leading=12, textColor=INK),
        'part': ParagraphStyle('pt', fontName='LatoB', fontSize=10, leading=13, textColor=white),
    }
    W = A4[0] - 36 * mm
    story = []
    head = Table([[Image(str(LOGO), width=40 * mm, height=13 * mm), Paragraph('<font color="#FFFFFF"><b>Holiday Data and AI Camp</b></font><br/><font color="#E0BE36">Data Analysis, schools track</font>', ParagraphStyle('hr', fontName='LatoB', fontSize=10, leading=13, alignment=2))]],
                 colWidths=[W * 0.4, W * 0.6])
    head.setStyle(TableStyle([('BACKGROUND', (0, 0), (-1, -1), INK), ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'), ('LEFTPADDING', (0, 0), (-1, -1), 8), ('RIGHTPADDING', (0, 0), (-1, -1), 8), ('TOPPADDING', (0, 0), (-1, -1), 8), ('BOTTOMPADDING', (0, 0), (-1, -1), 8)]))
    story += [head, Spacer(1, 10)]
    story.append(Paragraph('Study calendar: schools track', styles['title']))
    story.append(Paragraph('Starts Monday 7 December 2026. Final demo day Wednesday 27 January 2027.', styles['sub']))

    facts = [
        ['<b>7 to 21 December</b>', '<b>From 4 January</b>', '<b>Wednesdays at the Hub</b>'],
        ['In person, Mondays and Wednesdays, 9 am to 3 pm. Class in the morning, then fun practicals until pickup.', 'Labs online from home, Monday and Thursday, 4:30 to 6:30 pm. A link is sent before each class.', 'From 6 January, 9 am to 3 pm. Final demo day: Wednesday 27 January, 9 am to 3 pm.'],
    ]
    t = Table([[Paragraph(c, styles['p']) for c in r] for r in facts], colWidths=[W / 3] * 3)
    t.setStyle(TableStyle([('BACKGROUND', (0, 0), (-1, -1), PANEL), ('VALIGN', (0, 0), (-1, -1), 'TOP'), ('LEFTPADDING', (0, 0), (-1, -1), 8), ('RIGHTPADDING', (0, 0), (-1, -1), 8), ('TOPPADDING', (0, 0), (-1, -1), 6), ('BOTTOMPADDING', (0, 0), (-1, -1), 6), ('LINEAFTER', (0, 0), (1, -1), 6, white)]))
    story += [t, Spacer(1, 6)]
    story.append(Paragraph('<b>No classes</b> from 23 December to 3 January (holiday break), or on 25 December, 26 December and 1 January. In-person sessions are at ' + VENUE + '. Please bring a laptop and a charger. Learners stay on for fun practical activities after class until they are collected at 3 pm.', styles['p']))

    data = [[Paragraph('<b>No.</b>', styles['cellb']), Paragraph('<b>Date</b>', styles['cellb']), Paragraph('<b>Time</b>', styles['cellb']), Paragraph('<b>Where</b>', styles['cellb'])]]
    style = [('LINEBELOW', (0, 0), (-1, 0), 0.8, INK), ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'), ('TOPPADDING', (0, 0), (-1, -1), 4), ('BOTTOMPADDING', (0, 0), (-1, -1), 4), ('LINEBELOW', (0, 1), (-1, -1), 0.4, HAIR)]
    last_part = None
    for r in rows:
        part = 'In person, 7 to 21 December' if r['where'] == 'person' else 'Online labs and Hub sessions, 4 January to 27 January'
        if part != last_part:
            data.append([Paragraph(part, styles['part']), '', '', ''])
            style += [('SPAN', (0, len(data) - 1), (-1, len(data) - 1)), ('BACKGROUND', (0, len(data) - 1), (-1, len(data) - 1), INK)]
            last_part = part
        x = dt.date.fromisoformat(r['date'])
        data.append([Paragraph(r['code'][1:], styles['cell']), Paragraph(day_label(r['date']), styles['cellb']), Paragraph(r['timeText'], styles['cell']), Paragraph(WHERE[r['where']], styles['cell'])])
    tbl = Table(data, colWidths=[W * 0.09, W * 0.27, W * 0.33, W * 0.31], repeatRows=1)
    tbl.setStyle(TableStyle(style))
    story += [Spacer(1, 4), tbl, Spacer(1, 10)]
    story.append(Paragraph('Questions: call or WhatsApp +256 750 990 718, or email jothammartin.wambi@gmail.com.', styles['p']))

    def footer(c, doc):
        c.saveState(); c.setFont('Lato', 8); c.setFillColor(MUTE)
        c.drawString(18 * mm, 10 * mm, 'KLAi | Holiday Data and AI Camp | Data Analysis schools track calendar')
        c.drawRightString(A4[0] - 18 * mm, 10 * mm, f'Page {doc.page}')
        c.restoreState()

    (CAMP / 'Camp_Files' / 'DA' / 'Calendars').mkdir(parents=True, exist_ok=True)
    doc = SimpleDocTemplate(str(CAMP / 'Camp_Files' / 'DA' / 'Calendars' / f'{FILE_STEM}.pdf'), pagesize=A4, leftMargin=18 * mm, rightMargin=18 * mm, topMargin=16 * mm, bottomMargin=18 * mm,
                            title='KLAi Data Analysis schools track calendar, December 2026 to January 2027', author='KLAi')
    doc.build(story, onFirstPage=footer, onLaterPages=footer)
    print('wrote', FILE_STEM + '.pdf', 'and data file;', len(rows), 'sessions')


if __name__ == '__main__':
    main()
