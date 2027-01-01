// Services, prices and client emails. What you preview is what the client gets.
export const SERVICES = [
  { id: 'receptionist', name: '24/7 receptionist', colour: '#FFC928', ink: '#2D1B4E',
    options: [{ id: 'recep', name: '24/7 AI receptionist', setup: 199, month: 199 }, { id: 'recep1300', name: '24/7 AI receptionist with a standard 1300 number', setup: 199, number: 79, month: 199 }],
    stages: ['new', 'pay', 'doing', 'live', 'ended'], doing: 'Setting up',
    steps: ['Payment received', 'Business details received', 'Receptionist made with their business details', 'Phone number bought', 'AI Bridge connected', 'Test calls passed', 'Client’s number forwarded', 'First real message reached the client'] },
  { id: 'videos', name: 'Videos', colour: '#79E3CB', ink: '#2D1B4E', thing: 'video',
    options: [{ id: 'v30', name: 'Explainer video, up to 30 seconds', price: 349 }, { id: 'v60', name: 'Explainer video, up to 60 seconds', price: 599 }],
    steps: ['Payment received', 'Logo and details received', 'Script approved', 'Video made', 'Changes done', 'Final MP4 sent'] },
  { id: 'makeovers', name: 'Video makeovers', colour: '#FE8A05', ink: '#2D1B4E', thing: 'video',
    options: [{ id: 'm30', name: 'Video makeover, up to 30 seconds', price: 149 }, { id: 'm60', name: 'Video makeover, up to 60 seconds', price: 249 }],
    steps: ['Payment received', 'Clips and logo received', 'Video cut', 'Changes done', 'Final MP4 sent'] },
  { id: 'music', name: 'Music', colour: '#FFC928', ink: '#2D1B4E', thing: 'song',
    options: [{ id: 's60', name: 'Song or jingle, up to 60 seconds', price: 199 }, { id: 's60c', name: 'Song up to 60 seconds, with video clip', price: 298 }, { id: 'full', name: 'Full length song', price: 349 }, { id: 'fullc', name: 'Full length song, with video clip', price: 448 }],
    steps: ['Payment received', 'Business details and style received', 'Lyrics approved', 'Song made', 'Changes done', 'Final MP3 sent'] },
  { id: 'promotional', name: 'Promotional material', colour: '#79E3CB', ink: '#2D1B4E', thing: 'design',
    options: [{ id: 'flyer', name: 'Flyer or poster', price: 99 }, { id: 'special', name: 'Monthly specials poster', month: 79 }],
    stages: ['new', 'pay', 'doing', 'check', 'live', 'done', 'ended'], live: 'Monthly clients',
    steps: ['Payment received', 'Logo, photos and wording received', 'Design made', 'Changes done', 'Print PDF and image sent'] },
  { id: 'social', name: 'Social media', colour: '#FE8A05', ink: '#2D1B4E', thing: 'posts', plural: true,
    options: [{ id: 'p4', name: '4 social media posts', price: 129 }, { id: 'p12', name: '12 social media posts', price: 349 }],
    steps: ['Payment received', 'Logo, photos and topics received', 'Posts made', 'Changes done', 'Images and captions sent'] },
  { id: 'bundle', name: 'Starter bundle', colour: '#FFC928', ink: '#2D1B4E', thing: 'bundle',
    options: [{ id: 'bundle', name: 'Starter bundle: 30-second video, song and flyer', price: 549 }],
    steps: ['Payment received', 'Logo and details received', 'Video made', 'Song made', 'Flyer made', 'Changes done', 'All files sent'] },
];
export const STAGES = ['new', 'pay', 'doing', 'check', 'done'];
export const stagesOf = s => s.stages || STAGES;
export const stageName = (s, k) => ({ new: 'New', pay: 'Waiting for payment', doing: s.doing || 'In progress', check: 'With the client to check', live: s.live || 'Live', done: 'Done', ended: 'Ended' })[k];
export const service = id => SERVICES.find(s => s.id === id);
export const option = (s, id) => s.options.find(o => o.id === id) || s.options[0];
export const money = n => '$' + Number(n).toLocaleString('en-AU');
export const priceText = o => o.setup ? `${money(o.setup)} set-up${o.number ? `, ${money(o.number)} for the number` : ''}, then ${money(o.month)} a month` : o.month ? `${money(o.month)} a month` : money(o.price);
export const firstBill = o => (o.setup || 0) + (o.number || 0) + (o.month || 0) + (o.price || 0);

