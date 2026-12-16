# Builds ready/12-emails-to-every-company.md: one email per company on the outreach list.
import openpyxl
ROOT = '/home/user/APP-1/marketing/'
ws = openpyxl.load_workbook(ROOT + 'site-queue-outreach-targets.xlsx')['Targets']

TO = {  # only addresses published by the company itself or an official directory
 'Bargate Homes': 'info@bargatehomes.co.uk', 'Foreman Homes': 'info@foremanhomes.co.uk',
 'Thakeham': 'info@thakeham.com', 'Shanly Homes': 'info@shanlygroup.com',
 'Cala Homes (Southern)': 'cala.group@cala.co.uk (ask them to pass it to the Southern office in Winchester)',
 'Elivia Homes': 'info@eliviahomes.co.uk',
 'Bewley Homes': 'Contact form: bewley.co.uk/contact-us (or ring 0118 970 8200)',
 'Pentland Homes': 'Check pentlandhomes.co.uk/contact (or ring 01303 864590)',
 'Wyatt Homes': 'Communications@wyatthomes.co.uk (from the HBF directory)',
 'Beard Construction': 'swindon.enquiries@beardconstruction.co.uk (head office; ask them to pass it to the Southampton office)',
 'Elliotts Builders Merchants': 'operations@elliotts.uk (general enquiries)',
 'Morris Leslie Plant Hire (Southampton depot)': 'Southampton.hiredesk@morrisleslie.co.uk (023 8025 0100)',
 'Highwood Group': 'No email published. Use the contact page on highwoodgroup.co.uk or ring 023 8074 8900',
 'Metis Homes': 'No email published. Use the contact form on their website, or ring their Warsash sales office 01489 359876 and ask for an email for the build team',
 'Shorewood Homes': 'No email found. Check their website contact page',
 'Stepnell (Southern office)': 'No email published. Ring Stepnell head office in Rugby and ask for the Southern team (their old Chandler\'s Ford office may have moved)',
 'Roselynn Groundworks': 'No email published. Message them through their TrustATrader profile',
 'GMP Contractors': 'No email published. Message them through their Checkatrade profile',
 'South Coast Building Supplies (SCBS)': 'Email shown on scbs.ltd/contact (or ring 01202 573389)',
}
DEFAULT_TO = 'Find a named person on LinkedIn (role in the "Who" line), then their email. Their website contact page will do if not'

SIGN = "Cheers,\nSam Brown\nMarketing Lead, Site Queue\nsitequeue.uk"
OPT = "Not for you? Just reply \"no thanks\" and I won't email again."
FEAT = ("- Trades book the forklift from their phone and see how long they'll wait\n"
        "- Deliveries book a slot, so nothing turns up unannounced\n"
        "- New starters do the induction on their phone before they arrive\n"
        "- Everyone works from the current drawings and RAMS\n"
        "- First aid and hazards get flagged on a live map of the site")
INTRO = "I'm Sam, and I lead marketing at Site Queue. It was built by Luke Valvona, a fencing and decking contractor who got fed up with the time wasted on site waiting for the forklift, chasing the site office and working off old drawings. Site Queue puts the whole site in one app:"
PASS = "Could you pass this on to whoever looks after your sites, like a construction director or project manager? Cheers."

def housebuilder(co, local=False, pilot=True):
    s = f"Subject: One app to run your sites, {co}\n\nHi there,\n\n{PASS}\n\n{INTRO}\n\n{FEAT}\n\n"
    if local: s += "We're local, so Luke or I can come and show you it working on a site near you.\n\n"
    if pilot: s += "We're looking for one housebuilder to run a pilot site free for 8 weeks before we launch in May 2027. If that's not you, companies who join early access get 25% off for their first 6 months.\n\n"
    else: s += "We launch at UK Construction Week in May 2027. Companies who join early access before then get 25% off for their first 6 months.\n\n"
    return s + "It's free for everyone working on site, and you pay per site from £149 a month, based on the number of plots.\n\nIf it's worth a 20-minute look, book a demo at sitequeue.uk and we'll send you a login to try it.\n\n" + SIGN + "\n\n" + OPT

def contractor(co, local=False):
    return (f"Subject: Logistics, inductions and drawings in one app, {co}\n\nHi there,\n\nCould you pass this on to whoever looks after site operations or digital construction? Cheers.\n\n{INTRO}\n\n{FEAT}\n\nThere's also an office web dashboard showing every site live.\n\n"
            + ("We're based locally, so we can show your Southern team it working in person.\n\n" if local else "")
            + "It's free for everyone on site, with one price per site and no per-user fees. We launch at UK Construction Week in May 2027, and early access gets 25% off for the first 6 months.\n\nWorth a 20-minute demo? Book one at sitequeue.uk.\n\n" + SIGN + "\n\n" + OPT)

