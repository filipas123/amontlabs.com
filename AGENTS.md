# AGENTS.md

Context for the amontlabs.com site. Brand, decisions and the founder's taste live in the `amontlabs/amont` repo (`AGENTS.md`, `brand/README.md`): read them before changing anything visual or written.

## Content rules

- Every word earns its place. Plain, factual copy. No taglines, no marketing words, no invented stats.
- The site shows two projects and only two: Ravine, then LCU (`items` in `src/data/items.ts`, the one list every page and script reads). No other repository of the organisation appears anywhere: not on the page, not in the journal, not in the Open Graph image. The two sync scripts read those two repositories only (their `REPOS` lists) and send nothing else to the model that writes the summaries.
- One screen, one panel (`Journal.astro`), under the hero sentence, as before. Top to bottom:
  - **The day.** The calendar leaf in the margin with the arrows under it, the day's summary beside it (project names underlined in their colour, the day's releases as chips at the end of its text, never on a line of their own), and at the right the month: a lane of dots per project (Ravine on top, LCU under, the order of the rows below), a dot where the project moved that day, a faint point where it did not, a mark over release days; the chosen day is a column through both lanes and its date rides under it. Pointing along the month previews a day, a click keeps it, a finger scrubs; the arrows step through the days that have an entry. The month carries no quantities. It comes first because it is what changes every day.
  - **Ravine, the flagship.** Its name in the margin column; beside it its line, its lead sentence, its stage, kind and platforms in mono, and ravine.sh (filled pill) and GitHub under them; at the right, in the month's column (`--aside`), its film playing small: muted, looping, only while on screen (never under reduced motion or data saving; its poster stays), with its length in a badge. A press on it plays the whole film with sound in a `<dialog>` over the page. Ravine shows no stars or forks: the adoption figures belong to LCU's line.
  - **LCU, the footnote.** One quiet line: name, its GitHub description, stage, kind and platform icons, then its reach in figures (stars, forks, latest release and its date, from `src/data/projects.json`) and its site and GitHub as round icons. LCU has no film on the site.
- Wording comes from the projects themselves: each line is its GitHub description (Ravine's is also its site's headline), Ravine's lead is the sentence under it on ravine.sh and in its README, LCU's platforms are the ones its README supports (Apple Silicon Macs and Linux; Windows 11 is only a candidate there). Check them there when a project's pitch changes.
- Big videos were tried (two always-open cards, each with a playing film) and rejected: the page was tall, generic, and put LCU level with Ravine. Do not bring cards back.
- Stage: one ladder for every project, `STAGES` in `items.ts`: Prototype, Preview, Beta, Released, drawn as four pips and the word. Ravine is Preview, LCU is Released.
- No activity figures. Commits, merged pull requests, issues closed and releases counted the agents' work and are not shown anywhere: no header counters, no per-day or per-project commit counts, no bar heights. One figure is kept wired and off: pull requests merged from outside contributors, in the month's head, behind `SHOW_CONTRIBUTOR_STATS` in `Journal.astro` (the count is small and can be zero in a quiet month). It comes back on once outside contributions are steady.
- Colours: one per project, as before. Ravine is Fonte (the river's own), LCU amber (`--c-lcu`, #eda100 light, #c98500 dark). Pointing at LCU's line tints the river amber (`px:tint`).
- Links carry icons (globe: website, GitHub mark: repo; `Icon.astro`). No hardcoded versions or counts. Never show downloads.
- Performance rules: no animation-frame loops in page scripts. Ravine's small film (`ravine-preview.mp4`, 640x360, muted) loads only once it is on screen and plays only while it is (an `IntersectionObserver`); the whole film loads only when asked for and plays in a `<dialog>` over the page, the small one paused meanwhile; the scene stops drawing while the dialog is open (`px:viewer` → `setRunning`). No `backdrop-filter` over video or the scene. `Hero.astro` steps the scene's pixel ratio down (2 → 1.5 → 1.25) if real frame times can't hold the display's refresh rate (`setDprCap`); machines that keep up never change.
- The page ends with the Amont definition as a quiet last line and a small `Legal` link to `/legal` beside it (`.foot.wrap`). No sign-off and no footer button.
- Visible labels stay minimal: no section headings; the project names and "Last 30 days" are the only labels.
- The hero sentence is the page's `h1` (`.jr-title` in `Journal.astro`; the hero's own copy is hidden on the home page) and the meta description; keep them in sync (`Base.astro`, `Hero.astro`, `Journal.astro`).

