// One set of functions, two places to keep things: sample data in this browser, or Supabase.
const c = window.LU_CONFIG || {};
export const isDemo = !(c.url && c.key);
export const store = isDemo ? await (await import('./demo.js')).open() : await live();

async function live() {
  // The library is stored with the dashboard, so no outside site can change what runs here.
  await new Promise((r, x) => { const t = document.createElement('script'); t.src = 'supabase-js.js'; t.onload = r; t.onerror = x; document.head.append(t) });
  const hash = new URLSearchParams(location.hash.slice(1));
  const db = window.supabase.createClient(c.url, c.key);
  const ok = ({ data, error }) => { if (error) throw new Error(error.message); return data };
  return {
    async user() { const { data } = await db.auth.getSession(); if (!data.session) return null; return ok(await db.rpc('am_i_admin')) ? data.session.user.email : (await db.auth.signOut(), null) },
    async login(email, password) { ok(await db.auth.signInWithPassword({ email, password })); if (!await this.user()) throw new Error('That login isn’t an admin') },
    // Coming back from a password email: 'set' to choose a new one, 'expired' if the link is used up.
    arrived: hash.get('error_code') ? 'expired' : ['recovery', 'invite'].includes(hash.get('type')) ? 'set' : '',
    async session() { return !!(await db.auth.getSession()).data.session },
    async forgot(email) { ok(await db.auth.resetPasswordForEmail(email, { redirectTo: location.origin + location.pathname })) },
    async setPassword(password) { ok(await db.auth.updateUser({ password })) },
    logout: () => db.auth.signOut(),
    async jobs() { return ok(await db.from('jobs').select('*').order('created_at', { ascending: false }).limit(1000)) },
    async saveJob(j) { const { created_at, updated_at, ...row } = j; return ok(await db.from('jobs').upsert(row).select().single()) },
    async binJob(id, on) { ok(await db.from('jobs').update({ deleted_at: on ? new Date().toISOString() : null }).eq('id', id)) },
    async removeJob(id) { ok(await db.from('jobs').delete().eq('id', id)) },
    async emails(job) { return ok(await db.from('emails').select('*').eq('job_id', job).order('sent_at', { ascending: false })) },
    async send(mail) {
      const { data, error } = await db.functions.invoke('send-email', { body: mail });
      if (error) { let m; try { m = (await error.context.json()).error } catch { } throw new Error(m || 'The email didn’t send. Check your connection and try again.') }
      return data;
    },
    async enquiries() { return ok(await db.from('enquiries').select('*').order('created_at', { ascending: false }).limit(500)) },
    async saveEnquiry(e) { ok(await db.from('enquiries').update({ status: e.status, notes: e.notes }).eq('id', e.id)) },
    async addJobs(list) { ok(await db.from('jobs').insert(list)) },
    async receptionists() { return ok(await db.from('receptionists').select('*, receptionist_calls(seconds, outcome, test, created_at)').order('created_at', { referencedTable: 'receptionist_calls', ascending: false }).limit(1000, { referencedTable: 'receptionist_calls' })) },
    async saveReceptionist({ id, job_id, business, email_to, number, info }) {
      const row = { job_id, business, email_to, number, info, waiting: true }, q = db.from('receptionists');
      const { data, error } = await (id ? q.update(row).eq('id', id) : q.insert(row)).select().single();
      if (error) throw new Error(error.code === '23505' ? 'That number is already used by another client' : error.message);
      return data;
    },
    async makeReceptionist(body) {
      const { data, error } = await db.functions.invoke('receptionist', { body });
      if (error) { let m; try { m = (await error.context.json()).error } catch { } throw new Error(m || 'That didn’t go through. Check your connection and try again.') }
      return data;
    },
    async links() { return Object.fromEntries(ok(await db.from('payment_links').select('*')).map(r => [r.option_id, r.url])) },
    async saveLink(option_id, url) { ok(url ? await db.from('payment_links').upsert({ option_id, url }) : await db.from('payment_links').delete().eq('option_id', option_id)) },
  };
}
