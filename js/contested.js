// Four-hand drills: all four hands are dealt and the opponents bid, following the simple
// scripts below. Each recipe deals the hands, then describes the auction with a function
// F(seat, calls, hand, n) that returns each call: our side by the rules in competitive.js,
// the opponents by script. sim4() (auction.js) plays it out.
//
// Recipes take (rng, opts). opts.helvic: our side plays Helvic Wriggle when 1NT is doubled.
'use strict';

// An opponent's scripted call, with the reason shown under "Opponents' calls".
const OC = (bid, why) => ({ bid, why });
const opens1NT = h => { const o = openingBid(h); return isCall(o) && o.bid === '1N'; };
// Opponent doubled at 1NT runs to a 5-card suit with 0-7 HCP; otherwise passes.
function oppRun(h, calls, why) {
  const s = longest(h);
  if (hcp(h) <= 7 && h[s].length >= 5) return OC(B(cheapIn(s, calls), s), why || `Runs to its ${h[s].length}-card suit.`);
  return AP('');
}

// ---------- Penalty doubles ----------
// Partner opens; RHO overcalls 1NT; you double with 8+.
const PEN_NT = rng => {
  const x = ri(rng, 0, 3), N = deal(rng, rl(rng, sp({ [x]: [4, 6] }, [1, 5])), 11, 14);
  if (!N) return null;
  const ob = openingBid(N);
  if (!ob || ob.bid !== B(1, x)) return null;
  const strong = rng() < .7, S = dealOther(rng, N, strong ? sp({}, [1, 5]) : 'bal', strong ? 8 : 2, strong ? 12 : 7);
  if (!S) return null;
  const E = dealOther(rng, merge(N, S), 'bal', 15, 18, h => stop(h, x));
  if (!E) return null;
  const H = { N, E, S, W: restHand(N, S, E) };
  const F = (seat, c, h, n) => {
    if (n === 0) return ob;
    if (n === 1) return OC('1N', '1NT overcall: 15-18 balanced with a stopper.');
    if (n === 2) return dblNTOvercall(h);
    if (n === 3) return c[2] === 'X' ? oppRun(h, c, 'Runs from 1NT doubled with a weak hand and a 5-card suit.') : AP('');
    return penaltyFollow(seat, c, h, 'N');
  };
  return sim4(H, 'N', F, `Partner opened ${plain(ob.bid)}; RHO overcalled 1NT (15-18).`);
};
// Partner opens 1M; RHO jumps to the 4-level; you double with 8+.
const PEN4 = rng => {
  const M = ri(rng, 2, 3), N = deal(rng, rl(rng, sp({ [M]: [5, 6] }, [0, 5])), 11, 16);
  if (!N) return null;
  const ob = openingBid(N);
  if (!ob || ob.bid !== B(1, M)) return null;
  const strong = rng() < .7, S = dealOther(rng, N, sp({ [M]: [0, 2] }, [1, 6]), strong ? 8 : 0, strong ? 14 : 6);
  if (!S) return null;
  const s = pick(rng, [0, 1, 2, 3].filter(t => t !== M));
  const E = dealOther(rng, merge(N, S), sp({ [s]: [7, 8] }, [0, 3]), 5, 10);
  if (!E) return null;
  const H = { N, E, S, W: restHand(N, S, E) };
  const F = (seat, c, h, n) => {
    if (n === 0) return ob;
    if (n === 1) return OC(B(4, s), `Pre-emptive jump to the 4-level with ${h[s].length} ${SN[s]}.`);
    if (n === 2) return dbl4Level(h, c[1]);
    return penaltyFollow(seat, c, h, 'N');
  };
  return sim4(H, 'N', F, `Partner opened ${plain(ob.bid)}; RHO overcalled at the 4-level.`);
};
// Trap pass: you hold a stack in their suit; partner reopens; you leave the double in.
const TRAP_R = rng => {
  const x = ri(rng, 0, 3), y = pick(rng, [0, 1, 2, 3].filter(t => t !== x));
  const N = deal(rng, rl(rng, sp({ [x]: [4, 5], [y]: [0, 2] }, [1, 4])), 11, 14);
  if (!N) return null;
  const ob = openingBid(N);
  if (!ob || ob.bid !== B(1, x)) return null;
  const S = dealOther(rng, N, sp({ [y]: [4, 6] }, [0, 5]), 8, 13, h => stack(h, y));
  if (!S) return null;
  const E = dealOther(rng, merge(N, S), sp({ [y]: [5, 6] }, [0, 5]), 8, 15);
  if (!E) return null;
  const H = { N, E, S, W: restHand(N, S, E) }, lv = y > x ? 1 : 2;
  const F = (seat, c, h, n) => {
    if (n === 0) return ob;
    if (n === 1) return OC(B(lv, y), `Natural overcall: 5+ ${SN[y]}.`);
    if (n === 2) return R('P', `You hold a trump stack in their suit (${h[y].map(r => RANK[r] || r).join('')}). Pass and let partner reopen with a double, then leave it in.`, 'F.trap-pass');
    if (n === 4) return reopen(h, x, y, c, 'The overcall came back to partner. ');
    if (n === 6 && c[4] === 'X') return R('P', `Partner reopened with a double: leave it in. That's the payoff for your trap pass.`, 'F.penalty-leave-in');
    return penaltyFollow(seat, c, h, 'N');
  };
  return sim4(H, 'N', F, `Partner opened ${plain(ob.bid)}; RHO overcalled.`);
};
// You open; LHO overcalls; partner trap-passes; you decide whether to reopen.
const TRAP_O = rng => {
  const x = ri(rng, 0, 3), y = pick(rng, [0, 1, 2, 3].filter(t => t !== x)), short = rng() < .7;
  const S = deal(rng, rl(rng, sp({ [x]: [4, 6], [y]: short ? [0, 2] : [3, 3] }, [1, 5])), 11, 15);
  if (!S) return null;
  const ob = openingBid(S);
  if (!ob || ob.bid !== B(1, x)) return null;
  const N = dealOther(rng, S, sp({ [y]: [4, 6] }, [0, 5]), 8, 13, h => stack(h, y));
  if (!N) return null;
  const W = dealOther(rng, merge(N, S), sp({ [y]: [5, 6] }, [0, 5]), 8, 15);
  if (!W) return null;
  const H = { N, S, W, E: restHand(N, S, W) }, lv = y > x ? 1 : 2;
  const F = (seat, c, h, n) => {
    if (n === 0) return ob;
    if (n === 1) return OC(B(lv, y), `Natural overcall: 5+ ${SN[y]}.`);
    if (n === 2) return R('P', `Trap pass: partner holds a stack in ${SN[y]} and waits for your reopening double.`, 'F.trap-pass');
    if (n === 4) return reopen(h, x, y, c, `LHO's ${plain(c[1])} came back to you. `);
    if (n === 6 && c[4] === 'X') return R('P', 'Your reopening double is left in for penalties.', 'F.penalty-leave-in');
    return penaltyFollow(seat, c, h, 'S');
  };
  return sim4(H, 'S', F, 'You are dealer.');
};
// Partner opens; RHO doubles for takeout; you redouble with 10+ and no fit; they run.
const RDBL = rng => {
  const x = ri(rng, 0, 3), N = deal(rng, rl(rng, sp({ [x]: [4, 6] }, [1, 5])), 11, 14);
  if (!N) return null;
  const ob = openingBid(N);
  if (!ob || ob.bid !== B(1, x)) return null;
  const S = dealOther(rng, N, sp({ [x]: [0, 2] }, [1, 5]), 10, 14);
  if (!S) return null;
  const E = dealOther(rng, merge(N, S), sp({ [x]: [0, 2] }, [3, 5]), 12, 15, h => { const o = overcall(h, x); return !!o && o.bid === 'X'; });
  if (!E) return null;
  const H = { N, E, S, W: restHand(N, S, E) };
  const F = (seat, c, h, n) => {
    if (n === 0) return ob;
    if (n === 1) return OC('X', 'Takeout double.');
    if (n === 2) return R('XX', `RHO doubled partner's opening. With ${hcp(h)} HCP (10+) and no fit, redouble: it's penalty-minded.`, 'F.redouble');
    if (n === 3) { const s = longest(h, [x]); return OC(B(cheapIn(s, c), s), 'Runs from the redouble to its longest suit.'); }
    if (n === 8 && /^[12][CDHS]$/.test(c[6])) {
      const t = ST.indexOf(c[6][1]);
      if (L(h)[t] >= 3 && t >= 2) return R(B(+c[6][0] + 1, t), `Partner's redouble showed 10+ and now ${SN[t]}. With ${L(h)[t]} ${SN[t]} raise one level: an invitation (about 21-24 between you).`, 'GUIDE.redouble-raise');
      return AP('');
    }
    if (n === 10 && /^[23][HS]$/.test(c[8]) && c[8][1] === c[6][1]) {
      const t = ST.indexOf(c[8][1]);
      const lg = ltcGame(h, 7, "partner's raise");
      if (hcp(h) < 13 && lg) return R(B(4, t), `Partner raised your ${SN[t]}. You have ${hcp(h)} HCP, but shape counts. ${lg}: 4${SY[t]}.`, 'GUIDE.redouble-raise-answer');
      return hcp(h) >= 13 ? R(B(4, t), `Partner raised your ${SN[t]}. With ${hcp(h)} (13+) you have enough for game: 4${SY[t]}.`, 'GUIDE.redouble-raise-answer')
        : R('P', `Partner raised your ${SN[t]} (11-14 opposite your 10+). With ${hcp(h)}, stop: pass.`, 'GUIDE.redouble-raise-answer');
    }
    return penaltyFollow(seat, c, h, 'N');
  };
  return sim4(H, 'N', F, `Partner opened ${plain(ob.bid)}; RHO made a takeout double.`);
};