def subbie(co):
    return (f"Subject: Book the forklift from your phone\n\nAlright,\n\nI'm Sam from Site Queue. It's an app built by Luke Valvona, a fencing and decking contractor from round here, for the stuff that winds every subbie up: waiting for the forklift, chasing the site office and working off old drawings.\n\nOn Site Queue your lads can:\n- Book the forklift and see their place in the queue\n- See the current drawings and the programme for their plots\n- Do the site induction on their phone before day one\n\nIt's free for every worker. If {co} wants its own company dashboard with reports and snagging, it's £100 a site.\n\nIf you fancy a look, have a go on the demo at sitequeue.uk or just reply and we'll show you on site.\n\n" + SIGN + "\n\n" + OPT)

def warm():
    return ("Subject: Quick favour, mate\n\nAlright mate,\n\nYou know I've been building that site app, Site Queue? It's nearly there. It lets you book the forklift from your phone, see the drawings and the programme, and do inductions before you get to site.\n\nCould you give it a go on your next job, and mention it to the main contractor if you like it? It's free for the lads. Have a look at sitequeue.uk.\n\nCheers,\nLuke")

def advertiser(co, kind, local=False):
    what = "hiring plant and forklifts" if kind == 'plant' else "ordering materials"
    return (f"Subject: Reach site managers when they're {what}\n\nHi there,\n\nCould you pass this on to whoever looks after marketing or partnerships? Cheers.\n\nI'm Sam, and I lead marketing at Site Queue, a new app that runs the whole construction site from one place: forklift and delivery booking, inductions, drawings and safety. Site managers and trades will have it open all day, every day.\n\nWe've got space for a small number of suppliers to advertise in the app, shown to the sites and trades {what}"
            + (", starting with sites around Southampton and Eastleigh" if local else ", by region and by site") + ".\n\n"
            + ("There's also room to work together on forklift and telehandler bookings, since that's where the app started.\n\n" if kind == 'plant' else "")
            + f"We launch at UK Construction Week in May 2027. If {co} would like to be one of the first advertisers, reply and I'll send over the details, or see the demo at sitequeue.uk.\n\n" + SIGN + "\n\n" + OPT)

def body(co):
    return (f"Subject: New site app launching at UK Construction Week\n\nHi there,\n\nI'm Sam, and I lead marketing at Site Queue. It was built by Luke Valvona, a fencing and decking contractor, and it runs the whole construction site from one place: forklift and delivery booking, inductions, drawings, programme and safety alerts.\n\nWe launch at UK Construction Week in May 2027. I'd love to tell {co}'s members about it, whether that's a member offer, a short article for your newsletter or a case study from our pilot site.\n\nWould you be up for a quick chat? You can see the app at sitequeue.uk.\n\n" + SIGN)

def press(co):
    return (f"Subject: Story idea: contractor builds the site app he always wanted\n\nHi,\n\nA possible story for {co}: Luke Valvona, a fencing and decking contractor from Hampshire, got fed up with waiting for the forklift and working off old drawings, so he built Site Queue, an app that runs the whole site from one phone. It covers forklift and delivery booking, inductions, drawings and safety alerts, and it's free for every worker on site.\n\nIt launches at UK Construction Week London in May 2027, after a pilot on a live housing site. I can send pictures, the press release and pilot results when they're in, and Luke's happy to talk.\n\n" + SIGN)

out = ["# Emails to every company\n",
       "One email per company, ready to paste. They're written from Sam Brown, Marketing Lead at Site Queue, sent from Sam's own email (Luke's request).\n",
       "**How to send:** one email per company, never CC'd together. Weekday mornings, 7:30 to 9am. Log each one in HubSpot or the tracker. Follow up once after 4 working days if there's no reply, then stop.\n",
       "**The \"To\" line:** an address is only given where the company publishes it. Everywhere else it says where to find one. Never guess addresses like firstname.surname@, because bounces hurt the new inbox.\n",
       "**Order:** Local and Wave 1 now. Nationals, contractors and subbies from February. Advertisers from April. Press nearer the launch.\n"]
