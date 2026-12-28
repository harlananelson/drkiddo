# drkiddo.com

Podcast-link and issue-research site owned by **Harlan A. Nelson**.

The site tracks long-running issue threads raised on:

- Epoch Times’ *American Thought Leaders* (Jan Jekielek)
- *The Joe Rogan Experience*
- *The Tucker Carlson Show*

Each issue page has three columns: one extreme on the left, the most data-supported verifiable position in the center, and the opposite extreme on the right. A chronological log records episode notes over time.

## Why Eleventy

Content lives in Markdown and YAML. Layout stays in templates. Adding a thread or a log entry does not require touching HTML or CSS. Eleventy is a small static generator, so the same build works on Netlify and GitHub Pages.

## Local build

Requires Node.js 22.

```bash
npm install
npm run build
```

The static site is written to `_site/`.

Local preview:

```bash
npm start
```

Then open the URL Eleventy prints (usually `http://localhost:8080`).

## Content workflow

You only edit files under `content/`. Do not edit `src/` unless you want to change layout.

### Add a new thread

1. Copy `templates/thread.md` to `content/threads/your-slug.md`.
2. Set `title`, `slug`, `summary`, `updated`, `tags`, and `shows`.
3. Fill `left`, `center`, and `right`.
4. Add log items under `entries`.
5. Run `npm run build` or keep `npm start` running.

`shows` values must match a podcast slug:

- `american-thought-leaders`
- `joe-rogan-experience`
- `tucker-carlson-show`

Copy-paste template for a new thread:

```md
---
title: "Issue title"
slug: issue-slug
summary: "One or two sentences describing the issue."
updated: 2026-12-28
example: false
tags:
  - tag-one
shows:
  - american-thought-leaders
left:
  heading: "One extreme"
  summary: "Strongest claims on this side."
  claims:
    - claim: "Claim text"
      who: "Who makes this claim"
center:
  heading: "Most data-supported position"
  summary: "Why this reading is the current evidence-backed anchor."
  position: "The verifiable position, stated plainly."
  sources:
    - title: "Primary source or dataset"
      url: "https://example.com/source"
      note: "What this source actually shows"
right:
  heading: "Opposite extreme"
  summary: "Strongest claims on the other side."
  claims:
    - claim: "Claim text"
      who: "Who makes this claim"
entries: []
---

Optional longer notes in Markdown.
```

### Add a new entry to an existing thread

Open the thread file and paste a new item under `entries:`. Update the thread’s `updated` date and, if needed, the center-column position and sources.

```yaml
  - id: issue-slug-YYYY-MM-DD
    date: 2026-12-28
    podcast: american-thought-leaders
    episode_title: "Episode title"
    guest: "Guest name"
    episode_date: 2026-12-28
    links:
      youtube: ""
      spotify: ""
      apple: ""
      show: ""
    timestamp: ""
    claimed: "What was claimed"
    notes: "Research notes and sources checked"
    sources:
      - title: "Source title"
        url: "https://example.com/source"
        note: "Why it matters"
```

Leave a link field blank until you have the real episode URL. Do not invent quotes, timestamps, statistics, or citations.

The example thread in `content/threads/example-thread.md` is labeled as a template. Replace it when you start real research.

### Add a podcast

Add `content/podcasts/your-show.yaml` with `slug`, `title`, `host`, `summary`, and `links`. Thread entries use that `slug` in the `podcast` field. The podcast page lists only episodes that appear in thread logs.

## Site map

- `/` — all issue threads, with show and tag filters
- `/threads/<slug>/` — one issue thread
- `/podcasts/` — tracked shows
- `/podcasts/<slug>/` — episodes from that show that are linked to threads

On narrow screens the three columns stack, center first.

## Hosting

The build output is plain static files in `_site/`.

### Netlify

Connect this repository. `netlify.toml` already sets:

- Build command: `npm run build`
- Publish directory: `_site`

### GitHub Pages

A workflow in `.github/workflows/pages.yml` builds the site on pushes to `main`. In the repository settings, set Pages to **GitHub Actions**.

If the site is served from a project URL such as `https://harlananelson.github.io/drkiddo/`, set `PATH_PREFIX=/drkiddo/` for that build. A custom domain or Netlify deploy should keep the default prefix `/`.

## Point drkiddo.com at the site

DNS is still at GoDaddy and is not changed by this repository. After you choose a host:

### If you use Netlify

1. Connect the repo and wait for the first deploy.
2. In Netlify, add `drkiddo.com` and `www.drkiddo.com` as production domains.
3. In GoDaddy DNS, remove parking records and forwarding.
4. Add an **A** record: name `@`, value `75.2.60.5`.
5. Add a **CNAME** record: name `www`, value `<your-site>.netlify.app`.
6. If Netlify’s domain screen shows different values, use those.

GoDaddy does not offer ALIAS records, so the apex domain uses Netlify’s A-record fallback.

### If you use GitHub Pages

1. Enable Pages with GitHub Actions and wait for the workflow to publish.
2. In the repo Settings → Pages, add custom domain `drkiddo.com`.
3. In GoDaddy DNS, add four **A** records for `@`:
   - `185.199.108.153`
   - `185.199.109.153`
   - `185.199.110.153`
   - `185.199.111.153`
4. Add a **CNAME** record: name `www`, value `harlananelson.github.io`.
5. After DNS resolves, enable Enforce HTTPS.

Use one host, not both, for the same domain.
