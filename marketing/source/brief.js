// Site Queue marketing brief: one PDF with everything a collaborator (person or AI) needs.
const { chromium } = require('playwright');
const K = require('./kit');
const OUT = K.ROOT + '/site-queue-marketing-brief.pdf';

const CSS = `
@page{size:A4;margin:0}
body{background:#FBFBF8;color:#1F1F1F}
.page{position:relative;width:794px;height:1123px;padding:52px 54px 78px;overflow:hidden;page-break-after:always;background:#FBFBF8}
.page.cover{padding:0;background:#1F1F1F;color:#F2F3EF}
h1{font-family:'Barlow Condensed';font-weight:800;font-size:40px;line-height:.95;margin-bottom:10px}
h2{font-family:'Barlow Condensed';font-weight:800;font-size:24px;line-height:1;margin:18px 0 8px}
p{font-size:12.5px;line-height:1.5;color:#2E322D;margin-bottom:7px}
.lead{font-size:14px;line-height:1.5;color:#3A3F38}
.foot{position:absolute;left:54px;right:54px;bottom:28px;display:flex;justify-content:space-between;font-size:10px;font-weight:600;color:#9A9F98}
.t{width:100%;border-collapse:collapse;font-size:11.5px;margin:2px 0 6px}
.t th{text-align:left;font-size:10px;font-weight:700;color:#7D827C;padding:0 6px 5px;border-bottom:1.5px solid #1F1F1F}
.t td{padding:6px 6px;border-bottom:1px solid #E1E3DC;vertical-align:top;line-height:1.38}
.t td.k{font-weight:700}
ul.l{padding-left:16px;margin:2px 0 6px}ul.l li{font-size:12px;line-height:1.45;margin-bottom:3px;color:#2E322D}
.g2{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.g3{display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px}
.box{background:#ECEDE8;border-radius:10px;padding:12px 14px}
.box b{display:block;font-family:'Barlow Condensed';font-weight:800;font-size:18px;margin-bottom:3px}
.box span{font-size:11.5px;line-height:1.45;color:#3A3F38;display:block}
.box.lime{background:#80D83B}.box.lime span{color:#1F3A0C}
.box.dark{background:#1F1F1F;color:#F2F3EF}.box.dark span{color:#C9CDC5}
.rule{background:#FFF4EF;border-left:0;border-radius:10px;padding:10px 14px;font-size:11.5px;line-height:1.45}
.sw{display:flex;gap:8px}.sw div{flex:1;border-radius:8px;height:46px}
code{font-family:'Barlow';font-weight:600;background:#ECEDE8;border-radius:4px;padding:0 4px;font-size:11px}
`;
let n = 0; const pages = [];
const page = (body, cls = '') => { n++; pages.push(`<div class="page ${cls}">${body}${cls ? '' : `<div class="foot"><span>Site Queue marketing brief</span><span>SB Media, November 2026</span><span>${n}</span></div>`}</div>`); };
const T = (head, rows, widths = []) => `<table class="t"><tr>${head.map((h, i) => `<th${widths[i] ? ` style="width:${widths[i]}"` : ''}>${h}</th>`).join('')}</tr>${rows.map(r => `<tr>${r.map((c, i) => `<td${i === 0 ? ' class="k"' : ''}>${c}</td>`).join('')}</tr>`).join('')}</table>`;
const UL = items => `<ul class="l">${items.map(i => `<li>${i}</li>`).join('')}</ul>`;

