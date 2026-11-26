#!/usr/bin/env python3
"""Generate a browsable source-code viewer for the app.

The viewer is a single self-contained HTML file with every first-party source
file embedded. It is served at /static/code-viewer.html and can be opened on a
phone or desktop without a network connection (after loading once).

Run after changing source files:

    python backend\\build_code_viewer.py
"""

from __future__ import annotations

import json
import os
import subprocess
from datetime import datetime, timezone

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUTPUT = os.path.join(ROOT, "frontend", "static", "code-viewer.html")

INCLUDE_EXTENSIONS = {
    ".py",
    ".js",
    ".html",
    ".css",
    ".sql",
    ".md",
    ".json",
    ".bat",
    ".toml",
    ".txt",
    ".example",
}

# Third-party minified libraries are not application code; they are large and
# not useful to read in the viewer.
EXCLUDE = {
    "frontend/static/js/html5-qrcode.min.js",
    "frontend/static/js/qrcode.min.js",
    "frontend/static/code-viewer.html",
}

LANGUAGES = {
    ".py": "python",
    ".js": "javascript",
    ".html": "html",
    ".css": "css",
    ".sql": "sql",
    ".md": "markdown",
    ".json": "json",
    ".bat": "bat",
    ".toml": "toml",
    ".txt": "text",
    ".example": "text",
}

