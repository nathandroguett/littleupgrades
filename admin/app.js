import { SERVICES, service, option, stagesOf, stageName, priceText, firstBill, money, emailsFor, buildEmail, safeLink, esc } from './emails.js?v=dd8d10c8';
import { store, isDemo } from './data.js?v=dd8d10c8';
import { FIELDS, GUIDE, LATER, instructions, greetingFor, phone, showPhone } from './receptionist.js?v=dd8d10c8';
const $ = s => document.querySelector(s), app = $('#app'), dlg = $('#dlg'), info = $('#info');
let jobs = [], gone = [], enqs = [], recs = [], links = {}, tab = 'jobs', draft = null, find = '', logo;
const shut = ['done', 'ended'], openJobs = () => jobs.filter(j => !shut.includes(j.stage));
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` };
const nice = d => new Date(d.slice(0, 10) + 'T12:00').toLocaleDateString('en-AU', { weekday: 'short', day: 'numeric', month: 'short' });
const stamp = d => new Date(d).toLocaleString('en-AU', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
let tt; const toast = m => { const t = $('#toast'); (info.open ? info : dlg.open ? dlg : document.body).append(t); t.textContent = m; t.hidden = false; clearTimeout(tt); tt = setTimeout(() => t.hidden = true, 4500) };
const guard = fn => async (...a) => { try { await fn(...a) } catch (e) { toast(e.message || 'Something went wrong. Try again.') } };
const opts = (list, sel) => list.map(([v, t]) => `<option value="${esc(v)}"${v === sel ? ' selected' : ''}>${esc(t)}</option>`).join('');
const page = () => { const h = location.hash.slice(1); return h === 'triage' || h === 'deleted' || service(h) ? h : 'today' };

function due(j) {
  if (!j.due || shut.includes(j.stage)) return '';
  const t = today(); return j.due < t ? `<span class="late">Overdue, ${nice(j.due)}</span>` : j.due === t ? '<span class="late">Due today</span>' : `Due ${nice(j.due)}`;
}
const row = (j, where) => { const s = service(j.service); return `<button class="job" data-job="${esc(j.id)}"><span><b>${esc(j.business || j.name || j.email)}</b>${esc(j.business ? j.name : '')}</span><span class="opt">${esc(option(s, j.option).name)}${where ? `<br><span class="small">${esc(stageName(s, j.stage))}</span>` : ''}</span><span class="due">${due(j)}</span><span class="go">Open</span></button>` };

function login(msg = '') {
  app.innerHTML = `<div class="login"><div class="l"><img src="img/logo.svg" alt="Little Upgrades"></div><div><form id="lf"><h1>Admin</h1>${isDemo ? '<p class="f">This is the preview, filled with sample clients. The real one will ask for your email and password here.</p><button class="btn">Open the dashboard</button>' : `<div class="f"><label for="le">Email</label><input id="le" type="email" autocomplete="username" required></div><div class="f"><label for="lp">Password</label><input id="lp" type="password" autocomplete="current-password" required></div><button class="btn">Log in</button> <button class="link" type="button" id="fg" style="margin-left:14px">Forgot password?</button>`}<p class="warn" role="alert">${esc(msg)}</p></form></div></div>`;
  $('#lf').onsubmit = async e => { e.preventDefault(); const b = $('#lf .btn'); b.disabled = true; try { await store.login($('#le')?.value, $('#lp')?.value); await load() } catch (x) { b.disabled = false; $('#lf .warn').textContent = x.message } };
  if ($('#fg')) $('#fg').onclick = async () => { const w = $('#lf .warn'); if (!$('#le').value || !$('#le').checkValidity()) return w.textContent = 'Type your email above first.'; try { await store.forgot($('#le').value.trim()); w.textContent = 'Check your email for a link to choose a new password. It works once.' } catch (x) { w.textContent = x.message } };
}
function choosePassword() {
  app.innerHTML = `<div class="login"><div class="l"><img src="img/logo.svg" alt="Little Upgrades"></div><div><form id="lf"><h1>Choose a password</h1><input type="text" autocomplete="username" hidden><div class="f"><label for="lp">New password</label><input id="lp" type="password" autocomplete="new-password" minlength="12" required><p class="small" style="margin-top:6px">At least 12 characters.</p></div><button class="btn">Save and open the dashboard</button><p class="warn" role="alert"></p></form></div></div>`;
  $('#lf').onsubmit = async e => { e.preventDefault(); const b = $('#lf .btn'); b.disabled = true; try { await store.setPassword($('#lp').value); await store.user() ? await load() : login('Password saved, but this login isn’t an admin yet.') } catch (x) { b.disabled = false; $('#lf .warn').textContent = x.message } };
}
async function load() { [jobs, links, enqs, recs] = await Promise.all([store.jobs(), store.links(), store.enquiries(), store.receptionists()]); sortBin(); draw() }
// Deleted jobs stay in the database, but only show in the Deleted tab.
function sortBin() { gone = jobs.filter(j => j.deleted_at).sort((a, b) => b.deleted_at.localeCompare(a.deleted_at)); jobs = jobs.filter(j => !j.deleted_at) }

function draw() {
  const p = page(), s = service(p), count = id => openJobs().filter(j => j.service === id && j.stage !== 'live').length;
  app.innerHTML = `<div class="shell"><nav class="side" aria-label="Pages"><img src="img/logo-dark.svg" alt="Little Upgrades"><a href="#today"${p === 'today' ? ' aria-current="page"' : ''}>Today</a><a href="#triage"${p === 'triage' ? ' aria-current="page"' : ''}>Triage<span class="n">${enqs.filter(e => e.status === 'new').length || ''}</span></a>${SERVICES.map(x => `<a href="#${x.id}"${x.id === p ? ' aria-current="page"' : ''}>${x.name}<span class="n">${count(x.id) || ''}</span></a>`).join('')}<a href="#deleted"${p === 'deleted' ? ' aria-current="page"' : ''}>Deleted<span class="n">${gone.length || ''}</span></a><button class="link" id="out">Log out</button></nav><div>${isDemo ? '<div class="demo"><span>Preview with sample clients. Nothing here is emailed.</span><button class="link" id="reset">Reset the sample</button></div>' : ''}<main></main></div></div>`;
  $('#out').onclick = guard(async () => { await store.logout(); login() });
  if (isDemo) $('#reset').onclick = guard(async () => { store.reset(); draft = null; await load(); toast('Sample data reset') });
  $('.side [aria-current]').scrollIntoView({ block: 'nearest', inline: 'center' });
  s ? drawService(s) : p === 'triage' ? drawTriage() : p === 'deleted' ? drawDeleted() : drawToday();
}
function drawToday() {
  const o = openJobs(), t = today(), wk = new Date(); wk.setDate(wk.getDate() + 7);
  const pay = o.filter(j => j.stage === 'pay'), monthly = jobs.filter(j => j.stage === 'live').reduce((n, j) => n + (option(service(j.service), j.option).month || 0), 0);
  $('main').innerHTML = `<header class="head" style="background:var(--y)"><h1>${new Date().toLocaleDateString('en-AU', { weekday: 'long', day: 'numeric', month: 'long' })}</h1><button class="btn" data-new="">Add a job</button></header><div class="main"><div class="sum"><p><b>${enqs.filter(e => e.status === 'new').length}</b><a href="#triage">new enquiries</a></p><p><b>${o.filter(j => j.stage !== 'live').length}</b>jobs on the go</p><p><b>${o.filter(j => j.due && j.due <= t).length}</b>due or overdue</p><p><b>${money(pay.reduce((n, j) => n + firstBill(option(service(j.service), j.option)), 0))}</b>waiting to be paid</p><p><b>${money(monthly)}</b>coming in each month</p></div><div class="f"><label for="find">Find a client</label><input id="find" type="search" value="${esc(find)}" placeholder="Name, business or email"></div><div id="lists"></div></div>`;
  const lists = () => {
    const q = find.trim().toLowerCase();
    const g = (h, l, none) => `<section class="grp"><h2>${h}<span>${l.length}</span></h2>${l.map(j => row(j, 1)).join('') || `<p class="empty">${none}</p>`}</section>`;
    if (q) return $('#lists').innerHTML = g('Matching jobs', jobs.filter(j => [j.name, j.business, j.email].join(' ').toLowerCase().includes(q)), 'No clients match that.');
    const byDue = l => l.sort((a, b) => (a.due || '9').localeCompare(b.due || '9'));
    $('#lists').innerHTML = g('Needs you first', byDue(o.filter(j => j.stage === 'new' || (j.due && j.due <= t))), 'You’re all caught up.') + g('Coming up', byDue(o.filter(j => j.stage !== 'new' && j.due > t)), 'Nothing with a due date.');
  };
  $('#find').oninput = e => { find = e.target.value; lists() }; lists();
}
function drawDeleted() {
  $('main').innerHTML = `<header class="head" style="background:#D9D0E3"><div><h1>Deleted</h1><p>Bring a job back and it returns to the stage it was in.</p></div></header><div class="main"><section class="grp"><h2>Deleted jobs<span>${gone.length}</span></h2>${gone.map(j => { const s = service(j.service); return `<div class="job bin"><span><b>${esc(j.business || j.name || j.email)}</b>${esc(j.business ? j.name : '')}</span><span class="opt">${esc(option(s, j.option).name)}<br><span class="small">${esc(stageName(s, j.stage))}</span></span><span class="due">Deleted ${stamp(j.deleted_at)}</span><span class="acts"><button class="btn alt" data-back="${esc(j.id)}">Bring back</button><button class="link" data-purge="${esc(j.id)}">Delete for good</button></span></div>` }).join('') || '<p class="empty">No deleted jobs.</p>'}</section></div>`;
  document.querySelectorAll('[data-back]').forEach(b => b.onclick = guard(async () => { const j = gone.find(x => x.id === b.dataset.back); b.disabled = true; try { await store.binJob(j.id, false) } catch (x) { b.disabled = false; throw x } await load(); toast(`${j.business || j.name || 'Job'} is back in ${service(j.service).name}`) }));
  document.querySelectorAll('[data-purge]').forEach(b => b.onclick = guard(async () => { if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'Can’t be undone. Click again'; return } await store.removeJob(b.dataset.purge); await load(); toast('Deleted for good') }));
}
function drawTriage() {
  const g = (h, k, none) => { const l = enqs.filter(e => k.includes(e.status)); return `<section class="grp"><h2>${h}<span>${l.length}</span></h2>${l.map(e => `<button class="job" data-enq="${esc(e.id)}"><span><b>${esc(e.business || e.name)}</b>${esc(e.business ? e.name : '')}</span><span class="opt">${esc(e.services.map(x => service(x)?.name).filter(Boolean).join(', ') || 'No service picked')}</span><span class="due">${e.source === 'phone' ? 'Phone call' : 'Website'}, ${stamp(e.created_at)}</span><span class="go">Open</span></button>`).join('') || `<p class="empty">${none}</p>`}</section>` };
  $('main').innerHTML = `<header class="head" style="background:var(--o)"><div><h1>Triage</h1><p>Website enquiries and phone messages land here. Contact them, then add them to the services they want.</p></div></header><div class="main">${g('To contact', ['new'], 'No new enquiries.')}${g('Contacted, waiting to hear', ['contacted'], 'Nobody waiting.')}<details><summary>Sorted</summary>${g('Added to a service', ['added'], 'None yet.')}${g('Not going ahead', ['closed'], 'None.')}</details></div>`;
}
function openEnq(e) {
  const tel = e.phone.replace(/[^\d+]/g, '');
  dlg.innerHTML = `<header style="background:var(--o)"><h2 id="dh">${esc(e.business || e.name)}</h2><button class="btn alt" id="x" type="button">Close</button></header><div class="b"><div class="cols"><div>
