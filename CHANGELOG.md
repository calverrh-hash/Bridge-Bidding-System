# Changelog

## 2026-12-25

- **Mixed deals new hands every time.** It used to draw on only the first six deals of each drill and then repeat them; each Mixed deal n now uses deal n of every drill, so every new set is new hands, and a far-on deal builds as fast as the first.
- **Every drill starts on a random deal** the first time it's opened, instead of deal 1 for everyone.
- **Progress is kept inside Claude** (in the trainer's own database, private to each person), because the browser can forget between visits.
- Puppet Stayman: after 3♦ – 4♦ (partner has both majors) an opener with both bids 4♠ or 4♥; both are right. (Flagged hand.)

## 2026-12-23

- **Pre-emptive raises** (5CM and 2/1; Acol unchanged; on the charts too):
  - **1♥/1♠ – 3M is now pre-emptive:** four trumps and 2-6 HCP (0-1 pass). 1M – 4M stays the weak raise with five. Bergen 3♦ (7-9) and 3♣ (10-12) are now four-trump raises only. Opener passes 3M unless the losers make game opposite about 10 (4 or fewer).
  - **The three-card limit raise (10-12) goes through 1NT,** then a jump to 3M next time (4M over 2M or 2NT). Opener: 15+ game, 13-14 by losers, else pass. On the standard chart opener therefore no longer passes 1NT with a balanced 13-16 (see CHART-QUESTIONS 18).
  - **Raising 1♥/1♠ after they double or overcall:** 2M = 3+ trumps, 6-9 · 3M = 4+ trumps, weak · 4M = 5+ trumps, weak · 10+ with a fit: redouble then support (over X), or cue-bid their suit (over an overcall). The negative double is unchanged. New drill: *Raising 1♥/1♠ in competition*.
  - **Jordan 2NT** (new optional convention, off by default, with its own drill): over their double, 2NT = 3+ trumps and 10+; redouble then denies a fit.
  - **Over partner's 1-level overcall,** a jump to the 4-level with five trumps and a weak hand (pre-emptive). The 4-8 jump raise with four and the unassuming cue bid are unchanged.
  - Unfinished progress in the Responding to 1♥/1♠, Opening: unbalanced hands, Losing Trick Count, Unassuming cue bid and Mixed auctions drills starts again, because their hands changed.
- **A forced preference is a weak hand** (trainer guide; the WBF page and the chart are silent). After our Cappelletti 2♦ or 2NT, Michaels or Unusual 2NT, partner's cheapest choice of our suits is forced, so the bidder now counts it as about 10 losers: game with 4 losers or fewer, an invitation one level up with 5, else pass; with only four cards in partner's major after 2♦, pass. Partner accepts the invitation with 9 losers or fewer. Lawrence's hand, 1NT – 2♦ – P – 2♠ – P – ? with ♠AK1096 ♥10952 ♦— ♣AK43, now invites with 3♠ (before, Cappelletti passed automatically and Michaels/Unusual 2NT counted 9 losers and jumped to game). Two new hands in the Cappelletti drill. CHART-QUESTIONS.md: guide 14 and Cappelletti guide 11. Cappelletti flowchart source updated (the PDF needs rebuilding).
- **Distribution points count for more on very shapely hands:** 4+ = one extra point, 6+ = two (never more). Shortness in a suit partner has bid no longer counts. (Flagged hand: 1♥ – 2♦ with ♠— ♥K3 ♦KJ9876 ♣KJ1084, 11 HCP + 6½: a 2-over-1, not 1NT.)
- **Six-card major opposite 1NT or 2NT counts losers** (a known fit): Texas when the losers make ten tricks (opener about 7 losers for 1NT, 5 for 2NT, 4 after 2♣ – 2♦ – 2NT), and over 1NT a transfer then 3M when they make nine. (Flagged hand: 2NT – 4♦ with ♠864 ♥QJ9762 ♦9542 ♣—.)
- **Queen ask after RKCB** (both systems): with all five key cards and the trump queen unknown, the asker bids the cheapest non-trump suit instead of settling for 6. Answers: no queen = trumps at the cheapest level; queen = cheapest side king at the 6-level, or 5NT with none. Queen and a king: grand. (Flagged hand: 1♠ – 2♦ – 2♥ – 2♠ – 4♠ – 4NT – 5♦ – 5♥.)
- **Jump shift with a strong two-suiter** (5CM / 2/1, as Acol already did): a 6-5 or 5-5 opener with 4 losers or fewer jump-shifts into the second suit (game forcing) when the simple bid could be passed. (Flagged hand: 1♦ – 1♥ – 2♠ with ♠AQJ107 ♥— ♦AKQJ85 ♣104.)
- **Distribution points, as a rough guide before a fit:** void 3, singleton 2, doubleton 1 (none in a suit with a K, Q or J), +1 per card over four, ½ per ten. Shown under every hand. With 4+ they count as one extra point at a borderline call, never more: the 2/1 game force (a 12 counts as 13), responder's invite / game after opener's minimum rebid with no fit, overcalls and takeout doubles (both systems). Once a fit is found, losers still decide. On the 5CM, Acol and 2/1 charts. The 5CM chart's panel H fits again.

## 2026-12-22

- The auction no longer shows a ? in your seat: your turn is the empty, pulsing box.
- **Flag, Alternatives and Discuss with Claude** under every answer. *Flag as wrong* saves the question (with an optional note) to a list on the home page, with *Copy all* to paste into a chat, and, inside Claude, to the artifact's database. *Alternatives* asks Claude for every sensible call with a verdict and reasoning for each, and which it prefers. *Discuss with Claude* opens a chat about the call, given only what South can see (system, options, auction, hand, the chart's answer and your bid). Outside Claude only the flag appears. Answers the chart also accepts are now listed.

## 2026-12-20

