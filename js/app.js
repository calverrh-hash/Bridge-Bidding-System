// The page: home screen, system switch, bidding box, number pad, feedback, results and saved progress.
//
// Everything is drawn by render() from the state object S:
//   { view: 'home' }
//   { view: 'play', id, key, qs, order, pos, step, cur, res, retry, practice, level, answered }
//   { view: 'done', id, key, qs, order, res, retry }
'use strict';

// ---------- Saved progress (localStorage) ----------
// DB = { seed: {key: n}, best: {key: score}, prog: {key: {seed, sig, res}}, opts: {helvic} }
// key is the set id, plus '~helvic' for sets whose hands depend on the Helvic option.
// res[i] is null until hand i is finished, then { bids, n, ok }.
// The tests set window.BIDTRAINER_KEY so they never touch real saved progress.
const KEY = window.BIDTRAINER_KEY || 'bidtrainer.v2';
const store = {
  get() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } },
  set(v) { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) { /* storage full or blocked */ } },
};
const isObj = x => !!x && typeof x === 'object' && !Array.isArray(x);
function loadDB() {
  const d = store.get(), o = (k) => isObj(d[k]) ? d[k] : {};
  return { seed: o('seed'), best: o('best'), prog: o('prog'), flags: Array.isArray(d.flags) ? d.flags.filter(isObj).slice(-200) : [], opts: { helvic: o('opts').helvic === true, acol: o('opts').acol === true, ogust: o('opts').ogust === true,
    acolHelvic: o('opts').acolHelvic === true, acolOgust: o('opts').acolOgust !== false, acolTransfers: o('opts').acolTransfers !== false, acolJacoby: o('opts').acolJacoby !== false,
    // 2/1 game forcing is the default (from 12 Nov 2026); a later choice of the standard chart is kept.
    twoOne: o('opts').v21 === true ? o('opts').twoOne !== false : true, v21: true,
    // Optional conventions (5CM / strong NT): off until switched on.
    ...Object.fromEntries(Object.keys(OPTIONS).map(k => [k, o('opts')[k] === true])) } };
}
const hadLocal = Object.keys(store.get()).length > 0;
let DB = loadDB();
const save = () => { store.set(DB); syncPush(); };
// The drills for the system being practised: 5-card majors / strong NT, or Acol / weak NT.
const ALL_SETS = () => SETS.concat(ACOL_SETS);
const sets = () => DB.opts.acol ? ACOL_SETS : SETS.filter(d => (!d.twoOne || DB.opts.twoOne) && (!d.opt || DB.opts[d.opt]) && !(d.notOpt || []).some(k => DB.opts[k]));
const setDef = id => ALL_SETS().find(x => x.id === id);
// Each system keeps its own Helvic and Ogust switches. Acol starts on Ogust (its chart), 5CM on features.
const optKey = (ac, k) => ac ? 'acol' + k[0].toUpperCase() + k.slice(1) : k;
const optOn = (d, k) => !!(d && DB.opts[optKey(d.acol, k)]);
const ogustOn = d => optOn(d, 'ogust');
const helvicOn = d => !!(d && d.helvic) && optOn(d, 'helvic');
const transfersOn = d => !!(d && d.acol) && DB.opts.acolTransfers !== false;
const jacobyOn = d => !!(d && d.acol) && DB.opts.acolJacoby !== false;
const twoOneOn = d => !!d && !d.acol && DB.opts.twoOne === true;
// The optional conventions in force for a drill (5CM only), and their key suffix.
const optsOn = d => Object.keys(OPTIONS).filter(k => !!d && !d.acol && DB.opts[k] === true);
const keyOf = id => { const d = setDef(id); return id + (helvicOn(d) ? '~helvic' : '') + (ogustOn(d) ? '~ogust' : '') + (d && d.acol && !transfersOn(d) ? '~natural' : '') + (d && d.acol && !jacobyOn(d) ? '~nojacoby' : '') + (twoOneOn(d) ? '~21' : '') + optsOn(d).map(k => '~' + k).join(''); };
// A drill seen for the first time starts on a random deal, so it isn't the same hands for everyone
// (or on every visit when the browser forgets). The tests stay on seed 1.
const seedOf = key => {
  if (!(Number.isInteger(DB.seed[key]) && DB.seed[key] > 0)) { DB.seed[key] = window.BIDTRAINER_KEY ? 1 : 1 + Math.floor(Math.random() * 999999); store.set(DB); syncPush(); }
  return DB.seed[key];
};
const bestOf = key => Number.isInteger(DB.best[key]) ? DB.best[key] : null;

// ---------- Sets ----------
const cache = {};
function getSet(id) {
  const key = keyOf(id), seed = seedOf(key), k = key + '#' + seed;
  if (!cache[k]) cache[k] = buildSet(setDef(id), seed, { helvic: helvicOn(setDef(id)), ogust: ogustOn(setDef(id)), transfers: transfersOn(setDef(id)), jacoby: jacobyOn(setDef(id)), twoOne: twoOneOn(setDef(id)), ...Object.fromEntries(optsOn(setDef(id)).map(k => [k, true])) });
  return cache[k];
}
// A fingerprint of the dealt hands and answers. If the drills change, so does this,
// and saved progress for the old hands is thrown away instead of being misread.
function setSig(qs) {
  let h = 0;
  const s = JSON.stringify(qs.map(q => [q.hand, q.steps.map(st => st.ans.bid)]));
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return String(h >>> 0);
}
// Saved progress for a set, or null if there is none or it belongs to other hands. Deals the set.
function progressFor(id) {
  const key = keyOf(id), pr = DB.prog[key], qs = getSet(id);
  if (!isObj(pr) || pr.seed !== seedOf(key) || pr.sig !== setSig(qs) || !Array.isArray(pr.res) || pr.res.length !== qs.length) return null;
  return pr;
}
// Hands played, for the home screen. Cheap: it doesn't deal the set (progressFor checks it on opening).
function playedCount(id) {
  const key = keyOf(id), pr = DB.prog[key];
  return isObj(pr) && pr.seed === seedOf(key) && Array.isArray(pr.res) ? pr.res.filter(Boolean).length : 0;
}