<p class="lab">${esc(e.name)}</p>${e.email ? `<p><a href="mailto:${esc(encodeURIComponent(e.email).replace('%40', '@'))}">${esc(e.email)}</a></p>` : ''}${tel ? `<p><a href="tel:${esc(tel)}">${esc(e.phone)}</a></p>` : '<p class="small">No phone number given.</p>'}<p class="small" style="margin:6px 0 16px">${e.source === 'phone' ? 'Rang' : 'Sent from the website'} ${stamp(e.created_at)}</p>
<p class="lab">What they said</p><p style="white-space:pre-wrap;overflow-wrap:anywhere;margin-bottom:18px">${esc(e.message || 'No message.')}</p>${e.transcript ? `<details style="margin:0 0 18px;padding:0"><summary>Read the whole call${e.seconds ? `, ${Math.floor(e.seconds / 60)}m ${e.seconds % 60}s` : ''}</summary><p class="small" style="white-space:pre-wrap;overflow-wrap:anywhere;max-height:300px;overflow-y:auto" tabindex="0">${esc(e.transcript)}</p></details>` : ''}
<div class="f"><label for="q-notes">Your notes</label><textarea id="q-notes" rows="4">${esc(e.notes)}</textarea></div></div><div>
<p class="lab">Add them to</p><ul class="steps">${SERVICES.map(s => `<li><label class="ck"><input type="checkbox" data-svc="${s.id}"${e.services.includes(s.id) ? ' checked' : ''}><span style="text-decoration:none;color:inherit">${s.name}</span></label>${s.options.length > 1 ? `<select data-opt="${s.id}" aria-label="${s.name} option" style="margin-bottom:10px"${e.services.includes(s.id) ? '' : ' hidden'}>${opts(s.options.map(o => [o.id, `${o.name}, ${priceText(o)}`]))}</select>` : ''}</li>`).join('')}</ul></div></div>
<div class="acts" style="margin-top:22px"><button class="btn" id="q-add"></button>${e.status === 'contacted' ? '<button class="btn alt" id="q-new">Save notes</button>' : '<button class="btn alt" id="q-con">Mark as contacted</button>'}${e.status === 'closed' ? '' : '<button class="link" id="q-no">Not going ahead</button>'}</div></div>`;
  const picked = () => [...dlg.querySelectorAll('[data-svc]:checked')].map(i => i.dataset.svc);
  const label = () => { const n = picked().length, b = $('#q-add'); b.textContent = n > 1 ? `Add to ${n} services` : n ? `Add to ${service(picked()[0]).name}` : 'Add to a service'; b.disabled = !n };
  dlg.querySelectorAll('[data-svc]').forEach(i => i.onchange = () => { const o = dlg.querySelector(`[data-opt="${i.dataset.svc}"]`); if (o) o.hidden = !i.checked; label() }); label();
  const save = async (status, msg) => { await store.saveEnquiry({ ...e, status, notes: $('#q-notes').value.trim() }); dlg.close(); await load(); toast(msg) };
  $('#x').onclick = () => dlg.close();
  if ($('#q-con')) $('#q-con').onclick = guard(() => save('contacted', 'Marked as contacted'));
  if ($('#q-new')) $('#q-new').onclick = guard(() => save('contacted', 'Notes saved'));
  if ($('#q-no')) $('#q-no').onclick = guard(() => save('closed', 'Moved to Not going ahead'));
  $('#q-add').onclick = guard(async () => {
    const b = $('#q-add'), list = picked(), notes = [e.message, $('#q-notes').value.trim()].filter(Boolean).join('\n\n').slice(0, 5000); b.disabled = true;
    try { await store.addJobs(list.map(id => ({ service: id, option: dlg.querySelector(`[data-opt="${id}"]`)?.value || service(id).options[0].id, stage: 'new', name: e.name, business: e.business, email: e.email, phone: e.phone, notes, due: null, done: [], rounds: 0 }))) } catch (x) { b.disabled = false; throw x }
    await save('added', `Added to ${list.map(id => service(id).name).join(' and ')}`);
  });
  dlg.showModal();
}
function drawService(s) {
  $('main').innerHTML = `<header class="head" style="background:${s.colour}"><div><h1>${s.name}</h1><p>${s.options.length < 3 ? s.options.map(o => s.options.length > 1 ? `${o.name}: ${priceText(o)}` : priceText(o)).join('<br>') : `From ${money(Math.min(...s.options.map(firstBill)))}`}</p></div><div class="acts">${s.id === 'receptionist' ? infoBtn : ''}<button class="btn" data-new="${s.id}">Add a job</button></div></header><div class="main"><div class="tabs" role="tablist"><button role="tab" data-tab="jobs" aria-selected="${tab === 'jobs'}">Jobs</button><button role="tab" data-tab="emails" aria-selected="${tab === 'emails'}">Emails</button></div><div id="body"></div></div>`;
  if (tab === 'emails') return drawMail(s);
  const mine = jobs.filter(j => j.service === s.id);
  $('#body').innerHTML = mine.length ? stagesOf(s).map(k => { const l = mine.filter(j => j.stage === k); return l.length ? `<section class="grp"><h2>${stageName(s, k)}<span>${l.length}</span></h2>${l.map(j => row(j)).join('')}</section>` : '' }).join('') : '<p class="empty">No jobs yet. Add one, or send a sign-up email and the job is added for you.</p>';
}

function drawMail(s) {
  if (draft?.service !== s.id) draft = { service: s.id, tpl: 'signup', option: s.options[0].id, email: '', name: '', business: '', link: '', number: '', date: '', note: '', move: true };
  const d = draft, list = emailsFor(s.id), t = list.find(e => e.id === d.tpl) || list[0], job = jobs.find(j => j.id === d.job);
  const need = t.need || [], pay = t.id === 'signup';
  if (pay && !d.link) d.link = links[d.option] || '';
  $('#body').innerHTML = `<div class="mail"><form id="mf"><div class="f"><label for="tpl">Which email?</label><select id="tpl">${opts(list.map(e => [e.id, e.name]), t.id)}</select></div>
