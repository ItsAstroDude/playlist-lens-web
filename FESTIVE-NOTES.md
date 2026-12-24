# Festive 2026: playlist.lens website

## What users see
The same string of lights as the app's Home, hung across the top of the page: loops of
wire on small pins, roughly one every 200 px (at least three), three warm bulbs on each.
On the sign-in screen it sits well above the logo. In the app it hangs above the header
and clears the logo, the name and "disconnect". Charts, numbers and contrast are
untouched.

- **Season:** on from 1 Dec 2026 through the end of 1 Jan 2027 in the visitor's local
  time (`static/festive.js` `isFestive`). Checked on each page load. A tab left open
  over New Year takes them down at 00:00 on 2 Jan. No new deploy is needed to switch
  them off.
- **Reduced motion** (`prefers-reduced-motion`): bulbs stay lit, no twinkle.
- **Clicks and screen readers:** `pointer-events: none`, `aria-hidden="true"`.
- **Performance:** one inline SVG. The twinkle is a CSS opacity animation, with no JS per
  frame. It redraws only on window resize, at most once per frame.
- **Nothing else changes:** no change to auth, API, storage, tracking or the CSP. It is
  one self-hosted script (`script-src 'self'` already allows it; it adds its own small
  `<style>`, which `style-src 'unsafe-inline'` allows). No new dependencies.

## Base
`master` at `7a26df4` (the newest commit on any branch; `claude/brave-ritchie-wuo6bg`
is the same commit). Changed files: `index.html` (one `<script defer>` line),
`static/festive.js` (new), and `tests/festive.test.js` + `tests/test_festive.py` (new).
`privacy.html` is left plain.

## Tests
- `pytest`: **74 passed**. New: the page loads the script, `/static/festive.js` is
  served as JavaScript, and the JS tests are run under `TZ=UTC`, `Europe/Bucharest` and
  `America/Los_Angeles` (skipped if `node` is missing).
- `node --test tests/festive.test.js`: 4 passed. It covers on (24 Dec, 31 Dec, 1 Jan),
  the boundary (1 Jan 23:59:59.999 on, 2 Jan 00:00 off), off (before 1 Dec, after
  2 Jan, next Christmas), and the garland geometry.
- **Screenshots:** I rendered the real page from Flask locally at 393 px and 1280 px, on
  both the sign-in screen and the app header. Lights and text don't overlap.
- Unrelated, already on master: at 393 px wide, the big sign-in logo runs past both
  screen edges. I did not change it.

## Ship steps
Merge `festive-2026` into `master` and let Render deploy it. That assumes Render deploys
on push to master. The repo has only a Procfile, so check the service's auto-deploy
setting, or press "Manual Deploy" in Render.

**Can this environment ship it?** It can push to master on GitHub, which is enough if
auto-deploy is on. It has no Render access, so it can't start or watch a deploy.

## What else would go out with it
I can't see from here which commit Render is running. If the last deploy came before
`7a26df4` ("Tracker poll: ride out Render's wake-up 429/503", 19 Dec), that commit and
`9b73d60` (fix/audit: the tracker never pauses on Spotify outages; profiles stored in
the DB) would go out too. Compare with the commit shown on Render's dashboard.
