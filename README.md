# Bridge & Build — landing page

Static site: HTML + CSS + vanilla JS. No framework, no runtime dependencies.
Canonical base: `https://bridgeandbuild.eu` (bridgeandbuild.ch redirects to it via `netlify.toml`).

## File tree

```
netlify.toml            Netlify config: publish dir, security headers, caching, domain redirects
package.json            npm scripts (build, serve)
tools/build.mjs         tiny build step (Node, no dependencies)
src/
  pages/                index.html, impressum.html, privacy.html, disclaimer.html (templates)
  partials/             head.html, header.html, footer.html (+ cookie banner)
  icons/                brand line icons (48×48), inlined by the build via <!-- @icon name -->
public/                 ← what Netlify serves (already built)
  index.html, impressum.html, privacy.html, disclaimer.html
  css/main.css
  js/boot.js            picks the language before first paint
  js/config.js          GTM container ID
  js/main.js            i18n, navigation, tabs, forms, consent + GTM
  i18n/en.json, de.json, uk.json     all copy
  assets/fonts/         Manrope (headings) + Inter (body), self-hosted, Latin + Cyrillic
  assets/brand/         logo-horizontal-dark.svg (header), logo-horizontal-light.svg (footer), logo-mark.svg
  assets/graphics/      hero pattern, Europe–Ukraine bridge, focus map (no labels), transformer diagram
  assets/photos/        founder portrait, Warsaw event photo (webp + jpg)
  assets/               og-image.png, favicon.svg, PNG icons
  favicon.ico, site.webmanifest, sitemap.xml, robots.txt
```

## Working with it

- **Change copy:** edit `public/i18n/*.json`, then run `node tools/build.mjs` (bakes English into the HTML; DE and UK load from the JSON files).
- **Change layout:** edit `src/pages/*.html` or `src/partials/*.html`, then run the build.
- **Preview locally:** `npm run serve` (the language switch needs a web server; it does not work from `file://`).
- **Deploy:** connect the folder or repository to Netlify. `netlify.toml` sets everything. The two forms (`investor`, `partner`) are detected by Netlify Forms on the first deploy. Turn on email notifications for them in the Netlify dashboard.
- **Add a language (RU, PL):** add `public/i18n/ru.json`, add `'ru'` to `LANGS` in `js/boot.js`, add a button in `src/partials/header.html`, add `hreflang` lines in `src/partials/head.html` and `sitemap.xml`.
- **Analytics:** put the container ID in `public/js/config.js`. While it is `GTM-XXXXXXX` or empty there is no cookie banner and no tracking. With an ID set, the banner appears and GTM loads only after consent (Consent Mode v2).

## Partners section

- Data: `public/data/partners.json`. One object per partner: `slug`, `name`, `url`, `live`, logos, `role` / `region` / `description` in en / de / uk.
- Add a partner: copy the BidLegals object, change the values, upload the site again. No build needed (the browser renders the cards from this file); running `node tools/build.mjs` also bakes the English cards into `index.html`.
- `live: false` hides the Website button and shows "Website coming soon". `live: true` shows the link with UTM tags (`utm_source=bridgeandbuild&utm_medium=referral&utm_campaign=partners&utm_content=<slug>`) and tracks clicks.
- Empty role / region / description are not shown. Never add partner contacts.
- Logos: `public/img/partners/`. `logoOnLight` is used on the cards; `logoSquare` is for social media.
- Investor form: hidden fields `partner_ref` (set by "Request an introduction") and `partner_interest` (last partner clicked in this browser session, from sessionStorage).
- dataLayer: `partner_click` {partner_name, partner_slug, link_type: intro | website, link_url}; `form_submit` for the investor form also carries partner_ref and partner_interest.
- GTM import file: `tools/gtm-partner-tracking.json` (Admin → Import container → Merge → Rename conflicting).

## Placeholder checklist

Everything still to fill. Text placeholders live in `public/i18n/en.json`, `de.json` and `uk.json` (same key in each file).

**Legal (must be done before going live)**
- [ ] `[LEGAL ENTITY / NAME]` — `legal.impressum.entity`, `legal.privacy.html`, and `legalName` in the JSON-LD block of `src/pages/index.html`
- [ ] `[ADDRESS]` — `legal.impressum.address`, `legal.privacy.html`
- [ ] `[UID if any]` — `legal.impressum.uid` (remove the heading in `src/pages/impressum.html` if there is none)
- [ ] `[DATE]` — `legal.privacy.updated`
- [ ] `[RETENTION PERIOD]` — `legal.privacy.html`, section 6
- [ ] Have Impressum, Privacy Policy and Disclaimer reviewed by a lawyer. They are templates.

**Content**
- [ ] BidLegals role, region and description: `public/data/partners.json` (TODO fields)
- [ ] BidLegals site launched → set `"live": true` in `public/data/partners.json`
- [ ] `[STAT + SOURCE]` — `why.p1` (reconstruction need, with a named source)
- [ ] `[X]` working days — `contact.intro` (reply time)
- [ ] Pipeline cards A–D — `pipe.p1region` … `pipe.p4size`, `pipe.stageValue`: `[REGION]`, `[XX MW] / [XX MWh]`, `[XX apartments]`, `[XX,XXX m²]`, stage. Replace `[A]`–`[D]` in `src/pages/index.html` if you want project references.
- [ ] Founder name in Ukrainian — `about.name`, `legal.impressum.responsibleName`, `img.founder` in `uk.json` are set to "Євген Бондарєв". Confirm the spelling.
- [ ] Partner logos — 12 empty tiles in the Network section. Add only with written permission.

**Images and credits**
- [x] Event photo: used with U-Nation's consent, credit "Photo: U-Nation". Do not use the `event-warsaw-panel-*` photos.
- [ ] Stock photos on the four focus cards are hotlinked from `images.unsplash.com` (see `src/pages/index.html`). To self-host: download them into `public/assets/photos/`, change the `src`/`srcset` paths, then remove `images.unsplash.com` from the CSP in `netlify.toml` and the Unsplash sentence from `legal.privacy.html` (section 4).
- [ ] Replace stock photos with real partner photos when available. Until then keep the note under the cards (`focus.photoNote`).
- [ ] The hero diagram and the transformer diagram contain English text as outlines. For DE / UK only the alt text and caption are translated; translated SVGs can be swapped in later.
- [ ] Keep the credit "Map: MapSVG, CC BY 4.0, modified" (footer, map legend, Impressum). It is required by the licence.

**Technical**
- [ ] `GTM-XXXXXXX` — `public/js/config.js`
- [ ] Connect bridgeandbuild.eu and bridgeandbuild.ch in Netlify (DNS)
- [ ] Netlify Forms: enable notifications to invest@bridgeandbuild.eu

## Prepared for later (TODO comments in the code)

Blog / insights, individual project pages with gated data room, investor login, partner directory, events page, newsletter signup, social links (LinkedIn company page, Telegram, WhatsApp Business, YouTube), RU / PL languages.