// ---------- Formatting ----------
const REF_ACOL = {
  A: 'Acol chart A · Responses to 1NT (12-14)', B: 'Acol chart B · Responses to 1♣/♦/♥/♠', C: "Acol chart C · Opener's NT rebids", D: "Acol chart D · Opener's suit rebids",
  E: 'Acol chart E · 2NT, weak twos, 2♣', F: 'Acol chart F · Overcalls and doubles', G: 'Acol chart G · RKCB, losing tricks', H: 'Acol chart H · Pre-empts, their 1NT, our 1NT doubled',
  OB: 'Acol chart · Opening bids', LTC: 'Acol chart G · Losing trick count', GUIDE: 'Trainer guide (the chart is silent here)',
};
// Options played in Acol that its chart doesn't have are labelled as such.
const OPT_REF = [[/^A\.4way-/, 'Options sheet · Four-way transfers'], [/^C\.inverted-/, 'Options sheet · Inverted minors'], [/^D\.fsf/, 'Options sheet · Fourth suit forcing'], [/^F\.leb-/, 'Options sheet · Lebensohl'], [/^F\.landy-/, 'Options sheet · Landy'], [/^F\.mlandy-/, 'Options sheet · Multi-Landy'], [/^F\.pre-/, 'Options sheet · Defence to pre-empts'], [/^D\.checkback/, 'Options sheet · Checkback'], [/^F\.multi-/, 'Options sheet · Defence to their Multi'], [/^F\.responsive-/, 'Options sheet · Responsive doubles'], [/^F\.uvu-/, 'Options sheet · Unusual vs unusual'], [/^B\.drury/, 'Options sheet · Drury'], [/^E\.puppet/, 'Options sheet · Puppet Stayman'], [/^F\.jordan/, 'Options sheet · Jordan 2NT'], [/^F\.wbf-cap-/, 'WBF Youth · Cappelletti page (not on the chart)']];
const refOf = (id, rule) => {
  for (const [re, t] of OPT_REF) if (re.test(rule || '')) return t;
  if (DB.opts.acol && rule === 'A.acol-open-1nt') return 'Acol chart · Opening bids';
  if (DB.opts.acol && /helvic/.test(rule || '')) return 'Acol chart H · Helvic Wriggle (option)';
  if (DB.opts.acol && /^(E\.weak-two-answer|GUIDE\.weak-two-after-ask)$/.test(rule || '')) return 'Acol chart E · Weak-two features (option)';
  return (DB.opts.acol ? REF_ACOL : REF)[id] || '';
};
const REF = {
  A: 'Chart A · Responses to 1NT', B: 'Chart B · Responses to 1♥/♠', C: 'Chart C · Responses to 1♣/♦',
  D: "Chart D · Opener's rebid", E: 'Chart E · 2NT, 2♣, weak twos, pre-empts', F: 'Chart F · Competitive auctions',
  G: 'Chart G · Slam tools', H: 'Chart H · Support doubles, cue bids, Helvic, after a penalty double',
  LTC: 'Chart G · Losing trick count', OB: 'Chart · Opening bids', GUIDE: 'Trainer guide (the chart is silent here)',
};
const SEATS = ['W', 'N', 'E', 'S'];
const app = document.getElementById('app');
let S = { view: 'home' };

const suitClass = s => s === 1 || s === 2 ? 'r' : 'k';
// Colour the suit symbols in a piece of text.
const rich = t => t.replace(/[♥♦]/g, m => `<span class="r">${m}</span>`).replace(/[♠♣]/g, m => `<span class="k">${m}</span>`);
// A call as HTML: '3H' -> 3 and a red heart.
function fmt(b) {
  if (b === 'P') return 'Pass';
  if (b === 'X' || b === 'XX') return b;
  const s = ST.indexOf(b[1]);
  return b[0] + (s === 4 ? 'NT' : `<span class="${suitClass(s)}">${SY[s]}</span>`);
}
// An answer: a call, or a number for the LTC counting steps.
const showA = (st, b) => st.kind === 'num' ? String(b) : fmt(b);
const ok = r => !!(r && r.ok);
const countOk = (order, res) => order.filter(j => ok(res[j])).length;