## Design decisions

- Light and dark follow `prefers-color-scheme`; no toggle. Tokens in `src/styles/tokens.css` are copied from `amont/brand/colors/colors.css` (semantic names). Fonte is the only accent; `--link` is fonte-text on light.
- Type: Geist 400/500, Geist Mono for metadata, Newsreader only for the definition and sign-off.
- Scripts are few and small: the hero loader (`Hero.astro`), the panel (`Journal.astro`: days, the month, the film's viewer, the one-screen fit), the theme switch and the email button. The hero loader, after load and idle, checks WebGL2 and not reduced-motion, then dynamically imports the scene (separate chunk). Poster first (LCP), canvas fades in over it. Rendering pauses off-screen (in the scene).
- Reduced motion: poster only, three.js never loads, Ravine's small film shows its poster, the month's dots do not rise in, the day's number does not slide.
- The scene is fixed behind the whole page and driven by scroll (dolly up the river to the source, terrain dims as the page moves under the text, the river converges on the source at the end of the page). Tuning in the `J` object of `signature.js`; details in README. Keep text legible at every scroll position in both themes: the panel is a solid ground (the page colour at 93%), and text that sits straight on the scene (the hero sentence, the last line) carries a halo of the page colour (a `text-shadow` of `--bg`, in `Journal.astro` and `index.astro`). No horizontal overflow (it widens the page on phones and tablets): `main` clips horizontally, and the fixed header clips its own hidden tooltips.
- Scene framing: `fit: cover`, anchor from CSS vars `--ax/--ay` on `.scene` (summit headroom; portrait pans toward the source). The poster uses the same vars as `object-position`.
- `signature.js` is the scene from the amont repo with: `three` imported from npm, data from `/signature/`, no orbit/dev camera, an `intro` option (off here), and the source glow fixed on light (smooth halo, no pale ring). Do not change its look.

## Updating the scene

Regenerate data in `amontlabs/amont`, copy `site/signature/data/img-meta.json` to `public/signature/meta.json` and `img-terrain-hi|lo.bin`, `img-river.bin` to `public/signature/{terrain-hi,terrain-lo,river}.bin`; port any `signature.js` change by hand, then run `node scripts/make-posters.mjs` (dev server up) and rebuild `public/og.png` (`bun scripts/make-og.mjs`; also after changing the hero sentence or the projects).

## Tooling

`scripts/shoot.mjs` screenshots with headless Chrome (CDP; waits for WebGL). Proof screenshots go in `.proof/` (gitignored); `.proof/redesign/one.mjs` (does the page hold on one screen, any overflow, a capture per size and theme) and `act.mjs` (days, the month, the small film and the viewer, the unrolled day on phones) run in Playwright's bundled Chromium. Biome ignores `.astro` files and `signature.js`.

## Scroll and layout

- Scroll is native (no Lenis or scroll hijacking). Only the scene is smoothed: it follows `scrollY` through a critically damped spring (`J.follow` in `signature.js`, snapped under reduced motion), so text moves crisply and the background glides after it.
- The page, top to bottom: the mountain (`.hero`, it takes whatever height the rest leaves), the hero sentence on the panel's top edge, the panel, the last line. From 900px wide it is one screen wherever the panel fits (the mountain flexes, minimum 132px) and scrolls otherwise; under 900px see the tiers. Links and buttons keep a 44px hit area.

## Theme switch

Top right, System / Light / Dark (`ThemeSwitch.astro`, styles at the end of `global.css`). An inline script in `Base.astro` sets `data-theme` (resolved) and `data-pref` on `<html>` before first paint from localStorage (`theme`, absent = system) and follows `prefers-color-scheme` live. Tokens key on `:root[data-theme]` (media query only as the no-JS fallback). Switching fades the colour tokens themselves (registered properties, `html.theme-anim`; instant under reduced motion); the scene gets `setTheme` on the `themechange` event, no re-mount. Poster `<source data-theme>` media are rewritten by the same script. Any new colour rule must key on `data-theme`, not `prefers-color-scheme`.

## Header

One fixed pill, top right (`.ctl` in `Header.astro`): theme switch | contact links (`HeaderLinks.astro`: email, GitHub, X, LinkedIn; labels on hover/focus; aria-labelled), with a hairline separator between them. Only the outer pill has an outline. It is solid page colour, since content scrolls under it. There is no band behind it, and the bar around it lets clicks through. The logo is not fixed: it sits at the top of the page (`.top-logo`, same padding as the header, above it for clicks) and scrolls away. A full-width fade band, a logo tile, a centred capsule holding everything, a full-width pill and two separate islands were all tried and rejected. Do not target header children by `:nth-child` (the switch ships an inline script element); use classes.

On phones (≤599px) the pill is not fixed: it sits at the top with the logo and scrolls away (a floating pill covered the content under the thumb), with 34px targets. Under 460px its seven controls share the width the logo leaves (`--w` is fluid, down to 22px each), so the pill never runs into the logo.

## Layout tiers

One design per tier, by width (`Journal.astro`; the page in `index.astro`). The script's `phone` (`max-width: 899px`) and `oneScreen` (`max-width: 899px and min-height: 520px`) queries follow the same numbers. Everything lines up on one margin column (`--name`, 93px: the dot, 9px, the name), which holds Ravine's name, the leaf and LCU's name.

- **1200px and up.** The day is three columns: the leaf, the summary (the whole column, no measure of its own), the month (`--aside`, 300px). All days share one cell, as tall as the longest; at this width that is four lines (108px), under the leaf and its arrows (117px), so the leaf sets the day's height and nothing hangs below it. Ravine's row: name, text with its pills under it, the film at the right in the month's column (300 × 169). The panel is 414px tall at 1440 × 900.
- **900 to 1199px.** The month goes under the summary (420px at most) and the summary takes the width it leaves; Ravine's film is 232px wide; LCU's line drops its sentence. Under 780px tall Ravine also drops its lead and the summary is 17px, so 960 × 700 still holds; shorter (900 × 640) the page scrolls.
- **Under 900px: one screen, nothing scrolls** (`main` is `100svh`, overflow hidden; the mountain takes what the panel leaves). The day first: its name, a chevron and the arrows on one line, the summary in a fixed slot (`--lines` × `--lh`, by height: 3 lines, 4 from 700px tall, 5 from 800px; a fade where it is cut), the chevron or a press on the summary unrolls the whole day over the rest (a press elsewhere folds it), a horizontal swipe changes day; then the month across the width and the axis line (dates, the chosen day, the release legend). Ravine: its name with the round ways at its right, under them its film small (120px wide) beside its line, stage and platforms (no lead). LCU: name, stars, forks, round icons. If the panel cannot fit, the script adds `.is-loose` and the page scrolls. Under 520px tall (a phone on its side) the same design scrolls.
  - **Under 600px (phones).** The panel is a sheet across the whole width down to the bottom edge; the header pill scrolls away. The last line shows the legal link always and the definition from 800px tall.
  - **600 to 899px.** The panel stays a card; Ravine's ways keep their words and its film is 200px wide, its lead back from 940px tall; the summary has four lines at 17px; LCU shows its release, and from 720px its sentence. The definition shows from 700px tall (800px under 720px wide).

Proof: `.proof/redesign/` (see Tooling). Playwright's bundled Chromium only, never the installed Chrome.

Header tooltips are real `.tip` spans (centred under their icon, nudged inward by `__fitTip` only at the viewport edge). The fixed header clips horizontally so hidden tooltips never widen the page on phones. The email control is a button that copies hello@amontlabs.com (clipboard API, textarea fallback; cmd/ctrl+click opens mailto; tooltip says Copied for 1.6 s; aria-live announces it). GitHub and X tooltips show the handle (@amontlabs), LinkedIn's the company name. `scripts/tips.mjs` checks alignment and the copy in headless Chrome.

## Legal page

`/legal` (`src/pages/legal.astro`): plain page, noindex, same header, no scene. The publisher line is the legal one (trade name, the owner's name, his status as entrepreneur individuel, city, contact, postal address on request): change it only on the founder's word. The sentence "no cookies, no analytics and no third-party services" was verified (every request on `/` and `/legal` is same-origin); re-verify if anything external is ever added (fonts, analytics, embeds) and change the page if so. It is linked from the bottom of the home page. `public/robots.txt` allows everything but `/legal` and names the sitemap; `public/sitemap.xml` lists the home page only. Both are written by hand: add a page there when one is added.

## Page ending

The page ends with `.foot.wrap`: the `Legal` link at the left (mono, secondary colour) and the definition as a quiet last line at the right (`Amont, n. m. The upstream side of a river...`); on phones the definition is left-aligned and the link sits at the right. Both carry the page-colour halo, since they sit straight on the scene.