// ---------- Doubling their 1NT ----------
// role 'doubler': you double (dealer E); 'advancer': partner doubled (dealer W).
function theirNT(role) {
  return rng => {
    const O = deal(rng, balL(rng), 15, 17);
    if (!O || !opens1NT(O)) return null;
    const D = dealOther(rng, O, 'bal', 16, 19);
    if (!D) return null;
    const run = rng() < .55;
    const R2 = dealOther(rng, merge(O, D), run ? sp({}, [0, 6]) : sp({}, [1, 5]), run ? 0 : 3, run ? 7 : 12, run ? (h => h[longest(h)].length >= 5) : null);
    if (!R2) return null;
    const A = restHand(O, D, R2);
    const H = role === 'doubler' ? { E: O, S: D, W: R2, N: A } : { W: O, N: D, E: R2, S: A };
    const F = (seat, c, h, n) => {
      if (n === 0) return OC('1N', 'Strong 1NT, 15-17.');
      if (n === 1) return vs1NT(h);
      if (n === 2) return oppRun(h, c, 'Runs from 1NT doubled with a weak hand and a 5-card suit.');
      if (n === 3) return ntDblAdvance(h, c);
      if (n === 5) return ntDblNext(h, c);
      if (n === 7) return c[5] === 'X' ? R('P', 'Partner doubled for penalties: leave it in.', 'H.nt-double-next') : AP('');
      return AP('');
    };
    return sim4(H, role === 'doubler' ? 'E' : 'W', F, role === 'doubler' ? 'RHO opened a strong 1NT (15-17).' : 'LHO opened a strong 1NT; partner doubled for penalties (16+).');
  };
}

// ---------- Our 1NT doubled ----------
// role 'resp': partner opens 1NT (dealer N); 'open': you open 1NT (dealer S, Helvic only,
// since by the chart the opener just passes). kind: the type of responding hand to deal.
// chartToo: the opener's side is also dealt when playing the chart system (opener just passes
// partner's redouble or sign-off).
function ourNT(role, kind, chartToo) {
  return (rng, opts) => {
    const helvic = !!(opts && opts.helvic);
    if (role === 'open' && !helvic && !chartToo) return null;
    const spec = {
      values: [sp({}, [1, 5]), helvicValues(), helvicValues() + 3], one: [sp({}, [0, 6]), 0, helvicValues() - 1, h => helvicType(h) === 'one'],
      two: [sp({}, [0, 5]), 0, helvicValues() - 1, h => helvicType(h) === 'two'], wriggle: [sp({}, [1, 4]), 0, helvicValues() - 1, h => helvicType(h) === 'wriggle'],
    }[kind];
    const ac = SYS.acol, nt = ac ? '12-14' : '15-17';
    const O = deal(rng, balL(rng), ac ? 12 : 15, ac ? 14 : 17);
    if (!O || !opens1NT(O)) return null;
    const Rh = dealOther(rng, O, spec[0], spec[1], spec[2], spec[3]);
    if (!Rh) return null;
    const D = dealOther(rng, merge(O, Rh), 'bal', 16, 19);
    if (!D) return null;
    const X = restHand(O, Rh, D);
    const H = role === 'resp' ? { N: O, S: Rh, E: D, W: X } : { S: O, N: Rh, W: D, E: X };
    const F = (seat, c, h, n) => {
      if (n === 0) return role === 'open' ? (ac ? acolOpening(h) : R('1N', '15-17 balanced: open 1NT.', 'A.open-1nt')) : OC('1N', `${nt} balanced.`);
      if (n === 1) return OC('X', 'Penalty double (16+).');
      if (seat === 'E' || seat === 'W') return AP('');
      const ro = (role === 'resp') === (seat === 'S') ? 'r' : 'o';
      return ac && !helvic ? acolNTDoubled(ro, h, c) : ntDoubledCall(ro, h, c, helvic);
    };
    return sim4(H, role === 'resp' ? 'N' : 'S', F, role === 'resp' ? `Partner opened 1NT (${nt}); RHO doubled for penalties.` : 'You are dealer.');
  };
}

// ---------- The cue bid after partner's takeout double ----------
// role 'adv': you advance with 12+ (dealer W); 'dbl': you are the doubler (dealer E).
function cueDeal(role) {
  return rng => {
    const x = ri(rng, 0, 3), O = deal(rng, rl(rng, sp({ [x]: [4, 6] }, [1, 5])), 11, 14);
    if (!O) return null;
    const ob = openingBid(O);
    if (!ob || ob.bid !== B(1, x)) return null;
    const D = dealOther(rng, O, sp({ [x]: [0, 2] }, [3, 5]), 12, 16, h => { const o = overcall(h, x); return !!o && o.bid === 'X'; });
    if (!D) return null;
    const A = dealOther(rng, merge(O, D), sp({ [x]: [0, 4] }, [0, 6]), 12, 15, h => { const a = advance(h, x); return !!a && a.bid === B(2, x); });
    if (!A) return null;
    const P = restHand(O, D, A);
    const H = role === 'adv' ? { W: O, N: D, E: P, S: A } : { E: O, S: D, W: P, N: A };
    const F = (seat, c, h, n) => {
      if (n === 0) return OC(ob.bid, 'Natural opening.');
      if (n === 1) return R('X', `Takeout double: ${hcp(h)} HCP, short in ${SN[x]}, 3+ in every unbid suit.`, 'F.takeout-double');
      if (n === 3) return advance(h, x);
      if (n === 5) return cueAnswer(h, x, c);
      if (n === 7) return cuePlace(h, x, c[5]);
      if (n === 9 && /^[23][HS]$/.test(c[7]) && c[7][1] !== c[5][1]) return cueRaise(h, x, c[7]);
      return AP('');
    };
    return sim4(H, role === 'adv' ? 'W' : 'E', F, role === 'adv' ? `LHO opened ${plain(ob.bid)}; partner made a takeout double.` : `RHO opened ${plain(ob.bid)}.`);
  };
}