function handHTML(h, showStats, label, ltc) {
  const rows = [3, 2, 1, 0].map(s => `<div class="row"><span class="s ${suitClass(s)}">${SY[s]}</span><span class="cards">${h[s].length ? h[s].map(r => RANK[r] || r).join(' ') : '<span class="void">—</span>'}</span></div>`).join('');
  const stats = showStats ? `<div class="stats"><span>${hcp(h)} HCP</span>${distPts(h) ? `<span title="${distBreak(h)}">+${String(distPts(h)).replace('.5', '½')} distribution</span>` : ''}<span>Shape ${shapeStr(h)} (♠-♥-♦-♣)</span>${ltc ? `<span>${losers(h)} losers</span>` : ''}</div>` : '';
  return `<div class="hand">${label ? `<span class="eyebrow">${label}</span>` : ''}${rows}${stats}</div>`;
}
// you: undefined = no extra cell, '?' = your turn, a call = your call.
function auctionHTML(dealer, calls, you) {
  const st = SEATS.indexOf(dealer);
  let c = '';
  for (let i = 0; i < st; i++) c += '<div class="ac"></div>';
  calls.forEach(b => c += `<div class="ac">${fmt(b)}</div>`);
  if (you) c += `<div class="ac you ${you === '?' ? 'ask' : ''}"${you === '?' ? ' aria-label="Your call"' : ''}>${you === '?' ? '' : fmt(you)}</div>`;
  return `<div class="table"><div class="auc"><div class="hd">W<small>LHO</small></div><div class="hd">N<small>Partner</small></div><div class="hd">E<small>RHO</small></div><div class="hd">S<small>You</small></div>${c}</div></div>`;
}
// Which calls South may make: min = rank of the last bid, plus whether X / XX are allowed.
function legal(dealer, calls) {
  const st = SEATS.indexOf(dealer);
  let last = null, li = -1;
  calls.forEach((c, i) => { if (c !== 'P') { last = c; li = i; } });
  const seat = li >= 0 ? SEATS[(st + li) % 4] : null, opp = seat === 'E' || seat === 'W';
  const lb = [...calls].reverse().find(c => /^\d/.test(c));
  return { min: lb ? bv(lb) : -1, x: !!last && /^\d/.test(last) && opp, xx: last === 'X' && opp };
}
function outcome(q) {
  if (q.contract) return `Final contract: ${fmt(q.contract)}${q.cdbl === 'X' ? ' doubled' : q.cdbl === 'XX' ? ' redoubled' : ''}${q.ours === false ? ', played by the opponents' : ''}.`;
  if (!q.partner) return '';   // one-call competitive drill
  if (q.calls.length === 4 && q.calls.every(c => c === 'P')) return 'Nobody opens: the hand is passed out.';
  // The auction stopped early: say why (the chart allows more than one call, or has none).
  return `The drill ends here. ${q.stop ? q.stop.why : 'The chart has no next call.'}`;
}
const outHTML = q => { const o = outcome(q); return o ? `<p class="out">${o}</p>` : ''; };
// For LTC hands: what both hands' real losers say, which neither player could see.
function ltcLine(q) {
  if (!q.ltc || !q.partner || !q.contract || q.ours === false) return '';
  const s = ST.indexOf(q.contract[1]);
  if (s > 3 || q.hand[s].length + q.partner[s].length < 8) return '';
  const a = losers(q.hand), b = losers(q.partner), t = 24 - a - b, need = +q.contract[0] + 6;
  return `<p class="ltcl"><b>Full-deal LTC:</b> you ${a} losers, partner ${b}. 24 − (${a} + ${b}) = ${t} tricks in ${SN[s]}; ${fmt(q.contract)} needs ${need}. ${t === need ? 'The auction found exactly the LTC level.' : `During the auction neither of you could see this: each counted your own losers and the losers the other had <i>shown</i>.`}</p>`;
}
const callsHTML = (title, list) => list.length ? `<div class="pcalls"><span class="eyebrow">${title}</span>${list.map(x => `<p><b>${x.who ? x.who + ' ' : ''}${fmt(x.call)}</b> ${rich(x.why)}</p>`).join('')}</div>` : '';

