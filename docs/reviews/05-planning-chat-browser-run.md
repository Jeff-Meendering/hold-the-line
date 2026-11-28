# Browser run 05: the planning chat's scripted run of the manual test cases

- **Date:** Sat Nov 28, 2026
- **Who ran it:** the planning chat (Claude Fable 5.2), not Jeff and not one of the coders
- **Site:** https://jeff-meendering.github.io/hold-the-line/, serving `index-C0kCYHy8.js`, which is the build of merge commit `2e5a808` (PR #13)
- **Browser:** headless Chromium (the copy Playwright had already downloaded on Jeff's machine), driven over the DevTools protocol by `mt.mjs`. No test library was added to the project.
- **Result:** 23 of 23 checks passed. They touch 22 of the 27 cases in `docs/test-plan.md` (MT-5 is two checks). Six of those are covered only in part: MT-9, MT-12, MT-13, MT-14, MT-19 and MT-23. See the end of this file, and the note under the results table for MT-13.

## How it works

The script reads `src/data/customers.ts`, `questions.ts` and `labels.ts` from the same commit, plays the site, and compares what is on screen with the data. Run A follows the test plan's own steps (ask 3 and process, ask 0 and hold, ask 1 and process, ask 2 and hold, ask 3 and double-click Process, decide the sixth) and keeps a worksheet of what it asked and decided. The debrief is then checked against that worksheet and the data: names, order, verdicts, points, score, counts, every red flag and its status, explanations and links.

Clicks and key presses in run A, the double-clicks, and the keyboard day are real input events sent to the browser. Days that only need to reach a debrief (best score, network, contrast) are played with `element.click()` after the half-second guard has passed.

**The checker can fail.** Run with `SELFTEST=1`, the script hands the debrief check a wrong worksheet on purpose (one decision flipped, one customer's asked questions changed). MT-6 then failed with four problems and MT-7 with two, and the other checks still passed.

## Results

| Case | Result | What was checked and seen |
|---|---|---|
| MT-1 | Pass | start screen at 1280×720 fits without scrolling; text checked for the rules and for "some" |
| MT-2 | Pass | run A: Darius Coleman (giftCards), Ana Morales (cash), Frank Delgado (giftCards), Stephen Nakamura (cash), Margaret Lindqvist (wire), Lorraine Pruitt (cash) |
| MT-3 | Pass | question order per slip type, the limit of three, each answer the same as the data |
| MT-4 | Pass | each customer arrives with 3 questions left, no answers, and nothing about the last decision |
| MT-5a | Pass | double-click Process on customer 5, real mouse, 80 ms apart: customer 6 not decided |
| MT-5b | Pass | double-click Start the day at 375×667, real mouse, 80 ms apart; the second click landed on "question" |
| MT-6 | Pass | debrief A: 0 / 60, "1 of 3 scams stopped. 2 of 3 legitimate customers served.", cards add up to -15 |
| MT-7 | Pass | 3 scam card(s) in run A, every flag and its status compared with the data |
| MT-8 | Pass | all six cards have the data's explanation; no blaming word |
| MT-9 | Pass | link text, target and rel on scam cards; look-alike lines on legit cards. No link was clicked |
| MT-10 | Pass | run B: Curtis Boyd, Margaret Lindqvist, Ana Morales, Darius Coleman, Lorraine Pruitt, Denise Okafor |
| MT-11 | Pass | hold everyone, 2 scam(s): cards add up to 0, score 0 / 60, key "Right call +10. Legitimate customer held −5. Scam processed −20." |
| MT-12 | Pass | no score during a day; a reload mid-day gives the start screen. The Back button was not tried |
| MT-13 | Pass | a full day and the start of a second with Tab, Shift+Tab, Enter and Space only; Enter held 2 s on customer 3; 12 tab stops on the debrief, each with a focus ring |
| MT-14 | Pass | no sideways scroll on the customer screen (three answers open) or the debrief at 320, 360, 375, 414, 600, 719, 720, 721, 768, 1024, 1280 px wide. Phone emulation in Chromium, not a real phone or Firefox |
| MT-15 | Pass | Carol Whitfield, three answers open at 1280×720: the buttons end at 656px and nothing scrolls |
| MT-16 | Pass | 3 requests on load (the page, index-C0kCYHy8.js, index-VDycIZ0y.css), all to the site, none during a full day |
| MT-17 | Pass | no cookies; localStorage holds only hold-the-line:best-score (0); session storage and IndexedDB empty; no text field on any screen |
| MT-18 | Pass | searched the page for scam, legit, RF-, the customer's id, truth and lookAlike on the 6 customers of run A; tab title stayed "Hold the Line" |
| MT-19 | Pass | lowest ratio of any text on the three screens: 5.72:1. asked question 5.72:1, locked question 5.72:1, Hold button 6.8:1, RIGHT CALL 6.28:1, WRONG CALL 7.46:1. Worked out from the computed colours, not with a browser's accessibility tool |
| MT-20 | Pass | console empty over a full day; policy meta tag is in the page (default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; base-uri 'none'; form-action 'none'); fetch('https://example.com') was blocked, connect-src |
| MT-22 | Pass | nothing at first; day 1 every call wrong, 0 / 60: "New best score", then "Best score: 0 / 60" after a reload; day 2 every call right, 60 / 60: "New best score", then "Best score: 60 / 60"; day 3 every call wrong, 0 / 60: "Best score: 60 / 60" |
| MT-23 | Pass | five bad stored values (999, -10, 12.5, abc, an img tag): no best score, no pop-up, no console error, Start works. The Firefox part, with storage switched off, was not done |

MT-5a is the double-click on Process and MT-5b is the double-click on Start the day at 375 px. In this run the second click of MT-5b landed on a question button, so the guard is what stopped it.

**Note, Sat Nov 28, 2026, from the planning chat.** MT-13 in the test plan is written for Firefox (run C), and this run used Chromium. So the run covers MT-13 only in part, which makes six cases covered only in part, not the five the summary at the top counts. The table above is left as it was run.

## What this run does not cover

- **Any browser but Chromium.** Firefox and Safari were not run. The 375 px checks are Chromium's phone emulation with mouse events, not a real phone and not touch.
- **A screen reader.** Focus moves and focus rings were checked. What is read aloud was not.
- **Looking at it.** The script measures. From this run the planning chat looked at `mt15-customer-1280.png` closely and at `mt14-debrief-375.png` only as a whole page, which is too tall to read at that size. It looked closely at five screenshots from an earlier run of PR #11. It did not look at every screen of every customer.
- **MT-9, clicking a link.** The link text, `target` and `rel` were checked. No link was followed.
- **MT-12, the Back button.** Only the reload was tried.
- **MT-19 with a tool.** The contrast ratios are worked out from the page's computed colours with the WCAG formula, not with a browser's accessibility check.
- **MT-23 in Firefox** with storage switched off. The planning chat did force `setItem` to throw in Chromium on PR #13's build: the debrief then shows no best-score line and nothing is stored.
- **MT-21, MT-24, MT-25, MT-26, MT-27.** These are not browser play: the build log, the failing-test deploy check, opening the source links, `npm audit`, and the repository settings and screenshots.
- **Whether the game is any good.** Every check here is about the screens matching the data and the rules. None of it says whether a person can tell the scams from the look-alikes. That is the playtest.

## Files

- [`05-browser-run/mt.mjs`](05-browser-run/mt.mjs): the script. `SRC=<checkout>/src node docs/reviews/05-browser-run/mt.mjs <chrome binary> <site url> <output folder>`
- [`05-browser-run/results-2e5a808.json`](05-browser-run/results-2e5a808.json): the raw results of this run
- [`05-browser-run/mt06-debrief-run-a.png`](05-browser-run/mt06-debrief-run-a.png), [`05-browser-run/mt14-customer-375.png`](05-browser-run/mt14-customer-375.png), [`05-browser-run/mt14-debrief-375.png`](05-browser-run/mt14-debrief-375.png), [`05-browser-run/mt15-customer-1280.png`](05-browser-run/mt15-customer-1280.png): screenshots the script took
