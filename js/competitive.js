// Competitive bidding (chart sections F and H): overcalls, doubles, Cappelletti, and what
// both sides do once the opponents are in the auction. Same conventions as rules.js:
// each function returns R(bid, why, ruleId), or amb(why) / gap(why) when the chart gives no
// single call.
'use strict';

// ---------- F: competitive ----------
// RHO opened 1 of suit x.
function overcall(h, x) {
  const p = hcp(h), l = L(h), bal = isBal(h), un = [0, 1, 2, 3].filter(s => s !== x), five = un.filter(s => l[s] >= 5);
  const two = (p >= 6 && p <= 10) || p >= 16;   // two-suited bids: weak or strong, not in between
  let mich, om = null;
  if (x <= 1) mich = l[2] >= 5 && l[3] >= 5;
  else { om = x === 2 ? 3 : 2; mich = l[om] >= 5 && (l[0] >= 5 || l[1] >= 5); }
  const low = un.slice(0, 2), unus = l[low[0]] >= 5 && l[low[1]] >= 5;
  if (mich || unus) {
    if (!two) return gap('A 5-5 hand with 11-15 is outside the Michaels and Unusual 2NT ranges.');
    if (mich) return R(B(2, x), `5-5 with ${x <= 1 ? 'both majors' : `${SN[om]} and a minor`} and ${p} HCP (6-10 or 16+): Michaels cue bid 2${SY[x]}.`, 'F.michaels');
    return R('2N', `5-5 in the two lowest unbid suits (${SN[low[0]]} and ${SN[low[1]]}), ${p} HCP: Unusual 2NT.`, 'F.unusual-2nt');
  }
  if (five.length >= 2) return gap('The chart has no overcall for this two-suiter.');
  if (bal && p >= 15 && p <= 18) {
    if (stop(h, x)) return R('1N', `${p} HCP balanced with a ${SN[x]} stopper: 1NT overcall (15-18).`, 'F.1nt-overcall');
    return gap('Balanced 15-18 without a stopper: the chart gives no call.');
  }
  if (p + shapeUp(h) >= 12 && five.length === 0 && un.every(s => l[s] >= 3)) return R('X', `${p} HCP with 3+ cards in every unbid suit:${shapeNote(h, 12)} takeout double.`, 'F.takeout-double');
  if (five.length === 1) {
    const s = five[0], n = l[s], lv = s > x ? 1 : 2;
    if (lv === 1) {
      if (n >= 6 && p >= 6 && p <= 7 && !wjoSuit(h, s)) return R('P', `${Num(n)} ${SN[s]} but a poor suit (${h[s].map(c => RANK[c] || c).join('')}): a weak jump overcall needs two of the top five honours, so partner can lead it and judge the fit. Pass.`, 'F.overcall-pass');
      if (n >= 6 && p >= 6 && p <= 7) return R(B(2, s), `${Num(n)} ${SN[s]} and ${p} HCP: weak jump overcall 2${SY[s]} (6+ suit, 6-10).`, 'F.weak-jump-overcall');
      if (n >= 6 && p >= 8 && p <= 10) return amb('A six-card suit with 8-10 could make a simple or a jump overcall.');
      if (p + shapeUp(h) >= 8 && p <= 15 && good(h, s)) return R(B(1, s), `${n} good ${SN[s]} and ${p} HCP:${shapeNote(h, 8)} 1${SY[s]} overcall (5+ good suit, 8+).`, 'F.overcall');
      return gap('The chart has no overcall for this hand.');
    }
    if (n >= 6 && p >= 6 && p <= 9 && !wjoSuit(h, s)) return R('P', `${Num(n)} ${SN[s]} but a poor suit (${h[s].map(c => RANK[c] || c).join('')}): a weak jump overcall needs two of the top five honours, so partner can lead it and judge the fit. Pass.`, 'F.overcall-pass');
    if (n >= 6 && p >= 6 && p <= 9) return R(B(3, s), `${Num(n)} ${SN[s]} and ${p} HCP: weak jump overcall 3${SY[s]} (6+ suit, 6-10).`, 'F.weak-jump-overcall');
    if (n >= 6 && p + shapeUp(h) >= 11 && p <= 15 && good(h, s)) return R(B(2, s), `${Num(n)} good ${SN[s]}, ${p} HCP:${shapeNote(h, 11)} 2-level overcall 2${SY[s]} (6+ suit, 10+).`, 'F.overcall');
    return gap('The chart has no overcall for this hand.');
  }
  if (p <= 9) return R('P', `${p} HCP with no 5-card suit of your own and not enough to double: pass.`, 'F.overcall-pass');
  return gap('The chart has no call for this hand over the opening.');
}
// LHO opened 1 of suit x, partner made a weak jump overcall ov (6+ cards, 6-10), RHO passed.
// Raise pre-emptively to the level of the fit: total trumps minus six (3 cards → 3-level, 4 → 4-level).
function wjoRaise(h, x, ov) {
  const y = ST.indexOf(ov[1]), t = L(h)[y], p = hcp(h), lv = +ov[0];
  if (p >= 15) return gap('The chart has no constructive advance of a weak jump overcall.');
  if (t < 3) return R('P', `Partner's weak jump overcall shows six ${SN[y]} and 6-10. With ${cardsOf(t, y)} there's no fit: pass.`, 'F.wjo-raise');
  const lvl = Math.min(t, 5), tot = 6 + t;
  if (lvl <= lv) return R('P', `Partner's ${plain(ov)} shows six ${SN[y]}. You have ${t}: ${tot} trumps between you, so the fit is already at its level. Pass.`, 'F.wjo-raise');
  const b = B(lvl, y);
  return R(b, `Partner's ${plain(ov)} shows six ${SN[y]}. With ${t} you have ${tot} trumps between you: raise pre-emptively to the level of the fit, ${plain(b)}. It's a blocking bid, not a game try.`, 'F.wjo-raise');
}
// Partner opened 1 of suit o, RHO overcalled 1 of suit v.
function negDbl(h, o, v) {
  const p = hcp(h), l = L(h);
  let need, show;
  if (o === 0 && v === 1) { need = l[2] === 4 && l[3] === 4; show = '4-4 in the majors'; }
  else if (o <= 1 && v === 2) { need = l[3] === 4; show = 'four spades'; }
  else if (o <= 1 && v === 3) { need = l[2] === 4; show = 'four hearts'; }
  else { need = l[0] >= 4 && l[1] >= 4; show = 'both minors'; }
  if (need && p >= 6) return R('X', `Negative double: shows ${show} and 6+ (the overcall was at the 1-level).`, 'F.negative-double');
  // Weak with a long minor fit for partner: jump raise pre-emptively instead.
  if (o <= 1 && l[o] >= 5 && p >= 4 && p <= 8) {
    const b = B(cheapest(o, B(1, v)) + 1, o);
    return R(b, `${Num(l[o])} ${SN[o]} and only ${p} HCP: pre-emptive jump raise to ${plain(b)}. It takes their bidding space; a negative double would show the unbid major${o === 0 && v === 1 ? 's' : ''} instead.`, 'F.preempt-minor-raise');
  }
  if (p <= 5) return R('P', `Only ${p} HCP: a negative double over a 1-level overcall needs 6+. Pass.`, 'F.negative-double-pass');
  return gap('The chart only covers the negative double here.');
}
// LHO opened 1 of suit x, partner doubled for takeout, RHO passed.
// A 4-card major goes ahead of a longer minor; with 12+, cue-bid their suit (game forcing).
function advance(h, x) {
  const p = hcp(h), l = L(h), un = [0, 1, 2, 3].filter(s => s !== x);
  if (p > 15) return gap('The chart has no advance with 16+.');
  if (p >= 12) {
    const cue = B(2, x);
    return R(cue, `${p} HCP (12+): cue-bid their suit, ${plain(cue)}. It is game forcing and asks partner to describe: a 4-card major first, else 2NT with a ${SN[x]} stopper, else a minor. Then you choose the game.`, 'F.advance-cue');
  }
  const majors = [2, 3].filter(s => s !== x && l[s] >= 4);
  let s, why;
  if (majors.length) {
    const mx = Math.max(...majors.map(t => l[t])), top = majors.filter(t => l[t] === mx);
    if (top.length > 1) return amb('With 4-4 in the majors, the chart does not say which major to bid.');
    s = top[0];
    why = `${l[s]} ${SN[s]}: partner's double promises support for the unbid major${x >= 2 ? '' : 's'}, so bid ${SN[s]} ahead of any longer minor`;
  } else {
    const mx = Math.max(...un.map(t => l[t])), longs = un.filter(t => l[t] === mx);
    if (longs.length > 1) return amb('Two longest suits of equal length: the chart does not say which to bid.');
    s = longs[0];
    why = `no 4-card major, so bid your longest suit, ${SN[s]}`;
  }
  const lv = s > x ? 1 : 2;
  if (p <= 8) return R(B(lv, s), `${p} HCP (0-8): ${why}, at the lowest level: ${plain(B(lv, s))}. Never pass a takeout double.`, 'F.advance-min');
  return R(B(lv + 1, s), `${p} HCP (9-11): ${why}, with a jump: ${plain(B(lv + 1, s))}.`, 'F.advance-jump');
}
// RHO opened a strong 1NT; we play Cappelletti.
function vs1NT(h) {
  if (SYS.multiLandy) return mlandyOver(h);
  if (SYS.landy) return landyOver(h);
  const p = hcp(h), l = L(h), [C, D, H, S] = l;
  if (p < 8) return R('P', `${p} HCP: Cappelletti actions need 8+. Pass.`, 'F.cappelletti-pass');
  if (p >= 16) {
    if (isBal(h)) return R('X', `${p} HCP balanced: double is penalty (16+).`, 'F.penalty-double');
    return gap('The chart has no call over 1NT for an unbalanced hand with 16+.');
  }
  if (H >= 4 && S >= 4 && (H >= 5 || S >= 5)) return R('2D', `${H} hearts and ${S} spades: 2♦ shows both majors.`, 'F.cappelletti-2d');
  if (H >= 5 && S <= 3 && (C >= 4 || D >= 4)) return R('2H', `Hearts plus a 4+ minor: 2♥ (hearts and a minor).`, 'F.cappelletti-2h');
  if (S >= 5 && H <= 3 && (C >= 4 || D >= 4)) return R('2S', `Spades plus a 4+ minor: 2♠ (spades and a minor).`, 'F.cappelletti-2s');
  if (C >= 5 && D >= 5) return R('2N', `5-5 in the minors: 2NT.`, 'F.cappelletti-2nt');
  const six = [0, 1, 2, 3].filter(s => l[s] >= 6);
  if (six.length === 1 && l.filter(n => n >= 4).length === 1) return R('2C', `One long suit (${l[six[0]]} ${SN[six[0]]}): 2♣ shows any one-suiter. Partner relays 2♦${six[0] === 1 ? ' and you pass' : ` and you bid ${SN[six[0]]}`}.`, 'F.cappelletti-2c');
  if (isBal(h)) return R('P', `Balanced ${p} HCP with no two-suiter: pass. Double needs 16+.`, 'F.cappelletti-pass');
  return gap('The chart has no Cappelletti call for this shape.');
}


// ---------- F: the cue bid after partner's takeout double ----------
// Doubler answers advancer's cue bid: a 4-card major (up the line), else 2NT with a stopper
// in their suit x, else the longest minor.
function cueAnswer(h, x, calls) {
  const l = L(h), cue = lastBid(calls), ms = [2, 3].filter(s => s !== x && l[s] >= 4);
  if (ms.length) {
    const s = ms[0], b = B(cheapest(s, cue), s);
    return R(b, `Partner's cue bid shows 12+ and forces to game. Show your 4-card major${ms.length > 1 ? 's up the line, hearts first' : ''}: ${plain(b)}.`, 'F.cue-answer');
  }
  if (stop(h, x)) {
    const b = B(cheapest(4, cue), 4);
    return R(b, `Partner's cue bid shows 12+. No 4-card major, but a ${SN[x]} stopper: ${plain(b)}.`, 'F.cue-answer');
  }
  const mn = [0, 1].filter(s => s !== x), s = mn.length > 1 && l[mn[1]] > l[mn[0]] ? mn[1] : mn[0], b = B(cheapest(s, cue), s);
  return R(b, `Partner's cue bid shows 12+. No 4-card major and no ${SN[x]} stopper: show your longest minor, ${plain(b)}.`, 'F.cue-answer');
}
// Advancer with a 5-card major not yet shown: bid it at the 3-level (forcing), or 4 if no room.
function showMajor(h, x, ans, om) {
  const l = L(h), b3 = B(cheapest(om, ans), om);
  if (+b3[0] <= 3) return R(b3, `You have ${l[om]} ${SN[om]}. Bid ${plain(b3)}, the cheapest level: the cue bid has set up a game force, so it is forcing and there is no need to jump. Partner bids 4${SY[om]} with three or more, or 3NT with only two and a ${SN[x]} stopper.`, 'F.cue-major');
  return R(B(4, om), `You have ${l[om]} ${SN[om]} and no room to show them below game, and partner's double promised at least three: 4${SY[om]}.`, 'F.cue-major');
}
// Advancer places the contract after the doubler's answer `ans`.
function cuePlace(h, x, ans) {
  const l = L(h), s = ST.indexOf(ans[1]), st = stop(h, x);
  if (s >= 2 && s < 4) {
    if (l[s] >= 4) return R(B(4, s), `Partner shows four ${SN[s]} and so do you: game in the major, ${plain(B(4, s))}.`, 'F.cue-place');
    const om = [2, 3].find(t => t !== x && t !== s && l[t] >= 5);
    if (om !== undefined) return showMajor(h, x, ans, om);
    if (st) return R('3N', `Partner's ${plain(ans)} doesn't fit you, but you hold a ${SN[x]} stopper: 3NT.`, 'F.cue-place');
    if (l[s] === 3) return R(B(4, s), `Partner shows four ${SN[s]}; you have three. With no ${SN[x]} stopper, the 4-3 fit is the best game: ${plain(B(4, s))}.`, 'F.cue-place');
    return gap('No fit and no stopper after the cue bid: the chart gives no game.');
  }
  const om = [2, 3].find(t => t !== x && l[t] >= 5);
  if (om !== undefined) return showMajor(h, x, ans, om);
  if (ans === '3N') return R('P', `Partner bid 3NT: no 4-card major and a stopper. Pass.`, 'F.cue-place');
  if (ans === '2N') return R('3N', `Partner has no 4-card major but a ${SN[x]} stopper: 3NT.`, 'F.cue-place');
  if (st) return R('3N', `Partner shows ${SN[s]} without a major or a ${SN[x]} stopper; you have the stopper: 3NT.`, 'F.cue-place');
  if (l[s] >= 4) return R(B(5, s), `Partner shows ${SN[s]}, you have ${l[s]}, and nobody has a ${SN[x]} stopper: 5${SY[s]}.`, 'F.cue-place');
  return gap('No fit and no stopper after the cue bid: the chart gives no game.');
}
// Doubler after advancer shows a 5-card major at the 3-level.
function cueRaise(h, x, bid) {
  const l = L(h), s = ST.indexOf(bid[1]);   // advancer's 2M or 3M after the cue bid: five+, forcing
  if (l[s] >= 3) return R(B(4, s), `Partner's ${plain(bid)} shows five or more ${SN[s]}, forcing. With ${l[s]} you have a fit: 4${SY[s]}.`, 'F.cue-raise');
  if (stop(h, x)) return R('3N', `Partner's ${plain(bid)} shows five ${SN[s]}, but you have only ${l[s]} and a ${SN[x]} stopper: 3NT.`, 'F.cue-raise');
  return R(B(4, s), `Partner's ${plain(bid)} shows five ${SN[s]}. With no ${SN[x]} stopper, the 5-2 fit is still the best game: 4${SY[s]}.`, 'F.cue-raise');
}