// ---------- Views ----------
function home() {
  const list = [...sets()].sort((a, b) => (a.mixed ? 0 : 1) - (b.mixed ? 0 : 1));   // mixed auctions first
  const cards = list.map(d => {
    const key = keyOf(d.id), done = playedCount(d.id), best = bestOf(key), size = setSize(d);
    const sys = d.helvic ? ` <b>${helvicOn(d) ? 'Playing Helvic Wriggle.' : 'Playing the chart system.'}</b>` : '';
    return `<button class="set" data-set="${d.id}"><div class="set-top"><h3>${rich(d.name)}</h3><span class="chip">${rich(d.refs)}</span></div><p>${rich(d.blurb)}${sys}</p>
    <div class="meter"><i style="width:${done / size * 100}%"></i></div><div class="set-foot"><span>${done ? `${done} / ${size} played` : `${size} hands`}</span><span>${best != null ? `Best ${best}/${size}` : 'Not finished yet'}</span></div></button>`;
  }).join('');
  const ac = DB.opts.acol, hv = DB.opts[optKey(ac, 'helvic')], og = DB.opts[optKey(ac, 'ogust')];
  const seg = (id1, l1, id2, l2, on2, label) => `<div class="seg" role="group" aria-label="${label}"><button id="${id1}" class="${on2 ? '' : 'on'}" aria-pressed="${!on2}">${l1}</button><button id="${id2}" class="${on2 ? 'on' : ''}" aria-pressed="${on2}">${l2}</button></div>`;
  const sysBox = `<div class="sys"><div><span class="eyebrow">System</span><p>${ac ? 'Acol: weak 1NT (12-14), four-card suits, RKCB. Follows the Acol chart.' : '5-card majors, strong 1NT (15-17), RKCB. Follows the 5CM / strong NT chart.'}</p></div>${seg('m-5cm', '5CM · strong NT', 'm-acol', 'Acol · weak NT', ac, 'Bidding system')}</div>`;
  const helvicBox = `<div class="sys"><div><span class="eyebrow">When our 1NT is doubled</span><p>${hv ? `Helvic Wriggle: pass = values (${ac ? 9 : 7}+) or a wriggle (partner redoubles), XX = weak one-suiter (partner bids 2♣), 2♣/2♦/2♥ = that suit and the next one up.` : ac ? 'Chart: with a 5+ card ♦/♥/♠ suit sign off in it, otherwise pass.' : 'Chart: 2♣/2♦/2♥/2♠ natural sign-off (transfers off; 5-5: the lower), redouble with 7+.'}</p></div>
    ${seg('m-chart', 'Chart', 'm-helvic', 'Helvic', hv, 'System when our 1NT is doubled')}</div>`;
  const ogustBox = `<div class="sys"><div><span class="eyebrow">Weak two: the 2NT ask</span><p>${og ? 'Ogust: 3♣ minimum, poor suit · 3♦ minimum, good suit · 3♥ maximum, poor suit · 3♠ maximum, good suit · 3NT AKQ.' : 'Features: 3M minimum or no feature · 3 of a new suit = an outside A or K with a maximum · 3NT AKQ.'}</p></div>
    ${seg('m-feature', 'Features', 'm-ogust', 'Ogust', og, 'Answer to the weak-two 2NT ask')}</div>`;
  const tr = DB.opts.acolTransfers !== false;
  const xferBox = !ac ? '' : `<div class="sys"><div><span class="eyebrow">Over our 1NT</span><p>${tr ? 'Transfers: 2♦ = 5+ hearts, 2♥ = 5+ spades, any strength; opener completes. Weak long diamonds: 2♠ then 3♦.' : 'Natural (the old Acol chart): 2♦/2♥ to play; weak spades go through Stayman.'}</p></div>
    ${seg('m-natural', 'Natural', 'm-transfers', 'Transfers', tr, 'Responses to our 1NT')}</div>`;
  const jc = DB.opts.acolJacoby !== false;
  const jacBox = !ac ? '' : `<div class="sys"><div><span class="eyebrow">2NT over 1♥/1♠</span><p>${jc ? 'Jacoby: 4+ trumps, 13+ (or 10+ with 6 losers or fewer), game forcing. Opener shows a short suit, else 4M (up to 13), 3NT (14-15) or 3M (16+). Balanced 10-12 bids a new suit, then 2NT.' : 'Natural (the old Acol chart): 10-12 balanced. Game raises: 4M with 13-15, a new suit then support with 16+.'}</p></div>
    ${seg('m-2nt-nat', 'Natural', 'm-jacoby', 'Jacoby', jc, '2NT response to a major')}</div>`;
  const t21 = DB.opts.twoOne === true;
  const twoOneBox = ac ? '' : `<div class="sys"><div><span class="eyebrow">Responses to 1♥/1♠</span><p>${t21 ? '2/1 game forcing: 1NT is semi-forcing (6-12; opener passes with a poor balanced 11-12, else bids, and a minimum with no second suit bids his longer minor). A new suit at the 2-level, and 1♦ – 2♣, forces to game (13+). See the 2/1 chart.' : 'Chart: 1NT 6-10, not forcing. A new suit at the 2-level shows 9+, forcing for one round.'}</p></div>
    ${seg('m-std', 'Chart', 'm-21', '2/1 GF', t21, 'Responses to 1♥/1♠')}</div>`;
  const OPT_TEXT = {
    fsf: 'After three suits, the fourth suit (at the 2-level or higher) is artificial and game forcing: opener shows a stopper, three-card support or more length.',
    fourWay: 'Over 1NT: 2♠ = clubs, 2NT = diamonds (weak, to play). Opener completes, or bids the step in between with a good fit. Invitations go through 2♣.',
    inverted: 'Over 1♣/1♦ with support and no major: 2m = 10+ forcing; 3m = weak. Opener: 2NT balanced 12-14, 3m minimum, a new suit with extras.',
    landy: 'Over their 1NT, instead of Cappelletti: X = penalty (16+) · 2♣ = both majors, 5-4 or better (8+) · 2♦/2♥/2♠ and 3♣ natural · 2NT = both minors. Partner bids his longer major (2♦ with equal length asks for yours), 3M invites, 4M is game.',
    multiLandy: 'Over their 1NT, instead of Cappelletti (turns Landy off): X = penalty (16+) · 2♣ = both majors (5-4+) · 2♦ = one major, six+ (or a good five) · 2♥/2♠ = that major (five+) and a minor (four+) · 2NT = both minors · 3♣/3♦ natural. Over 2♦ partner bids 2♥ (pass or correct), or 2NT (12+) to ask.',
    defPre: 'Their weak two or three-level pre-empt: X = takeout (12+ over a two, 13+ over a three) · natural overcalls with a good suit · 2NT = 15-18 balanced with a stopper · 3NT natural. After partner\'s double of a weak two, Lebensohl: 2-level = weak, 2NT = relay to 3♣ (weak), 3-level = 8-11, cue = game, asks for a major.',
    checkback: 'After 1m/1♥ – 1♥/1♠ – 1NT: 2♣ = Checkback, 11+ with five cards in your major. Opener: 2M = three-card support, minimum · 3M = support, maximum · 2♥ = four hearts · 2♦ = no fit, minimum · 2NT = no fit, maximum.',
    defMulti: 'Their Multi 2♦ (a weak two in a major): X = 13-15 balanced or strong · 2♥/2♠ natural · 2NT = 16-18 balanced · 3♣/3♦ natural · pass, then double their major once known = takeout.',
    responsive: 'LHO opens, partner doubles (or overcalls), RHO raises: your X = responsive, values (8+ at the two-level, 10+ at the three-level) and the unbid suits. Partner bids his better one.',
    uvu: 'Partner opens 1♥/1♠ and RHO bids 2NT or Michaels: over 2NT, 3♣ shows hearts and 3♦ spades (a good raise or a forcing suit) · over Michaels, cue their major = a good raise · 3M competitive · 4M to play · X = 10+, no fit.',
    drury: 'You passed; partner opens 1♥/1♠ in third or fourth seat: 2♣ = three+ trumps, 10-11 (a passed-hand limit raise). Opener: 2M = light or minimum, to play · 4M = a full opening.',
    puppet: 'Over 2NT (opened with a five-card major too): 3♣ = Puppet Stayman. Opener: 3♥/3♠ = five · 3♦ = a four-card major · 3NT = neither. After 3♦: 3♥ = four spades, 3♠ = four hearts, 4♦ = both.',
    jordan: 'Partner opens 1♥/1♠ and RHO doubles: 2NT (Jordan) = 3+ trumps and 10+, a limit raise or better. Opener: 3M with a minimum, 4M with 15+ (or 6 losers or fewer); you then bid game with 13+. Without it, a good raise redoubles first, then supports. Redouble now denies a fit.',
    leb: 'They overcall our 1NT at the 2-level: 2-level suit to play · 2NT relay to 3♣ · 3-level suit forcing · cue bid = Stayman · fast denies a stopper, slow shows one · X = penalty.',
  };
  const optBox = ac ? '' : `<div class="sys"><div><span class="eyebrow">Optional conventions</span><p>Switch on any you want to practise. Each adds its own drill, joins Mixed, and changes the answers in the other drills. The chart is unchanged; see the Options sheet.</p>
    ${Object.keys(OPTIONS).map(k => `<p><b>${OPTIONS[k].name}.</b> ${OPT_TEXT[k]}</p>${seg('o-' + k + '-off', 'Off', 'o-' + k + '-on', 'On', DB.opts[k] === true, OPTIONS[k].name)}`).join('')}</div></div>`;
  app.innerHTML = `<div class="intro"><span class="eyebrow">${ac ? 'Acol · weak NT' : '5-card majors · strong NT'}</span><h1>Bidding drills</h1><p class="muted">You sit South and bid the whole auction. After each call, partner bids on from a real hand by the same chart, and you make your next call. A hand counts as correct only when every call matches the chart. ${ac ? 'In the overcalls drill the opponents have opened or come in.' : 'In the doubling and cue-bid drills all four hands are dealt and the opponents bid too.'}</p>
    <div class="actions" style="margin-top:4px"><button class="ghost" id="newall">New hands for every drill</button></div></div>
    ${Talk.flagsHTML()}${sysBox}${twoOneBox}${xferBox}${jacBox}${helvicBox}${ogustBox}${optBox}
    <div class="sets">${cards}</div>`;
  app.querySelectorAll('.set').forEach(b => b.onclick = () => {
    const id = b.dataset.set, d = setDef(id), k = keyOf(id) + '#' + seedOf(keyOf(id));
    // Mixed deals every drill the first time, which takes a moment: say so, then deal.
    if (d && d.mixed && !cache[k]) { b.querySelector('p').textContent = 'Dealing hands from every drill…'; b.disabled = true; setTimeout(() => start(id), 30); }
    else start(id);
  });
  const opt = (k, v) => () => { DB.opts[k] = v; save(); render(); };
  const on = (id, f) => { const b = document.getElementById(id); if (b) b.onclick = f; };
  on('m-5cm', opt('acol', false)); on('m-acol', opt('acol', true));
  const hk = optKey(ac, 'helvic'), ok = optKey(ac, 'ogust');
  on('m-chart', opt(hk, false)); on('m-helvic', opt(hk, true));
  on('m-feature', opt(ok, false)); on('m-ogust', opt(ok, true));
  on('m-natural', opt('acolTransfers', false)); on('m-transfers', opt('acolTransfers', true));
  on('m-2nt-nat', opt('acolJacoby', false)); on('m-jacoby', opt('acolJacoby', true));
  on('m-std', opt('twoOne', false)); on('m-21', opt('twoOne', true));
  for (const k of Object.keys(OPTIONS)) { on('o-' + k + '-off', opt(k, false)); on('o-' + k + '-on', () => { if (OPTIONS[k].excl) DB.opts[OPTIONS[k].excl] = false; opt(k, true)(); }); }
  document.getElementById('newall').onclick = newHandsEverywhere;
  Talk.wireFlags(app);
}
// Move every drill (chart and Helvic versions) to its next seed and clear unfinished progress.
// Best scores are kept.
function newHandsEverywhere() {
  const vs = ['', '~helvic', '~ogust', '~helvic~ogust'].flatMap(v => [v, v + '~natural']).flatMap(v => [v, v + '~nojacoby']).flatMap(v => [v, v + '~21']);
  const bumped = new Set();
  ALL_SETS().forEach(d => vs.forEach(v => { const k = d.id + v; DB.seed[k] = seedOf(k) + 1; bumped.add(k); }));
  // Keys with optional conventions in them, and the ones in force now.
  Object.keys(DB.seed).forEach(k => { if (!bumped.has(k)) { DB.seed[k] = seedOf(k) + 1; bumped.add(k); } });
  ALL_SETS().forEach(d => { const k = keyOf(d.id); if (!bumped.has(k)) DB.seed[k] = seedOf(k) + 1; });
  DB.prog = {};
  save();
  render();
}

