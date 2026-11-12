"""Package only independently authored game source, art and research summaries."""
from pathlib import Path
from html import escape
import hashlib
import json
import zipfile

ROOT = Path(__file__).resolve().parents[1]
DIST = ROOT / 'dist'
DIST.mkdir(exist_ok=True)
game = (DIST / 'index.html').read_text()
offline = game.replace('<a href="./downloads.html">Source, offline game &amp; research</a>',
                       '<span>Original code &amp; artwork · MIT license · Shelf &amp; Sprout</span>')
(DIST / 'Shelf-and-Sprout-Playable.html').write_text(offline)
for name in ['reverse-engineering.md', 'rea-evidence-summary.json', 'testing.md']:
    (DIST / name).write_bytes((ROOT / 'docs' / name).read_bytes())

css = '''*{box-sizing:border-box}body{margin:0;background:#faf7f0;color:#283e30;font:16px/1.65 system-ui,sans-serif}main{max-width:850px;margin:auto;padding:48px 24px 80px}a{color:#315b3c;text-underline-offset:4px}h1,h2{font-family:Georgia,serif;font-weight:400;line-height:1.15}h1{font-size:clamp(36px,7vw,58px);letter-spacing:-1.7px;margin:26px 0 16px}h2{font-size:29px;margin:35px 0 16px}.eyebrow{letter-spacing:2px;font-size:11px;text-transform:uppercase;color:#718068}.intro{font-size:18px;max-width:670px;color:#657360}.cards{display:grid;gap:14px;margin:32px 0}.card{display:block;padding:23px 26px;background:#fff;border:1px solid #dfe5d5;border-radius:18px;text-decoration:none}.card:hover{background:#eef3e7}.card strong{font:25px Georgia,serif;display:block}.card span{display:block;font-size:14px;color:#6b7965;margin-top:7px}.note{padding:19px 22px;border-radius:15px;background:#e7eddf;font-size:14px}table{border-collapse:collapse;width:100%;font-size:14px}th,td{text-align:left;border-bottom:1px solid #dce4d3;padding:13px 10px;vertical-align:top}th{font-weight:600}code{overflow-wrap:anywhere;font-size:12px}footer{margin-top:35px;font-size:12px;color:#74806d}@media(max-width:500px){main{padding:28px 18px 55px}.card{padding:20px}th,td{padding:11px 6px;font-size:12px}}'''

def page(title, content):
    return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#faf7f0"><title>'+escape(title)+'</title><style>'+css+'</style></head><body><main>'+content+'<footer>Independent code and SVG artwork · MIT license · October 2026</footer></main></body></html>'

(DIST / 'downloads.html').write_text(page('Shelf & Sprout · Downloads', '''<a href="./">← Back to the pantry</a><h1>Keep the good things.</h1><p class="intro">Play offline, explore the original source, or read what the shipped Sortime files actually reveal.</p><div class="cards"><a class="card" href="Shelf-and-Sprout-Playable.html" download><strong>Take the game with you ↗</strong><span>One self-contained HTML file. Open it in a browser, even offline. Your saves stay on that device.</span></a><a class="card" href="Shelf-and-Sprout-Source.zip" download><strong>Get the complete source ↗</strong><span>Original game, SVG artwork, reproducible build, engine tests and analysis tool. MIT licensed.</span></a><a class="card" href="research.html"><strong>Read the research →</strong><span>Verified mechanics, 633 decoded layouts, actual level tables and the limits of the analysis.</span></a></div><div class="note">180 campaign levels · Hard, Expert &amp; Master chapters · Daily and surprise puzzles · Layered shelves · Free assists · No advertising or purchases</div><p>This is a complete browser release. It is not a native Android package or an exact reproduction of every Sortime mode. The source archive contains no proprietary binaries, artwork, decompiled source, or original level arrangements.</p><p><a href="testing.md">Verification record</a> · <a href="reverse-engineering.md" download>Detailed report (.md)</a> · <a href="rea-evidence-summary.json" download>REA evidence summary (.json)</a></p>'''))

