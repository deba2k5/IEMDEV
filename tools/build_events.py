"""Builds events/<slug>.html for every IEMDEV event.
Text lives in assets/events-data.js (parsed here) plus the per-event MODULES below.
Run:  python tools/build_events.py
"""
import json, pathlib, re, html

ROOT = pathlib.Path(__file__).resolve().parent.parent
import subprocess
EVENTS = json.loads(subprocess.check_output(['node', '-e', "global.window={};require(process.argv[1]);process.stdout.write(JSON.stringify(window.IEMDEV_EVENTS))", str(ROOT / 'assets' / 'events-data.js')]).decode('utf-8'))

ALIGN = {'nexverse': 'left', 'tech-trivia': 'right', 'blockchain-workshop': 'left', 'agentic-ai-workshop': 'center',
         'treasure-hunt': 'left', 'prompt-verse': 'right', 'meme-a-thon': 'center'}
ICON_CAL = '<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M3 1h2v2h6V1h2v2h2v12H1V3h2zm0 5v7h10V6z"/></svg>'
ICON_PIN = '<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M6 1h4v1h2v1h1v2h1v4h-1v2h-1v1h-1v1h-1v1H9v1H7v-1H6v-1H5v-1H4v-1H3V9H2V5h1V3h1V2h2zm1 4v1H6v2h1v1h2V8h1V6H9V5z"/></svg>'
ICON_CLK = '<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M5 1h6v1h2v2h1v2h1v4h-1v2h-1v2h-2v1H5v-1H3v-2H2v-2H1V6h1V4h1V2h2zm1 2v1H4v2H3v4h1v2h2v1h4v-1h2v-2h1V6h-1V4h-2V3zm1 2h2v3h2v2H7z"/></svg>'
ARROW = '<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M2 7h8V5h2v2h2v2h-2v2h-2V9H2z"/><path d="M8 3h2v2H8zm0 8h2v2H8z"/></svg>'
LOCK = '<svg class="lock" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M5 1h6v1h1v1h1v4h1v8H2V7h1V3h1V2h1zm1 2v1H5v3h6V4h-1V3zm1 7v3h2v-3z"/></svg>'

def head(n, eyebrow, title, light=False):
    return f'<div class="eyebrowRow lbl rv"><b></b>[ {n} ] {eyebrow}</div>\n      <h2 class="h2 rv">{title}</h2>'

