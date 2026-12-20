# The chart and the trainer: answered, guessed, and still open

The chart is [5CM_SNT_Bidding_Flowchart_A3.pdf](5CM_SNT_Bidding_Flowchart_A3.pdf), updated 23 Oct 2026. This page lists every place where the trainer had to go beyond it, so the two can be kept in step.

## Answered by the October chart (now in the trainer)

- 5-5 hands open the higher-ranking suit: 1♠ with both majors, 1♦ with both minors.
- 1M – 3♦ = 4+ trumps, 7-9; 1M – 3♣ = 4+ trumps, 10-12 (reverse Bergen, as the chart says).
- Over 1♣ with four diamonds and a 4-card major, respond in the major.
- Advancing a takeout double: a 4-card major comes ahead of a longer minor. With 12+, cue-bid their suit (game forcing); the doubler shows a major, then 2NT with a stopper, then a minor.
- 1♥ – (1♠) – X shows both minors, as the chart says.
- 1M – 4M is a weak raise with 5+ trumps, at any strength up to 6.
- Opener with 13-14 after a limit raise uses LTC: 10+ tricks bid game, fewer pass. With 12+ tricks the slam rule applies.
- Slam: once a fit is found, 31+ between you asks 4NT, but only holding 2+ key cards. A Jacoby opener with 18+ and 2+ key cards bids 4NT at once. An unclear reply is read low, unless partner opened 2NT or 2♣.
- Over 2NT, a transfer with 4-5 points and exactly five cards (no singleton) bids 3NT to offer a choice.
- Responder after opener's rebid (chart D): with 10 or less, pass or give preference; after a jump rebid in a major, 10+ bids game and 6-9 signs off.
- Partner of a pre-empt: change suit only if longer; with 3-4 top honours raise to game.
- Support doubles and redoubles, the unassuming cue bid, Helvic Wriggle, opener's reopening, and bidding on after a penalty double (all chart H).

## Trainer readings and guides: the chart is silent, so the trainer chose

Answers marked **Trainer guide** in the app come from this list. Readings 1 and 2 aren't labelled, because they apply a chart rule rather than invent one. If any is wrong, change the rule and add the answer to the chart.

1. **Opposite opener's 18-19 2NT rebid, responder bids 3NT with 7+**, whether the first response was a suit or 1NT (18 + 7 = 25). Before 2026-10-21 the code said 7+ after 1m – 1M – 2NT but 8+ after 1m – 1NT – 2NT; one threshold had to give, and 7 matches the 25-point rule. If the chart says 8 after 1NT, change it back in `after1Minor`. (`after1Minor`, `respAfterRebid`)
2. **"New suit first, then support" (3-card support, 13+).** When opener's rebid shows a minimum (1NT, 2NT after a 2-level response, a rebid of the major, or a new suit below the barrier), responder with 13-16 bids game in opener's major. After opener's jump rebid in the major (15-19), the fit is known, so chart D ("10+ game") and chart G (31+ asks 4NT) decide. With 17+ opposite a minimum, or when opener shows other extra values, the auction stops: there's no slam route in the chart. If opener raises responder's new suit, it's a normal raise (so 1♥ – 1♠ – 2♠ – 4♠). The 16 cut-off is the same trainer guide as after Jacoby (at most 30 combined). (`supportAfterNewSuit`)
3. **Opener's answer to an invitation** after 1NT rebid – 2NT or simple raise – 3M: accept with 13-14, pass with 11-12 (by analogy with chart C).
4. **Responder after the weak-two 2NT ask:** after a solid suit (3NT), pass. After a feature, bid game: 4M with 2+ trumps, else 3NT. After 3M (minimum or no feature), game only with 17+.
5. **2♣ – 2♦ – (suit):** responder raises a major with 3+ cards to 4M, else bids 3NT. (2♣ – 2♦ – 3NT ends with responder's automatic pass.)
6. **After opener's jump rebid in a major** with 10+, "game" is 4M with 2+ trumps, else 3NT.
7. **Preference with equal length** in opener's two suits: go back to the first suit (opener holds more of it).
8. **"3-4 top honours"** for raising a pre-empt is read as 3+ aces and kings. Partner raises a 3-level major to game; otherwise passes.
9. **Doubling a 4-level overcall** for penalties wants about 8+ HCP (the chart gives no figure).
10. **After our redouble, if they run and we find a fit:** with 3+ support raise one level (an invitation); the redoubler bids game with 13+.
11. **Our 1NT doubled, chart system, weak with no 5-card diamond or major suit:** the chart gives no escape, so pass and play 1NT doubled. Helvic exists to fix this hand.
12. **5NT asks for kings only when the asker knows of the trump queen** (holding it, or after a 5♠ reply). The chart says "all five → 5NT", but also that a grand needs the trump queen. Asking without it could only end in 6, and when a king is shown above the trump suit (say ♠K with hearts trumps, 6♠) the asker would have no legal way back to 6♥. Asking only with the queen means any king shown leads straight to the grand.
13. **Weak, after partner doubles their 1NT and they run:** chart H says "weak with a 5+ suit bid it" without a figure. The trainer reads weak as 0-7 HCP. With 8+ and a 5+ suit (and too few of their suit to double), pass, which is forcing: a 2-level bid would be a sign-off, and opposite 16+ there may be a game. (`ntDblAdvance`)

## Still open: where auctions stop

Where the chart gives no next call and there's no safe guess, the auction stops, and the drill shows the reason written in the code (the text of the `gap(…)` or `amb(…)`). Answering any of these lets those auctions go on to a contract.

1. **1M – 1NT:** opener's rebid ("see D", but D covers new-suit responses).
2. **1m – 1NT with a balanced 12-14 opener:** the obvious call is pass, but the chart lists only 2NT with 18-19. These hands are never dealt to South as opener.
3. **Responder after a weak rebid with 11-12 or 13+** when no raise or NT fits: which invitation, which game?
4. **After a reverse or a jump shift:** "6-9 sign off" and "never pass" don't say which call.
5. **After Jacoby, when opener shows shortness or a side suit:** responder's next call.
6. **2NT – 3♣ – 3♥ with four spades:** responder bids 3NT, so a 4-4 spade fit can be missed (the 1NT route has 2♠ for this).
7. **After a transfer to a major, 2NT invite, opener with 3-card support:** the chart says "16-17 3NT, or 3M with 3+". Is that 3M with a minimum and 4M with a maximum?
8. **Passed-hand auctions:** if South passes and partner would open. The "too weak to open" drill gives partner a hand that also passes.
9. **Weak 2♦:** there are no responses on the chart.
10. **RKCB with all five key cards:** there's no reply. **The trump-queen ask** ("cheapest non-trump bid") isn't used yet: a trainer guide would be needed for the replies.
11. **Advancing a takeout double with 4-4 in the majors** and under 12 points: which major?
12. **Contested auctions after the first call**, in the whole-auction drills. Chart F covers only the first call over an opponent's opening, and the opponents always pass there. (The four-hand drills script their own continuations from chart F and H.)
13. **Weak two – 2NT ask, opener has two outside features** (say ♠KT9432 ♥A73 ♦— ♣KT75 after 2♠ – 2NT): the chart says "show a feature" but not which. Rare: the tests meet it once, with every optional convention on (the "big" drill, seed 3). The tests list it as a known gap rather than failing; answering it (for example "show the cheaper feature", or "the ace before a king") removes it from `KNOWN_GAPS` in `tests/engine.test.js`. (`wtAns`)
