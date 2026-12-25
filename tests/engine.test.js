// Engine tests: card helpers, worked chart examples, regressions, and invariants over every drill.
// Hands are written spades.hearts.diamonds.clubs (see parseHand in harness.js).
'use strict';

// ---------- Card helpers ----------
test('hcp counts A=4 K=3 Q=2 J=1', () => same(hcp(parseHand('AKQJ.432.432.432')), 10));
test('isBal accepts 4333, 4432, 5332 only', () => {
  check(isBal(parseHand('A432.K32.Q32.J32')));
  check(isBal(parseHand('A432.K432.Q2.J32')));
  check(isBal(parseHand('A5432.K32.Q2.J32')));
  check(!isBal(parseHand('A5432.K432.Q2.J2')));
  check(!isBal(parseHand('A432.K432.Q432.2')));
});
test('bv orders every bid 1C..7NT', () => {
  const all = [];
  for (let l = 1; l <= 7; l++) for (const s of ST) all.push(l + s);
  all.forEach((b, i) => same(bv(b), i, b));
});
test('cheapest level for a strain', () => {
  same(cheapest(3, '1H'), 1);   // 1♠ over 1♥
  same(cheapest(0, '1H'), 2);   // 2♣ over 1♥
  same(cheapest(4, '1S'), 1);   // 1NT over 1♠
});
test('plain() spells calls', () => same(['P', 'X', 'XX', '1N', '3H'].map(plain), ['Pass', 'X', 'XX', '1NT', '3♥']));
test('deal() honours lengths and HCP range', () => {
  const rng = mulberry(7);
  for (let i = 0; i < 200; i++) {
    const h = deal(rng, [3, 3, 4, 3], 15, 17);
    same(L(h), [3, 3, 4, 3]);
    check(hcp(h) >= 15 && hcp(h) <= 17, 'hcp ' + hcp(h));
  }
});
test('dealOther() never reuses a card', () => {
  const rng = mulberry(8);
  for (let i = 0; i < 200; i++) {
    const a = deal(rng, [4, 3, 3, 3], 0, 40), b = dealOther(rng, a, sp({}, [0, 6]), 0, 40);
    for (let s = 0; s < 4; s++) for (const r of a[s]) check(!b[s].includes(r), 'shared card');
  }
});

// ---------- Opening bids ----------
const opening = str => { const c = openingBid(parseHand(str)); return isCall(c) ? c.bid : null; };
test('opening: 15-17 balanced opens 1NT', () => same(opening('AK2.QJ3.K842.Q73'), '1N'));
test('opening: 12-14 balanced opens the longer minor', () => {
  same(opening('K32.Q32.AJ42.K32'), '1D');
  same(opening('K32.Q32.AJ4.K432'), '1C');
});
test('opening: 18-19 balanced opens a minor', () => same(opening('AK2.KQ3.A842.Q73'), '1D'));
test('opening: 20-22 balanced opens 2NT', () => same(opening('AK2.KQ3.AK42.Q73'), '2N'));
test('opening: 23+ opens 2♣', () => same(opening('AKQ2.AKQ.KQ2.J32'), '2C'));
test('opening: 5-5 opens the higher-ranking suit (chart, Oct 2026)', () => {
  same(opening('AQ432.KQ432.2.32'), '1S');
  same(opening('32.2.AQ432.KQ432'), '1D');
});
test('opening: a longer minor (6-5) opens the minor; equal length opens the major', () => {
  same(opening('A.AQ432.2.KJ5432'), '1C');
  same(opening('98543.A.AKQJ73.Q'), '1D');
  same(opening('A2.AQ432.2.KJ543'), '1H');
});
test('opening: 5332 with a 5-card major and 15-17 is not dealt', () => same(opening('K32.AQJ32.K4.Q32'), null));
test('opening: weak two, but no weak 2♣', () => {
  same(opening('KQJ932.32.432.32'), '2S');
  same(opening('32.432.32.KQJ932'), 'P');
});
test('opening: seven-card pre-empt', () => same(opening('KQJ9432.32.32.32'), '3S'));
test('opening: 5-4 with 8 HCP passes, and says why', () => {
  const c = openingBid(parseHand('KQ432.K432.32.32'));
  same(c.bid, 'P');
  check(/no 6-card suit/.test(c.why), c.why);
});

// ---------- A: 1NT ----------
test('1NT: transfers, Texas, Stayman', () => {
  same(callFor('1N', '32.Q8765.432.J32'), '2D');
  same(callFor('1N', 'KQJ432.A2.32.Q32'), '4H');
  same(callFor('1N', 'AQ432.K432.32.32'), '2C');
  same(callFor('1N', 'KQ32.432.K32.J32'), '2C');
});
test('1NT: no major — 8 range-ask, 9 invite, 10 game, weak pass', () => {
  same(callFor('1N', 'K32.Q32.Q432.J32'), '2S');
  same(callFor('1N', 'K32.Q32.K432.J32'), '2N');
  same(callFor('1N', 'K32.K32.K432.J32'), '3N');
  same(callFor('1N', '432.432.Q432.J32'), 'P');
});
test('1NT: opener completes transfers and answers Stayman', () => {
  same(callFor('1N 2D', 'AK2.QJ3.K842.Q73'), '2H');
  same(callFor('1N 2H', 'AK2.QJ3.K842.Q73'), '2S');
  same(callFor('1N 2C', 'AQ32.KJ32.K32.Q2'), '2H');
});
test('1NT: Smolen and the answer to it', () => {
  same(callFor('1N 2C 2D', 'AQ432.KQ32.32.32'), '3H');
  same(callFor('1N 2C 2D 3H', 'K32.AQ2.KQ32.Q32'), '4S');
});
test('1NT: opener answers the range-ask', () => same(callFor('1N 2S', 'AK2.QJ3.K842.Q73'), '2N'));
test('regression: 8 HCP with a six-card minor uses the range-ask, not the weak sign-off', () => {
  const h = 'JT.T76.KJ9654.QJ';   // 8 HCP
  same(callFor('1N', h), '2S');
  same(callFor('1N 2S 3C', h), '3N', 'opposite 17');
  same(callFor('1N 2S 2N', h), 'P', 'opposite 15-16');
});
test('1NT: a weak hand with a long minor signs off', () => {
  const h = 'JT.T76.KJ9654.Q2';   // 7 HCP
  same(callFor('1N', h), '2S');
  same(callFor('1N 2S 2N', h), '3D');
  same(callFor('1N 2S 3C', h), '3D');
});

// ---------- B: 1♥/1♠ ----------
test('1♥: raises by support and strength', () => {
  same(callFor('1H', 'K32.Q32.J432.Q32'), '2H');    // 3 trumps, 8
  same(callFor('1H', 'K32.Q432.J32.Q32'), '3D');    // 4 trumps, 8
  same(callFor('1H', 'A32.KQ32.K32.Q32'), '2N');    // 4 trumps, 14: Jacoby
  same(callFor('1H', '32.Q8432.J32.Q32'), '4H');    // 5 trumps, 5: weak raise
  same(callFor('1H', 'KJ32.32.Q432.J32'), '1S');
});
test('Jacoby: opener shows shortness or strength', () => {
  same(callFor('1H 2N', 'A.KQJ32.K432.432'), '3S');
  same(callFor('1H 2N', 'AQ2.KQJ32.K32.32'), '3N');
});

// ---------- G: RKCB ----------
const rk = str => { const c = rkReply(parseHand(str), 2); return isCall(c) ? c.bid : null; };
test('RKCB replies (hearts trumps)', () => {
  same(rk('A32.K432.A32.432'), '5C');   // 3
  same(rk('A32.KQ32.432.432'), '5S');   // 2 with the queen
});
test('regression: all five key cards has no chart reply', () => same(rk('A2.AK32.A32.A432'), null));
test('RKCB: the asker decides', () => {
  same(askDecide(parseHand('A32.K432.A32.432'), 2, '5D').bid, '6H');   // 3 + 1 = 4 of 5
  same(askDecide(parseHand('A32.K432.A32.432'), 2, '5C').bid, '5H');   // 3 + 0: missing two
});