// ---------- F and H: penalty doubles, the trap pass, reopening ----------
// A trump stack in suit s: 4+ cards with two of the top five honours, including A, K or Q.
const stack = (h, s) => h[s].length >= 4 && [14, 13, 12, 11, 10].filter(r => has(h, s, r)).length >= 2 && [14, 13, 12].some(r => has(h, s, r));
// RHO overcalled partner's 1-level opening with 1NT.
function dblNTOvercall(h) {
  const p = hcp(h);
  return p >= 8 ? R('X', `RHO overcalled 1NT. With ${p} HCP (8+), double for penalties: your side has the balance of the points.`, 'F.penalty-double-nt')
    : R('P', `Only ${p} HCP. A penalty double of a 1NT overcall needs 8+, so pass.`, 'F.penalty-double-nt');
}
// RHO jumped to the 4-level over partner's opening.
function dbl4Level(h, ov) {
  const p = hcp(h);
  return p >= 8 ? R('X', `RHO jumped to ${plain(ov)}. A double of an overcall at the 4-level or higher is for penalties. With ${p} HCP and no fit for partner, double (trainer guide: about 8+).`, 'F.penalty-double-4')
    : R('P', `RHO jumped to ${plain(ov)}. With only ${p} HCP and no fit, pass (trainer guide: a penalty double here wants about 8+).`, 'GUIDE.penalty-double-4-pass');
}
// Opener when their overcall (suit y) of opener's suit o is passed round (chart H):
// 3+ in their suit pass · a 5-card second suit bid it · 6+ own suit rebid · else double.
function reopen(h, o, y, calls, lead) {
  const l = L(h), cur = lastBid(calls);
  if (l[y] >= 3) return R('P', `${lead}With ${l[y]} ${SN[y]}, partner can't hold a stack and you have nothing to add: pass.`, 'H.reopen');
  const sec = [0, 1, 2, 3].filter(s => s !== o && s !== y && l[s] >= 5).sort((a, b) => l[b] - l[a] || b - a);
  if (sec.length) {
    const s = sec[0], b = B(cheapest(s, cur), s);
    return R(b, `${lead}You have a 5-card second suit: bid it, ${plain(b)}. A double would ask partner to pick an unbid suit, and with a two-suiter it's better to describe your hand.`, 'H.reopen');
  }
  if (l[o] >= 6) { const b = B(cheapest(o, cur), o); return R(b, `${lead}With ${l[o]} ${SN[o]} and nothing else to show, rebid your suit: ${plain(b)}.`, 'H.reopen'); }
  return R('X', `${lead}You are short in ${SN[y]} (${l[y]}) with no natural bid, so reopen with a double. Partner may be sitting over them with a trump stack, and if not, partner can bid an unbid suit.`, 'H.reopen');
}
// Our side once we have doubled or redoubled for penalties (chart F and H): leave partner's
// penalty double in, and double their escape with 4+ cards in it. After our redouble a pass is
// forcing, so the redoubler must double or bid.
function penaltyFollow(seat, calls, h, dealer) {
  if (seat === 'E' || seat === 'W') return AP('');
  const lb = lastBid(calls);
  if (!lb) return AP('');
  const i = calls.lastIndexOf(lb), s = ST.indexOf(lb[1]), us = k => 'NS'.includes(seatAfter(dealer, k));
  if (us(i)) return AP('');
  const after = calls.slice(i + 1);
  if (after.some((v, k) => v === 'X' && us(i + 1 + k))) return R('P', `Partner's double of ${plain(lb)} is for penalties: leave it in.`, 'F.penalty-leave-in');
  const redoubled = calls.some((v, k) => k < i && v === 'XX' && us(k));
  if (redoubled && s < 4) {
    if (h[s].length >= 4) return R('X', `They ran to ${plain(lb)}. After our redouble we want a penalty: double with ${h[s].length} ${SN[s]}.`, 'F.redouble-follow');
    const partnerPassed = after.some((v, k) => v === 'P' && us(i + 1 + k));
    if (!partnerPassed) return R('P', `They ran to ${plain(lb)}. With ${cardsOf(h[s].length, s)} you can't double. After our redouble your pass is forcing: partner must double or bid.`, 'F.redouble-follow');
    const l = L(h), cands = [0, 1, 2, 3].filter(t => t !== s), mx = Math.max(...cands.map(t => l[t]));
    if (mx < 5 && stop(h, s)) {
      const nb = B(cheapest(4, lb), 4);
      return R(nb, `They ran to ${plain(lb)} and partner's pass is forcing (we have the balance of the points). No 5-card suit but a ${SN[s]} stopper: ${plain(nb)}.`, 'F.redouble-follow');
    }
    const top = cands.filter(u => l[u] === mx).sort((a, b) => b - a), pre = `They ran to ${plain(lb)} and partner's pass is forcing: after our redouble we must not let them play undoubled. You can't double with ${cardsOf(h[s].length, s)}, so`;
    if (mx >= 5 && top.length > 1) {
      // 5-5: the higher-ranking suit, unless the lower one is clearly better
      // (two of the top three honours against none).
      const hi = top[0], lo = top[1], honours = u => h[u].filter(r => r >= 12).length;
      if (honours(lo) >= 2 && honours(hi) === 0) {
        const nb = B(cheapest(lo, lb), lo);
        return R(nb, `${pre} with 5-5 bid the better suit: ${plain(nb)}. Your ${SN[lo]} have ${honours(lo)} of the top three honours and your ${SN[hi]} have none, so show the suit you want partner to value and lead.`, 'F.redouble-follow');
      }
      const nb = B(cheapest(hi, lb), hi);
      return R(nb, `${pre} with 5-5 bid the higher-ranking suit first: ${plain(nb)}, then ${SN[lo]} next. That order shows at least as many ${SN[hi]} as ${SN[lo]}. If you bid ${SN[lo]} first and ${SN[hi]} second, partner would read you for only four ${SN[hi]}, and with three of them would not know there is a fit. (Bid the lower suit first only when it is clearly better: two of the top three honours against none.)`, 'F.redouble-follow');
    }
    const t = top[0], nb = B(cheapest(t, lb), t);
    return R(nb, `${pre} bid your longest suit: ${plain(nb)}.`, 'F.redouble-follow');
  }
  if (calls.some((v, k) => k < i && (v === 'X' || v === 'XX') && us(k)) && s < 4) {
    return h[s].length >= 4 ? R('X', `They ran to ${plain(lb)}. We have already shown we want a penalty, so double their escape with ${h[s].length} ${SN[s]}.`, 'H.double-escape')
      : R('P', `They ran to ${plain(lb)}. With only ${cardsOf(h[s].length, s)}, don't double: pass.`, 'GUIDE.escape-pass');
  }
  return AP('');
}
// Partner doubled their 1NT for penalties (chart H): leave it in unless 0-4 with a 5+ suit.
// If they run: double with 4+ in their suit, weak with a 5+ suit bid it, otherwise pass (forcing).
function ntDblAdvance(h, calls) {
  const p = hcp(h);
  if (calls[2] === 'P') {
    const s = longest(h);
    if (p <= 4 && h[s].length >= 5) return R(B(2, s), `Partner's double is for penalties, but with ${p} HCP and ${h[s].length} ${SN[s]} take out to ${plain(B(2, s))}, to play.`, 'H.nt-double-advance');
    return R('P', `Partner's double is for penalties (16+). ${p <= 4 ? 'Without a 5-card suit' : `With ${p} HCP`}, leave it in.`, 'H.nt-double-advance');
  }
  const y = ST.indexOf(calls[2][1]);
  if (h[y].length >= 4) return R('X', `They ran to ${plain(calls[2])}. With ${h[y].length} ${SN[y]}, double for penalties.`, 'H.nt-double-advance');
  const s = longest(h, [y]), b = B(cheapIn(s, calls), s);
  const s2 = [0, 1, 2, 3].filter(u => u !== y && u !== s && h[u].length >= 5 && h[u].length === h[s].length)[0], b2 = s2 !== undefined ? B(cheapIn(s2, calls), s2) : null;
  if (p <= 7 && h[s].length >= 5 && b2) return RA(b, [b2], `They ran to ${plain(calls[2])}. Weak and 5-5 in ${SN[s]} and ${SN[s2]}: bid one, to play. ${s >= 2 ? `${plain(b)} is a major, which scores more and makes game easier if partner (16+) has a fit` : `${plain(b)}`}; ${plain(b2)} is right too, especially with the better suit.`, 'H.nt-double-advance');
  if (p <= 7 && h[s].length >= 5) return R(b, `They ran to ${plain(calls[2])}. Weak with ${h[s].length} ${SN[s]}: bid ${plain(b)}, to play.`, 'H.nt-double-advance');
  if (h[s].length >= 5) return R('P', `They ran to ${plain(calls[2])}. Not enough ${SN[y]} to double. Bidding ${plain(b)} would be a weak sign-off (0-7 HCP), and with ${p} HCP opposite partner's 16+ you may have a game: pass, which is forcing, and let partner act.`, 'GUIDE.nt-double-strong');
  return R('P', `They ran to ${plain(calls[2])}. Not enough ${SN[y]} to double and no long suit: pass. Your pass is forcing, because partner has 16+.`, 'H.nt-double-advance');
}
// The doubler of their 1NT, next time round: after a forcing pass, double with 3+ or bid the longest suit.
function ntDblNext(h, calls) {
  if (calls[2] === 'P') return /^\d/.test(calls[3]) ? R('P', `Partner took out to ${plain(calls[3])}: a weak hand with a long suit. Pass.`, 'H.nt-double-next') : AP('');
  const y = ST.indexOf(calls[2][1]);
  if (calls[3] === 'X') return R('P', `Partner doubled their escape for penalties: leave it in.`, 'H.nt-double-next');
  if (/^\d/.test(calls[3])) return R('P', `Partner bid ${plain(calls[3])}, to play: pass.`, 'H.nt-double-next');
  if (h[y].length >= 3) return R('X', `Partner's pass is forcing. With ${h[y].length} ${SN[y]}, double for penalties.`, 'H.nt-double-next');
  const s = longest(h, [y]), b = B(cheapIn(s, calls), s);
  return R(b, `Partner's pass is forcing. With ${cardsOf(h[y].length, y)}, bid your longest suit: ${plain(b)}.`, 'H.nt-double-next');
}

// ---------- F and H: our 1NT doubled, by the chart or by Helvic Wriggle ----------
// Helvic: pass = 7+ values or a wriggle; XX = weak one-suiter; 2♣/2♦/2♥ = that suit and the next one up.
// Opposite a weak (12-14) 1NT the values pass needs 9+, opposite 15-17 it needs 7+.
const helvicValues = () => SYS.acol ? 9 : 7;
function helvicType(h) {
  const l = L(h), p = hcp(h);
  if (p >= helvicValues()) return 'values';
  const mx = Math.max(...l), pairs = [0, 1, 2].filter(s => l[s] >= 4 && l[s + 1] >= 4);
  if (mx >= 6) return 'one';
  if (pairs.length) return 'two';
  if (l.filter(n => n >= 5).length >= 2) return 'wriggle';
  if (mx >= 5) return 'one';
  return 'wriggle';
}
// Responder's first call after 1NT – (X).
function ntDoubledResp(h, helvic) {
  const l = L(h), p = hcp(h);
  if (!helvic) {
    if (p >= 7) return R('XX', `${p} HCP: redouble (7+). We have the balance of the points.`, 'F.nt-doubled');
    if ([0, 1, 2, 3].some(s => l[s] >= 5)) {
      const c = [0, 1, 2, 3].filter(u => l[u] >= 5), mx = Math.max(...c.map(u => l[u])), ties = c.filter(u => l[u] === mx), s = ties[0];
      if (ties.length > 1) return R(B(2, s), `Weak and 5-5 in ${SN[ties[0]]} and ${SN[ties[1]]}: bid the lower suit, ${plain(B(2, s))}, as a natural sign-off (transfers are off). If they double that too, you can run to 2${SY[ties[1]]} and still be at the 2-level.`, 'F.nt-doubled');
      return R(B(2, s), `Weak with ${l[s]} ${SN[s]}: ${plain(B(2, s))} is a natural sign-off (transfers are off).`, 'F.nt-doubled');
    }
    return R('P', `Weak with no five-card suit. The chart has no escape for this hand, so pass and play 1NT doubled. (Helvic Wriggle fixes this.)`, 'GUIDE.nt-doubled-pass');
  }
  const t = helvicType(h);
  if (t === 'values') return R('P', `${p} HCP: pass, planning to pass partner's forced redouble and play 1NT redoubled.`, 'H.helvic');
  if (t === 'one') { const s = longest(h); return R('XX', `Weak one-suiter (${l[s]} ${SN[s]}): redouble. Partner must bid 2♣ and you pass or correct to ${SN[s]}.`, 'H.helvic'); }
  if (t === 'two') { const s = [0, 1, 2].find(u => l[u] >= 4 && l[u + 1] >= 4); return R(B(2, s), `Weak with ${SN[s]} and ${SN[s + 1]} (touching suits): bid ${plain(B(2, s))} to show this suit and the next one up.`, 'H.helvic'); }
  return R('P', `Weak with no 5-card suit and no touching 4-4 (${shapeStr(h)}): pass. Partner must redouble, then you bid your 4-card suits up the line.`, 'H.helvic');
}
// Any later call by our side after 1NT – (X). role 'o' = the 1NT opener, 'r' = responder.
// Opener's calls are at positions 0, 4, 8; responder's at 2, 6, 10.
function ntDoubledCall(role, h, calls, helvic) {
  const n = calls.length, l = L(h), k = role === 'o' ? (n - 4) / 4 : (n - 2) / 4;
  const o = [calls[0], calls[4], calls[8]], r = [calls[2], calls[6], calls[10]];
  if (role === 'r' && k === 0) return ntDoubledResp(h, helvic);
  if (!helvic) {
    if (role === 'o' && k === 0) {
      if (r[0] === 'XX') return R('P', 'Partner redoubled with 7+: pass and play 1NT redoubled.', 'F.nt-doubled-opener');
      if (/^\d/.test(r[0])) return R('P', `Partner's ${plain(r[0])} is a sign-off: pass.`, 'F.nt-doubled-opener');
    }
    return AP('');
  }
  if (role === 'o' && k === 0) {
    if (r[0] === 'P') return R('XX', "Partner's pass is a Helvic wriggle or a values pass: you must redouble.", 'H.helvic-opener');
    if (r[0] === 'XX') return R('2C', "Partner's redouble shows a weak one-suiter: bid 2♣. Partner will pass or correct.", 'H.helvic-opener');
    const z = ST.indexOf(r[0][1]);
    if (l[z] >= 3) return R('P', `Partner shows ${SN[z]} and ${SN[z + 1]}. With ${l[z]} ${SN[z]}, pass.`, 'H.helvic-opener');
    return R(B(2, z + 1), `Partner shows ${SN[z]} and ${SN[z + 1]}. With only ${l[z]} ${SN[z]}, bid ${plain(B(2, z + 1))}.`, 'H.helvic-opener');
  }
  if (role === 'r' && k === 1) {
    if (r[0] === 'P' && o[1] === 'XX') {
      if (hcp(h) >= helvicValues()) return R('P', `You passed with values (${hcp(h)} HCP): pass again and play 1NT redoubled.`, 'H.helvic');
      const z = [0, 1, 2, 3].find(s => l[s] >= 4);
      return R(B(2, z), `Partner redoubled as asked. Bid your lowest 4-card suit: ${plain(B(2, z))}.`, 'H.helvic');
    }
    if (r[0] === 'XX' && o[1] === '2C') { const s = longest(h); return s === 0 ? R('P', 'Your one-suiter is clubs: pass 2♣.', 'H.helvic') : R(B(2, s), `Correct to your suit: ${plain(B(2, s))}.`, 'H.helvic'); }
    return AP('');
  }
  if (role === 'o' && k === 1) {
    if (r[0] === 'P' && /^2/.test(r[1] || '')) {
      const z = ST.indexOf(r[1][1]);
      if (l[z] >= 3) return R('P', `Partner bid ${plain(r[1])} as the lowest of up to two 4-card suits. With ${l[z]} ${SN[z]}, pass.`, 'H.helvic-opener');
      if (z === 3) return gap('Opener is short in spades, the highest suit: Helvic has no next suit up.');
      return R(B(2, z + 1), `Only ${l[z]} ${SN[z]}: bid the next suit up, ${plain(B(2, z + 1))}. Partner passes or shows another suit.`, 'H.helvic-opener');
    }
    return AP('');
  }
  if (role === 'r' && k === 2) {
    if (r[0] === 'P' && /^2/.test(o[2] || '')) {
      const z = ST.indexOf(r[1][1]), zz = ST.indexOf(o[2][1]), nx = [0, 1, 2, 3].find(s => s > z && l[s] >= 4);
      if (nx === undefined) return R('P', `No second 4-card suit, and partner has 3+ ${SN[zz]} (the short suit was ${SN[z]}): pass.`, 'H.helvic');
      if (nx === zz) return R('P', `You have four ${SN[zz]} too: pass.`, 'H.helvic');
      if (nx < zz) return gap('Your other 4-card suit is below the one partner chose.');
      return R(B(2, nx), `Show your other 4-card suit: ${plain(B(2, nx))}.`, 'H.helvic');
    }
    return AP('');
  }
  if (role === 'o' && k === 2 && /^2/.test(r[2] || '')) return R('P', 'Partner showed a second suit; you have at least three there (your only short suit was the first one). Pass.', 'H.helvic-opener');
  return AP('');
}