// ---------- Unassuming cue bid ----------
// role 'adv': partner overcalls, you advance (dealer W); 'ov': you overcall (dealer E).
// adv = {t: support length, lo, hi}: the advancer's hand.
function ucbDeal(role, adv) {
  return rng => {
    const x = ri(rng, 0, 3), O = deal(rng, rl(rng, sp({ [x]: [4, 6] }, [1, 5])), 11, 14);
    if (!O) return null;
    const ob = openingBid(O);
    if (!ob || ob.bid !== B(1, x)) return null;
    const y = pick(rng, [2, 3].filter(t => t !== x));
    const V = dealOther(rng, O, sp({ [y]: [5, 6], [x]: [0, 3] }, [0, 5]), 8, 15, h => { const o = overcall(h, x); return isCall(o) && o.bid[1] === ST[y] && /^[12]/.test(o.bid); });
    if (!V) return null;
    const A = dealOther(rng, merge(O, V), sp({ [y]: adv.t }, [0, 5]), adv.lo, adv.hi);
    if (!A) return null;
    const P = restHand(O, V, A), ov = overcall(V, x);
    const H = role === 'adv' ? { W: O, N: V, E: P, S: A } : { E: O, S: V, W: P, N: A };
    const F = (seat, c, h, n) => {
      if (n === 0) return OC(ob.bid, 'Natural opening.');
      if (n === 1) return ov;
      if (n === 3) return ucbAdvance(h, x, c[1]);
      const cue = /^\d/.test(c[3]) && ST.indexOf(c[3][1]) === x;
      if (n === 5) return cue ? ucbOvercaller(h, c[1], c[3]) : AP('');
      if (n === 7) return cue && /^\d/.test(c[5]) && +c[5][0] < 4 ? ucbAfterMin(h, y, c[5]) : AP('');
      if (n === 9) return cue && c[7] === B(3, y) && c[5][0] === '2' ? ucbInviteAnswer(h, y, c[7]) : AP('');
      return AP('');
    };
    return sim4(H, role === 'adv' ? 'W' : 'E', F, role === 'adv' ? `LHO opened ${plain(ob.bid)}; partner overcalled.` : `RHO opened ${plain(ob.bid)}.`);
  };
}

// ---------- Support doubles ----------
// role 'open': you open (dealer S); 'resp': you respond (dealer N).
// kind 3: opener has exactly 3-card support; 4: four. oppX: RHO doubles instead of overcalling.
function supDeal(role, kind, oppX) {
  return rng => {
    const x = ri(rng, 0, 2), M = x === 2 ? 3 : ri(rng, Math.max(2, x + 1), 3);
    const others = [0, 1, 2, 3].filter(s => s !== x && s !== M);
    const O = deal(rng, rl(rng, sp({ [x]: [x === 2 ? 5 : 4, 6], [M]: kind === 3 ? [3, 3] : [4, 4] }, [0, 5])), 11, kind === 4 ? 19 : 15);
    if (!O) return null;
    const ob = openingBid(O);
    if (!ob || ob.bid !== B(1, x)) return null;
    const respond = h => x >= 2 ? r1M(h, x) : r1m(h, x);
    const Rh = dealOther(rng, O, sp({ [M]: [4, 5], [x]: [0, 3] }, [0, 5]), 6, 15, h => { const r = respond(h); return !!r && r.bid === B(1, M); });
    if (!Rh) return null;
    let y = -1, E;
    if (oppX) E = dealOther(rng, merge(O, Rh), sp({ [x]: [0, 2], [M]: [0, 3] }, [2, 5]), 12, 16);
    else { y = pick(rng, others); E = dealOther(rng, merge(O, Rh), sp({ [y]: [5, 6] }, [0, 4]), 8, 15); }
    if (!E) return null;
    const W = restHand(O, Rh, E);
    const H = role === 'open' ? { S: O, N: Rh, E, W } : { N: O, S: Rh, W: E, E: W };
    const opp = oppX ? 'X' : B(y > M ? 1 : 2, y);
    const F = (seat, c, h, n) => {
      if (n === 0) return ob;
      if (n === 2) return respond(h);
      if (n === 3) return OC(opp, oppX ? 'Takeout double.' : `Natural overcall: 5+ ${SN[y]}.`);
      if (n === 4) return supCall(h, M, c, opp);
      if (n === 6) {
        if (c[4] === 'X' || c[4] === 'XX') return supResp(h, M, c, opp, c[4]);
        if (/^\d/.test(c[4])) return supAfterRaise(h, M, c[4]);
        return AP('');
      }
      if (n === 8) {
        const s4 = c[4], s6 = c[6];
        if ((s4 === 'X' || s4 === 'XX') && (s6 === '2N' || (s6[1] === ST[M] && +s6[0] === 3))) return supAfterInvite(h, M, s6);
        if (/^\d/.test(s4) && +s4[0] === 2 && s6 === B(3, M) && hcp(h) < 13 && ltcGame(h, 8, "partner's invitation")) return R(B(4, M), `Partner invites with 3${SY[M]}. You have ${hcp(h)} HCP, but shape counts. ${ltcGame(h, 8, "partner's invitation")}: accept.`, 'GUIDE.invite-answer');
        if (/^\d/.test(s4) && +s4[0] === 2 && s6 === B(3, M)) return hcp(h) >= 13 ? R(B(4, M), `Partner invites with 3${SY[M]}. With ${hcp(h)} (13-14), accept.`, 'GUIDE.invite-answer') : R('P', `Partner invites with 3${SY[M]}. With ${hcp(h)} (11-12), pass.`, 'GUIDE.invite-answer');
      }
      return AP('');
    };
    return sim4(H, role === 'open' ? 'S' : 'N', F, role === 'open' ? 'You are dealer.' : `Partner opened ${plain(ob.bid)}.`);
  };
}

// ---------- Our 1♥/1♠ doubled, partner redoubles, they run ----------
// role 'resp': partner opens (dealer N) and you redouble; 'open': you open (dealer S).
// fit: the redoubler holds 3+ trumps (he supports next time) or not.
function xxRun(role, fit) {
  return rng => {
    if (fit && SYS.jordan) return null;   // with Jordan a fitting hand bids 2NT, not XX
    const M = ri(rng, 2, 3), O = deal(rng, rl(rng, sp({ [M]: [5, 6] }, [0, 5])), 11, 15);
    if (!O || (openingBid(O) || {}).bid !== B(1, M)) return null;
    const y = pick(rng, [0, 1, 2, 3].filter(s => s !== M)), run = B(y > M ? 1 : 2, y);
    const Rh = dealOther(rng, O, sp({ [M]: fit ? [3, 4] : [0, 2], [y]: [0, 3] }, [0, 5]), 10, 14, h => (intRaise(h, M, 'X') || {}).bid === 'XX');
    if (!Rh) return null;
    const W = dealOther(rng, merge(O, Rh), sp({ [y]: [5, 6], [M]: [0, 3] }, [0, 4]), 0, 7);
    if (!W) return null;
    const D = restHand(O, Rh, W);   // the doubler
    if (hcp(D) < 11 || D[M].length > 3) return null;
    const H = role === 'resp' ? { N: O, E: D, S: Rh, W } : { S: O, W: D, N: Rh, E: W };
    const F = (seat, c, h, n) => {
      if (n === 0) return openingBid(h);
      if (n === 1) return OC('X', 'Takeout double.');
      if (n === 2) return intRaise(h, M, 'X');
      if (n === 3) return OC(run, `Runs from the redouble with ${NUM[W[y].length]} ${SN[y]}.`);
      if (n === 6 && c[4] === 'P' && c[5] === 'P' && L(h)[M] >= 3 && h[ST.indexOf(run[1])].length < 4) return xxRunSupport(h, M, run);
      if (n === 8 && c[6] === B(3, M) && c[7] === 'P') return xxRunAnswer(h, M);
      return penaltyFollow(seat, c, h, role === 'resp' ? 'N' : 'S');
    };
    return sim4(H, role === 'resp' ? 'N' : 'S', F, role === 'resp' ? `Partner opened 1${SY[M]}.` : 'You are dealer.');
  };
}

