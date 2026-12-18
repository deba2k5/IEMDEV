"""Render the v2 'frontier' landscape backgrounds (1920x1080): bare, and with 8 empty ice slots.
Needs the site served locally:  python -m http.server 5180   (from the IEMDEV folder)"""
import sys, pathlib
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent
BASE = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:5180'
out = ROOT / 'assets' / 'posters' / 'templates'
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': 1920, 'height': 1080})
    for q, name in [('', 'all-events-landscape-v2-bg.png'), ('?slots=8', 'all-events-landscape-v2-bg-8slots.png')]:
        pg.goto(f'{BASE}/posters/landscape-v2.html{q}'); pg.wait_for_function('window.posterReady', timeout=60000); pg.wait_for_timeout(150)
        pg.locator('#p').screenshot(path=str(out / name)); print('saved', name)
    b.close()