test('RKCB: an unclear reply is worked out from the points, not read low', () => {
  // You hold 2 (10 HCP), so partner has 21+ and the opponents at most 9: too few for three key
  // cards (11+). 5♣ must be 3: all five with the queen, so ask for kings.
  same(askDecide(parseHand('A32.QJ32.A32.432'), 2, '5C').bid, '5N');
  same(askDecide(parseHand('A32.QJ32.A32.432'), 2, '5C', true).bid, '5N');
  // 1 or 4 with 2 of your own: 4 would make six, so it's 1.
  same(askDecide(parseHand('A32.KJ32.A32.432'), 2, '5D').bid, '6H');
});
test('RKCB: kings and the grand slam need the trump queen', () => {
  same(askDecide(parseHand('A2.AJ32.A32.A432'), 2, '5D').bid, '5S');         // 4 + 1 = 5, ♥Q unknown: ask (5♠, 5♥ is trumps)
  same(askDecide(parseHand('A963.A5.AKQ65.A3'), 3, '5D').bid, '5H');         // spades: 5♥ asks for the ♠Q
  same(queenReply(parseHand('K8742.KQ74.J2.Q4'), 3, '5H').bid, '5S');       // no queen: 5♠
  same(queenReply(parseHand('KQ742.K874.J2.Q4'), 3, '5H').bid, '6H');       // queen + ♥K
  same(queenReply(parseHand('KQ742.Q874.J2.Q4'), 3, '5H').bid, '5N');       // queen, no side king
  same(queenDecide(parseHand('A963.A5.AKQ65.A3'), 3, '5H', '5S').bid, '6S');
  same(queenDecide(parseHand('A963.A5.AKQ65.A3'), 3, '5H', '6H').bid, '7S');
  same(callFor('1D 1H', 'AQJT7.-.AKQJ85.T4'), '2S');                        // 6-5, 3 losers: jump shift
  same(kingReply(parseHand('K32.Q432.K32.432'), 2).bid, '6D');               // cheapest side king
  same(kingReply(parseHand('432.Q432.432.432'), 2).bid, '6H');               // none
  same(grandDecide(parseHand('A2.AQ32.A32.A432'), 2, '6S').bid, '7H');
  same(grandDecide(parseHand('A2.AQ32.A32.A432'), 2, '6H').bid, 'P');
});
test('slam: Jacoby opener with 18+ and 2+ key cards bids 4NT at once', () => {
  same(callFor('1H 2N', 'AK2.AKJ32.K32.32'), '4N');
  same(callFor('1H 2N', 'KQ2.KQJ32.KQ2.Q2'), '3H');   // 18 but one key card: 3♥ (flat 18+)
});
test('slam: 31+ asks with 2+ key cards, otherwise bids game', () => {
  same(callFor('1H 2N 3H', 'A432.K432.AQ2.32'), '3S');   // two small clubs: a control bid first (G)
  same(callFor('1H 2N 3H', 'AK32.KQ432.AQ2.2'), '4N');   // every suit controlled: RKCB at once
  same(callFor('1H 2N 3H', 'KQ32.Q432.KQ2.Q2'), '4H');
});
test('LTC: opener with 13-14 after a limit raise counts losers (chart B)', () => {
  same(losers(parseHand('A2.KQJ32.K432.32')), 6);
  // The 3-card limit raise goes 1M – 1NT, then 3M.
  same(callFor('1H 1N 2D 3H', 'A2.KQJ32.K432.32'), '4H');   // 6 losers: 24 - 14 = 10 tricks
  same(callFor('1H 1N 2D 3H', 'QJ.KQ432.K432.Q2'), 'P');    // 7 losers: 9 tricks
});
test('pre-emptive raises (5CM): 1M – 3M is weak with 4 trumps; the 3-card limit raise goes through 1NT', () => {
  const was = { ...SYS };
  try {
    for (const two of [false, true]) {
      SYS.acol = false; SYS.twoOne = two;
      const w = parseHand('J642.Q853.T63.82');   // 3 HCP, four spades
      same(sysCall(['1S'], w).bid, '3S', 'four trumps, 3 HCP: pre-emptive 3♠');
      same(sysCall(['1S'], w).id, 'B.preempt-raise');
      same(callFor('1S', 'J642.9853.T63.82'), 'P', '1 HCP: pass');
      same(callFor('1S', 'J6432.Q853.T6.82'), '4S', 'five trumps, weak: 4♠');
      same(callFor('1S', 'K642.Q853.K63.82'), '3D', 'four trumps, 8: 3♦ (Bergen is 4+ trumps)');
      same(callFor('1S', 'K642.Q853.A63.Q2'), '3C', 'four trumps, 11: 3♣');
      const lim = parseHand('K64.Q853.A63.Q82');   // 11 HCP, three spades
      same(sysCall(['1S'], lim).bid, '1N', 'three trumps, 11: 1NT first');
      same(sysCall(['1S'], lim).id, 'B.limit-1nt');
      same(callFor('1S 1N 2C', 'K64.Q853.A63.Q82'), '3S', 'then jump to 3♠ over a minimum rebid');
      same(callFor('1S 1N 2H', 'K64.Q853.A63.Q82'), '3S', 'over 2♥ too');
      same(callFor('1S 1N 2S', 'K64.Q853.A63.Q82'), '3S', 'over a rebid of spades');
      same(callFor('1S 1N 2N', 'K64.Q853.A63.Q82'), '4S', 'over 2NT (extras): game');
      same(callFor('1S 1N 3S', 'K64.Q853.A63.Q82'), '4S', 'over a jump rebid: game');
      // Opener over the weak 3M: losers decide (partner ~10).
      same(callFor('1S 3S', 'AKQ43.AK2.K42.32'), 'P', '19 HCP, 5 losers: pass (could be 21 between you)');
      same(callFor('1S 3S', 'AKQ432.AK32.2.32'), '4S', '4 losers: game');
      same(sysCall(['1S', '3S'], parseHand('AKQ43.AK2.K42.32')).id, 'B.preempt-raise-answer');
      same(callFor('1S 1N 2C 3S', 'AQ432.K2.KJ4.Q32'), '4S', '15 opposite the limit raise: game');
      same(callFor('1S 1N 2C 3S', 'AQ432.K32.K42.32'), 'P', '12 with 7 losers: pass');
    }
    // In competition: partner's 1♠ doubled, or 1♥ overcalled.
    const over = (calls, str) => chartCall(auctionState('N', calls), parseHand(str));
    same(over(['1S', 'X'], 'K73.Q842.Q65.T83').bid, '2S', 'over X: 3 trumps, 7: 2♠');
    same(over(['1S', 'X'], 'Q873.J842.J65.83').bid, '3S', 'over X: 4 trumps, weak: 3♠');
    same(over(['1S', 'X'], 'Q8732.J842.J6.83').bid, '4S', 'over X: 5 trumps, weak: 4♠');
    same(over(['1S', 'X'], 'K73.AQ42.J65.T83').bid, 'XX', 'over X: 10 with a fit: redouble');
    same(over(['1S', 'X'], '73.KQ864.J65.Q83').bid, '2H', 'over X: no fit, 8 with five hearts: 2♥');
    same(over(['1S', 'X'], '73.Q8642.J65.T83').id, 'GUIDE.int-x-nofit', 'over X: no fit, weak: pass (guide)');
    same(over(['1H', '1S'], 'J73.K73.Q652.K83').bid, '2H', 'over 1♠: 3 trumps, 9: 2♥');
    same(over(['1H', '1S'], 'J73.K73.A652.K83').bid, '2S', 'over 1♠: 3 trumps, 11: cue bid 2♠');
    same(over(['1H', '1S'], '873.QJ73.J652.83').bid, '3H', 'over 1♠: 4 trumps, weak: 3♥');
    SYS.jordan = true;
    same(over(['1S', 'X'], 'K73.AQ42.J65.T83').bid, '2N', 'Jordan: 2NT with a fit and 10+');
    same(over(['1S', 'X'], 'K7.AQ42.J653.T83').bid, 'XX', 'Jordan on: no fit, 10: redouble');
    SYS.jordan = false;
    same(intOpener(parseHand('AKQ43.AK2.K42.32'), 3, 'X', '3S').bid, 'P', 'opener over the weak 3♠ in competition: 5 losers, pass');
    same(intOpener(parseHand('K32.AQ432.K42.32'), 2, '1S', '2S').bid, '3H', 'opener after the cue bid, minimum: 3♥');
    same(ucbAdvance(parseHand('Q8732.J84.J65.83'), 1, '1S').bid, '4S', "partner's 1♠ overcall, five trumps and weak: 4♠");
    same(ucbAdvance(parseHand('Q873.J84.J652.Q3'), 1, '1S').bid, '3S', 'four trumps, 5: the jump raise to 3♠ is unchanged');
    // Standard chart: a balanced 13-16 no longer passes 1NT (partner may have the limit raise).
    SYS.twoOne = false;
    same(callFor('1S 1N', 'AQ432.K32.K42.32'), 'P', 'balanced 12: pass');
    same(callFor('1S 1N', 'AQ432.K32.KJ4.Q2'), '2D', 'balanced 15: longer minor');
  } finally { Object.assign(SYS, was); }
});
test('2NT: after a transfer, 4-5 points with exactly five offers 3NT (chart E)', () => {
  same(callFor('2N 3D 3H', 'Q32.K8765.432.32'), '3N');
  same(callFor('2N 3D 3H 3N', 'AK2.KQ3.AK42.Q73'), '4H');
  same(callFor('2N 3D 3H 3N', 'AK32.KQ.AK42.Q73'), 'P');
});
test('chart C: over 1♣, four diamonds and a 4-card major bids the major', () => same(callFor('1C', 'J32.KJ32.Q432.32'), '1H'));
test('chart D: responder with 10 or less passes or gives preference', () => {
  same(callFor('1H 1S 2C', 'KJ32.Q32.5432.32'), '2H');
  same(callFor('1H 1S 2C', 'KJ32.32.432.5432'), 'P');
  same(callFor('1H 1S 3H', 'KJ32.32.Q432.J32'), 'P');    // jump rebid, 6-9: sign off
  same(callFor('1H 1S 3H', 'KQ32.32.KQ32.432'), '4H');   // 10+: game
});
test('trainer guides where the chart stops', () => {
  same(callFor('1C 1H 1N 2N', 'K32.Q32.K32.AJ32'), '3N');   // 13: accept the invitation
  same(callFor('3S', 'K32.Q32.J432.432'), 'P');              // pre-empt: pass
  same(callFor('3S', 'A32.K32.A432.432'), '4S');             // 3 aces and kings: game
  same(callFor('2C 2D 2H', '432.432.5432.432'), '4H');
  same(callFor('2H 2N 3H', 'AK32.32.AQ32.K32'), 'P');
});


// ---------- F: competitive ----------
test('competitive: overcalls and doubles', () => {
  same(overcall(parseHand('KQ2.A32.KJ32.Q32'), 3).bid, '1N');
  same(overcall(parseHand('AQ32.2.KJ32.Q432'), 2).bid, 'X');
  same(negDbl(parseHand('KJ32.Q432.32.432'), 0, 1).bid, 'X');
  same(vs1NT(parseHand('AQ432.KJ32.32.32')).bid, '2D');
  same(advance(parseHand('432.Q8432.J32.32'), 0).bid, '1H');
});

test('advancing a takeout double: a 4-card major first; 12+ cue-bids (chart F)', () => {
  same(advance(parseHand('Q432.32.KJ432.32'), 0).bid, '1S');
  same(advance(parseHand('AQ32.K32.KJ32.32'), 0).bid, '2C');
});

// ---------- Whole auctions ----------
test('simulate: 1NT – 2♦ – 2♥ – pass', () => {
  const sim = simulate(parseHand('43.98765.Q53.J52'), parseHand('AK2.QJ3.K842.Q73'), 'N', 'note');
  same(sim.calls, ['1N', 'P', '2D', 'P', '2H', 'P', 'P', 'P']);
  same(sim.contract, '2H');
  same(sim.steps.map(s => s.ans.bid), ['2D', 'P']);
});
test('regression: after South passes, a partner with an opening is not shown as passing', () => {
  // Reported deal: partner has 12 HCP 6-6 and would open 1♠.
  const q = { partner: true, ...simulate(parseHand('J9852.54.A72.K92'), parseHand('AKQ643.-.K98543.5'), 'S', 'note') };
  same(q.calls, ['P', 'P']);
  same(q.contract, null);
  check(!/passed out/.test(outcome(q)), outcome(q));
});
test('a deal where both partners pass is passed out with four passes', () => {
  const sim = simulate(parseHand('J9852.54.A72.K92'), parseHand('Q743.J962.KQ3.J8'), 'S', 'note');
  same(sim.calls, ['P', 'P', 'P', 'P']);
  same(sim.contract, null);
  same(sim.pn.map(x => x.call), ['P']);
  same(outcome({ partner: true, ...sim }), 'Nobody opens: the hand is passed out.');
});
test('legal(): minimum bid and when X / XX are allowed', () => {
  same(legal('N', ['1H', '1S']), { min: bv('1S'), x: true, xx: false });
  same(legal('W', ['1C', 'X', 'P']), { min: bv('1C'), x: false, xx: false });
  same(legal('E', ['1N']), { min: bv('1N'), x: true, xx: false });
  same(legal('S', []), { min: -1, x: false, xx: false });
});
test('the auction ends after three passes, and records its contract', () => {
  const sim = simulate(parseHand('K32.Q32.K432.J32'), parseHand('AQ4.KJ4.A65.Q654'), 'N', 'note');
  same(sim.calls, ['1N', 'P', '2N', 'P', '3N', 'P', 'P', 'P']);
  same(sim.contract, '3N');
  same(sim.steps.map(s => s.ans.bid), ['2N'], 'your pass after 3NT is automatic');
  same(sim.stop, null);
});
test('obvious passes after game are automatic, so these auctions reach a contract', () => {
  same(callFor('1H 1S 2S 4S', 'K2.AQJ32.K32.432'), 'P');
  same(callFor('1N 2N 3N', 'K32.Q32.K432.J32'), 'P');
  same(callFor('1N 4N 6N', 'K32.Q32.K432.J32'), 'P');
  same(callFor('2C 2D 3N', '432.432.5432.432'), 'P');
});
test('when the chart stops, the auction says why', () => {
  // Partner opens 2♣ and you hold 13+: the chart has no response.
  const q = { partner: true, ...simulate(parseHand('K32.QJ2.QJ2.A432'), parseHand('AQ4.AK43.AK3.KQ5'), 'N', 'note') };
  same(q.calls, ['2C', 'P']);
  same(q.contract, null);
  same([q.stop.stop, q.stop.seat], ['gap', 'S']);
  check(/13\+/.test(outcome(q)), outcome(q));
  // "More than one call" and "no call" are told apart.
  same(r1NT(parseHand('AQ432.KJ432.32.2')).stop, 'ambiguous');   // 5-5 majors: transfer to either
  same(rkReply(parseHand('A2.AK32.A32.A432'), 2).stop, 'gap');    // five key cards: no reply
});
test('regression: "new suit first, then support" keeps its promise', () => {
  same(callFor('1H', 'AQ52.J63.K54.A92'), '3N', 'balanced 13-15 with three hearts: 3NT, choice of games');
  const h = 'AQ52.J63.5.AK932';   // 14 HCP, three hearts, four spades, unbalanced
  same(callFor('1H', h), '1S');
  same(callFor('1H 1S 1N', h), '4H', 'opposite a minimum 1NT: support hearts, not 3NT');
  same(callFor('1H 1S 2C', h), '4H');
  same(callFor('1H 1S 2S', h), '4S', 'opener raised spades: the 4-4 fit will do');
  same(callFor('1H 1S 3H', h), '4N', 'opener jumped in hearts (15-19, about 6 losers): your 6 losers say 12 tricks, so ask');
  same(callFor('1H 1S 2N', h), '4N', 'opener has 18-19: 14 + 18 = 32 with a fit, so ask for key cards');
  same(callFor('1H 1S 1N', 'AQ52.Q63.KQ4.A92'), '4H', '17 opposite 11-14 is under 31: game');
});
test('regression: opposite an 18-19 2NT rebid, 7 HCP bids game after a 1NT response too', () => {
  same(callFor('1C 1N 2N', 'Q75.Q63.K842.982'), '3N');   // 7 HCP
  same(callFor('1C 1N 2N', 'Q75.J63.K842.982'), 'P');    // 6 HCP
});

