# Loan Shield — handoff note

Project: `C:/Users/A1/loan-shield` (git repo, local only, no remote)
Stack: Preact 11 + TypeScript 5.6 + Vite 5.4, Vitest 2.1. Static, client-only, no backend.

## Run it

```bash
cd /c/Users/A1/loan-shield
npm ci
npm run dev        # http://localhost:5173
npm test           # 63 tests
npm run build      # tsc -b && vite build -> dist/
npm run preview    # serve dist/
```

## Public state (review preview)

Live review URL: https://talking-digit-barrier-arising.trycloudflare.com

Served by `vite preview` on port 4322 behind a free Cloudflare quick tunnel. It is
temporary: it lives only while those two processes run on this machine. The durable
host (FreePi Sites) refused to publish with "image input is not available for this
account", so the static build still needs a real host to go live permanently.

## Where things live

- `src/domain/` — all rules and maths, no framework.
  - `messageRules.ts` — signal table (OTP 60, upfront money 55, threats 60, no-documents 26, urgency 24, link 8; thresholds high ≥55, caution ≥22), negation tokens. Add warning phrases here.
  - `analyzeMessage.ts` — matching, clause-bounded negation, scoring, highlight ranges.
  - `loanCost.ts` — the four formulas.
- `src/content/demo.ts` — the fictional example and the ৳5,000 scenario.
- `src/components/` — presentation only; `src/i18n.ts` holds the Bangla-first / English switch.

## Design decisions that matter

- The channel is context only: it adds 0 points and never moves the verdict. Shown as "প্রসঙ্গ".
- Negation is respected ("no guarantee", "never ask for your PIN", "গ্যারান্টি নেই") and is bounded to one clause so "no documents!" cannot cancel the next sentence.
- A link alone (8 pts) never raises the verdict, and no URL is ever opened.
- "Lower Observed Risk" is never shown while information is missing.
- Preact core (not preact/compat, not React): the compat layer carries `__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED` that a host scanner flags.
- Inputs use `onInput`, not `onChange`: Preact fires `change` on blur only.

## Full redesign (latest)

- New design system in `src/styles.css`: warm off-white #F7F8F4 page, white surfaces, deep teal
  #0B4D43, ink #17312D, body #465652; mint/sky/lavender/periwinkle/peach accents; gold and yellow
  highlights removed (matched words are now a teal tint + underline).
- Self-hosted Hind Siliguri (400/600/700, Bangla + Latin) and Inter (400/600) in
  `src/assets/fonts/` with both OFL 1.1 licence files. 8 faces, no external font requests.
  Note: CSS url()s are relative to `src/styles.css`, so they must stay `./assets/fonts/...`.
- Header: brand, two nav items (checker, help & reporting) and language switch; becomes two rows
  under 560px, which is what removed the horizontal overflow at 320/360/390.
- Hero: compact “নমুনা যাচাই / Example check” card — quote, risk badge, reason, one next step.
  No calculator tiles, no “checking” simulation.
- Checker: large paste area, privacy strip, segmented channel chips with a checkmark, checklist
  disclosure; the first result sits 18px below the form card.
- Calculator: amounts first (receive / repay / total cost), percentages below, currency and day units
  inside the inputs, fee-deduction example with the 5,000 → 750 → 4,250 → 5,000 sequence.
- Team section deleted (`TeamSection.tsx`) along with the nav item and SDG cards; Help & Reporting
  added with a rose urgent-999 callout, numbered steps and divider rows for official links.
  No owner-contact panel — no approved project email exists.

## Previous polish pass

- Review feedback changes (see below).

## Earlier polish detail

- Message result is now a compact scan card (level, ≤3 reasons with matched words, one next step) with
  the long explanation behind “কেন এই ফলাফল? / Why this result?”. It sits ~140 px below the textarea on a phone.
- The message example and the cost example are separate labelled scenarios (“Fictional message example” /
  “Cost example — fee deducted from loan”) plus a note that they are different transactions.
  `src/content/demo.test.ts` locks this: the message example triggers the upfront warning, the cost
  example sets `feeDeductedFromPromised` so it raises no cash-first warning.
