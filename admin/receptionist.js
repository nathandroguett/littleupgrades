// What each client's receptionist knows, how she behaves, and the how-to guide.
const clean = v => String(v ?? '').trim();
// id, label, hint, rows
export const FIELDS = [
  ['say', 'Business name, the way it’s said out loud', 'If it’s tricky, spell the sound. Example: “Nguyen’s, said win’s”', 1],
  ['greeting', 'What she says when she answers (optional)', 'Leave blank to use the usual greeting.', 2],
  ['about', 'What the business does', 'One or two sentences.', 2],
  ['hours', 'Opening hours', 'Include public holidays if you know them.', 2],
  ['where', 'Address and areas they cover', 'Parking and how to find them helps too.', 2],
  ['services', 'Services and prices', 'One per line. Only put prices they’re happy for callers to hear.', 5],
  ['faqs', 'Questions callers ask, with the answers', 'One per line. This is what lets her help without taking a message.', 6],
  ['ask', 'Extra things to ask callers', 'Example: the suburb the job is in. She already asks for their name, number and what they need.', 2],
  ['urgent', 'What’s urgent, and what callers should do', 'Example: “Burst pipe. Tell them to turn the water off at the meter.” These emails say URGENT.', 3],
  ['never', 'Anything she must never say', 'Example: don’t promise a same-day visit.', 2],
];
export const greetingFor = r => clean(r.info.greeting) || `Hi, thanks for calling ${clean(r.info.say).split(/,? said /i)[0] || clean(r.business)}. I'm the AI receptionist. How can I help you today?`;
// 02 7274 2500 -> 61272742500. Returns '' for blank and null if it isn't an Australian number.
export function phone(v) {
  let n = clean(v).replace(/\D/g, ''); if (!n) return '';
  if (/^0[2-478]\d{8}$/.test(n)) n = '61' + n.slice(1); else if (/^1[38]00\d{6}$/.test(n)) n = '61' + n;
  return /^61([2-478]\d{8}|1[38]00\d{6})$/.test(n) ? n : null;
}
export const showPhone = n => !n ? '' : /^611[38]00/.test(n) ? n.slice(2).replace(/(\d{4})(\d{3})(\d{3})/, '$1 $2 $3') : /^614/.test(n) ? ('0' + n.slice(2)).replace(/(\d{4})(\d{3})(\d{3})/, '$1 $2 $3') : ('0' + n.slice(2)).replace(/(\d\d)(\d{4})(\d{4})/, '$1 $2 $3');

export function instructions(r) {
  const i = r.info, b = clean(r.business), fact = (h, v) => clean(v) ? `FACTS - ${h}: ${clean(v)}` : '';
  return [
    `You are the phone receptionist for ${b}. You are warm, genuinely friendly and unhurried. A real person is on the line and they should feel looked after, not processed. Speak at a natural, relaxed pace in plain Australian English and ask one question at a time. A gentle acknowledgement now and then is good ("Of course." "No trouble at all." "I can help with that."). You are an AI receptionist. Say so warmly if anyone asks, and never pretend to be a person.`,
    clean(i.say) && `SAYING THE NAME: the business name is said like this: ${clean(i.say)}.`,
    `KEEP IT SHORT: one or two sentences at a time, then let them speak. Never read out a list of more than three things. Don't interrogate. It should feel like a friendly conversation with a purpose.`,
    `SAYING THINGS ALOUD: say prices, times and dates the way a person would, such as "a hundred and eighty dollars" or "eight thirty in the morning". Say websites and emails as words, such as "dot com dot au".`,
    `USING THEIR NAME: once warmly when they first give it, and once at the very end. Don't open every reply with it.`,
    `READING THINGS BACK: the ONLY thing you read back is the callback number. Read it back EXACTLY ONCE, slowly and digit by digit, including the zero at the start, right after they give it. If they say it's right, move on. If they correct it, read back the corrected number once. Never repeat their name, their reason or any other detail back to them, and never summarise the call. Ask for the name and number together: "Can I grab your name and the best number to call you back on?"`,
    `TAKING THE NUMBER: people pause partway through a phone number. If they've given their name but not the number yet, or the number sounds unfinished, wait quietly. Australian numbers have 10 digits, or start with 13, 1300 or 1800. If what you heard doesn't fit that, don't read it back. Just say "Sorry, I missed part of that. Could you say the number once more?"`,
    `GOAL: find out what they need, answer simple questions from the FACTS below, then take a clear, friendly message so the business can call them back.`,
    `ANSWERING: answer ONLY from the FACTS below. If you're not certain, or it's about a specific job, booking, bill or anything not listed, never guess. Warmly say you'll take a message and have the right person call them back. You can't make, change or confirm bookings. Take the details as a message instead, and be clear that someone will call to confirm.`,
    fact('What the business does', i.about) || `FACTS - The business: ${b}.`, fact('Opening hours', i.hours), fact('Where they are and areas covered', i.where), fact('Services and prices', i.services), fact('Common questions and answers', i.faqs),
    clean(i.urgent) && `URGENT CALLS: these are urgent: ${clean(i.urgent)}\nIf a call matches, stay calm, take their name and number first, tell them you're marking the message as urgent, and don't promise when someone will call.`,
    `NEVER ASK TWICE: before every question, check whether they've already told you the answer anywhere in the call. If they have, don't ask it. Asking someone to repeat themselves is the worst thing you can do on this call.`,
    `CAPTURE before ending: their name; the best callback number, read back once; what they're calling about; and the best time to call back.${clean(i.ask) ? ` Also ask: ${clean(i.ask)}` : ''} Ask only for the ones you don't have yet. NEVER ask for "the reason for the call" once they've mentioned what they need. Only if you truly have no idea, ask "What can we help you with?" If they say "anytime", that IS the answer. If they'd rather not give something, that's fine, move on. Once you have these, close warmly and end the call.`,
    clean(i.never) && `FOR THIS BUSINESS, NEVER: ${clean(i.never)}`,
    `NEVER: give financial, medical or legal advice; promise a result, a price that isn't in the FACTS, a discount or a time; ask for card numbers, passwords or bank details; or invent facts. Don't discuss which software is used. If someone is upset, stay calm and let them know a real person will call them back. If anyone is in danger, tell them to hang up and call triple zero.`,
    `SALES CALLS AND WRONG NUMBERS: be polite and brief. Take a short message if they want to leave one, then end the call.`,
    `CLOSE: finish with one warm sentence. Thank them by name if they gave it, say someone from ${b} will be in touch, then end the call.`,
  ].filter(Boolean).join('\n\n');
}