skip_seg = ('4.', '9.', '10.')
cur = None; n = 0
rows = [r for r in ws.iter_rows(min_row=2, values_only=True) if r[1]]
rows.sort(key=lambda r: 0 if (r[0] or '').startswith('11.') else 1)
for r in rows:
    seg, co, why, who = r[0], r[1], r[2], r[3]
    if not co or seg.startswith(skip_seg): continue
    local = seg.startswith('11.')
    if seg != cur:
        cur = seg; out.append(f"\n---\n\n## {seg}\n")
    if seg.startswith('1.'): e = housebuilder(co)
    elif seg.startswith('2.'): e = housebuilder(co, pilot=False)
    elif seg.startswith('3.'): e = contractor(co)
    elif seg.startswith('5.'): e = advertiser(co, 'plant')
    elif seg.startswith('6.'): e = advertiser(co, 'merchant')
    elif seg.startswith('7.'): e = body(co)
    elif seg.startswith('8.'): e = press(co)
    elif local:
        if co.startswith("Luke's"): e = warm()
        elif 'Groundworks' in co or 'GMP' in co: e = subbie(co)
        elif 'Stepnell' in co or 'Beard' in co: e = contractor(co.split(' (')[0], local=True)
        elif 'Morris Leslie' in co: e = advertiser('Morris Leslie', 'plant', local=True)
        elif 'Elliotts' in co: e = advertiser('Elliotts', 'merchant', local=True)
        elif 'SCBS' in co: e = advertiser('SCBS', 'merchant', local=True)
        else: e = housebuilder(co, local=True)
    else: continue
    to = TO.get(co, "Luke's phone contacts" if co.startswith("Luke's") else DEFAULT_TO)
    out.append(f"### {co}\n\n**To:** {to}  \n**Who:** {who}\n\n```\n{e}\n```\n")
    n += 1
open(ROOT + 'ready/12-emails-to-every-company.md', 'w').write('\n'.join(out))
print(n, 'emails')

# ---- Sheet for the Gmail outreach agent (outreach-agent/outreach.csv) ----
import csv, re, os
os.makedirs(ROOT + 'outreach-agent', exist_ok=True)
WAVE = lambda seg: ('1 - now' if seg.startswith(('11.', '1.')) else '2 - Feb' if seg.startswith(('2.', '3.', '7.')) else '3 - Apr' if seg.startswith(('5.', '6.')) else '4 - before launch')
with open(ROOT + 'outreach-agent/outreach.csv', 'w', newline='') as f:
    w = csv.writer(f)
    w.writerow(['Company', 'Group', 'Wave', 'Who to reach', 'To', 'Status', 'Subject', 'Body', 'Address source',
                'Drafted on', 'Sent on', 'Follow-up on', 'Replied on', 'Thread ID', 'Notes'])
    for r in rows:
        seg, co, who = r[0], r[1], r[3]
        if seg.startswith(skip_seg) or co.startswith("Luke's"): continue
        if seg.startswith('1.'): e = housebuilder(co)
        elif seg.startswith('2.'): e = housebuilder(co, pilot=False)
        elif seg.startswith('3.'): e = contractor(co)
        elif seg.startswith('5.'): e = advertiser(co, 'plant')
        elif seg.startswith('6.'): e = advertiser(co, 'merchant')
        elif seg.startswith('7.'): e = body(co)
        elif seg.startswith('8.'): e = press(co)
        elif 'Groundworks' in co or 'GMP' in co: e = subbie(co)
        elif 'Stepnell' in co or 'Beard' in co: e = contractor(co.split(' (')[0], local=True)
        elif 'Morris Leslie' in co: e = advertiser('Morris Leslie', 'plant', local=True)
        elif 'Elliotts' in co: e = advertiser('Elliotts', 'merchant', local=True)
        elif 'SCBS' in co: e = advertiser('SCBS', 'merchant', local=True)
        else: e = housebuilder(co, local=True)
        subj, bod = e.split('\n', 1)
        hint = TO.get(co, '')
        m = re.search(r'[\w.+-]+@[\w-]+\.[\w.]+', hint)
        to = m.group(0) if m else ''
        w.writerow([co, seg.split('. ', 1)[-1], WAVE(seg), who, to, 'Ready' if to else 'Needs address',
                    subj.replace('Subject: ', ''), bod.strip(), 'Published by the company (checked Dec 2026)' if to else '',
                    '', '', '', '', '', (hint if not m else hint.replace(to, '').strip(' ()')) ])
print('csv written')

# ---- Overlay what has actually been sent (outreach-agent/sent-log.csv is the record) ----
log_path = ROOT + 'outreach-agent/sent-log.csv'
if os.path.exists(log_path):
    sent = {r['Company']: r for r in csv.DictReader(open(log_path))}
    rows_out = list(csv.reader(open(ROOT + 'outreach-agent/outreach.csv')))
    for r in rows_out[1:]:
        s = sent.get(r[0])
        if s:
            r[4], r[5], r[10], r[13] = s['To'], s['Status'], s['Sent on'], s['Thread ID']
            if s['Notes']: r[14] = (r[14] + ' | ' if r[14] else '') + s['Notes']
    csv.writer(open(ROOT + 'outreach-agent/outreach.csv', 'w', newline='')).writerows(rows_out)
    print('tracker overlay:', len(sent), 'companies')