MODULES = {
 'nexverse': (False, f'''{head('02','The clock','Eight hours.<br><em>One build.</em>')}
      <div class="mod-hours rv" aria-hidden="true">{''.join(f'<div class="hr"><div class="fill"></div><span>H{i}</span><small>{"KICKOFF" if i==1 else "DEMOS" if i==8 else "BUILD"}</small></div>' for i in range(1,9))}</div>
      <div class="trio">
        <div class="panel rv"><span class="n">01</span><h3>Ideate</h3><p>Pick a problem you care about and cut it down to something you can finish in a day.</p></div>
        <div class="panel rv"><span class="n">02</span><h3>Build</h3><p>Heads down. Ship the smallest version that works, then make it better.</p></div>
        <div class="panel rv"><span class="n">03</span><h3>Demo</h3><p>Show it running. A working demo beats a perfect slide every time.</p></div>
      </div>'''),
 'tech-trivia': (True, f'''{head('02','Warm-up round','Think you’re <em>quick?</em>')}
      <div class="quiz rv"><div class="q" aria-live="polite"></div><div class="opts"></div><div class="meta"></div></div>
      <p class="rv" style="margin-top:26px;opacity:.6">Warm-up only. The real questions stay frozen until the day.</p>'''),
 'blockchain-workshop': (False, f'''{head('02','Try it live','Change one block.<br><em>Break the chain.</em>')}
      <p class="rv" style="max-width:40rem;margin-top:18px;opacity:.8;font-size:18px;line-height:1.6">Each block stores the hash of the block before it. Edit any block’s data and its hash changes, so the next block’s link breaks. Re-mine to fix the chain.</p>
      <div class="chain">{''.join(f"""<div class="blk rv"><h3>Block #{i+1}<span class="st">linked</span></h3><label for="b{i}">Data</label><input id="b{i}" value="{d}" autocomplete="off" spellcheck="false"><label>Prev hash</label><code class="prev">…</code><label>Hash</label><code class="hash">…</code></div>""" for i,d in enumerate(['IEMDEV day one','Alice pays Bob 5','Penguin buys a scarf']))}</div>
      <div class="rv" style="display:flex;gap:16px;align-items:center;flex-wrap:wrap;margin-top:22px"><button class="btn accent" id="relink" type="button">Re-mine the chain {ARROW}</button><span class="lbl" style="opacity:.55">Real SHA-256, running in your browser</span></div>'''),
 'agentic-ai-workshop': (False, f'''{head('02','The agent loop','Plan. Act.<br><em>Observe. Repeat.</em>')}
      <div class="loop">
        <div class="ring rv" aria-hidden="true"><div class="node n0"><b>Plan</b><small>split the goal</small></div><div class="node n1"><b>Act</b><small>call a tool</small></div><div class="node n2"><b>Observe</b><small>read the result</small></div><div class="node n3"><b>Reflect</b><small>fix the plan</small></div><div class="core">LOOP</div></div>
        <div class="panel rv"><div class="lbl" style="opacity:.55;margin-bottom:12px">Agent log · a made-up run</div><div class="log" aria-live="off"></div></div>
      </div>'''),
 'treasure-hunt': (True, f'''{head('02','Warm-up clue','Crack this <em>first.</em>')}
      <div class="cipher rv">
        <div class="code" aria-label="Encoded clue"></div>
        <form><label class="lbl" for="ans" style="position:absolute;left:-9999px">Your answer</label><input id="ans" placeholder="Type the hidden message" autocomplete="off"><button class="btn dark" type="submit">Check {ARROW}</button><button class="btn" id="hintBtn" type="button" style="box-shadow:inset 0 0 0 2px #c9dcf8">Hint</button></form>
        <div class="res" aria-live="polite"></div><div class="hint"></div>
      </div>
      <p class="rv" style="margin-top:26px;opacity:.6">Just a warm-up. Real clues stay hidden until the hunt.</p>'''),
 'prompt-verse': (False, f'''{head('02','Mock duel','Same task.<br><em>Two prompts.</em>')}
      <div class="task rv">Task: <span>write a one-line tagline for IEMDEV</span></div>
      <div class="duel">
        <div class="side rv" data-prompt="make a tagline for a tech fest" data-out="IEMDEV: Where Technology Meets Innovation!"><div class="who">PROMPTER A</div><div class="prompt"></div><div class="out"></div><button class="btn ghost" type="button">Pick A</button></div>
        <div class="vs rv" aria-hidden="true">VS</div>
        <div class="side rv" data-prompt="one-line tagline, under 8 words, winter theme, for students who love to build" data-out="Two frozen days. Seven events. Build hot."><div class="who">PROMPTER B</div><div class="prompt"></div><div class="out"></div><button class="btn ghost" type="button">Pick B</button></div>
      </div>
      <div class="rv" style="display:flex;gap:18px;align-items:center;flex-wrap:wrap;margin-top:24px"><button class="btn accent" id="rematch" type="button">Rematch {ARROW}</button><span id="verdict" aria-live="polite" style="font-family:var(--pix);font-size:20px"></span></div>'''),
 'meme-a-thon': (False, f'''{head('02','The brief','Make them laugh.<br><em>Make them come.</em>')}
      <div class="reels">
        <div class="phone rv"><canvas data-art="reel" data-w="144" data-h="256" aria-hidden="true"></canvas>
          <div class="ui" aria-hidden="true"><svg class="hrt" viewBox="0 0 16 16" fill="currentColor"><path d="M2 3h4v1h1v1h2V4h1V3h4v1h1v5h-1v1h-1v1h-1v1h-1v1H9v1H7v-1H6v-1H5v-1H4v-1H3V9H2V4h0z"/></svg><svg viewBox="0 0 16 16" fill="currentColor"><path d="M2 2h12v9H7l-3 3v-3H2z"/></svg><svg viewBox="0 0 16 16" fill="currentColor"><path d="M9 2h2v2h2v2h2v2h-2v2h-2v2H9V9H5v3H3V8h1V7h5z"/></svg></div>
          <div class="cap">POV: you finally got your penguin to the fest</div></div>
        <div class="trio" style="grid-template-columns:1fr;margin-top:0">
          <div class="panel rv"><span class="n">01</span><h3>Hook fast</h3><p>The first second decides if people keep watching. Open with the joke.</p></div>
          <div class="panel rv"><span class="n">02</span><h3>IEMDEV is the punchline</h3><p>The brief is to promote the fest. Make people want to be there on 9–10 January.</p></div>
          <div class="panel rv"><span class="n">03</span><h3>Built to share</h3><p>The best entries are the ones people send to their friends.</p></div>
        </div>
      </div>'''),
}

