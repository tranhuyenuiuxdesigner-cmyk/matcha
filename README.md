# Matcha Lover ♡

A scrapbook-style matcha cup maker: pick a drink and a topping, bedazzle the cup with rhinestones, ring the bell to serve it with a handwritten note on a café receipt, and send it to a friend as a link.

Live: https://claude.ai/artifact/Cyi4xXYXJDRmm7d8HHvw5b

## Run it

Plain HTML, CSS and JavaScript — no build step. Serve the folder and open `index.html`:

```bash
python3 -m http.server 8000
# → http://localhost:8000
```

It also works as-is on GitHub Pages (Settings → Pages → deploy from branch `main`, folder `/`).

## Layouts

| Screen | Layout |
|---|---|
| Wide (landscape, ≥ 700px) | Desktop artboard 1440 × 1024, scaled to fit |
| Tablet portrait (≥ 600px wide) | 768 × 1024 — notebook on its side, drinks in one row |
| Tall phones (height ≥ 2.08 × width) | 375 × 812 (also used at 425) |
| Short phones | 320 × 640 |

Portrait layouts come from the Figma frames *Matcha Lover – 768 / 425 / 375 / 320*. Each layer of the desktop artboard (`.rg`) gets a `matrix()` that places it in the chosen layout; the tablet drinks have their own matrices in `T_DRINKS`. The bedazzle step is tilted on large screens and straight at ≤ 768px.

## Sharing

On Vercel, the seal saves the order through `api/cup.js` and copies a short link like `https://matcha-bay-one.vercel.app/#c-k3x9qa` (kept for a year).
It needs a Redis store: Vercel → project → **Storage** → Upstash Redis (free plan) → connect to this project, then redeploy. The integration sets `KV_REST_API_URL` and `KV_REST_API_TOKEN`.

Without the store, or inside the claude.ai artifact, the whole order is packed into the link instead (`#cup-…`, base32) — longer, but nothing is stored. Both kinds of links keep working.

## Sound

Little sound effects are synthesized with Web Audio (no audio files): water drops for drinks, a plop and bubbles for toppings, glass chimes for gems (pentatonic notes), a chime + bird chirp for the bead star and gem heart, a leaf rustle for clear.

## Files

- `index.html` — the whole app (markup, styles, script)
- `brew.html` — old address, forwards to `index.html`
- `api/cup.js` — Vercel function that saves and reads short share links
- `assets/` — fonts (Beth Ellen, Gamja Flower, Courier Prime) and images (`assets/brew/`)