// Start or resume a set. With `order` (a list of hand indexes), replay just those hands.
function start(id, order) {
  const qs = getSet(id), key = keyOf(id), seed = seedOf(key), size = qs.length;
  if (!size) throw new Error(`Drill "${id}" dealt no hands.`);
  let pr = progressFor(id);
  if (!pr) { pr = { seed, sig: setSig(qs), res: Array(size).fill(null) }; DB.prog[key] = pr; }
  const ord = order || [...Array(size).keys()];
  const pos = order ? 0 : ord.findIndex(i => !pr.res[i]);
  if (pos < 0) { S = { view: 'done', id, key, qs, order: ord, res: pr.res, retry: false }; return render(); }
  S = { view: 'play', id, key, qs, order: ord, pos, step: 0, cur: [], res: order ? Array(size).fill(null) : pr.res, retry: !!order, practice: false, level: null, answered: null };
  render();
}

function play() {
  const i = S.order[S.pos], q = S.qs[i], d = setDef(S.id), st = q.steps[S.step], last = S.step === q.steps.length - 1, num = st.kind === 'num';
  const nOk = countOk(S.order, S.res);
  // One dot per hand; click a dot to jump to that hand.
  const dots = S.retry ? '' : `<div class="dots" style="grid-template-columns:repeat(${S.qs.length},1fr)">${S.qs.map((_, j) => {
    const r = S.res[j], cls = j === i ? 'cur' : r ? (r.ok ? 'ok' : 'no') : '';
    const label = `Hand ${j + 1}: ${j === i ? 'this hand' : r ? (r.ok ? 'correct; bid it again for practice' : 'missed; bid it again for practice') : 'not played'}`;
    return `<button class="dot ${cls}" data-jump="${j}" title="${label}" aria-label="${label}"${j === i ? ' aria-current="true"' : ''}></button>`;
  }).join('')}</div>`;
  const word = q.steps.some(x => x.kind === 'num') ? 'Step' : 'Call';
  const pips = q.steps.length > 1 ? `<div class="pips">${q.steps.map((_, k) => `<i class="${k < S.step ? (okA(q.steps[k], S.cur[k]) ? 'ok' : 'no') : k === S.step ? (S.answered ? (okA(st, S.answered) ? 'ok' : 'no') : 'cur') : ''}"></i>`).join('')}<span>${word} ${S.step + 1} of ${q.steps.length}</span></div>` : '';
  const prevWrong = S.step > 0 && q.steps[S.step - 1].kind !== 'num' && !okA(q.steps[S.step - 1], S.cur[S.step - 1]);
  let lower, top = '';   // top: the Continue button, shown above the table so you needn't scroll
  if (S.answered) {
    // Feedback on the answer just given, and on the last step the whole hand.
    const a = st.ans, good = okA(st, S.answered), alsoOk = good && S.answered !== a.bid;
    let fin = '';
    if (last) {
      const pc = q.pn.filter(x => !x.auto), oc = (q.on || []).map(x => ({ ...x, who: x.seat === 'W' ? 'LHO' : 'RHO' }));
      fin = `<div class="reveal"><span class="eyebrow">The whole hand</span>${auctionHTML(q.dealer, q.calls)}${outHTML(q)}${ltcLine(q)}
        ${q.partner ? handHTML(q.partner, true, "Partner's hand", q.ltc) : ''}
        ${callsHTML("Partner's calls", pc)}${callsHTML("Opponents' calls", oc)}</div>`;
    }
    const nextLabel = !last ? (num ? 'Next step →' : 'Continue the auction →') : nextUnplayed() < 0 ? 'See results' : 'Next hand →';
    lower = `<div class="fb ${good ? 'ok' : 'no'}" role="status"><div class="verdict">${good ? 'Correct' : num ? `It's ${a.bid}` : `Chart says ${fmt(a.bid)}`}</div>
      ${alsoOk ? `<p>Your ${fmt(S.answered)} is right too. The chart's first choice is ${fmt(a.bid)}, and the auction continues with it.</p>` : ''}
      ${good ? '' : `<p>You ${num ? 'said' : 'bid'} ${showA(st, S.answered)}.${last || num ? '' : ' The auction continues with the chart call.'}</p>`}<p>${rich(a.why)}</p>${(a.also || []).filter(b => b !== S.answered).length ? `<p>Also accepted: ${a.also.filter(b => b !== S.answered).map(fmt).join(', ')}.</p>` : ''}<span class="ref">${rich(refOf(a.ref, a.id))}</span></div>
      ${Talk.html(S.key + '#' + i + '#' + S.step)}${fin}`;
    top = `<div class="actions"><button class="primary" id="next">${nextLabel}</button></div>`;
  } else if (num) {
    // The number pad, for counting losers and tricks.
    lower = `<div class="box"><div class="brow np">${st.opts.map(v => `<button class="bc" data-num="${v}">${v}</button>`).join('')}</div><p class="hint">${st.opts[0] === '0' ? 'Losers in your hand' : 'Tricks LTC predicts'}</p></div>`;
  } else {
    // The bidding box: pick a level, then a strain; or Pass / X / XX.
    const lg = legal(q.dealer, st.calls), lv = S.level;
    const lvB = [1, 2, 3, 4, 5, 6, 7].map(n => `<button class="bc ${lv === n ? 'on' : ''}" data-lv="${n}" aria-pressed="${lv === n}" ${bv(n + 'N') <= lg.min ? 'disabled' : ''}>${n}</button>`).join('');
    const stB = [0, 1, 2, 3, 4].map(s => {
      const dis = !lv || bv(lv + ST[s]) <= lg.min;
      return `<button class="bc" data-st="${s}" aria-label="${s === 4 ? 'no-trump' : SN[s]}" ${dis ? 'disabled' : ''}>${s === 4 ? 'NT' : `<span class="${suitClass(s)}">${SY[s]}</span>`}</button>`;
    }).join('');
    lower = `<div class="box"><div class="brow lv">${lvB}</div><div class="brow st">${stB}</div>
      <div class="brow ac3"><button class="bc p" data-call="P">Pass</button><button class="bc x" data-call="X" ${lg.x ? '' : 'disabled'}>X</button><button class="bc xx" data-call="XX" ${lg.xx ? '' : 'disabled'}>XX</button></div>
      <p class="hint">${lv ? `Now pick a strain for level ${lv}.` : 'Pick a level, then a strain.'}</p></div>`;
  }
  app.innerHTML = `<div class="bar"><button class="back" id="back">‹ All drills</button><span class="count">Hand ${S.pos + 1} / ${S.order.length} · ${nOk} correct</span></div>
    ${dots}<div class="lead"><span class="eyebrow">${S.retry ? 'Retrying misses · ' : S.practice ? 'Practice: the first result stands · ' : ''}${rich(d.name)}</span>${pips}<p class="note">${rich(st.note)}${prevWrong ? ' <span class="muted">(The auction went on with the chart call.)</span>' : ''}</p></div>
    ${top}${auctionHTML(q.dealer, st.calls, num ? '?' : S.answered || '?')}${handHTML(q.hand, !!S.answered, '', q.ltc && !!S.answered)}${lower}`;
  document.getElementById('back').onclick = goHome;
  if (S.answered) Talk.wire(app);
  app.querySelectorAll('[data-jump]').forEach(b => b.onclick = () => jumpTo(+b.dataset.jump));
  app.querySelectorAll('[data-lv]').forEach(b => b.onclick = () => { S.level = +b.dataset.lv; render(); });
  app.querySelectorAll('[data-st]').forEach(b => b.onclick = () => answer(S.level + ST[+b.dataset.st]));
  app.querySelectorAll('[data-call]').forEach(b => b.onclick = () => answer(b.dataset.call));
  app.querySelectorAll('[data-num]').forEach(b => b.onclick = () => answer(b.dataset.num));
  const nx = document.getElementById('next');
  if (nx) { nx.onclick = next; nx.focus({ preventScroll: true }); }
}

// A call is right if it is the chart's answer or one it also accepts (ans.also).
function okA(st, b) { return !!b && (b === st.ans.bid || (st.ans.also || []).includes(b)); }
function answer(b) {
  const i = S.order[S.pos], q = S.qs[i];
  S.answered = b;
  S.cur[S.step] = b;
  // Only a hand's first attempt is scored. Bidding a played hand again (from the dots) is
  // practice: you see the feedback, but the first result stands, so the score and best
  // score cannot be raised after seeing the answers.
  if (S.step === q.steps.length - 1 && !S.practice) {
    const n = q.steps.filter((st, k) => okA(st, S.cur[k])).length;
    S.res[i] = { bids: S.cur.slice(), n, ok: n === q.steps.length };
    if (!S.retry) {
      // Record the best score as soon as the last hand is answered, even if the
      // user leaves before pressing "See results".
      if (S.res.every(Boolean)) DB.best[S.key] = Math.max(bestOf(S.key) || 0, countOk(S.order, S.res));
      save();
    }
  }
  render();
}

// Position (in S.order) of the next unplayed hand after the current one, wrapping round; -1 if none.
function nextUnplayed() {
  for (let k = 1; k <= S.order.length; k++) {
    const pos = (S.pos + k) % S.order.length;
    if (!S.res[S.order[pos]]) return pos;
  }
  return -1;
}

function next() {
  const q = S.qs[S.order[S.pos]];
  S.answered = null;
  S.level = null;
  if (S.step < q.steps.length - 1) { S.step++; render(); return; }
  S.step = 0;
  S.cur = [];
  S.practice = false;
  const pos = nextUnplayed();
  if (pos >= 0) S.pos = pos;
  else S.view = 'done';
  render();
  window.scrollTo({ top: 0 });
}

// Jump to hand j of the set (from the dots). A hand already played can be bid again for
// practice; its first result stands.
function jumpTo(j) {
  const pos = S.order.indexOf(j);
  if (pos < 0) return;
  Object.assign(S, { pos, step: 0, cur: [], answered: null, level: null, practice: !!S.res[j] });
  render();
}

function done() {
  const d = setDef(S.id), size = S.qs.length, sc = countOk(S.order, S.res), miss = S.order.filter(j => !ok(S.res[j]));
  let calls = 0, callsOk = 0;
  S.order.forEach(j => { calls += S.qs[j].steps.length; if (S.res[j]) callsOk += S.res[j].n; });
  const rows = S.order.map(j => {
    const q = S.qs[j], r = S.res[j], good = ok(r);
    const stepRows = q.steps.map((st, k) => {
      const yb = r && r.bids[k], g = okA(st, yb), lbl = st.kind === 'num' ? (st.opts[0] === '0' ? 'Losers: ' : 'Tricks: ') : '';
      return `<div class="srow"><span class="mk ${g ? 'ok' : 'no'}">${g ? '✓' : '✗'}</span><div><b>${lbl}${showA(st, st.ans.bid)}</b>${g ? '' : ` <span class="muted">(you: ${yb ? showA(st, yb) : '—'})</span>`} ${rich(st.ans.why)}</div></div>`;
    }).join('');
    return `<details><summary><span class="mk ${good ? 'ok' : 'no'}">${good ? '✓' : '✗'}</span><span class="sm">${rich(q.steps[0].note)}</span><span class="cmp">${r ? r.n : 0}/${q.steps.length}</span></summary>
    <div class="det">${auctionHTML(q.dealer, q.calls)}${outHTML(q)}${ltcLine(q)}<div class="pair">${handHTML(q.hand, true, 'Your hand', q.ltc)}${q.partner ? handHTML(q.partner, true, "Partner's hand", q.ltc) : ''}</div>${stepRows}</div></details>`;
  }).join('');
  app.innerHTML = `<div class="bar"><button class="back" id="back">‹ All drills</button><span class="count">${S.retry ? 'Retry' : `Best ${bestOf(S.key) ?? sc}/${size}`}</span></div>
    <div class="intro"><span class="eyebrow">${rich(d.name)}</span><div class="score">${sc}<span class="muted" style="font-size:24px"> / ${S.order.length} hands</span></div>
    <p class="muted">${callsOk} of ${calls} answers matched the chart. ${miss.length ? `${miss.length} hands to review. Tap one to see both hands and every call.` : 'Every hand was bid perfectly.'}</p></div>
    <div class="actions">${miss.length ? '<button class="primary" id="retry">Retry the hands I missed</button>' : ''}<button class="ghost" id="fresh">Deal ${size} new hands</button></div>
    <div class="review">${rows}</div>`;
  document.getElementById('back').onclick = goHome;
  const rt = document.getElementById('retry');
  if (rt) rt.onclick = () => start(S.id, miss);
  document.getElementById('fresh').onclick = () => { DB.seed[S.key] = seedOf(S.key) + 1; delete DB.prog[S.key]; save(); start(S.id); };
}

function goHome() { S = { view: 'home' }; render(); }

// If anything goes wrong, show a way out instead of a blank page.
function crashed(e) {
  console.error(e);
  app.innerHTML = `<div class="intro"><h1>Something went wrong</h1><p class="muted">The trainer hit an error. Going back to the drills usually fixes it. If it keeps happening, resetting saved progress clears any damaged data (this also clears your best scores).</p></div>
    <div class="actions"><button class="primary" id="home">Back to the drills</button><button class="ghost" id="reset">Reset saved progress</button></div>
    <p class="muted"><small>${String(e && e.message || e).replace(/[<&]/g, c => c === '<' ? '&lt;' : '&amp;')}</small></p>`;
  document.getElementById('home').onclick = goHome;
  document.getElementById('reset').onclick = () => { DB = { seed: {}, best: {}, prog: {}, opts: { helvic: false, acol: DB.opts.acol, ogust: false, acolHelvic: false, acolOgust: true, acolTransfers: true, acolJacoby: true, twoOne: DB.opts.twoOne !== false, v21: true, ...Object.fromEntries(Object.keys(OPTIONS).map(k => [k, DB.opts[k] === true])) } }; save(); goHome(); };
}

function render() {
  try {
    if (S.view === 'home') home();
    else if (S.view === 'play') play();
    else done();
  } catch (e) {
    crashed(e);
  }
}
// Errors inside click handlers happen outside render(), so catch those too.
window.addEventListener('error', e => crashed(e.error || e.message));
render();

// ---------- Saved progress inside Claude ----------
// The browser's own storage can come back empty between visits, so inside Claude progress is also kept
// in the artifact's database, in a document private to each viewer. Read once, merge, then write on save.
var syncDoc = null, syncReady = false, syncTimer = null;
function syncPush() {
  if (!syncReady || !syncDoc) return;
  clearTimeout(syncTimer);
  syncTimer = setTimeout(() => { try { syncDoc.set(JSON.parse(JSON.stringify(DB))).catch(() => {}); } catch (e) { /* offline */ } }, 1500);
}
function syncMerge(r) {
  if (!isObj(r)) return;
  const maxI = (a, b) => Math.max(Number.isInteger(a) ? a : 0, Number.isInteger(b) ? b : 0);
  if (isObj(r.seed)) Object.keys(r.seed).forEach(k => { const v = maxI(DB.seed[k], r.seed[k]); if (v > 0) DB.seed[k] = v; });
  if (isObj(r.best)) Object.keys(r.best).forEach(k => { if (Number.isInteger(r.best[k])) DB.best[k] = Number.isInteger(DB.best[k]) ? Math.max(DB.best[k], r.best[k]) : r.best[k]; });
  if (Array.isArray(r.flags)) { const seen = new Set(DB.flags.map(f => f.at)); r.flags.filter(f => isObj(f) && !seen.has(f.at)).forEach(f => DB.flags.push(f)); DB.flags = DB.flags.slice(-200); }
  if (!hadLocal) {   // this browser had nothing saved: take the saved progress and settings too
    if (isObj(r.prog)) Object.keys(r.prog).forEach(k => { if (!DB.prog[k]) DB.prog[k] = r.prog[k]; });
    if (isObj(r.opts)) { const keep = DB; store.set({ ...keep, opts: r.opts }); DB = { ...loadDB(), seed: keep.seed, best: keep.best, prog: keep.prog, flags: keep.flags }; }
  }
  // A seed that moved on elsewhere makes this browser's half-finished progress stale.
  Object.keys(DB.prog).forEach(k => { if (isObj(DB.prog[k]) && DB.prog[k].seed !== DB.seed[k]) delete DB.prog[k]; });
}
setTimeout(async () => {
  if (!(window.claude && typeof window.claude.use === 'function')) return;
  try {
    const [db, user] = await Promise.all([window.claude.use('db'), window.claude.use('user')]);
    if (!db || !user) return;
    const id = await user.id();
    if (!id) return;
    syncDoc = db.doc('data/users/' + id + '/trainer');
    const snap = await syncDoc.get();
    if (snap && snap.exists) { syncMerge(snap.data()); store.set(DB); if (S.view === 'home') render(); }
    syncReady = true; syncPush();
  } catch (e) { /* keep the browser's copy */ }
}, 0);

