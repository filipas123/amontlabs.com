# amontlabs.com

The website of Amont Labs. One page: the live signature scene, the two projects (Ravine and LCU) with their films, and a journal of what happens in them. Plus a legal notice.

## Stack

Astro 7 (static), TypeScript, plain CSS with design tokens, Three.js r186, Bun, Biome. No UI libraries, no Tailwind, no tracking. Fonts (Geist, Geist Mono, Newsreader) are self-hosted WOFF2, subset to Latin.

## Commands

```sh
bun install
bun dev            # http://localhost:4321
bun run build      # static output in dist/
bun run preview
bun run lint       # biome check .
bun run format
```

## The signature scene

The hero is a WebGL scene (a point-cloud mountain with a Fonte river). It is generated in the `amontlabs/amont` repo (`scripts/make_signature_from_image.py`, with `scripts/make_signature_data.py`); its runtime and baked data come from `site/signature/` there.

- `src/scripts/signature.js`: the scene module (Three.js), loaded as a separate chunk after the page is idle.
- `public/signature/*.bin`, `meta.json`: the baked geometry.
- `src/assets/signature/poster-{dark,light}.png`: the posters (the LCP), converted to AVIF/WebP by Astro. Regenerate them from the live scene with `bun dev` running, then `node scripts/make-posters.mjs`.
- `public/og.png`: the Open Graph image (1200x630), rendered by `bun scripts/make-og.mjs` from the poster, the logo, the hero sentence and the site's projects (`items` in `src/data/items.ts`). Rerun it when any of those change; the meta tag carries a content hash so platforms refetch it.

## Scroll choreography

The scene is one fixed full-viewport layer (`.scene`, z-index -1) behind the whole page; the cards and the journal panel are the only grounds over it. The page ends with the definition and the Legal link, and the journey ends there with the river converging on the source. Scrolling is the journey upstream, native scroll, no jacking. `Hero.astro` feeds scroll position to the scene (`setScroll`); on a page with a `.def` block it also gives the screen position where the source should land at the end (`setSourceTarget`), which the home page does not use today.

In `src/scripts/signature.js` the `J` object holds the tuning: progress `p` (0 top, 1 bottom) and `h` (scrollY / viewport height) are smoothed with a critically damped direct read of scrollY each frame (no spring; `J.smooth` only smooths the scroll velocity that drives river speed). `p` drives a dolly toward a point travelling up the river centreline (`J.dolly`, `J.path`), a pan that lands the source on its target, the river narrowing to a thread and its lower part fading (`uConv`), and a larger, calmer source. `h` drives terrain dimming and thinning while text is on screen (`J.dimText`, `J.keepText`), then nearly gone at the end of the page (`J.dimEnd`, `J.keepEnd`), and the removal of the hero's bottom fade (`uBotFade`). River flow speed follows scroll velocity slightly. Text that sits straight on the scene carries a halo of the page colour (`.halo` in `src/styles/global.css`). Reduced motion or no WebGL: the poster stays fixed and is dimmed by a CSS scroll timeline; three.js is not loaded.

## Scroll

Page scroll is native. The scene follows the scroll position through a critically damped spring (`J.follow`, 0.35 s), so the background glides while the content stays under the finger.

## Projects

`src/data/items.ts` is the one list of what the site shows: Ravine, then LCU, with their wording, stage (`STAGES`: Prototype, Preview, Beta, Released), platforms, links and film. `Projects.astro` draws a card for each, `Journal.astro` the journal, `scripts/make-og.mjs` the Open Graph image. Nothing else in the organisation appears on the site.

## Project data

`src/data/projects.json` holds, for Ravine and LCU, the latest app release (tags `vX.Y.Z`; Ravine's `engine-` and `guest-` tags are skipped), its date, stars and forks. `scripts/update-projects-data.mjs` refreshes it from the GitHub API (keeping the last known values for a repo it can't reach), and `.github/workflows/update-projects-data.yml` runs it every two hours, on manual dispatch and on `repository_dispatch` (`ravine-release`, `silo-release` or `release`), committing as github-actions[bot] to main. Each card shows the version, release date, stars and forks; a project without a release leaves that place empty.