<div class="f"><label for="email">Client’s email</label><input id="email" type="email" required value="${esc(d.email)}" autocomplete="off"></div>
<div class="two"><div class="f"><label for="name">First name</label><input id="name" value="${esc(d.name)}" autocomplete="off"></div><div class="f"><label for="business">Business</label><input id="business" value="${esc(d.business)}" autocomplete="off"></div></div>
${s.options.length > 1 ? `<div class="f"><label for="option">What they’re getting</label><select id="option">${opts(s.options.map(o => [o.id, `${o.name}, ${priceText(o)}`]), d.option)}</select></div>` : ''}
${need.includes('link') ? `<div class="f"><label for="link">${pay ? 'Payment link' : 'Link to the files'}</label><input id="link" type="url" value="${esc(d.link)}" placeholder="https://"></div>` : ''}
${need.includes('number') ? `<div class="f"><label for="number">Their receptionist’s number</label><input id="number" type="tel" value="${esc(d.number)}"></div>` : ''}
${need.includes('date') ? `<div class="f"><label for="date">Last day of service</label><input id="date" value="${esc(d.date)}" placeholder="31 January 2027"></div>` : ''}
<div class="f"><label for="note">Personal message (optional)</label><textarea id="note" rows="3">${esc(d.note)}</textarea></div>
${t.next ? `<label class="ck"><input type="checkbox" id="move"${d.move ? ' checked' : ''}><span>${job ? 'Move the job to' : 'Save as a job in'} “${esc(stageName(s, nextStage(s, t, d.option)))}”</span></label>` : ''}
<button class="btn" type="submit"></button><p class="warn" id="why"></p></form><div><p class="subj" id="subj"></p><iframe id="pv" title="Email preview" sandbox=""></iframe></div></div>
<details><summary>Saved payment links</summary><p class="small">Saved links fill themselves in on the sign-up email.</p><div class="links">${s.options.map(o => `<div><label for="pl-${o.id}">${esc(o.name)}</label><input id="pl-${o.id}" data-pl="${o.id}" type="url" value="${esc(links[o.id] || '')}" placeholder="https://buy.stripe.com/…"></div>`).join('')}</div></details>`;
  const show = () => {
    const m = buildEmail(t.id, d, logo); $('#subj').textContent = 'Subject: ' + m.subject; $('#pv').srcdoc = m.html;
    const bad = !/^\S+@\S+\.\S+$/.test(d.email.trim()), w = { link: pay ? 'Add a payment link that starts with https://' : 'Add a link to the files that starts with https://', number: 'Add their receptionist’s number', date: 'Add the last day of service' };
    $('#mf .btn').textContent = bad ? 'Send' : `Send to ${d.email.trim()}`; $('#mf .btn').disabled = bad || m.missing.length > 0;
    $('#why').textContent = bad ? (d.email ? 'That email address doesn’t look finished' : '') : m.missing.map(k => w[k]).join('. '); return m;
  };
  let wait; $('#mf').oninput = e => {
    const i = e.target.id, v = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    if (i === 'tpl') { d.tpl = v; d.link = ''; return drawMail(s) }
    if (i === 'option') { d.option = v; if (pay) d.link = ''; return drawMail(s) }
    d[i] = v; clearTimeout(wait); wait = setTimeout(show, 200);
  };
  $('#mf').onsubmit = async e => {
    e.preventDefault(); clearTimeout(wait); const m = show(), b = $('#mf .btn'); if (b.disabled) return; b.disabled = true; b.textContent = 'Sending…';
    try {
      const to = d.email.trim(); let j = job;
      if (!j && t.next && d.move) j = await store.saveJob({ service: s.id, option: d.option, stage: 'new', name: d.name.trim(), business: d.business.trim(), email: to, phone: '', due: null, done: [], rounds: 0, notes: '' });
      const out = buildEmail(t.id, d); // same words as the preview, with the logo from the website
      const r = await store.send({ template: t.id, email: to, subject: out.subject, html: out.html, text: out.text, job_id: j?.id || null });
      if (j && t.next && d.move) await store.saveJob({ ...j, stage: nextStage(s, t, j.option) });
      draft = null; tab = 'jobs'; await load(); toast(r?.sample ? 'Sample only: no email was sent' : `Sent to ${to}`);
    } catch (x) { const all = await store.jobs().catch(() => null); if (all) { jobs = all; sortBin() } show(); toast(x.message) }
  };
  document.querySelectorAll('[data-pl]').forEach(i => i.onchange = guard(async () => { const v = i.value.trim(), u = v ? safeLink(v) : ''; if (v && !u) return toast('Payment links start with https://'); await store.saveLink(i.dataset.pl, u); links = await store.links(); if (pay && d.option === i.dataset.pl) { d.link = u; $('#link').value = u; show() } toast(u ? 'Link saved' : 'Link removed') }));
  show();
}
const nextStage = (s, t, o) => t.next === 'done' && option(s, o).month ? 'live' : t.next;

async function openJob(j) {
  const isNew = !j.id, s = service(j.service), sent = isNew ? [] : await store.emails(j.id);
  dlg.innerHTML = `<header style="background:${s.colour}"><h2 id="dh">${isNew ? 'Add a job' : esc(j.business || j.name || j.email)}</h2><button class="btn alt" id="x" type="button">Close</button></header><form class="b" id="jf"><div class="cols"><div>
