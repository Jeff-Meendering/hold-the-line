# Planning chat checks, Sat Nov 28, 2026 (evening), on main 5c3c58d

All run by the planning chat (Claude Opus 5.5). Nothing in the repo was changed.

## mt.mjs (MT-1 to MT-23 that a script can run)
23 of 23 passed against https://jeff-meendering.github.io/hold-the-line/ serving index-CWCMuv-8.js.
Raw results: results-5c3c58d.json. Same caveats as the first run: Chromium only, phone sizes emulated.

## npm audit (MT-26)
npm 11.20.0 on main's lockfile: found 0 vulnerabilities. `npm audit signatures`: 22 packages with verified attestations.

## MT-25: every source URL
13 distinct URLs in src/data/customers.ts.
- The 9 FTC URLs (consumer.ftc.gov and www.ftc.gov) return 404 to curl and to headless Chromium, and so does
  the consumer.ftc.gov home page: the site's CDN (AkamaiGHost) blocks automated clients. Opened instead in
  T3 Code's built-in browser (Chromium). Each loaded its own article; page titles:
  - avoiding-and-reporting-gift-card-scams: "Avoiding and Reporting Gift Card Scams"
  - how-avoid-government-impersonation-scam: "How To Avoid a Government Impersonation Scam"
  - what-know-about-romance-scams: "What To Know About Romance Scams"
  - 2021/04/dont-open-your-door-grandparent-scams: "Don't open your door to grandparent scams"
  - 2024/03/did-someone-send-you-bitcoin-atm-its-scam: "Did someone send you to a Bitcoin ATM? It's a scam"
  - 2024/03/sure-ways-spot-scammer: "Sure ways to spot a scammer"
  - 2024/03/will-your-bank-or-investment-fund-stop-transfer-scammer-probably-not: "Will your bank or investment fund stop a transfer to a scammer? Probably not"
  - 2024/09/did-you-get-call-or-email-saying-you-missed-jury-duty-need-pay-its-scam: REDIRECTS to
    .../missed-jury-duty-and-need-pay-its-scam, "Did you get a call or email saying you missed jury duty and need to pay? It's a scam"
  - www.ftc.gov .../data-spotlight/2024/09/bitcoin-atms-payment-portal-scammers: "Bitcoin ATMs: A payment portal for scammers"
- www.cftc.gov .../ATM.html: 200, "Pause Before You Pay: Unusual Money Transfer Instructions May Signal Fraud"
- www.ic3.gov/PSA/2021/PSA210729: 200, "FBI Warns of a Grandparent Fraud Scheme Using Couriers"
- FinCEN advisory PDF (2022-06-15): 200, first page "FIN-2022-A002 June 15, 2022 Advisory on Elder Financial Exploitation"
- FinCEN FTA PDF: 200, "Elder Financial Exploitation: Threat Pattern & Trend Information, June 2022 to June 2023"
Result: all 13 load the page they are meant to. One (jury duty) reaches it through a redirect.

## MT-27, the screenshot half
Every PNG in screenshots/ (124) and docs/reviews/05-browser-run/ (4) was looked at by four planning-chat
subagents (Claude Sonnet 5.5); 41 had to be re-run after an image limit, and every file was viewed in the end.
- No token, password, API key or pairing code value; no personal email address; no notification pop-up;
  no sidebar listing other threads.
- One email address: Jeff's GitHub no-reply address, legible in 01-planning/04-opus-repo-setup-p1.png and
  tiny in the thumbnails in 01-planning/02, 03 and 05. The same address is the author on 333 commits, so it is
  already public.
- Every capture of the planning chat shows its stop button, because the chat captured its own thread while it
  was running. A few also end mid-reply (README section 4 names them).
- Usage-limit notices in 05-testing/08-* (Gemini) and 06-documentation/02-readme-prompt1-p2 (Claude) are part of the threads.

## Blind AI playtest (NOT the playtest in test-plan section 7)
A fresh Claude Opus 5.5 subagent with no access to the repo, told not to read files or page source,
played one day at 1366x768 in T3 Code's browser. 60/60, about 2 minutes, 17 questions.
Findings:
- Lorraine (c01): asked "How did this come up?" first, the answer "It quit on Monday night." has no referent.
- Curtis: the debrief says he was meeting the seller "to collect the title"; no answer mentions a title.
- The question about being told what to say asks two things at once (told what to say / keep it quiet).
- Curtis's "What explains it" credits only "What's the money for?", not the mechanic answer that reassured the player.
- The debrief is long (about five screens). Nothing broken or cut off.
- The browser had a stored best score (30/60) from the planning chat's earlier day.
