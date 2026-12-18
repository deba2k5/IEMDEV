"""Render every event poster to assets/posters/<slug>.png (1080x1350).
Needs the site served locally:  python -m http.server 5180   (from the IEMDEV folder)
Run:  python tools/render_posters.py [base_url]"""
import sys, json, subprocess, pathlib
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent
BASE = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:5180'
events = json.loads(subprocess.check_output(['node', '-e', "global.window={};require(process.argv[1]);process.stdout.write(JSON.stringify(window.IEMDEV_EVENTS))", str(ROOT / 'assets' / 'events-data.js')]))
out = ROOT / 'assets' / 'posters'; out.mkdir(exist_ok=True)
tpl = out / 'templates'; tpl.mkdir(exist_ok=True)
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': 1080, 'height': 1350})
    for e in events:
        pg.goto(f"{BASE}/posters/poster.html?e={e['slug']}"); pg.wait_for_function('window.posterReady', timeout=60000); pg.wait_for_timeout(150)
        pg.locator('#p').screenshot(path=str(out / f"{e['slug']}.png")); print('poster', e['slug'])
        pg.goto(f"{BASE}/posters/poster.html?e={e['slug']}&bg=1"); pg.wait_for_function('window.posterReady', timeout=60000)
        pg.locator('#p').screenshot(path=str(tpl / f"{e['slug']}-bg.png")); print('template', e['slug'])
    b.close()