- Upfront-payment advice is specific (a separate payment before disbursement) and ends with a
  verification step; the old blanket “a licensed lender deducts its fee” claim is gone and a test asserts it.
- Channel chips moved below the result and relabelled “does not change the result”.
- Privacy copy matches reality: no web fonts (nothing to claim), offline support explicitly denied.

## Verified (December 2026)

- `npm ci`, `npm test` (58/58), `npm run build` all clean.
- Public HTTPS URL, fresh browser session, no cookies: loads, no login field, no festival/prototype branding, no console errors, no failed requests.
- 63/63 tests after the polish pass, including the four new example-labels tests and the negation regressions.
- Re-verified after the polish: example labels and 5,000 → 750 → 4,250 → 5,000 sequence in both languages, compact scan (3 reasons + next step), checklist-only flow, reset, keyboard focus ring on chips, mobile 360/390/768 with no overflow or clipped text.
- Redesign verified on the live preview: 63/63 tests, build clean, Hind Siliguri + Inter both load from the same origin, zero overflow at 320/360/390/768/1280, no tap target under 34px, contrast ≥ 5.5:1 on muted text and ≥ 7:1 on body text, step cards render the exact five palette colours, highlights are teal not yellow, and the team section, gold accents and owner-contact UI are gone.
- Network panel: exactly three same-origin requests (document, JS, CSS) and nothing after typing or analysing — no third-party requests at all.
- Message-only flow on the public URL: "no documents … 750 taka processing fee first within 10 minutes" → High-Risk Pattern with three named signals, permissions and cost listed as unknown.
- Fictional example on the public URL: ৳4,250 received, ৳750 cost, 17.6% over 7 days, ~920% simple annualised, 0 missing items.
- Manual checklist-only flow, empty state ("এখনো যাচাই শুরু হয়নি"), reset, and the EN toggle all work; English mirrors the same numbers.
- Mobile 390×844: no horizontal overflow; keyboard: skip link is the first Tab stop and becomes visible, focus outlines present on every stop, Space toggles chips.
- Screenshots: `shots/public-mobile.png`, `shots/final-mobile-*.png` (git-ignored). `look_at_image` returned HTTP 403, so layout was checked by DOM measurement, not by eye.

## Not done / next

Durable publishing needs a host account (see above). Then: share-to-check, screenshot OCR, Bangla voice guidance, in-app licensed-lender search, printed QR one-pager.

Official contacts in the app were checked against bb.org.bd (CIPC 16236, licensed banks/FCs page, MFS providers PDF) and cid.gov.bd (Cyber Police Centre 01320-010148). Re-check before any republication.

---

## Visual design pass (latest)

Baseline was the previous site; every section was restyled, not just the step cards.

**Palette** — ink `#172D2B`, muted `#4A605B`, petrol `#123238`, teal `#14574C`, porcelain `#FAFAF6`, parchment `#F3EFE6`, eucalyptus `#DDECE4`, pale mint `#F1F7EF`, mist `#E5EDF3`, blue-gray `#F3F6F9`, lavender `#EEEAF5`, pearl `#FAF8FB`. No gold, no yellow marker; bright colour is confined to warnings (rose/high/caution).

**Section fields** (verified computed backgrounds on the live URL):

| section | background |
| --- | --- |
| hero | `linear-gradient(148deg, #F3EFE6, #DDECE4)` |
| checker | `linear-gradient(#F1F7EF, #FAFAF6 78%)` |
| permissions | `linear-gradient(#E5EDF3, #F3F6F9)` |
| calculator | `linear-gradient(155deg, #EEEAF5, #FAF8FB 62%, #FAFAF6)` |
| how it works | `#FAFAF6` |
| help | `#F3EFE6` |
| privacy | `#DDECE4` |
| footer | `linear-gradient(#123238, #0D272C)` |