const NEEDS = {
  receptionist: ['How you’d like calls answered, including your business name', 'Your opening hours', 'Your services, and any prices you’re happy for callers to hear', 'The questions callers ask most, with your answers', 'What counts as urgent, and what callers should do', 'Anything it should always ask callers, or never say', 'The email address for your messages', 'Your current phone number and who your phone provider is'],
  videos: ['Your logo', 'What your business does and who it’s for', 'The one thing you want people to remember', 'The contact details to show at the end'],
  makeovers: ['Your video clips. Phone clips are fine', 'Your logo', 'The contact details to show', 'Any words or offers you’d like on screen'],
  music: ['Your business name, and how to say it', 'What you do and what you’d like the song to say', 'The style of music you like. A song you love is a good guide', 'Anything it must mention, such as your suburb or phone number'],
  promotional: ['Your logo', 'Any photos you’d like to use', 'What it’s for, with prices and dates', 'Your contact details, and your website if you’d like a QR code'],
  social: ['Your logo', 'Photos of your work, products or team', 'The topics or offers you’d like to post about', 'Which you use: Facebook, Instagram or TikTok'],
  bundle: ['Your logo and any photos', 'What your business does and who it’s for', 'The style of music you like', 'What the flyer is for, with prices and dates', 'Your contact details'],
};
const CANCEL = 'There’s no lock-in. Cancel any time and your service runs to the end of the month you’ve paid for. We don’t refund part months.';
const ROUNDS = 'Two rounds of changes are included. Extra rounds are $50 each.';
const it = s => s.plural ? 'them' : 'it';
const is = s => s.plural ? 'are' : 'is';

