# Deploy

The project site is a static Astro build of [`website/`](../), published with
GitHub Pages from GitHub Actions.

Production URL: [https://cuedoc.salotz.info](https://cuedoc.salotz.info)

The personal homepage already occupies the apex
([https://salotz.info](https://salotz.info)). This site uses a **subdomain**
so those A records, Gandi mail MX, and
[https://standards.salotz.info](https://standards.salotz.info) stay untouched.

## What ships

[`.github/workflows/pages.yml`](../../.github/workflows/pages.yml) runs on
push to `main` (and on **Actions → pages → Run workflow**).

It installs tools in `website/`, runs `npm run build`, and uploads
`website/dist/` to GitHub Pages. Catalog JSON is extracted at build time
from [`schema/`](../../schema/) and [`examples/`](../../examples/).
Do not copy schema sources into `website/src/`.

[`public/CNAME`](../public/CNAME) is copied into `dist/` so Pages keeps the
custom domain on every deploy. CI and Pages set `ASTRO_SITE` to
`https://cuedoc.salotz.info` and `ASTRO_BASE` to `/`. Do not use the
project-site prefix `/cuedoc/` on this host.

## GitHub repository settings

Do this **before** adding DNS for the subdomain. Adding DNS first, without
the domain attached to this repo, leaves the name open to takeover.

1. Push `main` so the workflow and `CNAME` are on GitHub.
2. Open [salotz/cuedoc → Settings → Pages](https://github.com/salotz/cuedoc/settings/pages).
3. **Source:** GitHub Actions (not “Deploy from a branch”).
4. **Custom domain:** `cuedoc.salotz.info` → Save.
   GitHub may warn until DNS exists; that is expected.
5. After DNS answers (below), tick **Enforce HTTPS**. The certificate can
   take up to 24 hours the first time.
6. First deploy creates a `github-pages` environment. If the deploy job
   waits for review, approve it under
   [Settings → Environments](https://github.com/salotz/cuedoc/settings/environments).

Optional but recommended: verify `salotz.info` on the GitHub account at
[github.com/settings/pages](https://github.com/settings/pages) so nobody else
can attach your names. If you already did this for the homepage or
`standards.salotz.info`, skip it.

Do **not** set the custom domain to `salotz.info`, `www.salotz.info`, or
`standards.salotz.info`. Those already serve other Pages sites.

## DNS at Gandi

Nameservers are Gandi (`ns-*-{a,b,c}.gandi.net`). Edit records in the Gandi
admin: domain **salotz.info** → **DNS Records**.

Add **one** record:

| Type | Name | Value | TTL |
| --- | --- | --- | --- |
| `CNAME` | `cuedoc` | `salotz.github.io.` | default (10800 is fine) |

Notes:

- Name is only the subdomain label (`cuedoc`), not `cuedoc.salotz.info`.
- Target is `salotz.github.io` (with a trailing dot if Gandi asks). **Not**
  `salotz.github.io/cuedoc` and **not** the `*.pages.github.io` host shown in
  the repo Pages settings.
- Leave apex `A` records, `www` `CNAME`, MX (`spool.mail.gandi.net` /
  `fb.mail.gandi.net`), and the `standards` CNAME alone.
- Do not add a wildcard (`*.salotz.info`).

If you later want a different hostname, change this `CNAME`,
[`public/CNAME`](../public/CNAME), `ASTRO_SITE` in the workflows, and the
Pages custom domain together.

## Check it

DNS can take a few minutes to a few hours (Gandi TTLs here are 3 hours).

```sh
dig cuedoc.salotz.info +nostats +nocomments +nocmd
```

You want a `CNAME` to `salotz.github.io`, then GitHub Pages `A` records.

Then:

```sh
curl -sI https://cuedoc.salotz.info/
```

Expect `200` and `server: GitHub.com`. Until HTTPS is ready, `http://` may
work first.

## After it is live

- Site URL: [https://cuedoc.salotz.info](https://cuedoc.salotz.info)
- GitHub will redirect `https://salotz.github.io/cuedoc/` to the custom domain
  once the domain is attached.
- Local preview is unchanged: from `website/`, `mise run dev` on
  [http://127.0.0.1:61030/](http://127.0.0.1:61030/).
