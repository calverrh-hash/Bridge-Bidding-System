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
14. **A forced preference after Michaels or the Unusual 2NT:** partner's cheapest choice of our suits counts as about 10 losers, not 9: game with 4 losers or fewer, an invitation one level up (if still below game) with 5, else pass; partner accepts with 9 losers or fewer. Same rule as Cappelletti guide 11 below. (`prefRebid`, `prefInviteAnswer` in competitive.js)
15. **Raising 1♥/1♠ in competition, the later calls** (added 2026-12-23 with the pre-emptive raises; the first call is on the chart). Opener after the competitive 2M (6-9): game when the losers make ten tricks opposite about 9 (5 or fewer), or with 19+; else pass, with no game tries in competition. After the weak 3M: the same rule as without competition (pass unless 4 or fewer losers). After the weak 4M: pass.
16. **No fit over their double of 1♥/1♠, 6-9:** a five-card suit at the 1- or 2-level (not forcing), 1♠ over 1♥ with four spades, else 1NT; 0-5 passes. The chart only gives the raises and the redouble.
17. **After 1M – (X) – XX with a fit, when they run:** the redoubler, without four of their suit to double, shows the fit: 3M = 10-12, 4M = 13+. Opener accepts 3M with 14+ or 6 losers or fewer. The rest of the run (doubling with 4+, the forcing pass) is chart F/H.
18. **Chart: standard 1M – 1NT now includes the three-card limit raise** (10-12, then a jump to 3M). So opener no longer passes 1NT with any balanced minimum: only a poor 11-12 with no lower four-card suit passes; 13-16 balanced bids a lower four-card suit, else the longer minor (even with three), as on the 2/1 chart. Please confirm this matches how you play the standard chart.

## Cappelletti after the first call: the WBF Youth page

The chart gives only the first call over their strong 1NT. Partner's answers and the rest of the auction come from the WBF Youth page ["Cappelletti Convention"](http://youth.worldbridge.org/cappelletti-convention/) (Ana Roth, 2017), chosen by Lawrence on 2026-12-20. Those rules have ids starting `F.wbf-cap-` and the app labels them **WBF Youth · Cappelletti page (not on the chart)**. The page, in short:

- Over 2♣ (one long suit): pass with six+ clubs; 2♦ relay (partner passes with diamonds); 2♥/2♠ a five-card suit, weak; 2NT 11+ with support for every suit, inviting (partner bids game with a maximum). After 1NT – 2♣ – X, XX shows 7+ and support for every suit.
- Over 2♦ (both majors): pass with six+ diamonds; 2♥/2♠ preference; 2NT both minors, asking for partner's better minor; 3♣ six+ clubs; 3♥/3♠ invitational with four+ trumps.
- Over 2♥/2♠ (that major and a minor): pass with a fit and 0-7; raise with a fit and 8-9; 2NT asks for the minor, and raising the major next shows a fit and 10-12, inviting.
- Over 2NT (both minors): 3♣/3♦ preference, sign-off; 3♥/3♠ own six+ suit, short minors; 4♣/4♦ good support and shape, inviting.
- Over a penalty double: pass.

Where the page gives no number or says nothing, the trainer chose (these are `GUIDE.cap-…`, shown as Trainer guide):

1. **A maximum** for the Cappelletti bidder (8-15) is 12+ HCP or 6 losers or fewer. Used to answer every invitation (2NT over 2♣, 3M over 2♦, the raise after 2NT over 2♥/2♠, 4♣/4♦ over 2NT). After 2♣ – 2NT a maximum bids game: 4♥/4♠, or 3NT with a minor; a minimum bids his suit at the three level.
2. **Points for the 3♥/3♠ invitation over 2♦:** 9-12 with four+ trumps. With 13+ and four+ trumps, bid game (`GUIDE.cap-2d-game`). The page says "invitational" without a figure. The "major suit fit" note on the page says a good 8 to 11.
3. **Equal length:** over 2♦, equal majors choose hearts (the cheaper); over 2NT, equal minors choose clubs; asked for the better minor with equal minors, bid clubs.
4. **"Weak" over 2♣** (the 2♥/2♠ answer) is 10 HCP or fewer, with five+ cards. "Support for all four suits" (2NT, and XX) is read as no singleton or void.
5. **The 4♣/4♦ jump over 2NT** needs four+ cards, a singleton or void, and 10+ HCP.
6. **Over 2♥/2♠ with a fit and 13+:** game, 4M (`GUIDE.cap-major-game`). With exactly two of partner's major and no four-card minor: pass, rather than 2NT to the three level (`GUIDE.cap-major-pass-two`).
7. **After 2♥/2♠ – 2NT – 3m without a fit:** pass with three+ of his minor; with two of his major and two or fewer of his minor, go back to 3M (`GUIDE.cap-after-minor`).
8. **After the 2♣ – 2♦ relay:** advancer passes partner's suit, or bids game in his major with three+ support and 12+ HCP (`GUIDE.cap-2c-relay-next`). Balanced 11+ hands bid 2NT first, so this is for shapely hands.
9. **The 8-9 raise of 2♥/2♠** is not an invitation: the Cappelletti bidder bids game only with 5 losers or fewer (`GUIDE.cap-major-raise-answer`).
10. **After 1NT – 2♣ – X – XX**, the Cappelletti bidder shows his suit (2♦/2♥/2♠), or passes with clubs (`GUIDE.cap-2c-xx-rebid`). Without the redouble, advancer answers as usual (2♦ still relays; pass with six+ clubs).
11. **After a preference (2♦ – 2♥/2♠, 2NT – 3♣/3♦):** the page calls it a preference and says nothing more. The preference is forced and can be very weak, so the Cappelletti bidder counts partner as about 10 losers (not the 9 of a free bid): game with 4 losers or fewer, an invitation one level up with 5 (majors: only with five+ cards in partner's choice; with four, pass), else pass. Partner accepts the invitation with 9 losers or fewer, since it shows about 5 (`GUIDE.cap-pref-rebid`, `GUIDE.cap-pref-invite-answer`). Lawrence's hand, 1NT – 2♦ – P – 2♠ – P – ? with ♠AK1096 ♥10952 ♦— ♣AK43, invites with 3♠. Chosen by Lawrence on 2026-12-23. The same count is used after Michaels and Unusual 2NT (guide 14 above).

The answers are drawn on a one-page flowchart, docs/Cappelletti_Flowchart.pdf (in `build_option_flowcharts.py`). The main A3 chart still shows only the first call.

Not used: the page's 2NT rebid after the relay (six clubs and four diamonds), because the chart's 2♣ needs one six-card suit and no other four-card suit; and the page's alternatives (Cappelletti after a passed hand, over 2NT, Helms' reversed 2♣). If any of this should go on the chart, add it there and change these to chart rules.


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