// ---------- The sets ----------
SETS.find(d => d.id === 'major-comp').recipes.push(xxRun('resp', true), xxRun('resp', false), xxRun('open', true), xxRun('open', false));
SETS.find(d => d.id === 'comp').recipes.push(cueDeal('adv'), cueDeal('adv'), cueDeal('dbl'));
SETS.push(
  {
    id: 'pen', name: 'Penalty doubles', refs: 'F · H',
    blurb: 'Doubling a 1NT overcall or a 4-level jump, the trap pass and reopening double, and redoubling a takeout double.',
    recipes: [PEN_NT, PEN_NT, PEN_NT, PEN4, PEN4, TRAP_R, TRAP_R, TRAP_O, TRAP_O, RDBL, RDBL],
  },
  {
    id: 'their-nt', name: 'Doubling their 1NT', refs: 'F · H',
    blurb: 'Double their strong 1NT for penalties, then bid on: leave it in, take out, or punish their escape.',
    recipes: [theirNT('doubler'), theirNT('doubler'), theirNT('advancer'), theirNT('advancer'), theirNT('advancer')],
  },
  {
    id: 'our-nt', name: 'Our 1NT doubled', refs: 'F · H', helvic: true,
    blurb: 'When they double our 1NT: redouble, sign off or wriggle out.',
    recipes: ['values', 'one', 'two', 'wriggle', 'one', 'two', 'wriggle'].flatMap(k => [ourNT('resp', k), ourNT('open', k)])
      // Opener after partner's redouble or sign-off (chart system only; Helvic has its own answers).
      .concat([0, 1].map(j => { const r = want(ourNT('open', j ? 'one' : 'values', true), 'F.nt-doubled-opener', 60); return (rng, opts) => opts && opts.helvic ? null : r(rng, opts); })),
  },
  {
    id: 'ucb', name: 'Unassuming cue bid', refs: 'H',
    blurb: 'Partner overcalls: raise, jump raise, or cue-bid their suit with support and 10+. Then show a minimum or go to game.',
    recipes: [
      ucbDeal('adv', { t: [3, 4], lo: 10, hi: 12 }), ucbDeal('adv', { t: [3, 4], lo: 10, hi: 12 }),
      ucbDeal('adv', { t: [3, 4], lo: 13, hi: 16 }), ucbDeal('adv', { t: [3, 4], lo: 13, hi: 16 }),
      ucbDeal('adv', { t: [3, 3], lo: 6, hi: 9 }), ucbDeal('adv', { t: [4, 5], lo: 4, hi: 8 }), want(ucbDeal('adv', { t: [5, 5], lo: 1, hi: 8 }), 'H.ucb-jump-four', 60),
      ucbDeal('ov', { t: [3, 4], lo: 10, hi: 14 }), ucbDeal('ov', { t: [3, 4], lo: 10, hi: 14 }),
      // Partner invites (3 of your suit, 13-14) after your minimum rebid: accept or decline.
      want(ucbDeal('ov', { t: [3, 4], lo: 13, hi: 14 }), 'H.ucb-invite-answer', 60),
    ],
  },
  {
    id: 'support', name: 'Support doubles', refs: 'H',
    blurb: 'Partner responds 1♥/1♠ and they overcall: double with exactly 3-card support, raise with 4, then partner places the contract.',
    recipes: [supDeal('open', 3), supDeal('open', 3), supDeal('open', 3, true), supDeal('open', 4), supDeal('open', 4, true),
      supDeal('resp', 3), supDeal('resp', 3), supDeal('resp', 3, true), supDeal('resp', 4)],
  },
);

// ---------- Lebensohl (option): one of us opens 1NT, they overcall at the 2-level ----------
const lebDeal = (role, sSpec, lo, hi) => rng => {
  const y = ri(rng, 1, 3);
  const opener = deal(rng, balL(rng), 15, 17);
  if (!opener || !opens1NT(opener) || stop(opener, y) && rng() < .3) return null;
  const resp = dealOther(rng, opener, sSpec(rng, y), lo, hi);
  if (!resp) return null;
  const E = dealOther(rng, merge(opener, resp), sp({ [y]: [5, 6] }, [0, 4]), 8, 14);
  if (!E) return null;
  const S = role === 'resp' ? resp : opener, N = role === 'resp' ? opener : resp, dealer = role === 'resp' ? 'N' : 'S';
  const H = { N, S, E, W: restHand(N, S, E) };
  const F = (seat, c, h, n) => {
    if (n === 0) return R('1N', '1NT: 15-17 balanced.', 'A.open-1nt');
    if (n === 1) return OC(B(2, y), `Natural overcall: five or more ${SN[y]}.`);
    if (seat === 'E' || seat === 'W') return AP('');
    return lebCall(h, c.filter((x, i) => i % 2 === 0), y);
  };
  // East overcalls after our opening, so the opener must be the dealer and East on his left.
  const H2 = dealer === 'N' ? H : { N, S, W: E, E: restHand(N, S, E) };
  return sim4(H2, dealer, F, role === 'resp' ? `Partner opened 1NT (15-17); RHO overcalled.` : `You opened 1NT (15-17); LHO overcalled.`);
};

SETS.push({
  id: 'opt-leb', name: 'Lebensohl', refs: 'Options', opt: 'leb',
  blurb: 'They overcall our 1NT at the 2-level: 2-level suits to play, 2NT relay to 3♣, 3-level suits forcing, cue bid = Stayman, fast denies a stopper.',
  recipes: (() => {
    const other = (r, y) => pick(r, [0, 1, 2, 3].filter(s => s !== y));
    const oMaj = (r, y) => y === 3 ? 2 : y === 2 ? 3 : ri(r, 2, 3);
    const weak = (r, y) => sp({ [other(r, y)]: [6, 6], [y]: [0, 2] }, [0, 4]);
    const bal = (r, y) => sp({ [y]: [2, 4], 2: [2, 3], 3: [2, 3] }, [2, 4]);
    const major4 = (r, y) => sp({ [oMaj(r, y)]: [4, 4], [y]: [1, 4] }, [2, 4]);
    const major5 = (r, y) => sp({ [oMaj(r, y)]: [5, 5], [y]: [0, 3] }, [1, 4]);
    const pen = (r, y) => sp({ [y]: [4, 5] }, [1, 4]);
    return [
      lebDeal('resp', weak, 0, 7), lebDeal('resp', weak, 0, 7), lebDeal('resp', bal, 10, 15), lebDeal('resp', bal, 10, 15),
      lebDeal('resp', major4, 10, 15), lebDeal('resp', major4, 10, 15), lebDeal('resp', major5, 10, 15), lebDeal('resp', pen, 8, 13),
      lebDeal('open', bal, 10, 15), lebDeal('open', major4, 10, 15), lebDeal('open', weak, 0, 7),
    ];
  })(),
});