Instant refresh: when a release is published, Ravine (`publish-release.yml`) and LCU (`notify-site.yml`, on the release event since its releases are made by hand) send `repository_dispatch` with `event_type: release` to `amontlabs/amontlabs.com`, which runs both data workflows. They use the org secret `SITE_DISPATCH_TOKEN` (fine-grained token, resource owner amontlabs, Contents read/write on this repo only). If it is missing or expired, the step warns and the release still succeeds; the site then waits for its schedule. Other repositories that still send the event only trigger a sync of these two. A project added to the site needs the same step, access to the secret, and its name in both scripts' `REPOS`.

## Activity data

`src/data/activity.json` is the journal: for Ravine and LCU only, the last 30 days as one entry per active day, with a short summary written by Claude from that day's commits, merged pull requests and release notes (`scripts/update-activity-data.mjs`; `.github/workflows/update-activity-data.yml` runs it every six hours and on the same dispatches). Summaries are kept in `src/data/activity-summaries.json` with a hash of what they were written from, so a day is sent to the model once, and again only if its content changed. The script reads no other repository, so none can reach the page or the model. The file still carries counts (commits, merged pull requests, issues, releases, outside contributors); the page shows none of them, and one, outside contributors, is wired behind `SHOW_CONTRIBUTOR_STATS` in `Journal.astro`.

## Films

Each project has four files in `public/media/`: `<id>-full.mp4` (the film with sound: H.264 High, 1920x1080, 60 fps, AAC 48 kHz stereo, faststart), `<id>.mp4` (the silent loop a card plays: 1280x720, 30 fps, no audio), and the poster `<id>-1280.webp` / `<id>-640.webp`. Films are dark in both themes; `src/data/lab.ts` holds each film's edge colour (the ground behind it until its first frame). Stills for `src/data/frames.json` go to `public/media/frames/`.

Ravine's film is the 66 s announcement from the Ravine repository's own exporter (run there, output anywhere):

```sh
node website/scripts/export-video.mjs announcement --theme dark --fps 60 --out /path/ravine-announcement.mp4
ffmpeg -i ravine-announcement.mp4 -c:v libx264 -profile:v high -preset slow -crf 25 -pix_fmt yuv420p -r 60 \
  -c:a aac -b:a 128k -ar 48000 -ac 2 -movflags +faststart public/media/ravine-full.mp4
ffmpeg -i ravine-announcement.mp4 -an -vf "fps=30,scale=1280:720:flags=lanczos" -c:v libx264 -profile:v high \
  -preset slow -crf 29 -pix_fmt yuv420p -movflags +faststart public/media/ravine.mp4
node scripts/make-frames.mjs --poster ravine 26   # the poster, cut at 26 s
node scripts/make-frames.mjs                      # the stills listed in src/data/frames.json
```

LCU's loop is cut the same way from `lcu-full.mp4` (crf 27). Set `film.dur` in `items.ts` to the film's length in seconds.

## Deployment

Vercel, static, on push to `main` (no adapter). `vercel.json` sets cache headers.

## Theme

System, Light or Dark from the switch top right; stored in localStorage (`theme`), applied before first paint by an inline script in `src/layouts/Base.astro` (no flash).

## Header

One fixed pill, top right: the theme switch, a hairline, then the contact icons (email, GitHub, X, LinkedIn: hairline SVG, label below on hover or focus). The logo sits at the top of the page and scrolls away. On phones the pill scrolls away too. Details in `AGENTS.md`.

## Pages

`/` (the site) and `/legal` (legal notice, noindex, linked discreetly from the bottom of the home page). `public/robots.txt` allows everything but `/legal`; `public/sitemap.xml` lists the home page. Both are written by hand.