(DIST / 'research.html').write_text(page('Sortime · Verified gameplay research', '''<a href="downloads.html">← Downloads</a><p class="eyebrow" style="margin-top:35px">Sortime 1.1.8 · Static artifact analysis</p><h1>From shipped files<br>to verified mechanics.</h1><p class="intro">The two configuration bundles were decoded, 633 serialized layouts were parsed, and focused Hotfix.dll method bodies were inspected. These findings come from the supplied XAPK, not a running Android session.</p><h2>The core loop</h2><table><thead><tr><th>System</th><th>Verified behavior</th></tr></thead><tbody><tr><td>Matching</td><td>Every slot in an eligible front group must contain the same removable product. Ordinary three-slot shelves clear as complete triples.</td></tr><tr><td>Hidden layers</td><td>The next row has gray previews; deeper rows are hidden. A new row advances when the entire front row empties.</td></tr><tr><td>Movement</td><td>Empty placement is tried before swapping. A single item can swap into a full eligible shelf; same-shelf swaps are enabled.</td></tr><tr><td>Keys and barriers</td><td>Keys unlock their zone when revealed under the required conditions. Barrier damage targets one selected barrier and follows configured trigger thresholds.</td></tr><tr><td>Generation</td><td>Balanced product triples feed a constrained placement process, with a pair bias and protection against pre-completed triples.</td></tr></tbody></table><h2>Layouts are not stage counts</h2><p>The base table contains 1,044 records, including 600 type-zero stages, referencing 470 layouts. The <code>_c</code> and IAA variants overlap with it. The 633 serialized assets are reusable layouts, with 2–33 containers; 98 contain zones and 90 contain skill boxes.</p><h2>What Reverse Engineer Anything verified</h2><p>REA's managed static provider identified the exact Hotfix.dll as a managed CIL assembly with 3,394 types and 23,409 methods. Its metadata inspection did not decompile or execute the game. Separate UnityPy and dnfile/dncil work supports the configuration and method-body findings.</p><h2>An original implementation</h2><p>Shelf &amp; Sprout independently implements whole-row triples, layered shelves, previews and eligible swaps. Its levels, artwork, scoring, two-match shelf lock and assists are original. Every newly accepted puzzle has a checked legal completion path.</p><div class="note">Not established here: live configuration selection, native IL2CPP behavior, Android gesture/animation timing, and complete behavior of every special object or game mode. Those remain explicit research gaps.</div><div class="cards"><a class="card" href="reverse-engineering.md" download><strong>Download the detailed findings ↗</strong><span>Method tokens, table comparisons, reproduction instructions, hashes and exact limitations.</span></a><a class="card" href="rea-evidence-summary.json" download><strong>Inspect REA metadata evidence ↗</strong><span>Tool result summary with the evidence ID and matching DLL digest.</span></a></div>'''))

zip_path = DIST / 'Shelf-and-Sprout-Source.zip'
sources = [ROOT / name for name in ['README.md','LICENSE','REVERSE_ENGINEERING_PLAN.md','build.py','.gitignore']]
for folder in ['src','docs','tests','tools']:
    sources.extend(p for p in (ROOT / folder).rglob('*') if p.is_file() and '__pycache__' not in p.parts and p.suffix != '.pyc')
for p in sources:
    if p.suffix.lower() in {'.dll','.apk','.xapk','.so','.bundle','.ab','.dat'}:
        raise RuntimeError('Proprietary binary excluded: '+str(p))
with zipfile.ZipFile(zip_path,'w',zipfile.ZIP_DEFLATED) as archive:
    for path in sorted(sources):
        archive.write(path,'shelf-and-sprout/'+str(path.relative_to(ROOT)))
    archive.writestr('shelf-and-sprout/index.html',offline)
with zipfile.ZipFile(zip_path) as archive:
    assert archive.testzip() is None
manifest = {name:{'bytes':(DIST/name).stat().st_size,'sha256':hashlib.sha256((DIST/name).read_bytes()).hexdigest()} for name in ['Shelf-and-Sprout-Playable.html','Shelf-and-Sprout-Source.zip','reverse-engineering.md']}
(DIST / 'release-manifest.json').write_text(json.dumps(manifest,indent=2)+'\n')
print(json.dumps(manifest,indent=2))