**Structure changes**
- Hero: asymmetrical two-column (copy on parchment, example on deep petrol `linear-gradient(160deg, #1B444A, #123238)`), pale message surface with inset edge inside the dark panel, one verdict + "why" + "next step" row.
- Calculator: `.cost-layout` grid, inputs left / receipt right on desktop (544 px + 492 px at 1280), receipt stacks below inputs on phones; period cost is the large figure, annualised is muted secondary.
- Permissions: `.perm-row` list with icon + name + risk pill on one line, three-way answer group (granted / not checked / not requested) per row, 1 px separators, explanation underneath.
- Message checker: checklist `<details>` is `open` by default so the manual route is visible, still collapsible.
- Help & reporting: official links in a `.links-panel` blue-gray block with row dividers; no owner-contact panel (waiting on an approved email).
- Favicon: pale eucalyptus shield on petrol (gold removed).

**Verification**
- `npm test` 63/63, `npm run build` clean (JS 79.1 kB / 31.3 kB gzip, CSS 30.7 kB / 6.8 kB gzip, 8 self-hosted font files).
- Contrast on real surfaces: body 6.44, hint on mist 5.69, petrol panel text 10.47, panel key 6.94, step text 8.64, privacy 8.07, receipt/labels 6.21–6.74.
- No horizontal overflow at 320/360/390/768/1280 in both languages; no clipped text on 390; no tap target under 34 px.
- Flows re-checked after the restyle: example, message-only, checklist-only, permissions (granted → caution, risk pill), calculator (৳4,250 / ৳5,000 / ৳750 · 17.6% · 920%), reset, EN toggle, `#help` anchor lands at 88 px under the sticky header.
- Zero cross-origin requests; fonts resolve only to the eight self-hosted faces.
- Screenshots: `shots/visual2-desktop-{hero,checker,calculator,steps,help}.png`, `shots/visual2-mobile-{hero,result,calculator}.png`.

---

## Permanent hosting — Cloudflare Pages (done)

- **Live URL: https://loan-shield.pages.dev** (project `loan-shield`, branch `main`, account id `77d526fff707c28f3f6d42610d57c747`).
- Deploy account: OAuth login stored by wrangler in `%APPDATA%\xdg.config\.wrangler` for `mahiretteasaf08@gmail.com`.
- Tool: `wrangler@4.172.1` as a dev dependency. The project was created once with
  `npx wrangler pages project create loan-shield --production-branch main`.
- Redeploy with either:
  - `bash scripts/deploy-cf.sh` (builds, then `wrangler pages deploy dist --project-name loan-shield --branch main`), or
  - `npx wrangler pages deploy dist --project-name loan-shield --branch main --commit-dirty=true` once logged in.
- `base: './'` in `vite.config.ts` keeps every asset path relative, so the build works at the Pages root and under any preview subdomain.
- `.cf-token` / `.cf-account` support token auth if the OAuth session is ever lost; both are git-ignored.

**Verified on https://loan-shield.pages.dev** (signed out, no local server involved):
- Title, Bangla hero and all five step cards render; hero gradient `#F3EFE6 → #DDECE4` served from the CDN.
- Zero cross-origin requests; Hind Siliguri reports loaded (`document.fonts.check` true).
- Example button → receipt ৳৪,২৫০ / ৳৫,০০০ / ৳৭৫০ · ১৭.৬% · ৯২০%, message verdict "উচ্চ-ঝুঁকির ধরন" with 4 matched phrases, 7 permission rows.
- Permission rows → granted gives "সতর্ক থাকুন" plus a risk pill.
- Reset clears the textarea, the result, and returns the receipt to its empty state.
- EN toggle switches to `lang="en"` with "Check a loan offer" and English step titles.
- No horizontal overflow at 320 / 390 / 768 / 1440.
- Screenshots: `shots/prod-desktop-{hero,checker,permissions,calculator,steps,help}.png`, `shots/prod-mobile-{hero,result,calculator}.png`.

The old trycloudflare tunnel URL is only a convenience mirror and dies with its process; treat the Pages URL as canonical.
