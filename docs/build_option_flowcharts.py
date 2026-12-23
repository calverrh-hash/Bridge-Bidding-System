"""Four one-page flowcharts (A4 landscape), one per optional convention in the trainer.
Usage: python3 build_option_flowcharts.py "date"
Writes <name>.html for each chart; render_option_flowcharts.py turns them into PDFs."""
import sys

date = sys.argv[1] if len(sys.argv) > 1 else ''


def S(s):
    return s.replace('♥', '<span class="r">♥</span>').replace('♦', '<span class="r">♦</span>')


# Each chart: title, the auction so far, the question at the top, then columns of boxes read top to bottom.
# Box kinds: q = what you hold, you = your call, pa = partner's answer, next = your next call, end = the result.
CHARTS = {
    'FourWay_Transfers_Flowchart': (
        'Four-way transfers', 'Partner opens 1NT (15-17), opponents silent', 'What do you hold?', [
            [('q', '4-card major, 8+'), ('you', '<b>2♣</b> Stayman'), ('pa', '<b>2♦</b> no major · <b>2♥</b> four hearts · <b>2♠</b> four spades'),
             ('next', 'Fit: <b>3M</b> with 8-9, <b>4M</b> with 10+<br>No fit: <b>2NT</b> with 8-9, <b>3NT</b> with 10+')],
            [('q', 'No 4-card major, balanced 8-9'), ('you', '<b>2♣</b> (2NT is now a transfer)'), ('pa', 'Any answer'),
             ('next', '<b>2NT</b> invites'), ('end', 'Opener: pass with 15, <b>3NT</b> with 16-17. With both majors and a maximum after 2♥: <b>3♠</b> (you bid 4♠ with four, else 3NT)')],
            [('q', '5+ hearts'), ('you', '<b>2♦</b> transfer'), ('pa', '<b>2♥</b>'), ('next', 'As usual: pass · 2NT / 3♥ invite · 3NT')],
            [('q', '5+ spades'), ('you', '<b>2♥</b> transfer'), ('pa', '<b>2♠</b>'), ('next', 'As usual: pass · 2NT / 3♠ invite · 3NT')],
            [('q', '6+ clubs, weak (0-7)'), ('you', '<b>2♠</b> = clubs'),
             ('pa', '<b>3♣</b> no good fit<br><b>2NT</b> good fit (3+ with A, K or Q)'), ('next', 'Over 3♣: pass<br>Over 2NT: <b>3♣</b>'), ('end', 'Play 3♣')],
            [('q', '6+ diamonds, weak (0-7)'), ('you', '<b>2NT</b> = diamonds'),
             ('pa', '<b>3♦</b> no good fit<br><b>3♣</b> good fit (3+ with A, K or Q)'), ('next', 'Over 3♦: pass<br>Over 3♣: <b>3♦</b>'), ('end', 'Play 3♦')],
        ],
        'Opener shows a good fit with the step in between. Balanced 10-15 with no major: 3NT as usual.'),
    'Inverted_Minors_Flowchart': (
        'Inverted minors', 'Partner opens 1♣ or 1♦, opponents silent', 'You have support (4+ diamonds, 5+ clubs) and no 4-card major', [
            [('q', 'Balanced 6-15'), ('you', 'No-trumps as usual:<br><b>1NT</b> 6-10 · <b>2NT</b> 11-12 · <b>3NT</b> 13-15')],
            [('q', '10+, unbalanced'), ('you', '<b>2m</b>: inverted raise, forcing'),
             ('pa', '<table><tr><td><b>2NT</b></td><td>balanced 12-14</td></tr><tr><td><b>3m</b></td><td>unbalanced minimum, not forcing</td></tr><tr><td><b>New suit</b></td><td>extras (15+), four+ cards there</td></tr><tr><td><b>3NT</b></td><td>balanced 15+</td></tr></table>'),
             ('next', '<table><tr><td>over <b>2NT</b></td><td><b>3NT</b> with 13+, else pass</td></tr><tr><td>over <b>3m</b></td><td>pass with 10-12; 13+: <b>3NT</b> with the other suits held, else <b>5m</b></td></tr><tr><td>over a <b>new suit</b></td><td><b>3NT</b> with the other suits held, else <b>5m</b> (<b>4M</b> with four in his major)</td></tr><tr><td>over <b>3NT</b></td><td>pass</td></tr></table>')],
            [('q', '3-9 with 5+ support'), ('you', '<b>3m</b>: weak jump raise, pre-emptive'), ('pa', 'Pass (3NT only with 19+)')],
        ],
        'With a 4-card major, bid it first as usual. The strong raise is the cheap one; the jump is weak.'),
    'Fourth_Suit_Forcing_Flowchart': (
        'Fourth suit forcing', 'Three suits bid, e.g. 1♦ – 1♠ – 2♣ – ?', 'You have game values and no fit', [
            [('q', 'A second 5-card suit'), ('you', 'Bid it naturally (forcing)'), ('end', 'Partner raises or picks the game')],
            [('q', 'The fourth suit held'), ('you', '<b>3NT</b>'), ('end', 'No need for FSF')],
            [('q', 'Neither: fourth suit unguarded'), ('you', 'Bid the <b>fourth suit</b>: artificial, game forcing'),
             ('pa', 'Opener, in this order:<br>1. Three-card support for you → raise<br>2. A stopper in the fourth suit → <b>2NT</b> / <b>3NT</b><br>3. Six of his suit → rebid it<br>4. 5-5 → the second suit again<br>5. Otherwise rebid his first suit'),
             ('next', 'You choose the game:<br>NT → <b>3NT</b> · fit → <b>4M</b> / <b>5m</b><br>his major again → <b>4M</b> with two+<br>neither holds the fourth suit → <b>5m</b> · else <b>3NT</b>')],
        ],
        'At the one-level the fourth suit is natural (1♣ – 1♦ – 1♥ – 1♠ shows spades).'),
    'Lebensohl_Flowchart': (
        'Lebensohl', 'Partner opens 1NT (15-17), RHO overcalls 2♦ / 2♥ / 2♠', 'What do you hold?', [
            [('q', 'Four+ good cards in their suit, 8+'), ('you', '<b>X</b>: penalty'), ('pa', 'Pass')],
            [('q', 'Weak, 5+ suit above theirs'), ('you', '<b>2 of your suit</b>: to play'), ('pa', 'Pass')],
            [('q', 'Weak, 6+ suit below theirs'), ('you', '<b>2NT</b>: relay'), ('pa', '<b>3♣</b> (forced)'), ('next', 'Pass with clubs<br>else <b>3 of your suit</b>, to play')],
            [('q', 'Game values, 5+ suit'), ('you', '<b>3 of your suit</b>: game forcing'), ('pa', 'Raises a major with three<br>else <b>3NT</b> with their suit held')],
            [('q', 'Game, 4-card major, NO stopper'), ('you', '<b>Cue bid</b> (3 of their suit): Stayman'), ('pa', 'Four-card major → bid it<br>else <b>3NT</b> with a stopper<br>else <b>4m</b>')],
            [('q', 'Game, 4-card major, WITH stopper'), ('you', '<b>2NT</b>'), ('pa', '<b>3♣</b>'), ('next', '<b>Cue bid</b>: Stayman with a stopper'), ('end', 'Opener: <b>4M</b> with four, else <b>3NT</b>')],
            [('q', 'Game, no major, NO stopper'), ('you', '<b>3NT</b> at once'), ('pa', 'Pass with a stopper<br>else pull to <b>4m</b>')],
            [('q', 'Game, no major, WITH stopper'), ('you', '<b>2NT</b>'), ('pa', '<b>3♣</b>'), ('next', '<b>3NT</b>'), ('end', 'Pass')],
        ],
        'Fast denies, slow shows: going straight to 3NT or the cue bid denies a stopper; going through 2NT first shows one.'),
    'Landy_Flowchart': (
        'Landy', 'RHO opens 1NT; you act over it (Landy replaces Cappelletti)', 'What do you hold? (8+ to act)', [
            [('q', 'Balanced 16+'), ('you', '<b>X</b>: penalty'), ('pa', 'Pass: leave it in')],
            [('q', 'Both majors, 5-4 or better'), ('you', '<b>2♣</b>: Landy'), ('pa', 'Longer major: <b>2♥/2♠</b><br>equal: <b>2♦</b> asks<br>3M invite (11-12) · 4M game (13+)<br>long clubs, no fit: pass'), ('next', 'Over 2♦: bid your longer major<br>over 3M: <b>4M</b> with 11+ or ≤6 losers')],
            [('q', 'Six+ diamonds, hearts or spades'), ('you', '<b>2 of your suit</b>: natural'), ('pa', 'Raise a major with three: 3M 11-12, 4M 13+<br>else pass')],
            [('q', 'Good five-card major<br>(or five + a 4-card minor)'), ('you', '<b>2♥ / 2♠</b>: natural'), ('pa', 'Raise with three, as above')],
            [('q', 'Six+ clubs'), ('you', '<b>3♣</b>: natural<br>(2♣ is Landy)'), ('pa', 'Usually pass')],
            [('q', '5-5 minors'), ('you', '<b>2NT</b>'), ('pa', 'Longer minor at the 3-level')],
            [('q', 'None of these'), ('you', '<b>Pass</b>')],
        ],
        'Landy shows the majors because that is where you want to play part-scores; a two-suiter with a minor overcalls the major naturally.'),
    'Cappelletti_Flowchart': (
        'Cappelletti: answering partner', 'LHO opens 1NT (15-17); partner makes a Cappelletti call', "Partner's call", [
            [('q', '2♣: one long suit (six+)'), ('you', '<b>Pass</b>: six+ clubs<br><b>2♥ / 2♠</b>: five+, weak (0-10)<br><b>2NT</b>: 11+, no short suit (invites)<br><b>2♦</b>: relay, all other hands<br>If they double: <b>XX</b> 7+, no short suit'),
             ('pa', 'Over 2♦: pass with diamonds, else bids his suit<br>Over 2NT: game with a maximum*, else three of his suit<br>Over XX: his suit (pass with clubs)'),
             ('next', 'After the relay: pass, or <b>4M</b> with three+ and 12+')],
            [('q', '2♦: both majors'), ('you', '<b>2♥ / 2♠</b>: preference (equal: 2♥)<br><b>3♥ / 3♠</b>: four+ and 9-12, invites<br><b>4♥ / 4♠</b>: four+ and 13+<br>Short in both majors: <b>pass</b> six+ ♦ · <b>3♣</b> six+ ♣ · <b>2NT</b> both minors, asks'),
             ('pa', 'Over 3M: <b>4M</b> with a maximum*<br>Over 2NT: his better minor<br>Over 2♥ / 2♠ (forced, count about 10 losers): with five+ of it, <b>4M</b> with 4 losers or fewer, <b>3M</b> invites with 5, else pass; with four, pass'),
             ('next', 'Over his 3M invite: <b>4M</b> with 9 losers or fewer')],
            [('q', '2♥ / 2♠: that major and a minor'), ('you', 'Fit (three+): <b>pass</b> 0-7 · <b>raise</b> 8-9 · <b>2NT</b> then raise, 10-12 · <b>4M</b> 13+<br>No fit: <b>2NT</b> asks for the minor<br>Two cards and no four-card minor: <b>pass</b>'),
             ('pa', 'Over 2NT: <b>3♣ / 3♦</b>, his minor<br>Over the raise: 4M only with 5 losers or fewer'),
             ('next', 'Fit: <b>3M</b> invites (he bids 4M with a maximum*)<br>No fit: pass his minor; with two of his major and two or fewer of his minor, <b>3M</b>')],
            [('q', '2NT: both minors'), ('you', '<b>3♣ / 3♦</b>: preference, to play (equal: 3♣)<br><b>4♣ / 4♦</b>: four+, a short suit and 10+, invites<br><b>3♥ / 3♠</b>: own six+ major, short minors'),
             ('pa', 'Over 4m: <b>5m</b> with a maximum*, else pass<br>Over 3♣ / 3♦ (forced, about 10 losers): <b>5m</b> with 3 losers or fewer, <b>4m</b> invites with 4')],
            [('q', 'X: penalty (16+)'), ('you', '<b>Pass</b>')],
        ],
        '*A maximum: 12+ HCP or 6 losers or fewer (partner\'s Cappelletti call shows 8-15). Partner\'s first call is on the main chart (F). The answers follow the WBF Youth page "Cappelletti Convention" (youth.worldbridge.org/cappelletti-convention/), not the main chart; figures the page leaves out are trainer guides, listed in CHART-QUESTIONS.md.',
        'Strong NT system · answers from the WBF Youth page'),
    'MultiLandy_Flowchart': (
        'Multi-Landy', 'RHO opens 1NT; you act over it (instead of Cappelletti)', 'What do you hold? (8+ to act)', [
            [('q', 'Balanced 16+'), ('you', '<b>X</b>: penalty'), ('pa', 'Pass: leave it in')],
            [('q', 'Both majors, 5-4 or better'), ('you', '<b>2♣</b>'), ('pa', 'Longer major: <b>2♥/2♠</b><br>equal: <b>2♦</b> asks<br>3M invite · 4M game'), ('next', 'Over 2♦: your longer major<br>over 3M: <b>4M</b> with 11+ or ≤6 losers')],
            [('q', 'One major, six+<br>(or a good five)'), ('you', '<b>2♦</b>: Multi'), ('pa', '<b>2♥</b>: pass or correct<br><b>2NT</b> (12+): asks'), ('next', 'Over 2♥: pass with hearts, <b>2♠</b> with spades<br>over 2NT: <b>3M</b> min · <b>4M</b> max')],
            [('q', 'A major (five+)<br>and a minor (four+)'), ('you', '<b>2♥ / 2♠</b>'), ('pa', 'Pass with two+<br>3M invite · 4M game (three+)<br><b>2NT</b> with 0-1: asks for the minor'), ('next', 'Over 2NT: <b>3♣ / 3♦</b>')],
            [('q', '5-5 minors'), ('you', '<b>2NT</b>'), ('pa', 'Longer minor at the 3-level')],
            [('q', 'Six+ clubs or diamonds'), ('you', '<b>3♣ / 3♦</b>: natural'), ('pa', 'Pass, or 3NT with 13+')],
            [('q', 'None of these'), ('you', '<b>Pass</b>')],
        ],
        'Multi-Landy shows every major-suit hand: both majors (2♣), one major (2♦), or a major and a minor (2♥/2♠).'),
    'Defence_to_Preempts_Flowchart': (
        'Defence to pre-empts', 'RHO opens a weak two (or a three-level pre-empt)', 'What do you hold?', [
            [('q', 'Short in their suit, support for the rest<br>12+ (13+ over a three)'), ('you', '<b>X</b>: takeout'), ('pa', 'Lebensohl (over a two):<br>0-7: 2-level suit, or <b>2NT</b> → 3♣ → your suit<br>8-11: 3-level suit<br>12+: <b>cue</b> (asks for a major), 3NT, 4M'), ('next', 'Over 2NT: <b>3♣</b><br>over the cue: four-card major, else 3NT, else 4m')],
            [('q', 'Balanced 15-18,<br>their suit stopped'), ('you', '<b>2NT</b>'), ('pa', '3NT with 8+')],
            [('q', 'Good suit (six, or a good five)'), ('you', '<b>Overcall</b>: 10+ at the 2-level, 12+ at the 3-level'), ('pa', 'Raise a major to game with three and 11+')],
            [('q', 'Six-card major, 16+ or ≤5 losers'), ('you', '<b>4M</b>')],
            [('q', 'Balanced 19+ (16-21 over a three), stopped'), ('you', '<b>3NT</b>')],
            [('q', 'None of these'), ('you', '<b>Pass</b>')],
        ],
        'Over a three-level pre-empt, partner of the doubler bids his best suit (a major first), game with 10+, or passes with a trump stack.'),
    'Checkback_Flowchart': (
        'Checkback', '1♣/1♦/1♥ – 1♥/1♠ – 1NT (12-14) – ?', 'Responder: what do you hold?', [
            [('q', 'Five cards in your major, 11+'), ('you', '<b>2♣</b>: Checkback'), ('pa', '<b>2M</b>: three, minimum<br><b>3M</b>: three, maximum<br><b>2♥</b>: four hearts<br><b>2♦</b>: no fit, minimum<br><b>2NT</b>: no fit, maximum'), ('next', 'Fit: <b>4M</b> (13+) or 3M invite<br>no fit: <b>3NT</b> (13+) or 2NT invite')],
            [('q', 'Six cards in your major'), ('you', '2M (weak) · 3M (11-12) · 4M (13+)')],
            [('q', 'Four-card major only'), ('you', 'Pass (≤10) · 2NT (11-12) · 3NT (13+)')],
        ],
        'Opener answers support first, then four hearts, then shows minimum (2♦) or maximum (2NT).'),
    'Defence_to_Multi_Flowchart': (
        'Defence to their Multi 2♦', 'RHO opens 2♦: a weak two in hearts or spades', 'What do you hold?', [
            [('q', '13-15 balanced, or 19+'), ('you', '<b>X</b>'), ('pa', 'Wait for their major, then:<br>X with four+ of it (penalty)<br>11+: 3NT (4M with five)<br>weak with five: bid it')],
            [('q', '16-18 balanced'), ('you', '<b>2NT</b>'), ('pa', '3NT with 9+')],
            [('q', 'Good major (11+)'), ('you', '<b>2♥ / 2♠</b> natural')],
            [('q', 'Six good clubs or diamonds'), ('you', '<b>3♣ / 3♦</b> natural')],
            [('q', 'Takeout shape, 12+'), ('you', '<b>Pass</b>'), ('next', 'They show their major (2♥ pass-or-correct, 2♠)'), ('end', '<b>X</b> = takeout of it; partner answers with Lebensohl')],
            [('q', 'None of these'), ('you', '<b>Pass</b>')],
        ],
        'Pass and double later: once you know their major, a double is takeout, just as over a weak two.'),
    'Responsive_Doubles_Flowchart': (
        'Responsive doubles', 'LHO opens 1x, partner doubles (or overcalls), RHO raises', 'What do you hold? (8+ at the two-level, 10+ at the three)', [
            [('q', 'Partner doubled; both unbid minors (no four-card major)'), ('you', '<b>X</b>: responsive'), ('pa', 'His better minor')],
            [('q', 'Partner doubled a minor; both majors'), ('you', '<b>X</b>: responsive'), ('pa', 'His better major')],
            [('q', 'One four-card unbid major'), ('you', '<b>Bid it</b>')],
            [('q', 'Partner overcalled; both unbid suits, no fit'), ('you', '<b>X</b>: responsive'), ('pa', 'His better one')],
            [('q', 'Fit for partner\'s overcall'), ('you', '<b>Raise</b>')],
            [('q', 'Five-card suit / their suit stopped, 11+'), ('you', '<b>Bid it</b> / <b>NT</b>')],
        ],
        'The double says: I have values and the unbid suits, but no clear bid. Partner chooses.'),
    'Unusual_vs_Unusual_Flowchart': (
        'Unusual vs unusual', 'Partner opens 1♥/1♠; RHO bids 2NT (minors) or Michaels', 'What do you hold?', [
            [('q', 'Three+ trumps, 10+'), ('you', 'Over 2NT: <b>3♣</b> (hearts) / <b>3♦</b> (spades)<br>over Michaels: <b>cue their major</b>'), ('pa', '<b>4M</b> with 15+ or ≤6 losers<br>else 3M'), ('next', 'Over 3M: game with 13+ or ≤7 losers')],
            [('q', 'Over 2NT: five+ of the other major, 10+'), ('you', 'The other cue: forcing'), ('pa', '4 of your major with three, else 3NT')],
            [('q', 'Three+ trumps, 6-9'), ('you', '<b>3M</b>: competitive')],
            [('q', 'Four+ trumps, weak and shapely'), ('you', '<b>4M</b>')],
            [('q', '10+, no fit'), ('you', '<b>X</b>'), ('pa', 'Pass: defend')],
            [('q', 'None of these'), ('you', '<b>Pass</b>')],
        ],
        'Over 2NT the lower cue (3♣) shows the lower major (hearts), the higher cue (3♦) shows spades.'),
    'Drury_Flowchart': (
        'Drury', 'You passed; partner opens 1♥/1♠ in third or fourth seat', 'What do you hold?', [
            [('q', 'Three+ trumps, 10-11<br>(9 with ≤8 losers)'), ('you', '<b>2♣</b>: Drury'), ('pa', '<b>2M</b>: light or minimum<br><b>4M</b>: full opening (14+ or ≤6 losers)'), ('next', 'Pass')],
            [('q', 'Three+ trumps, 6-9'), ('you', '<b>2M</b>')],
            [('q', 'Four trumps'), ('you', 'Bergen as usual, unless 10-11 (Drury)')],
            [('q', 'No fit'), ('you', '1NT / new suit as usual')],
        ],
        'Drury lets you show a limit raise at the two-level, so a light third-seat opener can stop in 2M.'),
    'Puppet_Stayman_Flowchart': (
        'Puppet Stayman', 'Partner opens 2NT (20-22, may hold a five-card major)', 'What do you hold? (4+ HCP)', [
            [('q', 'Three or four cards in a major (no five)'), ('you', '<b>3♣</b>: Puppet'), ('pa', '<b>3♥/3♠</b>: five<br><b>3♦</b>: a four-card major<br><b>3NT</b>: neither'), ('next', 'Over 3♥/3♠: 4M with three, else 3NT<br>over 3♦: <b>3♥</b> = 4♠ · <b>3♠</b> = 4♥ · <b>4♦</b> = both · 3NT = none'), ('end', 'Opener: 4M with the fit, else 3NT')],
            [('q', 'Five-card major'), ('you', 'Transfer (3♦ / 3♥)')],
            [('q', 'Six-card major, game'), ('you', 'Texas (4♦ / 4♥)')],
            [('q', 'No major'), ('you', '<b>3NT</b>')],
        ],
        'After 3♦ responder bids the major he does NOT hold, so the 2NT opener declares the 4-4 fit.'),
    'Jordan_2NT_Flowchart': (
        'Jordan 2NT', 'Partner opens 1♥/1♠ and RHO doubles (takeout)', 'What do you hold?', [
            [('q', 'Three+ trumps, 10+'), ('you', '<b>2NT</b>: Jordan (limit raise or better)'), ('pa', '<b>3M</b>: minimum<br><b>4M</b>: 15+ or ≤6 losers'), ('next', 'Over 3M: 4M with 13+ (or ≤7 losers), else pass')],
            [('q', 'Three+ trumps, 6-9'), ('you', '<b>2M</b>')],
            [('q', 'Four trumps, weak (2-6)'), ('you', '<b>3M</b>: pre-emptive')],
            [('q', 'Five+ trumps, weak'), ('you', '<b>4M</b>: pre-emptive')],
            [('q', 'No fit, 10+'), ('you', '<b>XX</b>: penalty-minded (denies a fit)')],
        ],
        'Without Jordan, a good raise redoubles first and supports next time.'),
}

