# Loan Shield · লোন শিল্ড

**Check a loan offer before it becomes a trap.**
থামুন। যাচাই করুন। তারপর নিন।

A Bangla-first, client-only website for **Team Sotorko** — Fathama Akther Munia and Mahir Ettesaf, CSE, Southeast University — BCS ICT Fest 2026 showcase.

People in Bangladesh are offered "instant loans, no documents" by SMS, WhatsApp and Facebook ads, often as APKs shared outside the Play Store. The money arrives fast and the terms do not: a "processing fee" is cut before disbursement, the repayment window can be seven days, and the app asks for contacts, SMS and photos — which is how a late payment turns into harassment of an entire phonebook. Loan Shield is used **before** borrowing, not after.

---

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
```

Tests and a production build:

```bash
npm test           # vitest, 50 tests
npm run build      # tsc -b && vite build  → dist/
npm run preview    # serve the production build on http://localhost:4173
```

`dist/` is a static bundle — drop it on any static host (Netlify, Vercel, GitHub Pages, Cloudflare Pages, an nginx directory). `vite.config.ts` sets `base: './'`, so it also works from a subfolder.

---

## What it does

| Step | What the user does | What they get |
| --- | --- | --- |
| 1. Message | Pastes the offer text (or ticks a manual checklist) | A short Bangla explanation naming the words that triggered it, with a traffic light |
| 2. Permissions | Marks each permission as *asks for it*, *not checked* or *none observed* | A score plus why each permission matters |
| 3. Cost | Enters promised amount, upfront deduction, total repayment, days | Cash received, total cost, period cost %, simple annualised % |
| 4. Result | — | Lower Observed Risk / Caution / High-Risk Pattern, observed reasons, missing information, next steps |
| 5. Help | — | Steps for someone already being threatened, with official contacts |

The showcase example (also loaded by **Try an example**): ৳5,000 promised, ৳750 deducted upfront, ৳5,000 repaid after 7 days → **৳4,250 received, ৳750 cost, 17.6% for the week, about 920% simple annualised**.

### Rules, in the open

Message signals carry fixed weights, applied once each:

| Signal | Weight | Examples matched |
| --- | --- | --- |
| OTP / PIN request | 45 | `OTP`, `পিন কোড`, `pin dao` |
| Money demanded upfront | 40 | `প্রসেসিং ফি`, `ফি আগে`, `processing fee`, `age fee din` |
| Threats | 40 | `পরিবারকে জানানো`, `ছবি ছড়িয়ে`, `blackmail` |
| No documents / guaranteed approval | 26 | `কোনো ডকুমেন্ট`, `গ্যারান্টি`, `no documents`, `kono document` |
| Time pressure | 24 | `১০ মিনিটের মধ্যে`, `এখনই`, `last chance`, `ekhon` |
| A link | 8 | `https://…`, `t.me/…`, `bit.ly/…` |

Channel adds its own weight (SMS 10, WhatsApp 25, Facebook 25, unknown APK 32, not sure 22).
**≥ 55 → High-Risk Pattern, ≥ 22 → Caution, below that → Lower Observed Risk.**

Two deliberate brakes:

- **A link alone never establishes risk** — 8 points stays low in a substantial, otherwise clean message. Nothing in this site ever opens, follows or fetches a URL found in pasted text.
- **A message shorter than 8 words is never called lower risk**, and the overall verdict drops to Caution while any step is unchecked or unparseable. `Lower Observed Risk` is never shown next to missing information.

Loan cost formulas (`src/domain/loanCost.ts`):

```
actual cash received   = promised amount − upfront deduction
total borrowing cost   = total repayment − actual cash received
period cost %          = total cost ÷ actual cash received × 100
simple annualised %    = period cost % × 365 ÷ loan days
```

The annualised figure is a **simple comparison**, not an APR — it ignores compounding, and the UI labels it that way.

---

## Structure

```
src/
  domain/                  pure logic, no React, unit-tested
    digits.ts              Bangla ↔ English digits, BDT formatting
    messageRules.ts        signal + channel tables (weights, patterns)
    analyzeMessage.ts      matching, scoring, highlight ranges
    messageSummary.ts      Bangla/English explanations built from signals
    permissions.ts         permission weights, review, unknown vs none-observed
    loanCost.ts            validation + the four formulas
    verdict.ts             combines the three checks, tracks missing information
    *.test.ts              50 tests
  content/                 demo message, scenario numbers, checklist hints
  components/              presentation only
  i18n.ts                  Bangla-first strings, English mirror
  App.tsx                  state wiring
  styles.css               one plain stylesheet, no CSS framework
```

## Privacy

Everything runs in the browser. There are **no accounts, no backend, no database, no cloud AI, no analytics, no trackers and no storage** — nothing the user types is saved, and it disappears when the tab closes. No permissions are requested and nothing is installed. The only network requests are the page's own assets and an optional Google Fonts stylesheet.

## Limits

This is guidance, not a legal verdict. It never names an app as illegal and only points at patterns of behaviour. Keyword rules are heuristics and need updating as wording changes; the code is written so `messageRules.ts` can be edited without touching the UI. The result reflects only what the user entered — a clean result is not a guarantee, and independent verification of the lender is always necessary.

Official contacts shown in the app (checked against `bb.org.bd` and `cid.gov.bd` before publishing): **999** emergency service, **16236** / `bb.cipc@bb.org.bd` Bangladesh Bank customer complaints (CIPC), **01320-010148** / `cyber@police.gov.bd` CID Cyber Police Centre.

## Not built yet

Share-to-check from SMS/WhatsApp, screenshot OCR, Bangla voice guidance, in-app search of Bangladesh Bank's licensed-lender list, and assisted use (a printed one-pager with a QR code for Union Digital Centres, MFS agent points and worker groups).