// ---------- Cappelletti follow-ups (WBF Youth page): their strong 1NT ----------
// role 'adv': LHO opens 1NT, partner makes the Cappelletti call `want`, you answer (dealer W).
// role 'over': RHO opens 1NT, you make the Cappelletti call `want`, partner answers (dealer E).
// dbl: the next opponent doubles the 2♣ call (the page's 1NT – 2♣ – X, where XX shows 7+).
const capDeal = (role, want, sSpec, lo, hi, nSpec, nlo, nhi, dbl) => rng => {
  const O = deal(rng, balL(rng), 15, 17);
  if (!O || !opens1NT(O)) return null;
  const cap = x => (vs1NT(x) || {}).bid === want;
  const me = dealOther(rng, O, sSpec(rng), lo, hi, role === 'over' ? cap : null);
  if (!me) return null;
  const pa = dealOther(rng, merge(O, me), nSpec(rng), nlo, nhi, role === 'adv' ? cap : null);
  if (!pa) return null;
  const opp = restHand(O, me, pa);
  if (dbl && hcp(opp) < 8) return null;
  const H = role === 'over' ? { E: O, S: me, N: pa, W: opp } : { W: O, N: pa, S: me, E: opp };
  const F = (seat, c, h, n) => {
    if (n === 0) return OC('1N', 'Strong 1NT, 15-17.');
    if (seat === 'E' || seat === 'W') return dbl && n === 2 ? OC('X', 'Double: values (8+), ready to defend or to compete.') : AP('');
    return capCall(h, c.slice(1).filter((x, i) => i % 2 === 0), c[2] === 'X');
  };
  const what = { X: 'a penalty double (16+)', '2C': 'any one-suiter', '2D': 'both majors', '2H': 'hearts and a minor', '2S': 'spades and a minor', '2N': 'both minors' }[want];
  return sim4(H, role === 'over' ? 'E' : 'W', F, role === 'over' ? 'RHO opened a strong 1NT (15-17). You play Cappelletti.'
    : `LHO opened a strong 1NT (15-17); partner bid ${plain(want)}, Cappelletti (${what})${dbl ? ', and RHO doubled' : ''}.`);
};

SETS.push({
  id: 'cap', name: 'Cappelletti: answering partner', refs: 'F · WBF', notOpt: ['landy', 'multiLandy'],
  blurb: "Their strong 1NT and partner bids Cappelletti: relay, preference, raise or ask, then bid on. Also your rebid when partner answers you. The answers follow the WBF Youth Cappelletti page.",
  recipes: (() => {
    const M = r => ri(r, 2, 3), m = r => ri(r, 0, 1);
    const one = r => sp({ [ri(r, 0, 3)]: [6, 7] }, [0, 3]);
    const maj = () => sp({ 2: [4, 5], 3: [4, 5] }, [0, 4]);
    const mm = (Mj, mi) => sp({ [Mj]: [5, 6], [5 - Mj]: [0, 3], [mi]: [4, 5] }, [0, 4]);
    const minors = () => sp({ 0: [5, 6], 1: [5, 6] }, [0, 3]);
    const any = () => sp({}, [0, 6]), flat = () => sp({}, [2, 4]);
    // Partner made the call; you (S) answer. id: a rule this deal must ask you.
    const A = (call, id, s, lo, hi, n, nlo, nhi, dbl) => (rng, o) => { const Mj = M(rng), mi = m(rng); return want(capDeal('adv', call || B(2, Mj), r => s(r, Mj, mi), lo, hi, r => n(r, Mj, mi), nlo, nhi, dbl), id)(rng, o); };
    // You made the call; partner answers.
    const O = (call, id, s, lo, hi, n, nlo, nhi, dbl) => (rng, o) => { const Mj = M(rng), mi = m(rng); return want(capDeal('over', call || B(2, Mj), r => s(r, Mj, mi), lo, hi, r => n(r, Mj, mi), nlo, nhi, dbl), id)(rng, o); };
    const mj = (r, Mj, mi) => mm(Mj, mi);
    return [
      // Partner's 2♣ (one long suit)
      A('2C', 'F.wbf-cap-2c-relay', any, 0, 10, one, 8, 13),
      A('2C', 'F.wbf-cap-2c-pass', (r) => sp({ 0: [6, 7] }, [0, 4]), 0, 10, one, 8, 13),
      A('2C', 'F.wbf-cap-2c-major', (r, Mj) => sp({ [Mj]: [5, 6] }, [0, 4]), 3, 10, one, 8, 13),
      A('2C', 'F.wbf-cap-2c-2nt', flat, 11, 14, one, 8, 13),
      A('2C', 'GUIDE.cap-2c-relay-next', (r, Mj) => sp({ [Mj]: [3, 4], [ri(r, 0, 1)]: [0, 1] }, [1, 6]), 12, 15, one, 8, 13),
      A('2C', 'F.wbf-cap-2c-dbl-xx', flat, 7, 12, one, 8, 13, true),
      A('2C', 'F.wbf-cap-2c-relay', any, 0, 6, one, 8, 13, true),
      // Partner's 2♦ (both majors)
      A('2D', 'F.wbf-cap-2d-pref', any, 0, 8, maj, 8, 14),
      A('2D', 'F.wbf-cap-2d-invite', (r, Mj) => sp({ [Mj]: [4, 5] }, [0, 4]), 9, 12, maj, 8, 14),
      A('2D', 'GUIDE.cap-2d-game', (r, Mj) => sp({ [Mj]: [4, 5] }, [0, 4]), 13, 16, maj, 8, 14),
      A('2D', 'F.wbf-cap-2d-2nt', () => sp({ 0: [4, 6], 1: [4, 6], 2: [0, 2], 3: [0, 2] }), 0, 10, maj, 8, 14),
      A('2D', 'F.wbf-cap-2d-pass', () => sp({ 1: [6, 7], 2: [0, 2], 3: [0, 2] }, [0, 4]), 0, 10, maj, 8, 14),
      A('2D', 'F.wbf-cap-2d-3c', () => sp({ 0: [6, 7], 2: [0, 2], 3: [0, 2] }, [0, 4]), 0, 10, maj, 8, 14),
      // Partner's 2♥/2♠ (that major and a minor)
      ...[['F.wbf-cap-major-pass', 0, 7], ['F.wbf-cap-major-raise', 8, 9], ['F.wbf-cap-major-invite', 10, 12], ['GUIDE.cap-major-game', 13, 16]].map(([id, lo, hi]) =>
        A(null, id, (r, Mj) => sp({ [Mj]: [3, 4] }, [0, 5]), lo, hi, mj, 8, 14)),
      A(null, 'F.wbf-cap-major-ask', (r, Mj) => sp({ [Mj]: [0, 1] }, [1, 6]), 0, 14, mj, 8, 14),
      A(null, 'GUIDE.cap-after-minor', (r, Mj) => sp({ [Mj]: [0, 2] }, [1, 6]), 0, 14, mj, 8, 14),
      A(null, 'GUIDE.cap-major-pass-two', (r, Mj) => sp({ [Mj]: [2, 2], 0: [1, 3], 1: [1, 3] }, [1, 6]), 0, 14, mj, 8, 14),
      // Partner's 2NT (both minors) and double (penalty)
      A('2N', 'F.wbf-cap-minors-pref', any, 0, 9, minors, 8, 13),
      A('2N', 'F.wbf-cap-minors-jump', (r, Mj, mi) => sp({ [mi]: [4, 5], [Mj]: [0, 1] }, [1, 6]), 10, 14, minors, 8, 13),
      A('2N', 'F.wbf-cap-minors-major', (r, Mj) => sp({ [Mj]: [6, 7], 0: [0, 2], 1: [0, 2] }, [0, 4]), 0, 12, minors, 8, 13),
      A('X', 'F.wbf-cap-x-pass', any, 0, 9, flat, 16, 18),
      // You made the call: your rebid after partner's answer
      O('2C', 'F.wbf-cap-2c-rebid', one, 8, 13, any, 0, 10),
      O('2C', 'F.wbf-cap-2c-2nt-answer', one, 8, 13, flat, 11, 14),
      O('2C', 'GUIDE.cap-2c-xx-rebid', one, 8, 13, flat, 7, 12, true),
      O('2D', 'F.wbf-cap-2d-invite-answer', maj, 8, 14, (r, Mj) => sp({ [Mj]: [4, 5], [5 - Mj]: [0, 3] }, [0, 5]), 9, 12),
      O('2D', 'F.wbf-cap-2d-2nt-answer', maj, 8, 14, () => sp({ 0: [4, 6], 1: [4, 6], 2: [0, 2], 3: [0, 2] }), 0, 10),
      O(null, 'F.wbf-cap-major-ask-answer', mj, 8, 14, (r, Mj) => sp({ [Mj]: [0, 1] }, [1, 6]), 0, 14),
      O(null, 'GUIDE.cap-major-raise-answer', mj, 8, 14, (r, Mj) => sp({ [Mj]: [3, 4] }, [0, 5]), 8, 9),
      O(null, 'F.wbf-cap-major-invite-answer', mj, 8, 14, (r, Mj) => sp({ [Mj]: [3, 4] }, [0, 5]), 10, 12),
      O('2N', 'F.wbf-cap-minors-jump-answer', minors, 8, 13, (r, Mj, mi) => sp({ [mi]: [4, 5], [Mj]: [0, 1] }, [1, 6]), 10, 14),
      // A forced preference (trainer guide): you bid 2♦, partner chose a major; bid on with a good hand.
      O('2D', 'GUIDE.cap-pref-rebid', (r, Mj) => sp({ [Mj]: [5, 6], [5 - Mj]: [4, 5] }, [0, 3]), 11, 15, (r, Mj) => sp({ [Mj]: [3, 3], [5 - Mj]: [0, 2] }, [1, 6]), 0, 8),
      // Partner bid 2♦, you gave preference, partner invited: accept or pass.
      A('2D', 'GUIDE.cap-pref-invite-answer', (r, Mj) => sp({ [Mj]: [3, 4], [5 - Mj]: [0, 2] }, [1, 6]), 0, 8, (r, Mj) => sp({ [Mj]: [5, 6], [5 - Mj]: [4, 5] }, [0, 3]), 11, 15),
    ];
  })(),
});

