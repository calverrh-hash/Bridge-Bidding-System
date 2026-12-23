"""One A4 sheet: the optional conventions the trainer can switch on (5CM / strong NT).
Usage: python3 build_options_chart.py out.html "date"   then render_options.py makes the PDF."""
import sys
out, date = sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else ''
S = lambda s: s.replace('♥', '<span class="r">♥</span>').replace('♦', '<span class="r">♦</span>')
sections = [
 ('Four-way transfers', 'Over our 1NT (15-17)', [
   '<b>2♣</b> Stayman (8+), and the way to invite in no-trumps: 2♣ then <b>2NT</b> = 8-9 (with or without a major).',
   '<b>2♦</b> → ♥ and <b>2♥</b> → ♠ as before.',
   '<b>2♠</b> = clubs, <b>2NT</b> = diamonds: six+ cards, weak (0-7), to play.',
   'Opener: complete (<b>3♣</b> / <b>3♦</b>), or bid the step in between (<b>2NT</b> over 2♠, <b>3♣</b> over 2NT) with a good fit: three+ with the A, K or Q.',
   'Responder: pass the completion; over the step, bid 3 of your minor to play.',
   'Opener with both majors after 2♣ – 2♥ – 2NT: a maximum shows the spades, <b>3♠</b> (responder 4♠ with four, else 3NT); a minimum passes or accepts as usual.',
   'Replaces: the 2♠ range-ask and the natural 2NT invitation.']),
 ('Inverted minors', 'Over 1♣ / 1♦, no 4-card major', [
   'Support: four+ diamonds, five+ clubs. Balanced 6-15 still bids 1NT / 2NT / 3NT.',
   '<b>2m</b> = 10+, forcing (one round). <b>3m</b> = weak, 3-9 with five+, pre-emptive.',
   'Opener after 2m: <b>2NT</b> balanced 12-14 · <b>3NT</b> balanced 15+ · <b>3m</b> unbalanced minimum (not forcing) · a <b>new suit</b> = extras (15+) and four+ cards there.',
   'Responder next: over 2NT, 3NT with 13+ else pass · over 3m, pass with 10-12, 13+ → 3NT with the other suits held, else 5m · over a new suit, 3NT with the rest held, else 5m (4M with four in his major).',
   'Opener after the weak 3m: pass; 3NT only with 19+.']),
 ('Fourth suit forcing', 'After three suits have been bid', [
   'Responder with game values, no fit and nothing in the fourth suit bids it: artificial, <b>game forcing</b>. At the one-level the fourth suit is still natural.',
   'Opener answers, in order: three-card support for responder\'s suit → raise · a stopper in the fourth suit → NT (2NT at the 2-level, else 3NT) · six of his suit → rebid it · a 5-5 → the second suit again · else rebid his first suit.',
   'Responder then picks the game: 3NT over NT · 4M / 5m with the fit · 4M in opener\'s major with two+ · 5m when neither holds the fourth suit · otherwise 3NT.',
   'With a second five-card suit, show it naturally first; with the fourth suit held, just bid 3NT.']),
 ('Lebensohl', 'They overcall our 1NT at the 2-level (natural)', [
   '<b>X</b> = penalty (four+ good cards in their suit, 8+).',
   '<b>2 of a suit</b> = to play (weak, five+).',
   '<b>2NT</b> = relay: opener must bid <b>3♣</b>. Then: pass / 3 of a lower suit = to play (weak, six+); the cue bid = Stayman <i>with</i> a stopper; 3NT = game <i>with</i> a stopper (slow shows).',
   '<b>3 of a suit</b> = game forcing, five+ (opener raises a major with three, else 3NT with their suit held).',
   '<b>Cue bid (3 of their suit)</b> = Stayman <i>without</i> a stopper (fast denies): opener bids a four-card major, 3NT with a stopper, else 4 of his longer minor.',
   '<b>3NT direct</b> = game, no stopper: opener passes with one, else pulls to 4m.']),
 ('Landy', 'Their 1NT, we act directly over it (replaces Cappelletti)', [
   '<b>X</b> = penalty (16+). Partner leaves it in.',
   '<b>2♣</b> = both majors, 5-4 or better, 8+.',
   '<b>2♦ / 2♥ / 2♠</b> natural (six+, or a good five-card major) · <b>3♣</b> natural (six+ clubs) · <b>2NT</b> = both minors, 5-5.',
   'Over 2♣, partner bids his longer major (to play) · equal length: <b>2♦</b> asks for your longer major · 3♥/3♠ = invite (11-12, three+) · 4♥/4♠ = game (13+) · pass with long clubs and no major fit · 3NT with 13+ and no fit.',
   'Overcaller: accept an invitation with 11+ or six losers or fewer.']),
 ('Multi-Landy', 'Their 1NT (instead of Cappelletti; Landy or Multi-Landy, not both)', [
   '<b>X</b> = penalty (16+) · <b>2♣</b> = both majors, 5-4+, answered as in Landy · <b>2NT</b> = both minors · <b>3♣ / 3♦</b> natural, six+.',
   '<b>2♦</b> = one major, six+ (or a good five). Partner: <b>2♥</b> = pass or correct (you pass with hearts, bid 2♠ with spades) · <b>2NT</b> = 12+, asks: <b>3M</b> minimum, <b>4M</b> maximum (12+ or ≤6 losers).',
   '<b>2♥ / 2♠</b> = that major (five+) and a minor (four+). Partner: pass with two+ · 3M invite / 4M game with three+ · <b>2NT</b> with one or none asks for the minor (3♣ / 3♦).']),
 ('Defence to pre-empts', 'Their weak two or three-level pre-empt', [
   '<b>X</b> = takeout: short in theirs, three+ in the other suits, 12+ over a two (13+ over a three); or any 17+.',
   'Overcall a good suit (six, or a good five): 10+ at the two-level, 12+ at the three-level · <b>4M</b> with six and 16+ or ≤5 losers.',
   '<b>2NT</b> = 15-18 balanced with a stopper · <b>3NT</b> = 19+ (over a three-level pre-empt: 16-21, natural).',
   '<b>Partner doubled a weak two (Lebensohl):</b> 2-level suit = 0-7 · <b>2NT</b> = relay to 3♣ (weak, your suit needs the three-level) · 3-level suit = 8-11 · <b>cue</b> = 12+, asks for a four-card major · 3NT / 4M to play · pass with a trump stack.',
   'Over a three-level double: bid your best suit (a major first); 10+ bids game.']),
 ('Checkback', 'After 1m/1♥ – 1♥/1♠ – 1NT (12-14)', [
   '<b>2♣</b> = 11+ with five cards in your major. (With six, bid it; with four, 2NT / 3NT as normal.)',
   'Opener: <b>2M</b> three-card support, minimum · <b>3M</b> support, maximum (14) · <b>2♥</b> four hearts (after 1m – 1♠) · <b>2♦</b> no fit, minimum · <b>2NT</b> no fit, maximum.',
   'Responder: with a fit 4M (13+) or 3M invite · no fit: 3NT (13+) or 2NT invite.']),
 ('Defence to their Multi 2♦', 'RHO opens 2♦ showing a weak two in hearts or spades', [
   '<b>X</b> = 13-15 balanced, or a strong hand (19+; double again or bid 3NT later).',
   '<b>2♥ / 2♠</b> natural (good suit, 11+) · <b>2NT</b> = 16-18 balanced · <b>3♣ / 3♦</b> natural (six good cards).',
   '<b>Pass</b> with a takeout hand: once their major is known (2♥ pass-or-correct, 2♠ correction), <b>double it for takeout</b>; partner answers as over a doubled weak two (Lebensohl).',
   'Partner of the 13-15 double: double their major with four+ (penalty) · 11+: 3NT (4M with five) · weak with five cards: bid them.']),
 ('Responsive doubles', 'LHO opens 1x, partner doubles (or overcalls), RHO raises to 2x / 3x', [
   '<b>X</b> = responsive: 8+ (10+ at the three-level) and the unbid suits. After a major: both minors (no four-card major). After a minor: both majors.',
   'With one four-card unbid major: bid it. A five-card suit: bid it. 11+ with their suit stopped: NT. Support for partner\'s overcall: raise.',
   'Partner answers in his better of the suits shown, cheapest level.']),
 ('Unusual vs unusual', 'Partner opens 1♥/1♠; RHO bids 2NT (minors) or Michaels', [
   'Over <b>2NT</b>: <b>3♣</b> = hearts, <b>3♦</b> = spades (the lower cue shows the lower major): a good raise (10+) of partner\'s major, or five+ of the other major, forcing.',
   'Over <b>Michaels</b> (the other major + a minor): cue <b>their major</b> = a good raise (10+).',
   '<b>3M</b> = competitive raise (6-9) · <b>4M</b> = four+ trumps, weak and shapely · <b>X</b> = 10+, no fit (penalty-minded).',
   'Opener after the cue: 4M with 15+ or ≤6 losers, else 3M; responder then bids game with 13+ or ≤7 losers.']),
 ('Drury', 'You passed; partner opens 1♥/1♠ in third or fourth seat', [
   '<b>2♣</b> = three+ trumps and 10-11 (or 9 with ≤8 losers): a passed-hand limit raise. Partner may have opened light.',
   'Opener: <b>2M</b> = light or minimum, to play · <b>4M</b> = a full opening (14+ or ≤6 losers).',
   'Other raises as normal (2M = 6-9; Bergen with four trumps).']),
 ('Puppet Stayman', 'Over 2NT (20-22; opened with a five-card major too)', [
   '<b>3♣</b> = Puppet: 4+ HCP with three or four cards in a major (no five).',
   'Opener: <b>3♥ / 3♠</b> = five · <b>3♦</b> = a four-card major · <b>3NT</b> = neither.',
   'After 3♦: <b>3♥</b> = four spades · <b>3♠</b> = four hearts · <b>4♦</b> = both · 3NT = no four-card major. Opener plays the fit (4M) or bids 3NT.',
   'With a five-card major, transfer as usual.']),
 ('Jordan 2NT', 'Partner opens 1♥/1♠ and RHO doubles (takeout)', [
   '<b>2NT</b> = Jordan: three+ trumps and 10+, a limit raise or better.',
   'Opener: <b>3M</b> = minimum · <b>4M</b> = 15+ or ≤6 losers. Responder then bids game with 13+ (or ≤7 losers).',
   '<b>Redouble</b> now denies a fit: 10+, penalty-minded.',
   'Other raises as normal: 2M = 6-9 · 3M = weak, four trumps · 4M = weak, five.']),
]
cards = ''.join(f'<section><h2>{S(t)}</h2><p class="when">{S(w)}</p><ul>' + ''.join(f'<li>{S(x)}</li>' for x in items) + '</ul></section>' for t, w, items in sections)
html = f'''<!DOCTYPE html><html><head><meta charset="utf-8"><title>Optional conventions</title><style>
@page {{ size: A4; margin: 12mm; }}
body {{ font: 8.9pt/1.32 "Helvetica Neue", Arial, sans-serif; color: #1b2420; margin: 0; }}
h1 {{ font-size: 16pt; margin: 0 0 2px; }} .sub {{ color: #5a6a62; margin: 0 0 10px; font-size: 9pt; }}
.grid {{ display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }}
section {{ border: 1px solid #c9d3cd; border-radius: 8px; padding: 8px 10px; break-inside: avoid; }}
h2 {{ font-size: 11.5pt; margin: 0; color: #1f6a48; }} .when {{ margin: 0 0 4px; color: #5a6a62; font-style: italic; }}
ul {{ margin: 0; padding-left: 14px; }} li {{ margin: 2px 0; }} .r {{ color: #c0263b; }}
</style></head><body><h1>Optional conventions</h1><p class="sub">5-card majors · strong NT (and 2/1). Each is a switch in the trainer, off by default. Updated {date}.</p><div class="grid">{cards}</div></body></html>'''
open(out, 'w').write(html)