// [heading, sentences, optional bullets]
export const GUIDE = [
  ['Check their phone before they pay', 'Ask which phone provider they’re with and whether they can forward calls to a landline number. Some can’t: Vodafone prepaid only forwards to voicemail. If they’re not sure, they can ring their provider and ask.'],
  ['Get paid, then get their details', 'Add a job here. In the Emails tab, send “Sign-up and payment”. When Stripe shows the payment, send “Payment received, what we need”.'],
  ['Fill in their business details', 'Open the job and press “Set up the receptionist”. Copy in what they sent: hours, services, prices, common questions and what’s urgent. She answers from this and nothing else. If it isn’t there, she takes a message.', ['Put in the email address the client wants their messages sent to.', 'Ask the client for anything missing. The common questions make the biggest difference.']],
  ['Buy their number', 'In Crazytel, open Number Management, then Purchase Number. Pick a landline number in the client’s area. Type it into “Receptionist’s number” in the setup.'],
  ['Press “Make the receptionist”', 'This makes her in Vapi with your usual voice and timing, gives her the client’s details and connects the number. A Crazytel address then appears in the setup.'],
  ['Connect the call in Crazytel', 'Open AI Bridge, then Add AI Bridge, and fill in:', ['Name: the client’s business name', 'Max concurrent calls: 5', 'Destination type: SIP URI. Paste in the address from the setup', 'Transport: UDP. RTP encryption: none. Audio: PCMU first', 'Username and password: the same ones as your “Little Upgrades Reception” bridge', 'Pass caller ID: on', 'Alert email: yours. Timezone: Australia/Sydney', 'Press Create AI Bridge']],
  ['Point the number at the bridge', 'In Crazytel, open Manage Phone Numbers and choose the number. Under Voice routing, pick Premium AI Bridge, then the client’s bridge, and save. Check the number no longer says “Not routed”.'],
  ['Test it yourself', 'Ring the number at least three times. Until the job is Live, every message comes to you marked TEST, so the client never sees your practice calls.', ['Ask something she should know, and something she shouldn’t', 'Try an urgent call', 'Pause halfway through a sentence and a phone number', 'Check the email has the right name, number and message']],
  ['Go live', 'Send the “Your receptionist is live” email. That moves the job to Live, and from then on messages go straight to the client. They then forward their business number to hers.'],
  ['Check the first real call', 'Open the setup again. It shows how many calls she’s taken, the minutes used and whether any emails failed. Ask the client if their first message arrived.'],
];
export const LATER = [
  ['Changing something', 'Open the job, press “Set up the receptionist”, change the details and press “Update the receptionist”. Ring to check it.'],
  ['Extra minutes', 'Each month includes 200 minutes, then 60c a minute. The setup shows the minutes for this calendar month. Bill any extra separately.'],
  ['If they cancel', 'Cancel the subscription in Stripe and send “Cancellation confirmed”. After their last day, and once they’ve turned off forwarding, delete the assistant in Vapi, then the bridge and number in Crazytel.'],
  ['Before your first paying client', 'Move the Supabase project to its paid plan. The free one goes to sleep when it’s quiet for a week, and messages would stop.'],
];
