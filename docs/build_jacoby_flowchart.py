"""Jacoby 2NT flowchart with worked examples (two A4 landscape pages), in the style of the option flowcharts.
Usage: python3 build_jacoby_flowchart.py "date"  -> Jacoby_2NT_Flowchart.html; render_option_flowcharts.py makes the PDF.
Every example hand is checked against the trainer (tests: 'Jacoby flowchart examples')."""
import sys
from build_option_flowcharts import CSS, S

date = sys.argv[1] if len(sys.argv) > 1 else ''


def col(*nodes):
    parts = []
    for i, (k, t) in enumerate(nodes):
        if i:
            parts.append('<div class="arrow">▼</div>')
        parts.append(f'<div class="box {k}">{S(t)}</div>')
    return f'<div class="col">{"".join(parts)}</div>'


def tier(top, cols):
    return f'<div class="top">{S(top)}</div><div class="bar"></div><div class="cols" style="grid-template-columns: repeat({len(cols)}, 1fr)">{"".join(cols)}</div>'


respond = tier('Partner opens 1♥ / 1♠. You have 4+ trumps. How strong?', [
    col(('q', '6-9'), ('you', '<b>2M</b> (0-6) · <b>3♦</b> Bergen (7-9)'), ('end', 'Not Jacoby')),
    col(('q', '10-12'), ('you', '<b>3♣</b> Bergen limit raise'), ('end', 'Not Jacoby')),
    col(('q', 'Game values: 13+, or 7+ with 7 losers or fewer'), ('q', 'A good 5-card side suit (two of the top three)?'), ('you', 'Yes: bid it first (forcing), then support')),
    col(('q', 'Game values'), ('q', 'A singleton (not A/K) or void, and 15 or less?'), ('you', 'Yes: <b>splinter</b>, a double jump in the short suit')),
    col(('q', 'Game values'), ('q', 'Neither'), ('you', '<b>2NT</b> Jacoby: 4+ trumps, game forcing')),
])

answer = tier('Opener answers Jacoby 2NT (in this order) — and what you do next', [
    col(('pa', '<b>4 of a new suit</b><br>a good 5-card side suit'), ('next', 'Slam with 31+ between you (or the losers say 12 tricks), else <b>4M</b>')),
    col(('pa', '<b>3 of a new suit</b><br>a singleton or void there'), ('next', 'Slam with 31+ between you (or the losers say 12 tricks), else <b>4M</b>')),
    col(('pa', '<b>4M</b><br>flat, 11-13'), ('next', 'Pass (slam only with 18+ and the key cards)')),
    col(('pa', '<b>3NT</b><br>flat, 14-15'), ('next', '16 or less: <b>4M</b><br>more: control bid or RKCB')),
    col(('pa', '<b>3M</b><br>flat, 16+ (18+ with 0-1 key cards)'), ('next', 'Slam with 31+ between you: control bid or RKCB, else <b>4M</b>')),
    col(('pa', '<b>4NT</b><br>flat 18+ with 2+ key cards'), ('next', 'Answer RKCB')),
])

