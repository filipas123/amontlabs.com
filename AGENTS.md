# AGENTS.md

Context for the amontlabs.com site. Brand, decisions and the founder's taste live in the `amontlabs/amont` repo (`AGENTS.md`, `brand/README.md`): read them before changing anything visual or written.

## Content rules

- Every word earns its place. Plain, factual copy. No taglines, no marketing words, no invented stats.
- The site shows two projects and only two: Ravine, then LCU (`items` in `src/data/items.ts`, the one list every page and script reads). No other repository of the organisation appears anywhere: not on the page, not in the journal, not in the Open Graph image. The two sync scripts read those two repositories only (their `REPOS` lists) and send nothing else to the model that writes the summaries.
- Projects (`Projects.astro`): one card each, always open, nothing to click before reading. A card holds, top to bottom: the film, its bar (Watch with sound and the pause button), the name with its stage, the line, the lead sentence, the three points, the links (website, GitHub; for Ravine also the two longer walkthroughs on ravine.sh), and the stats row.
- Stage: one ladder for every project, `STAGES` in `items.ts`: Prototype, Preview, Beta, Released. The badge shows the four steps as pips and the word. Ravine is Preview, LCU is Released.
- Stats row, on each card: kind icon (app, CLI, website) and platform icons with their names (macOS, Linux, Windows; what it supports), then the latest release and its date, stars and forks from `src/data/projects.json` (synced every two hours, see README). Stars and forks show for every project, zeros included; a project with no release leaves that place empty. Links carry icons (globe: website, GitHub mark: repo; `Icon.astro`). No hardcoded versions or counts, no details line in prose. Never show downloads.
- Journal (`Journal.astro`): what happened in the two projects, one plain-language summary per active day, newest first, with that day's releases as links. The six latest days are on the page; the rest of the 30 days unfold under "Earlier" (a native `details`, no script).
- No activity figures. Commits, merged pull requests, issues closed and releases counted the agents' work and are not shown anywhere: no header counters, no per-day or per-project commit counts, no timeline chart. One figure is kept wired and off: pull requests merged from outside contributors, behind `SHOW_CONTRIBUTOR_STATS` in `Journal.astro` (the count is small and can be zero in a quiet month). It comes back on once outside contributions are steady.
- Performance rules: no animation-frame loops in page scripts. The films run on an `IntersectionObserver` and the video's own events (a silent loop while its film is at least half on screen, the full film with the browser's controls on request, one at a time). No `backdrop-filter` over video or the scene. `Hero.astro` steps the scene's pixel ratio down (2 → 1.5 → 1.25) if real frame times can't hold the display's refresh rate (`setDprCap`); machines that keep up never change.
- Film controls never sit on the film: both films carry captions and labels right up to their edges, so the controls are a bar under it.
- The page ends with the Amont definition as a quiet last line and a small `Legal` link to `/legal` beside it (`.foot.wrap`). No sign-off and no footer button.
- Visible labels stay minimal: the only heading besides the project names is "Activity".
- The hero sentence is the page's `h1` and the meta description; keep both in sync (`Base.astro`, `Hero.astro`).

## Design decisions

- Light and dark follow `prefers-color-scheme`; no toggle. Tokens in `src/styles/tokens.css` are copied from `amont/brand/colors/colors.css` (semantic names). Fonte is the only accent; `--link` is fonte-text on light.
- Type: Geist 400/500, Geist Mono for metadata, Newsreader only for the definition and sign-off.
- Scripts are few and small: the hero loader (`Hero.astro`), the films (`Projects.astro`), the journal's relative dates (`Journal.astro`), the theme switch and the email button. The hero loader, after load and idle, checks WebGL2 and not reduced-motion, then dynamically imports the scene (separate chunk). Poster first (LCP), canvas fades in over it. Rendering pauses off-screen (in the scene).
- Reduced motion: poster only, three.js never loads, and no film plays until its play button is pressed.
- The scene is fixed behind the whole page and driven by scroll (dolly up the river to the source, terrain dims as the page moves under the text, the river converges on the source at the end of the page). Tuning in the `J` object of `signature.js`; details in README. Keep text legible at every scroll position in both themes: the cards and the journal panel are a solid ground (the page colour at 93%), and text that sits straight on the scene (the hero sentence, the last line) carries a halo of the page colour (`.halo` in `global.css`). No horizontal overflow (it widens the page on phones and tablets): `main` clips horizontally, and the fixed header clips its own hidden tooltips.
- Scene framing: `fit: cover`, anchor from CSS vars `--ax/--ay` on `.scene` (summit headroom; portrait pans toward the source). The poster uses the same vars as `object-position`.
- `signature.js` is the scene from the amont repo with: `three` imported from npm, data from `/signature/`, no orbit/dev camera, an `intro` option (off here), and the source glow fixed on light (smooth halo, no pale ring). Do not change its look.

## Updating the scene

Regenerate data in `amontlabs/amont`, copy `site/signature/data/img-meta.json` to `public/signature/meta.json` and `img-terrain-hi|lo.bin`, `img-river.bin` to `public/signature/{terrain-hi,terrain-lo,river}.bin`; port any `signature.js` change by hand, then run `node scripts/make-posters.mjs` (dev server up) and rebuild `public/og.png` (`bun scripts/make-og.mjs`; also after changing the hero sentence or the featured projects).

