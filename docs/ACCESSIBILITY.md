# Accessibility verification

The site targets WCAG 2.2 AA. Verification completed on 2026-07-14 with static checks and headless Chromium
at 1440×1000 and 390×844 viewports.

## Verified

- Semantic header, labeled navigation, main landmark, sections, articles, asides, lists, and footer.
- One `h1`, ordered heading levels, and `aria-labelledby` relationships for named sections.
- Keyboard-first skip link moves focus to the main landmark.
- Every visible link has at least a 24×24 CSS-pixel target; primary controls use a 44-pixel shared target.
- Visible `:focus-visible` treatment uses a dedicated high-contrast focus color.
- No horizontal overflow at desktop or narrow mobile width.
- Full content remains in the document without JavaScript; reveal motion is progressive enhancement.
- `prefers-reduced-motion: reduce` removes reveal transitions and leaves all content visible.
- No browser console errors or failed local asset requests.

## Contrast measurements

| Pair | Ratio | Use |
|---|---:|---|
| Ink on paper | 14.55:1 | Primary text |
| Muted text on paper | 5.02:1 | Secondary copy |
| Accent on paper | 5.09:1 | Links and labels |
| Signal on paper | 6.06:1 | Status and system labels |
| Paper on accent | 5.09:1 | Contact section |
| Signal light on ink | 9.78:1 | Dark architecture panels |

All normal text pairs exceed the WCAG AA 4.5:1 threshold. Information is not conveyed by color alone.

## Re-run

```bash
npm run check
python3 path/to/with_server.py \
  --server "python3 -m http.server 4173 --bind 127.0.0.1" \
  --port 4173 -- node tests/browser-smoke.cjs
```
