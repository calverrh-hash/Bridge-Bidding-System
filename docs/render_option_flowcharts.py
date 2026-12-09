"""Render the four option flowcharts (from build_option_flowcharts.py) to PDF, A4 landscape.
Prints each page's content height so overflow (more than one page) shows up."""
import os
from playwright.sync_api import sync_playwright

here = os.path.dirname(os.path.abspath(__file__))
import sys
NAMES = sys.argv[1:] or ['FourWay_Transfers_Flowchart', 'Inverted_Minors_Flowchart', 'Fourth_Suit_Forcing_Flowchart', 'Lebensohl_Flowchart', 'Landy_Flowchart', 'MultiLandy_Flowchart', 'Jacoby_2NT_Flowchart']
with sync_playwright() as p:
    b = p.chromium.launch()
    pg = b.new_page(viewport={'width': 1085, 'height': 760})
    for n in NAMES:
        pg.goto('file://' + os.path.join(here, n + '.html'))
        pg.wait_for_timeout(200)
        h = pg.evaluate('document.body.scrollHeight')
        pg.pdf(path=os.path.join(here, n + '.pdf'), format='A4', landscape=True, print_background=True,
               margin={'top': '10mm', 'bottom': '10mm', 'left': '10mm', 'right': '10mm'})
        pg.screenshot(path=os.path.join(here, n + '.png'), full_page=True)
        print(n, h)
    b.close()
