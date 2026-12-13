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
  map (CSS, markup, D3 script) from the current 1oaklending.com `index.html`:

  ```
  python build.py "path/to/current/1oaklending/index.html"
  ```

## Notes

- This demo is kept separate from the live site and Portal. The deal form sends and stores nothing,
  the Portal links open the Portal v2 demo, and the page asks search engines not to index it.
  Before this design goes live, the form has to be connected again.
- The phone number and email link are the real 1Oak contacts.
- The hero "deal desk" and the process "loan tracker" are illustrative animations, labelled as such.
