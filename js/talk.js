// Flag a question that looks wrong, and talk a call over with Claude.
//
// Flags are kept in saved progress (DB.flags) and, when the page runs inside Claude,
// in the artifact's shared database too, so they can be reviewed and fixed later.
// The chat and the "alternatives" list use Claude through the page's `sample`
// capability; outside Claude (e.g. the GitHub copy) those buttons don't appear.
'use strict';

const Talk = (() => {
  let key = null;            // which question the panel belongs to
  let mode = null;           // null | 'flag' | 'chat'
  let msgs = [];             // chat: [{role, content}], the first user message carries the context
  let seeded = false, busy = false, ctl = null, err = '', alts = null, altBusy = false, flagged = false, flagNote = '';
  let canAsk = null;         // null = not known yet, then true / false
  let sampleP = null, dbP = null;
  const hasClaude = () => !!(window.claude && typeof window.claude.use === 'function');
  const getSample = () => sampleP || (sampleP = hasClaude() ? window.claude.use('sample').catch(() => null) : Promise.resolve(null));
  const getDb = () => dbP || (dbP = hasClaude() ? window.claude.use('db').catch(() => null) : Promise.resolve(null));
  // Find out (after the first run of the page's scripts) whether Claude can be asked here.
  setTimeout(() => { if (!hasClaude()) { canAsk = false; return; } getSample().then(s => { canAsk = !!s; if (S && S.view === 'play' && S.answered) render(); }); }, 0);

  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const cardTxt = c => RANK[c] || String(c);
  const handTxt = h => [3, 2, 1, 0].map(s => SY[s] + (h[s].length ? h[s].map(cardTxt).join(' ') : '—')).join('  ');
  const shape = h => [3, 2, 1, 0].map(s => h[s].length).join('-');

  // Everything the player can see at this call, as plain text: system, options, auction, hand, the chart's answer.
  function context() {
    const i = S.order[S.pos], q = S.qs[i], st = q.steps[S.step], d = setDef(S.id), a = st.ans;
    const ac = !!(d && d.acol);
    const sys = ac
      ? `Acol: four-card majors, weak 1NT (12-14), RKCB. ${transfersOn(d) ? 'Transfers over 1NT.' : 'Natural responses to 1NT.'} ${jacobyOn(d) ? 'Jacoby 2NT over 1♥/1♠.' : ''} ${ogustOn(d) ? 'Ogust over weak twos.' : ''} ${helvicOn(d) ? 'Helvic Wriggle when our 1NT is doubled.' : ''}`
      : `Five-card majors, strong 1NT (15-17), RKCB${twoOneOn(d) ? ', 2/1 game forcing (1NT response semi-forcing)' : ''}. Losing trick count decides the level once a fit is found. ${ogustOn(d) ? 'Ogust over weak twos.' : 'Feature answers to 2NT over a weak two.'} ${helvicOn(d) ? 'Helvic Wriggle when our 1NT is doubled.' : ''}`;
    const opts = optsOn(d).map(k => OPTIONS[k].name).join(', ');
    const seats = { W: 'West (LHO)', N: 'North (partner)', E: 'East (RHO)', S: 'South (you)' };
    let seat = q.dealer;
    const auc = st.calls.map(b => { const s = `${seats[seat]}: ${plain(b)}`; seat = SEATS[(SEATS.indexOf(seat) + 1) % 4]; return s; });
    const also = (a.also || []).map(plain);
    return {
      sys: sys.replace(/\s+/g, ' ').trim(), opts, drill: d ? d.name : S.id, note: st.note || '',
      dealer: seats[q.dealer], auction: auc.length ? auc.join('; ') : '(you are first to call)',
      hand: handTxt(q.hand), hcp: hcp(q.hand), shape: shape(q.hand),
      chart: st.kind === 'num' ? String(a.bid) : plain(a.bid), also: also.join(', '), why: String(a.why || '').replace(/<[^>]+>/g, ''), rule: a.id || '',
      yours: S.answered ? (st.kind === 'num' ? String(S.answered) : plain(S.answered)) : '', num: st.kind === 'num',
    };
  }
  const ctxText = c => [
    `System: ${c.sys}`, c.opts ? `Optional conventions switched on: ${c.opts}.` : '', `Drill: ${c.drill}.${c.note ? ' ' + c.note.replace(/<[^>]+>/g, '') : ''}`,
    `Dealer: ${c.dealer}. Auction so far: ${c.auction}. It is South's turn.`,
    `South's hand: ${c.hand} (${c.hcp} HCP, ${c.shape} in ♠-♥-♦-♣).`,
    `The trainer's chart answer: ${c.chart}${c.also ? ` (also accepted: ${c.also})` : ''}. Its reason: ${c.why}`,
    c.yours ? `The player bid: ${c.yours}.` : '',
  ].filter(Boolean).join('\n');
  const GUIDE = 'You are a strong, plain-speaking bridge teacher helping a club player and his partner drill their bidding system in a trainer. '
    + 'Judge every call only from what South can see: his own hand and the auction so far. Never guess or assume the other hands. '
    + 'Answer within the system described, and say so when a call depends on a partnership agreement. '
    + 'Be honest: if the player\'s call is wrong, say so plainly; if the trainer\'s answer looks wrong, say so and suggest flagging it. '
    + 'Use British bridge terms. Keep answers short: a few short paragraphs or a short list, no headings, no tables, no markdown symbols.';

  // ---------- Flags ----------
  function flagRecord(c) {
    const i = S.order[S.pos];
    return { at: new Date().toISOString(), set: S.id, key: S.key, hand: i + 1, step: S.step + 1, drill: c.drill, system: c.sys, options: c.opts,
      dealer: c.dealer, auction: c.auction, cards: c.hand, chart: c.chart, also: c.also, reason: c.why, rule: c.rule, yours: c.yours, note: flagNote.trim() };
  }
  async function saveFlag() {
    const rec = flagRecord(context());
    DB.flags = (DB.flags || []).concat([rec]).slice(-200); save();
    flagged = true; mode = null; render();
    try { const db = await getDb(); if (db) await db.doc('flags/' + rec.at.replace(/[^0-9]/g, '') + '-' + Math.random().toString(36).slice(2, 7)).set(rec); } catch (e) { /* kept locally anyway */ }
  }
  const flagText = f => `${f.drill} · hand ${f.hand}, call ${f.step}\nDealer ${f.dealer}. Auction: ${f.auction}\nSouth: ${f.cards}\nTrainer says ${f.chart}${f.also ? ` (also ${f.also})` : ''}: ${f.reason}\n${f.yours ? `I bid ${f.yours}. ` : ''}${f.note ? 'Note: ' + f.note : ''}`.trim();

  // ---------- Claude ----------
  async function ask(text) {
    const sample = await getSample();
    if (!sample) { err = 'Claude isn\'t available here: open the trainer inside Claude to discuss a call.'; render(); return; }
    if (!msgs.length) msgs.push({ role: 'user', content: `${GUIDE}\n\n${ctxText(context())}\n\nQuestion: ${text}` });
    else msgs.push({ role: 'user', content: text });
    msgs.push({ role: 'assistant', content: '' });
    busy = true; err = ''; ctl = new AbortController(); render();
    try {
      const out = await sample(msgs.slice(0, -1), { modelTier: 'complex', cache: false, signal: ctl.signal, onText: ({ text }) => {
        msgs[msgs.length - 1].content = text;
        const el = document.getElementById('talk-last'); if (el) el.textContent = clean(text);
      } });
      msgs[msgs.length - 1].content = out.text;
    } catch (e) {
      if (e && e.code === 'not_granted') { canAsk = false; msgs = []; }
      else { err = e && e.code === 'rate_limited' ? 'Claude is busy: try again in a minute.' : 'That didn\'t work. Try again.'; msgs.pop(); msgs.pop(); }
    }
    busy = false; ctl = null; render();
  }
  async function alternatives() {
    const sample = await getSample();
    if (!sample) { err = 'Claude isn\'t available here.'; render(); return; }
    altBusy = true; err = ''; render();
    const c = context();
    const prompt = `${GUIDE}\n\n${ctxText(c)}\n\nList every sensible call South could make here (usually two to four, always including the trainer's answer${c.yours && c.yours !== c.chart ? ` and the player's ${c.yours}` : ''}). For each give a verdict and the reasoning in one or two sentences. Then say which you prefer and why. `
      + 'Reply with JSON only: {"calls":[{"call":"e.g. 4♥ or Pass","verdict":"best" | "good" | "possible" | "poor","why":"..."}],"prefer":"the call you prefer","summary":"one or two sentences"}';
    try {
      const v = await sample.json(prompt, { modelTier: 'complex' });
      alts = v && Array.isArray(v.calls) ? v : { calls: [], summary: 'No answer.' };
      mode = 'chat';
      if (!msgs.length) seeded = true, msgs.push({ role: 'user', content: `${GUIDE}\n\n${ctxText(c)}\n\nQuestion: what are the alternatives here?` }, { role: 'assistant', content: `${alts.calls.map(x => `${x.call} (${x.verdict}): ${x.why}`).join('\n')}\nI prefer ${alts.prefer}. ${alts.summary || ''}` });
    } catch (e) { err = e && e.code === 'not_granted' ? '' : 'That didn\'t work. Try again.'; if (e && e.code === 'not_granted') canAsk = false; }
    altBusy = false; render();
  }
  const clean = t => String(t).replace(/\*\*|__|^#+\s*/gm, '');

  // ---------- Drawing ----------
  function html(k) {
    if (k !== key) { key = k; mode = null; msgs = []; seeded = false; busy = false; err = ''; alts = null; altBusy = false; flagged = false; flagNote = ''; if (ctl) ctl.abort(); ctl = null; }
    const chatOK = canAsk !== false && hasClaude();
    const btns = `<div class="talk-btns">
      ${chatOK ? `<button class="ghost sm" id="t-alt" ${altBusy ? 'disabled' : ''}>${altBusy ? 'Asking Claude…' : 'Alternatives'}</button>
      <button class="ghost sm" id="t-chat" aria-pressed="${mode === 'chat'}">Discuss with Claude</button>` : ''}
      <button class="ghost sm" id="t-flag" ${flagged ? 'disabled' : ''} aria-pressed="${mode === 'flag'}">${flagged ? '⚑ Flagged' : '⚑ Flag as wrong'}</button></div>`;
    let body = '';
    if (alts) {
      body += `<div class="alts"><span class="eyebrow">Alternatives (Claude)</span>${alts.calls.map(x => `<div class="alt ${x.verdict === 'best' ? 'best' : x.verdict === 'poor' ? 'poor' : ''}"><b>${esc(x.call)}</b><span class="vd">${esc(x.verdict)}</span><p>${esc(clean(x.why))}</p></div>`).join('')}
        ${alts.prefer ? `<p class="pref"><b>Prefers ${esc(alts.prefer)}.</b> ${esc(clean(alts.summary || ''))}</p>` : ''}<p class="hint">Claude's view, judged from your hand and the auction only. The chart's answer still decides the score.</p></div>`;
    }
    if (mode === 'flag') body += `<div class="flagf"><label for="t-note">What looks wrong? (optional)</label><textarea id="t-note" rows="2" placeholder="e.g. 3♥ could be only four hearts">${esc(flagNote)}</textarea>
      <div class="actions"><button class="primary sm" id="t-save">Save flag</button><button class="ghost sm" id="t-cancel">Cancel</button></div></div>`;
    if (flagged) body += `<p class="hint">Flagged. It's listed on the home page; ask in the chat with Claude to have it fixed.</p>`;
    if (mode === 'chat') {
      const shown = msgs.map((m, j) => j === 0 ? { ...m, content: m.content.split('\n\nQuestion: ').pop() } : m);
      const from = seeded ? 2 : 0;
      body += `<div class="chat">${shown.map((m, j) => j < from ? '' : `<div class="msg ${m.role}"${j === shown.length - 1 && m.role === 'assistant' ? ' id="talk-last"' : ''}>${esc(clean(m.content || (busy ? 'Thinking…' : '')))}</div>`).join('')}
        ${msgs.length > from ? '' : `<div class="quick">${['Is my bid right too?', 'Why is the chart\'s call right?', 'What would you bid, and why?'].map(t => `<button class="ghost sm" data-q="${esc(t)}">${esc(t)}</button>`).join('')}</div>`}
        <form id="t-form" class="ask"><input id="t-in" type="text" autocomplete="off" placeholder="Ask about this call…" ${busy ? 'disabled' : ''}><button class="primary sm" ${busy ? 'disabled' : ''}>Send</button>${busy ? '<button type="button" class="ghost sm" id="t-stop">Stop</button>' : ''}</form></div>`;
    }
    if (err) body += `<p class="hint err">${esc(err)}</p>`;
    return `<div class="talk">${btns}${body}</div>`;
  }
  function wire(root) {
    const on = (id, f) => { const b = root.querySelector('#' + id); if (b) b.onclick = f; };
    on('t-flag', () => { mode = mode === 'flag' ? null : 'flag'; render(); const t = document.getElementById('t-note'); if (t) t.focus(); });
    on('t-cancel', () => { mode = null; render(); });
    on('t-save', () => { const t = document.getElementById('t-note'); flagNote = t ? t.value : ''; saveFlag(); });
    on('t-chat', () => { mode = mode === 'chat' ? null : 'chat'; render(); const t = document.getElementById('t-in'); if (t) t.focus({ preventScroll: true }); });
    on('t-alt', alternatives);
    on('t-stop', () => { if (ctl) ctl.abort(); });
    root.querySelectorAll('[data-q]').forEach(b => b.onclick = () => ask(b.dataset.q));
    const f = root.querySelector('#t-form');
    if (f) f.onsubmit = e => { e.preventDefault(); const t = document.getElementById('t-in'); const v = t && t.value.trim(); if (v && !busy) ask(v); };
    const nt = root.querySelector('#t-note'); if (nt) nt.oninput = () => { flagNote = nt.value; };
  }

  // The home page's list of flagged questions.
  function flagsHTML() {
    const fl = DB.flags || [];
    if (!fl.length) return '';
    return `<div class="sys flags"><div><span class="eyebrow">Flagged questions (${fl.length})</span>
      <p>Questions you marked as wrong. Copy them into the chat with Claude to have the trainer fixed.</p>
      <ol>${fl.slice().reverse().map(f => `<li><b>${esc(f.drill)}</b> · ${esc(f.auction)} · ${esc(f.cards)} · trainer: ${esc(f.chart)}${f.note ? ` · <i>${esc(f.note)}</i>` : ''}</li>`).join('')}</ol>
      <div class="actions"><button class="ghost sm" id="f-copy">Copy all</button><button class="ghost sm" id="f-clear">Clear the list</button></div></div></div>`;
  }
  function wireFlags(root) {
    const c = root.querySelector('#f-copy'), x = root.querySelector('#f-clear');
    if (c) c.onclick = async () => {
      const text = (DB.flags || []).map(flagText).join('\n\n');
      try { await navigator.clipboard.writeText(text); c.textContent = 'Copied'; }
      catch (e) { const t = document.createElement('textarea'); t.value = text; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); c.textContent = 'Copied'; } catch (e2) { c.textContent = 'Copy failed'; } t.remove(); }
    };
    if (x) x.onclick = () => { DB.flags = []; save(); render(); };
  }
  return { html, wire, flagsHTML, wireFlags };
})();
