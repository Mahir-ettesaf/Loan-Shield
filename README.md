# Loan Shield · লোন শিল্ড

**Check a loan offer before it becomes a trap.**
থামুন। যাচাই করুন। তারপর নিন।

People are offered "instant loans, no documents" by SMS, WhatsApp and Facebook ads, often as APKs passed around outside the Play Store. The money arrives fast and the terms do not: a "processing fee" is cut before disbursement, the repayment window can be seven days, and the app asks for contacts, SMS and photos — which is how a late payment turns into harassment of an entire phonebook. Loan Shield is used **before** borrowing, not after.

Free, no account, no install. Everything runs in the browser.

Built with Preact, TypeScript and Vite. Preact (not React) keeps the bundle at 79 kB / 31 kB gzipped and ships no third-party runtime strings.

### Design

Warm off-white page (`#F7F8F4`), white form surfaces, deep teal (`#0B4D43`) for brand and primary actions, near-black green (`#17312D`) headings and dark-slate (`#465652`) body text. Sections are separated by background changes — white checker, sky-blue permissions, lavender calculator — rather than nested boxes. The five “How it works” cards use mint, sky, lavender, periwinkle and peach. Strong warning colours are reserved for risk results and urgent help; there are no gold accents and no yellow text markers (matched words get a teal tint and underline instead).

Hind Siliguri (Bangla) and Inter (Latin) are **self-hosted** from `src/assets/fonts/` under the SIL Open Font License 1.1 — the licence texts sit beside the binaries, and the build ships no external font requests.

---

## Run it

```bash
npm ci
npm run dev        # http://localhost:5173
```

Tests and a production build:

```bash
npm test           # vitest, 63 tests
npm run build      # tsc -b && vite build → dist/
npm run preview    # serve the production build
```

`dist/` is a static bundle — three files, no server code. Put it on any static host (Netlify, Cloudflare Pages, GitHub Pages, an nginx directory). `vite.config.ts` sets `base: './'`, so a subfolder works too.

## Deploy

```bash
npm ci && npm test && npm run build
# upload dist/ as-is: index.html + assets/
```

Only `dist/` is needed; `node_modules`, `src/` and config files stay out of the published folder.

To preview a build over a temporary HTTPS link (for review, before a real host):

```bash
npx vite preview --port 4322 --strictPort
npx cloudflared tunnel --url http://localhost:4322
```

`vite preview` only accepts known `Host` headers, so `vite.config.ts` allows `.trycloudflare.com` for exactly this case. That setting has no effect on the static bundle.

---

## What it does

| Step | The visitor | The site |
| --- | --- | --- |
| 1. Message | Pastes a Bangla, English or Roman-Bangla offer (or ticks a manual checklist) | A short Bangla explanation that names the words that triggered it, with a traffic light |
| 2. Permissions | Marks each permission as *asks for it*, *not checked* or *none observed* | A score and why each permission matters |
| 3. Cost | Enters promised amount, upfront deduction, total repayment, days | Cash received, total cost, period cost %, simple annualised % |
| 4. Result | — | Lower Observed Risk / Caution / High-Risk Pattern, observed reasons, missing information, next steps |
| 5. Help | — | What to do when money is demanded through threats, with official contacts |

Steps 2 and 3 are optional. The message result appears directly under the message box — about 140 px below it on a phone — so it is visible without scrolling past the optional checks.

The message check is the main entry point and works **on its own** — no permissions, no loan amounts. An empty checker shows a neutral "এখনো যাচাই শুরু হয়নি" state, and every result states plainly that it reflects observed signals and cannot verify a lender.

The message result is a compact scan card: risk level, up to three observed reasons with the words that matched, and one next step. The longer explanation sits behind **“কেন এই ফলাফল? / Why this result?”**, and permissions plus the true-cost calculator are labelled optional follow-up checks.

### Two examples, deliberately different

**Try an example** fills two clearly labelled scenarios that must never be read as one transaction:

| | Label | Scenario |
| --- | --- | --- |
| Message | *Fictional message example* | An offer that asks for ৳750 as a **separate payment before disbursement** — shown to demonstrate the upfront-payment warning |
| Cost | *Cost example — fee deducted from loan* | ৳5,000 approved → ৳750 deducted → ৳4,250 received → ৳5,000 repaid after 7 days |