- **Cappelletti: partner's answers and the rest of the auction now follow the WBF Youth page** ["Cappelletti Convention"](http://youth.worldbridge.org/cappelletti-convention/), not the chart (the chart gives only the first call over their 1NT). Over 2♣: pass with six clubs, 2♦ relay, 2♥/2♠ weak five-card suit, 2NT 11+ inviting; after 1NT – 2♣ – X, XX shows 7+. Over 2♦: preference, 3♥/3♠ invite (four+ trumps), 2NT asks for the better minor, 3♣ and pass natural. Over 2♥/2♠: pass 0-7 with a fit, raise 8-9, 2NT asks for the minor then raise to invite (10-12). Over 2NT: preference, 4♣/4♦ invite, 3♥/3♠ own suit. The Cappelletti bidder accepts invitations with a maximum. These rules are labelled "WBF Youth · Cappelletti page (not on the chart)"; where the page gives no figure the trainer's choices are trainer guides, listed in CHART-QUESTIONS.md. They replace the thin trainer guides used before, in the Competitive bidding drill and Mixed too. **Not on the chart.**
- **New drill: Cappelletti: answering partner** (strong NT system). Mostly you answer partner's Cappelletti call and bid on; some hands you make the call and answer partner. Joins Mixed. Hidden while Landy or Multi-Landy is on (they replace Cappelletti). One-page flowchart of the answers: docs/Cappelletti_Flowchart.pdf (built by build_option_flowcharts.py, rendered with headless Edge). The main A3 chart is unchanged: it still gives the first call.
- **Tests give the same result on every run.** The speed check is now its own test, run after the real checks, with room for a slow computer (5 s a set, 10 s for Mixed's first deal; the slowest set is printed). Before, a set that took just over 1 s on a busy machine failed, skipped that drill's other checks, and also made "every chart rule is asked" fail without cause.
- **Every optional convention on at once is now tested**, in every strong NT drill (2/1 on), twice: with Landy, and with Multi-Landy (they can't both be on). Before, "all options" meant only the first four, and the "no auction stops early" test built those sets with the options off. All hands are legal and match their explanations; one auction stops (weak 2♠ – 2NT with two outside features), listed as open question 13 in CHART-QUESTIONS.md and shown by the tests as a known gap until it's answered. Test code and docs only: no bidding rule or dealt hand changed.
- **Unassuming cue bid, after the overcaller's minimum rebid:** the advancer no longer bids game with 13+. Opposite a minimum overcall (8-12) that can be only 21 points. Now game needs 15+ (or the loser count reaching 10 tricks, as before); with 13-14 the advancer invites with three of the suit, and the overcaller accepts with 11-12 or 7 losers or fewer, else passes. If the minimum rebid was already at the 3-level, 13-14 passes. New drill hand for the overcaller's answer to the invite (unfinished Unassuming cue bid progress resets). On the chart too (panel H).
- After partner doubles their 1NT and they run, a hand with 8+ HCP and a five-card suit no longer gets the reason "no long suit". It still passes (forcing), and the reason now says why: a bid would be a weak sign-off (0-7 HCP), and opposite 16+ there may be a game. The 0-7 reading of the chart's "weak" is listed as trainer guide 13 in CHART-QUESTIONS.md. Chart unchanged (it says "weak" without a figure).

## 2026-12-09

- **Seven more optional conventions** (5CM / 2/1, each a switch with its own drill and flowchart, all on the Options sheet, now two pages): defence to pre-empts (takeout double, natural overcalls, 2NT 15-18, Lebensohl after partner doubles a weak two); Checkback (2♣ after 1m/1♥ – 1M – 1NT); defence to their Multi 2♦ (X 13-15 balanced or strong, 2NT 16-18, pass then double their major for takeout); responsive doubles; unusual vs unusual; Drury (passed-hand 2♣, reverse answers); Puppet Stayman over 2NT (2NT may now be opened with a five-card major when it's on).
- **Multi-Landy (new option, the alternative to Landy: switching one on turns the other off):** over their 1NT, X penalty (16+), 2♣ both majors (5-4+), 2♦ one major (six+, or a good five), 2♥/2♠ that major and a four-card minor, 2NT both minors, 3♣/3♦ natural. Over 2♦ partner bids 2♥ pass-or-correct, or 2NT (12+) to ask (3M minimum, 4M maximum); over 2♥/2♠ he passes with two, raises with three, or asks for the minor with 2NT. Own drill, MultiLandy_Flowchart.pdf, Options sheet.
- **Landy (new option):** over their 1NT, 2♣ shows both majors (5-4 or better, 8+), 2♦/2♥/2♠ and 3♣ are natural, 2NT both minors, X penalty (16+). Advancer bids his longer major, 2♦ with equal length asks, 3M invites, 4M is game. Replaces Cappelletti when switched on. Own drill (overcaller and advancer), joins Mixed. Landy_Flowchart.pdf and the Options sheet.
- Lebensohl: the change made earlier today (2NT – 3♣ – 3♦ over their 2♦ as a natural invite) is undone. After 2NT – 3♣ the cue bid is again game forcing, Stayman with a stopper, over 2♦ too.

## 2026-12-07

- **2/1: 1NT is now semi-forcing.** Opener passes 1M – 1NT with a poor balanced 11-12 and no lower 4-card suit to show (a 5-3-3-2, or 5-4 with spades after 1♥); with 13+ he still bids, a minimum with no second suit bidding his longer minor. New 2/1 drill hand for it; 2/1 chart, guide and home-screen text updated.
- **Jacoby 2NT: 3NT is now 14-15 flat** (both systems). Opener's flat rebids: 4M = 11-13 (Acol: up to 13), 3NT = 14-15, 3M = 16+; 18+ with 2+ key cards still asks 4NT at once. Responder's next call works from the new ranges. Charts and the Jacoby flowchart updated.
- Jacoby 2NT flowchart with worked examples: docs/Jacoby_2NT_Flowchart.pdf (when to use it and what not to, opener's answers, responder's next call). The examples are checked against the trainer in the tests.
- One-page flowcharts for each optional convention: docs/FourWay_Transfers_Flowchart.pdf, Inverted_Minors_Flowchart.pdf, Fourth_Suit_Forcing_Flowchart.pdf, Lebensohl_Flowchart.pdf (built by docs/build_option_flowcharts.py).
- **Optional conventions (5CM / strong NT, and 2/1), each a switch on the home screen, off by default:** fourth suit forcing, four-way transfers, inverted minors and Lebensohl. Switching one on adds its own drill, puts it into Mixed, and changes the answers in the other drills (e.g. Responding to 1NT with four-way transfers on). Progress is kept separately for each combination. A one-page Options sheet (docs/Options_Conventions_A4.pdf) sets out what each convention does in the trainer.
- Home screen: "our 1NT doubled" text now includes the natural 2♣ escape.

## 2026-12-04

- **Agree trumps before 4NT (2/1).** With a fit for opener's first suit after his new-suit rebid, responder agrees it at the cheapest level (1♠ – 2♣ – 2♥ – 2♠), even when the losers already say slam, and asks with 4NT next turn (over a control bid or over opener's sign-off). Opener answers the cheap agreement with a new-suit control or 4M. Checked every 4NT ask in all drills: none now asks before trumps are agreed in 2/1.
- **After 2♣ – 2♦, a doubleton opposite partner's five-card suit is not a fit:** with every other suit held, opener bids 3NT (2♣ – 2♦ – 3♣ – 3♠ – 3NT with ♠AJ ♥AK ♦A53 ♣AQJ863); partner corrects with six.
- **"Right too" answers.** Where two calls are both good, the trainer now accepts either (the chart's first choice still drives the auction): a 4♦ splinter alongside 2♣-then-support (1♥ – ? with ♠98 ♥A1083 ♦2 ♣AQ10872); 3♦ alongside 3♥ when 5-5 after 1NT X (2♠); in 2/1, a four-card minor alongside 3M with a 6-4 slam hand; 1♠ alongside 2♦ after 1♣ – 1♦ – 1♥ with 6-5.
- **Don't pass a misfit with 6-5:** after 1♣ – 1♦ – 1♥ with ♠KQ1032 ♥4 ♦A87653 ♣8, rebid 2♦ (or 1♠). The "more hearts than clubs" text no longer appears when the lengths are equal.
- **No fit yet, 6-5: show the second suit** before inviting in your own: 1♥ – 1♠ – 2♥ – 3♣ with ♠A106542 ♥— ♦Q8 ♣AJ973.
- **Pre-empts need a decent suit:** weak twos, 3- and 4-level openings and weak jump overcalls need two of the top five honours (A K Q J 10); otherwise pass.
- **2/1 control bids:** after responder's slow 3M (his own suit), opener's rebid of his own suit is natural; with a fit, controls start in a new suit. When the losers reach 12 tricks but a suit is still uncovered, show your own control below game rather than signing off (also when the trumps are responder's suit).
- **Opener's direct raise after an overcall goes by losers** (partner's one-level response ≈ 9 losers): 9 tricks → jump to 3M, 10 → 4M, else 2M. 1♣ – 1♠ – (2♦) – 3♠ with ♠A743 ♥— ♦J75 ♣AQJ852 (6 losers). Responder passes opener's raise to game.
- **Unassuming cue bid by losers too:** advancer with 6-9 but 7 losers or fewer (9+ tricks opposite an overcall) cue-bids as a limit raise.
- **Our 1NT doubled: 2♣ is a natural escape**, and with 5-5 the lower suit comes first (2♣ with both minors), so a double of 2♣ can still run to 2♦.
- 5CM chart F and H updated.

## 2026-11-13

- **Length is shown below 3NT, not past it.** With no fit, a hand that would rebid its long suit at the 4-level bids 3NT instead when every unbid suit is held and there's no void: 1♣ – 1♥ – 2♠ – 3♦ – 3NT with ♠A1053 ♥K ♦AQ ♣AQJ972. Checked across all drill hands; the other 4-level minor bids all have a fit. 5CM and 2/1 charts updated.
- **Slam by losers, not just points.** Once a fit is agreed, every route to game now checks the losers first: if 24 − (yours + partner's) reaches 12 and you hold 2+ key cards with no void, ask with 4NT. 1♥ – 1♠ – 2♥ – 4NT with ♠AK654 ♥AK74 ♦A7 ♣32 (5 losers opposite a minimum, about 7). Covers: opener after a single, limit or Bergen raise; responder after opener's minimum rebid (new suit first, then support); invitation answers with a fit (5CM and 2/1 1NT forcing); 2/1 game-forced fits; the general fit check in every system (it was Acol only). Partner's losers: about 9 for 6-9, 8 for 10-12 or an invitation, 7 for a minimum opener, 6 for 15+. 5CM chart updated.

## 2026-11-12

- **Mixed auctions now rotates the drills' own hands** instead of dealing new ones. Each set has one hand from each drill, and the hands are ordered so that every rule on the chart comes up once before any repeat (about 12 sets in 5CM / 2/1, 4 in Acol), and no hand repeats. The first opening deals every drill once, so it says "Dealing hands from every drill…" for a moment.
- The app now starts in **2/1 game forcing** (switch to the standard chart under Responses to 1♥/1♠; your choice is remembered).
- **Mixed auctions** is listed first on the home screen, in both systems.

## 2026-11-11

- 2/1: after 1M – 2x – (opener's new suit), opener's new suit no longer counts as 15+ (game is forced, so it shows shape only). Responder with three-card support agrees the major first: 3M slowly with extras (15+ or 6 losers), 4M with a minimum. Side suits are then shown as control bids: 1♠ – 2♥ – 3♣ – 3♠ – 4♣ – 4♦ with ♠764 ♥QJT85 ♦AKT3 ♣A. Opener decides after the control bids (4NT / 6M or 4M). 2/1 chart panel 4 and guide updated.

## 2026-11-04

- Bidding on once game is in view (checked across all drill hands, both systems):
  - **Stoppers only in suits nobody has bid**, at the cheapest level after a 2-level response: 1♦ – 2♣ – 2♦ – 2♥ (not 3♣, which only shows six clubs). Opener bids 3NT with the last suit stopped, or goes back to the minor and responder bids 5m.
  - **No fit yet: show length before 3NT.** After opener's 2NT, responder with 6-5 or a second five-card suit shows it (1♥ – 2♦ – 2NT – 3♣). After a jump shift, a five-card major with a singleton in opener's suit is rebid. Acol: a 6-5 or 5-5 responder shows the length again over opener's 2NT; opener raises with support or bids 3NT.
  - **2/1 opener describes after a 2-over-1:** no barrier once game is forced, so a four-card side suit (or a 6-5 second suit) is shown at the cheapest level, else a three-card raise of partner's minor, before rebidding a five-card major. 1♠ – 2♦ – 3♣ with ♠QJ965 ♥8 ♦A43 ♣AQ109. 15-19 with six of your major rebids 2M, no jump.
  - **3NT with the unbid suit held:** when partner's new suit leaves one unbid suit and you hold it well stopped (and no void), bid 3NT rather than go past it for a minor (1♠ – 2♦ – 2♠ – 3♥ – 3NT).
  - **No jump after the cue bid:** advancer shows a five-card major at the cheapest level (1♣ X – 2♣ – 2♥ – 2♠); the doubler raises with three, else 3NT / 4M.
  - Minor fits with a short suit: after a reverse, partner's minor preference and your void lead to 5m by the losers; Acol responder with four of opener's new minor and a short suit plays the minor (or slam) rather than 3NT.
  - Opener 5-5 with no fit for partner's two suits rebids the major; with six in his own major after a jump shift and no fit, bids 4M. After a 2♣ opening, the weak hand's 2♠ is now answered (no more early stop).
  - Charts: 5CM D and F, Acol D, 2/1 panel 4 and the click-through guide updated.
- Losers only count once a fit is found: opener no longer jump rebids on the loser count alone (a seven-card suit still jumps), and in 2/1 opener never jumps after a 2-over-1 (game is forced). The 2/1 shape upgrade (10-12 with 5 losers makes a 2-over-1) is removed: those hands bid 1NT forcing. Charts D (5CM) and panel 2 (2/1) updated.
- Minor-suit fits no longer get skipped for 3NT (both systems; checked across all drill hands):
  - After opener's new minor (1♠ – 2♣ – 2♦) with four or more, responder raises. In 2/1, or after any 2-level response, he raises slowly to 3: opener shows his cheapest ace or void (or 3NT / 4m), and responder bids 6m when he controls every side suit and the losers say 12 tricks, else 5m or 3NT.
  - Opener rebidding his own minor, and opener's reverse or jump shift, are treated the same way when responder holds a fit.
  - With a void, a slam-going minor fit (12+ tricks on the losers) bids the slam directly when every side suit is controlled in your hand, instead of RKCB.
  - After 1M – 1NT forcing and opener's jump shift, responder supports the new suit (6♦ with J98432 AK9765 and a void).
  - After opener's 1NT rebid, responder with game values bids 3NT only when safe (otherwise his second suit, forcing).
  - Opener accepting a minor-suit invitation bids 5m, not 3NT, with a void or an unstopped suit.
  - 2♣ – 2♦ – 3♣/3♦: the weak hand raises the minor with three, or shows a five-card major, instead of 3NT; opener then picks 5m, 6m or the major game.
  - 2/1: responder with three of opener's major and extras (15+ or 6 losers) raises slowly to 3M; opener makes a control bid or signs off.

## 2026-11-03

- Competitive drills: the opponents are now dealt real hands that make their calls (an opening by the system's rules, an overcall with five cards, a double with 11+, a pass with 9 or less). Before, only partner was dealt, so after RHO's 1♥ partner could hold six hearts opposite your ♥AKQ and bid 4♥ in their suit. The natural continuation never bids the opponents' suit as a trump suit.
- 2/1: a shapely 10-12 (5 losers or fewer) makes the 2-over-1 instead of 1NT forcing (1♥ – 2♣ with ♦AK432 ♣KQ10542), then bids slowly. Once a 2-over-1 has forced game, the trainer no longer jumps to game on the loser count.
- From four queried hands:
  - Opener with 6-5 shows the five-card second suit first (below the barrier) and rebids the long suit later, instead of a shape jump rebid (1♥ – 1♠ – 2♣ with ♥QJ9865 ♣AKJ73).
  - After a 1-level response and opener's minimum new suit, responder with 11-12 and a six-card suit of his own invites in it at the 3-level (1♥ – 1♠ – 2♦ – 3♣), rather than 2NT; opener accepts with 14+.
  - 2/1: with extras (16+ or 5 losers) responder rebids his six-card major slowly (1♠ – 2♥ – 2♠ – 3♥, slam interest); opener makes a control bid with a fit and an ace or void, else 4M; responder bids the slam when every suit is covered and the losers say 12 tricks.
  - A singleton in partner's suit no longer rules out 3NT: only an unstopped unbid suit or a void does (1♠ – 2♦ – 3♦ – 3NT with ♠K).
- 2/1 review, every drill hand checked:
  - After 1M – 1NT forcing – 2♣/2♦, the trainer no longer counts opener's minor as four cards (it may be three), so responder doesn't jump to 5m on a 4-4 "fit". Responder's 2M preference shows only two, so opener doesn't jump to 4M on a 5-2.
  - Opener with 19+ and a second suit jump shifts even with six in his major (no more "20 (16-18)"); 19+ with six and no second suit bids 4M.
  - Opener accepts responder's 3M invitation with 6 losers or fewer as well as 14+.
  - Opener no longer jumps to 5 of responder's minor on his first rebid after a 2-level response (he may hold a major fit); he raises to 3.
  - With a fit and game values, responder checks the losers for slam (12 tricks, 2+ key cards, no void: 4NT), e.g. 1♠ – 2♦ – 2♥ with four hearts and 4 losers.
  - RKCB after 1♠ – 2♦ – 2♥ – 4NT uses hearts (the suit 4NT agrees), not spades.
  - After opener's jump rebid in a minor, responder bids 3NT only with the other suits stopped; with a fit and a weakness, 5 of the minor.
  - Responder with a singleton in opener's rebid suit and a six-card suit of his own plays game in his suit, not a 6-1 fit.
- Strong NT system (with or without 2/1): responder with game values bids 3NT only with the unbid suits stopped and no singleton or void. Otherwise he shows a second 5+ suit at the 3-level (forcing), or, with a minor fit, shows a stopper (1♦ – 2♣ – 3♣ – 3♦): opener bids 3NT with the rest stopped, else 5 of the minor. Charts D (5CM) and panel 4 (2/1) updated.
- New option on the strong NT system: **2/1 game forcing** (home-screen switch, off by default; separate progress). Over 1♥/1♠, 1NT is forcing for one round (6-12): opener never passes, and a minimum with no second suit bids his longer minor, even with three. Responder then passes or gives preference (6-9), bids a six-card suit to play, or invites (10-12). A new suit at the 2-level, and 1♦ – 2♣, is game forcing (13+). Raises with 4+ trumps, Jacoby, splinters and slam bidding are unchanged. A new "2/1 game forcing" drill appears when the switch is on. Chart: docs/2over1_Flowchart_A3.pdf.
- Fixes: opener's 4M after a minimum rebid was read as an invitation; 1m – 2NT – 3m (opener's sign-off) now passes.

## 2026-11-02

- Competitive drills (both systems) now bid every hand to the end (three passes), instead of asking only your first call. Partner is dealt a hand that fits his calls; the opponents pass after their given calls. After the first call over the opponents, the chart is silent, so the trainer guides carry on (marked "Trainer guide"): Cappelletti answers (2♦ relay, choosing a major, 2NT asking for the minor), Michaels and Unusual 2NT answers, the advance cue bid sequence, opener's rebid after a negative double, and otherwise raising a fit to the level the losing trick count gives, or 3NT with game values and their suit stopped.
- Both systems: after opener's jump rebid in his major (1♠ – 2♥ – 3♠), responder with a fit (2+ trumps) checks for slam: 31+ between you asks with 4NT. 5CM: 1♠ – 2♥ – 3♠ is no longer read as a sign-off. Charts D updated.
- 5CM: splinters. 1♥ – 3♠/4♣/4♦ and 1♠ – 4♣/4♦/4♥ (a double jump) show 4+ trumps, game values up to 15 and a singleton (not the A or K) or void in the suit bid. Opener counts K/Q/J opposite the shortness as wasted: with about 17 working points (or the losers say 12 tricks) he makes a control bid or asks with 4NT; otherwise 4M. Chart B and G updated.
- Control (cue) bids, traditional style, in both systems after Jacoby 2NT: when slam is possible (29+ between you, or the losers say 12 tricks) but a side suit has no ace, king or shortness in your hand, or you hold a void, bid your cheapest ace or void below 4M instead of RKCB (skipping a suit denies one). Partner shows his cheapest ace or void, or signs off in 4M. With every suit controlled the control bidder goes on with 4NT (RKCB); otherwise stops in 4M. Chart G (both charts) updated.

## 2026-11-01
- 5CM, responses to 1♣/1♦: a 4-card major at the 1-level comes before a 4-card minor (1♦ – 1♥ with 3-4-2-4, not 2♣). Chart C updated. Opener's 15-19 rebid after 1♦ – 2♣ is now covered (raise to 3♣, jump rebid with six, or show a second suit, all forcing), then game.
- Acol, over their 12-14 1NT: a seven-card suit, or six with 6 losers or fewer, overcalls at the 2-level with 8+ HCP (as well as a good six-card suit with 10+). 4-7-1-1 with ♥K10xxxxx and 9 HCP bids 2♥.
- Acol now uses Roman Key Card Blackwood, the same as the strong NT system: key cards are the four aces and the trump king; 5♣ 0 or 3 · 5♦ 1 or 4 · 5♥ 2 without the trump queen · 5♠ 2 with it. Chart panel G and the Slam drill updated.
- Acol, opener's new suit after a 2-level response is forcing (12-18): with 17 and 5-4 (1♠ – 2♦), bid 2♥, not a 3♥ jump shift (19+). Responder never passes: raise with four, preference with three (opener bids game with 16+), else rebid a six-card suit or 2NT.
- Acol, after a minor raise to 3 (10-12): with a singleton or void and game values, opener shows a stopper on the way to 3NT (1♦ – 3♦ – 3♥). Responder bids 3NT with the other suits stopped, else 4♦; opener then bids 5♦ with 5 losers or fewer.
- **Acol responses, shape counts:** any hand with a 5+ suit and 7 losers or fewer responds (e.g. 3 HCP, 6-5 in the red suits). 6-5 with a longer minor bids the minor first. A new suit at the 2-level still needs 9+ (8 HCP with six clubs over 1♠ bids 1NT, which keeps the auction low). On the Acol chart too (panel B).
- **Acol, responder with no fit after opener's minimum rebid:** 2NT/3NT only with the unbid suits stopped and no singleton in partner's suit; otherwise bid a second 4+ suit at the 3-level (forcing), e.g. 1♠ – 2♦ – 2♠ – 3♣ with no heart stopper. Opener then bids 3NT with a stopper, rebids a six-card suit, or supports; responder picks the game. On the Acol chart too (panel D).
- **Acol, a weak six-card minor over partner's minor rebid** (1♣ – 1♦ – 2♣): rebid it only with 0-1 cards in partner's suit; with a doubleton, pass (partner's long suit is as good a trump suit). A six-card major is still rebid. On the Acol chart too (panel D).

## 2026-10-31 (late): Acol Jacoby 2NT
- **Jacoby 2NT over 1♥/1♠** (Acol): 4+ trumps and game values (13+, or 10+ with 6 losers or fewer), game forcing. Opener shows a singleton or void at the 3-level, otherwise 4M with 13-14, 3NT with 15-17, 3M with 18+. Responder then bids 4M, or 4NT when the points or the loser count say slam. A direct 4M is now the shape raise (7 losers, under 13 HCP). Balanced 10-12 over a major bids a new suit, then 2NT. With interference, Jacoby is off (bid 4M). A home-screen switch keeps the natural 2NT as an option; Jacoby is the default. On the Acol chart too (panel B).
- Responder after opener's double raise of a minor to the 4-level: 4M with three of opener's major.
- The opening 1NT now points to the chart's Opening bids panel.

## 2026-10-31 (evening): Acol transfers and an editable Acol chart
- **Transfers over our 1NT** (Acol): 2♦ = 5+ hearts, 2♥ = 5+ spades, any strength; opener always completes. Then pass (0-10), invite with 11 (2NT with five, 3M with six) or bid game with 12+ or 6 losers or fewer (3NT with five, opener correcting to 4M with three; 4M with six). Weak long diamonds now go 2♠ then 3♦. A home-screen switch (Acol only) keeps the old natural weak take-outs as an option; transfers are the default.
- **The Acol chart is now generated** from `docs/build_acol_chart.py` (rendered with `docs/render_acol.py`), in the same style as the 5CM chart, and describes the trainer's Acol rules, including today's review. The PDF you supplied is kept as `docs/Acol_Weak_NT_Flowchart_original.pdf`. Helvic and features are shown on it as options.

## 2026-10-31 (later): Acol reviewed against the strong NT principles
Every Acol drill was dealt for five seeds and each auction checked. The principles agreed for 5CM now apply in Acol too:
- **Shape counts (loser count).** Opening: 11-12 HCP opens when HCP + the two longest suits reach 20. Raising a major with four trumps: 9 losers 2M, 8 losers 3M, 7 losers 4M, 6 or fewer a new suit then support. Losers only overrule points with a singleton, void or five trumps, as the Acol chart says. Opener after a raise: 2M + 5 losers bids game, 6 losers tries; 3M + 6 losers bids game. Over 1NT: a long major with 6 losers or fewer is worth game; after Stayman finds a fit, 6 losers bids game. Responder's six-card major after opener's NT rebid bids game on shape. In competition, a 5-card suit with 7 losers can bid at the 2-level.
- **Slam on shape.** Blackwood when the loser count says 12 tricks (as well as 31+ points), after a raise, a new suit then support, a jump shift or a fit found on losers. The asker plays in the agreed suit (a new suit then support plays in opener's suit, not the side suit).
- **Never skip a four-card major.** Over 1♣/1♦ a weak responder bids the major; responder shows an unbid major at the 2-level with 10+; opener shows a major before raising a minor; equal suits: major first.
- **5-5 opens and responds with the higher-ranking suit.** 4-4 keeps the chart's order.
- **Six-card suits are worth showing:** responder rebids a six-card suit with no fit (and a six-card major after opener's jump rebid or jump shift, forcing); opener with six in a major bids 4M over a 3NT or 2NT response.
- **Minor fits look for 3NT first:** after a minor raise opener bids 2NT/3NT with no short suit; game tries in a minor are accepted with 3NT.
- **Fixes:** 1NT – 2♣ – 2♥ – 2♠ is the weak sign-off (opener passes); with four spades and 11-12 responder bids 2NT, 13+ 3NT, and opener with four spades bids them. Opener's jump shift never jumps past 3NT. The overcalled suit is never bid as if it were ours. Partner's weak two with four trumps and 14+: game, no 2NT ask; with a void in partner's suit, no ask.
- The Acol PDF chart is unchanged: these are trainer rules on top of it.

## 2026-10-31
- **Acol / weak NT as a second system.** A switch on the home screen chooses 5CM / strong NT or Acol / weak NT. Acol follows `docs/Acol_Weak_NT_Flowchart_A3.pdf`: 1NT 12-14 (McKendrick, 2NT, Stayman, weak take-outs, 3M/4M), balanced 15-19 opens a suit and rebids no-trumps, four-card suits (equal length ♥ > ♠ > ♦ > ♣), raises 2/3/4 by strength, Ogust over weak twos, Blackwood, strong jump overcalls, no negative doubles (bid as if they hadn't), 16+ penalty double of their 1NT. The rules are in `js/acol.js`, with its own nine drills (`ACOL_SETS`); progress is kept separately. The general trainer rules (loser count with a fit, responding on shape) apply in both systems.
- **Ogust option for 5CM:** a second switch answers the weak-two 2NT ask with Ogust (3♣ min poor · 3♦ min good · 3♥ max poor · 3♠ max good · 3NT AKQ) instead of features. On the 5CM chart too.
- **Fix:** the loser-count rule read 1♠ – 1NT – 2♦ as a jump and could push responder to game. Fixed in both systems.
- **Helvic and Ogust in Acol too.** Each system has its own two switches on the home screen: Chart / Helvic when our 1NT is doubled, and Features / Ogust over the weak-two 2NT ask. Acol starts on Ogust (its chart) and 5CM on features. New Acol drill, *Our 1NT doubled*; Acol's Mixed drill follows the Helvic switch. Opposite a 12-14 no-trump the Helvic values pass needs 9+ (7+ opposite 15-17). Calls from an option that isn't on the Acol chart say so instead of pointing at a chart panel.
- **Acol, 6-5 comes alive:** opener with 15-18 (or 13-14 with 5 losers or fewer) shows a second five-card suit, even as a reverse, before a jump rebid of the six-card suit: 1♣ – 1♠ – 2♥. After partner's simple preference, a two-suiter with 4 losers or fewer bids game. Responder with four cards in the reverse suit raises it.
- **Acol, never skip a four-card major:** after a 2-level response, opener with 13-14 shows a four-card major at the 2-level (1♦ – 2♣ – 2♥). It isn't a reverse in strength. Responder raises to game with a fit and 12+, invites with 9-11, otherwise 3NT (12+), rebids a six-card suit, or bids 2NT.
- **Fix:** with features, 2♦ – 2NT – answer: responder's game is 3NT, not 4♦.
- Tests now deal every drill in both systems, and the weak-two drills with Ogust; every rule of both charts must come up.

## 2026-10-29
- **1♥/1♠ – 3NT:** exactly three-card support, 13-15 balanced, choice of games. Opener passes with a flat 5-3-3-2, otherwise bids 4M (or asks RKCB with 31+). With 16+ or an unbalanced hand, responder still bids a new suit first, then supports. On the chart too.

## 2026-10-27 (evening)
- **Responding to 1♣/1♦ with two 5-card suits:** bid the higher-ranking first (a 5-card major before diamonds; spades before hearts). 4-4 still goes up the line. On the chart too.
- **Responding on shape:** 4-5 HCP with 9 losers or fewer responds as if it held 6 (new suit, 1NT or a simple raise). Four trumps and exactly 6 HCP now raise to 2M (was a gap). On the chart too.
- **Smolen over 2NT too:** 2NT – 3♣ – 3♦ – 3♥/3♠ shows four in the bid major and five in the other, as over 1NT; opener bids 4 of the five-card major with three, else 3NT. (It had been natural.) On the chart too.

## 2026-10-24 (later): latest rules from the trainer

### Changed
- **Set sizes:** every drill is 10 hands, chosen for the widest coverage. A set can set its own size with `size:`.
- **Mixed:** one hand from each of 10 different drills. Each new deal moves on to the drills the last one left out, so consecutive deals mix up the content and two or three cover every drill.
- **Our 1NT doubled (chart system):** weak and 5-5 in two of ♦/♥/♠, bid the lower suit (you can still run to the higher one at the 2-level if that is doubled too). The chart says so too.
- **After our redouble and their run, 5-5:** bid the higher-ranking suit unless the lower one is clearly better (two of the top three honours against none), e.g. ♠J10543 ♦AKQ106 bids 2♦. On the chart too.
- **Opener's minimum rebid with 6-4:** show a 4-card major first when it is below the barrier (1♦-1♥-1♠, 1♠-2♣-2♥); otherwise rebid the six-card suit (1♦-1♠-2♦, since 2♥ would be a reverse). On the chart too.
- **Transfer then 2NT (five cards, 8-9):** opener with 3+ in the major bids 3M with 15 and 4M with 16-17; with two, pass or 3NT as before. Responder passes 3M. These hands used to stop the drill. On the chart too.
- **From Monday's club session (chart D and F):**
  - Opener's jump rebid: a 7-card suit, or 5 losers or fewer, counts as the strong 15-19 band even with 11-14 HCP.
  - Responder after opener rebids a six-card major: a doubleton honour (Ax, Kx, Qx) is support; with 10-12 invite with 3M, with 13+ bid 4M. Opener accepts with 13-14 or 6 losers or fewer.
  - Partner's weak jump overcall: raise pre-emptively to the level of the fit (3 cards → 3-level, 4 → 4-level). New recipe in Competitive bidding.
  - After partner opens a minor and RHO overcalls at the 1-level: with 4-8 and 5+ cards in partner's minor, a pre-emptive jump raise, alongside the negative double. New recipe in Competitive bidding.
- **After the unassuming cue bid:** the overcaller jumps to game with 13+ HCP or 6 losers or fewer (6 losers opposite a limit raise's 8 = 10 tricks). On the chart too.
- **6-5 with a longer minor:** open the minor (longest suit first), then show the major; with 15-19, opener shows it at the first rebid. 1♣/1♦ no longer deny a five-card major outright.
- **Shape counts once a fit is found:** opener after a simple raise (≤5 losers 4M, 6 losers 3M try), after a limit raise (≤6 losers 4M), after Bergen 3♦ (≤5) or 3♣ (≤6); responder accepting a game try with ≤8 losers; responder after opener's simple raise (24 − (losers + 7) ≥ 10 → game). Points still decide when they say more.
- **General rule, every auction after a 1-of-a-suit opening:** once there's an 8-card fit (from what partner has shown plus your own length), count losers: your own plus an estimate for partner from their bids. If 24 − (yours + partner's) reaches 10 tricks in a major or 11 in a minor, bid game (`fitGame` in auction.js, rule id `LTC.fit-game`). Partner then passes. Not used in slam sequences, artificial raises, or NT and 2♣ auctions.
- **No more early stops:** every drill auction now reaches a contract (a test checks seeds 1-4). New continuations, all on the chart:
  - Responder after opener's minimum rebid: 11-12 invites (3 of opener's suit with 3+, own 6-card suit at the 3-level, or 2NT), 13+ bids game; opener accepts with 13-14.
  - After opener's 1NT rebid with a 5+ suit or 16+; after a 2NT rebid with a five-card major (3M forcing); after 2NT (12-14) following a 2-level reply.
  - After a reverse (10+ game; 6-9 raise, preference, rebid or 2NT; opener goes on with 17+) and a jump shift (never pass); after a jump rebid of a minor, or of a major following a 2-level reply.
  - After opener raises your minor (2NT/3NT by strength).
  - Opener's rebid after 1M-1NT and 1m-1NT; responder's answer. 1m-2NT with an unbalanced opener.
  - After Jacoby shortness or side suit: 4M, or 4NT with 31+.
  - 2♣ positive responses: opener with a fit asks RKCB; otherwise own suit or NT (6NT with 33+); responder raises a major with 3. These are in the Slam drill.
  - 2NT with 5-4 majors: 3♣ Stayman, then the five-card major over 3♦.
  - Partner's pre-empt with 3+ top honours: 3m → 3NT, 4m → 5m, 4M pass.
  - New suit then support with 17+ opposite a minimum: game, or 4NT with 31+. Opener after responder's sign-off in their own suit: pass (17+ after a reverse goes on).
  - When partner has just bid game, pass.
- **Raising 1♥/1♠ with 4+ trumps:** 7 losers or fewer counts as 13+ (game forcing). With a good side suit (5+ cards, two of the top three honours), bid it first and support afterwards; otherwise Jacoby 2NT. On the chart too.
- **Never repeat partner's bid:** if the rules want the contract partner has just bid (e.g. game), pass.
- **Loser count in competitive auctions too:** support doubles (responder's game decision, opener accepting an invitation), the unassuming cue bid (advancer after a minimum rebid), the redouble raise and the invitation after a support raise all bid game when 24 − (yours + partner's) reaches 10 tricks (`ltcGame` in competitive.js).
- **15 hands per drill**, Mixed included (a hand from every drill each deal).
- **Every chart rule is practised.** New hands for the rules that never came up: passing partner's 1NT, 1M or 1m; the 1NT response to 1M; new suit then support; 1m – 1M – 2NT; 2♣ positive responses; passing or answering 2NT; partner's weak two (pass, raise, 2NT ask and after the answer) and pre-empt (pass or raise); too weak for a weak two; opener's shape jump rebid and 6-5 rebid; 31+ with 0-1 key cards; opener's side suit over Jacoby; the 1NT opener after our 1NT is doubled (chart system). A test now fails if any rule is never asked.
- **RKCB:** an unclear reply is no longer read low. With 31+ between you the opponents hold at most 9 points, too few for three key cards, so 0/3 = 3; with 2+ of your own, 1/4 = 1. On the chart too.
- **Jacoby:** a good 5-card side suit is shown before shortness (a 5-5 hand always has a short suit, so the side suit was never shown). On the chart too.
- **Slam filter:** 31+ points only marks a slam hand when the auction reaches a contract, so 2♣ positive responses can be practised.
- **2NT, transfer, then 3NT:** exactly five cards offers the choice of games even with a singleton (as over 1NT). Six cards still bid game in the major. On the chart too.
- **Unbalanced 2♣ auctions:** new recipes in Strong openings: partner or you open 2♣ with a 5+ suit, 2♦, then the suit rebid and responder's answer.
- **Rotation of hand types:** every drill now works through its kinds of hand (recipes) in a fixed rotation from deal to deal, so drills with more kinds than hands (Competitive has 22) cover them all over a few deals. Mixed does the same within each drill each time it comes round, so Cappelletti, Michaels and the rest take their turn.
- **Mixed:** the slam hand is a small slam in two deals out of three (the coverage pick had favoured grand slams).
- **Chart layout:** the "Key fixes & updates" panel is gone (the changelog records changes). Panel D moved into its place and panel E is wider.
- **Continue button** sits above the bidding table, so you don't have to scroll down to move on.

### Added
- **"New hands for every drill"** on the home screen: every drill, chart and Helvic, moves to new hands. Best scores are kept.
- Tests for all of the above.

## 2026-10-24: merged the friend's version

His version (the bridge-bidding-trainer zip) added a lot of system content, and the corrected chart itself. It's now part of this structure, built on the 21 Oct work below (rule ids, `amb`/`gap` reasons, the four-seat engine), with tests. His code wasn't copied as it was: it kept three copies of the bidding logic, and had the bugs listed below. Every new answer has a rule id: `H.…` for chart H, `LTC.…`, and `GUIDE.…` for trainer guides.

### Added
- **The chart:** `docs/5CM_SNT_Bidding_Flowchart_A3.pdf` and `docs/build_chart.py`, which generates it.
- **Four-hand drills** where the opponents bid (`js/contested.js`): Penalty doubles (1NT overcall, 4-level jump, trap pass and reopening, redouble), Doubling their 1NT, Our 1NT doubled (chart or Helvic Wriggle, chosen with a switch on the home screen), Unassuming cue bid, Support doubles. Also the cue-bid route after partner's takeout double, added to Competitive bidding. The whole hand shows the opponents' calls and whether the contract is doubled.
- **Losing Trick Count drill:** count your losers and the tricks on a number pad, then make the chart's LTC decision after a limit raise.
- **Sets picked for variety:** each set deals 100 hands and keeps the 25 covering the most situations.
- **New hands:** the range-ask and weak minors opposite a 17-count, and Jacoby and raises with an 18-22 opener.

### Changed (to match the October chart)
- 5-5 hands open the higher-ranking suit (1♠ with both majors, 1♦ with both minors).
- Over 1♣, four diamonds and a 4-card major respond in the major.
- Advancing a takeout double: a 4-card major first; 12+ cue-bids their suit.
- Over 2NT, a transfer with 4-5 points and exactly five cards offers 3NT.
- Slam: with a fit and 31+, ask 4NT only with 2+ key cards, otherwise bid game. A Jacoby opener with 18+ and 2+ key cards bids 4NT at once. An unclear reply is read low. Kings and grand slams added.
- Opener with 13-14 after a limit raise decides by LTC.
- Responder after opener's rebid passes or gives preference with 10 or less; after a jump rebid in a major, bids game with 10+.
- Partner of a pre-empt passes, or raises to game with 3+ aces and kings.
- Trainer guides fill the commonest gaps in the chart, so fewer auctions stop early (when one does, the drill still says why). Non-slam drills skip slam hands.
- Mixed draws equally from every drill except LTC, and is listed last.
- The home screen no longer deals every set, so it opens quickly.

### Fixed (bugs in the friend's version, not carried over)
- **The same set dealt different hands on different devices.** Dealing stopped after 500 ms, so a slow phone got a different set (often 0-5 of the same 10 hands), and saved results attached to the wrong hands. Dealing now depends only on the seed.
- **An illegal bid was asked for.** After 5NT, a king shown above the trump suit (6♠ with hearts trumps) was followed by "sign off in 6♥". 5NT is now only asked when the side holds the trump queen, so a king shown leads to the grand.
- His version still had the three bugs fixed here on 20 Oct (range-ask sign-off, five key cards, best score lost), copied into each of its three engines.
- New trainer guides fill gaps where his version silently dropped whole kinds of hand (weak-two asks, 2♣ with a long suit, pre-empts). They're all listed in `docs/CHART-QUESTIONS.md`.

## 2026-10-21: rule ids, four-seat auctions, reasons for stopping

### Fixed
- **Responder forgot the support they had promised.** With 3-card support for opener's major and 13+, responder bids a new suit first, "then support". Afterwards the trainer bid 3NT over opener's 1NT (missing the 5-3 fit), or stopped. Responder now bids game in opener's major opposite a minimum rebid (see CHART-QUESTIONS, reading 9).
- **Two thresholds for one bid.** Opposite opener's 18-19 2NT rebid, a 7-count bid 3NT after a suit response but passed after a 1NT response. Both now bid 3NT with 7+ (see CHART-QUESTIONS, reading 8).
- **The best score could be raised after seeing the answers.** Once every hand was answered, you could tap a missed hand's dot, bid it again correctly, and the best score went up. A hand already played can still be bid again, but it is now marked as practice and its first result stands.
- **Game auctions that never ended.** 1♥ – 1♠ – 2♠ – 4♠, 1NT – 2NT – 3NT, 1NT – 4NT – 6NT and 2♣ – 2♦ – 3NT said "The chart stops here" instead of giving the final contract. The obvious pass is now automatic.

### Changed
- **When an auction stops early, the drill says why**, for example "The drill ends here. With 13-14 opposite a limit raise, the chart gives no call." Rules now return `amb(why)` (the chart allows more than one call) or `gap(why)` (the chart has no call) instead of `null`.
- **Every rule has an id**, such as `'A.stayman'`, as the third argument of `R(bid, why, id)`. The chart letter shown under each answer is its first part. The tests check every id, and print which rules no drill ever asks of you.
- **The engine keeps the whole auction, all four seats.** `auctionState` says whose turn it is and what each side has bid; `chartCall` sends contested auctions to chart F. The competitive drills now go through the same engine, and `simulate` takes an optional function for the opponents' calls. Opponents still always pass in the whole-auction drills.
- **Auctions now end properly**: four passes, or a bid followed by three passes, so the closing pass is shown.
- **Drill recipes take named options**: `SO({ south: {...}, north: {...}, calls })` and `PO({ setup, calls })` instead of up to nine arguments in a fixed order.

Apart from the fixes above, the bidding is unchanged, and no dealt hand changed. This was checked by comparing every hand of every set for six seeds, plus 20,000 random auctions, before and after each step. Where an expected answer changed (only some deals of "Responding to 1♣/1♦" among seeds 1-6, none of them the first deal), that set's saved progress is reset; best scores are kept.

## 2026-10-20: jump to any hand

### Added
- **Click a progress dot to jump to that hand.** Unplayed hands can be played in any order; a hand already played can be bid again, and the new result replaces the old one. "Next hand →" now goes to the next unplayed hand, and "See results" appears once every hand has been played.

## 2026-10-20: passed-out hands

### Fixed
- **"Partner passed" with an opening hand.** In the "too weak to open" drill, partner could hold an opening hand, but the trainer stopped after South's pass, and said the hand was passed out. Partner is now always dealt a hand that also passes; partner's pass is shown with its reason, and the auction shows all four passes.

## 2026-10-20: review and restructure

### Fixed
- **The page did not load.** `index.html` loads its scripts from `js/`, but the files were in the top folder. They now live in `js/`.
- **1NT – 2♠ with 8 HCP and a six-card minor.** Responder bid the weak "3♦ to play" opposite a maximum. It now passes 2NT, or bids 3NT over 3♣, as the range-ask explanation says.
- **RKCB with all five key cards** answered 5♦ "shows 1 or 4". The chart has no reply for five, so the auction now stops there.
- **Best score lost.** If you answered the last hand of a set and left without pressing "See results", the best score was never saved. It is now saved as soon as the last hand is answered.
- **Saved progress could point at the wrong hands** after the drills changed. Progress now carries a fingerprint of its hands, and is reset when they change. Best scores are kept.
- **Explanations** said "six" for seven-card suits, "no long suit" for hands with a five-card suit, and "(11-12)" for an opener with exactly 12.
- A drill recipe that never succeeds could leave a set short of hands and crash the page. It is now skipped after 2,000 tries.
- Damaged saved data no longer breaks the page. Any unexpected error shows a recovery screen instead of a blank page.
- `download` was really a `.gitignore` file; it has been renamed.

### Changed
- The code is laid out readably, with comments. Card helpers moved into `js/cards.js`; follow-up rules moved from `auction.js` into `rules.js`; `sysCall` is split into one function per opening bid. Apart from the fixes above, the bidding is unchanged. This was checked by comparing 51,500 lines of output (every hand of every set for six seeds, plus 50,000 random deals) before and after.
- Two functions that were never used (`over2N` and `replyFor`) were removed.
- Strain buttons have screen-reader labels; the page has a favicon and a no-JavaScript message.

### Added
- `tests/`: 55 tests (chart examples, regressions, every drill set over 20 seeds, a 20,000-deal fuzz, and click-through tests of the page). Open `tests/index.html`, or run `bash tests/run.sh`.
- A GitHub Actions workflow that runs the tests on every push.
- `docs/HOW-IT-WORKS.md`, `docs/CHART-QUESTIONS.md` and `docs/ROADMAP.md`.