TEMPLATE = r"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Katipunan AMS - Source Code</title>
<style>
:root{color-scheme:dark;--bg:#0b1220;--panel:#111c2e;--border:#24334d;--text:#dbe6f5;--muted:#8fa3c7;--gold:#c9a84c;--gold-dim:#8a7333}
*{box-sizing:border-box}
html,body{height:100%;margin:0}
body{display:flex;flex-direction:column;font-family:ui-monospace,SFMono-Regular,Consolas,"Liberation Mono",monospace;background:var(--bg);color:var(--text)}
header{padding:12px 18px;border-bottom:1px solid var(--border);background:var(--panel);display:flex;align-items:center;gap:12px;flex-wrap:wrap}
header h1{font-size:1rem;margin:0;color:var(--gold);font-family:"Source Sans 3",system-ui,sans-serif}
header .meta{color:var(--muted);font-size:.75rem}
main{flex:1;display:flex;min-height:0}
aside{width:340px;min-width:250px;border-right:1px solid var(--border);background:var(--panel);display:flex;flex-direction:column;min-height:0}
#filter{margin:10px;padding:8px 10px;border:1px solid var(--border);border-radius:8px;background:#0b1220;color:var(--text);font:inherit;font-size:.8rem;outline:none}
#filter:focus{border-color:var(--gold-dim)}
#fileList{overflow:auto;padding:0 6px 12px;flex:1}
.group{margin:10px 6px 4px;color:var(--gold);font-size:.68rem;text-transform:uppercase;letter-spacing:.08em}
.file{display:block;width:100%;text-align:left;padding:6px 8px;border:0;border-radius:6px;background:transparent;color:var(--text);font:inherit;font-size:.73rem;cursor:pointer;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.file:hover{background:rgba(201,168,76,.1)}
.file.active{background:rgba(201,168,76,.18);color:var(--gold)}
#viewer{flex:1;min-width:0;display:flex;flex-direction:column}
#fileHeader{padding:10px 16px;border-bottom:1px solid var(--border);background:var(--panel);display:flex;gap:12px;align-items:center;flex-wrap:wrap}
#filePath{color:var(--gold);font-size:.82rem;font-weight:600;word-break:break-all}
#fileMeta{color:var(--muted);font-size:.72rem}
#codeWrap{flex:1;overflow:auto;background:#080e18}
pre{margin:0;padding:16px 18px 40px;font:inherit;font-size:.76rem;line-height:1.5;tab-size:2;white-space:pre}
code{font:inherit}
@media(max-width:760px){
  main{flex-direction:column}
  aside{width:auto;min-width:0;max-height:42vh;border-right:0;border-bottom:1px solid var(--border)}
  #viewer{min-height:0}
}
</style>
</head>
<body>
<header>
  <h1>&#127963;&#65039; Katipunan AMS &mdash; Source Code</h1>
  <span class="meta" id="meta"></span>
</header>
<main>
  <aside>
    <input id="filter" type="search" placeholder="Filter files..." autocomplete="off">
    <div id="fileList"></div>
  </aside>
  <section id="viewer">
    <div id="fileHeader"><span id="filePath">Select a file</span><span id="fileMeta"></span></div>
    <div id="codeWrap"><pre><code id="code">Choose a file from the list.</code></pre></div>
  </section>
</main>
<script id="code-data" type="application/json">__DATA__</script>
<script>
(function(){
  var files = JSON.parse(document.getElementById('code-data').textContent);
  var list = document.getElementById('fileList');
  var filter = document.getElementById('filter');
  var codeEl = document.getElementById('code');
  var pathEl = document.getElementById('filePath');
  var metaEl = document.getElementById('fileMeta');
  var meta = document.getElementById('meta');
  var totalLines = files.reduce(function(n,f){ return n + f.lines; }, 0);
  meta.textContent = files.length + ' files \u00b7 ' + totalLines.toLocaleString() + ' lines \u00b7 generated __GENERATED__';
  var buttons = {};
  var groups = {};
  files.forEach(function(f){
    var top = f.path.indexOf('/') >= 0 ? f.path.split('/')[0] : '(root)';
    (groups[top] = groups[top] || []).push(f);
  });
  Object.keys(groups).sort().forEach(function(group){
    var h = document.createElement('div');
    h.className = 'group'; h.textContent = group; list.appendChild(h);
    groups[group].forEach(function(f){
      var b = document.createElement('button');
      b.className = 'file'; b.type = 'button'; b.textContent = f.path; b.title = f.path;
      b.onclick = function(){ show(f, b); };
      buttons[f.path] = b; list.appendChild(b);
    });
  });
  function show(f, btn){
    Object.keys(buttons).forEach(function(k){ buttons[k].classList.remove('active'); });
    if(btn) btn.classList.add('active');
    pathEl.textContent = f.path;
    metaEl.textContent = f.lines.toLocaleString() + ' lines \u00b7 ' + (f.bytes/1024).toFixed(1) + ' KB';
    codeEl.textContent = f.text;
    document.getElementById('codeWrap').scrollTop = 0;
  }
  filter.addEventListener('input', function(){
    var q = filter.value.trim().toLowerCase();
    Object.keys(buttons).forEach(function(k){
      buttons[k].style.display = (!q || k.toLowerCase().indexOf(q) >= 0) ? '' : 'none';
    });
  });
  var first = files.filter(function(f){ return f.path === 'README.md'; })[0] || files[0];
  if(first) show(first, buttons[first.path]);
})();
</script>
</body>
</html>
"""


def collect_files() -> list[dict]:
    tracked = subprocess.check_output(
        ["git", "ls-files"], cwd=ROOT, text=True
    ).splitlines()
    files: list[dict] = []
    for rel in tracked:
        rel = rel.replace("\\", "/")
        if rel in EXCLUDE:
            continue
        name = os.path.basename(rel)
        ext = os.path.splitext(rel)[1].lower()
        if ext not in INCLUDE_EXTENSIONS and name != ".gitignore":
            continue
        path = os.path.join(ROOT, rel.replace("/", "\\"))
        try:
            with open(path, "r", encoding="utf-8") as handle:
                text = handle.read()
        except (UnicodeDecodeError, OSError):
            continue
        files.append(
            {
                "path": rel,
                "text": text,
                "lines": text.count("\n") + (0 if text.endswith("\n") else 1),
                "bytes": len(text.encode("utf-8")),
            }
        )
    files.sort(key=lambda item: item["path"].lower())
    return files


def main() -> int:
    files = collect_files()
    payload = json.dumps(files, ensure_ascii=False)
    # Inside a <script> element, "</script>" would terminate the block early.
    payload = payload.replace("</", "<\\/")
    generated = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M UTC")
    html = (
        TEMPLATE.replace("__DATA__", payload)
        .replace("__GENERATED__", generated)
    )
    os.makedirs(os.path.dirname(OUTPUT), exist_ok=True)
    with open(OUTPUT, "w", encoding="utf-8", newline="\n") as handle:
        handle.write(html)
    size = os.path.getsize(OUTPUT)
    print(f"Wrote {OUTPUT}")
    print(f"{len(files)} files, {size / 1024 / 1024:.2f} MB")
    print("Open /static/code-viewer.html in the app.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