The cost example gives **৳750 total cost, 17.6% over seven days, about 920% simple annualised**. Both labels and the note explaining the difference appear in Bangla and English, and a regression test asserts the cost example raises no cash-first warning while the message example does.

### Rules, in the open

Message signals carry fixed weights, applied once each:

| Signal | Weight | Examples matched |
| --- | --- | --- |
| OTP / PIN request | 60 | `OTP`, `পিন কোড`, `pin dao` |
| Threats | 60 | `পরিবারকে জানানো`, `ছবি ছড়িয়ে`, `blackmail` |
| Money demanded upfront | 55 | `প্রসেসিং ফি`, `ফি আগে`, `processing fee`, `age fee din` |
| No documents / guaranteed approval | 26 | `কোনো ডকুমেন্ট`, `গ্যারান্টি`, `no documents`, `kono document` |
| Time pressure | 24 | `১০ মিনিটের মধ্যে`, `এখনই`, `last chance`, `ekhon` |
| A link | 8 | `https://…`, `t.me/…`, `bit.ly/…` |

**≥ 55 → High-Risk Pattern, ≥ 22 → Caution, below that → Lower Observed Risk.**

Five behaviours worth knowing:

- **The channel is context, not evidence.** SMS, WhatsApp, a Facebook ad or an unknown APK adds no points and never moves the verdict. A demand for upfront money or an OTP warns identically wherever it arrived; the channel is shown to the reader as background.
- **A link alone never establishes risk** — 8 points stays low inside a substantial, otherwise clean message. Nothing in this site ever opens, follows or fetches a URL found in pasted text.
- **Negation is respected.** "We will never ask for your PIN", "there is no guarantee", "কোনো গ্যারান্টি নেই" are not counted. Negation only reaches inside one clause, so "no documents!" in one sentence cannot cancel "processing fee" in the next. Phrases whose negation *is* the offer — "no documents", "ডকুমেন্ট ছাড়া" — still count.
- **A message shorter than 8 words is never called lower risk.**
- **Lower Observed Risk is never shown next to missing information** — any unchecked or unparseable step holds the overall result at Caution.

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
  domain/                  pure logic, no framework, unit-tested
    digits.ts              Bangla ↔ English digits, BDT formatting
    messageRules.ts        signal table, thresholds, negation tokens
    analyzeMessage.ts      matching, negation, scoring, highlight ranges
    messageSummary.ts      Bangla/English explanations built from signals
    permissions.ts         permission weights, review, unknown vs none-observed
    loanCost.ts            validation + the four formulas
    verdict.ts             combines the checks, tracks missing information
    *.test.ts              63 tests
  content/                 fictional demo message, scenario numbers, hints
  components/              presentation only (Preact + JSX, ~80 kB bundle)
  i18n.ts                  Bangla-first strings, English mirror
  App.tsx                  state wiring
  styles.css               one plain stylesheet, no CSS framework
```

## Privacy

Everything runs in the browser: **no accounts, no backend, no database, no cloud AI, no analytics, no trackers, no storage**. Nothing the visitor types is saved or transmitted; it disappears when the tab closes. No permissions are requested and nothing is installed.

There are **no third-party requests at all** — no web fonts, no CDNs, no analytics. Typography uses locally installed faces (Noto Sans Bengali on Android, Nirmala UI on Windows, Bangla Sangam MN on Apple) with a generic fallback.

## Limits

This is guidance, not a legal verdict. It never names an app as illegal and only points at patterns of behaviour. Keyword rules are heuristics and need updating as wording changes; `messageRules.ts` can be edited without touching the UI. A clean result is not a guarantee, and independent verification of the lender is always necessary.

Official contacts and links shown in the app, checked against `bb.org.bd` and `cid.gov.bd` in December 2026: **999** emergency service, **16236** / `bb.cipc@bb.org.bd` Bangladesh Bank customer complaints (CIPC), **01320-010148** / `cyber@police.gov.bd` CID Cyber Police Centre, plus Bangladesh Bank's licensed-lender pages for banks/finance companies and MFS providers.

## Credits

Built by Team Sotorko. The public site intentionally carries no personal names, affiliations or team section — it is a public-service tool, not a portfolio piece.