// Each email: who it suits, extra boxes to fill in, the stage the job moves to, and the words.
export const EMAILS = [
  { id: 'signup', name: 'Sign-up and payment', need: ['link'], next: 'pay',
    make: (s, o) => ({
      subject: o.month ? `Your ${o.setup ? 'AI receptionist' : 'monthly specials poster'} sign-up` : `Let’s get your ${s.thing} started`,
      head: o.month ? 'You’re one step away' : `Let’s get your ${s.thing} started`,
      text: [`Thanks for choosing Little Upgrades. Here’s what you’re getting and what it costs.`],
      rows: o.setup ? [['Set-up, once', money(o.setup)], ...(o.number ? [['Standard 1300 number, once', money(o.number)]] : []), ['First month', money(o.month)], ['To pay today', money(firstBill(o)), 1], ['Then each month', money(o.month)]]
        : o.month ? [[o.name, money(o.month) + ' a month', 1]] : [[o.name, money(o.price), 1]],
      button: o.month ? 'Sign up and pay' : `Pay ${money(o.price)}`,
      after: [o.setup ? 'Each month includes 200 minutes of calls. Extra minutes are 60c each and billed separately.' : o.month ? 'You’ll get a fresh design each month, as a print-ready PDF and an image to post online.' : ROUNDS, ...(o.month ? [CANCEL] : []), 'Prices are in Australian dollars, with no GST to add. Once you’ve paid, we’ll email you about the next step.'],
    }) },
  { id: 'details', name: 'Payment received, what we need', next: 'doing',
    make: s => ({ subject: 'Thanks, we’ve got your payment. Here’s what we need', head: 'Thanks, you’re all booked in',
      text: ['We’ve received your payment. To get started, just reply to this email with:'], list: NEEDS[s.id],
      after: ['Don’t worry about making it perfect. Send what you have and we’ll ask if anything’s missing.'] }) },
  { id: 'reminder', name: 'Reminder: waiting on details',
    make: s => ({ subject: 'We’re ready when you are', head: 'We’re ready when you are',
      text: ['We’re keen to get going, and just need a few things from you first. When you have a minute, reply with:'], list: NEEDS[s.id],
      after: ['If you’re stuck on anything, tell us what you do have and we’ll help with the rest.'] }) },
  { id: 'check', name: 'Ready to check', need: ['link'], next: 'check', not: ['receptionist'],
    make: s => ({ subject: `Your ${s.thing} ${is(s)} ready to check`, head: `Your ${s.thing} ${is(s)} ready to check`,
      text: [`Have a look and tell us what you think. If you’d like anything changed, reply with everything in one list so we can do it in one go.`],
      button: `See your ${s.thing}`, after: [ROUNDS, `Happy with ${it(s)}? Just reply “all good” and we’ll send the final files.`] }) },
  { id: 'final', name: 'Final files', need: ['link'], next: 'done', not: ['receptionist'],
    make: s => ({ subject: `Your finished ${s.thing}`, head: s.plural ? 'Your posts are finished' : `Your ${s.thing} is finished`,
      text: ['It’s all done and ready to use. Download your files and save a copy somewhere safe.'], button: 'Download your files',
      after: ['Thanks for trusting us with this one. If it brings in some business, we’d love to hear about it.'] }) },
  { id: 'live', name: 'Your receptionist is live', need: ['number'], next: 'live', only: ['receptionist'],
    make: (s, o, f) => ({ subject: 'Your AI receptionist is live', head: 'Your receptionist is live',
      text: ['We’ve tested it and it’s ready to take your calls.'], rows: [['Your receptionist’s number', f.number || '02 0000 0000', 1]],
      list: ['Forward your business number to the number above. Your phone provider can turn this on, and you can choose all calls or only the ones you miss.', 'Ring your business number from another phone to hear it answer.', 'Check that the message arrives in your email.'],
      after: ['Want something said differently? Just reply and we’ll change it.'] }) },
  { id: 'monthly', name: 'This month’s specials, please', only: ['promotional'],
    make: () => ({ subject: 'What’s on special this month?', head: 'What’s on special this month?',
      text: ['It’s time for your next poster. Reply with:'], list: ['Your specials and prices', 'The dates they run', 'Any new photos you’d like to use'], after: ['We’ll send the new design for you to check.'] }) },
  { id: 'cancel', name: 'Cancellation confirmed', need: ['date'], next: 'ended', only: ['receptionist', 'promotional'],
    make: (s, o, f) => ({ subject: 'Your cancellation is confirmed', head: 'Your cancellation is confirmed',
      text: ['Thanks for letting us know. You won’t be charged again.'], rows: [['Your service runs until', f.date || 'the end of your paid month', 1]],
      after: [s.id === 'receptionist' ? 'Before that date, please turn off call forwarding with your phone provider so your calls come straight back to you.' : 'Any posters we’ve already sent are yours to keep using.', 'Thanks for giving us a go. You’re welcome back any time.'] }) },
];
export const emailsFor = id => EMAILS.filter(e => (!e.only || e.only.includes(id)) && !(e.not || []).includes(id));
export const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export const safeLink = u => { try { const x = new URL(String(u).trim()); return x.protocol === 'https:' ? x.href : '' } catch { return '' } };