${isNew ? `<div class="f"><label for="j-service">Service</label><select id="j-service">${opts(SERVICES.map(x => [x.id, x.name]), s.id)}</select></div>` : ''}
<div class="f"><label for="j-option">What they’re getting</label><select id="j-option">${opts(s.options.map(o => [o.id, `${o.name}, ${priceText(o)}`]), j.option)}</select></div>
<div class="two"><div class="f"><label for="j-stage">Stage</label><select id="j-stage">${opts(stagesOf(s).map(k => [k, stageName(s, k)]), j.stage)}</select></div><div class="f"><label for="j-due">Due</label><input id="j-due" type="date" value="${esc(j.due || '')}"></div></div>
<div class="f"><label for="j-business">Business</label><input id="j-business" value="${esc(j.business)}"></div>
<div class="f"><label for="j-name">First name</label><input id="j-name" value="${esc(j.name)}"></div>
<div class="f"><label for="j-email">Email</label><input id="j-email" type="email" value="${esc(j.email)}"></div>
<div class="f"><label for="j-phone">Phone</label><input id="j-phone" type="tel" value="${esc(j.phone)}"></div></div><div>
${s.id === 'receptionist' && !isNew ? `<button class="btn" type="button" id="setup" style="width:100%">Set up the receptionist</button><p class="small" style="margin:8px 0 18px">${recState(recs.find(r => r.job_id === j.id))}</p>` : ''}<p class="lab">Steps</p><ul class="steps">${s.steps.map((x, i) => `<li><label class="ck"><input type="checkbox" data-step="${i}"${(j.done || []).includes(i) ? ' checked' : ''}><span>${x}</span></label></li>`).join('')}</ul>
${s.id === 'receptionist' ? '' : `<div class="f"><label for="j-rounds">Rounds of changes used</label><select id="j-rounds">${opts([0, 1, 2, 3, 4, 5, 6].map(n => [String(n), n > 2 ? `${n} (${money((n - 2) * 50)} extra to bill)` : `${n} of 2 included`]), String(j.rounds || 0))}</select></div>`}
<div class="f"><label for="j-notes">Notes</label><textarea id="j-notes" rows="4">${esc(j.notes)}</textarea></div>
${isNew ? '' : `<p class="lab">Emails sent</p>${sent.length ? `<ul class="log">${sent.map(e => `<li><b>${esc(e.subject)}</b><br>${stamp(e.sent_at)}</li>`).join('')}</ul>` : '<p class="small">None yet.</p>'}`}</div></div>
<div class="acts" style="margin-top:22px"><button class="btn">Save</button>${isNew ? '' : '<button class="btn alt" type="button" id="mailit">Save and email client</button><button class="link" type="button" id="del">Delete job</button>'}</div></form>`;
  const read = () => ({ ...j, ...Object.fromEntries(['option', 'stage', 'business', 'name', 'email', 'phone', 'notes'].map(k => [k, $('#j-' + k).value.trim()])), due: $('#j-due').value || null, rounds: Number($('#j-rounds')?.value || 0), done: [...dlg.querySelectorAll('[data-step]:checked')].map(i => Number(i.dataset.step)) });
  $('#x').onclick = () => dlg.close();
  if (isNew) $('#j-service').onchange = e => { const n = service(e.target.value); openJob({ ...read(), service: n.id, option: n.options[0].id, stage: 'new', done: [] }) };
  $('#jf').onsubmit = guard(async e => { e.preventDefault(); const n = read(); if (!n.name && !n.business && !n.email) return toast('Add a name, business or email'); await store.saveJob(n); dlg.close(); await load(); toast('Saved') });
  if (!isNew) {
    $('#mailit').onclick = guard(async () => {
      if (!$('#jf').reportValidity()) return; if (!$('#j-email').value.trim()) return toast('Add their email first'); const n = await store.saveJob(read()); dlg.close();
      const tpl = { new: 'signup', pay: 'details', doing: s.id === 'receptionist' ? 'live' : 'check', check: 'final', live: s.id === 'promotional' ? 'monthly' : 'cancel' }[n.stage] || emailsFor(s.id)[0].id;
      draft = { service: s.id, tpl, option: n.option, email: n.email, name: n.name, business: n.business, link: '', number: showPhone(recs.find(r => r.job_id === n.id)?.number), date: '', note: '', move: true, job: n.id }; tab = 'emails'; jobs = await store.jobs(); sortBin();
      if (page() === s.id) draw(); else { keepDraft = true; location.hash = s.id }
    });
    if ($('#setup')) $('#setup').onclick = guard(async () => { if (!$('#jf').reportValidity()) return; const n = await store.saveJob(read()); await load(); openSetup(n) });
    $('#del').onclick = guard(async () => { await store.binJob(j.id, true); dlg.close(); await load(); toast('Moved to Deleted') });
  }
  if (!dlg.open) dlg.showModal();
}
const infoBtn = '<button class="i" type="button" data-guide aria-label="How to set up a receptionist" title="How to set up a receptionist"><span aria-hidden="true">i</span></button>';
const recState = r => !r ? 'Not started. Their business details go in here.' : !r.vapi_assistant_id ? 'Details saved. The receptionist hasn’t been made yet.' : r.waiting ? 'You’ve changed the details, but she hasn’t been updated yet.' : `She’s up to date${r.number ? ' on ' + showPhone(r.number) : ', but has no number yet'}.`;
function openGuide() {
  const li = ([h, t, l]) => `<h3>${h}</h3><p>${t}</p>${l ? `<ul>${l.map(x => `<li>${x}</li>`).join('')}</ul>` : ''}`;
  info.innerHTML = `<header style="background:var(--m)"><h2 id="ih">How to set up a receptionist</h2><button class="btn alt" id="ix" type="button">Close</button></header><div class="b guide"><ol>${GUIDE.map(g => `<li>${li(g)}</li>`).join('')}</ol><h2>Later on</h2>${LATER.map(li).join('')}</div>`;
  $('#ix').onclick = () => info.close(); info.showModal(); info.scrollTop = 0;
}
// A client's receptionist: what she knows, her number and who gets the messages.
function openSetup(j) {
  let r = recs.find(x => x.job_id === j.id) || { job_id: j.id, business: j.business || '', email_to: j.email || '', number: '', info: {} };
  const month = new Date(); month.setDate(1); month.setHours(0, 0, 0, 0);
  const calls = (r.receptionist_calls || []).filter(c => !c.test && new Date(c.created_at) >= month), mins = Math.ceil(calls.reduce((n, c) => n + c.seconds, 0) / 60), lost = calls.filter(c => c.outcome === 'failed').length, isLive = ['live', 'ended'].includes(j.stage);
  dlg.innerHTML = `<header style="background:var(--y)"><h2 id="dh">Receptionist for ${esc(j.business || j.name || j.email)}</h2><div class="acts hd">${infoBtn}<button class="btn alt" id="x" type="button">Close</button></div></header><form class="b" id="rf">
