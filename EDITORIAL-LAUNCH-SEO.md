# Noryvio Editorial — SEO and launch update

Apply over Editorial Update 03. The archive contains only SEO, brand contact and discovery changes. It does not overwrite environment files, Worker code, Git metadata, form JavaScript or the design-lab interactions.

## Checks performed

- `node tools/check-editorial.mjs`: 44 page models, 1411 internal links, 306 asset references.
- `node tools/check-seo.mjs`: 44 page models; 37 sitemap URLs; 37 JSON-LD graphs; 96 HTML hreflang references. All titles and descriptions are unique in these models; all public social links, catalog price arithmetic, llms.txt destinations and ARD references checked.
- `node tools/check-seo.mjs --preview`: 44 non-indexable models, empty sitemap, no production structured-data graphs.
- `node tools/check-local-contact.mjs`: 10 mock upstream checks. No real request was sent.
- Full Astro build unavailable in this environment: Node 22.16.0 versus required >=22.23.4, and `npm ci --offline` fails because packages are not cached. No live Lighthouse, official ARD conformance CLI, or real Telegram test was run.

## Index policy

37 production URLs: 32 paired Ukrainian/English URLs, 4 complete Ukrainian articles, and Ukrainian privacy policy. Excluded: four short English article previews, terms/payment terms (existing deliberate choice), 404 and all demo pages. Public pages are readable by crawlers; noindex is not a security control. Preview builds are non-indexable. Production requires NORYVIO_LIVE=true and NORYVIO_SITE_URL=https://noryvio.dev; Cloudflare Pages branch must be main.

The new ARD/OpenAPI catalog exposes GET /service-catalog.json, a generated public catalog with base package prices. There is no agent endpoint for lead submission, no new Worker and no payment API. ARD is an evolving specification; verify the actual Lighthouse version after deployment. The old ai-catalog.json discovery filename is also supplied for compatibility. llms.txt is useful as an optional public content guide, not a Google ranking requirement.

## Windows launch

1. Stop Astro dev. Back up `src`, `public`, and `tools` outside the repository.
2. Extract the ZIP at the repository root, replacing matching files. Leave .git and all .env files alone.
3. Open a fresh PowerShell terminal in the project. Run `node tools/check-editorial.mjs`, `node tools/check-seo.mjs`, `node tools/check-seo.mjs --preview`, then:

```powershell
$env:NORYVIO_LIVE = 'true'
$env:NORYVIO_SITE_URL = 'https://noryvio.dev'
npm run build
if ($LASTEXITCODE -ne 0) { throw 'Build failed' }
node tools/check-seo.mjs --dist
if ($LASTEXITCODE -ne 0) { throw 'SEO validation failed' }
```

Close the terminal afterward so temporary environment variables do not affect local dev. The production Cloudflare environment must retain the same URL and live flag and existing public contact endpoint and Turnstile site key. Do not commit secret keys.

4. Review `git status`, stage only the intended project paths, inspect `git diff --cached --stat`, commit, fetch origin main, and ensure origin/main is an ancestor of the current HEAD. Then push HEAD to main normally (never use force). If non-fast-forward, stop and reconcile. The current Cloudflare Git-connected Pages project should deploy automatically if main is the production branch and automatic deployments are enabled.
5. After successful deployment, open noryvio.dev and check the contact form with one test lead. If the real domain still returns 403 or CORS, examine Worker logs and roll back the Pages deployment if needed. The email link is an alternate contact channel. The local 403 has not been fixed or attributed to a specific Worker rule.
6. Verify /robots.txt, /sitemap.xml, /llms.txt, /.well-known/ard.json, /service-catalog.json and /contact/. Inspect the home and key service URLs in Search Console; submit the existing sitemap address again after its content changes. Check Cloudflare crawler rules for verified search bots separately; do not disable form protection. Do not enable payments until existing legal/status requirements are satisfied.