// f: { service, option, email, name, link, number, date, note, subject }
export function buildEmail(id, f, logo = 'https://www.littleupgrades.com.au/img/logo.png') {
  const t = emailsFor(f.service).find(e => e.id === id), s = service(f.service);
  if (!t || !s) throw new Error('That email isn’t available for this service');
  const o = option(s, f.option), m = t.make(s, o, f), link = safeLink(f.link);
  const subject = String(f.subject || m.subject).replace(/[\r\n]+/g, ' ').slice(0, 150);
  const hi = `Hi ${String(f.name || '').trim() || 'there'},`, note = String(f.note || '').trim();
  const F = "font-family:Montserrat,Verdana,Arial,sans-serif;";
  const p = x => `<p style="${F}margin:0 0 16px;font-size:16px;line-height:1.55;color:#2D1B4E">${esc(x).replace(/\n/g, '<br>')}</p>`;
  const rows = !m.rows ? '' : `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:4px 0 22px;border-top:2px solid #411E61">${m.rows.map(([a, b, big]) => `<tr><td style="${F}padding:11px 12px 11px 0;border-bottom:1px solid #D9D0E3;font-size:${big ? 17 : 15}px;font-weight:${big ? 700 : 400};color:#2D1B4E">${esc(a)}</td><td align="right" style="${F}padding:11px 0;border-bottom:1px solid #D9D0E3;font-size:${big ? 20 : 15}px;font-weight:${big ? 800 : 600};color:#2D1B4E">${esc(b)}</td></tr>`).join('')}</table>`;
  const list = !m.list ? '' : `<ul style="margin:0 0 18px;padding:0 0 0 22px">${m.list.map(x => `<li style="${F}margin:0 0 9px;font-size:16px;line-height:1.5;color:#2D1B4E">${esc(x)}</li>`).join('')}</ul>`;
  const btn = !m.button ? '' : `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:4px 0 24px"><tr><td bgcolor="#FE8A05" style="border-radius:6px"><a href="${esc(link || '#')}" style="${F}display:inline-block;padding:15px 26px;font-size:17px;font-weight:800;color:#2D1B4E;text-decoration:none">${esc(m.button)}</a></td></tr></table>`;
  const html = `<!DOCTYPE html><html lang="en-AU"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="color-scheme" content="light"><title>${esc(subject)}</title></head><body style="margin:0;background:#FEFBF2"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#FEFBF2"><tr><td align="center" style="padding:20px 10px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px" bgcolor="#FFFFFF"><tr><td bgcolor="#FEFBF2" style="padding:6px 8px 12px"><img src="${esc(logo)}" width="190" alt="Little Upgrades" style="display:block;width:190px;max-width:70%;height:auto;border:0"></td></tr><tr><td bgcolor="${s.colour}" style="padding:34px 28px"><h1 style="${F}margin:0;font-size:32px;line-height:1.1;font-weight:800;color:${s.ink}">${esc(m.head)}</h1></td></tr><tr><td style="padding:28px 28px 12px">${p(hi)}${note ? p(note) : ''}${m.text.map(p).join('')}${rows}${list}${btn}${m.after.map(p).join('')}${p('Nathan\nLittle Upgrades')}</td></tr><tr><td bgcolor="#2D1B4E" style="padding:22px 28px"><p style="${F}margin:0;font-size:13px;line-height:1.6;color:#FEFBF2">Questions? Just reply to this email.<br><a href="https://www.littleupgrades.com.au" style="color:#FFC928">www.littleupgrades.com.au</a><br>Little Upgrades, Sydney. ABN 55 279 241 373</p></td></tr></table></td></tr></table></body></html>`;
  const text = [hi, note, ...m.text, ...(m.rows || []).map(r => `${r[0]}: ${r[1]}`), ...(m.list || []).map(x => '- ' + x), m.button ? `${m.button}: ${link}` : '', ...m.after, 'Nathan\nLittle Upgrades\nwww.littleupgrades.com.au\nABN 55 279 241 373'].filter(Boolean).join('\n\n');
  const missing = (t.need || []).filter(k => k === 'link' ? !link : !String(f[k] || '').trim());
  return { subject, html, text, missing, next: t.next };
}
