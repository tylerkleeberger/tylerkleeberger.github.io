# Tyler Kleeberger — engineering portfolio

A zero-dependency static portfolio focused on agentic engineering systems, production AI delivery, public
tooling, and technical education.

## Run locally

```bash
python3 -m http.server 4173
```

Open `http://127.0.0.1:4173`, then run `npm run check` for structural checks. The site is deployed from
`main` through GitHub Pages.

The browser smoke test is in `tests/browser-smoke.cjs`; it runs at desktop and mobile viewports through
Playwright. See [`docs/ACCESSIBILITY.md`](docs/ACCESSIBILITY.md) for the verified WCAG-focused checks.

## Design constraints

- Semantic HTML and keyboard-first interaction
- WCAG 2.2 AA color and focus treatment
- No framework, build step, external fonts, analytics, or client-side tracking
- Full content remains available when JavaScript is disabled
- Motion is progressive enhancement and respects `prefers-reduced-motion`