// ---------- Landy (option): their strong 1NT, we play Landy ----------
// role 'over': RHO opens 1NT, you act (dealer E). 'adv': LHO opens 1NT, partner bids 2♣ Landy (dealer W).
const landyDeal = (role, sSpec, lo, hi, nSpec, nlo, nhi, want = '2C') => rng => {
  const O = deal(rng, balL(rng), 15, 17);
  if (!O || !opens1NT(O)) return null;
  const me = dealOther(rng, O, sSpec(rng), lo, hi);
  if (!me) return null;
  const pa = dealOther(rng, merge(O, me), nSpec ? nSpec(rng) : sp({}, [0, 6]), nlo || 0, nhi || 12, role === 'adv' ? (x => (vs1NT(x) || {}).bid === want) : null);
  if (!pa) return null;
  const opp = restHand(O, me, pa);
  const H = role === 'over' ? { E: O, S: me, N: pa, W: opp } : { W: O, N: pa, S: me, E: opp };
  const F = (seat, c, h, n) => {
    if (n === 0) return OC('1N', 'Strong 1NT, 15-17.');
    if (seat === 'E' || seat === 'W') return AP('');
    return landyCall(h, c.slice(1).filter((x, i) => i % 2 === 0));
  };
  return sim4(H, role === 'over' ? 'E' : 'W', F, role === 'over' ? `RHO opened a strong 1NT (15-17). You play ${SYS.multiLandy ? 'Multi-Landy' : 'Landy'}.` : `LHO opened a strong 1NT (15-17); partner bid ${plain(want)}, ${SYS.multiLandy ? 'Multi-Landy' : 'Landy'} (${{ '2C': 'both majors', '2D': 'one long major', '2H': 'hearts and a minor', '2S': 'spades and a minor' }[want]}).`);
};

SETS.push({
  id: 'opt-landy', name: 'Landy', refs: 'Options', opt: 'landy',
  blurb: 'Over their 1NT: 2♣ shows both majors (5-4 or better), other suits natural, X penalty, 2NT both minors. Act over 1NT, then answer partner\'s 2♣.',
  recipes: (() => {
    const maj = () => sp({ 2: [4, 5], 3: [4, 5] }, [0, 4]);
    const adv = (h, s) => () => sp({ 2: h, 3: s }, [0, 7]);
    return [
      landyDeal('over', maj, 8, 14), landyDeal('over', maj, 8, 14), landyDeal('over', maj, 8, 14),
      landyDeal('over', r => { const s = ri(r, 0, 3); return sp({ [s]: [6, 7] }, [0, 3]); }, 8, 13),
      landyDeal('over', () => sp({ 0: [5, 6], 1: [5, 6] }, [0, 3]), 8, 13),
      landyDeal('over', () => sp({}, [2, 5]), 8, 15),
      landyDeal('adv', adv([3, 5], [0, 2]), 4, 13, maj, 8, 14), landyDeal('adv', adv([0, 2], [3, 5]), 4, 13, maj, 8, 14),
      landyDeal('adv', adv([2, 3], [2, 3]), 4, 13, maj, 8, 14), landyDeal('adv', adv([3, 4], [3, 4]), 9, 14, maj, 8, 14),
      landyDeal('adv', adv([0, 2], [0, 2]), 4, 14, maj, 8, 14),
    ];
  })(),
});

SETS.push({
  id: 'opt-mlandy', name: 'Multi-Landy', refs: 'Options', opt: 'multiLandy',
  blurb: 'Over their 1NT: 2♣ both majors, 2♦ one long major, 2♥/2♠ that major and a minor, 2NT both minors, X penalty. Act over 1NT, then answer partner.',
  recipes: (() => {
    const maj = () => sp({ 2: [4, 5], 3: [4, 5] }, [0, 4]);
    const oneM = r => { const M = ri(r, 2, 3); return sp({ [M]: [6, 7], [5 - M]: [0, 3] }, [0, 3]); };
    const mm = r => { const M = ri(r, 2, 3), m = ri(r, 0, 1); return sp({ [M]: [5, 6], [5 - M]: [0, 3], [m]: [4, 5] }, [0, 3]); };
    const adv = (h, s) => () => sp({ 2: h, 3: s }, [0, 7]);
    return [
      landyDeal('over', maj, 8, 14), landyDeal('over', oneM, 8, 14), landyDeal('over', oneM, 8, 14), landyDeal('over', mm, 8, 14), landyDeal('over', mm, 8, 14),
      landyDeal('over', () => sp({ 0: [5, 6], 1: [5, 6] }, [0, 3]), 8, 13),
      landyDeal('over', r => { const m = ri(r, 0, 1); return sp({ [m]: [6, 7], 2: [0, 3], 3: [0, 3] }, [0, 3]); }, 8, 13),
      landyDeal('over', () => sp({}, [2, 5]), 8, 15),
      landyDeal('adv', adv([2, 4], [2, 4]), 4, 11, oneM, 8, 14, '2D'), landyDeal('adv', adv([1, 3], [1, 3]), 12, 15, oneM, 8, 14, '2D'),
      landyDeal('adv', adv([0, 4], [0, 4]), 4, 14, mm, 8, 14, '2H'), landyDeal('adv', adv([0, 4], [0, 4]), 4, 14, mm, 8, 14, '2S'),
      landyDeal('adv', adv([2, 4], [2, 4]), 4, 13, maj, 8, 14, '2C'),
    ];
  })(),
});