// ---------- H: unassuming cue bid (partner overcalls) ----------
// Cue bid of opener's suit = 3+ support, 10+ · simple raise 3+, 6-9 · jump raise 4+, 4-8 (pre-emptive).
function ucbAdvance(h, x, ov) {
  const y = ST.indexOf(ov[1]), lv = +ov[0], t = h[y].length, p = hcp(h);
  if (t < 3) return gap('Without three-card support, the unassuming cue bid section has no call.');
  const kU = losers(h);
  if (p >= 10 || (p >= 6 && 24 - kU - 8 >= 9)) { const cue = B(cheapest(x, ov), x); return R(cue, `Partner overcalled ${plain(ov)} and you have ${t}-card support with ${p} HCP${p >= 10 ? ' (10+)' : ` and ${kU} losers (24 − (${kU} + 8) = ${24 - kU - 8} tricks, a limit raise or better)`}: cue-bid opener's suit, ${plain(cue)}. That's the unassuming cue bid: a limit raise or better. It says nothing about ${SN[x]}.`, 'H.ucb'); }
  if (t >= 5 && p <= 8 && lv === 1) return R(B(4, y), `${t}-card support and only ${p} HCP: jump to ${plain(B(4, y))}${y >= 2 ? ' (game)' : ''}. It's pre-emptive: with five trumps, take their room away at once. Partner passes.`, 'H.ucb-jump-four');
  if (t >= 4 && p >= 4 && p <= 8) return R(B(lv + 2, y), `${t}-card support and only ${p} HCP: jump raise to ${plain(B(lv + 2, y))}. It's pre-emptive, not a limit raise; that's what the cue bid is for.`, 'H.ucb-jump-raise');
  if (p >= 6) return R(B(lv + 1, y), `${t}-card support and ${p} HCP (6-9): simple raise to ${plain(B(lv + 1, y))}.`, 'H.ucb-raise');
  return R('P', `Only ${p} HCP: pass partner's overcall.`, 'H.ucb-raise');
}
// Overcaller after the cue bid: cheapest rebid = minimum (8-12), jump to game = 13+.
function ucbOvercaller(h, ov, cue) {
  const y = ST.indexOf(ov[1]), p = hcp(h);
  const k = losers(h);
  if (p >= 13) return R(B(4, y), `Partner's ${plain(cue)} shows support and 10+. With ${p} HCP (13+), jump to game: ${plain(B(4, y))}.`, 'H.ucb-rebid');
  if (k <= 6) return R(B(4, y), `Partner's ${plain(cue)} shows support and 10+ (about 8 losers). You have ${p} HCP but only ${k} losers (${loserBreak(h)}): 24 − (${k} + 8) = ${24 - k - 8} tricks, so jump to game: ${plain(B(4, y))}.`, 'H.ucb-rebid');
  const b = B(cheapest(y, cue), y);
  return R(b, `Partner's ${plain(cue)} shows support and 10+. With a minimum overcall (${p} HCP, ${k} losers), bid ${plain(b)}: the cheapest rebid of your suit says "minimum".`, 'H.ucb-rebid');
}
// Advancer after the overcaller's minimum rebid (8-12): game with 15+ (or by losers),
// invite with 13-14 if the rebid left room below three of the suit, else pass.
function ucbAfterMin(h, y, reb) {
  const p = hcp(h), lg = ltcGame(h, 8, "partner's minimum overcall"), g = B(4, y), inv = B(3, y);
  const head = `Partner rebid ${plain(reb)}: a minimum overcall (8-12).`;
  if (p < 15 && lg) return R(g, `${head} You have ${p} HCP, but shape counts. ${lg}: ${plain(g)}.`, 'H.ucb-after-minimum');
  if (p >= 15) return R(g, `${head} With ${p} HCP (15+) there are at least 23 points between you: ${plain(g)}.`, 'H.ucb-after-minimum');
  if (p >= 13 && reb[0] === '2') return R(inv, `${head} With ${p} HCP (13-14) you have 21-26 together: invite with ${plain(inv)}. Partner bids game with 11-12.`, 'H.ucb-after-minimum');
  if (p >= 13) return R('P', `${head} With ${p} HCP (13-14) you have 21-26 together, and partner's rebid is already at the 3-level, so there's no room to invite: pass.`, 'H.ucb-after-minimum');
  return R('P', `${head} With ${p} HCP (10-12) there's no game: pass.`, 'H.ucb-after-minimum');
}
// Overcaller after advancer's invitation (3 of the suit, 13-14): game with 11-12 or 7 losers or fewer.
function ucbInviteAnswer(h, y, inv) {
  const p = hcp(h), k = losers(h), g = B(4, y);
  if (p >= 11) return R(g, `Partner's ${plain(inv)} invites game with 13-14. With ${p} HCP (top of your 8-12), accept: ${plain(g)}.`, 'H.ucb-invite-answer');
  if (k <= 7) return R(g, `Partner's ${plain(inv)} invites game with 13-14 (about 7 losers). You have ${p} HCP but ${k} losers (${loserBreak(h)}): 24 − (${k} + 7) = ${24 - k - 7} tricks, so accept: ${plain(g)}.`, 'H.ucb-invite-answer');
  return R('P', `Partner's ${plain(inv)} invites game with 13-14. With ${p} HCP and ${k} losers, a minimum, decline: pass.`, 'H.ucb-invite-answer');
}

// Shape counts in competitive auctions too: tricks = 24 − (your losers + partner's shown losers).
// Returns a sentence when that reaches game (10 tricks), else null.
function ltcGame(h, pl, who) {
  const k = losers(h), t = 24 - k - pl;
  return t >= 10 ? `Count losers: yours ${k} (${loserBreak(h)}), ${who} about ${pl}. 24 − (${k} + ${pl}) = ${t} tricks, so game` : null;
}

// A weak jump overcall needs a decent suit: two of the top five honours (A K Q J 10).
const wjoSuit = (h, s) => h[s].filter(r => r >= 10).length >= 2;

// ---------- H: support doubles ----------
// 1♣/♦/♥ – 1♥/♠ – (overcall up to 2 of responder's suit) – X = exactly 3-card support;
// after their double, XX = exactly 3. With 4+, raise (11-14 simple, 15-19 double raise).
function supCall(h, M, calls, opp) {
  const t = L(h)[M], p = hcp(h), dbl = opp === 'X', name = dbl ? 'support redouble' : 'support double';
  const what = dbl ? 'RHO doubled' : `RHO overcalled ${plain(opp)}`;
  if (t === 3) return R(dbl ? 'XX' : 'X', `${what}. With exactly 3 ${SN[M]}, ${dbl ? 'redouble' : 'double'}: a ${name} shows exactly 3-card support for partner's ${SN[M]}.`, 'H.support-double');
  if (t >= 4) {
    // The fit is known, so the losers decide the level: partner's one-level response is about 9 losers.
    const k = losers(h), tr = 24 - k - 9, lv = tr >= 10 ? 4 : tr >= 9 || p >= 15 ? 3 : 2;
    const b = B(Math.max(lv, cheapest(M, lastBid(calls))), M);
    const how = lv === 4 ? `game, ${plain(b)}` : lv === 3 ? `a jump raise to ${plain(b)} (inviting game)` : `a simple raise to ${plain(b)}`;
    return R(b, `${what}. With ${t} ${SN[M]} you raise directly; the ${name} would show only three. The fit is found, so count losers: yours ${k} (${loserBreak(h)}), partner's about 9 for a one-level response. 24 − (${k} + 9) = ${tr} tricks: ${how}.`, 'H.support-raise');
  }
  return R('P', `${what}. With only ${t} ${SN[M]} you can't ${dbl ? 'redouble' : 'double'} (that would promise three), and you have nothing natural to show: pass.`, 'H.support-double');
}
// Responder after the support double: 0-9 cheapest bid in the major · 10-12 invite (3M, or 2NT
// with 4 cards and a stopper) · 13+ game (4M, or 3NT with 4 cards and a stopper).
function supResp(h, M, calls, opp, sup) {
  const t = L(h)[M], p = hcp(h), y = /^\d/.test(opp) ? ST.indexOf(opp[1]) : -1, stp = y >= 0 && y < 4 && stop(h, y);
  const c2 = cheapest(M, lastBid(calls)), fit = `Partner's ${plain(sup)} shows exactly 3 ${SN[M]}, so you have ${t + 3} between you.`;
  const lg = ltcGame(h, 7, "partner's opening");
  if (p >= 13 || lg) {
    if (p < 13) return R(B(4, M), `${fit} You have ${p} HCP, but shape counts. ${lg}: ${plain(B(4, M))}.`, 'H.support-response');
    if (t === 4 && stp) return R('3N', `${fit} With ${p} HCP you want game; with only a 7-card fit and a ${SN[y]} stopper, 3NT.`, 'H.support-response');
    return R(B(4, M), `${fit} With ${p} HCP (13+), bid game: ${plain(B(4, M))}.`, 'H.support-response');
  }
  if (p >= 10) {
    if (t === 4 && stp && bv('2N') > bv(lastBid(calls))) return R('2N', `${fit} ${p} HCP (10-12) is invitational; with a 7-card fit and a ${SN[y]} stopper, invite with 2NT.`, 'H.support-response');
    return R(B(c2 + 1, M), `${fit} ${p} HCP (10-12): invite with a jump to ${plain(B(c2 + 1, M))}.`, 'H.support-response');
  }
  return R(B(c2, M), `${fit} With ${p} HCP (0-9), just bid ${plain(B(c2, M))}.`, 'H.support-response');
}
// Opener after responder's invitation: accept with 13+.
function supAfterInvite(h, M, inv) {
  const p = hcp(h), lg = inv !== '2N' && ltcGame(h, 8, "partner's invitation");
  if (p < 13 && lg) return R(B(4, M), `Partner invites with ${plain(inv)} (10-12). You have ${p} HCP, but shape counts. ${lg}: accept with ${plain(B(4, M))}.`, 'H.support-invite-answer');
  if (p >= 13) return inv === '2N' ? R('3N', `Partner invites with 2NT (10-12). With ${p} HCP (13+), accept: 3NT.`, 'H.support-invite-answer') : R(B(4, M), `Partner invites with ${plain(inv)} (10-12). With ${p} HCP (13+), accept: ${plain(B(4, M))}.`, 'H.support-invite-answer');
  return R('P', `Partner invites (10-12). With ${p} HCP (11-12) and ${losers(h)} losers, decline: pass.`, 'H.support-invite-answer');
}
// Responder after opener's direct raise (4+ support).
function supAfterRaise(h, M, raise) {
  if (+raise[0] >= 4) return R('P', `Opener raised to game: his losers said 10 tricks opposite your response. Pass.`, 'D.after-double-raise');
  const p = hcp(h), lg = ltcGame(h, +raise[0] >= 3 ? 6 : 7, "opener's raise");
  if (lg && p < (+raise[0] >= 3 ? 10 : 13)) return R(B(4, M), `Opener's ${plain(raise)} raise. You have ${p} HCP, but shape counts. ${lg}: ${plain(B(4, M))}.`, 'D.after-raise');
  if (+raise[0] >= 3) return p >= 10 ? R(B(4, M), `Opener's double raise shows 15-19. With ${p} (10+), bid game.`, 'D.after-double-raise') : R('P', `Opener's double raise shows 15-19. With ${p} (6-9), pass.`, 'D.after-double-raise');
  if (p >= 13) return R(B(4, M), `Opener's simple raise shows 11-14. With ${p} (13+), bid game.`, 'D.after-raise');
  if (p >= 11) return R(B(3, M), `Opener's simple raise shows 11-14. With ${p} (11-12), invite with 3${SY[M]}.`, 'D.after-raise');
  return R('P', `Opener's simple raise shows 11-14. With ${p} (10 or less), pass.`, 'D.after-raise');
}

// ---------- Landy (option): our defence to their 1NT instead of Cappelletti ----------
// X = penalty (16+) · 2♣ = both majors, 5-4 or better (8+) · 2♦/2♥/2♠ natural · 3♣ natural · 2NT = both minors.
function landyOver(h) {
  const p = hcp(h), l = L(h), [C, D, H, S] = l;
  const good = s => h[s].filter(c => c >= 12).length >= 2;   // two of the top three honours
  if (p < 8) return R('P', `${p} HCP: Landy actions need 8+. Pass.`, 'F.landy-pass');
  if (p >= 16 && isBal(h)) return R('X', `${p} HCP balanced: double is penalty (16+).`, 'F.penalty-double');
  if (H >= 4 && S >= 4 && (H >= 5 || S >= 5)) return R('2C', `${H} hearts and ${S} spades: 2♣ is Landy, both majors (5-4 or better).`, 'F.landy-2c');
  if (C >= 5 && D >= 5) return R('2N', `5-5 in the minors: 2NT shows both minors.`, 'F.landy-2nt');
  const six = [3, 2, 1, 0].find(s => l[s] >= 6);
  if (six !== undefined) { const b = six === 0 ? '3C' : B(2, six); return R(b, `${NUM[l[six]]} ${SN[six]}: a natural overcall, ${plain(b)}${six === 0 ? ' (2♣ would be Landy)' : ''}.`, 'F.landy-natural'); }
  const M = [3, 2].find(s => l[s] >= 5 && (good(s) || l[0] >= 4 || l[1] >= 4));
  if (M !== undefined) return R(B(2, M), `Five ${SN[M]}${good(M) ? ' headed by two top honours' : ' and a four-card minor'}: a natural overcall, 2${SY[M]}.`, 'F.landy-natural');
  if (p >= 16) return R('X', `${p} HCP: too strong to pass, and no Landy shape. Double (penalty).`, 'F.penalty-double');
  return R('P', `${p} HCP and no Landy shape (both majors, a six-card suit, a good five-card major, or both minors): pass.`, 'F.landy-pass');
}
// Partner bid 2♣ Landy (both majors, 5-4+, 8+). Bid your longer major; equal length: 2♦ asks for his longer.
function landyAdvance(h) {
  const p = hcp(h), l = L(h), H = l[2], S = l[3], ex = ' (partner has at least 5-4 in the majors and 8+)';
  if (H < 3 && S < 3) {
    if (p >= 13) return R('3N', `Partner's 2♣ shows both majors, but you have ${cardsOf(H, 2)} and ${cardsOf(S, 3)}. With ${p} and no fit: 3NT.`, 'F.landy-advance');
    if (l[0] >= 6) return R('P', `Partner's 2♣ shows both majors, but you have ${NUM[l[0]]} clubs and no major fit: pass, and play in clubs.`, 'F.landy-advance');
  }
  if (H === S) return R('2D', `Partner's 2♣ shows both majors. With equal length (${H}-${S}), bid 2♦: it asks partner to bid his longer major.`, 'F.landy-advance');
  const M = H > S ? 2 : 3, f = l[M];
  if (f >= 3 && p >= 13) return R(B(4, M), `Partner's 2♣ shows both majors${ex}. With ${f} ${SN[M]} and ${p} HCP: game, 4${SY[M]}.`, 'F.landy-advance');
  if (f >= 3 && p >= 11) return R(B(3, M), `Partner's 2♣ shows both majors${ex}. With ${f} ${SN[M]} and ${p} HCP (11-12): invite, 3${SY[M]}.`, 'F.landy-advance');
  return R(B(2, M), `Partner's 2♣ shows both majors. Choose your longer: 2${SY[M]}${f <= 2 ? ' (the least bad)' : ''}. It's to play.`, 'F.landy-advance');
}
// Our side's calls after a direct Landy action over their 1NT. ours = our calls from the overcall on (passes included).
function landyCall(h, ours) {
  if (SYS.multiLandy) return mlandyCall(h, ours);
  const p = hcp(h), l = L(h), n = ours.length, c = ours[0], a = ours[1], k = losers(h);
  if (n === 0) return vs1NT(h);
  if (n === 1) {   // advancer
    if (c === 'P') return R('P', `Partner passed their 1NT.`, 'F.landy-pass');
    if (c === 'X') return R('P', `Partner's double shows 16+: leave it in, they're in trouble.`, 'F.landy-advance');
    if (c === '2C') return landyAdvance(h);
    if (c === '2N') { const m = l[1] > l[0] ? 1 : 0; return R(B(3, m), `Partner's 2NT shows both minors. Choose your longer: 3${SY[m]}.`, 'F.landy-advance'); }
    const s = ST.indexOf(c[1]);
    if (s >= 2 && l[s] >= 3 && p >= 13) return R(B(4, s), `Partner's ${plain(c)} is natural (five or more). With ${l[s]} ${SN[s]} and ${p} HCP: game, 4${SY[s]}.`, 'F.landy-advance');
    if (s >= 2 && l[s] >= 3 && p >= 11) return R(B(3, s), `Partner's ${plain(c)} is natural. With ${l[s]} ${SN[s]} and ${p} HCP: invite, 3${SY[s]}.`, 'F.landy-advance');
    return R('P', `Partner's ${plain(c)} is natural, to play. With ${p} HCP${l[s] >= 3 ? '' : ` and ${cardsOf(l[s], s)}`}: pass.`, 'F.landy-advance');
  }
  if (n === 2) {   // overcaller's rebid
    if (c === '2C' && a === '2D') { const M = l[3] > l[2] ? 3 : 2; return R(B(2, M), `Partner's 2♦ asks for your longer major: 2${SY[M]}${l[2] === l[3] ? ' (5-5: hearts, the cheaper)' : ''}.`, 'F.landy-rebid'); }
    if (/^3[HS]$/.test(a)) {
      const M = ST.indexOf(a[1]), ok = p >= 11 || k <= 6;
      return ok ? R(B(4, M), `Partner invites in ${SN[M]} (11-12). With ${p} HCP and ${k} losers, accept: 4${SY[M]}.`, 'F.landy-rebid') : R('P', `Partner invites in ${SN[M]}. With ${p} HCP and ${k} losers, a minimum: pass.`, 'F.landy-rebid');
    }
    return AP('Partner chose the contract.');
  }
  if (n === 3 && c === '2C' && a === '2D' && /^2[HS]$/.test(ours[2])) {   // advancer after his 2♦ ask
    const M = ST.indexOf(ours[2][1]);
    if (p >= 13) return R(l[M] >= 2 ? B(4, M) : '3N', `Partner's longer major is ${SN[M]}. With ${p} HCP: game, ${l[M] >= 2 ? `4${SY[M]}` : '3NT'}.`, 'F.landy-rebid');
    if (p >= 11 && l[M] >= 3) return R(B(3, M), `Partner's longer major is ${SN[M]}. With ${p} HCP: invite, 3${SY[M]}.`, 'F.landy-rebid');
    return R('P', `Partner's longer major is ${SN[M]}: pass, that's the contract.`, 'F.landy-rebid');
  }
  if (n === 4 && c === '2C' && a === '2D' && /^3[HS]$/.test(ours[3])) {
    const M = ST.indexOf(ours[3][1]), ok = p >= 11 || k <= 6;
    return ok ? R(B(4, M), `Partner invites (11-12). With ${p} HCP and ${k} losers, accept: 4${SY[M]}.`, 'F.landy-rebid') : R('P', `Partner invites. With ${p} HCP, a minimum: pass.`, 'F.landy-rebid');
  }
  return AP('The auction is over for us.');
}

