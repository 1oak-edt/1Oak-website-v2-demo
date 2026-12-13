# 1Oak Website v2 — demo

A redesign of the 1Oak Capital public website in the style of the 1Oak Portal v2
(Satoshi / Instrument Serif / JetBrains Mono, forest-and-gold palette).

Static site, no build tooling required to view: open `index.html` or serve the folder,
for example `python -m http.server 5190`.

## Files

- `index.html` — the generated page (what gets served)
- `index.template.html` — edit this, not `index.html`
- `styles.css`, `main.js` — styles and interactions
- `build.py` — regenerates `index.html` from the template, splicing in the active-markets
  map (CSS, markup, D3 script) and the Portal lead-mirror script verbatim from the current
  1oaklending.com `index.html`:

  ```
  python build.py "path/to/current/1oaklending/index.html"
  ```

## Notes

- The deal form is live: it posts to Web3Forms and mirrors the lead into the Portal inbox,
  exactly as the current site does. Test submissions arrive as real leads.
- The hero "deal desk" and the process "loan tracker" are illustrative animations, labelled as such.
