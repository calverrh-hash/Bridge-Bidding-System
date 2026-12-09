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
  for name, (title, ctx, top, cols, foot) in CHARTS.items():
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
  <header><h1>{S(title)}</h1><span class="ctx">{S(ctx)}</span><span class="date">Optional convention · 5CM / strong NT · {date}</span></header>
  <div class="top">{S(top)}</div><div class="bar"></div><div class="cols">{colhtml}</div>
  <footer>{S(foot)}</footer></body></html>'''
      open(f'{name}.html', 'w').write(html)
      print(name)


if __name__ == '__main__':
    build_all()