// ---------- Multi-Landy (option): our defence to their 1NT ----------
// X = penalty (16+) · 2♣ = both majors (5-4+) · 2♦ = one major (six+, or a good five) ·
// 2♥/2♠ = that major (five+) and a minor (four+) · 2NT = both minors · 3♣/3♦ natural (six+).
const mre = r => r && r.id && r.id.startsWith('F.landy-') ? { ...r, id: r.id.replace('F.landy-', 'F.mlandy-') } : r;
function mlandyOver(h) {
  const p = hcp(h), l = L(h), [C, D, H, S] = l;
  const good = s => h[s].filter(c => c >= 12).length >= 2;
  if (p < 8) return R('P', `${p} HCP: Multi-Landy actions need 8+. Pass.`, 'F.mlandy-pass');
  if (p >= 16 && isBal(h)) return R('X', `${p} HCP balanced: double is penalty (16+).`, 'F.penalty-double');
  if (H >= 4 && S >= 4 && (H >= 5 || S >= 5)) return R('2C', `${H} hearts and ${S} spades: 2♣ shows both majors (5-4 or better).`, 'F.mlandy-2c');
  if (C >= 5 && D >= 5) return R('2N', `5-5 in the minors: 2NT shows both minors.`, 'F.mlandy-2nt');
  const M = [3, 2].find(s => l[s] >= 5 && l[5 - s] <= 3 && (C >= 4 || D >= 4));
  if (M !== undefined) return R(B(2, M), `${NUM[l[M]]} ${SN[M]} and a four-card minor: 2${SY[M]} shows ${SN[M]} and a minor.`, 'F.mlandy-major-minor');
  const one = [3, 2].find(s => l[s] >= 6 || (l[s] === 5 && good(s)));
  if (one !== undefined) return R('2D', `${l[one] >= 6 ? NUM[l[one]] : 'A good five'} ${SN[one]}, one-suited: 2♦, the Multi (one major). Partner bids 2♥ (pass or correct) or 2NT to ask.`, 'F.mlandy-2d');
  const m = [1, 0].find(s => l[s] >= 6);
  if (m !== undefined) return R(B(3, m), `${NUM[l[m]]} ${SN[m]}: 3${SY[m]}, natural (2♣ and 2♦ are artificial).`, 'F.mlandy-natural');
  if (p >= 16) return R('X', `${p} HCP: too strong to pass, and no Multi-Landy shape. Double (penalty).`, 'F.penalty-double');
  return R('P', `${p} HCP and no Multi-Landy shape: pass.`, 'F.mlandy-pass');
}
function mlandyCall(h, ours) {
  const p = hcp(h), l = L(h), n = ours.length, c = ours[0], a = ours[1], k = losers(h), long = [3, 2].find(s => l[s] >= 5 && l[s] >= l[5 - s]);
  if (n === 0) return vs1NT(h);
  // 2♣ (both majors), X and 2NT are answered as in Landy.
  if (c === '2C' || c === 'X' || c === '2N') { const sv = SYS.multiLandy; SYS.multiLandy = false; try { return mre(landyCall(h, ours)); } finally { SYS.multiLandy = sv; } }
  if (n === 1) {   // advancer
    if (c === 'P') return R('P', `Partner passed their 1NT.`, 'F.mlandy-pass');
    if (c === '2D') {
      if (p >= 12) return R('2N', `Partner's 2♦ shows one long major. With ${p} HCP, game is possible: 2NT asks. Partner bids 3 of his major with a minimum, 4 with a maximum.`, 'F.mlandy-2d-answer');
      return R('2H', `Partner's 2♦ shows one long major. Bid 2♥: pass or correct. Partner passes with hearts, or bids 2♠ with spades.`, 'F.mlandy-2d-answer');
    }
    if (c === '2H' || c === '2S') {
      const M = ST.indexOf(c[1]);
      if (l[M] >= 3 && p >= 13) return R(B(4, M), `Partner's ${plain(c)} shows five+ ${SN[M]} and a minor. With ${l[M]} ${SN[M]} and ${p} HCP: game, 4${SY[M]}.`, 'F.mlandy-answer');
      if (l[M] >= 3 && p >= 11) return R(B(3, M), `Partner's ${plain(c)} shows five+ ${SN[M]} and a minor. With ${l[M]} ${SN[M]} and ${p} HCP: invite, 3${SY[M]}.`, 'F.mlandy-answer');
      if (l[M] >= 2) return R('P', `Partner's ${plain(c)} shows five+ ${SN[M]} and a minor. With ${cardsOf(l[M], M)}, play there: pass.`, 'F.mlandy-answer');
      return R('2N', `Partner's ${plain(c)} shows ${SN[M]} and a minor. With only ${cardsOf(l[M], M)}, ask for the minor: 2NT.`, 'F.mlandy-answer');
    }
    if (/^3[CD]$/.test(c)) return p >= 13 ? R('3N', `Partner's ${plain(c)} is natural, six+. With ${p} HCP: try 3NT.`, 'F.mlandy-answer') : R('P', `Partner's ${plain(c)} is natural, to play: pass.`, 'F.mlandy-answer');
    return AP('');
  }
  if (n === 2) {   // overcaller's rebid
    if (c === '2D' && a === '2H') return long === 3 ? R('2S', `Partner's 2♥ is pass or correct. Your major is spades: correct to 2♠.`, 'F.mlandy-2d-rebid') : R('P', `Partner's 2♥ is pass or correct. Your major is hearts: pass.`, 'F.mlandy-2d-rebid');
    if (c === '2D' && a === '2N') { const max = p >= 12 || k <= 6; return R(B(max ? 4 : 3, long), `Partner's 2NT asks. ${max ? `A maximum (${p} HCP, ${k} losers): 4${SY[long]}` : `A minimum (${p} HCP): 3${SY[long]}`}.`, 'F.mlandy-2d-rebid'); }
    if ((c === '2H' || c === '2S') && a === '2N') { const m = l[1] > l[0] ? 1 : 0; return R(B(3, m), `Partner's 2NT asks for your minor: 3${SY[m]}.`, 'F.mlandy-answer'); }
    if (/^3[HS]$/.test(a)) { const M = ST.indexOf(a[1]), ok = p >= 11 || k <= 6; return ok ? R(B(4, M), `Partner invites (11-12). With ${p} HCP and ${k} losers, accept: 4${SY[M]}.`, 'F.mlandy-answer') : R('P', `Partner invites. With ${p} HCP, a minimum: pass.`, 'F.mlandy-answer'); }
    return AP('Partner chose the contract.');
  }
  if (n === 3 && c === '2D' && a === '2N' && /^3[HS]$/.test(ours[2])) {   // advancer after a minimum
    const M = ST.indexOf(ours[2][1]);
    if (p >= 14 || (p >= 12 && l[M] >= 2)) return R(l[M] >= 1 ? B(4, M) : '3N', `Partner has a minimum with six+ ${SN[M]}. With ${p} HCP and ${cardsOf(l[M], M)}: ${l[M] >= 1 ? `4${SY[M]}` : '3NT'}.`, 'F.mlandy-2d-rebid');
    return R('P', `Partner has a minimum with ${SN[M]}. With ${p} HCP and ${cardsOf(l[M], M)}: pass.`, 'F.mlandy-2d-rebid');
  }
  return AP('The auction is over for us.');
}