## Tooling

`scripts/shoot.mjs` screenshots with headless Chrome (CDP; waits for WebGL). Proof screenshots go in `.proof/` (gitignored); `.proof/redesign/shoot.mjs` and `films.mjs` check the current layout and the films in Playwright's bundled Chromium (overflow, both themes, the film controls). Biome ignores `.astro` files and `signature.js`.

## Scroll and layout

- Scroll is native (no Lenis or scroll hijacking). Only the scene is smoothed: it follows `scrollY` through a critically damped spring (`J.follow` in `signature.js`, snapped under reduced motion), so text moves crisply and the background glides after it.
- The page, top to bottom: a band of mountain with the hero sentence at its foot (`.hero`, a third of the screen: tall enough to show the summit, short enough that both films start on the first screen), the two project cards, the journal panel, the last line. It scrolls at every size. Links and buttons keep a 44px hit area.

## Theme switch

Top right, System / Light / Dark (`ThemeSwitch.astro`, styles at the end of `global.css`). An inline script in `Base.astro` sets `data-theme` (resolved) and `data-pref` on `<html>` before first paint from localStorage (`theme`, absent = system) and follows `prefers-color-scheme` live. Tokens key on `:root[data-theme]` (media query only as the no-JS fallback). Switching fades the colour tokens themselves (registered properties, `html.theme-anim`; instant under reduced motion); the scene gets `setTheme` on the `themechange` event, no re-mount. Poster `<source data-theme>` media are rewritten by the same script. Any new colour rule must key on `data-theme`, not `prefers-color-scheme`.

## Header

One fixed pill, top right (`.ctl` in `Header.astro`): theme switch | contact links (`HeaderLinks.astro`: email, GitHub, X, LinkedIn; labels on hover/focus; aria-labelled), with a hairline separator between them. Only the outer pill has an outline. It is solid page colour, since content scrolls under it. There is no band behind it, and the bar around it lets clicks through. The logo is not fixed: it sits at the top of the page (`.top-logo`, same padding as the header, above it for clicks) and scrolls away. A full-width fade band, a logo tile, a centred capsule holding everything, a full-width pill and two separate islands were all tried and rejected. Do not target header children by `:nth-child` (the switch ships an inline script element); use classes.

On phones (≤599px) the pill is not fixed: it sits at the top with the logo and scrolls away (a floating pill covered the content under the thumb), with 34px targets. Under 460px its seven controls share the width the logo leaves (`--w` is fluid, down to 22px each), so the pill never runs into the logo.

## Layout tiers

One design, two tiers by width (`Projects.astro`, `Journal.astro`, the page styles in `index.astro`):

- **900px and up.** The two cards side by side in two equal columns (612px each at full width, 24px apart). Each card is a column: the film flush with its top, the bar, the text; the links and the stats row are pushed to the foot, so both cards end on the same lines whatever the length of their text. In the journal a day is a row: the date in a 132px margin, the summary beside it, and from 1100px that day's releases at the right.
- **Under 900px.** One column: Ravine, then LCU, then the journal, 16px apart. Under 720px a day's date sits above its summary. Under 600px the cards' padding is 20px, the last line is left-aligned with the Legal link under it, and the header pill scrolls away.

The one-screen, nothing-scrolls design that came before (a six-row accordion with a timeline chart, a sheet per project on phones) was replaced when the site was cut to these two projects.

Proof: `.proof/redesign/` (`shoot.mjs` captures the viewport at chosen scroll positions in both themes and reports any element past the viewport's edge; `films.mjs` drives the film controls). Playwright's bundled Chromium only, never the installed Chrome.

Header tooltips are real `.tip` spans (centred under their icon, nudged inward by `__fitTip` only at the viewport edge). The fixed header clips horizontally so hidden tooltips never widen the page on phones. The email control is a button that copies hello@amontlabs.com (clipboard API, textarea fallback; cmd/ctrl+click opens mailto; tooltip says Copied for 1.6 s; aria-live announces it). GitHub and X tooltips show the handle (@amontlabs), LinkedIn's the company name. `scripts/tips.mjs` checks alignment and the copy in headless Chrome.

## Legal page

`/legal` (`src/pages/legal.astro`): plain page, noindex, same header, no scene. The publisher line is the legal one (trade name, the owner's name, his status as entrepreneur individuel, city, contact, postal address on request): change it only on the founder's word. The sentence "no cookies, no analytics and no third-party services" was verified (every request on `/` and `/legal` is same-origin); re-verify if anything external is ever added (fonts, analytics, embeds) and change the page if so. It is linked from the bottom of the home page. `public/robots.txt` allows everything but `/legal` and names the sitemap; `public/sitemap.xml` lists the home page only. Both are written by hand: add a page there when one is added.

## Page ending

The page ends with `.foot.wrap`: the `Legal` link at the left (mono, secondary colour) and the definition as a quiet last line at the right (`Amont, n. m. The upstream side of a river...`); on phones the definition comes first, left-aligned, with the link under it. Both carry the page-colour halo, since they sit straight on the scene.