// ======================================================================
// Option drills: defence to pre-empts, defence to Multi, responsive doubles, unusual vs unusual.
// ======================================================================
const ourCalls = (c, from) => c.slice(from).filter((x, i) => i % 2 === 0);

// Their pre-empt. role 'over': RHO pre-empts, you act (dealer E). 'adv': LHO pre-empts, partner doubles, you advance (dealer W).
const preDeal = (role, sSpec, lo, hi, lv3) => rng => {
  const y = lv3 ? ri(rng, 0, 3) : ri(rng, 1, 3), lv = lv3 ? 3 : 2, ob = `${lv}${ST[y]}`;
  const O = deal(rng, rl(rng, sp({ [y]: [lv === 2 ? 6 : 7, lv === 2 ? 6 : 7] }, [0, 3])), 5, 10);
  if (!O) return null;
  const me = dealOther(rng, O, sSpec(rng, y), lo, hi);
  if (!me) return null;
  const pa = dealOther(rng, merge(O, me), sp({}, [0, 6]), role === 'adv' ? 12 : 4, role === 'adv' ? 18 : 15, role === 'adv' ? (x => preOver(x, y, lv).bid === 'X') : null);
  if (!pa) return null;
  const opp = restHand(O, me, pa);
  const H = role === 'over' ? { E: O, S: me, N: pa, W: opp } : { W: O, N: pa, S: me, E: opp };
  const F = (seat, c, h, n) => {
    if (n === 0) return OC(ob, lv === 2 ? `Weak two: six ${SN[y]}, 5-10.` : `Pre-empt: seven ${SN[y]}, weak.`);
    if (seat === 'E' || seat === 'W') return AP('');
    return preCall(h, ourCalls(c, 1), y, lv);
  };
  return sim4(H, role === 'over' ? 'E' : 'W', F, role === 'over' ? `RHO opened ${plain(ob)} (${lv === 2 ? 'a weak two' : 'a pre-empt'}).` : `LHO opened ${plain(ob)}; partner doubled for takeout.`);
};
SETS.push({
  id: 'opt-pre', name: 'Defence to pre-empts', refs: 'Options', opt: 'defPre',
  blurb: 'Their weak twos and three-level pre-empts: double, overcall, 2NT or pass, and Lebensohl when partner doubles a weak two.',
  recipes: (() => {
    const tko = (r, y) => sp({ [y]: [0, 2] }, [3, 5]);
    const bal = (r, y) => sp({ [y]: [2, 4] }, [2, 4]);
    const suit = (r, y) => { const s = pick(r, [0, 1, 2, 3].filter(t => t !== y)); return sp({ [s]: [6, 6], [y]: [0, 2] }, [0, 4]); };
    const any = (r, y) => sp({ [y]: [0, 3] }, [1, 5]);
    return [
      preDeal('over', tko, 12, 16), preDeal('over', tko, 12, 16), preDeal('over', bal, 15, 18), preDeal('over', suit, 10, 15), preDeal('over', any, 5, 11),
      preDeal('over', tko, 13, 17, true), preDeal('over', suit, 12, 16, true),
      preDeal('adv', any, 0, 7), preDeal('adv', any, 0, 7), preDeal('adv', any, 8, 11), preDeal('adv', any, 12, 15), preDeal('adv', any, 4, 13, true),
    ];
  })(),
});

// Their Multi 2♦. role 'over': RHO opens 2♦, you are next (dealer E). 'adv': LHO opens 2♦, partner acts first (dealer W).
const multiDeal = (role, sSpec, lo, hi, nOk) => rng => {
  const M = ri(rng, 2, 3);
  const O = deal(rng, rl(rng, sp({ [M]: [6, 6], [5 - M]: [0, 3] }, [0, 4])), 5, 10);
  if (!O) return null;
  const me = dealOther(rng, O, sSpec(rng, M), lo, hi);
  if (!me) return null;
  const pa = dealOther(rng, merge(O, me), sp({}, [0, 6]), role === 'adv' ? 11 : 4, role === 'adv' ? 19 : 14, nOk ? (x => nOk(multiOver(x).bid)) : null);
  if (!pa) return null;
  const rsp = restHand(O, me, pa);
  const D = role === 'over' ? 'E' : 'W';
  const H = role === 'over' ? { E: O, S: me, N: pa, W: rsp } : { W: O, N: pa, S: me, E: rsp };
  const F = (seat, c, h, n) => {
    const c1 = c[1], c5 = c[5], c7 = c[7], c9 = c[9];
    switch (n) {
      case 0: return OC('2D', 'Multi: a weak two in hearts or spades.');
      case 1: return multiOver(h);
      case 2: return c1 === 'P' || c1 === 'X' ? OC('2H', 'Pass or correct.') : AP('');
      case 3: if (c1 === 'P') return AP(''); if (c1 === 'X') return R('P', "Partner's double shows 13-15 balanced or a strong hand. Their major isn't known yet: pass and wait.", 'F.multi-advance'); return multiAdvance(h, c1, 0);
      case 4: return c[2] === '2H' && M === 3 ? OC('2S', 'Corrects to spades.') : AP('');
      case 5:
        if (c[2] !== '2H') return AP('');
        if (c1 === 'P') return multiLater(h, M);
        if (c1 === 'X' && hcp(h) >= 19) return stop(h, M) && isBal(h) ? R('3N', `Your double showed a strong hand (19+). Their ${SN[M]} stopped: 3NT.`, 'F.multi-later') : R('X', `Your double showed a strong hand (19+). Now double their ${SN[M]}: takeout.`, 'F.multi-later');
        return AP('');
      case 7:
        if (c5 === 'X') return preAdvance(h, M, 2);
        if (c1 === 'X' && c5 === 'P') return multiAdvance(h, 'X', M);
        return AP('');
      case 9: return c5 === 'X' && c7 ? preCall(h, ['X', c7], M, 2) : AP('');
      case 11: return c5 === 'X' && (c7 === '2N' || c7 === B(3, M)) && c9 ? preCall(h, ['X', c7, c9], M, 2) : AP('');
      default: return AP('');
    }
  };
  return sim4(H, D, F, role === 'over' ? 'RHO opened 2♦, Multi (a weak two in either major).' : 'LHO opened 2♦, Multi (a weak two in either major).');
};
SETS.push({
  id: 'opt-multi', name: 'Defence to their Multi', refs: 'Options', opt: 'defMulti',
  blurb: 'Their Multi 2♦: double with 13-15 balanced or a strong hand, 2NT 16-18, natural suits, or pass and double their major later for takeout.',
  recipes: (() => {
    const bal = () => sp({}, [2, 4]);
    const tko = (r, M) => sp({ [M]: [0, 2] }, [3, 5]);
    const suit = (r, M) => { const s = pick(r, [0, 1, 2, 3].filter(t => t !== M && t !== 1)); return sp({ [s]: [6, 6] }, [0, 3]); };
    return [
      multiDeal('over', bal, 13, 15), multiDeal('over', bal, 13, 15), multiDeal('over', bal, 16, 18), multiDeal('over', tko, 12, 16), multiDeal('over', tko, 12, 16),
      multiDeal('over', suit, 11, 15), multiDeal('over', () => sp({}, [1, 5]), 4, 10),
      multiDeal('adv', () => sp({}, [1, 5]), 3, 12, b => b === 'X'), multiDeal('adv', () => sp({}, [1, 5]), 3, 12, b => b === 'X'), multiDeal('adv', () => sp({}, [1, 5]), 3, 10, b => b === '2N'),
    ];
  })(),
});

