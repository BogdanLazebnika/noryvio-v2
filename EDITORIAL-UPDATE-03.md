# Editorial — Update 03

Install over Editorial Release with Update 01 and 02 already applied. Stop the dev server, back up the changed files, extract the ZIP into the project root. Run `npm run build` and `npm run dev`. Do not push yet. No new npm dependencies (Vite is already included in the Astro lockfile). `.env`, `.git`, and the Worker are not overwritten.

## Local contact requests

Development pages use `/__noryvio_contact` on the Astro dev server. The middleware loads the existing `PUBLIC_CONTACT_ENDPOINT` and accepts only same-origin multipart POSTs from loopback. It forwards the original Origin and unchanged multipart bytes to the configured HTTPS endpoint, including Turnstile. No retry, no redirect, no fake success. It returns the actual Worker error status when available. Production HTML retains the original endpoint. Run `npm run dev`, not `npm run preview`, for this test.

This resolves browser-side CORS blocking for the local request. If the Worker itself rejects localhost, the response will show a real HTTP status (e.g. 403); in that case update the Worker's allowed-origin policy deliberately, or share its code without secrets. This update cannot repair an unknown Worker-side failure. If live production also lacks CORS headers, the Worker must return the appropriate exact origin on all allowed responses, including errors. Do not use mode:no-cors, disable browser security, or spoof the production Origin.

Before retrying, check Telegram to avoid duplicate leads. Test with non-sensitive sample data. On failure, inspect Network > `__noryvio_contact`, Status and Response only; do not share the payload, Turnstile token, bot token or keys. The server console prints the upstream HTTP status and confirmation, never form contents.

## UI

Centered SVG chevrons rotate in place, rather than rotating the outer wrapper or a text glyph. About now includes the studio's concept, purpose, principles, demonstration work, delivery process and FAQ, in Ukrainian and English. No invented client count or dates. Existing palette, forms, pages and deployment configuration remain in place except the dev-only integration.

## Verification

- `node tools/check-local-contact.mjs`: 10 assertions/scenarios, mock upstream only.
- `node tools/check-editorial.mjs`: 44 models, 1,411 links and 218 asset references checked.
- Chromium inline HTML-model preview: About in both languages, widths 320/390/768/1024/1440, FAQ; dropdown centered rotation and selection; no JS errors during test.
- Full Astro build, actual Worker/Telegram delivery and live production CORS remain unverified.
