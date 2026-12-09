# Loan Shield — handoff note

Project: `C:/Users/A1/loan-shield` (new git repo, 1 commit, no remote)
Stack: React 18 + TypeScript + Vite 5, Vitest. Static, client-only, no backend.

## Run it

```bash
cd /c/Users/A1/loan-shield
npm install
npm run dev        # http://localhost:5173
npm test           # 51 tests
npm run build      # → dist/ (static, deployable anywhere)
npm run preview    # serves dist/
```

## Where things live

- `src/domain/` — all rules and maths, no React. Edit `messageRules.ts` to add warning phrases; weights are fixed per signal (OTP 45, upfront money 40, threats 40, no-documents 26, urgency 24, link 8; thresholds high ≥55, caution ≥22).
- `src/domain/loanCost.ts` — the four formulas; ৳5,000 / ৳750 / ৳5,000 / 7 days → ৳4,250 received, ৳750 cost, 17.6% period, ~920% simple annualised.
- `src/content/demo.ts` — the "Try an example" message and the showcase numbers.
- `src/components/` — presentation only; `src/i18n.ts` holds the Bangla-first / English switch.

## Verified

- `npm test`: 51/51 pass (Bangla, English and Roman-Bangla signals; worked loan example; invalid numbers; missing information; permissions unknown vs none-observed; a light permission alone is not called safe; verdict combination).
- `npm run build`: clean `tsc -b` + Vite build (208 kB JS, 18 kB CSS, gzip 71/4.5 kB).
- Real browser (headless Chrome, production build): demo fills all three steps → High-Risk Pattern everywhere, ৳4,250 / ৳750 / 17.6% / 920%, 0 missing items; English toggle mirrors everything; manual checklist alone produces a result; "Clear and start again" resets and drops the verdict to Caution with all three gaps listed; zero console errors and zero failed requests.
- No horizontal overflow at 360, 390, 768, 900 and 1280 px; sticky header does not overlap.
- Screenshots: `shots/desktop-hero.png`, `shots/desktop-cost.png`, `shots/desktop-result.png`, `shots/mobile-flow.png`, `shots/mobile-result.png` (git-ignored).

## Deliberate decisions

- Never opens or verifies a link from pasted text; a link alone (8 pts) does not raise the verdict.
- Never shows "Lower Observed Risk" while any step is unchecked, too short (<8 words) or unparseable.
- `notChecked` and `noneObserved` are separate answers; unknown is never treated as safe.
- The upfront-fee warning stays visible until the user confirms the fee is deducted from the promised amount.
- No storage of any kind — no localStorage, no cookies, no analytics.

## Fixes applied after the first audit

- Bangla cost row now prints the duration in Bangla digits ("৭ দিনের খরচ"), not "7 দিনের খরচ".
- Skip link is visible as a pill when focused (was permanently `sr-only`).
- A single light permission (e.g. location) with the rest unchecked now reports Caution, not Lower Observed Risk.
- The result card's empty-state line uses `verdict.untouched`, so an invalid cost entry no longer shows "nothing has been entered yet".
- Privacy copy now states plainly that the typeface alone comes from Google Fonts.
- Dead code removed: `hasDigit`, `channelIsReason`, `channelWeightOf`, `observedReasons`, `LevelMeta.short`, unused `.text-muted`.
- `*.tsbuildinfo` and `shots/` are git-ignored.

## Not done / next

Public deployment (user chose to stay local), share-to-check, screenshot OCR, Bangla voice guidance, live Bangladesh Bank lender lookup, printed QR one-pager.

Official contacts in the app were checked against bb.org.bd and cid.gov.bd: 999, 16236 + bb.cipc@bb.org.bd, 01320-010148 + cyber@police.gov.bd. Re-check before any republication.