// ---------- Cappelletti: partner's answers and the rest of the auction ----------
// The chart gives only the first call over their 1NT (vs1NT above). What follows comes from the
// WBF Youth page "Cappelletti Convention" (youth.worldbridge.org/cappelletti-convention/), not the
// chart: those rule ids start F.wbf-cap- and the app labels them "WBF Youth · Cappelletti".
// Where the page gives no number or says nothing, the trainer's choice is a GUIDE.cap- rule, listed
// in docs/CHART-QUESTIONS.md. ours = our side's calls from the Cappelletti call on (passes included);
// dbl = they doubled the Cappelletti call.
// A forced preference: after our two-suited call (Cappelletti 2♦/2NT, Michaels, Unusual 2NT), partner's
// cheapest choice of our suits had to be made even with nothing (0-10 HCP). Count it as about 10 losers,
// not the 9 of a free bid: game with 4 losers or fewer, invite one level up (if below game) with 5, else
// pass. With only four cards in partner's major (Cappelletti 2♦), pass. A trainer guide: no source covers it.
function prefRebid(h, a, why, id) {
  const l = L(h), k = losers(h), s = ST.indexOf(a[1]), t = 24 - k - 10, need = s >= 2 ? 10 : 11;
  const game = s >= 2 ? B(4, s) : B(5, s), inv = B(+a[0] + 1, s);
  const count = `Count partner as about 10 losers: yours ${k} (${loserBreak(h)}), so 24 − (${k} + 10) = ${t} tricks`;
  if (s >= 2 && l[s] < 5) return R('P', `${why} You have only ${cardsOf(l[s], s)}, and partner may have just three: play there, pass.`, id);
  if (t >= need) return R(game, `${why} ${count}: game even opposite a weak hand, ${plain(game)}.`, id);
  if (t === need - 1 && bv(inv) < bv(game)) return R(inv, `${why} ${count}: one short of game. Invite with ${plain(inv)}: partner bids game with 9 losers or fewer, and passes a bare preference.`, id);
  return R('P', `${why} ${count}: not enough to go higher, pass.`, id);
}
// Partner raised our forced preference one level (prefRebid's invitation): he has about 5 losers.
function prefInviteAnswer(h, r, id) {
  const k = losers(h), s = ST.indexOf(r[1]), t = 24 - k - 5, game = s >= 2 ? B(4, s) : B(5, s);
  return t >= (s >= 2 ? 10 : 11) ? R(game, `Partner's ${plain(r)} invites: he counted your preference as a weak hand (about 10 losers) and is one trick short of game, so he has about 5 losers. Yours are ${k}: 24 − (5 + ${k}) = ${t} tricks. Accept: ${plain(game)}.`, id)
    : R('P', `Partner's ${plain(r)} invites: about 5 losers in his hand. Yours are ${k}: 24 − (5 + ${k}) = ${t} tricks, not enough. Decline: pass.`, id);
}
// A maximum for the overcaller (8-15): the page says "with a maximum" and gives no number.
const capMax = h => hcp(h) >= 12 || losers(h) <= 6;
function capCall(h, ours, dbl) {
  const n = ours.length;
  if (n === 0) return vs1NT(h);
  if (n === 1) return capAdvance(h, ours[0], dbl);
  if (n === 2) return capRebid(h, ours[0], ours[1]);
  if (n === 3) return capAdvance2(h, ours[0], ours[1], ours[2]);
  if (n === 4) return capRebid2(h, ours);
  return AP('The auction is over for your side.');
}
// Advancer's first call, over partner's Cappelletti call.
function capAdvance(h, c, dbl) {
  const p = hcp(h), l = L(h), [C, D, H, S] = l, noShort = l.every(n => n >= 2);
  if (c === 'P') return AP("Partner passed their 1NT.");
  if (c === 'X') return R('P', "Partner's double is for penalties (16+): you must pass.", 'F.wbf-cap-x-pass');
  if (c === '2C') {
    if (dbl && p >= 7 && noShort) return R('XX', `They doubled partner's 2♣. A redouble shows 7+ points and support for every suit: with ${p} HCP and no short suit, redouble. It asks partner to compete at the three level.`, 'F.wbf-cap-2c-dbl-xx');
    if (!dbl && p >= 11 && noShort) return R('2N', `Partner's 2♣ shows one long suit (and under 16). 2NT shows 11+ and support for all four suits: with ${p} HCP and no short suit, bid it. Partner bids game with a maximum.`, 'F.wbf-cap-2c-2nt');
    if (C >= 6) return R('P', `Partner's 2♣ shows one long suit. With ${NUM[C]} clubs of your own, pass${dbl ? ' (2♣ doubled)' : ''}: play in clubs, whatever his suit.`, 'F.wbf-cap-2c-pass');
    const M = [3, 2].find(s => l[s] >= 5 && l[s] >= l[5 - s]);
    if (M !== undefined && p <= 10) return R(B(2, M), `Partner's 2♣ shows one long suit. With ${NUM[l[M]]} ${SN[M]} and weak values, bid 2${SY[M]}: your own suit, to play.`, 'F.wbf-cap-2c-major');
    return R('2D', `Partner's 2♣ shows one long suit. Relay with 2♦: partner passes if his suit is diamonds, otherwise he bids it.`, 'F.wbf-cap-2c-relay');
  }
  if (c === '2D') {
    const M = S > H ? 3 : 2, f = l[M];   // equal: hearts, the cheaper
    if (f >= 4 && p >= 13) return R(B(4, M), `Partner's 2♦ shows both majors. With ${f} ${SN[M]} and ${p} HCP, bid game: 4${SY[M]}. (The page stops at the invitation; the trainer bids game with 13+.)`, 'GUIDE.cap-2d-game');
    if (f >= 4 && p >= 9) return R(B(3, M), `Partner's 2♦ shows both majors. A jump to 3${SY[M]} invites, with four or more trumps: you have ${f} ${SN[M]} and ${p} HCP.`, 'F.wbf-cap-2d-invite');
    if (H <= 2 && S <= 2) {
      if (D >= 6) return R('P', `Partner's 2♦ shows both majors, but you have ${cardsOf(H, 2)} and ${cardsOf(S, 3)}. With ${NUM[D]} diamonds, pass: play 2♦.`, 'F.wbf-cap-2d-pass');
      if (C >= 6) return R('3C', `Partner's 2♦ shows both majors, but you have ${cardsOf(H, 2)} and ${cardsOf(S, 3)}. With ${NUM[C]} clubs, bid 3♣, to play.`, 'F.wbf-cap-2d-3c');
      if (C >= 4 && D >= 4) return R('2N', `Partner's 2♦ shows both majors, but you have ${cardsOf(H, 2)} and ${cardsOf(S, 3)}. With both minors, 2NT asks partner for his better minor.`, 'F.wbf-cap-2d-2nt');
    }
    return R(B(2, M), `Partner's 2♦ shows both majors. Choose your longer major${H === S ? ' (equal: hearts, the cheaper)' : ''}: 2${SY[M]}. It is a preference, not constructive.`, 'F.wbf-cap-2d-pref');
  }
  if (c === '2H' || c === '2S') {
    const M = ST.indexOf(c[1]), f = l[M], m = `${SN[M]} and a minor`;
    if (f >= 3) {
      if (p <= 7) return R('P', `Partner's ${plain(c)} shows ${m}. A fit (${f} ${SN[M]}) but only ${p} HCP (0-7): pass.`, 'F.wbf-cap-major-pass');
      if (p <= 9) return R(B(3, M), `Partner's ${plain(c)} shows ${m}. With a fit (${f} ${SN[M]}) and ${p} HCP (8-9), raise: 3${SY[M]}.`, 'F.wbf-cap-major-raise');
      if (p <= 12) return R('2N', `Partner's ${plain(c)} shows ${m}. With a fit (${f} ${SN[M]}) and ${p} HCP (10-12), bid 2NT first (it asks for his minor), then raise ${SN[M]}: that invites game.`, 'F.wbf-cap-major-ask-fit');
      return R(B(4, M), `Partner's ${plain(c)} shows ${m}. With a fit (${f} ${SN[M]}) and ${p} HCP, bid game: 4${SY[M]}. (The page stops at the invitation; the trainer bids game with 13+.)`, 'GUIDE.cap-major-game');
    }
    if (f === 2 && C <= 3 && D <= 3) return R('P', `Partner's ${plain(c)} shows ${m}. With two ${SN[M]} and no four-card minor, pass: a 5-2 fit at the two level is safer than looking for his minor at the three level.`, 'GUIDE.cap-major-pass-two');
    return R('2N', `Partner's ${plain(c)} shows ${m}. Without a fit (${cardsOf(f, M)}), 2NT asks for his minor.`, 'F.wbf-cap-major-ask');
  }
  if (c === '2N') {
    const M = [3, 2].find(s => l[s] >= 6);
    if (M !== undefined && C <= 2 && D <= 2) return R(B(3, M), `Partner's 2NT shows both minors. You have ${NUM[l[M]]} ${SN[M]} and short minors: bid 3${SY[M]}, a one-suiter of your own.`, 'F.wbf-cap-minors-major');
    const m = D > C ? 1 : 0;   // equal: clubs, the cheaper
    if (l[m] >= 4 && p >= 10 && l.some(x => x <= 1)) return R(B(4, m), `Partner's 2NT shows both minors. With ${NUM[l[m]]} ${SN[m]}, a short suit and ${p} HCP, jump to 4${SY[m]}: good support, it invites game.`, 'F.wbf-cap-minors-jump');
    return R(B(3, m), `Partner's 2NT shows both minors. Choose your longer${C === D ? ' (equal: clubs)' : ''}: 3${SY[m]}, to play.`, 'F.wbf-cap-minors-pref');
  }
  return AP('');
}
// The Cappelletti bidder's second call, after partner's answer a.
function capRebid(h, c, a) {
  const p = hcp(h), l = L(h), k = losers(h), max = capMax(h), mx = `${p} HCP and ${k} losers`;
  if (c === '2C') {
    const s = [3, 2, 1, 0].find(u => l[u] >= 6);
    if (s === undefined) return AP('');
    if (a === '2D') {
      if (s === 1) return R('P', `Partner relayed 2♦, and your suit is diamonds: pass.`, 'F.wbf-cap-2c-rebid');
      const b = s === 0 ? '3C' : B(2, s);
      return R(b, `Partner relayed 2♦: now show your long suit, ${plain(b)}.`, 'F.wbf-cap-2c-rebid');
    }
    if (a === 'XX') {
      if (s === 0) return R('P', `Partner's redouble shows 7+ and support for every suit. Your suit is clubs: pass and play 2♣ redoubled.`, 'GUIDE.cap-2c-xx-rebid');
      return R(B(2, s), `Partner's redouble shows 7+ and support for every suit. Show your suit: 2${SY[s]}.`, 'GUIDE.cap-2c-xx-rebid');
    }
    if (a === '2N') {
      const g = s >= 2 ? B(4, s) : '3N';
      return max ? R(g, `Partner's 2NT shows 11+ and support for every suit, and invites game. A maximum (${mx}): bid game, ${plain(g)}.`, 'F.wbf-cap-2c-2nt-answer')
        : R(B(3, s), `Partner's 2NT invites game. A minimum (${mx}): show your suit at the three level, 3${SY[s]}.`, 'F.wbf-cap-2c-2nt-answer');
    }
    return AP("Partner's bid is to play.");
  }
  if (c === '2D') {
    if (a === '2N') { const m = l[1] > l[0] ? 1 : 0; return R(B(3, m), `Partner's 2NT asks for your better minor: 3${SY[m]}${l[0] === l[1] ? ' (equal: clubs)' : ''}.`, 'F.wbf-cap-2d-2nt-answer'); }
    if (/^3[HS]$/.test(a)) {
      const M = ST.indexOf(a[1]);
      return max ? R(B(4, M), `Partner invites with four+ ${SN[M]}. A maximum (${mx}): accept, 4${SY[M]}.`, 'F.wbf-cap-2d-invite-answer')
        : R('P', `Partner invites with four+ ${SN[M]}. A minimum (${mx}): pass.`, 'F.wbf-cap-2d-invite-answer');
    }
    if (a === '2H' || a === '2S') return prefRebid(h, a, `Partner's ${plain(a)} is a preference: your 2♦ asked him to choose a major, so he had to bid even with nothing (with four and 9+ he jumps instead). The page stops there.`, 'GUIDE.cap-pref-rebid');
    return AP("Partner chose the contract.");
  }
  if (c === '2H' || c === '2S') {
    const M = ST.indexOf(c[1]);
    if (a === '2N') { const m = l[1] >= 4 && l[1] >= l[0] ? 1 : 0; return R(B(3, m), `Partner's 2NT asks for your minor: 3${SY[m]}.`, 'F.wbf-cap-major-ask-answer'); }
    if (a === B(3, M)) return k <= 5 ? R(B(4, M), `Partner's raise shows a fit and 8-9. With only ${k} losers, game is on: 4${SY[M]}.`, 'GUIDE.cap-major-raise-answer')
      : R('P', `Partner's raise shows a fit and 8-9: it is not an invitation. With ${k} losers, pass.`, 'GUIDE.cap-major-raise-answer');
    return AP("Partner chose the contract.");
  }
  if (c === '2N' && /^4[CD]$/.test(a)) {
    const m = ST.indexOf(a[1]);
    return max ? R(B(5, m), `Partner's jump to 4${SY[m]} shows good support and invites game. A maximum (${mx}): accept, 5${SY[m]}.`, 'F.wbf-cap-minors-jump-answer')
      : R('P', `Partner's jump to 4${SY[m]} invites game. A minimum (${mx}): pass.`, 'F.wbf-cap-minors-jump-answer');
  }
  if (c === '2N' && /^3[CD]$/.test(a)) return prefRebid(h, a, `Partner's ${plain(a)} is a preference: your 2NT asked him to choose a minor, so he had to bid even with nothing. The page stops there.`, 'GUIDE.cap-pref-rebid');
  return AP("Partner chose the contract.");
}
// Advancer's second call.
function capAdvance2(h, c, a, r) {
  const p = hcp(h), l = L(h);
  if (c === '2C' && a === '2D') {
    const s = ST.indexOf(r[1]);
    if (s >= 2 && l[s] >= 3 && p >= 12) return R(B(4, s), `Partner's suit is ${SN[s]} (six or more). With ${l[s]} of them and ${p} HCP, bid game: 4${SY[s]}.`, 'GUIDE.cap-2c-relay-next');
    return R('P', `Partner's suit is ${SN[s]}, and his 2♣ promised no more than 15. With ${p} HCP${s >= 2 ? ` and ${cardsOf(l[s], s)}` : ''}, pass.`, 'GUIDE.cap-2c-relay-next');
  }
  if ((c === '2H' || c === '2S') && a === '2N' && /^3[CD]$/.test(r)) {
    const M = ST.indexOf(c[1]), m = ST.indexOf(r[1]);
    if (l[M] >= 3) return R(B(3, M), `Partner's minor is ${SN[m]}. Now raise ${SN[M]}: after 2NT, this shows a good fit and 10-12, and invites game.`, 'F.wbf-cap-major-invite');
    if (l[M] === 2 && l[m] <= 2) return R(B(3, M), `Partner's minor is ${SN[m]}, where you have ${cardsOf(l[m], m)}. Go back to his five-card major: 3${SY[M]}.`, 'GUIDE.cap-after-minor');
    return R('P', `Partner's minor is ${SN[m]}. With ${cardsOf(l[m], m)}, play there: pass.`, 'GUIDE.cap-after-minor');
  }
  // Your preference, and partner invited one level higher (prefRebid).
  if (((c === '2D' && /^2[HS]$/.test(a)) || (c === '2N' && /^3[CD]$/.test(a))) && r === B(+a[0] + 1, ST.indexOf(a[1]))) return prefInviteAnswer(h, r, 'GUIDE.cap-pref-invite-answer');
  return AP('Partner chose the contract.');
}
// The Cappelletti bidder's third call: answering the invitation after 2♥/2♠ – 2NT – 3m – 3M.
function capRebid2(h, ours) {
  const [c, a, , a2] = ours, p = hcp(h), k = losers(h);
  if ((c === '2H' || c === '2S') && a === '2N' && a2 === B(3, ST.indexOf(c[1]))) {
    const M = ST.indexOf(c[1]);
    return capMax(h) ? R(B(4, M), `Partner's raise after 2NT shows a good fit and 10-12, inviting game. A maximum (${p} HCP and ${k} losers): accept, 4${SY[M]}.`, 'F.wbf-cap-major-invite-answer')
      : R('P', `Partner invites game. A minimum (${p} HCP and ${k} losers): pass.`, 'F.wbf-cap-major-invite-answer');
  }
  return AP('The auction is over for your side.');
}

