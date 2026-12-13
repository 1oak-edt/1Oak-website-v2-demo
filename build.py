"""Builds index.html from index.template.html, splicing the active-markets map verbatim from the
current 1oaklending.com source. Only the map is copied: the demo stays disconnected from the live forms and Portal."""
import sys, pathlib
src = pathlib.Path(sys.argv[1]).read_text(encoding="utf-8").split("\n")
here = pathlib.Path(__file__).parent
tpl = (here / "index.template.html").read_text(encoding="utf-8")

def block(start_marker, end_marker, include_end=True, from_line=0):
    s = next(i for i, l in enumerate(src) if i >= from_line and start_marker in l)
    e = next(i for i, l in enumerate(src) if i > s and end_marker in l)
    return "\n".join(src[s:e + 1 if include_end else e]), e

map_css, _ = block("/* ── MAP SECTION", "/* ── RESPONSIVE", include_end=False)
map_html, _ = block("<!-- D3 + TopoJSON", "</section>")
js_start = next(i for i, l in enumerate(src) if "FIPS → { abbr" in l) - 2  # the <script> + IIFE line
map_js, _ = block("<script>", "</script>", from_line=js_start)
for k, v in {"MAP_CSS": map_css, "MAP_HTML": map_html, "MAP_JS": map_js}.items():
    assert "{{%s}}" % k in tpl, k
    tpl = tpl.replace("{{%s}}" % k, v)
(here / "index.html").write_text(tpl, encoding="utf-8")
print("map css %d lines, map html %d, map js %d" % tuple(x.count("\n") + 1 for x in (map_css, map_html, map_js)))