TEMPLATE = open(ROOT / 'tools' / 'event.template.html', encoding='utf-8').read()

def mini(e):
    return (f'<a class="mini rv" href="{e["slug"]}.html" style="--ma:{e["accent"]}"><canvas data-art="{e["slug"]}" data-w="240" data-h="150" aria-hidden="true"></canvas>'
            f'<div class="mt"><div><div class="lbl">{html.escape(e["kind"])}</div><h3>{html.escape(e["name"])}</h3></div><div class="no">{e["no"]}</div></div></a>')

out = ROOT / 'events'; out.mkdir(exist_ok=True)
for i, e in enumerate(EVENTS):
    light, mod = MODULES[e['slug']]
    reg = (f'<a class="btn accent" href="{e["link"]}" target="_blank" rel="noopener">Register {ARROW}</a>' if e.get('link')
           else '<span class="btn soon" aria-disabled="true"><i></i>Registration opens soon</span>')
    def chip(pt):
        n, r = html.escape(pt['name']), html.escape(pt['role'])
        wm = bool(pt.get('wordmark'))
        inner = (f'<small>{r}</small><img class="{"wm" if wm else ""}" src="../{pt["logo"]}" alt="{n if wm else ""}" height="30">'
                 + ('' if wm else f'<b>{n}</b>'))
        if pt.get('url'):
            return f'<a class="partner" href="{html.escape(pt["url"])}" target="_blank" rel="noopener" aria-label="{r}: {n}">{inner}</a>'
        return f'<div class="partner" role="img" aria-label="{r}: {n}">{inner}</div>'
    partners = ''.join(chip(pt) for pt in e.get('partners') or [])
    partners = f'<div class="partners">{partners}</div>' if partners else ''
    others = [x for x in EVENTS if x['slug'] != e['slug']]
    page = TEMPLATE
    rep = {
        '{{SLUG}}': e['slug'], '{{NAME}}': html.escape(e['name']), '{{NO}}': e['no'], '{{KIND}}': html.escape(e['kind']),
        '{{TAG}}': html.escape(e['tag']), '{{ACCENT}}': e['accent'], '{{SHORT}}': html.escape(e['short']), '{{GLYPH}}': html.escape(e['glyph']),
        '{{ALIGN}}': ALIGN[e['slug']], '{{LONG}}': ''.join(f'<p class="rv">{html.escape(p)}</p>' for p in e['long']),
        '{{MODULE}}': mod, '{{MODCLASS}}': 's light' if light else 's', '{{REG}}': reg, '{{PARTNERS}}': partners,
        '{{MORE}}': ''.join(mini(x) for x in others),
        '{{ICON_CAL}}': ICON_CAL, '{{ICON_PIN}}': ICON_PIN, '{{ICON_CLK}}': ICON_CLK, '{{ARROW}}': ARROW, '{{LOCK}}': LOCK,
    }
    for k, v in rep.items():
        page = page.replace(k, v)
    assert '{{' not in page, re.findall(r'\{\{\w+\}\}', page)
    (out / f'{e["slug"]}.html').write_text(page, encoding='utf-8')
    print('built', e['slug'])