// ---------- The four-seat auction ----------
test('auctionState: whose turn, our calls and theirs', () => {
  const st = auctionState('W', ['P', '1N', '2C']);   // W passes, N opens 1NT, E overcalls: South to call
  same([st.seat, st.partner, st.lho, st.rho], ['S', 'N', 'W', 'E']);
  same(st.ours, ['1N']);
  same(st.theirs, ['P', '2C']);
  same(st.contested, true);
  same(auctionState('N', ['1N', 'P']).contested, false);
});
test('contested auctions go to chart F: overcalls, negative doubles, advances, Cappelletti', () => {
  const h = parseHand('AQ32.2.KJ32.Q432');
  same(chartCall(auctionState('E', ['1H']), h).bid, overcall(h, 2).bid);
  same(chartCall(auctionState('N', ['1C', '1D']), parseHand('KJ32.Q432.432.54')).id, 'F.negative-double');
  const a = parseHand('432.Q8432.J32.32');
  same(chartCall(auctionState('W', ['1C', 'X', 'P']), a).bid, advance(a, 0).bid);
  same(chartCall(auctionState('E', ['1N']), parseHand('AQ432.KJ32.32.32')).id, 'F.cappelletti-2d');
  // After your own call, the chart has nothing more in a contested auction.
  same(chartCall(auctionState('E', ['1H', 'X', '2H', 'P', 'P']), h).stop, 'gap');
});
test('simulate: an opponent who overcalls', () => {
  // North opens 1♣, East overcalls 1♦: South has both majors and makes a negative double.
  const sim = simulate(parseHand('KJ32.Q432.432.54'), parseHand('A54.K65.Q76.AJ32'), 'N', 'note', st => st.calls.length === 1 ? '1D' : 'P');
  same(sim.calls, ['1C', '1D', 'X', 'P']);
  same(sim.steps.map(s => s.ans.id), ['F.negative-double']);
  same([sim.stop.stop, sim.stop.seat], ['gap', 'N']);
});

// ---------- Rule ids ----------
const RULE_ID = /^(OB|[A-H]|LTC|GUIDE)\.[a-z0-9]+(-[a-z0-9]+)*$/;
// Every rule id written in the code, found by reading the source of each global function.
function allRuleIds() {
  const ids = new Set();
  for (const k of Object.getOwnPropertyNames(window)) {
    let f;
    try { f = window[k]; } catch (e) { continue; }
    if (typeof f === 'function') for (const m of String(f).matchAll(/'((?:OB|LTC|GUIDE|[A-H])\.[^']*)'/g)) ids.add(m[1]);
  }
  return ids;
}
test('rule ids: every chart answer has a well-formed id that starts with its chart letter', () => {
  const ids = allRuleIds();
  check(ids.size > 100, `found only ${ids.size} rule ids`);
  for (const id of ids) check(RULE_ID.test(id), `badly formed rule id "${id}"`);
  same(R('2C', 'why', 'A.stayman'), { bid: '2C', why: 'why', id: 'A.stayman', ref: 'A' });
});