// Responsive doubles. role 'resp': LHO opens 1x, partner doubles or overcalls, RHO raises, you act (dealer W).
// 'ans': RHO opens, you double, LHO raises, partner makes a responsive double, you answer (dealer E).
const respDeal = (role, sSpec, lo, hi, nSpec, nlo, nhi, jump) => rng => {
  const x = ri(rng, 0, 3), lv = jump ? 3 : 2, raise = `${lv}${ST[x]}`;
  const O = deal(rng, rl(rng, sp({ [x]: [5, 6] }, [1, 4])), 12, 15);
  if (!O || !(openingBid(O) || {}).bid || openingBid(O).bid !== B(1, x)) return null;
  const me = dealOther(rng, O, sSpec(rng, x), lo, hi, role === 'ans' ? (h => overcall(h, x).bid === 'X') : null);
  if (!me) return null;
  const pa = dealOther(rng, merge(O, me), nSpec(rng, x), nlo, nhi, role === 'resp' ? (h => { const b = overcall(h, x).bid; return b === 'X' || (/^[12][CDHS]$/.test(b) && b[1] !== ST[x] && bv(b) < bv(raise)); }) : (h => respDbl(h, x, 'X', raise).bid === 'X'));
  if (!pa) return null;
  const R2 = restHand(O, me, pa);
  if (L(R2)[x] < (jump ? 4 : 3)) return null;
  const D = role === 'resp' ? 'W' : 'E';
  const H = role === 'resp' ? { W: O, N: pa, E: R2, S: me } : { E: O, S: me, W: R2, N: pa };
  const F = (seat, c, h, n) => {
    switch (n) {
      case 0: return OC(B(1, x), `Opens 1${SY[x]}.`);
      case 1: return overcall(h, x);
      case 2: return OC(raise, jump ? `Pre-emptive jump raise: four ${SN[x]}, weak.` : `Raises: three+ ${SN[x]}, 6-9.`);
      case 3: return respDbl(h, x, c[1], raise);
      case 5: return c[3] === 'X' ? respDblAnswer(h, x, c[1], raise) : AP('');
      default: return AP('');
    }
  };
  return sim4(H, D, F, role === 'resp' ? `LHO opened 1${SY[x]}.` : `RHO opened 1${SY[x]}.`);
};
SETS.push({
  id: 'opt-resp', name: 'Responsive doubles', refs: 'Options', opt: 'responsive',
  blurb: 'LHO opens, partner doubles or overcalls, RHO raises: double to show values and the unbid suits, or bid your own suit, or pass.',
  recipes: (() => {
    const two = (r, x) => { const u = [0, 1, 2, 3].filter(s => s !== x); return sp({ [x]: [0, 2], [u[0]]: [3, 5], [u[1]]: [3, 5] }, [0, 5]); };
    const any = (r, x) => sp({ [x]: [0, 3] }, [1, 5]);
    const tkn = (r, x) => sp({ [x]: [0, 2] }, [3, 5]);
    return [
      respDeal('resp', two, 8, 12, tkn, 12, 16), respDeal('resp', two, 8, 12, tkn, 12, 16), respDeal('resp', two, 10, 13, tkn, 12, 16, true),
      respDeal('resp', any, 4, 12, tkn, 12, 16), respDeal('resp', any, 4, 12, tkn, 12, 16),
      respDeal('resp', two, 8, 12, any, 9, 15), respDeal('resp', any, 5, 12, any, 9, 15),
      respDeal('ans', tkn, 12, 16, two, 8, 12), respDeal('ans', tkn, 12, 16, two, 8, 12),
    ];
  })(),
});

// Unusual vs unusual. role 'resp': partner opens 1M, RHO 2NT / Michaels, you act (dealer N).
// 'open': you open 1M, LHO 2NT / Michaels, partner acts, you answer (dealer S).
const uvuDeal = (role, sSpec, lo, hi, nSpec, nlo, nhi, mich) => rng => {
  const M = ri(rng, 2, 3), OM = 5 - M, m = ri(rng, 0, 1);
  const ov = mich ? B(2, M) : '2N';
  const op = role === 'resp' ? null : 'S';
  const me = deal(rng, rl(rng, sSpec(rng, M)), lo, hi);
  if (!me) return null;
  if (role === 'open' && (openingBid(me) || {}).bid !== B(1, M)) return null;
  const pa = dealOther(rng, me, nSpec(rng, M), nlo, nhi, role === 'resp' ? (h => (openingBid(h) || {}).bid === B(1, M)) : null);
  if (!pa) return null;
  const E = dealOther(rng, merge(me, pa), mich ? sp({ [OM]: [5, 5], [m]: [5, 5] }, [0, 3]) : sp({ 0: [5, 6], 1: [5, 6] }, [0, 2]), 6, 14);
  if (!E) return null;
  const W = restHand(me, pa, E);
  const H = role === 'resp' ? { N: pa, E, S: me, W } : { S: me, W: E, N: pa, E: W };
  const F = (seat, c, h, n) => {
    switch (n) {
      case 0: return openingBid(h);
      case 1: return OC(ov, mich ? `Michaels: five ${SN[OM]} and a five-card minor.` : 'Unusual 2NT: five-five in the minors.');
      case 2: return uvuCall(h, M, ov);
      case 4: return uvuOpener(h, M, ov, c[2]);
      case 6: return /^\d/.test(c[2]) && c[2] !== B(3, M) && c[2] !== B(4, M) ? uvuNext(h, M, ov, c[2], c[4]) : AP('');
      default: return AP('');
    }
  };
  return sim4(H, role === 'resp' ? 'N' : 'S', F, role === 'resp' ? `Partner opened 1${SY[M]}; RHO bid ${plain(ov)}.` : 'You are dealer.');
};
SETS.push({
  id: 'opt-uvu', name: 'Unusual vs unusual', refs: 'Options', opt: 'uvu',
  blurb: 'Partner opens 1♥/1♠ and they bid 2NT or Michaels: cue bids show a good raise or your own major, 3M competes, X shows values.',
  recipes: (() => {
    const fit = (r, M) => sp({ [M]: [3, 4] }, [0, 5]);
    const big4 = (r, M) => sp({ [M]: [4, 5] }, [0, 4]);
    const nofit = (r, M) => sp({ [M]: [0, 2], [5 - M]: [2, 4] }, [2, 5]);
    const own = (r, M) => sp({ [M]: [0, 2], [5 - M]: [5, 6] }, [0, 4]);
    const opener = (r, M) => sp({ [M]: [5, 6] }, [0, 4]);
    return [
      uvuDeal('resp', fit, 10, 13, opener, 11, 16), uvuDeal('resp', fit, 10, 13, opener, 11, 16, true), uvuDeal('resp', fit, 6, 9, opener, 11, 16), uvuDeal('resp', big4, 3, 8, opener, 11, 16, true),
      uvuDeal('resp', nofit, 10, 14, opener, 11, 16), uvuDeal('resp', own, 10, 14, opener, 11, 16), uvuDeal('resp', fit, 6, 9, opener, 11, 16, true),
      uvuDeal('open', opener, 11, 16, fit, 10, 13), uvuDeal('open', opener, 11, 16, fit, 10, 13, true), uvuDeal('open', opener, 11, 16, own, 10, 14),
    ];
  })(),
});