// ---------- F: raising partner's 1♥/1♠ after their double or overcall ----------
// opp is RHO's call: 'X' (takeout double) or their natural overcall.
//   4M = weak (0-6) with 5+ trumps · 3M = weak (2-6) with 4+ · 2M = 6-9 with 3+
//   over X: XX = 10+ (with a fit, support next time); Jordan option: 2NT = 3+ trumps, 10+
//   over an overcall: cue bid of their suit = 3+ trumps, 10+ (a limit raise or better)
// Without a fit over an overcall the negative double rules apply (negDbl); returns null there.
function intRaise(h, M, opp) {
  const p = hcp(h), l = L(h), t = l[M], dbl = opp === 'X', y = dbl ? -1 : ST.indexOf(opp[1]);
  const what = dbl ? `RHO doubled partner's 1${SY[M]}` : `RHO overcalled ${plain(opp)}`;
  const low = B(dbl ? 2 : cheapest(M, opp), M);   // the cheapest raise
  if (t >= 5 && p <= 6) return R(B(4, M), `${what}. With ${t} trumps and only ${p} HCP, jump to game: 4${SY[M]}, pre-emptive (5+ trumps, weak). It takes their room away; partner passes.`, 'F.int-raise-4');
  if (t >= 4 && p >= 2 && p <= 6) return R(B(3, M), `${what}. With ${t} trumps and only ${p} HCP: 3${SY[M]}, pre-emptive (4+ trumps, weak).${+low[0] === 3 ? ` (2${SY[M]} isn't available, so 3${SY[M]} is also the competitive raise.)` : ''}`, 'F.int-raise-3');
  if (t >= 3 && p >= 10) {
    if (dbl && SYS.jordan) return R('2N', `${what}. With ${t} trumps and ${p} HCP: 2NT, Jordan, a limit raise or better (3+ trumps, 10+). Partner bids 3${SY[M]} with a minimum, or game.`, 'F.jordan');
    if (dbl) return R('XX', `${what}. With ${p} HCP (10+): redouble first, then support ${SN[M]}. ${t}-card support and 10+ shows a limit raise or better.`, 'F.int-redouble');
    const cue = B(cheapest(y, opp), y);
    return R(cue, `${what}. With ${t} trumps and ${p} HCP: cue-bid their suit, ${plain(cue)}, a limit raise or better (3+ trumps, 10+). Partner bids ${SN[M]} with a minimum, or game.`, 'F.int-cue');
  }
  if (t >= 3 && p >= 6) return R(low, `${what}. With ${t} trumps and ${p} HCP (6-9): raise to ${plain(low)}.`, 'F.int-raise');
  if (t >= 3) return R('P', `${what}. ${t} trumps but only ${p} HCP: too weak to raise (${t >= 4 ? '3' : '2'}${SY[M]} needs ${t >= 4 ? '2' : '6'}+). Pass.`, 'F.int-pass');
  if (!dbl) return null;
  // No fit, over their double.
  if (p >= 10) return R('XX', `${what}. No fit, but ${p} HCP (10+): redouble. We have the balance of the points; you can double their escape.`, 'F.int-redouble');
  if (p <= 5) return R('P', `${what}. Only ${p} HCP and ${cardsOf(t, M)}: pass.`, 'GUIDE.int-x-nofit');
  const five = [3, 2, 1, 0].filter(s => s !== M && l[s] >= 5 && cheapest(s, B(1, M)) <= 2).sort((a, b) => l[b] - l[a] || b - a)[0];
  if (five !== undefined) { const b = B(cheapest(five, B(1, M)), five); return R(b, `${what}. No fit, ${p} HCP and ${NUM[l[five]]} ${SN[five]}: bid them, ${plain(b)} (6-9, not forcing).`, 'GUIDE.int-x-nofit'); }
  if (M === 2 && l[3] >= 4) return R('1S', `${what}. No fit, ${p} HCP and four spades: 1♠.`, 'GUIDE.int-x-nofit');
  return R('1N', `${what}. No fit and ${p} HCP (6-9): 1NT.`, 'GUIDE.int-x-nofit');
}
// The responder's first call r over their opp is one of the raises above (2M/3M/4M/XX/cue/2NT)?
const intKind = (M, opp, r) => r === B(4, M) ? '4' : r === 'XX' && opp === 'X' ? 'XX' : r === '2N' && opp === 'X' && SYS.jordan ? 'J'
  : opp !== 'X' && /^\d[CDHS]$/.test(r) && r[1] === opp[1] ? 'cue' : r === B(3, M) ? '3' : r === B(2, M) ? '2' : null;
// Opener's next call after partner's raise (the opponents passed). Trainer guide except Jordan and the cue bid.
function intOpener(h, M, opp, r) {
  const p = hcp(h), k = losers(h), kind = intKind(M, opp, r), comp = +r[0] === 3 && opp !== 'X' && bv(B(2, M)) < bv(opp);
  if (kind === '4') return R('P', `Partner's 4${SY[M]} is pre-emptive: pass.`, 'GUIDE.int-raise-answer');
  if (kind === '3' && !comp) return preemptAnswer(h, M, `Partner's 3${SY[M]} over their ${opp === 'X' ? 'double' : 'overcall'} is pre-emptive (4+ trumps, weak)`, 'GUIDE.int-raise-answer');
  if (kind === '2' || kind === '3') {
    const t = 24 - (k + 9);
    if (t >= 10 || p >= 19) return R(B(4, M), `Partner's ${plain(r)} is a competitive raise (6-9, about 9 losers). ${t >= 10 ? `Your ${k} losers: 24 − (${k} + 9) = ${t} tricks` : `With ${p} HCP`}: bid game, 4${SY[M]}.`, 'GUIDE.int-raise-answer');
    return R('P', `Partner's ${plain(r)} is a competitive raise (6-9). Your ${k} losers: 24 − (${k} + 9) = ${t} tricks, not enough for game. Pass: there are no game tries in competition.`, 'GUIDE.int-raise-answer');
  }
  if (kind === 'J' || kind === 'cue') {
    const id = kind === 'J' ? 'F.jordan-answer' : 'F.int-cue-answer', what = kind === 'J' ? "Partner's 2NT (Jordan)" : `Partner's cue bid, ${plain(r)},`;
    const min = B(cheapest(M, r), M);
    if (p >= 15 || k <= 6) return R(B(4, M), `${what} shows 3+ trumps and 10+. With ${p >= 15 ? `${p} HCP (15+)` : `${k} losers (24 − (${k} + 8) = ${16 - k} tricks)`}, bid game: 4${SY[M]}.`, id);
    return R(min, `${what} shows 3+ trumps and 10+. With a minimum (${p} HCP, ${k} losers), sign off in ${plain(min)}: partner goes on with 13+.`, id);
  }
  return null;
}
// Responder's second call: after his Jordan 2NT or cue bid, opener signed off below game.
function intResp2(h, M, opp, r, x) {
  const p = hcp(h), k = losers(h), kind = intKind(M, opp, r);
  if (kind !== 'J' && kind !== 'cue') return null;
  const id = kind === 'J' ? 'F.jordan-continue' : 'F.int-cue-continue';
  if (x === 'P' || /^(4[HS]|3N|[567].)$/.test(x)) return R('P', `Opener chose the contract: pass.`, id);
  if (p >= 13 || 24 - (k + 7) >= 10) return R(B(4, M), `Opener's ${plain(x)} shows a minimum. With ${p >= 13 ? `${p} HCP (13+)` : `${k} losers (opener about 7: 24 − ${k + 7} = ${17 - k} tricks)`}, bid game anyway: 4${SY[M]}.`, id);
  return R('P', `Opener's ${plain(x)} shows a minimum. With ${p} (10-12), pass: your limit raise has been turned down.`, id);
}
// After 1M – (X) – XX – (they run to y) – P – (P): the redoubler held a fit (3+ trumps, 10+).
// Without 4+ of their suit to double, he now supports: 3M = 10-12, 4M = 13+. Opener answers 3M.
// Everything else after the run is chart F/H (penaltyFollow).
function xxRunSupport(h, M, run) {
  const p = hcp(h), b = B(p >= 13 ? 4 : 3, M);
  return R(b, `They ran to ${plain(run)}. You redoubled with 10+ and you have ${L(h)[M]} ${SN[M]}: now show the fit, ${plain(b)} (${p >= 13 ? 'game, 13+' : 'a limit raise, 10-12'}).`, 'GUIDE.xx-run-support');
}
function xxRunAnswer(h, M) {
  const p = hcp(h), k = losers(h);
  return p >= 14 || k <= 6 ? R(B(4, M), `Partner's 3${SY[M]} after his redouble is a limit raise (10-12). With ${p} HCP and ${k} losers, accept: 4${SY[M]}.`, 'GUIDE.xx-run-answer')
    : R('P', `Partner's 3${SY[M]} after his redouble is a limit raise (10-12). With a minimum (${p} HCP, ${k} losers), pass.`, 'GUIDE.xx-run-answer');
}

// ---------- After the first call over the opponents: bidding on to the end ----------
// The chart covers only the first call in a contested auction. Drills bid every hand to the
// end, so these trainer guides (labelled as such in the app) carry on: conventional answers
// (Cappelletti, Michaels, Unusual 2NT, the advance cue bid), then a natural layer that
// raises a fit to the level the losers say, and otherwise stops. Used only while CONT is on
// (drills that bid on after the opponents' calls); the opponents pass after their given calls.
let CONT = false;
function contCall(st, h) {
  const { tagged, seat, partner } = st, us = x => x.by === seat || x.by === partner;
  const p = hcp(h), l = L(h), k = losers(h);
  const ob = tagged.filter(x => us(x) && x.call !== 'P'), tb = tagged.filter(x => !us(x) && x.call !== 'P');
  const mine = ob.filter(x => x.by === seat), his = ob.filter(x => x.by === partner);
  const nat = c => /^[1-7][CDHS]$/.test(c), sOf = c => ST.indexOf(c[1]);
  const theirSuits = tb.filter(x => nat(x.call)).map(x => sOf(x.call)), x0 = theirSuits[0];
  const lastOurs = ob[ob.length - 1], lastBid = tagged.filter(x => x.call !== 'P').slice(-1)[0];
  const G = (b, why, id) => R(b, why, id || 'GUIDE.comp-continue');
  const pass = why => G('P', why);
  if (!ob.length) return pass('Your side has not bid, and nothing has changed: pass.');
  if (lastBid && !us(lastBid)) return pass('The opponents have the last bid, and you have nothing more to add: pass.');
  const gameIn = s => s >= 2 ? B(4, s) : B(5, s), isGame = c => /^(3N|4[HS]|5[CD]|[67].)$/.test(c);
  if (isGame(lastOurs.call) && lastOurs.by === partner) return pass(`Partner's ${plain(lastOurs.call)} is game: pass.`);
  if (lastOurs.by === seat) return pass('Partner passed your bid: the auction is over for your side.');
  const first = ob[0], firstIdx = tagged.indexOf(first), overTheir = tagged[firstIdx - 1];
  const iFirst = first.by === seat;

  // Our 1♥/1♠, their double or overcall, partner's raise (2M/3M/4M, XX, a cue bid, Jordan 2NT).
  const after = tagged.slice(firstIdx);
  if (!SYS.acol && /^1[HS]$/.test(first.call) && tagged.slice(0, firstIdx).every(x => x.call === 'P') && after[1] && !us(after[1])
    && tb.length === 1 && tb[0] === after[1] && (after[1].call === 'X' || /^[12][CDHS]$/.test(after[1].call)) && his.length + mine.length >= 2) {
    const M = sOf(first.call), opp = after[1].call, resp = ob[1];
    if (resp && resp === after[2] && resp.by !== first.by && intKind(M, opp, resp.call)) {
      const r = resp.call;
      if (iFirst && mine.length === 1 && his.length === 1) { const c = intOpener(h, M, opp, r); if (c) return c; }
      if (!iFirst && mine.length === 1 && his.length === 2 && his[1] === ob[2]) { const c = intResp2(h, M, opp, r, his[1].call); if (c) return c; }
      if (['J', 'cue', 'XX', '2', '3', '4'].includes(intKind(M, opp, r))) return pass('Your side has reached its contract: pass.');
    }
  }

  // Landy (option): our first bid directly over their 1NT.
  if ((SYS.landy || SYS.multiLandy) && !SYS.acol && tb[0] && tb[0].call === '1N' && overTheir === tb[0]) {
    const r = landyCall(h, tagged.slice(firstIdx).filter(us).map(x => x.call));
    if (isCall(r)) return r;
    return pass('The auction is over for your side.');
  }
  // Cappelletti (strong NT system): our first bid directly over their 1NT. Answers follow the WBF Youth page.
  if (!SYS.acol && tb[0] && tb[0].call === '1N' && overTheir === tb[0] && /^(2[CDHS]|2N|X)$/.test(first.call)) {
    const r = capCall(h, tagged.slice(firstIdx).filter(us).map(x => x.call), false);
    if (isCall(r)) return r;
    return pass('The auction is over for your side.');
  }
  // Michaels cue bid or Unusual 2NT (strong NT system): our first bid directly over their 1-suit opening.
  if (!SYS.acol && x0 !== undefined && overTheir === tb[0] && /^1[CDHS]$/.test(tb[0].call) && (first.call === B(2, x0) || first.call === '2N')) {
    const mich = first.call !== '2N', after = ob.slice(1);
    const pair = mich ? (x0 <= 1 ? [2, 3] : [x0 === 2 ? 3 : 2]) : [0, 1, 2, 3].filter(s => s !== x0).slice(0, 2);
    if (!iFirst && after.length === 0) {
      if (mich && x0 >= 2) {
        const om = pair[0];
        if (l[om] >= 3) { const b = l[om] >= 4 && p >= 11 ? B(4, om) : B(cheapest(om, first.call), om); return G(b, `Partner's Michaels ${plain(first.call)} shows five ${SN[om]} and a five-card minor. With ${l[om]} ${SN[om]}: ${plain(b)}.`, 'GUIDE.comp-relay'); }
        return G('2N', `Partner's Michaels shows ${SN[om]} and a minor. With only ${cardsOf(l[om], om)}, ask for the minor: 2NT.`, 'GUIDE.comp-relay');
      }
      const s = pair.slice().sort((a, b) => l[b] - l[a] || b - a)[0], g = l[s] >= 4 && p >= 11;
      const b = g ? gameIn(s) : B(cheapest(s, first.call), s);
      return G(b, `Partner's ${mich ? 'Michaels' : 'Unusual 2NT'} shows five ${SN[pair[0]]} and five ${SN[pair[1]]}. Choose your longer: ${plain(b)}${g ? ` (with ${l[s]} and ${p} HCP, game)` : ''}.`, 'GUIDE.comp-relay');
    }
    if (iFirst && after.length === 1 && after[0].call === '2N' && mich) { const m = l[1] >= 5 ? 1 : 0; return G(B(3, m), `Partner's 2NT asks for your minor: 3${SY[m]}.`, 'GUIDE.comp-relay'); }
    if (iFirst && after.length === 1 && nat(after[0].call)) {
      const a = after[0].call, s = sOf(a);
      if (isGame(a) || +a[0] > cheapest(s, first.call)) return pass(`Partner chose ${SN[s]} with a jump to ${plain(a)}. That's where you play: pass.`);
      return prefRebid(h, a, `Partner's ${plain(a)} was forced: your ${mich ? 'Michaels' : 'Unusual 2NT'} asked him to choose one of your suits, so he had to bid even with nothing (with four and 11+ he bids game).`, 'GUIDE.comp-relay');
    }
    // My forced preference, and partner invited one level higher.
    if (!iFirst && after.length === 2 && nat(after[0].call) && +after[0].call[0] === cheapest(sOf(after[0].call), first.call) && after[1].call === B(+after[0].call[0] + 1, sOf(after[0].call))) return prefInviteAnswer(h, after[1].call, 'GUIDE.comp-relay');
  }
  // Our takeout double, then partner's cue bid in their suit (12+, game forcing): describe, then place it.
  if (x0 !== undefined && his.length && his[his.length - 1].call[1] === ST[x0] && nat(his[his.length - 1].call) && mine.length && mine[0].call === 'X') {
    return cueAnswer(h, x0, tagged.map(t => t.call));
  }
  // Advancer showed a five-card major after our cue-bid answer: raise with three, else 3NT / 4M.
  if (x0 !== undefined && mine.length === 2 && mine[0].call === 'X' && his.length === 2 && his[0].call[1] === ST[x0] && nat(his[0].call)
    && /^[23][HS]$/.test(his[1].call) && his[1].call[1] !== mine[1].call[1]) return cueRaise(h, x0, his[1].call);
  if (x0 !== undefined && mine.length >= 1 && mine[mine.length - 1].call[1] === ST[x0] && nat(mine[mine.length - 1].call) && his.length && his[0].call === 'X') {
    const ans = his[his.length - 1].call, r = cuePlace(h, x0, ans);
    if (isCall(r)) return r;
  }

  // ---- The natural layer ----
  // What partner has shown: minimum points, from his first action.
  const pf = his[0], pfIdx = pf ? tagged.indexOf(pf) : -1;
  const opened = pf && tagged.slice(0, pfIdx).every(t => t.call === 'P');
  const iOpened = mine.length && tagged.slice(0, tagged.indexOf(mine[0])).every(t => t.call === 'P');
  const jumped = c => { if (!nat(c.call)) return false; const before = tagged.slice(0, tagged.indexOf(c)).filter(t => /^\d/.test(t.call)).slice(-1)[0]; return !!before && +c.call[0] > cheapest(sOf(c.call), before.call); };
  const mySuits = mine.filter(x => nat(x.call) && !theirSuits.includes(sOf(x.call))).map(x => sOf(x.call));
  const iBefore = pf && mine.some(m => tagged.indexOf(m) < pfIdx);
  let pMin = 6;
  if (!pf) pMin = 0;
  else if (opened) pMin = 12;
  else if (iOpened) pMin = pf.call === '2N' || jumped(pf) ? 10 : /^2[CDHS]$/.test(pf.call) && sOf(pf.call) !== mySuits[0] ? 9 : 6;   // a response to my opening
  else if (pf.call === 'X') pMin = iBefore ? 6 : 12;                       // negative double / takeout double
  else if (pf.call === '1N') pMin = iBefore ? 6 : SYS.acol ? 16 : 15;      // advance / 1NT overcall
  else if (nat(pf.call) && pf.call[1] === ST[x0]) pMin = 12;              // the advance cue bid
  else if (nat(pf.call) && !iBefore) pMin = jumped(pf) ? (SYS.acol ? 13 : 6) : 8;   // overcall (Acol jump = strong)
  else pMin = jumped(pf) ? 9 : 6;                                          // advancing my double or overcall
  his.slice(1).forEach(x => { if (jumped(x) && /^[34]/.test(x.call)) pMin = Math.max(pMin, 9); });
  const pl = pMin >= 12 ? 7 : pMin >= 9 ? 8 : 9;
  const hisNat = his.filter(x => nat(x.call) && !theirSuits.includes(sOf(x.call)));
  const hisSuits = hisNat.map(x => sOf(x.call)), lastHis = his[his.length - 1];
  const cur = (tagged.filter(x => /^\d/.test(x.call)).slice(-1)[0] || {}).call || '1C';
  const allStopped = theirSuits.every(s => stop(h, s));
  // Raise a fit to the level the losers say (game at most).
  const raise = (s, why) => {
    const t = 24 - k - pl, need = s >= 2 ? 10 : 11;
    if (s < 2 && t >= 9 && t < 11 && allStopped && p + pMin >= 25 && bv('3N') > bv(cur)) return G('3N', `${why} With ${p} HCP opposite partner's ${pMin}+ and the opponents' suit stopped, 3NT: nine tricks rather than eleven.`);
    if (t >= need && bv(gameIn(s)) > bv(cur)) return G(gameIn(s), `${why} Your ${k} losers and partner's about ${pl}: 24 − ${k + pl} = ${t} tricks, enough for game: ${plain(gameIn(s))}.`);
    const lv = Math.min(t - 6, s >= 2 ? 3 : 4), b = B(Math.max(lv, cheapest(s, cur)), s);
    if (bv(b) > bv(cur) && +b[0] <= lv) return G(b, `${why} Your ${k} losers and partner's about ${pl}: 24 − ${k + pl} = ${t} tricks, so compete to ${plain(b)}.`);
    return pass(`${why} Your ${k} losers and partner's about ${pl}: 24 − ${k + pl} = ${t} tricks, not enough to bid higher: pass.`);
  };
  // Partner doubled after my opening (negative double): rebid.
  if (lastHis.call === 'X' && mine.length && tagged.indexOf(mine[0]) < tagged.indexOf(lastHis)) {
    const o = mySuits[0], v = theirSuits[theirSuits.length - 1], um = [2, 3].filter(s => s !== o && s !== v && l[s] >= 4).sort((a, b) => l[b] - l[a] || a - b)[0];
    if (um !== undefined) { const lv0 = cheapest(um, cur), lv = Math.min(4, lv0 + (p >= 17 ? 2 : p >= 15 ? 1 : 0)); return G(B(lv, um), `Partner's double shows the unbid major. You have four ${SN[um]}: ${plain(B(lv, um))}${lv > lv0 ? ` (a jump with ${p} HCP)` : ''}.`); }
    if (o !== undefined && l[o] >= 6) return G(B(cheapest(o, cur), o), `Partner's double shows the unbid suits. With ${NUM[l[o]]} ${SN[o]}, rebid them: ${plain(B(cheapest(o, cur), o))}.`);
    if (v !== undefined && stop(h, v)) { const nt = p >= 18 ? '3N' : bv('1N') > bv(cur) ? '1N' : '2N'; return G(nt, `Partner's double shows the unbid suits. With a ${SN[v].replace(/s$/, '')} stopper, ${plain(nt)}.`); }
    const s = [0, 1, 2, 3].filter(u => u !== v && u !== o && l[u] >= 3).sort((a, b) => l[b] - l[a])[0];
    if (s !== undefined) return G(B(cheapest(s, cur), s), `Partner's double shows the unbid suits: bid your best, ${plain(B(cheapest(s, cur), s))}.`);
    return o !== undefined ? G(B(cheapest(o, cur), o), `Partner's double: with nothing better, rebid your suit.`) : pass(`Nothing more to show: pass.`);
  }
  // A fit: a suit we have both bid, or partner's suit where I hold three or more.
  const both = mySuits.find(s => hisSuits.includes(s));
  if (both !== undefined) return raise(both, `You and partner have both bid ${SN[both]}: a fit.`);
  const ps = hisSuits[hisSuits.length - 1];
  if (ps !== undefined && lastHis.call === hisNat[hisNat.length - 1].call) {
    const need = hisNat.filter(x => sOf(x.call) === ps).length > 1 || (pMin === 8 && +lastHis.call[0] === 2 && x0 !== undefined && ps < x0) ? 2 : 3;
    if (l[ps] >= need) return raise(ps, `Partner's ${plain(lastHis.call)}: with ${l[ps]} ${SN[ps]} you have a fit.`);
  }
  if (lastHis.call === '1N' || lastHis.call === '2N') {
    const six = [3, 2].find(s => l[s] >= 6 && !theirSuits.includes(s));   // never their suit
    if (p + pMin >= 25) return G(six !== undefined ? B(4, six) : '3N', `Partner's ${plain(lastHis.call)} shows ${pMin}+. With ${p} that's game: ${six !== undefined ? plain(B(4, six)) : '3NT'}.`);
    return pass(`Partner's ${plain(lastHis.call)} shows ${pMin}+. With ${p}, there's no game: pass.`);
  }
  if (p + pMin >= 25 && allStopped && bv('3N') > bv(cur) && l.every(n => n >= 2)) return G('3N', `No fit has turned up, but ${p} HCP opposite partner's ${pMin}+ is enough for game, and you have the opponents' suit stopped: 3NT.`);
  return pass(`No fit has turned up and there's no game in sight: pass.`);
}

// ---------- Lebensohl (option): they overcall our 1NT at the 2-level ----------
// ours = our side's calls so far (opener's 1NT first); y = their suit. Double = penalty.
// Responder: 2-level suit = to play; 2NT = relay to 3♣ (a weak hand with a lower suit, or the slow
// route to show a stopper); 3-level suit = game forcing; cue bid = Stayman; 3NT direct = no stopper.
function lebCall(h, ours, y) {
  const p = hcp(h), l = L(h), n = ours.length, Y = SN[y], held = stop(h, y);
  const r1 = ours[1], o2 = ours[2], r2 = ours[3], cue3 = B(3, y);
  const maj4 = [3, 2].find(M => M !== y && l[M] === 4), five = [3, 2, 1, 0].filter(s => s !== y && l[s] >= 5).sort((a, b) => l[b] - l[a])[0];
  if (n === 1) {   // responder's first call
    if (p >= 8 && l[y] >= 4 && h[y].filter(c => c >= 10).length >= 2 && !(five >= 2)) return R('X', `They overcalled 2${SY[y]}, and you have ${l[y]} good ${Y} with ${p} HCP: double for penalties.`, 'F.leb-double');
    if (p <= 9) {
      if (five !== undefined && five > y) return R(B(2, five), `Weak (${p}) with ${NUM[l[five]]} ${SN[five]}: bid 2${SY[five]}. A two-level suit is to play.`, 'F.leb-weak');
      if (five !== undefined && l[five] >= 6) return R('2N', `Weak (${p}) with six ${SN[five]}, a suit below theirs: Lebensohl 2NT. Opener must bid 3♣; you ${five === 0 ? 'pass' : `bid 3${SY[five]}`} to play.`, 'F.leb-relay');
      return R('P', `${p} HCP and no long suit to show over their 2${SY[y]}: pass.`, 'F.leb-pass');
    }
    if (five >= 2 && five !== y) return R(B(3, five), `Game values (${p}) and ${NUM[l[five]]} ${SN[five]}: 3${SY[five]}, game forcing. (A two-level bid would be weak.)`, 'F.leb-forcing');
    if (maj4 !== undefined) return held ? R('2N', `Game values with four ${SN[maj4]}, and you hold ${Y}: 2NT first (opener bids 3♣), then cue-bid 3${SY[y]}. Slow shows a stopper.`, 'F.leb-relay')
      : R(cue3, `Game values with four ${SN[maj4]}, but no ${Y.replace(/s$/, '')} stopper: cue-bid 3${SY[y]} at once (Stayman). Fast denies a stopper.`, 'F.leb-stayman');
    if (five !== undefined && l[five] >= 6) return R(B(3, five), `Game values and six ${SN[five]}: 3${SY[five]}, game forcing.`, 'F.leb-forcing');
    return held ? R('2N', `Game values (${p}), no major, and you hold ${Y}: 2NT first, then 3NT. Slow shows a stopper.`, 'F.leb-relay')
      : R('3N', `Game values (${p}), no major, but no ${Y.replace(/s$/, '')} stopper: 3NT at once. Fast denies a stopper, so opener pulls without one.`, 'F.leb-3nt');
  }
  if (n === 2) {   // opener's second call
    if (r1 === 'P' || r1 === 'X' || /^2[CDHS]$/.test(r1)) return AP(r1 === 'X' ? 'Partner doubled for penalties: leave it in.' : 'Partner signed off.');
    if (r1 === '2N') return R('3C', `Partner's 2NT is Lebensohl: you must bid 3♣.`, 'F.leb-relay-answer');
    if (r1 === cue3) {
      const M = [2, 3].find(s => s !== y && l[s] >= 4);
      if (M !== undefined) { const b = B(cheapest(M, r1), M); return R(b, `Partner's 3${SY[y]} is Stayman with no stopper. You have four ${SN[M]}: ${plain(b)}.`, 'F.leb-opener'); }
      if (held) return R('3N', `Partner's cue bid is Stayman with no stopper. No four-card major, but you hold ${Y}: 3NT.`, 'F.leb-opener');
      const m = l[0] >= l[1] ? 0 : 1;
      return R(B(4, m), `Partner's cue bid is Stayman without a stopper, and you have no major and no ${Y.replace(/s$/, '')} stopper either: 4${SY[m]}, your longer minor.`, 'F.leb-opener');
    }
    if (r1 === '3N') { if (held) return R('P', `Partner's direct 3NT denies a ${Y.replace(/s$/, '')} stopper. You hold one: pass.`, 'F.leb-opener'); const m = l[0] >= l[1] ? 0 : 1; return R(B(4, m), `Partner's direct 3NT denies a ${Y.replace(/s$/, '')} stopper, and you have none either: pull to 4${SY[m]}.`, 'F.leb-opener'); }
    if (/^3[CDHS]$/.test(r1)) {
      const s = ST.indexOf(r1[1]);
      if (s >= 2 && l[s] >= 3) return R(B(4, s), `Partner's ${plain(r1)} is game forcing with five+. With ${l[s]}: 4${SY[s]}.`, 'F.leb-opener');
      if (held) return R('3N', `Partner's ${plain(r1)} is game forcing. No fit, but you hold ${Y}: 3NT.`, 'F.leb-opener');
      return R(s >= 2 ? B(4, s) : B(5, s), `Partner's ${plain(r1)} is game forcing. No ${Y.replace(/s$/, '')} stopper, so play his suit: ${s >= 2 ? `4${SY[s]}` : `5${SY[s]}`}.`, 'F.leb-opener');
    }
    return AP('Partner chose the contract.');
  }
  if (n === 3) {   // responder's second call
    if (r1 === '2N' && o2 === '3C') {
      if (p <= 9) return five === 0 ? R('P', `You bid 2NT to sign off in clubs: pass 3♣.`, 'F.leb-after-relay') : R(B(3, five), `You bid 2NT to sign off: now 3${SY[five]}, to play.`, 'F.leb-after-relay');
      if (maj4 !== undefined) return R(cue3, `Now the cue bid, 3${SY[y]}: Stayman, and the slow route shows a ${Y.replace(/s$/, '')} stopper.`, 'F.leb-after-relay');
      return R('3N', `Now 3NT: the slow route shows a ${Y.replace(/s$/, '')} stopper.`, 'F.leb-after-relay');
    }
    if (o2 === 'P' || gameBid(o2) || /^[56]/.test(o2)) return AP('Opener chose the contract.');
    if (/^4[CD]$/.test(o2)) return R(B(5, ST.indexOf(o2[1])), `Neither of you holds ${Y}: play the minor game, ${plain(B(5, ST.indexOf(o2[1])))}.`, 'F.leb-after-relay');
    if (/^3[HS]$/.test(o2)) { const M = ST.indexOf(o2[1]); return l[M] >= 4 ? R(B(4, M), `Opener has four ${SN[M]} too: 4${SY[M]}.`, 'F.leb-after-relay') : R('3N', `No fit: 3NT.`, 'F.leb-after-relay'); }
    return AP('Opener chose the contract.');
  }
  if (n === 4) {   // opener's third call
    if (r1 === '2N' && r2 === cue3) { const M = [2, 3].find(s => s !== y && l[s] >= 4); return M !== undefined ? R(B(4, M), `Partner's slow cue bid is Stayman with a ${Y.replace(/s$/, '')} stopper. You have four ${SN[M]}: 4${SY[M]}.`, 'F.leb-opener') : R('3N', `Partner's slow cue bid is Stayman with a stopper. No four-card major: 3NT.`, 'F.leb-opener'); }
    return AP('Partner chose the contract.');
  }
  if (n === 5 && /^4[HS]$/.test(ours[4]) && ours[3] === cue3) return AP('Opener chose the contract.');
  return AP('The auction is over for us.');
}

// ======================================================================
// Optional conventions (switches): defence to pre-empts, defence to their Multi 2♦,
// responsive doubles, unusual vs unusual. Each function returns a call, or undefined
// when its convention has nothing to say (the normal rules then apply).
// ======================================================================
const top3 = (h, s) => h[s].filter(c => c >= 12).length >= 2;       // two of A, K, Q
const goodSuit = (h, s) => h[s].length >= 6 || (h[s].length === 5 && top3(h, s));

// ---------- Defence to their weak twos and three-level pre-empts (option 'defPre') ----------
// ours: our side's calls from our first call over their pre-empt (passes included); y: their suit; lv: 2 or 3.
function preShape(h, y) {   // takeout shape: short in theirs, three+ in each unbid major, no void-ish unbid suit
  const l = L(h);
  return l[y] <= 2 && [2, 3].filter(s => s !== y).every(s => l[s] >= 3) && [0, 1, 2, 3].filter(s => s !== y).every(s => l[s] >= 2);
}
function preOver(h, y, lv) {
  const p = hcp(h), l = L(h), k = losers(h), held = stop(h, y), Y = SN[y], ob = `${lv}${ST[y]}`;
  const suits = [3, 2, 1, 0].filter(s => s !== y && goodSuit(h, s)).sort((a, b) => l[b] - l[a]);
  const lvl = s => cheapest(s, ob);
  if (lv === 2) {
    if (isBal(h) && held && p >= 15 && p <= 18) return R('2N', `${p} HCP balanced with ${Y} stopped: 2NT (15-18), natural.`, 'F.pre-2nt');
    if (isBal(h) && held && p >= 19) return R('3N', `${p} HCP balanced with ${Y} stopped: 3NT.`, 'F.pre-3nt');
  } else if (held && p >= 16 && p <= 21 && (isBal(h) || suits.some(s => s < 2 && l[s] >= 6))) return R('3N', `${p} HCP with ${Y} stopped: 3NT, to play. Over a three-level pre-empt 3NT is natural (16-21).`, 'F.pre-3nt');
  const M = suits.find(s => s >= 2 && l[s] >= 6);
  if (M !== undefined && (p >= 16 || k <= 5)) return R(B(4, M), `${p} HCP, ${k} losers and ${NUM[l[M]]} ${SN[M]}: bid game, 4${SY[M]}.`, 'F.pre-overcall');
  if (preShape(h, y) && (p >= (lv === 2 ? 12 : 13) || (p >= 11 && l[y] <= 1 && lv === 2))) return R('X', `${p} HCP, short in ${Y} and support for the other suits: double for takeout.`, 'F.pre-double');
  const s = suits[0];
  if (s !== undefined && lvl(s) <= 3 && p >= (lvl(s) === 2 ? 10 : 12) && p <= 17) return R(B(lvl(s), s), `${p} HCP with ${l[s] >= 6 ? NUM[l[s]] : 'a good five'} ${SN[s]}: overcall ${plain(B(lvl(s), s))}.`, 'F.pre-overcall');
  if (p >= 17 && l[y] <= 2) return R('X', `${p} HCP: too strong to pass. Double first, then bid again.`, 'F.pre-double');
  return R('P', `${p} HCP and no good action over their ${plain(ob)}: pass. ${l[y] >= 4 ? `With ${l[y]} ${Y} you are happy to defend.` : ''}`.trim(), 'F.pre-pass');
}
// Partner doubled their pre-empt for takeout; RHO passed. Over a 2-level pre-empt we play Lebensohl:
// 2-level = 0-7 · 2NT = relay to 3♣ (weak, suit needs the 3-level) · 3-level new suit = 8-11 · cue = 12+ asks for a major · 3NT/4M = to play.
function preAdvance(h, y, lv) {
  const p = hcp(h), l = L(h), held = stop(h, y), ob = `${lv}${ST[y]}`, Y = SN[y];
  const unb = [0, 1, 2, 3].filter(s => s !== y);
  const best = unb.filter(s => s >= 2 && l[s] >= 4).sort((a, b) => l[b] - l[a] || b - a)[0] ?? unb.slice().sort((a, b) => l[b] - l[a] || b - a)[0];
  if (((l[y] >= 5 && top3(h, y)) || (l[y] >= 4 && h[y].filter(c => c >= 12).length >= 3)) && p >= 8) return R('P', `Partner's double is for takeout, but you hold ${l[y]} good ${Y}: pass, for penalties.`, 'F.pre-advance');
  const maj = unb.filter(s => s >= 2 && l[s] >= 4).sort((a, b) => l[b] - l[a] || b - a);
  if (lv === 3) {
    if (p >= 10) {
      if (maj.length && l[maj[0]] >= 4) return R(B(4, maj[0]), `Partner doubled ${plain(ob)} for takeout. With ${p} HCP and ${l[maj[0]]} ${SN[maj[0]]}: game, 4${SY[maj[0]]}.`, 'F.pre-advance');
      if (held) return R('3N', `Partner doubled for takeout. ${p} HCP with ${Y} stopped: 3NT.`, 'F.pre-advance');
    }
    const b = B(cheapest(best, ob), best);
    return R(b, `Partner doubled ${plain(ob)} for takeout. Bid your best suit${best >= 2 ? ' (a major first)' : ''}: ${plain(b)}.`, 'F.pre-advance');
  }
  // Over a weak two: Lebensohl.
  if (p >= 12) {
    const M5 = maj.find(s => l[s] >= 5);
    if (M5 !== undefined) return R(B(4, M5), `Game values (${p}) and five+ ${SN[M5]}: 4${SY[M5]}.`, 'F.pre-leb-game');
    if (maj.length) return R(B(3, y), `Game values (${p}) and four ${SN[maj[0]]}: cue-bid 3${SY[y]}. It asks partner for a four-card major.`, 'F.pre-leb-game');
    if (held) return R('3N', `Game values (${p}), no four-card major, ${Y} stopped: 3NT.`, 'F.pre-leb-game');
    return R(B(3, y), `Game values (${p}) but no ${Y.replace(/s$/, '')} stopper: cue-bid 3${SY[y]} and let partner choose.`, 'F.pre-leb-game');
  }
  const lvl = cheapest(best, ob);
  if (p >= 8) {
    if (lvl === 2) return R(B(3, best), `Partner doubled for takeout. With ${p} HCP (8-11), jump to 3${SY[best]}: constructive. (2${SY[best]} would be weak.)`, 'F.pre-leb-constructive');
    return R(B(3, best), `Partner doubled for takeout. With ${p} HCP (8-11), bid 3${SY[best]} directly: constructive. (2NT first would be weak.)`, 'F.pre-leb-constructive');
  }
  if (lvl === 2) return R(B(2, best), `Partner doubled for takeout. With ${p} HCP (0-7), bid your best suit at the two-level: 2${SY[best]}.`, 'F.pre-leb-weak');
  return R('2N', `Partner doubled for takeout. With ${p} HCP (0-7) your suit, ${SN[best]}, needs the three-level: 2NT (Lebensohl) first. Partner bids 3♣; you pass or bid 3${SY[best]}.`, 'F.pre-leb-weak');
}
function preCall(h, ours, y, lv) {
  const p = hcp(h), l = L(h), n = ours.length, c = ours[0], a = ours[1], ob = `${lv}${ST[y]}`;
  if (n === 0) return preOver(h, y, lv);
  if (n === 1) {
    if (c === 'X') return preAdvance(h, y, lv);
    if (c === 'P') return AP('');
    if (/^[234][CDHS]$/.test(c) && c[1] !== ST[y]) {   // partner overcalled
      const s = ST.indexOf(c[1]);
      if (s >= 2 && l[s] >= 3 && +c[0] <= 3 && p >= 11) return R(B(4, s), `Partner's ${plain(c)} overcall shows a good suit. With ${l[s]} ${SN[s]} and ${p} HCP: game, 4${SY[s]}.`, 'F.pre-advance');
      return R('P', `Partner's ${plain(c)} is to play: pass.`, 'F.pre-advance');
    }
    if (c === '2N' && p >= 8) return R('3N', `Partner's 2NT shows 15-18 balanced. With ${p}: 3NT.`, 'F.pre-advance');
    return R('P', `Partner chose the contract: pass.`, 'F.pre-advance');
  }
  if (n === 2) {   // doubler's rebid
    if (c !== 'X') return AP('Partner chose the contract.');
    if (a === '2N' && lv === 2) return R('3C', `Partner's 2NT is Lebensohl: bid 3♣, as asked.`, 'F.pre-leb-answer');
    if (a === B(3, y)) {
      const M = [3, 2].filter(s => s !== y && l[s] >= 4)[0];
      if (M !== undefined) return R(B(cheapest(M, a) === 3 ? 3 : 4, M), `Partner's cue bid asks for a four-card major: ${plain(B(cheapest(M, a), M))}.`, 'F.pre-leb-answer');
      if (stop(h, y)) return R('3N', `Partner's cue bid asks. No four-card major, ${SN[y]} stopped: 3NT.`, 'F.pre-leb-answer');
      const m = l[1] > l[0] ? 1 : 0; return R(B(4, m), `Partner's cue bid asks. No major and no stopper: your longer minor, 4${SY[m]}.`, 'F.pre-leb-answer');
    }
    if (/^[23][CDHS]$/.test(a)) {
      const s = ST.indexOf(a[1]), weak = lv === 2 && (+a[0] === 2), cons = lv === 2 && +a[0] === 3;
      if (weak) return p >= 18 && l[s] >= 4 ? R(B(3, s), `Partner's 2${SY[s]} is weak (0-7). With ${p} and four ${SN[s]}, raise: 3${SY[s]}.`, 'F.pre-leb-answer') : R('P', `Partner's 2${SY[s]} is weak (0-7): pass.`, 'F.pre-leb-answer');
      if (cons) {
        if (s >= 2 && l[s] >= 3 && (p >= 15 || losers(h) <= 6)) return R(B(4, s), `Partner's 3${SY[s]} shows 8-11. With ${p} and ${l[s]} ${SN[s]}: game, 4${SY[s]}.`, 'F.pre-leb-answer');
        if (stop(h, y) && p >= 16) return R('3N', `Partner's 3${SY[s]} shows 8-11. With ${p} and ${SN[y]} stopped: 3NT.`, 'F.pre-leb-answer');
        return R('P', `Partner's 3${SY[s]} shows 8-11. With ${p}, no game: pass.`, 'F.pre-leb-answer');
      }
      return R('P', `Partner chose ${SN[s]}: pass.`, 'F.pre-advance');
    }
    return AP('Partner chose the contract.');
  }
  if (n === 3 && c === 'X' && a === '2N' && ours[2] === '3C') {
    const unb = [0, 1, 2, 3].filter(s => s !== y), best = unb.filter(s => s >= 2 && l[s] >= 4).sort((x1, x2) => l[x2] - l[x1] || x2 - x1)[0] ?? unb.slice().sort((x1, x2) => l[x2] - l[x1] || x2 - x1)[0];
    return best === 0 ? R('P', `You relayed to show a weak hand; clubs is your suit: pass.`, 'F.pre-leb-weak') : R(B(3, best), `You relayed to show a weak hand: now 3${SY[best]}, to play.`, 'F.pre-leb-weak');
  }
  if (n === 3 && c === 'X' && a === B(3, y)) {   // advancer after the doubler's answer to the cue
    const z = ours[2]; if (gameBid(z)) return AP('Partner chose the game.');
    const zs = ST.indexOf(z[1]);
    if (zs < 2) return R(B(5, zs), `Partner has no major and no stopper: play the minor game, 5${SY[zs]}.`, 'F.pre-leb-game');
    if (zs >= 2 && l[zs] >= 4) return R(B(4, zs), `Partner has four ${SN[zs]} too: 4${SY[zs]}.`, 'F.pre-leb-game');
    return stop(h, y) ? R('3N', `No major fit, and you hold ${SN[y]}: 3NT.`, 'F.pre-leb-game') : R(B(4, [3, 2].find(s => s !== y && l[s] >= 4) ?? zs), `No stopper: play the major: ${plain(B(4, [3, 2].find(s => s !== y && l[s] >= 4) ?? zs))}.`, 'F.pre-leb-game');
  }
  return AP('The auction is over for us.');
}

// ---------- Defence to their Multi 2♦ (option 'defMulti') ----------
// X = 13-15 balanced, or 16+ (strong) · 2♥/2♠ natural (good five+, 11-16) · 2NT = 16-18 balanced · 3♣/3♦ natural (six+).
// Pass, then double their major once it's known = takeout.
function multiOver(h) {
  const p = hcp(h), l = L(h), bal = isBal(h);
  if (bal && p >= 16 && p <= 18) return R('2N', `${p} HCP balanced: 2NT (16-18) over their Multi.`, 'F.multi-2nt');
  if (bal && p >= 13 && p <= 15) return R('X', `${p} HCP balanced: double (13-15 balanced, or a strong hand). It says nothing about diamonds.`, 'F.multi-double');
  if (p >= 19) return R('X', `${p} HCP: double first (13-15 balanced or strong); you'll bid again.`, 'F.multi-double');
  const M = [3, 2].find(s => goodSuit(h, s));
  if (M !== undefined && p >= 11) return R(B(2, M), `${p} HCP with ${l[M] >= 6 ? NUM[l[M]] : 'a good five'} ${SN[M]}: 2${SY[M]}, natural.`, 'F.multi-overcall');
  const m = [1, 0].find(s => l[s] >= 6 && top3(h, s));
  if (m !== undefined && p >= 11) return R(B(3, m), `${p} HCP with ${NUM[l[m]]} good ${SN[m]}: 3${SY[m]}, natural.`, 'F.multi-overcall');
  return R('P', `${p} HCP${p >= 11 ? ', no balanced 13-15 and no good suit' : ''}: pass for now. Once their major is known you can double it for takeout.`, 'F.multi-pass');
}
// After pass – (2♥ pass-or-correct) – (pass or 2♠): their major M is now known.
function multiLater(h, M) {
  const p = hcp(h), l = L(h);
  if (l[M] <= 2 && p >= 12 && [0, 1, 2, 3].filter(s => s !== M).every(s => l[s] >= 3)) return R('X', `Their major is ${SN[M]}. Short in ${SN[M]}, ${p} HCP and support for the rest: double, for takeout.`, 'F.multi-later');
  const s = [3, 2, 1, 0].find(x => x !== M && goodSuit(h, x));
  if (s !== undefined && p >= 12) { const b = B(cheapest(s, B(2, M)), s); return R(b, `Their major is ${SN[M]}. With ${p} and good ${SN[s]}: ${plain(b)}.`, 'F.multi-later'); }
  return R('P', `Their major is ${SN[M]}. Nothing to add: pass.`, 'F.multi-later');
}
// Partner of the Multi defender: answer partner's action once their major M is known (or 0 if not).
function multiAdvance(h, c, M) {
  const p = hcp(h), l = L(h);
  if (c === '2N') return p >= 9 ? R('3N', `Partner's 2NT shows 16-18 balanced. With ${p}: 3NT.`, 'F.multi-advance') : R('P', `Partner's 2NT shows 16-18. With ${p}: pass.`, 'F.multi-advance');
  if (c === 'X') {
    if (M >= 2 && l[M] >= 4 && p >= 7) return R('X', `Partner's double shows 13-15 balanced (or strong). You have ${l[M]} ${SN[M]} and ${p} HCP: double them, for penalties.`, 'F.multi-advance');
    if (p >= 11) { const o = [2, 3].find(s => s !== M && l[s] >= 5); return o !== undefined ? R(B(4, o), `Partner shows 13-15 balanced (two+ ${SN[o]}). With ${p} and ${NUM[l[o]]} ${SN[o]}: 4${SY[o]}.`, 'F.multi-advance') : R('3N', `Partner shows 13-15 balanced. With ${p}: 3NT.`, 'F.multi-advance'); }
    const s = [3, 2, 1, 0].filter(x => x !== M && l[x] >= 5)[0];
    if (s !== undefined) { const b = B(cheapest(s, B(2, M)), s); return R(b, `Partner shows 13-15 balanced. With ${p} and five ${SN[s]}: ${plain(b)}, to play.`, 'F.multi-advance'); }
    return R('P', `Partner shows 13-15 balanced. With ${p} and nothing to say: pass.`, 'F.multi-advance');
  }
  if (/^[23][CDHS]$/.test(c)) { const s = ST.indexOf(c[1]); return s >= 2 && l[s] >= 3 && p >= 12 ? R(B(4, s), `Partner's ${plain(c)} is natural. With ${l[s]} ${SN[s]} and ${p}: 4${SY[s]}.`, 'F.multi-advance') : R('P', `Partner's ${plain(c)} is natural: pass.`, 'F.multi-advance'); }
  return R('P', 'Pass.', 'F.multi-advance');
}

// ---------- Responsive doubles (option 'responsive') ----------
// LHO opened 1x, partner doubled for takeout (or overcalled 1y/2y), RHO raised to 2x or 3x.
// X = responsive: values (8+ at the 2-level, 10+ at the 3-level) and the unbid suits, no clear bid.
function respDbl(h, x, pc, raise) {
  const p = hcp(h), l = L(h), lv = +raise[0], need = lv === 2 ? 8 : 10;
  const ov = pc === 'X' ? -1 : ST.indexOf(pc[1]);
  const unb = [0, 1, 2, 3].filter(s => s !== x && s !== ov);
  const bid = s => B(cheapest(s, raise), s);
  if (ov >= 0 && l[ov] >= 3) return p >= 6 ? R(bid(ov), `Partner overcalled ${SN[ov]} and you have ${l[ov]}: raise, ${plain(bid(ov))}.`, 'F.responsive-raise') : R('P', `Only ${p} HCP: pass.`, 'F.responsive-pass');
  if (p < 6) return R('P', `${p} HCP: too weak to compete. Pass.`, 'F.responsive-pass');
  if (ov < 0) {   // partner doubled for takeout
    const maj4 = unb.filter(s => s >= 2 && l[s] >= 4), mins = unb.filter(s => s < 2);
    if (maj4.length === 2 && p >= need) return R('X', `${p} HCP and four cards in both majors: responsive double. Partner picks his major.`, 'F.responsive-double');
    if (maj4.length >= 1) { const M = maj4.sort((a, b) => l[b] - l[a] || b - a)[0]; if (+bid(M)[0] <= 3 || p >= 11) return R(bid(M), `Partner's double asks for your suits; with ${l[M]} ${SN[M]}, bid them: ${plain(bid(M))}.`, 'F.responsive-natural'); }
    if (!maj4.length && mins.length === 2 && mins.every(s => l[s] >= 4) && p >= need) return R('X', `${p} HCP, no four-card major, and both minors: responsive double. Partner picks his minor.`, 'F.responsive-double');
  } else if (p >= need && unb.every(s => l[s] >= 4)) return R('X', `${p} HCP and four+ cards in each of ${unb.map(s => SN[s]).join(' and ')}, no fit for partner: responsive double. Partner picks one.`, 'F.responsive-double');
  const five = unb.filter(s => l[s] >= 5).sort((a, b) => l[b] - l[a])[0];
  if (five !== undefined && (+bid(five)[0] <= 2 || p >= (lv === 2 ? 8 : 10)) && +bid(five)[0] <= 3) return R(bid(five), `${p} HCP with ${NUM[l[five]]} ${SN[five]}: bid them, ${plain(bid(five))}.`, 'F.responsive-natural');
  if (p >= 11 && stop(h, x)) return R(lv === 2 ? '2N' : '3N', `${p} HCP with their suit stopped: ${lv === 2 ? '2NT' : '3NT'}.`, 'F.responsive-natural');
  return R('P', `${p} HCP and no clear action: pass.`, 'F.responsive-pass');
}
// The doubler / overcaller after partner's responsive double: bid the better unbid suit, cheapest level.
function respDblAnswer(h, x, pc, raise) {
  const l = L(h), ov = pc === 'X' ? -1 : ST.indexOf(pc[1]);
  let unb = [3, 2, 1, 0].filter(s => s !== x && s !== ov), what = 'the unbid suits';
  if (ov < 0) { if (x >= 2) { unb = [1, 0]; what = 'both minors (he would bid a four-card major)'; } else { unb = [3, 2]; what = 'both majors'; } }
  const s = unb.sort((a, b) => l[b] - l[a] || b - a)[0], b = B(cheapest(s, raise), s);
  return R(b, `Partner's double is responsive: values and ${what}. Pick your best: ${plain(b)}.`, 'F.responsive-answer');
}

// ---------- Unusual vs unusual (option 'uvu') ----------
// Partner opened 1♥/1♠; RHO bid 2NT (both minors) or a Michaels cue bid (the other major and a minor).
// Over 2NT: 3♣ = good raise of hearts / or hearts (5+) · 3♦ = spades: the lower cue shows the lower major.
// Over Michaels: cue their major = limit+ raise. 3M = competitive raise · 4M = to play · X = 10+, no fit.
function uvuCall(h, M, ov) {
  const p = hcp(h), l = L(h), k = losers(h), OM = 5 - M, f = l[M];
  if (ov === '2N') {
    if (f >= 3 && p >= 10) { const b = M === 2 ? '3C' : '3D'; return R(b, `Partner opened 1${SY[M]}; their 2NT shows both minors. ${p} HCP and ${f} ${SN[M]}: a good raise. Cue ${plain(b)} (the lower cue shows the lower major, ${M === 2 ? 'hearts' : 'spades'}).`, 'F.uvu-cue'); }
    if (l[OM] >= 5 && p >= 10) { const b = OM === 2 ? '3C' : '3D'; return R(b, `${p} HCP with five+ ${SN[OM]} and no fit: cue ${plain(b)}, showing ${SN[OM]}, forcing.`, 'F.uvu-cue'); }
  } else {
    const cue = B(cheapest(OM, ov), OM);
    if (f >= 3 && p >= 10) return R(cue, `Partner opened 1${SY[M]}; their ${plain(ov)} is Michaels (${SN[OM]} and a minor). ${p} HCP and ${f} ${SN[M]}: cue their major, ${plain(cue)}: a limit raise or better.`, 'F.uvu-cue');
  }
  if (f >= 4 && (p <= 9 && k <= 8)) return R(B(4, M), `${f} ${SN[M]} and ${k} losers but only ${p} HCP: jump to 4${SY[M]}, to play (and to shut them out).`, 'F.uvu-raise');
  if (f >= 3 && p >= 6) return R(B(3, M), `${f} ${SN[M]} and ${p} HCP: 3${SY[M]}, a competitive raise.`, 'F.uvu-raise');
  if (p >= 10) return R('X', `${p} HCP and no fit: double. It shows values and says you can punish one of their suits.`, 'F.uvu-double');
  return R('P', `${p} HCP and no fit for ${SN[M]}: pass.`, 'F.uvu-pass');
}
// Opener's next call. M: his suit; ov: their call; r: partner's action.
function uvuOpener(h, M, ov, r) {
  const p = hcp(h), l = L(h), k = losers(h), OM = 5 - M;
  if (r === 'P' || gameBid(r)) return AP('');
  const cueM = ov === '2N' ? (M === 2 ? '3C' : '3D') : B(cheapest(OM, ov), OM);
  const cueOM = ov === '2N' ? (OM === 2 ? '3C' : '3D') : null;
  if (r === cueM) return p >= 15 || k <= 6 ? R(B(4, M), `Partner's cue shows a good raise (10+). With ${p} HCP and ${k} losers: game, 4${SY[M]}.`, 'F.uvu-opener') : R(B(cheapest(M, r), M), `Partner's cue shows a good raise. With a minimum: ${plain(B(cheapest(M, r), M))}.`, 'F.uvu-opener');
  if (r === cueOM) return l[OM] >= 3 ? R(B(4, OM), `Partner's cue shows five+ ${SN[OM]}, forcing. With ${l[OM]}: 4${SY[OM]}.`, 'F.uvu-opener') : l[M] >= 6 ? R(B(4, M), `No ${SN[OM]} fit; with six ${SN[M]}: 4${SY[M]}.`, 'F.uvu-opener') : R('3N', `No fit for ${SN[OM]}: 3NT.`, 'F.uvu-opener');
  if (r === B(3, M)) return k <= 5 ? R(B(4, M), `Partner's 3${SY[M]} is competitive. With ${k} losers: 4${SY[M]}.`, 'F.uvu-opener') : R('P', `Partner's 3${SY[M]} is competitive: pass.`, 'F.uvu-opener');
  if (r === 'X') return R('P', `Partner's double shows 10+ and no fit: pass, and let him punish them.`, 'F.uvu-opener');
  return AP('');
}
function uvuNext(h, M, ov, r, o2) {   // responder after a minimum answer to the cue
  const p = hcp(h);
  if (gameBid(o2) || o2 === 'P') return AP('');
  const k = losers(h);
  if (o2 === B(3, M)) return p >= 13 || k <= 7 ? R(B(4, M), `Opener shows a minimum (about 7 losers), but you have ${p} HCP and ${k} losers: 24 − (${k} + 7) = ${17 - k} tricks. Game, 4${SY[M]}.`, 'F.uvu-next') : R('P', `Opener has a minimum (about 7 losers). With ${p} HCP and ${k} losers, 24 − (${k} + 7) = ${17 - k} tricks: pass.`, 'F.uvu-next');
  return AP('');
}