// ---------- Invariants over every drill set ----------
// Every "N HCP" in an explanation about your own hand must be your actual HCP.
const HCP_CLAIM = /(?<![-\d]|under )(\d+) HCP/g;
const ASKED = new Set();   // rule ids asked of South in some drill
function checkWhy(why, h, where) {
  check(!/undefined|NaN|null|\[object/.test(why), `${where}: bad text "${why}"`);
  for (const m of why.matchAll(HCP_CLAIM)) check(+m[1] === hcp(h), `${where}: says ${m[1]} HCP, hand has ${hcp(h)}: "${why}"`);
}
// Is calls[i] legal for the seat that makes it? (Bids must outrank the last bid; X only of an
// opponent's bid; XX only of an opponent's double.)
function legalFor(dealer, calls, i) {
  const seats = ['W', 'N', 'E', 'S'], seatOf = k => seats[(seats.indexOf(dealer) + k) % 4];
  const side = s => 'NS'.includes(s) ? 'NS' : 'EW';
  let last = null, lastSeat = null, lb = null;
  for (let k = 0; k < i; k++) {
    if (calls[k] !== 'P') { last = calls[k]; lastSeat = seatOf(k); }
    if (/^\d/.test(calls[k])) lb = calls[k];
  }
  const c = calls[i], opp = lastSeat && side(lastSeat) !== side(seatOf(i));
  if (/^\d/.test(c)) return !lb || bv(c) > bv(lb);
  if (c === 'X') return !!last && /^\d/.test(last) && opp;
  if (c === 'XX') return last === 'X' && opp;
  return c === 'P';
}
function checkQuestion(q, where) {
  const hands = [q.hand, q.partner].filter(Boolean);
  for (const h of hands) {
    same(h.flat().length, 13, where + ' cards');
    h.forEach(s => check(new Set(s).size === s.length, where + ' duplicate card'));
  }
  if (q.partner) for (let s = 0; s < 4; s++) for (const r of q.hand[s]) check(!q.partner[s].includes(r), where + ' shared card');
  // The auction is legal call by call, for whichever seat makes each call.
  q.calls.forEach((c, i) => {
    check(/^([1-7][CDHSN]|P|X|XX)$/.test(c), `${where}: bad call ${c}`);
    check(legalFor(q.dealer, q.calls, i), `${where}: illegal ${c} (call ${i}) in ${q.calls.join(' ')}`);
  });
  check(q.steps.length > 0, where + ' no steps');
  q.steps.forEach((st, k) => {
    check(st.note, `${where} step ${k}: no note`);
    if (st.kind === 'num') {   // an LTC counting step, answered on the number pad
      check(st.opts.includes(st.ans.bid), `${where} step ${k}: answer ${st.ans.bid} is not on the number pad`);
      return;
    }
    const lg = legal(q.dealer, st.calls), b = st.ans.bid;
    check(!/^\d/.test(b) || bv(b) > lg.min, `${where} step ${k}: answer ${b} is insufficient`);
    check(b !== 'X' || lg.x, `${where} step ${k}: answer X is not allowed`);
    check(Object.keys(REF).includes(st.ans.ref), `${where} step ${k}: chart ref "${st.ans.ref}"`);
    check(RULE_ID.test(st.ans.id) && st.ans.id.split('.')[0] === st.ans.ref, `${where} step ${k}: rule id "${st.ans.id}"`);
    checkWhy(st.ans.why, q.hand, `${where} step ${k}`);
  });
  if (q.partner) q.pn.filter(x => !x.auto).forEach((x, k) => checkWhy(x.why, q.partner, `${where} partner call ${k}`));
  check(q.contract === null || /^[1-7][CDHSN]$/.test(q.contract), where + ' contract');
  // A whole-auction drill ends exactly one way: a contract after three passes, passed out,
  // or stopped by the chart with a reason.
  if (q.partner) {
    const passedOut = q.calls.length === 4 && q.calls.every(c => c === 'P');
    same([!!q.contract, passedOut, !!q.stop].filter(Boolean).length, 1, `${where}: how the auction ends (${q.calls.join(' ')})`);
    if (q.contract) same(q.calls.slice(-3), ['P', 'P', 'P'], where + ' ends with three passes');
    if (q.stop) check(/^(ambiguous|gap)$/.test(q.stop.stop) && q.stop.why && /^[NS]$/.test(q.stop.seat), `${where}: stop ${JSON.stringify(q.stop)}`);
  }
  // A deal with no bid at all must really be passed out: four passes, partner has no opening.
  if (q.partner && !q.calls.some(c => /^\d/.test(c))) {
    same(q.calls, ['P', 'P', 'P', 'P'], where + ' passed-out auction');
    same(openingBid(q.partner).bid, 'P', where + ' partner of a passed hand');
  }
}
const SEEDS = 8;
// Every set in both systems; Helvic sets both ways; the weak-two sets with Ogust too.
const VARIANTS = [];
for (const d of SETS.concat(ACOL_SETS)) for (const helvic of d.helvic ? [false, true] : [false]) {
  VARIANTS.push({ d, helvic, ogust: false });
  if (['open-unbal', 'big', 'mixed', 'a-big', 'a-mixed'].includes(d.id) && !helvic) VARIANTS.push({ d, helvic, ogust: true });
  if (['a-nt-resp', 'a-nt-open', 'a-open', 'a-resp', 'a-rebid', 'a-slam', 'a-comp', 'a-mixed'].includes(d.id) && !helvic) VARIANTS.push({ d, helvic, ogust: false, transfers: false, jacoby: false });
  if (['major-resp', 'open-unbal', 'open-bal', 'minor-resp', 'slam', 'mixed', '21'].includes(d.id) && !helvic) VARIANTS.push({ d, helvic, ogust: false, twoOne: true });
  // Every optional convention on at once, in every strong NT drill (2/1 on). Landy and
  // Multi-Landy can't both be on, so twice: once with each. Seeds 1-4, to keep the run short.
  if (!d.acol && !helvic) for (const all of ['landy', 'multiLandy']) VARIANTS.push({ d, helvic, ogust: false, twoOne: true, all, seeds: 4 });
}
// Every option on except the one that excludes `all` (e.g. Landy on, so Multi-Landy off).
const allOptions = all => { const o = {}; for (const k of Object.keys(OPTIONS)) o[k] = true; o[OPTIONS[all].excl] = false; return o; };
// Auctions that stop (seeds 1-4), and how long each set took to deal; checked in their own tests below.
const STOPS = [], TIMES = [];
for (const { d, helvic, ogust, transfers, jacoby, twoOne, all, seeds } of VARIANTS) {
  const name = d.id + (helvic ? ' (Helvic)' : '') + (ogust ? ' (Ogust)' : '') + (transfers === false ? ' (natural)' : '') + (twoOne ? ' (2/1)' : '') + (all ? ` (all options, ${OPTIONS[all].short})` : '');
  const optAll = all ? allOptions(all) : {}, last = seeds || SEEDS;
  test(`set "${name}": ${setSize(d)} good hands for seeds 1-${last}`, () => {
    for (let seed = 1; seed <= last; seed++) {
      const t0 = performance.now(), qs = buildSet(d, seed, { helvic, ogust, transfers, jacoby, twoOne, ...optAll }), ms = performance.now() - t0;
      TIMES.push({ name, seed, ms, first: !!d.mixed && seed === 1 });
      // Record what was asked first, so one failed check can't also hide rules from the coverage test.
      qs.forEach(q => q.steps.forEach(st => { if (st.kind !== 'num') ASKED.add(st.ans.id); }));
      if (seed <= 4) qs.forEach(q => { if (q.stop) STOPS.push(`${name}#${seed}: ${q.calls.join(' ')}: ${q.stop.why}`); });
      const was = { ...SYS }; SYS.acol = !!d.acol; SYS.ogust = ogust; SYS.transfers = !!d.acol && transfers !== false; SYS.jacoby = !!d.acol && jacoby !== false; SYS.twoOne = !d.acol && !!twoOne; for (const k of Object.keys(OPTIONS)) SYS[k] = !d.acol && (!!optAll[k] || d.opt === k);
      if (d.opt && OPTIONS[d.opt].excl) SYS[OPTIONS[d.opt].excl] = false;   // as buildSet does
      try {
      same(qs.length, setSize(d), `seed ${seed} size`);
      const keys = new Set(qs.map(q => JSON.stringify(q.hand)));
      check(keys.size === qs.length || /comp|mixed/.test(d.id), `seed ${seed}: repeated hand`);
      if (!d.slam) qs.forEach((q, i) => check(!slamHand(q), `${name}#${seed}/${i}: a slam hand in a non-slam drill`));
      qs.forEach((q, i) => checkQuestion(q, `${name}#${seed}/${i}`));
      } finally { Object.assign(SYS, was); }
    }
  });
}
// Speed, apart from the checks above, with room for a slow or busy computer: a set takes
// about a second; these limits only catch a real slowdown (a recipe that rarely succeeds).
// Mixed deals every drill once, on first use.
test('every set is dealt quickly', () => {
  const slow = TIMES.filter(t => t.ms >= (t.first ? 10000 : 5000)).map(t => `${t.name} seed ${t.seed}: ${t.ms.toFixed(0)} ms`);
  const top = TIMES.filter(t => !t.first).sort((a, b) => b.ms - a.ms)[0];
  if (top) info('slowest set', `${top.name} seed ${top.seed}: ${top.ms.toFixed(0)} ms (limit 5000)`);
  same(slow, [], 'sets dealt too slowly');
});
// Every rule on the chart must be practised: each one is asked of you in some drill within
// the first few deals. The only exceptions are calls that are always partner's in the drills
// (you see them in the whole hand at the end).
const PARTNER_ONLY = new Set(['GUIDE.redouble-raise']);
test('rule coverage: every chart rule is asked of you in some drill (seeds 1-8)', () => {
  const all = allRuleIds(), never = [...all].filter(id => !ASKED.has(id) && !PARTNER_ONLY.has(id)).sort();
  info('rule coverage', `${all.size - never.length - PARTNER_ONLY.size} of ${all.size - PARTNER_ONLY.size} chart rules are asked of you.`);
  same(never, [], 'never asked');
});
// Known gaps in the chart, waiting for a decision (see "Still open" in docs/CHART-QUESTIONS.md).
// A stop with one of these reasons is listed, not failed; any other stop fails.
const KNOWN_GAPS = [
  'More than one outside feature to show.',   // weak two – 2NT ask, opener has two outside features
];
test('no drill auction stops early: every hand reaches a contract (seeds 1-4)', () => {
  const known = STOPS.filter(s => KNOWN_GAPS.some(g => s.endsWith(': ' + g)));
  if (known.length) info('known chart gaps (auction stops, decision pending)', known.join('\n       '));
  same(STOPS.filter(s => !known.includes(s)), [], 'auctions that stop');
});
test('Acol options: Helvic opposite a weak NT needs 9+ to pass for values; Ogust and features both work', () => {
  const was = { ...SYS };
  try {
    SYS.acol = true;
    const eight = parseHand('J86.Q752.K93.Q84');   // 8 HCP, 4333: a wriggle, not values
    same(ntDoubledResp(eight, true).bid, 'P', 'wriggle pass');
    same(helvicType(eight), 'wriggle', '8 HCP is weak opposite 12-14');
    same(helvicType(parseHand('K86.Q752.K93.Q84')), 'values', '10 HCP is values');
    const wt = parseHand('84.KQJ963.K72.85');   // 9 HCP, good suit, outside king
    SYS.ogust = true; same(wtAns(wt, 2).bid, '3S', 'Ogust: max, good');
    SYS.ogust = false; check(wtAns(wt, 2).id === 'E.weak-two-answer', 'features answer when Ogust is off');
    const qs = buildSet(ACOL_SETS.find(d => d.id === 'a-our-nt'), 1, { helvic: true });
    check(qs.some(q => q.steps.some(st => st.ans && /helvic/.test(st.ans.id || ''))), 'Helvic rules asked in the Acol drill');
  } finally { Object.assign(SYS, was); }
});
test('buildSet is deterministic for a seed', () => {
  for (const d of SETS) same(JSON.stringify(buildSet(d, 3)), JSON.stringify(buildSet(d, 3)), d.id);
});
test('regression: the same seed deals the same hands on a slow device', () => {
  // The friend's version stopped dealing after 500 ms, so slow phones got different hands.
  const realNow = Date.now, realPerf = performance.now.bind(performance);
  for (const d of SETS) {
    const fast = JSON.stringify(buildSet(d, 2));
    let t = 0;
    Date.now = () => (t += 50);
    performance.now = () => (t += 50);
    try { same(JSON.stringify(buildSet(d, 2)), fast, d.id); }
    finally { Date.now = realNow; performance.now = realPerf; }
  }
});
test('every drill deals 15 hands, Mixed included', () => {
  for (const d of SETS) same(setSize(d), 15, d.id);
});
test('Mixed: a hand from every drill in each deal', () => {
  const M = SETS.find(d => d.id === 'mixed'), n = M.sources.length, seen = new Set();
  const a = buildSet(M, 1).map(q => q.src), b = buildSet(M, 2).map(q => q.src);
  same(new Set(a).size, Math.min(15, n), 'seed 1: every drill');
  same(new Set(b).size, Math.min(15, n), 'seed 2: every drill');
  for (let s = 1; s <= 2; s++) buildSet(M, s).forEach(q => seen.add(q.src));
  same(seen.size, n, 'a few deals in a row cover every drill');
});
test('our 1NT doubled, chart system: weak and 5-5 runs to the lower suit', () => {
  // Hands are [clubs, diamonds, hearts, spades]. ♠Q10852 ♥J10963 ♦4 ♣72: 3 HCP.
  const h = [[7, 2], [4], [11, 10, 9, 6, 3], [12, 10, 8, 5, 2]];
  const r = ntDoubledResp(h, false);
  same(r.bid, '2H', 'hearts and spades: 2H');
  const h2 = [[7, 2], [11, 10, 9, 6, 3], [4], [12, 10, 8, 5, 2]];
  same(ntDoubledResp(h2, false).bid, '2D', 'diamonds and spades: 2D');
});
test('after our redouble and their run, 5-5 bids the better suit when the lower is clearly better', () => {
  // The auction from the screenshot: 1C (X) XX (1H) P (P) to South. Hands are [clubs, diamonds, hearts, spades].
  const calls = ['1C', 'X', 'XX', '1H', 'P', 'P'];
  const q = [[11], [14, 13, 12, 10, 6], [8, 5], [11, 10, 5, 4, 3]];   // spades J10543, diamonds AKQ106
  same(penaltyFollow('S', calls, q, 'N').bid, '2D', 'AKQ diamonds beat J-high spades');
  const r = [[11], [14, 10, 6, 4, 2], [8, 5], [13, 10, 5, 4, 3]];     // spades K10543, diamonds A10642
  same(penaltyFollow('S', calls, r, 'N').bid, '1S', 'similar suits: higher-ranking first');
});
test('opener 11-14 with 6-4: show a 4-card major below the barrier, otherwise rebid the six', () => {
  // Hands are [clubs, diamonds, hearts, spades].
  const a = [[13, 4], [14, 12, 10, 7, 6, 3], [5], [13, 11, 8, 4]];          // 4-1-6-2, 13 HCP
  same(rebid(a, 1, 2, 1).bid, '1S', '1D-1H: 1S');
  const b = [[13, 4], [14, 12, 10, 7, 6, 3], [13, 11, 8, 4], [5]];          // 1-4-6-2
  same(rebid(b, 1, 3, 1).bid, '2D', '1D-1S: 2H would be a reverse; no fit yet, so the losers don\'t count: rebid 2D');
  const b6 = [[13, 4], [12, 10, 9, 7, 6, 3], [13, 11, 8, 4], [5]];           // 1-4-6-2, 6 losers
  same(rebid(b6, 1, 3, 1).bid, '2D', '1D-1S with 6 losers: 2D');
  const b7 = [[12, 11], [12, 10, 9, 7, 6, 3], [11, 9, 8, 4], [14]];         // 1-4-6-2, 11 HCP, 7 losers
  check(losers(b7) >= 7, 'b7 has 7 losers');
  same(rebid(b7, 1, 3, 1).bid, '2D', '1D-1S with 7 losers: 2H would be a reverse, so 2D');
  const c = [[4], [7, 5], [13, 11, 8, 4], [14, 12, 10, 7, 6, 3]];           // 6-4-2-1 in the majors
  same(rebid(c, 3, 0, 2).bid, '2H', '1S-2C: 2H is below 2S');
  const d = [[14, 12, 10, 7, 6, 3], [13, 4], [5], [13, 11, 8, 4]];          // 4-1-2-6 clubs
  same(rebid(d, 0, 2, 1).bid, '1S', '1C-1H: 1S');
});
test('transfer then 2NT: opener with 3+ in the major bids 3M with 15, 4M with 16-17', () => {
  // Hands are [clubs, diamonds, hearts, spades].
  const min3 = [[13, 9, 4], [14, 10, 6, 2], [12, 11, 5], [13, 8, 3]];   // 15 HCP, three spades
  same(sysCall(['1N', '2H', '2S', '2N'], min3).bid, '3S', '15 with three spades: 3S');
  const max3 = [[14, 9, 4], [14, 10, 6, 2], [14, 11, 5], [13, 8, 3]];   // 16 HCP, three spades
  same(sysCall(['1N', '2H', '2S', '2N'], max3).bid, '4S', '16 with three spades: 4S');
  const min2 = [[13, 9, 4, 3], [14, 10, 6, 2], [12, 11, 5], [13, 8]];   // 15 HCP, two spades
  same(sysCall(['1N', '2H', '2S', '2N'], min2).bid, 'P', '15 with two spades: pass');
  same(sysCall(['1N', '2D', '2H', '2N'], [[13, 9, 4], [14, 10, 6, 2], [13, 8, 3], [12, 11, 5]]).bid, '3H', 'hearts too');
});
test('opener 11-14: a 7-card suit jump rebids like 15-19; losers alone do not (no fit yet)', () => {
  // Hands are [clubs, diamonds, hearts, spades].
  const seven = [[9, 4], [8], [10, 6, 3], [14, 13, 10, 9, 7, 5, 2]];      // 7 spades, 7 HCP + ... = AK = 7
  seven[0] = [14, 4];                                                    // add the club ace: 11 HCP
  same(rebid(seven, 3, 0, 2).bid, '3S', '1S-2C: seven spades jump to 3S');
  const sixLosers = [[14, 4], [5], [13, 8, 3, 2], [14, 12, 10, 9, 7, 5]].map(x => x);  // 6-4-1-2
  sixLosers[3] = [14, 13, 11, 9, 7, 5]; sixLosers[2] = []; sixLosers[1] = [13, 8, 3, 2]; sixLosers[0] = [12, 4, 2];   // 6-0-4-3, 13 HCP, 5 losers
  check(losers(sixLosers) <= 5, 'test hand has 5 losers or fewer');
  same(rebid(sixLosers, 3, 0, 2).bid, '2S', '1S-2C: six spades and 5 losers, but no fit yet: 2S');
  const plain6 = [[13, 4, 2], [12, 5], [8, 3], [14, 12, 10, 9, 7, 5]];    // 6-2-2-3, 11 HCP, 8 losers
  same(rebid(plain6, 3, 0, 2).bid, '2S', 'ordinary six-card minimum: 2S');
});
test('responder after opener rebids a six-card major: Qx is support, 10-12 invites', () => {
  const qx = [[13, 10, 6, 3], [14, 9, 7, 4], [13, 5, 2], [12, 6]];       // 2 spades (Qx), 3 hearts, 4-4 minors: 12 HCP
  same(respAfterRebid(qx, ['1S', '2D', '2S']).bid, '3S', 'Qx and 12: invite 3S');
  const small = [[13, 10, 6, 3], [14, 9, 7, 4], [8, 5, 2], [6, 2]];       // xx in spades, 10 HCP
  same(respAfterRebid(small, ['1S', '2D', '2S']).bid, 'P', 'small doubleton and 10: pass');
});
test('competitive: pre-emptive minor raise and raising a weak jump overcall', () => {
  const minor = [[8, 3], [13, 10, 9, 6, 4, 2], [9, 7, 5], [10, 4]];        // six diamonds, 3 HCP? K = 3 -> add a jack
  minor[3] = [11, 4];                                                      // 4 HCP
  same(negDbl(minor, 1, 3).bid, '3D', '1D (1S): 3D');
  const three = [[9, 6, 3], [13, 8, 4, 2], [12, 7, 5], [10, 8, 4]];        // three spades
  same(wjoRaise(three, 2, '2S').bid, '3S', '1H (2S): 3 spades -> 3S');
  const four = [[9, 6], [13, 8, 4, 2], [12, 7, 5], [10, 8, 4, 2]];         // four spades
  same(wjoRaise(four, 2, '2S').bid, '4S', '1H (2S): 4 spades -> 4S');
  const none = [[9, 6, 3, 2], [13, 8, 4, 2], [12, 7, 5, 3], [10]];
  same(wjoRaise(none, 2, '2S').bid, 'P', 'no fit: pass');
});
test('after the unassuming cue bid: 13+ HCP or 6 losers jumps to game', () => {
  // Hands are [clubs, diamonds, hearts, spades]. ♠AKQ752 ♥Q4 ♦4 ♣J1086: 12 HCP, 6 losers.
  const h = [[11, 10, 8, 6], [4], [12, 4], [14, 13, 12, 7, 5, 2]];
  same(ucbOvercaller(h, '1S', '2H').bid, '4S', '6 losers: 4S');
  const m = [[11, 10, 8], [9, 4], [12, 4, 3], [14, 13, 7, 5, 2]];       // 5-3-2-3, 11 HCP, 8 losers
  same(ucbOvercaller(m, '1S', '2H').bid, '2S', 'minimum: 2S');
});
test('after a minimum rebid: invite with 13-14, game with 15+', () => {
  // ♠AQ8 ♥1098 ♦KQ1098 ♣Q8 after 1C (1H) P (2C) P (2H) P: 13 HCP, 7 losers -> 3H, not 4H.
  const inv = parseHand('AQ8.1098.KQ1098.Q8');
  same(ucbAfterMin(inv, 2, '2H').bid, '3H', '13 flat: invite');
  same(ucbAfterMin(inv, 2, '3H').bid, 'P', 'rebid already at the 3-level: pass');
  same(ucbAfterMin(parseHand('AQ8.1098.KQ109.KJ8'), 2, '2H').bid, '4H', '15: game');
  same(ucbAfterMin(parseHand('A98.1098.KQ1098.Q8'), 2, '2H').bid, 'P', '11: pass');
  // Overcaller: accept with 11-12 or 7 losers, else pass.
  same(ucbInviteAnswer(parseHand('J652.AQ654.J72.3'), 2, '3H').bid, 'P', '8 HCP, 8 losers: decline');
  same(ucbInviteAnswer(parseHand('K652.AQ654.J72.3'), 2, '3H').bid, '4H', '11 HCP: accept');
  same(ucbInviteAnswer(parseHand('J652.AQ6543.72.3'), 2, '3H').bid, '4H', '7 losers: accept');
});
test('with a fit, shape counts: losers can push a minimum into game', () => {
  // ♠98543 ♥A ♦AKQJ73 ♣Q as 1S - 2S: 16 HCP, 4 losers -> 4S. Hands are [clubs, diamonds, hearts, spades].
  const h = [[12], [14, 13, 12, 11, 7, 3], [14], [9, 8, 5, 4, 3]];
  same(sysCall(['1S', '2S'], h).bid, '4S', '4 losers opposite a simple raise: game');
  const flat = [[13, 4, 2], [12, 8, 3], [14, 9], [14, 13, 7, 5, 3]];     // 16 HCP, 7 losers
  same(sysCall(['1S', '2S'], flat).bid, '3S', 'flat 16: game try as before');
});
test('Mixed: most slam hands are small slams', () => {
  const M = SETS.find(d => d.id === 'mixed'); let six = 0, seven = 0;
  for (let s = 1; s <= 30; s++) buildSet(M, s).filter(q => q.src === 'slam').forEach(q => { if (/^6/.test(q.contract || '')) six++; if (/^7/.test(q.contract || '')) seven++; });
  check(six > seven, `small ${six}, grand ${seven}`);
});
test('any 1-suit auction: a fit plus losers reaches game (1H 1S 2D with 6 losers: 5D)', () => {
  // ♠AQ843 ♥- ♦86432 ♣A85: 10 HCP, 6 losers. Opener's 2♦ shows 4+ diamonds and about 7 losers.
  const h = [[14, 8, 5], [8, 6, 4, 3, 2], [], [14, 12, 8, 4, 3]];
  same(sysCall(['1H', '1S', '2D'], h).bid, '5D');
  same(sysCall(['1H', '1S', '2D', '5D'], [[13, 4], [14, 12, 9, 5], [14, 13, 9, 7, 2], [9, 6]]).bid, 'P', 'opener passes the game');
  const flat = [[14, 8, 5], [8, 6, 4, 3], [9, 2], [14, 12, 8, 4]];   // 4-2-4-3, 8 losers: no upgrade
  check(sysCall(['1H', '1S', '2D'], flat).bid !== '5D', 'flat hand stays low');
});
test('Mixed rotates through each drill\'s hand types: Cappelletti and unbalanced 2♣ come up', () => {
  const M = SETS.find(d => d.id === 'mixed'), ids = new Set();
  for (let s = 1; s <= 30; s++) buildSet(M, s).forEach(q => q.steps.forEach(st => ids.add(st.ans.id)));
  check([...ids].some(id => /^F\.cappelletti/.test(id)), 'Cappelletti in 30 Mixed deals');
  const B = SETS.find(d => d.id === 'big'), bi = new Set();
  for (let s = 1; s <= 4; s++) buildSet(B, s).forEach(q => q.steps.forEach(st => bi.add(st.ans.id)));
  check(bi.has('E.2c-rebid-suit') && bi.has('GUIDE.2c-rebid-answer'), 'unbalanced 2♣ auctions in the Strong openings drill');
});
test('2NT, transfer, then 3NT with exactly five cards even with a singleton', () => {
  same(choice2N([[11], [11, 10, 9, 7, 6, 4], [13], [10, 9, 7, 5, 4]], 3), true);
});
test('competitive auctions count losers too: support double, invited, 5 losers accepts', () => {
  // ♠A43 ♥- ♦Q862 ♣KQJ982 (12 HCP, 5 losers) after 1♣ (P) 1♠ (2♥) X (P) 3♠.
  const h = [[13, 12, 11, 9, 8, 2], [12, 8, 6, 2], [], [14, 4, 3]];
  same(supAfterInvite(h, 3, '3S').bid, '4S');
  const flat = [[13, 12, 9, 8], [12, 8, 6], [9, 4, 2], [14, 4, 3]];    // 3-3-3-4, 11 HCP, 8 losers
  same(supAfterInvite(flat, 3, '3S').bid, 'P');
});
test('responder with 4+ support: 7 losers counts as 13+, and a good side suit is shown first', () => {
  // ♠AK8432 ♥98432 ♦K8 ♣- opposite 1♥: 10 HCP, 5 losers -> 1♠ first.
  const h = [[], [13, 8], [9, 8, 4, 3, 2], [14, 13, 8, 4, 3, 2]];
  same(r1M(h, 2).bid, '1S');
  const j = [[13, 8, 4], [12, 8], [9, 8, 4, 3], [14, 12, 8, 4]];   // 4-4-2-3, 11 HCP, 8 losers: still 3♣
  same(r1M(j, 2).bid, '3C');
});
test('never repeat partner\'s bid: when the wanted game is already bid, pass', () => {
  const h = parseHand('K963.KQJ84.KJ8.K');
  same(sysCall(['1S', '2H', '4H'], h).bid, 'P');
});
test('Smolen over 2NT too: 2NT 3♣ 3♦ 3♥ shows five spades', () => {
  same(sysCall(['2N', '3C', '3D'], parseHand('KJ832.Q854.32.42')).bid, '3H');   // 4 hearts, 5 spades
  same(sysCall(['2N', '3C', '3D', '3H'], parseHand('A94.K3.AK743.AK10')).bid, '4S');
  same(sysCall(['2N', '3C', '3D', '3H'], parseHand('A9.K43.AK743.AK10')).bid, '3N');
});
test('shape counts for responding: 4-5 HCP with 9 losers or fewer responds', () => {
  same(r1m(parseHand('-.KQ532.8543.8653'), 1).bid, '1H');          // 5 HCP, 8 losers
  same(r1m(parseHand('Q32.J432.8543.J3'), 1).bid, 'P');            // 4 HCP, flat: pass
});
test('over 1♣/1♦, two 5-card suits: bid the higher-ranking first', () => {
  same(r1m(parseHand('-.A8543.K10743.A72'), 0).bid, '1H');   // 5-5 red: hearts first
  same(r1m(parseHand('AJ543.KQ543.32.2'), 0).bid, '1S');     // 5-5 majors: spades first
  same(r1m(parseHand('A543.KQ43.432.32'), 1).bid, '1H');     // 4-4 majors: up the line
});
test('1M - 3NT: three-card support, 13-15 balanced; opener chooses', () => {
  same(r1M(parseHand('64.KQ5.A75.KJ975'), 2).bid, '3N');
  same(sysCall(['1H', '3N'], parseHand('K2.AJ843.K74.Q32')).bid, 'P');    // 5-3-3-2: pass
  same(sysCall(['1H', '3N'], parseHand('K2.AJ8432.K74.Q3')).bid, '4H');   // six hearts: 4H
});
test('regression: after 1♠ – 1NT, opener\'s 2♦ is not a jump (no 5♦ on losers)', () => {
  check(sysCall(['1S', '1N', '2D'], parseHand('92.A108432.A542.4')).bid !== '5D');
});
test('Acol: openings, 1NT responses, raises and RKCB follow the Acol chart', () => {
  const was = { ...SYS }; SYS.acol = true;
  try {
    same(openingBid(parseHand('AJ83.AJ.K63.9732')).bid, '1N', '12-14 balanced: 1NT');
    same(openingBid(parseHand('AJ83.AJ.KQ3.Q732')).bid, '1S', '16 balanced: a suit (equal length: spades over clubs)');
    same(openingBid(parseHand('AJ83.AJ84.K3.Q73')).bid, '1H', '4-4 majors: hearts first');
    same(sysCall(['1N'], parseHand('K32.Q32.A432.Q32')).bid, '2S', '11: McKendrick');
    same(sysCall(['1N'], parseHand('K32.Q32.A432.K32')).bid, '2N', '12: 2NT');
    same(sysCall(['1H'], parseHand('K32.Q432.Q432.K2')).bid, '3H', '4-card support, 10-12: 3♥');
    same(sysCall(['1H', '4H', '4N'], parseHand('Q986.AQ52.J75.A3')).bid, '5S', 'RKCB: two key cards with the trump queen');
    same(sysCall(['1S', '2N', '3N', '4N'], parseHand('AQJ94.85.KQ93.A8')).bid, '5S', 'RKCB after Jacoby: ♠A ♣A and the ♠Q');
  } finally { Object.assign(SYS, was); }
});
test('Ogust: the weak-two opener answers by strength and suit quality', () => {
  const was = { ...SYS }; SYS.ogust = true;
  try {
    same(wtAns(parseHand('KQ10943.32.432.32'), 3).bid, '3D', 'minimum, good suit');
    same(wtAns(parseHand('KJ10943.A2.432.32'), 3).bid, '3H', 'maximum, poor suit');
  } finally { Object.assign(SYS, was); }
});
test('only the slam drills keep slam hands', () => {
  same(SETS.filter(d => d.slam).map(d => d.id), ['slam', 'mixed']);
});
test('four-hand drills: the opponents bid and South makes every decision', () => {
  const southTurn = (q, n) => ['W', 'N', 'E', 'S'][(['W', 'N', 'E', 'S'].indexOf(q.dealer) + n) % 4] === 'S';
  for (const id of ['pen', 'their-nt', 'our-nt', 'ucb', 'support']) {
    const qs = buildSet(SETS.find(d => d.id === id), 1, { helvic: id === 'our-nt' });
    check(qs.some(q => q.on.length), `${id}: the opponents never bid`);
    check(qs.every(q => q.steps.every(st => southTurn(q, st.calls.length))), `${id}: a step is not at South's turn`);
  }
});
test('buildSet survives a recipe that never deals', () => {
  const qs = buildSet({ id: 'broken', recipes: [() => null, SETS[0].recipes[0]] }, 1);
  same(qs.length, SET_SIZE);
});

// ---------- Fuzz: random deals through the whole chart ----------
test('fuzz: 20,000 random deals never throw, bid illegally, or stop without a reason', () => {
  const rng = mulberry(2024);
  const deck = [];
  for (let s = 0; s < 4; s++) for (let r = 2; r <= 14; r++) deck.push([s, r]);
  for (let t = 0; t < 20000; t++) {
    shuffle(rng, deck);
    const hs = [0, 1].map(k => { const h = [[], [], [], []]; deck.slice(k * 13, k * 13 + 13).forEach(([s, r]) => h[s].push(r)); h.forEach(x => x.sort((a, b) => b - a)); return h; });
    const seq = [];
    for (let g = 0, who = 0; g < 30; g++, who ^= 1) {
      const c = sysCall(seq, hs[who]);
      if (!isCall(c)) {
        check(/^(ambiguous|gap)$/.test(c.stop) && typeof c.why === 'string' && c.why.length > 10, `no call and no reason after ${seq.join(' ')}`);
        break;
      }
      check(c.auto || RULE_ID.test(c.id), `rule id "${c.id}" after ${seq.join(' ')}`);
      const lb = [...seq].reverse().find(x => /^\d/.test(x));
      check(!/^\d/.test(c.bid) || !lb || bv(c.bid) > bv(lb), `insufficient ${c.bid} after ${seq.join(' ')}`);
      if (!c.auto) checkWhy(c.why, hs[who], seq.join(' ') + ' -> ' + c.bid);
      seq.push(c.bid);
      if (c.bid === 'P') break;
    }
  }
});

test('Acol: 6-5 comes alive: 1♣ – 1♠ – 2♥ reverse with 15 and six clubs, five hearts; game after preference', () => {
  const was = { ...SYS };
  try {
    SYS.acol = true;
    const h = parseHand('2.AKQ106.3.AQ8763');
    same(acolSysCall(['1C', '1S'], h).bid, '2H', 'show the hearts');
    same(acolSysCall(['1C', '1S', '2H', '3C'], h).bid, '5C', '3 losers: game after preference');
    same(acolSysCall(['1C', '1S', '2H', '3H'], h).bid, '4H', 'game after the heart raise');
  } finally { Object.assign(SYS, was); }
});
test('Acol: never skip a four-card major: 1♦ – 2♣ – 2♥ with 13, and responder\'s answers', () => {
  const was = { ...SYS };
  try {
    SYS.acol = true;
    const h = parseHand('3.K864.AKQJ6.1065');
    same(acolSysCall(['1D', '2C'], h).bid, '2H', 'show the hearts');
    same(acolSysCall(['1D', '2C', '2H'], parseHand('A72.QJ53.4.KQ982')).bid, '4H', 'fit and 12: game');
    same(acolSysCall(['1D', '2C', '2H'], parseHand('J72.Q53.84.AKJ92')).bid, '2N', 'no fit, 11: 2NT');
  } finally { Object.assign(SYS, was); }
});
test('Acol review: the strong NT principles apply to Acol too', () => {
  const was = { ...SYS };
  try {
    SYS.acol = true;
    const P = parseHand;
    same(acolOpening(P('AQ862.KQ842.32.2')).bid, '1S', 'rule of 20: 11 HCP 5-5 opens, the higher suit');
    same(acolOpening(P('AKJ62.AQJ84.32.2')).bid, '1S', '5-5 majors: 1♠');
    same(acolR1(P('KQ32.86.AT7.T976'), 0).bid, '1S', 'never skip a four-card major over 1♣');
    same(acolR1(P('AK9.-.AJ954.QJ985'), 2).bid, '2D', '5-5 response: the higher suit');
    same(acolR1(P('QJT84.Q9874.Q6.J'), 3).bid, '4S', 'five trumps and 7 losers: game');
    same(acolR1(P('K32.Q432.Q432.K2'), 2).bid, '3H', 'flat 10 with four trumps: still 3♥');
    same(acolSysCall(['1N', '2C', '2H', '2S'], P('A985.AK75.T8.KT3')).bid, 'P', 'Stayman then 2♠ is the weak sign-off');
    same(acolSysCall(['1N', '2C', '2H', '2N'], P('AJ65.KQ32.84.K32')).bid, '4S', '2♥ – 2NT: four spades too, 13+: 4♠');
    same(acolSysCall(['1H', '3N'], P('Q4.AQ9632.6.AQ85')).bid, '4H', '1♥ – 3NT with six hearts, unbalanced: 4♥');
    same(acolSysCall(['1D', '2D'], P('K4.J85.AQ93.AK92')).bid, '2N', 'balanced 17 after a minor raise: 2NT, not 3♦');
    same(acolSysCall(['1D', '1H', '1S'], P('4.KQ8753.AJ4.872')).bid, '2H', 'responder rebids a six-card major');
    same(acolIgnore(P('AJ864.KQJT74.J.2'), 1, '1H').bid, '1S', 'never bid their suit: show the other one');
    same(acolSysCall(['1S', '2D', '4D', '4N', '5H'], P('KQ84.AKQ.K987.A6')).bid, '5N', 'RKCB: all five key cards and the queen');
    same(acolSysCall(['1S', '2D', '4D', '4N', '5H', '5N', '6C'], P('KQ84.AKQ.K987.A6')).bid, '7S', 'the grand slam is in the agreed major, not the side suit');
    same(acolSysCall(['1H', '1S', '2D'], P('JT3.Q9.Q76.A9542')).bid !== undefined, true, 'no crash');
  } finally { Object.assign(SYS, was); }
});
test('Acol: weak six-card minor over partner\'s minor rebid: pass with a doubleton, rebid with a singleton', () => {
  const was = { ...SYS };
  try {
    SYS.acol = true;
    same(acolSysCall(['1C', '1D', '2C'], parseHand('K107.A7.J108432.65')).bid, 'P', 'doubleton club: pass 2♣');
    same(acolSysCall(['1C', '1D', '2C'], parseHand('K107.A73.J108432.6')).bid, '2D', 'singleton club: 2♦');
  } finally { Object.assign(SYS, was); }
});
test('Acol: no fit and no stopper: a forcing new suit instead of 2NT', () => {
  const was = { ...SYS };
  try {
    SYS.acol = true; SYS.jacoby = true;
    same(acolSysCall(['1S', '2D', '2S'], parseHand('9.962.AQT86.AQ85')).bid, '3C', 'no heart stopper, singleton spade: 3♣');
    same(acolSysCall(['1S', '2D', '2S', '3C'], parseHand('AKJ652.K73.4.K92')).bid, '3N', 'opener with a heart stopper: 3NT');
    same(acolSysCall(['1S', '2D', '2S'], parseHand('97.KJ2.AQT86.Q85')).bid, '2N', 'stoppers and no singleton: 2NT');
  } finally { Object.assign(SYS, was); }
});
test('Acol: shape responses: a weak 6-5 responds; the 2-level still needs 9+', () => {
  const was = { ...SYS };
  try {
    SYS.acol = true; SYS.jacoby = true;
    same(acolR1(parseHand('Q64.J4.63.KQ8532'), 3).bid, '1N', '8 HCP, six clubs over 1♠: 1NT (2-level needs 9+)');
    same(acolR1(parseHand('6.T9543.KT9732.5'), 0).bid, '1D', '3 HCP 6-5 with 7 losers over 1♣: 1♦');
    same(acolR1(parseHand('Q64.J4.632.K8532'), 3).bid, '1N', '5 HCP five clubs, 8 losers: still 1NT');
  } finally { Object.assign(SYS, was); }
});

test('Acol: opener\'s new suit after a 2-level response is forcing; minor raise to 3 looks for 3NT', () => {
  const was = { ...SYS };
  try {
    SYS.acol = true; SYS.jacoby = true;
    const A = (seq, h) => acolAfter1Suit(seq, parseHand(h)).bid;
    same(A(['1S', '2D'], 'AKJ85.A876.K.Q98'), '2H', '17 HCP, 5-4: 2♥ (forcing), not a 3♥ jump shift');
    same(A(['1S', '2D', '2H'], 'Q4.K543.AJ832.75'), '3H', 'four hearts, minimum: raise, never pass');
    same(A(['1S', '2D', '2H'], 'Q74.K5.AJ832.754'), '2S', 'three spades, minimum: preference');
    same(A(['1S', '2D', '2H', '2S'], 'AKJ85.A876.K.Q98'), '4S', '17 opposite preference: game');
    same(A(['1S', '2C', '2D'], '74.Q5.K84.AJ8432'), '3C', 'no fit: rebid six clubs, never pass');
    same(A(['1D', '3D'], 'A.KQ.AJT843.K872'), '3H', 'singleton ace: show the heart stopper on the way to 3NT');
    same(A(['1D', '3D', '3H'], 'Q73.85.KQ52.AJ43'), '3N', 'spades and clubs stopped: 3NT');
    same(A(['1D', '3D', '3H'], '873.A5.KQ52.QJ43'), '4D', 'no spade stopper: 4♦');
    same(A(['1D', '3D', '3H', '4D'], 'A.KQ.AJT843.K872'), '5D', '5 losers: 5♦');
  } finally { Object.assign(SYS, was); }
});

test('Acol: over their 1NT, a long shapely suit overcalls with 8+', () => {
  const was = { ...SYS };
  try {
    SYS.acol = true;
    same(acolVs1NT(parseHand('AJ84.KT76432.4.J')).bid, '2H', '9 HCP, seven hearts, 6 losers: 2♥');
    same(acolVs1NT(parseHand('Q84.KT7643.Q4.J2')).bid, 'P', '8 HCP, six poor hearts, 8 losers: pass');
    same(acolVs1NT(parseHand('84.KT76432.43.J2')).bid, 'P', 'under 8 HCP: pass');
  } finally { Object.assign(SYS, was); }
});

test('5CM: over 1♦, four hearts and four clubs: 1♥, not 2♣', () => {
  same(r1m(parseHand('AT6.Q972.A4.KT83'), 1).bid, '1H', '13 HCP 3-4-2-4: 1♥');
  same(r1m(parseHand('AT6.Q972.4.KT832'), 1).bid, '2C', 'five clubs and 9+: 2♣ still first');
});

test('control bids (traditional): after Jacoby, cheapest ace or void first; RKCB once every suit is controlled', () => {
  same(callFor('1S 2N 3D', 'KQJ85.Q8742.AK10.-'), '4C', 'club void: control bid, not RKCB');
  same(callFor('1S 2N 3D 4C', 'A9743.A5.7.KQ862'), '4H', 'partner shows the ♥A');
  same(callFor('1S 2N 3D 4C', 'A9743.K5.7.KQ862'), '4S', 'no ace or void to show: 4♠');
  same(callFor('1S 2N 3D 4C 4H', 'KQJ85.Q8742.AK10.-'), '4N', 'every suit controlled: RKCB');
  same(callFor('1S 2N 3D 4C 4S', 'KQJ85.Q8742.AK10.-'), 'P', 'hearts unguarded: stop');
});

test('splinters: 1M – double jump = 4+ trumps, game values up to 15, shortness; opener counts working points', () => {
  same(callFor('1S', 'K852.A963.4.KJ92'), '4D', 'singleton diamond: 4♦ splinter');
  same(callFor('1H', '4.KJ52.AQ93.K852'), '3S', 'over 1♥, 3♠ is the spade splinter');
  same(callFor('1S', 'K852.A963.K.QJ92'), '2N', 'singleton king: no splinter, Jacoby');
  same(callFor('1S 4D', 'AKJ85.K42.KQ.J52'), '4S', 'wasted ♦KQ: sign off');
  same(callFor('1S 4D', 'AQJ852.AK4.75.K5'), '4N', 'nothing wasted, every suit controlled: RKCB');
  same(callFor('1S 4D 4S', 'K852.A963.4.KJ92'), 'P', 'opener signed off');
});

test('after opener\'s jump rebid in his major, a fit and 31+ asks with RKCB', () => {
  same(callFor('1S 2H 3S', 'AQT74.AKQ54.A.J5'), '4N', '20 HCP opposite 15+, five spades: 4NT');
  same(callFor('1S 2H 3S', '74.AKQ54.K92.J53'), '4S', '13 HCP: game');
  const was = { ...SYS };
  try { SYS.acol = true; same(acolSysCall(['1S', '2H', '3S'], parseHand('AQT74.AKQ54.A.J5')).bid, '4N', 'Acol: the same'); } finally { Object.assign(SYS, was); }
});

test('game choice: 3NT only with the unbid suits stopped and no shortness; otherwise a stopper, a second suit, or 5m', () => {
  same(callFor('1D 2C 3C', 'T.54.AKJ9.AJ8752'), '5C', 'minor fit, majors open, no stopper in an unbid suit: 5♣');
  same(callFor('1D 2C 3C 3D', '4.KJ8.Q8652.KQ96'), '5C', 'no spade stopper: 5♣');
  same(callFor('1D 2C 3C 3D', 'K4.KJ8.Q865.KQ96'), '3N', 'majors stopped: 3NT');
  same(callFor('1S 2D 2S', '-.AQ8652.AKJ984.Q'), '3H', 'void in his suit, 6-6: show hearts');
  same(callFor('1D 2C 3C', 'KT.Q4.AJ9.AJ8752'), '3S', 'hearts thin: show the spade stopper (an unbid suit) first');
});

test('slam by losers once a fit is found, whatever the points', () => {
  const was = { ...SYS };
  try {
    SYS.twoOne = false; SYS.acol = false;
    same(callFor('1H 1S 2H', 'AK654.AK74.A7.32'), '4N', '18 HCP, 5 losers opposite a minimum (7): 12 tricks, ask');
    same(callFor('1H 2H', '2.AKQJ97.5.AKQ75'), '4N', '2 losers opposite a single raise (9): ask');
    same(callFor('1C 1H 2S 3D', 'AT53.K.AQ.AQJ972'), '3N', 'misfit, every suit bid: 3NT, not a 4♣ rebid past it');
  } finally { Object.assign(SYS, was); }
});

test('competitive fixes: raise by losers after an overcall; 5-5 minors escape in clubs', () => {
  same(supCall(parseHand('A743.-.J75.AQJ852'), 3, ['1C', 'P', '1S', '2D'], '2D').bid, '3S', '6 losers opposite a response (9): 9 tricks, jump raise');
  same(supCall(parseHand('KJ74.Q2.A85.K963'), 3, ['1C', 'P', '1S', '2D'], '2D').bid, '2S', '8 losers: simple raise');
  same(ntDoubledResp(parseHand('87.7.K9643.K8752'), false).bid, '2C', '5-5 minors: the lower first, 2♣');
});

test('review fixes (4 Dec): 6-5 shows the second suit, splinter accepted, 5-5 runout, poor-suit pre-empts pass, 2/1 control bids', () => {
  const was = { ...SYS };
  try {
    SYS.acol = false; SYS.twoOne = false;
    const a1 = sysCall('1C 1D 1H'.split(' '), parseHand('KQT32.4.A87653.8'));
    same(a1.bid, '2D', '6-5, singleton in opener\'s hearts: rebid the six diamonds, not pass');
    check((a1.also || []).includes('1S'), '1♠ (6-5, come alive) is right too');
    same(callFor('1H 1S 2H', 'AT6542.-.Q8.AJ973'), '3C', '6-5 with no fit yet: show the clubs');
    same(overcall(parseHand('95.Q5.T86543.A87'), 2).bid, 'P', 'poor six-card suit: no weak jump overcall');
    same(overcall(parseHand('95.85.KQT543.A87'), 2).bid, '3D', 'good suit: weak jump overcall');
    const r = ntDblAdvance(parseHand('-.T9874.AJT82.972'), ['1N', 'X', '2S']);
    check(r.bid === '3H' && (r.also || []).includes('3D'), '5-5 runout: 3♥, and 3♦ right too');
    const s8 = ntDblAdvance(parseHand('QJ632.QJ.JT85.J6'), ['1N', 'X', '2H']);
    check(s8.bid === 'P' && s8.id === 'GUIDE.nt-double-strong' && !/no long suit/.test(s8.why), '8 HCP with five spades after 1NT X 2H: forcing pass, and the reason names the suit');
    same(ntDblAdvance(parseHand('QJ632.Q2.JT85.J6'), ['1N', 'X', '2H']).bid, '2S', '7 HCP with five spades: weak, bid 2S');
    SYS.twoOne = true;
    const a3 = sysCall(['1H'], parseHand('98.AT83.2.AQT872'));
    check(a3.bid === '2C' && (a3.also || []).includes('4D'), '2♣ then support, or a 4♦ splinter');
    same(callFor('1S 2H 2S 3H', 'AKJ74.Q3.K42.A85'), '4C', 'opener with a heart fit shows a new-suit control, not 3♠');
  } finally { Object.assign(SYS, was); }
});

test('agree trumps before 4NT (2/1); a doubleton opposite a five-card suit after 2♣ plays 3NT', () => {
  const was = { ...SYS };
  try {
    SYS.acol = false; SYS.twoOne = true;
    same(callFor('1S 2C 2H', 'AKJT5.A5.9.AKQ62'), '2S', 'agree spades first, cheapest level');
    same(callFor('1S 2C 2H 2S 4S', 'AKJT5.A5.9.AKQ62'), '4N', 'then ask, even over a sign-off');
    same(callFor('1S 2C 2H 2S 3D', 'AKJT5.A5.9.AKQ62'), '4N', 'or after a control bid');
    SYS.twoOne = false;
    same(callFor('2C 2D 3C 3S', 'AJ.AK.A53.AQJ863'), '3N', 'only two spades and every suit held: 3NT');
  } finally { Object.assign(SYS, was); }
});

test('optional conventions: FSF, four-way transfers, inverted minors, Lebensohl', () => {
  const was = { ...SYS };
  try {
    SYS.acol = false; SYS.twoOne = false; SYS.fsf = SYS.fourWay = SYS.inverted = SYS.leb = true;
    same(callFor('1N', '764.Q.A72.T875322'.replace('T875322', 'T87532')), '2S', 'weak six clubs: 2♠ transfer');
    same(callFor('1N', '873.K3.J87532.T8'), '2N', 'weak six diamonds: 2NT transfer');
    same(callFor('1N', '54.AJ.T9532.K863'), '2C', '8 HCP, no major: invite through 2♣');
    same(callFor('1N 2S', 'AJT9.AT.QT84.AQ4'), '2N', 'good club fit: the step in between');
    same(callFor('1N 2S', 'AQ83.K65.A652.Q2'.replace('Q2', '52')), '3C', 'no good club fit: complete');
    same(callFor('1D', 'A.Q86.95432.KQ53'), '2D', 'inverted raise, 10+');
    same(callFor('1D', '862.97.AK7653.J5'), '3D', 'weak jump raise');
    same(callFor('1D 2D', 'KQ5.K53.AJ852.84'), '2N', 'balanced minimum after the inverted raise');
    same(callFor('1C 1H 1S', 'Q93.AK632.976.A5'), '2D', 'no fit, diamonds unguarded: fourth suit forcing');
    same(callFor('1C 1H 1S 2D', 'KJ72.QJ.K5.KJ1096'), '2N', 'opener shows the diamond stopper');
    same(lebCall(parseHand('KQ6.J98642.84.42'), ['1N'], 1).bid, '2H', 'Lebensohl: weak six hearts over 2♦, to play');
    same(lebCall(parseHand('Q2.1043.AQJ5.K765'), ['1N'], 2).bid, '3N', 'game, no heart stopper: 3NT at once (fast denies)');
    same(lebCall(parseHand('A85.Q84.8642.A94'), ['1N'], 3).bid, '2N', 'game with a spade stopper: 2NT first (slow shows)');
    same(lebCall(parseHand('T974.A932.KQ.A96'), ['1N'], 1).bid, '2N', 'game, four spades and a diamond stopper: 2NT then cue');
    same(lebCall(parseHand('AK2.K765.A97.K83'), ['1N', '2N'], 1).bid, '3C', 'opener must bid 3♣ over 2NT');
    SYS.fsf = SYS.fourWay = SYS.inverted = SYS.leb = false;
    same(callFor('1N', '873.K3.J87532.T8'), '2S', 'option off: the chart\'s 2♠ for a weak minor');
  } finally { Object.assign(SYS, was); }
});

test('Jacoby flowchart examples (docs/build_jacoby_flowchart.py) are what the trainer bids', () => {
  const was = { ...SYS };
  try {
    SYS.acol = false; SYS.twoOne = false;
    const ex = [['1S', 'KJ74.A62.KQ5.Q84', '2N'], ['1S', 'KQ74.A962.Q53.84', '2N'], ['1H', 'A2.KJ74.K853.Q84', '2N'], ['1S', 'KJ74.AQ62.4.KJ83', '4D'],
      ['1S', 'KJ74.4.AKJ85.Q42', '2D'], ['1S', 'KJ74.Q62.K53.J84', '3C'], ['1S', 'KJ7.A62.KQ54.Q84', '3N'], ['1S 2N', 'AQ853.KJ74.5.AQ3', '3D'],
      ['1S 2N', 'AJ853.7.AKJ74.Q3', '4D'], ['1S 2N', 'KQ853.Q74.Q53.A3', '4S'], ['1S 2N', 'KQ853.K74.K53.A3', '3N'], ['1S 2N', 'AQ853.K74.K53.A3', '3S'], ['1S 2N', 'KQJ53.KQ4.KQ3.K3', '3S'],
      ['1S 2N', 'AKJ53.KQ4.K53.A3', '4N'], ['1S 2N 4S', 'KJ74.A62.KQ5.Q84', 'P'], ['1S 2N 3N', 'KJ74.A62.KQ5.Q84', '4H']];
    for (const [seq, hand, bid] of ex) same(callFor(seq, hand), bid, `${seq} with ${hand}`);
  } finally { Object.assign(SYS, was); }
});

test('mixed: hands come from the drills, one per drill per set, and rules do not repeat before the round is done', () => {
  const was = { ...SYS };
  try {
    const qs = buildSet(MIXED, 1, { twoOne: true });
    same(new Set(qs.map(q => q.src)).size, qs.length, 'every hand from a different drill');
    const d = SETS.find(x => x.id === qs[0].src), own = [1, 2].flatMap(s => buildSet(d, s, { twoOne: true })).map(q => q.hand.join('|'));
    check(own.includes(qs[0].hand.join('|')), 'a Mixed hand is one of its drill\'s own hands');
    SYS.twoOne = true; SYS.acol = false;
    const seq = [1, 2, 3, 250].flatMap(n => buildSet(MIXED, n, { twoOne: true })), keys = seq.map(q => q.hand.join('|') + q.src);
    same(new Set(keys).size, keys.length, 'no hand repeats from one Mixed deal to the next');
  } finally { Object.assign(SYS, was); }
});

test('evening fixes: stoppers only in unbid suits, length before 3NT, 2/1 opener describes, 3NT with the unbid suit held', () => {
  const was = { ...SYS };
  try {
    SYS.twoOne = false;
    same(callFor('1D 2C 2D', '6.KJ4.Q943.AKJT2'), '2H', 'diamond fit, spades open: show the heart stopper (not 3♣, own suit)');
    same(callFor('1D 2C 2D 2H', 'AJ4.Q2.AK8652.43'), '3N', 'spades stopped: 3NT');
    same(callFor('1D 2C 2D 2H', '42.Q2.AK8652.Q43'), '3D', 'no spade stopper: back to diamonds');
    same(callFor('1D 2C 2D 2H 3D', '6.KJ4.Q943.AKJT2'), '5D', 'then 5♦');
    SYS.twoOne = true;
    same(callFor('1H 2D 2N', '8.T.KT9864.AKQJ4'), '3C', '6-5, no fit yet: show the clubs before 3NT');
    same(callFor('1S 2D', 'QJ965.8.A43.AQT9'), '3C', '2/1: show the four clubs, no barrier');
    same(callFor('1S 2D 2S 3H', 'QJ965.8.A43.AQT9'), '3N', 'clubs well stopped: 3NT, not 4♦');
  } finally { Object.assign(SYS, was); }
  {
    const was2 = { ...SYS };
    try {
      SYS.twoOne = true; SYS.acol = false;
      same(callFor('1S 2H 3C', '764.QJT85.AKT3.A'), '3S', '2/1: agree spades slowly with extras (not 3♦, not 4♠)');
      same(callFor('1S 2H 3C', '764.AJT85.KQ3.K2'), '4S', '2/1: minimum with support: 4♠ (fast arrival)');
      same(callFor('1S 2H 3C 3S 4C', '764.QJT85.AKT3.A'), '4D', 'after partner\'s 4♣ control, show the diamond control');
    } finally { Object.assign(SYS, was2); }
  }
  same(cuePlace(parseHand('QJ542.A9.Q863.KT'), 0, '2H').bid, '2S', 'after the cue bid, five spades over 2♥: 2♠, no jump (already forcing)');
  same(cueRaise(parseHand('K93.KJ84.AJ72.65'), 0, '2S').bid, '4S', 'doubler raises the 2♠ with three');
});

test('review fixes: invite in an unbid six-card suit, 2/1 slow 3M slam try, 6-5 shows the second suit, singleton in partner\'s suit allows 3NT', () => {
  const was = { ...SYS };
  try {
    SYS.twoOne = true;
    same(callFor('1H 1S 2D', 'KT43.-.Q98.KQJ976'), '3C', '11-12 with six clubs: invite in clubs');
    same(callFor('1S 2H 2S', '-.AQJT87.AQ5.AT96'), '3H', '2/1, extras: slow 3♥');
    same(callFor('1S 2H 2S 3H 4D', '-.AQJT87.AQ5.AT96'), '6H', 'control shown, 12 tricks: 6♥');
    same(callFor('1H 1S', '6.QJ9865.4.AKJ73'), '2C', '6-5: show the clubs');
    same(callFor('1S 2D 3D', 'K.K76.JT983.AQJ2'), '3N', 'singleton in partner\'s suit is fine for 3NT');
  } finally { Object.assign(SYS, was); }
});

test('minor fits are not skipped for 3NT: raise slowly in 2/1, then slam with the controls', () => {
  const was = { ...SYS };
  try {
    SYS.twoOne = true;
    same(callFor('1S 2C 2D', '-.A.KT7432.AQT985'), '3D', '2/1: raise the new minor');
    same(callFor('1S 2C 2D 3D 3S', '-.A.KT7432.AQT985'), '6D', 'every side suit controlled, 3 losers: 6♦');
    same(callFor('1S 1N 3D', '-.5.J98432.AK9765'), '6D', 'jump shift opposite a big diamond fit');
  } finally { Object.assign(SYS, was); }
});

test('2/1: 1NT is semi-forcing: opener passes a poor balanced 11-12', () => {
  const was = { ...SYS };
  try {
    SYS.acol = false; SYS.twoOne = true;
    same(callFor('1S 1N', 'KJ984.Q62.K4.Q73'), 'P', 'balanced 11, no lower suit: pass');
    same(callFor('1S 1N', 'KJ984.Q62.K43.Q7'), 'P', 'balanced 12: pass');
    same(callFor('1S 1N', 'KJ984.Q62.K432.7'), '2D', 'unbalanced: show the diamonds');
    same(callFor('1S 1N', 'AQJ84.A62.K4.J73'), '2C', '14 balanced: longer minor, even with three');
  } finally { Object.assign(SYS, was); }
});

test('Landy (option): 2♣ both majors, natural suits, advancing', () => {
  const was = { ...SYS };
  try {
    SYS.acol = false; SYS.landy = true;
    same(vs1NT(parseHand('KQ984.AJ64.72.83')).bid, '2C', '5-4 majors: 2♣ Landy');
    same(vs1NT(parseHand('83.72.KQJ984.A64')).bid, '2D', 'six diamonds: natural 2♦');
    same(vs1NT(parseHand('A3.72.K64.KQJ984')).bid, '3C', 'six clubs: 3♣ (2♣ is Landy)');
    same(vs1NT(parseHand('AQ4.KJ3.KQ2.QJ54')).bid, 'X', 'balanced 16+: penalty double');
    same(landyAdvance(parseHand('Q73.J842.K852.93')).bid, '2H', 'longer major: 2♥');
    same(landyAdvance(parseHand('Q73.J84.K852.932')).bid, '2D', 'equal length: 2♦ asks');
    same(landyAdvance(parseHand('K73.K842.A852.Q3')).bid, '3H', '12 with four hearts: invite');
    same(landyCall(parseHand('KQ984.AJ64.72.83'), ['2C', '2D']).bid, '2S', 'answer the 2♦ ask: longer major');
  } finally { Object.assign(SYS, was); }
});

test('Multi-Landy (option): 2♦ one major, 2♥/2♠ major and a minor', () => {
  const was = { ...SYS };
  try {
    SYS.acol = false; SYS.landy = false; SYS.multiLandy = true;
    same(vs1NT(parseHand('KQ984.AJ64.72.83')).bid, '2C', '5-4 majors: 2♣');
    same(vs1NT(parseHand('KQJ984.64.A72.83')).bid, '2D', 'six spades: 2♦ Multi');
    same(vs1NT(parseHand('KQ984.6.A872.Q83')).bid, '2S', 'spades and a minor: 2♠');
    same(vs1NT(parseHand('83.72.KQJ984.A64')).bid, '3D', 'six diamonds: 3♦ natural');
    same(mlandyCall(parseHand('Q73.J84.K852.932'), ['2D']).bid, '2H', 'pass or correct');
    same(mlandyCall(parseHand('KQJ984.64.A72.83'), ['2D', '2H']).bid, '2S', 'correct to spades');
    same(mlandyCall(parseHand('A73.K84.K852.Q32'), ['2D']).bid, '2N', '12+: 2NT asks');
    same(mlandyCall(parseHand('Q73.J8.K852.9432'), ['2S']).bid, 'P', 'three spades, weak: pass');
    same(mlandyCall(parseHand('7.J84.K852.Q9432'), ['2S']).bid, '2N', 'short in spades: 2NT asks for the minor');
  } finally { Object.assign(SYS, was); }
});

test('Cappelletti answers follow the WBF Youth page (F.wbf-cap-*), with trainer guides where it is silent', () => {
  const was = { ...SYS };
  try {
    SYS.acol = false; SYS.landy = false; SYS.multiLandy = false;
    const a = (hand, ours, dbl) => capCall(parseHand(hand), ours, dbl);
    // Over 2♣ (one long suit)
    same(a('Q73.J84.K852.932', ['2C']).bid, '2D', '2♣: relay 2♦');
    same(a('73.84.K52.QJ9832', ['2C']).id, 'F.wbf-cap-2c-pass', '2♣: six clubs, pass');
    same(a('73.KJ984.K52.932', ['2C']).bid, '2H', '2♣: weak five-card major, bid it');
    same(a('KJ3.Q84.K852.A93', ['2C']).bid, '2N', '2♣: 11+ with support for every suit, 2NT');
    same(a('KJ3.Q84.K852.A93', ['2C'], true).bid, 'XX', '2♣ doubled: XX with 7+ and every suit');
    same(a('KQ9843.A7.K52.93', ['2C', '2D']).bid, '2S', 'after the relay, show the suit');
    same(a('93.A7.KQ9843.K52', ['2C', '2D']).bid, 'P', 'after the relay, pass with diamonds');
    same(a('KQ9843.A7.K52.93', ['2C', '2N']).bid, '4S', 'after 2NT, a maximum bids game');
    same(a('KQ9843.97.Q52.93', ['2C', '2N']).bid, '3S', 'after 2NT, a minimum bids three');
    same(a('93.A7.K52.KQ9843', ['2C', 'XX']).id, 'GUIDE.cap-2c-xx-rebid', 'after XX with clubs: pass (guide)');
    // Over 2♦ (both majors)
    same(a('Q73.J842.K852.93', ['2D']).bid, '2H', '2♦: preference');
    same(a('A73.KJ84.K852.93', ['2D']).bid, '3H', '2♦: four trumps and 9-12, invite');
    same(a('73.84.KJ852.Q932', ['2D']).bid, '2N', '2♦: short majors and both minors, 2NT asks');
    same(a('73.84.KJ8652.Q93', ['2D']).bid, 'P', '2♦: six diamonds, pass');
    same(a('73.84.Q93.KJ8652', ['2D']).bid, '3C', '2♦: six clubs, 3♣');
    same(a('AQ984.AKJ4.72.83', ['2D', '3H']).bid, '4H', 'invitation: a maximum accepts');
    // Over 2♥/2♠ (that major and a minor)
    same(a('Q73.J84.K852.932', ['2S']).bid, 'P', '2♠: fit and 0-7, pass');
    same(a('Q73.J84.K852.Q32', ['2S']).bid, '3S', '2♠: fit and 8-9, raise');
    same(a('Q73.K84.K852.A32', ['2S']).id, 'F.wbf-cap-major-ask-fit', '2♠: fit and 10-12, 2NT first');
    same(a('Q73.K84.K852.A32', ['2S', '2N', '3C']).id, 'F.wbf-cap-major-invite', 'then raise spades to invite');
    same(a('7.J843.K852.Q932', ['2S']).bid, '2N', '2♠: no fit, 2NT asks for the minor');
    same(a('KQ984.6.A872.Q83', ['2S', '2N']).bid, '3D', 'asked: show the minor');
    // Over 2NT (both minors) and the double
    same(a('Q73.J842.K85.932', ['2N']).bid, '3C', '2NT: preference (equal: clubs)');
    same(a('7.A842.KJ85.Q932', ['2N']).bid, '4C', '2NT: shape and good support, jump');
    same(a('72.KQJ8432.86.93', ['2N']).bid, '3H', '2NT: own six-card major');
    same(a('Q73.J842.K85.932', ['X']).id, 'F.wbf-cap-x-pass', 'penalty double: pass');
  } finally { Object.assign(SYS, was); }
});

test('a forced preference counts as a weak hand (about 10 losers): Cappelletti, Michaels, Unusual 2NT', () => {
  const was = { ...SYS };
  try {
    SYS.acol = false; SYS.landy = false; SYS.multiLandy = false;
    const a = (hand, ours) => capCall(parseHand(hand), ours, false);
    // Lawrence's hand, 20 Dec: 1NT – 2♦ – P – 2♠ – P – ? with 5 losers invites (it used to bid 4♠).
    const inv = a('AK1096.10952.-.AK43', ['2D', '2S']);
    same([inv.bid, inv.id], ['3S', 'GUIDE.cap-pref-rebid']);
    check(/preference/.test(inv.why) && /24 − \(5 \+ 10\) = 9/.test(inv.why), 'the reason counts partner as 10 losers');
    same(a('AKQ96.AKJ2.-.K432', ['2D', '2S']).bid, '4S', '3 losers: game');
    same(a('KJ1096.QJ52.Q2.43', ['2D', '2S']).bid, 'P', '7 losers: pass');
    same(a('AK1096.10952.-.AK43', ['2D', '2H']).bid, 'P', 'only four hearts: pass');
    same(a('Q32.432.KJ32.Q32', ['2D', '2S', '3S']).bid, '4S', 'invited, 9 losers: accept');
    same(a('432.432.5432.432', ['2D', '2S', '3S']).bid, 'P', 'invited, 12 losers: pass');
    // Michaels and Unusual 2NT: the same count (contCall).
    CONT = true;
    const c = (calls, hs) => chartCall(auctionState('E', calls), parseHand(hs));
    same(c(['1H', '2H', 'P', '2S', 'P'], 'AK1096.5.AKJ43.43').bid, '3S', 'Michaels, 5 losers: invite');
    same(c(['1H', '2H', 'P', '2S', 'P', '3S', 'P'], 'Q32.K432.5432.32').bid, '4S', 'Michaels invite, 9 losers: accept');
    same(c(['1H', '2H', 'P', '4S', 'P'], 'AK1096.5.AKJ43.43').bid, 'P', 'partner jumped to game: pass');
  } finally { CONT = false; Object.assign(SYS, was); }
});

test('options: defence to pre-empts, Multi, responsive, UvU, Checkback, Drury, Puppet', () => {
  const was = { ...SYS };
  try {
    SYS.acol = false;
    // Defence to pre-empts
    same(preOver(parseHand('2.KQ74.A863.K952'), 3, 2).bid, 'X', 'takeout double of 2♠');
    same(preOver(parseHand('AQ4.KJ7.KT63.A52'), 2, 2).bid, '2N', '2NT: 15-18 balanced with a stopper');
    same(preAdvance(parseHand('874.J9632.T74.Q3'), 3, 2).bid, '2N', 'weak with hearts over 2♠: Lebensohl 2NT');
    same(preAdvance(parseHand('874.QJ963.A74.Q3'), 3, 2).bid, '3H', '8-11: 3♥ direct');
    same(preAdvance(parseHand('87.QJ96.A74.KQ32'), 3, 2).bid, '3S', 'game with four hearts: cue');
    // Multi
    same(multiOver(parseHand('KJ4.A93.Q874.K52')).bid, 'X', '13-15 balanced: double');
    same(multiOver(parseHand('KJ4.A93.KQ74.K52')).bid, '2N', '16-18 balanced: 2NT');
    same(multiLater(parseHand('K93.2.AKJ32.J932'), 2).bid, 'X', 'their hearts known: takeout double');
    // Responsive
    same(respDbl(parseHand('T32.Q.AQJ92.Q752'), 2, 'X', '2H').bid, 'X', 'both minors, no four spades: responsive X');
    same(respDblAnswer(parseHand('A763.95.Q963.AQ4'), 2, 'X', '2H').bid, '3D', 'answer in a minor, not spades');
    // UvU
    same(uvuCall(parseHand('Q84.K973.KJ52.J3'), 2, '2N').bid, '3C', 'heart raise over 2NT: 3♣');
    same(uvuCall(parseHand('Q843.K97.KJ52.J3'), 3, '2S').bid, '3H', 'spade raise over Michaels: cue 3♥');
    // Checkback
    same(checkbackCall(['1D', '1H', '1N'], parseHand('Q6.KQ962.T53.AJT')).bid, '2C', 'five hearts, 12: Checkback');
    same(checkbackCall(['1C', '1S', '1N', '2C'], parseHand('J9.K973.KJ82.KQ7')).bid, '2H', 'four hearts');
    // Drury
    same(druryCall(['P', '1S'], parseHand('Q84.K73.KJ52.Q73')).bid, '2C', 'passed hand, 11 with three spades: Drury');
    same(druryCall(['P', '1S', '2C'], parseHand('AKJ95.Q84.A3.J52')).bid, '4S', 'full opener: 4♠');
    // Puppet
    same(puppetCall(['2N'], parseHand('JT2.A942.AJ852.3'), 3).bid, '3C', 'three spades and four hearts: Puppet');
    same(puppetCall(['2N', '3C', '3D'], parseHand('8654.AT52.5.T963'), 3).bid, '4D', 'both majors: 4♦');
  } finally { Object.assign(SYS, was); }
});

test('distribution points: void 3, singleton 2, doubleton 1 (not with a picture card), +1 a card over four, tens ½', () => {
  same(distPts(parseHand('AKQT87.Q85.K8.T6')), 4, 'six spades 2, ♣ doubleton 1, two tens 1; ♦K8 has a picture');
  same(distPts(parseHand('-.KQJ54.AK743.Q74')), 5, 'void 3, two five-card suits');
  same(distPts(parseHand('K.QJ986.A8754.32')), 3, 'singleton K: no shortness');
  same(shapeUp(parseHand('AKQT87.Q85.K8.T6')), 1);
});

test('shape: a 6-5 with a void forces to game in 2/1; six-card majors opposite NT count losers', () => {
  const was = { ...SYS };
  try {
    SYS.acol = false; SYS.twoOne = true;
    same(callFor('1H', '-.K3.KJ9876.KJT84'), '2D', '11 HCP + 6½ distribution: 2♦ game force');
    same(callFor('2N', '864.QJ9762.9542.-'), '4D', '3 HCP, 8 losers opposite 2NT: Texas');
    same(callFor('1N', '864.QJ9762.9542.-'), '2D', 'opposite 1NT: transfer');
    same(callFor('1N 2D 2H', '864.QJ9762.9542.-'), '3H', 'then invite: nine tricks by losers');
    same(callFor('2N', '8642.QJ9762.95.4'), '3D', '3 HCP, 10 losers: transfer and pass');
  } finally { Object.assign(SYS, was); }
});