CSS = '''
@page { size: A4 landscape; margin: 10mm; }
* { box-sizing: border-box; }
body { font: 10.6pt/1.34 "Helvetica Neue", Arial, sans-serif; color: #1b2420; margin: 0; }
header { display: flex; align-items: baseline; gap: 12px; margin-bottom: 8px; }
h1 { font-size: 18pt; margin: 0; color: #1f6a48; }
.ctx { color: #5a6a62; font-size: 10pt; }
.date { margin-left: auto; color: #8a968f; font-size: 8pt; }
.top { margin: 0 auto 0; width: max-content; max-width: 70%; background: #18221c; color: #fff; border-radius: 10px; padding: 8px 16px; font-weight: 700; font-size: 11pt; text-align: center; }
.bar { height: 14px; border-left: 2px solid #9fb0a6; margin: 0 auto; width: 0; }
.cols { display: grid; gap: 8px; border-top: 2px solid #9fb0a6; padding-top: 12px; position: relative; }
.col { display: flex; flex-direction: column; align-items: stretch; position: relative; }
.col::before { content: ''; position: absolute; top: -12px; left: 50%; height: 12px; border-left: 2px solid #9fb0a6; }
.box { border-radius: 8px; padding: 6px 8px; text-align: center; }
.arrow { text-align: center; color: #9fb0a6; font-size: 11pt; line-height: 1; margin: 2px 0; }
.q { background: #eef3ef; border: 1.5px solid #c9d3cd; font-weight: 700; }
.you { background: #1f6a48; color: #fff; }
.you .r { color: #ffc2ca; }
.pa { background: #fff; border: 1.5px solid #1f6a48; }
.pa::before { content: 'Partner'; display: block; font-size: 7pt; letter-spacing: .06em; text-transform: uppercase; color: #1f6a48; font-weight: 700; }
.next { background: #fff; border: 1.5px dashed #1f6a48; }
.next::before { content: 'You'; display: block; font-size: 7pt; letter-spacing: .06em; text-transform: uppercase; color: #1f6a48; font-weight: 700; }
.end { background: #f6f1e4; border: 1.5px solid #d8c89a; }
.you::before { content: 'You'; display: block; font-size: 7pt; letter-spacing: .06em; text-transform: uppercase; color: #bfe0cf; font-weight: 700; }
.r { color: #c0263b; }
table { width: 100%; border-collapse: collapse; text-align: left; } td { padding: 2px 4px; vertical-align: top; border-top: 1px solid #e3e8e4; } tr:first-child td { border-top: none; } td:first-child { white-space: nowrap; width: 1%; }
footer { margin-top: 10px; color: #3d4a43; font-size: 9pt; border-top: 1px solid #d8ded9; padding-top: 6px; }
'''

def build_all():
  for name, (title, ctx, top, cols, foot, *kind) in CHARTS.items():
      kind = kind[0] if kind else 'Optional convention · 5CM / strong NT'
      colhtml = ''
      for col in cols:
          parts = []
          for i, (k, t) in enumerate(col):
              if i:
                  parts.append('<div class="arrow">▼</div>')
              parts.append(f'<div class="box {k}">{S(t)}</div>')
          colhtml += f'<div class="col">{"".join(parts)}</div>'
      widths = ' '.join('2.6fr' if any('<table>' in t for _, t in c) else '1fr' for c in cols)
      html = f'''<!DOCTYPE html><html><head><meta charset="utf-8"><title>{title}</title><style>{CSS}
  .cols {{ grid-template-columns: {widths}; }}</style></head><body>
  <header><h1>{S(title)}</h1><span class="ctx">{S(ctx)}</span><span class="date">{kind} · {date}</span></header>
  <div class="top">{S(top)}</div><div class="bar"></div><div class="cols">{colhtml}</div>
  <footer>{S(foot)}</footer></body></html>'''
      open(f'{name}.html', 'w').write(html)
      print(name)


if __name__ == '__main__':
    build_all()
