# Sonqiva Music product website

A static React + TypeScript landing page for Anant Raj’s offline Android music player. It uses Vite, Tailwind CSS, regular CSS transitions, Lucide icons, and a QR generator. The browser player accepts local audio files and has no upload backend. This directory is independent of the Android build.

## Run it

Use Node 22.12+ or Node 24, then run from this directory:

```sh
npm ci
npm run dev
npm run typecheck
npm run lint
npm test
npm run build
npm run preview
```

For browser checks, run `npx playwright install chromium` once, then `npm run test:browser`. The browser suite starts its own production preview on port 4188. Stop any existing process using that port first. Set `SONQIVA_SCREENSHOTS` to an output directory to enable the screenshot capture test. Use `SONQIVA_CHROMIUM` only if you need to point Playwright to an existing Chromium executable.

## Where to edit

| Location | What lives there |
| --- | --- |
| `src/site.ts` | Brand, navigation, FAQ, source and release links |
| `src/App.tsx` | Main sections, navigation, gallery and QR display |
| `src/Phone.tsx` | Source-based illustrations of seven Android screens |
| `src/Player.tsx` | Local-file playback demo, separate from the Android app |
| `src/release.ts` | Stable release parser, cache and verified APK fallback |
| `src/style.css`, `src/player.css` | Layout, responsive rules, colours and small transitions |
| `public/assets/` | Icon, illustrative album artwork, and social card |
| `scripts/metadata.mjs` | Production canonical URL, social image, robots and sitemap |
| `tests/` | Release validation, browser checks, and screenshot capture |

### Screens and artwork

The device illustrations reflect the Compose views reviewed in [PRODUCT-EVIDENCE.md](./PRODUCT-EVIDENCE.md), using fictional artist names and sample art. They are not native screenshots. To replace one, add an audited portrait WebP under `public/assets/` and render that image instead of the corresponding `Phone` component. Supply its intrinsic dimensions and a useful text alternative. Remove the illustration label only after the image has been verified as a real screenshot taken against the release. To adjust colours, update the custom properties at the top of `src/style.css`.

The site’s icon is adapted directly from Sonqiva’s existing adaptive Android launcher vector resources. The geometric artwork is original to this website; `scripts/artwork.py` contains the contour design. No commercial recordings or third-party album images are bundled. The page uses system fonts. JavaScript dependency notices and licences are supplied by their packages.

### APK selection

Every Download APK link and the QR code use the same validated release object. The app starts with the official v2.0 asset, then requests GitHub’s latest stable release in the background. Drafts, prereleases, foreign URLs, invalid sizes and ABI-specific APKs are rejected. A universal APK wins when both universal and generic APKs are valid. Rate limits use a bounded retry window in browser storage; valid metadata is cached for 12 hours. Timeout, missing storage and API failures do not disable downloads. Update `fallback` in `src/release.ts` after independently verifying any replacement asset and its byte count. Run `npm run qr` after changing the fallback URL. For a release that changes minimum Android requirements, update `src/site.ts`, the FAQ and the operating system metadata in `index.html` along with the fallback.

## Deploy on Vercel

1. In Vercel, choose **Add New → Project** and import **Anantraj24/Sonqiva_Music**. Select your existing personal team and do not enable paid add-ons.
2. Set project name **sonqiva-music**, framework **Vite**, root directory **website**. Before merging, deploy the feature branch as a preview. If Vercel needs an initial production deployment, use the Vercel CLI from the standalone website directory for a preview: `npx vercel`. Do not pass `--prod` until ready.
3. Use `npm ci`, `npm run build` and output **dist**. The checked-in `vercel.json` sets those defaults.
4. When the actual production domain is verified, add its HTTPS origin (e.g. the one Vercel assigned) as the **Production** environment variable `SITE_URL` and redeploy production. Do not copy a guessed domain or a preview URL into this setting. Previews remain noindex by design.
5. Open the real deployment, confirm the hero loads on your phone, test a local audio file and the APK link, and run Lighthouse against that URL.

If Vercel says it cannot find Vite or there is no output, check that the root directory is `website`, not the Android repository root. If robots.txt disallows indexing on production, check `SITE_URL` and redeploy. APK downloads are served by GitHub; ensure the stable release asset is published if a link stops working.

No tokens, APKs, demo recordings, Android source edits or website backend are required.
