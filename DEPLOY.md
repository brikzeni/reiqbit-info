# Deployment: Vercel

Vercel is the chosen host for reiqbit.info. The GitHub repository
`reiqbit-info` is the source of truth. Every push to `main` redeploys
automatically. Free Hobby plan only, no paid add-ons.

## First time setup

1. Push this repository to GitHub as `reiqbit-info`.
2. In Vercel, choose **Add New, Project**, then **Import** the
   `reiqbit-info` repository.
3. Vercel detects the framework preset **Astro** automatically. Confirm these
   settings:
   - Framework Preset: Astro
   - Build Command: `npm run build`
   - Output Directory: `dist`
   - Install Command: `npm install`
   - Root Directory: `./` (the repository root)
4. Deploy. Vercel gives the project a free `*.vercel.app` URL first.
5. Verify the preview: homepage loads, fonts render, X and Telegram links
   work, mobile navigation opens and closes.

No environment variables are needed. No serverless functions, no database,
no paid services. The build is fully static.

## Custom domain: reiqbit.info

Do not purchase a domain or change DNS yourself. Only the steps below, done
by the person who controls the domain registrar.

1. In the Vercel project, open **Settings, Domains**.
2. Add `reiqbit.info` as the domain. Vercel shows the DNS records to set.
   Optionally also add `www.reiqbit.info` and redirect it to the apex domain.
3. At the domain registrar, set the records exactly as Vercel shows them.
   Vercel normally asks for one of these, depending on the registrar:
   - An `A` record for `@` (the apex) pointing at `76.76.21.21`, or
   - An `ALIAS` / `ANAME` record for `@` pointing at `cname.vercel-dns.com`, or
   - A `CNAME` record for `www` pointing at `cname.vercel-dns.com`.
   Use only the records Vercel displays for this project at the time you add
   the domain. The values above are Vercel's standard values; if Vercel shows
   different values, follow what Vercel shows.
4. Wait for DNS to propagate (usually minutes, sometimes up to a day).
   Vercel issues the HTTPS certificate automatically once the records resolve.
5. Confirm `https://reiqbit.info/` loads with a valid certificate, and that
   the old `*.vercel.app` URL still works as a fallback.

There is no `CNAME` file in this repository. Vercel handles the domain, so a
GitHub Pages `CNAME` would conflict and must not be added.

## Updating the site

Push to `main` on GitHub. Vercel builds and deploys automatically. To preview
a change before it goes live, open a pull request: Vercel creates a preview
deployment for it.

To check a build locally first:

```bash
npm run build
npm run preview
```

## Rollback

In Vercel, open **Deployments**, find the last good deployment, and choose
**Promote to Production**. No code change is needed.

## Optional fallback: GitHub Pages (not used)

GitHub Pages is not configured for this project and is not the deploy path.
There is no Pages workflow in this repository. If it is ever needed as a
fallback, it would require adding a workflow that builds Astro and publishes
`dist/`, plus a `CNAME` file containing `reiqbit.info`, and pointing DNS at
GitHub instead of Vercel. Do not set both hosts live at the same time.