// 1 Cover
page(`
  <div class="abs" style="left:520px;top:0;width:274px;height:1123px;background:var(--lime)"></div>
  ${K.phone(470, 250, 290, K.phoneHome())}
  <img class="tile abs" src="${K.LOGO}" style="left:54px;top:54px;width:84px">
  ${K.stack(54, 300, 410, [`<div class="d" style="font-size:72px">Marketing brief</div>`, `<div style="font-size:17px;line-height:1.5;color:#B7BCB4">Everything about Site Queue: the product, who it's for, how we talk about it, the pricing, the channels and the schedule. For anyone helping with the marketing.</div>`], 26)}
  <div class="abs" style="left:54px;bottom:54px;font-size:14px;line-height:1.6;color:#B7BCB4">Prepared by SB Media for Luke Valvona, Site Queue<br>29 November 2026</div>`, 'cover');

// 2 Read this first
page(`
  <h1>Read this first</h1>
  <p class="lead">Site Queue is one app for everything that happens on a UK construction site. It launches in 2027, with the public launch at UK Construction Week London on 11–13 May 2027. This brief is the single source of truth for the marketing. If anything here clashes with older material, this wins.</p>
  <h2>Who's who</h2>
  ${T(['Person', 'Role', 'How to work with them'], [
    ['Luke Valvona', 'Founder of Site Queue. A fencing and decking contractor who built the app after years of waiting on site.', 'Contact by email and Facebook Messenger, not calls. Approves pricing, product claims and anything going out under his name.'],
    ['Sam Brown, SB Media', 'Runs the marketing on the side, in evenings (about 8 hours a week).', 'Sets up channels, loads emails and schedules posts. Everything is drafted for him to copy, paste and send.'],
  ], ['22%', '40%'])}
  <h2>Where things are now</h2>
  <div class="g3">
    <div class="box lime"><b>Done</b><span>Proposal and video sent. Pricing set by site size. Demo form, pricing section, 18 social posts, comparison graphics, emails and setup guides all drafted.</span></div>
    <div class="box"><b>In progress</b><span>Luke: demo form and pricing on the website, iOS app, advertiser demo, invite codes on the demo. Sam: LinkedIn and Facebook pages, company email, CRM.</span></div>
    <div class="box dark"><b>Next</b><span>First outreach emails w/c 14 Dec. Pilot site agreed before Christmas and live 4 Jan. Founder story press release in late January.</span></div>
  </div>
  <h2>The ten rules</h2>
  ${UL([
    '<b>Sell the whole site, not one feature.</b> The line is "Run the whole site from one app". The forklift queue is a proof point, not the headline.',
    '<b>Only promise what works today.</b> Check with Luke before claiming a feature is live.',
    '<b>Never name competitors in ads or posts.</b> Use "separate tools" or the job they do. Named comparisons go only on a sourced, dated page on the website.',
    '<b>Price claims need context:</b> say "around" or "roughly £1,600 a month of separate tools", and use "e.g." on example prices.',
    '<b>Workers are always free.</b> Say it often. Contractors pay per site, and subcontractor companies pay per site they work on.',
    '<b>No giving it away.</b> One pilot site gets 8 weeks free. Everyone else pays, with the early-access discount.',
    '<b>Write like a person from the trade:</b> plain British English, short sentences, no corporate waffle and no hype words.',
    '<b>Show the real product:</b> phone screens and dashboard screenshots, never stock photos of hard hats.',
    '<b>Respect the rules on email:</b> work addresses only, an opt-out in every email, and remove anyone who asks straight away (UK GDPR and PECR).',
    '<b>Nothing goes public until Luke\'s demo form is live,</b> so every post and email has somewhere to send people.',
  ])}`);

// 3 Product
page(`
  <h1>The product</h1>
  <p class="lead"><b>Site Queue is one app for the whole construction site.</b> It replaces the radio calls, WhatsApp groups, paper induction packs, whiteboard programmes and out-of-date drawing folders that UK sites still run on. There's a mobile app for everyone on site, and a web dashboard for the office.</p>
  ${T(['Feature', 'What it does', 'Who cares most'], [
    ['Forklift and delivery queue', 'Trades book the forklift from their phone, with voice booking, and see their place and a live wait time. Drivers work the jobs in order. Deliveries book a slot and update their ETA.', 'Site managers, trades, forklift and delivery drivers'],
    ['Live site map', 'The site plan over satellite imagery, with forklifts, plant, hazards and first-aid calls shown live. Positions are shared only while someone is working.', 'Site managers, plant operators, first aiders'],
    ['Digital inductions', 'Workers complete the site induction on their phone before arriving: sections and videos, CSCS card with photo, a test with a pass mark, and a signed declaration. Inductions expire and re-run when updated.', 'Heads of H&S, site managers'],
    ['Programme and plots', 'Master programme with milestones and delay reasons, plot register, stage planning, upcoming work for trades, and tasks approved with photos.', 'Construction directors, contracts managers'],
    ['Drawings and documents', 'Always the current drawing revision, shared markup, and RAMS, permits and certificates in one place.', 'Everyone on site'],
    ['First aid and hazards', 'One tap alerts every first aider with the exact location. Hazards and near misses are reported with a photo and tracked until closed.', 'Heads of H&S, everyone on site'],
    ['Site feed', 'One noticeboard for the whole site, with photos and video, instead of several group chats. Only inducted workers can post.', 'Everyone on site'],
    ['Snagging and reports', 'Raise snags against plots, track damage claims, analytics, and PDF or Excel reports.', 'Main contractors, subcontractors'],
    ['Advertising', 'Suppliers, merchants and plant hire firms advertise to the people on specific sites, on chosen dates.', 'Second revenue line, from mid-2027'],
  ], ['20%', '56%'])}
  <h2>The demo</h2>
  <p><b>demo.sitequeue.uk</b> lets visitors try the real web app as a main contractor, site manager, subcontractor or contracts manager on two sample sites. <b>It now needs an invite code.</b> Luke added codes to track who uses it and to keep bots out. The plan is one code per channel (for example LINKEDIN, FACEBOOK, HOUSEBUILDERS, SUBBIES, WEBSITE, UKCW), with the codes still to be confirmed by Luke. Website visitors get a code after filling in the demo form.</p>`);

// 4 Audience and messaging
page(`
  <h1>Who it's for and what we say</h1>
  <p class="lead"><b>Positioning:</b> For UK housebuilders and contractors who lose hours to waiting, chasing and paperwork, Site Queue is the one live app that keeps people, plant, materials and information moving, with a free app for every trade on site.</p>
  <div class="g2"><div class="box lime"><b>Headline</b><span>Run the whole site from one app.</span></div><div class="box"><b>Tagline (sign-off)</b><span>Less waiting. Better coordination. More building.</span></div></div>
  <h2>Messages by audience</h2>
  ${T(['Audience', 'What they care about', 'Headline to use'], [
    ['Construction or build director (housebuilder)', 'Build rate, cost per plot, H&S record', 'Every plot, stage by stage, on one screen.'],
    ['Site manager', 'Fewer calls, less chasing, staying compliant', 'Run the whole site from your phone.'],
    ['Head of health and safety', 'Inductions, near misses, first aid, records', 'Inducted before they reach the gate.'],
    ['Head of digital (larger contractors)', 'Supply-chain adoption, one system not five', 'The site app the supply chain actually uses.'],
    ['Subcontractor owner or contracts manager', 'Gangs working, not waiting', 'Your gangs working, not waiting.'],
    ['Trades, drivers and operators', 'Not standing about, knowing where to go', 'Know your place in the queue.'],
    ['Suppliers, merchants and plant hire', 'Reaching buyers on site', 'Your brand, on site.'],
  ], ['30%', '34%'])}
  <h2>The founder story (our strongest asset)</h2>
  <p>Luke is a fencing and decking contractor who spent years on housing sites waiting for the forklift, chasing the main contractor and filling in the same induction forms. So he built the fix himself. Use it in press, in his personal posts and in the first line of cold emails. Fill in specifics (years, regions) only from Luke's own words.</p>
  <h2>Words</h2>
  <div class="g2">
    <div class="box"><b>Use</b><span>waiting, chasing, the forklift, plots, on site, inductions, current drawing, live, the lads, the whole site, free for workers</span></div>
    <div class="box"><b>Avoid</b><span>digital transformation, synergy, revolutionary, game-changer, AI-powered, seamless, leverage, solution, emoji in LinkedIn headlines</span></div>
  </div>`);

// 5 Pricing and offer
page(`
  <h1>Pricing and the offer</h1>
  <p class="lead">Priced <b>per live site, by the size of the site</b>. Unlimited users, no setup fee, every feature on every plan, monthly rolling, and free for workers. When a site finishes, they stop paying. Prices exclude VAT.</p>
  ${T(['Main contractor plan', 'Site size', 'Per site, per month', 'With early access (first 6 months)'], [
    ['Minor', '1–9 plots', '£149', '£112'], ['Medium', '10–49 plots', '£249', '£187'], ['Major', '50–199 plots', '£399', '£299'],
    ['Tier 1', '200–499 plots', '£499', '£374'], ['Tier 2', '500–999 plots', '£599', '£449'], ['Tier 3', '1,000–1,499 plots', '£699', '£524'], ['Strategic site', '1,500+ plots', '£799', '£599'],
  ], ['24%', '22%', '22%'])}
  ${T(['Others', 'Price'], [
    ['Subcontractor companies (company dashboard, analytics, reports, snagging)', '£100 per site they work on, for sites up to 200 active plots. Price on request above that.'],
    ['Tradespeople, drivers, labourers, operators', 'Free. They join any site with its code.'],
    ['Commercial (non-housing) projects', 'Price on request.'],
  ], ['55%'])}
  <div class="g2" style="margin-top:8px">
    <div class="box lime"><b>Early access</b><span>25% off for the first 6 months, starting the day they sign up. Open until the end of May 2027.</span></div>
    <div class="box"><b>Pilot site</b><span>One site only gets 8 weeks free, in return for honest feedback, a case study and a quote. It then moves onto the paid plan with the early-access discount.</span></div>
  </div>
  <h2>The value claim</h2>
  <p>Running one housing site on separate tools for delivery booking, drawings, inductions, programme, plant tracking, hazard reporting, alerts and site chat costs <b>roughly £1,600 a month</b>, based on the cheapest published plans in November 2026, for 10 office users, 50 operatives and 5 machines, excluding VAT, setup and hardware. Always say "around" or "roughly". In graphics, show prices with "e.g." and the small-print basis.</p>
  <div class="rule"><b>Check before using:</b> early-access figures in the table are 25% off each price, rounded. Confirm any new prices with Luke before they go public.</div>`);

// 6 Brand
page(`
  <h1>Brand and voice</h1>
  <h2>Colours</h2>
  <div class="sw"><div style="background:#1F1F1F"></div><div style="background:#80D83B"></div><div style="background:#2E5A14"></div><div style="background:#ECEDE8;border:1px solid #D5D8D0"></div><div style="background:#7D827C"></div></div>
  ${T(['Name', 'Hex', 'Use'], [['Charcoal', '#1F1F1F', 'Dark backgrounds, text'], ['Hi-vis lime', '#80D83B', 'Whole panels, buttons, the one accent'], ['Site green', '#2E5A14', 'Text on lime'], ['Concrete', '#ECEDE8', 'Light backgrounds'], ['Ballast', '#7D827C', 'Secondary text']], ['22%', '18%'])}
  <h2>Type</h2>
  <p><b>Barlow Condensed ExtraBold</b> for headlines, in sentence case with tight leading. <b>Barlow</b> Medium and SemiBold for body text and labels. Both are free Google Fonts.</p>
  <h2>Design rules</h2>
  ${UL([
    'Lime is a whole panel or button, never a highlight on one word.',
    'Show real product screens: the phone and the dashboard. No stock photos, hazard stripes or generic templates.',
    'One idea per graphic, a short headline, a short line underneath, and plenty of space.',
    'Logo: the dark rounded tile with "Site Queue" written beside it in Barlow Condensed, so the name reads at feed size.',
    'Social sizes: 1080×1350 for the feed on Facebook, LinkedIn and Instagram. 1584×396 for the LinkedIn banner.',
    'Agency credit ("Design by SB Media") goes on print pieces only, never on public posts or ads.',
  ])}
  <h2>Voice</h2>
  ${UL([
    'Plain, friendly British English, like someone from the trade talking to a mate: "Alright mate", "Cheers", "the lads".',
    'Short sentences. Say what it does, not how clever it is.',
    'LinkedIn: a bit more detail, aimed at managers and directors, with two or three hashtags at most.',
    'Facebook: shorter and chattier, aimed at trades and small builders. One or two emoji are fine.',
    'Emails from Luke: first person, plain text, under 120 words, with one clear ask.',
  ])}`);

// 7 Channels
page(`
  <h1>Channels</h1>
  ${T(['Channel', 'Who it reaches', 'How we use it', 'Owner'], [
    ['Luke\'s personal LinkedIn and Facebook', 'His network: contractors, site managers, trades', 'Founder story, reposts of every company post with a line in his own words, pilot progress. The most important channel.', 'Luke (Sam drafts)'],
    ['Site Queue LinkedIn page', 'Directors, site managers, larger contractors', '1–2 posts a week from the launch series. Banner and About text ready.', 'Sam'],
    ['Site Queue Facebook page (+ Instagram)', 'Trades, subbies, small builders', 'Same posts with shorter, chattier captions. Scheduled through Meta Business Suite.', 'Sam'],
    ['Facebook groups', 'UK site managers, subbies, builders', 'Luke posts as himself, chatty not salesy, after checking each group\'s rules.', 'Luke'],
    ['Cold email', 'Regional housebuilders, then national builders and contractors, then subbies', 'Plain-text sequences from Luke\'s address, 20 new people a day, weekdays 7:30–9am. Stops when someone replies.', 'Sam loads, Luke replies'],
    ['Website (sitequeue.uk)', 'Everyone we send there', 'Demo form (demo, early access, advertising), pricing section, "what it replaces" page, demo link with code.', 'Luke builds'],
    ['Demo (demo.sitequeue.uk)', 'Prospects', 'Invite code per channel to track what works.', 'Luke'],
    ['Press', 'Local and trade press', 'Founder story in January, pilot results in March, launch in May.', 'Sam drafts and sends'],
    ['Events', 'The industry', 'Launch at UK Construction Week London, 11–13 May 2027. Then Digital Construction Week (June) and UKCW Birmingham (September).', 'Both'],
    ['Paid ads', 'Job titles on LinkedIn, searches on Google', 'From March only, once the website captures leads. About £500–£1,000 a month if Luke wants it.', 'Sam'],
  ], ['22%', '20%', '42%'])}
  <h2>Who we contact, in order</h2>
  ${UL([
    '<b>Wave 1 (December–January): regional housebuilders in the South.</b> Bargate Homes, Foreman Homes, Drew Smith Homes, Bewley Homes, Thakeham, Shanly Homes, Cala Homes (Southern), Pentland Homes, Millwood Designer Homes, Elivia Homes. At each, the MD, construction director, head of H&S and a site manager. Goal: the pilot site and early-access sign-ups.',
    '<b>Wave 2 (February–April):</b> national housebuilders, mid-tier main contractors, and subcontractors on the pilot site. Goal: paid early-access sites.',
    '<b>Wave 3 (April onwards):</b> plant and forklift hire, builders merchants and manufacturers, as advertisers and partners.',
    'The full list of 112 organisations with roles is in <code>site-queue-outreach-targets.xlsx</code>. Check every company before contacting it.',
  ])}`);

// 8 Schedule
page(`
  <h1>Schedule</h1>
  <h2>Milestones</h2>
  ${T(['When', 'What', 'Who'], [
    ['Fri 4 Dec', 'Questionnaire answers back from Luke', 'Luke'],
    ['w/c 30 Nov', 'LinkedIn and Facebook pages, company email (hello@sitequeue.uk), HubSpot CRM', 'Sam'],
    ['This week', 'Demo form and pricing live on the website, demo invite codes', 'Luke'],
    ['w/c 7 Dec', 'Named contacts found, email sequence loaded, posts 1–3 scheduled (once the form is live), UKCW application sent', 'Sam'],
    ['Mon 14 Dec', 'First outreach emails go out', 'Sam and Luke'],
    ['Fri 18 Dec', 'Pilot site agreed', 'Luke'],
    ['Mon 4 Jan', 'Pilot site live, week-1 numbers measured', 'Luke'],
    ['Mon 18 Jan', 'Early-access update #1 to the list', 'Sam'],
    ['Mon 25 Jan', 'Founder story press release out', 'Sam'],
    ['End of Feb', 'Pilot measured (week 8), case study and quote', 'Both'],
    ['March', 'Wave 2 outreach, pilot results release, ads if wanted', 'Sam'],
    ['April', 'Billing on, first paying sites, UKCW stand and print ready', 'Both'],
    ['11–13 May', 'Public launch at UK Construction Week London', 'Both'],
    ['31 May', 'Early-access offer closes', ''],
    ['June–September', 'Advertisers and partners, Digital Construction Week, UKCW Birmingham', 'Both'],
  ], ['16%', '64%'])}
  <h2>Weekly rhythm (Sam, evenings)</h2>
  ${T(['Evening', 'Job'], [['Sunday', 'Plan the week, schedule the posts, load contacts'], ['Monday', 'Messenger update to Luke, update the tracker'], ['Tuesday', 'Find named contacts for the next batch'], ['Wednesday', 'Answer replies and pass hot leads to Luke\'s booking link'], ['Thursday', 'One project task: website, press, event or design'], ['Fri and Sat', 'Off']], ['20%'])}`);

// 9 Content
page(`
  <h1>Content plan</h1>
  <p class="lead">Start posting only once the demo form is live. One or two posts a week per channel. Every company post gets reposted by Luke with his own line.</p>
  ${T(['Order', 'Post', 'Message', 'When'], [
    ['1', 'The whole site. One app.', 'Everything in one app, free for workers', 'Week the form goes live'],
    ['2', 'Know your place in the queue.', 'Forklift booking and live wait time', '+3–4 days'],
    ['3', 'Inducted before the gate.', 'Phone inductions with CSCS and test', 'Following week'],
    ['—', 'Luke\'s founder post', 'Why he built it (his own profile, with the video)', 'Same week as post 1'],
    ['4', 'Eight tools. One app.', 'Around £1,600 of separate tools, or one app from £149', 'Once pricing is confirmed'],
    ['5', 'Early access is open.', '25% off for 6 months if they sign up before launch', 'Following week'],
    ['Video', '1-minute product video', 'The whole platform, with voiceover and music', 'Mid-January'],
  ], ['9%', '27%', '38%'])}
  <h2>Ideas for later posts</h2>
  ${UL([
    'Feature posts already designed: live site map, drawings and RAMS, first aid and hazards, site feed, programme and plots, and the advertiser pitch.',
    'Pilot diary: a short weekly update from the pilot site, with photos (no faces without permission) and real numbers.',
    '"How long do you wait for the forklift?" questions and polls for trades on Facebook.',
    'Behind the build: Luke showing a new feature on his phone in a 20–30 second clip.',
    'Countdown to UK Construction Week in April and May, with the stand location.',
    'Case study and quote from the pilot site manager in March.',
  ])}
  <h2>Captions and copy</h2>
  <p>Ready-written captions for posts 1–5 (Facebook and LinkedIn versions), Luke's founder post, the email sequences, reply templates, early-access emails, the UKCW application, the pilot pack and the press release are all in the <code>ready/</code> folder. Reuse their wording and tone for anything new.</p>`);

// 10 Assets and open items
page(`
  <h1>Assets and open items</h1>
  <h2>What's ready</h2>
  ${T(['Asset', 'File'], [
    ['Logo and app icon', '<code>brand/sq-logo.png</code>, <code>brand/icon-512.png</code>'],
    ['Launch series (5 posts, 1080×1350)', '<code>social/launch-series/</code>'],
    ['Feature posts (12) and comparison graphics', '<code>graphics/post-*.png</code>, <code>graphics/what-it-replaces-wide.png</code>'],
    ['LinkedIn banner, share image, email header', '<code>graphics/linkedin-banner.png</code>, <code>og-image.png</code>, <code>email-header.png</code>'],
    ['1-minute video (square and widescreen)', '<code>video/site-queue-1x1.mp4</code>, <code>site-queue-16x9.mp4</code>'],
    ['A4 one-pager, brand basics sheet', '<code>graphics/one-pager-a4.pdf</code>, <code>brand/brand-basics.pdf</code>'],
    ['Website demo form and pricing section', '<code>website/demo-form.html</code>, <code>website/pricing-section.html</code>'],
    ['Copy for every task, plus the calendar', '<code>ready/</code> (start with <code>00-START-HERE.md</code>)'],
    ['Targets list', '<code>site-queue-outreach-targets.xlsx</code>'],
    ['Phone screens for any new design', '<code>graphics/phone-*.png</code> (designed from demo data; swap for real app screenshots when available)'],
  ], ['38%'])}
  <h2>Waiting on Luke</h2>
  ${UL(['Questionnaire answers (due Friday 4 December): his background, which features are fully live, mobile app timing, company name, pilot site, booking link.', 'Demo invite codes, one per channel.', 'Demo form and pricing live on the website.', 'Domain access for the company email.', 'Real screenshots or a recording of the iOS app.'])}
  <h2>How we'll measure it (by launch, 13 May 2027)</h2>
  <div class="g3" style="grid-template-columns:repeat(4,1fr)">${[['1,000', 'target contacts emailed'], ['100', 'demo tours held'], ['5', 'paying sites'], ['400', 'early-access sign-ups']].map(([a, b]) => `<div class="box"><b style="font-size:30px">${a}</b><span>${b}</span></div>`).join('')}</div>
  <p style="margin-top:10px">Health checks: email replies over 5%, demos to sign-ups over 20%, and website visitors to form sign-ups over 2%. Track demo use by invite code to see which channel works.</p>`);

(async () => {
  const b = await chromium.launch();
  const p = await (await b.newContext({ viewport: { width: 794, height: 1123 }, deviceScaleFactor: 2 })).newPage();
  await p.setContent(`<!doctype html><html><head><style>${K.CSS}${CSS} body{overflow:visible}</style></head><body>${pages.join('')}</body></html>`);
  await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
  const over = await p.evaluate(() => [...document.querySelectorAll('.page')].map((pg, i) => { const lim = pg.getBoundingClientRect().bottom - 66; let w = 0; pg.querySelectorAll('*').forEach(e => { if (e.closest('.foot') || e.closest('.phone') || getComputedStyle(e).position === 'absolute') return; const r = e.getBoundingClientRect(); if (r.height && r.bottom > lim) w = Math.max(w, Math.round(r.bottom - lim)); }); return w ? `p${i + 1}+${w}` : null; }).filter(Boolean));
  console.log(over.length ? 'OVER ' + over.join(' ') : 'no overflow', pages.length, 'pages');
  await p.pdf({ path: OUT, format: 'A4', printBackground: true });
  await b.close();
})();
