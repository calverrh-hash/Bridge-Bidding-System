"""Render options.html (from build_options_chart.py) to Options_Conventions_A4.pdf."""
from playwright.sync_api import sync_playwright
import os
here = os.path.dirname(os.path.abspath(__file__))
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page()
    pg.goto('file://' + os.path.join(here, 'options.html')); pg.wait_for_timeout(300)
    pg.pdf(path=os.path.join(here, 'Options_Conventions_A4.pdf'), format='A4', print_background=True, margin={'top': '12mm', 'bottom': '12mm', 'left': '12mm', 'right': '12mm'})
    print(pg.evaluate("document.body.scrollHeight"))
    b.close()
