# Yeshwanth Reddy — 3D Portfolio

A modern, animated 3D portfolio website built from the resume, using plain HTML, CSS and JavaScript with a Three.js particle network background.

## Files

| File | Purpose |
|------|---------|
| `index.html` | Page structure and content |
| `styles.css` | All styling, layout and animations |
| `script.js` | 3D background, tilt effects, scroll reveal, nav, counters |

## Run it locally

Just **double-click `index.html`** — it works directly in a browser.

For the best experience (and if your browser blocks CDN scripts), serve it locally:

```powershell
# from this folder
python -m http.server 8000
```

Then open <http://localhost:8000> in your browser.

## Customize

1. **LinkedIn / GitHub links** — in `index.html`, search for `TODO` and replace the placeholder URLs.
2. **Project links** — replace `href="#"` on the "GitHub ↗" project links with real repository URLs.
3. **Colors** — edit the CSS variables at the top of `styles.css` (`--cyan`, `--purple`, `--pink`).
4. **Content** — all text lives in `index.html`.

## Deploy for free

- **Netlify** — drag the folder onto <https://app.netlify.com/drop>
- **Vercel** — `npx vercel` in this folder
- **GitHub Pages** — push to a repo, then enable Pages in Settings → Pages
- **Cloudflare Pages** — connect the repo or upload directly

## Notes

- Fully responsive (desktop, tablet, mobile).
- Respects `prefers-reduced-motion` and disables heavy effects for accessibility.
- The 3D background loads Three.js from a CDN, so an internet connection is needed for that effect. Everything else works offline.