EX = [
    # (auction, hand, call, why)
    ('1♠ – ?', '♠KJ74 ♥A62 ♦KQ5 ♣Q84', '2NT', 'Four trumps, 15 HCP, no shortness and no good side suit: the classic Jacoby hand.'),
    ('1♠ – ?', '♠KQ74 ♥A962 ♦Q53 ♣84', '2NT', 'Only 11 HCP, but 7 losers (♠KQ74 1 · ♥A962 2 · ♦Q53 2 · ♣84 2): plays like 13+, so game forcing.'),
    ('1♥ – ?', '♠A2 ♥KJ74 ♦K853 ♣Q84', '2NT', 'Four hearts, 13 HCP, flat.'),
    ('1♠ – ?', '♠KJ74 ♥AQ62 ♦4 ♣KJ83', '4♦', 'Not Jacoby: a singleton diamond, so splinter. Partner can judge whether his diamond honours are wasted.'),
    ('1♠ – ?', '♠KJ74 ♥4 ♦AKJ85 ♣Q42', '2♦', 'Not Jacoby: a good five-card side suit is shown first, then strong spade support.'),
    ('1♠ – ?', '♠KJ74 ♥Q62 ♦K53 ♣J84', '3♣', 'Not Jacoby: 10 HCP and 8 losers is a limit raise (Bergen 3♣).'),
    ('1♠ – ?', '♠KJ7 ♥A62 ♦KQ54 ♣Q84', '3NT', 'Not Jacoby: only three trumps. Balanced 13-15 with three: 3NT, partner chooses.'),
    ('1♠ – 2NT – ?', '♠AQ853 ♥KJ74 ♦5 ♣AQ3', '3♦', 'Opener: singleton diamond, shown at the 3-level.'),
    ('1♠ – 2NT – ?', '♠AJ853 ♥7 ♦AKJ74 ♣Q3', '4♦', 'Opener: a good five-card diamond suit comes before the short heart.'),
    ('1♠ – 2NT – ?', '♠KQ853 ♥Q74 ♦Q53 ♣A3', '4♠', 'Opener: flat minimum (13).'),
    ('1♠ – 2NT – ?', '♠KQ853 ♥K74 ♦K53 ♣A3', '3NT', 'Opener: flat 14-15 (15).'),
    ('1♠ – 2NT – ?', '♠AQ853 ♥K74 ♦K53 ♣A3', '3♠', 'Opener: flat 16+ (16), slam interest.'),
    ('1♠ – 2NT – ?', '♠KQJ53 ♥KQ4 ♦KQ3 ♣K3', '3♠', 'Opener: flat 18+ (19) with one key card (♠K): 3♠, slam interest.'),
    ('1♠ – 2NT – ?', '♠AKJ53 ♥KQ4 ♦K53 ♣A3', '4NT', 'Opener: 20 with two aces and the ♠K: ask for key cards straight away.'),
    ('1♠ – 2NT – 4♠ – ?', '♠KJ74 ♥A62 ♦KQ5 ♣Q84', 'Pass', 'Responder: opener is flat 11-13; 15 + 13 is under 31.'),
    ('1♠ – 2NT – 3NT – ?', '♠KJ74 ♥A62 ♦KQ5 ♣Q84', '4♥', 'Responder: 15 + 14-15 = 29+, slam possible, but no club control: control bid 4♥ (the ♥A).'),
]
rows = ''.join(f'<tr><td>{S(a)}</td><td class="h">{S(h)}</td><td class="c">{S(c)}</td><td>{S(w)}</td></tr>' for a, h, c, w in EX)
EXCSS = '''
.page2 { break-before: page; }
table.ex { width: 100%; border-collapse: collapse; margin-top: 6px; }
table.ex th { text-align: left; font-size: 8.5pt; text-transform: uppercase; letter-spacing: .05em; color: #1f6a48; border-bottom: 2px solid #1f6a48; padding: 4px 6px; }
table.ex td { border-bottom: 1px solid #d8ded9; padding: 5px 6px; vertical-align: top; }
table.ex td.h { white-space: nowrap; font-weight: 600; }
table.ex td.c { white-space: nowrap; font-weight: 700; color: #1f6a48; font-size: 11pt; }
.gap { height: 14px; }
'''
html = f'''<!DOCTYPE html><html><head><meta charset="utf-8"><title>Jacoby 2NT</title><style>{CSS}{EXCSS}</style></head><body>
<header><h1>Jacoby 2NT</h1><span class="ctx">Over 1♥ / 1♠: four+ trumps and game values</span><span class="date">5CM / strong NT · {date}</span></header>
{respond}<div class="gap"></div>{answer}
<footer>Shortness first matters for slam: partner's honours opposite your singleton are wasted, aces and kings elsewhere are gold. With a flat hand opener shows his strength instead.</footer>
<div class="page2"><header><h1>Jacoby 2NT: examples</h1><span class="ctx">Each one is what the trainer bids</span></header>
<table class="ex"><tr><th>Auction</th><th>Hand</th><th>Bid</th><th>Why</th></tr>{rows}</table></div>
</body></html>'''
open('Jacoby_2NT_Flowchart.html', 'w').write(html)
print('Jacoby_2NT_Flowchart')