<p id="r-state" style="font-weight:700;margin-bottom:6px">${recState(r.id && r)}</p>${calls.length ? `<p class="small">This month: ${calls.length} ${calls.length === 1 ? 'call' : 'calls'}, ${mins} of 200 minutes used.</p>` : ''}${lost ? `<p class="warn">${lost} ${lost === 1 ? 'message' : 'messages'} didn’t reach the client. We emailed ${lost === 1 ? 'it' : 'them'} to you instead.</p>` : ''}
<div class="cols" style="margin-top:20px"><div class="f"><label for="r-business">Business</label><input id="r-business" required maxlength="150" value="${esc(r.business)}"></div>
<div class="f"><label for="r-number">Receptionist’s number</label><input id="r-number" type="tel" value="${esc(showPhone(r.number))}" placeholder="02 0000 0000" aria-describedby="h-number"><p class="small" id="h-number">The one you bought in Crazytel. You can add it later.</p></div></div>
<div class="f"><label for="r-email">Send call messages to</label><input id="r-email" type="email" required maxlength="254" value="${esc(r.email_to)}" aria-describedby="h-email"><p class="small" id="h-email">${isLive ? 'This job is live, so every message goes to this address.' : 'The client’s email. While you’re testing, messages come to you instead. They switch to this address when the job moves to Live.'}</p></div>
${FIELDS.map(([k, l, h, n]) => `<div class="f"><label for="i-${k}">${l}</label>${n === 1 ? `<input id="i-${k}" data-i="${k}" maxlength="200" value="${esc(r.info[k])}" aria-describedby="h-${k}">` : `<textarea id="i-${k}" data-i="${k}" rows="${n}" maxlength="6000" aria-describedby="h-${k}">${esc(r.info[k])}</textarea>`}<p class="small" id="h-${k}">${h}</p></div>`).join('')}
<details><summary>Read everything she’s told</summary><p class="small" id="r-all" tabindex="0" style="white-space:pre-wrap;overflow-wrap:anywhere;max-height:340px;overflow-y:auto"></p></details>
${r.sip ? `<div class="sip"><p class="lab">Address for the Crazytel AI Bridge</p><code>${esc(r.sip)}</code><button class="link" type="button" id="cp">Copy</button></div>` : ''}
<div class="acts" style="margin-top:22px"><button class="btn" id="r-make">${r.vapi_assistant_id ? 'Update the receptionist' : 'Make the receptionist'}</button><button class="btn alt" type="button" id="r-save">Save for later</button></div><p class="warn" id="r-why" role="alert"></p></form>`;
  const read = () => ({ ...r, business: $('#r-business').value.trim(), email_to: $('#r-email').value.trim(), number: phone($('#r-number').value), info: Object.fromEntries([...dlg.querySelectorAll('[data-i]')].map(e => [e.dataset.i, e.value.trim()]).filter(e => e[1])) });
  const all = () => { const n = read(); $('#r-all').textContent = `She answers with: “${greetingFor(n)}”\n\n${instructions(n)}` }; all();
  let touched = false; $('#rf').oninput = () => { touched = true; $('#r-why').textContent = ''; all() };
  $('#x').onclick = async () => { if (touched && !$('#x').dataset.sure) { $('#x').dataset.sure = 1; $('#x').textContent = 'Close without saving'; return } dlg.close() };
  if ($('#cp')) $('#cp').onclick = async () => { try { await navigator.clipboard.writeText(r.sip); toast('Copied') } catch { getSelection().selectAllChildren(dlg.querySelector('.sip code')); toast('Press Ctrl and C to copy it') } };
  const save = async () => { const n = read(); if (n.number === null) { $('#r-number').focus(); throw new Error('That doesn’t look like an Australian phone number') } r = { ...r, ...await store.saveReceptionist(n) }; touched = false; return r };
  const act = fn => async () => { if (!$('#rf').reportValidity()) return; const bs = [$('#r-make'), $('#r-save')], was = bs[0].textContent; bs.forEach(b => b.disabled = true); try { await fn(bs[0]) } catch (x) { bs.forEach(b => b.disabled = false); bs[0].textContent = was; $('#r-why').textContent = x.message; recs = await store.receptionists().catch(() => recs) } };
  $('#r-save').onclick = act(async () => { await save(); await load(); openSetup(j); toast('Saved') });
  $('#rf').onsubmit = e => { e.preventDefault(); act(async b => {
    if (!$('#i-about').value.trim() && !$('#i-services').value.trim()) { $('#i-about').focus(); throw new Error('Add what the business does or its services first, so she has something to go on') }
    b.textContent = r.vapi_assistant_id ? 'Updating…' : 'Making her…'; const n = await save(), out = await store.makeReceptionist({ id: n.id, prompt: instructions(n), greeting: greetingFor(n) });
    await load(); openSetup(j); if (out.publish) $('#r-why').textContent = 'One more step: Vapi kept this as a draft. Open her in Vapi and press Publish.'; else toast(out.sample ? 'Sample only: nothing was made' : out.made ? 'She’s made' : 'She’s updated');
  })() };
  if (!dlg.open) dlg.showModal(); dlg.scrollTop = 0;
}
let keepDraft = false;
document.addEventListener('click', guard(async e => {
  const b = e.target.closest('[data-guide],[data-job],[data-enq],[data-new],[data-tab]'); if (!b) return;
  if ('guide' in b.dataset) return openGuide();
  if (b.dataset.tab) { tab = b.dataset.tab; draw(); $(`[data-tab=${tab}]`).focus() }
  else if (b.dataset.enq) openEnq(enqs.find(x => x.id === b.dataset.enq));
  else if (b.dataset.job) await openJob(jobs.find(j => j.id === b.dataset.job));
  else { const s = service(b.dataset.new) || SERVICES[0]; await openJob({ service: s.id, option: s.options[0].id, stage: 'new', business: '', name: '', email: '', phone: '', notes: '', due: null, done: [], rounds: 0 }) }
}));
addEventListener('hashchange', () => { if (!$('.shell')) return; if (!keepDraft) { tab = 'jobs'; draft = null } keepDraft = false; draw(); scrollTo(0, 0) });
// Coming back to this tab picks up new enquiries, unless you're in the middle of something.
addEventListener('focus', () => { if ($('.shell') && !dlg.open && !$('#mf') && !find) load().catch(() => { }) });
// The preview can't load pictures from the web, so it uses the logo stored with the dashboard.
try { const b = await (await fetch('img/logo.png')).blob(); logo = await new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result); f.readAsDataURL(b) }) } catch { }
const arrived = store.arrived;
if (arrived) history.replaceState(null, '', location.pathname);
try { arrived === 'set' && await store.session() ? choosePassword() : arrived === 'expired' ? login('That link has expired or was already used. Type your email and press Forgot password for a new one.') : await store.user() ? await load() : login() } catch (e) { login(e.message) }
