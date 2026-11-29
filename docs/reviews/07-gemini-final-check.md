# Review 07: Gemini final check (after PR #18 and PR #19)

- **Date:** Sat Nov 28, 2026
- **Commit reviewed:** `5e8a37f` (`main`, after PR #18 `docs/gemini-final-review-fixes` and PR #19 `docs/last-cleanup`)
- **Reviewer:** Gemini 4 Neon (independent review; Claude Opus 5.5 wrote PR #18 and PR #19 and the Opus planning chat triaged Review 06, so neither fix PR had been checked by a different model)
- **Scope reviewed:**
  1. `README.md` (intro and sections 1–4 and 6; section 5 was left unjudged as Jeff's own opinion), checking every claim and all 155 relative links/anchors against the repository, cross-checking section 4 against `docs/ai-log.md` and `docs/reviews/01`–`06`, and verifying PR #18 and PR #19's fixes to Review 06.
  2. `docs/reviews/04-gemini-code-review.md` triage: checking every fix on `main`, running 28 deliberate rule breaks across `src/` against `npm test` (plus renaming `src/data/` against `src/rules.test.ts` and testing the `DebriefScreen.tsx` component-test caveat), undoing every break cleanly, and evaluating every skipped/deferred triage reason.
  3. `src/data/customers.ts` (and `src/data/questions.ts`): re-checking all rewrites since `docs/reviews/03-gemini-content-review.md`, including PR #13's Darius (`c02`) and Ana (`c05`) edits and PR #16's Carol (`c03`) explanation edit.

Overall, **PR #18 and PR #19 resolved all high-severity defects from Review 06**: `README.md` now accurately records the independent Gemini re-checks (Review 04 and Review 06), who wrote which code/tests/content, what ChatGPT sources were and were not verified, the corrected Review 02 quote summary, the placeholder prompt attribution, the CFTC bank-impersonation citation, the MT-26/MT-27 status, and the SDLC rows for earlier PRs. Every relative link and heading anchor across all 16 Markdown files in the repo resolves cleanly (455/455 relative links, including all 155 in `README.md`). All **code, tests, and customer content** remain solid (`src/` did not change between `6824997` and `5e8a37f`; 29 of 29 deliberate rule/file breaks failed tests and were restored; `npm test` passes 11 files / 165 tests and `npm run build` passes at 80.73 kB gzipped).

The remaining issues are **medium- and low-severity documentation drift**—mostly places where PR #18 and PR #19 updated one file or section while leaving another section of `README.md` or a supporting doc behind. Findings are ordered worst first.

---

## Findings

### 1. `README.md` sections 3 and 6 omit Review 06, PR #18, PR #19, and entry 22 from their main tables
- **Severity:** medium
- **Files and lines:**
  - `README.md:85, 87` vs `README.md:146, 228` and `docs/reviews/06-gemini-final-review.md`
  - `README.md:201-218` vs `docs/reviews/06-gemini-final-review.md` and `docs/reviews/05-browser-run/final-app.mjs`
  - `README.md:229` vs `docs/ai-log.md:2023-2208` and git merge history (`PR #18`, `PR #19`)
- **Why it matters:** Sections 4 and 6 already cite `review 06`, `PR #17`, and entries `20`–`21`, so leaving Review 06 and the last two PRs out of the main inventory tables creates internal contradictions inside `README.md` itself:
  1. **Gemini 4 Neon row (`README.md:87`):** Lists only `"content review (review 03) and code review (review 04)"`, omitting **`review 06`** (`docs/reviews/06-gemini-final-review.md`, entry 20, PR #17) even though `README.md:146` and `README.md:228` both cite it.
  2. **Planning chat row (`README.md:85`):** Still says `"Triaged both Gemini reviews"` (it triaged all **three**, including Review 06 in `docs/reviews/06-gemini-final-review.md:182-198` and `screenshots/05-testing/07-planning-chat-final-review-triage-p1.png`), lists Opus copying its files in only for entries `11, 17, 18` (omitting entries `19` and `22`), and still omits the three Nov 28 checks recorded in `docs/test-plan.md:273-282` (`npm audit` for MT-26, `gh api` repo settings read for MT-27, and playing a live day in T3 Code's browser—which directly prompted Carol's explanation change in PR #16). It also notes checking PR #14 and PR #16 after merge without noting that PR #18 and PR #19 have no recorded planning-chat review (`docs/ai-log.md:2189`).
  3. **Documents table (`README.md:201-218`):** Lists `reviews/01` through `05` (`L212-216`) and omits `docs/reviews/06-gemini-final-review.md` completely (also flagged by Opus in `docs/ai-log.md:2202`). In addition, `README.md:217` describes `docs/reviews/05-browser-run/` as `"That run's script, raw results, and screenshots"`, omitting `final-app.mjs` added there in PR #19 (`2b7fdf0`).
  4. **SDLC Documentation row (`README.md:229`):** Lists `"AI log entries 11, 17 to 19, and 21, and PRs #8, #9, and #14 to #16"`, omitting **PR #18** (which corresponds to entry 21), **entry 22**, and **PR #19** (`docs/last-cleanup`). (Minor related table gaps: the Design row at `README.md:226` omits PRs `#1` and `#2`, unlike rows 4–6, and the Testing screenshot column at `README.md:228` omits `06-documentation/07`–`11`, which show MT-26/MT-27 and Review 06's prompt draft.)

### 2. `README.md` section 4 has a stale entry count (`1 to 21`), an incomplete same-model review note, and two remaining overstated prompting claims
- **Severity:** medium
- **Files and lines:**
  - `README.md:145` vs `docs/ai-log.md:2110-2208`
  - `README.md:146` vs `docs/reviews/06-gemini-final-review.md:200`, `docs/ai-log.md:2023-2208`
  - `README.md:154` vs `docs/ai-log.md:299, 520, 614`
  - `README.md:158` vs `docs/ai-log.md:1172-1180, 1277`
- **Why it matters:**
  1. **Stale entry count (`README.md:145`):** Claims `"Every entry in the log, 1 to 21, is dated Nov 27 or 28"`. `docs/ai-log.md` now has **22** entries on `main` (entry 22 was added in PR #19, also dated Nov 28; noted as unfixed in `docs/ai-log.md:2199`).
  2. **Incomplete same-model review note (`README.md:146`):** Says Gemini `"re-checked the rewritten customers in review 04, and the code fixes in review 06"`. That understates what Review 06 audited (the README and Carol's edit as well as the code fixes) and omits that the two subsequent fix PRs (**PR #18** and **PR #19**, entries 21–22) were again drafted by Opus and triaged by the Opus planning chat, leaving `docs/reviews/06-gemini-final-review.md:200` stating `"The fixes have not been back to Gemini"` until this Review 07.
  3. **`"not into the text"` (`README.md:154`):** Carried over from Review 06 finding 5 item 7 (left unchanged in PR #18 and PR #19). Claims `"Choices the AI made for me went at the end with a recommendation, not into the text (entry 5, entry 6). This became D1 to D34."` In entry 5 (`docs/ai-log.md:299`), decisions were tagged inline (`[D1]`–`[D10]`) as well as listed at the end; in entry 7 (`docs/ai-log.md:520`), D19–D20 were drawn into wireframes as settled; and in entry 8 (`docs/ai-log.md:614`), D22–D34 were written into requirement tables and manual test cases as Proposed.
  4. **`"Numbered fix lists, each with its reason"` (`README.md:158`):** Also carried over unchanged from Review 06 finding 5 item 7. Fits `entry 3`, not `entry 13`, whose prompt (`docs/ai-log.md:1172-1180`) used bullets referencing Gemini's finding numbers and omitted reasons for findings 4 and 9 (`docs/ai-log.md:1277`, later supplied in the follow-up).

### 3. Stale claims and cross-file contradictions in supporting docs (`security.md`, `plan.md`, `review 01`, `review 06`, and `ai-log.md`)
- **Severity:** medium
- **Files and lines:**
  - `docs/security.md:3, 146` vs `docs/ai-log.md:726-733`, `docs/test-plan.md:276-278`
  - `docs/plan.md:80, 89` vs `README.md:85`, `docs/ai-log.md:2189`
  - `docs/reviews/06-gemini-final-review.md:192, 194, 195` vs PR #19 (`15b54b5`, `8b3ff3c`, `b30c372`, `2cddbdf`)
  - `docs/reviews/01-gift-card-check.md:19, 25, 31` & `docs/ai-log.md:253` vs `docs/plan.md:19`
  - `docs/ai-log.md:739` vs `docs/ai-log.md:718`, `README.md:102`
  - `docs/ai-log.md:2004, 2012, 2116-2117`
- **Why it matters:** An evaluator cross-checking `README.md` against the supporting documents hits six concrete inconsistencies:
  1. **`docs/security.md:3, 146` (new catch, not in Review 06):** Line 3 begins with **`Version 3, Sat Nov 28, 2026`** even though the same paragraph describes **`Version 4`** (from PR #13), and still says **`Nothing is implemented yet.`** Line 146 likewise still says **`As of this version none has been changed.`**—directly contradicting entry 9 (`docs/ai-log.md:726-733`, where all four repository settings were applied) and MT-27 (`docs/test-plan.md:276-278`).
  2. **`docs/plan.md:80, 89`:** Still says the planning chat `"reviews what all the other tools produce"` (`L80`) and `"reviews what every other tool produces"` (`L89`), contradicting `README.md:85` (`"at most steps"`, PR #14 and PR #16 checked only after merge, PR #18/#19 not shown reviewed).
  3. **`docs/reviews/06-gemini-final-review.md:192, 194, 195`:** Triage rows 3, 5, and 6 still say that MT-26/MT-27 cells, `"Empty until the tests are run"`, Darius in entry 16, the Node copy count / SHA lookup, `"Reviewed what every other tool produced"`, and `plan.md` section 2 `"are unchanged"`—most of which PR #19 then changed (also noted in `docs/ai-log.md:2200`).
  4. **`docs/reviews/01-gift-card-check.md:31` and `docs/ai-log.md:253`:** Still state that store gift cards, gold, and crypto ATMs are `"what the FTC and FBI document"`, contradicting `docs/plan.md:19` (fixed in PR #19 to note that the two FBI items remain unverified) and `docs/reviews/01-gift-card-check.md:21-22` (`Not verified yet`). Separately, `docs/reviews/01-gift-card-check.md:19` marks the FinCEN case study `"Misleading"` while `L25` marks `"The FinCEN case study page"` `"Not verified yet"`—coherent only if the reader realizes the planning chat judged ChatGPT's pasted quote without verifying the underlying page.
  5. **`docs/ai-log.md:739`:** Entry 9's `"What worked"` still says Opus avoided `"installing a second copy"` of Node, contradicting `docs/ai-log.md:718` and `README.md:102` (it was a third copy; noted in `docs/ai-log.md:2197`).
  6. **Open `TODO`s in `docs/ai-log.md:2004, 2012, 2116-2117`:** Entry 20 still has two `TODO: my own view.` lines (all other entries 5–19 and 21–22 say `"I did not write a view for each step. My overall view is in README section 5."`), and entry 22 (`L2116-2117`) still has two screenshot TODOs (in addition to entries 4, 12, and 13).

### 4. `README.md` section 4 still omits notable failures (and deferred successes) recorded in the AI log and reviews
- **Severity:** low
- **Files and lines:** `README.md:98-141` vs `docs/ai-log.md`, `docs/reviews/01-gift-card-check.md`, `docs/reviews/02-chatgpt-scam-fact-check.md`, `docs/reviews/04-gemini-code-review.md`, `screenshots/05-testing/07-planning-chat-final-review-triage-p2.png`
- **Why it matters:** PR #18 added two strong failures (ChatGPT's FinCEN case-study misuse and Opus's `git checkout` on untracked `bestScore.ts`), and Review 06's triage explicitly skipped extra successes because `"section 4 is long enough"`. A few instructive failures remain omitted:
  - **Planning chat's own quote-count error in Review 02 (`docs/reviews/02-chatgpt-scam-fact-check.md:166`, `docs/ai-log.md:2041`):** The planning chat miscounted its own table (`"19 quotes were checked: 17 are exact, 2 are not real"` when the table held 27 checked quotes plus 1 unchecked), and only Gemini caught it in Review 06. That belongs right under *"The planning chat's own failures"* (`README.md:131-136`).
  - **Three unreplaced mid-reply/mid-task screenshots and delegated SEC-20 inspection:** `README.md:135` cites only the replaced entry-10 screenshot, whereas three captures still committed in `screenshots/` end mid-reply or mid-task (`04-implementation/09-planning-chat-screenshot-capture-p1.png`, `05-testing/04-planning-chat-fix-round-review-p1.png`, and newly committed `05-testing/07-planning-chat-final-review-triage-p2.png`, which ends with `"Capture final round screenshots — Running 3m 38s — Waiting on a subagent"`). Also, entry 11 delegated SEC-20 privacy checks of 56 of 58 images to subagents and initially committed two duplicates and one wrong capture (`docs/ai-log.md:952, 961-962, 978`).
  - **Other documented failures still omitted:** ChatGPT's remaining non-quote errors (omitting the counterfeit-check caveat in Review 01 `L20`; making an unquoted FTC claim and falsely reporting no source for gift-card back photos when the game's own FTC page had one in Review 02 `L185-188`); Fable missing two March 7, 2024 FTC alerts while finding a third from the same day (`docs/ai-log.md:308`) and reading FTC pages only via 125-character subagent excerpts (`docs/ai-log.md:1072, 1125`); `pkill -f` killing Opus's own shell twice (`docs/ai-log.md:751, 1413`); and Review 03's rewrite introducing new friction in Darius and Ana (`docs/reviews/04-gemini-code-review.md:44-45`).
  - **Deferred successes (already triaged out for length in Review 06):** Automated pre-commit doc verification (`tsc --strict` on `design.md`, `mermaid-cli` catching unreadable crossing arrows, width-checked wireframe scripts, automated link/anchor checks), using `import.meta.glob` to stay at 8 packages without `@types/node` plus headless CSP verification (`docs/ai-log.md:741-742`), and Opus's pre-commit self-audit catching five overstated claims in its own README draft (`docs/ai-log.md:1812, 1818`).

### 5. Minor precision notes in `README.md` sections 1–3
- **Severity:** low
- **Files and lines:** `README.md:13, 19, 69, 86`
- **Why it matters:** Small imprecisions that do not mislead an evaluator on the big picture, but are slightly narrower or looser than the files they describe:
  - `README.md:13`: `"coached over the phone"` narrows Carol (`c03`), whose scammer groomed her via `"messages and phone calls"` over months (`src/data/customers.ts:96, 101`).
  - `README.md:19`: Links `requirements.md#6-day-draw-rules-d3` after `"and the player is not told how many"`; hiding the scam count is specified in `AC-1.3` / `FR-1` (`docs/requirements.md:20, 66`), not section 6.
  - `README.md:69`: Summarizes `src/ui/ and App.tsx` as `"The three screens and the slip"`, omitting `main.tsx` and the four `src/ui/` helper modules (`bestScore.ts`, `format.ts`, `customerView.ts`, `useHeadingFocus.ts`) documented in `docs/architecture.md:122-130`.
  - `README.md:86`: Says `"The exceptions are customers.ts, labels.ts, and data.test.ts, which Fable wrote"`. Strictly, Opus created the first `labels.ts` in entry 10 (`ca09f3f`) and added `SLIP_TITLES` to `labels.ts` plus an extra check in `data.test.ts` in entry 14 (`ca0ee74`), while Fable rewrote the 17 red-flag labels in entry 12 (`4d5c66c`), wrote `customers.ts` and `data.test.ts` in entry 12, and edited `questions.ts` and `src/game/types.ts` in entry 13 (`f765397`, `12ee3f1`).

### 6. Minor testing and triage caveats on Review 04 fixes (all 29 deliberate code/file breaks caught; `DebriefScreen.tsx` wiring not unit-tested)
- **Severity:** low
- **Files and lines:** `src/ui/DebriefScreen.tsx:82-93`, `src/game/draw.test.ts:48-51`, `docs/reviews/04-gemini-code-review.md:167-169`, `docs/test-plan.md:180`
- **Why it matters:** Nothing in `src/` changed between `6824997` and `5e8a37f`. Every fixed rule from Review 04 holds up under deliberate mutation testing on `5e8a37f` (full table in Part 2 below). Two caveats remain worth keeping visible:
  - **Finding 2 (`src/ui/DebriefScreen.tsx:89`):** Deliberately replacing `setSaved(saveBestScore(save))` with `setSaved(true)` **survives `npm test` (165 passed)** because D16 omits React component tests. The helper functions in `src/ui/bestScore.ts` are tightly unit-tested, while the component wiring rests on code inspection and the planning chat's Chromium `setItem`-throw check (`docs/reviews/05-planning-chat-browser-run.md:57`).
  - **Finding 6 (`src/game/draw.test.ts:48-51`):** `"draws every customer in the pool at least once"` was left as-is (explicitly skipped in Review 06 triage), whereas scam-count distribution, per-position scam share (285–385), unique days (>= 990), `rng() === 1`, and upper length mismatch in `scoring`/`debrief` are all strongly tested.
  - **Skipped triage reasons (Findings 3, 4, 5, 8):** All hold up on `main`, with the same small footnotes as Review 06 (`docs/security.md:122` checks `index.html` only for `https?://`, not inline `<script>`, which CSP/MT-20 covers; `MT-17` checks only text fields, not `location`/`referrer`/`postMessage`, which Review 04 checked; Frank's sole business account is realistic BEC for first-time players though a replay tell).

### 7. Minor wording notes on `src/data/customers.ts` after PR #13 and PR #16 (all rewrites hold up)
- **Severity:** low
- **Files and lines:** `src/data/customers.ts:59-60` (`c02` Darius), `src/data/customers.ts:95-101` (`c03` Carol), `src/data/customers.ts:157, 163, 165, 169` (`c05` Ana)
- **Why it matters:** `src/data/customers.ts` is unchanged since PR #16 (`159f9de`), passes `src/data/data.test.ts` (3/3 tests), keeps every explanation to two sentences (AC-6.4: 163–262 chars), avoids victim-blaming (NFR-11), and contains no real personal/scammer details (SEC-21):
  - **Carol (`c03`, `src/data/customers.ts:100-101`, PR #16 `159f9de`):** Adding `"and the only number she had for him was one he gave her"` closes the debrief gap for players who asked `purpose`, `verified`, and `told`. Minor UX note: because `verified` is not a flagged answer, the debrief card never prints Carol's `verified` Q&A, so a player who did *not* ask `verified` sees that clause without seeing the matching quote (still clear in context). At 262 characters, it is the longest explanation in the pool and has not been checked visually in a browser (`docs/ai-log.md:1958`).
  - **Darius (`c02`, `src/data/customers.ts:59-60`, PR #13 `f7046aa`):** `"right away"` cleanly fixes the `"in the next hour"` vs `"tonight"` timing clash with no new issues.
  - **Ana (`c05`, `src/data/customers.ts:157, 163, 165, 169`, PR #13 `17b61e4`):** `"not to use my card"` fixes the frozen-account contradiction while slightly softening the RF-7 look-alike alarm in `origin` and leaving a mild realism gap with `slip.accountNote` (`L157`, no freeze note) vs `next`/`explanation` (new account, frozen online banking). Triaged as accepted-as-is in Review 06.

---

## Part 1 summary: `README.md` link and claim check (on `5e8a37f`)

A script checked all **159 links** in `README.md` (155 relative links/anchors + 4 external URLs) and all **455 relative links/anchors** across all 16 Markdown files in the repo: **0 broken paths or anchors**. All 4 embedded screenshots in `README.md:33, 37` plus the linked planning-chat screenshots (`01-planning/08-p1`, `06-documentation/03-p1`, `06-documentation/10-p1`, and `05-testing/07-p2`) were visually inspected.

| README section | Status on `5e8a37f` | Notes & remaining issues |
|---|---|---|
| Intro (`L1-8`) | **Supported** | Matches `01-planning/08-planning-chat-full-revision-prompt-p1.png` (`"Just give me whatever"` / `"I made the open calls myself"`) and `docs/plan.md:84, 98` (aligned in PR #18). |
| Section 1 (`L9-56`) | **Supported (2 minor precision notes)** | Features, scoring, Node `26.13.1`, commands, `11 test files and 165 tests`, and embedded screenshots all match `main`. Minor: `"coached over the phone"` (`L13`) and `"not told how many"` linked to section 6 instead of AC-1.3/FR-1 (`L19`) (Finding 5). |
| Section 2 (`L57-79`) | **Supported (1 minor omission)** | Stack versions, 8 packages, strict TS, 3 layers, T3/T5/T6, D16/D28, and workflow match `package.json`, `tsconfig.json`, `vite.config.ts`, `src/`, and `.github/workflows/deploy.yml`. Minor: `L69` omits `main.tsx` and the four `src/ui/` helper modules (Finding 5). |
| Section 3 (`L80-93`) | **Review 06 findings fixed; 2 stale rows + omissions** | Opus/Fable split (`L84, L86`) and ChatGPT verification (`L88`) are fixed (minor precision note on `labels.ts` at `L86`). However, Gemini's row (`L87`) still omits `review 06`, and the planning chat's row (`L85`) still says `"both Gemini reviews"`, omits entries `19` and `22` for copied files, omits `npm audit`/settings/live day, and does not mention PR #18/#19 (Finding 1). |
| Section 4 (`L94-177`) | **Review 06 high/medium errors fixed; 1 stale count + 3 minor/medium items** | Draft note (`L96`), Node third-copy & SHA lookup (`L102`), Review 02 quote summary (`L113`), FinCEN & `bestScore.ts` failures (`L114, L124`), placeholder prompt (`L140`), Gemini re-checks (`L146`), prompting entries (`L164-165`), CFTC bank-impersonation (`L175`), and MT-26/MT-27 status (`L176`) are all fixed. Remaining: stale `"1 to 21"` (`L145`), incomplete same-model note omitting PR #18/#19 (`L146`), overstated `"not into the text"` (`L154`) and `"Numbered fix lists, each with its reason"` (`L158`) (Finding 2), plus omitted planning-chat quote-count error and unreplaced mid-reply screenshots (Finding 4). |
| Section 5 (`L179-196`) | **Not judged** | Jeff's own reflection, left unjudged per the prompt. |
| Section 6 (`L197-229`) | **Earlier SDLC misclassifications fixed; missing Review 06, PR #18, PR #19, entry 22** | Implementation and Testing PR/entry classifications (`L227-228`) are fixed. Remaining: Documents table (`L201-218`) omits `docs/reviews/06-gemini-final-review.md` and `final-app.mjs` inside `05-browser-run/`; SDLC Documentation row (`L229`) omits PR #18, entry 22, and PR #19 (Finding 1). |

---

## Part 2 summary: Review 04 triage and mutation-test verification (on `5e8a37f`)

Every fixed code/test rule in `docs/reviews/04-gemini-code-review.md#triage` was broken on `main` (`5e8a37f`), run against `npm test` (plus `npx vitest run src/rules.test.ts` for renaming `src/data/`), verified to fail, and restored cleanly (`git status` clean, `npm test` back to 11 files / 165 passed).

| Review 04 # | Triage outcome | Verified on `5e8a37f`? | Deliberate break(s) run & failing test(s) | Evaluation of non-fixed triage reason |
|---|---|---|---|---|
| 1 (`validate.test.ts`: V2, V6, V11, V15) | Accepted | **Yes, fixed** | All 8 breaks failed `src/game/validate.test.ts`: V2 `!==` → `<` (`V2: a set of 6`); V6 `cardCount >= 0`, drop `cardCount > 0`, `valuePerCard >= 0`, drop `valuePerCard > 0` (`V6: a gift card count or value per card of 0 or below`); V11 delete scam check (`V11: a transaction type with no scam customer`); V15 drop `shownIn === 'told'` (`V15: RF-6 and RF-17 behind a question other than told do not count`) and drop `ADMISSION_FLAGS` (`V15: flags other than RF-6 and RF-17 behind told do not count`). | N/A (all fixed). |
| 2 (`bestScore` silent `setItem` failure) | Accepted | **Yes, fixed** (helpers unit-tested; see Finding 6 on `DebriefScreen.tsx:89`) | 2 helper breaks failed `src/ui/bestScore.test.ts`: `saveBestScore` returning `true` in `catch` (`says whether the save worked...`); `bestScoreLine` ignoring `saved` (`says "New best score" only once the new best is saved`, `shows no line when saving the new best fails`). Also confirmed breaking `DebriefScreen.tsx:89` (`setSaved(true)`) survives `npm test` due to D16. | N/A (fixed). |
| 3 (`customers.ts`: shortcuts, Darius, Ana) | Accepted in part | **Yes** (`src/data/customers.ts:60, 163`) | Content wording fixes (`f7046aa`, `17b61e4`); `src/data/data.test.ts` passes 3/3. | **Holds up.** Programmatic check on `5e8a37f` confirms fixed subsets still solve every type (cash: 2 subsets `purpose+urgency+next`, `purpose+next+told`; gift cards: 7 subsets down to 2 Qs `recipient+next` / `recipient+urgency`; wires: 7 subsets down to 2 Qs `recipient+met` / `recipient+verified` / `recipient+told`). Unavoidable in a 10-customer pool with 1–2 scams per type; documented honestly in `README.md:172` and left for the playtest. |
| 4 (`rules.test.ts`: empty list, timers/clocks, `index.html`, SEC-11) | Accepted in part | **Yes, fixed** | 9 breaks failed `src/rules.test.ts`: renaming `src/ui/Slip.tsx` and `src/ui/CustomerScreen.tsx` (`CustomerScreen and Slip mention none of the hidden fields`); renaming `src/data/` (`src/data has no import except import type...` empty-list failure + web-address check); adding `setTimeout`, `setInterval`, `setImmediate`, `requestAnimationFrame`, `Date.now`, or `performance.now` to `src/game/draw.ts` (`src/game imports no React...`). | **Holds up (with minor footnotes).** `docs/security.md:122` checks `index.html` for `https?://` (inline `<script>` is covered by CSP/MT-20), and SEC-11 is covered by code review + MT-17 (MT-17 checks text fields; Review 04 checked `location`/`referrer`/`postMessage`). |
| 5 (Content tells: Frank, Lorraine, Ana) | Skipped | N/A | N/A | **Holds up for Lorraine, Ana, and first-time players on Frank.** Lorraine is the deliberate easy customer; Ana's `$2,600` on a low-cash account is unusual and C8 does not require every legit customer to look suspicious up front; BEC gift-card scams justify Frank's business account on a first play, though being the sole business account in a 10-customer pool remains a tell on replay. |
| 6 (`draw.test.ts` distribution & `rng() === 1`, `scoring`/`debrief` upper length) | Accepted in part | **Yes, fixed** (per-customer check stays `"at least once"`) | 4 breaks failed: removing `Math.min` clamp in `draw.ts:13` (`gives a full day when the random source returns exactly 1`); skipping final shuffle 1 in 5 in `draw.ts:47` (`puts a scam in each of the 6 positions on between 285 and 385 of 1,000 days`); repeating a fixed day 90% in `draw.ts:45` (`gives at least 990 different days` + count/position tests); changing `!==` to `<` in `scoring.ts:13` (`throws when the results do not match the day one for one` in `scoring.test.ts` and `debrief.test.ts`). | Only `"draws every customer in the pool at least once"` (`draw.test.ts:48-51`) was left untightened (skipped in Review 06 triage); all other parts are strongly enforced. |
| 7 (`validate.ts`: integer `valuePerCard`, duplicate URLs, URL port/userinfo) | Accepted | **Yes, fixed** | 4 breaks failed `src/game/validate.test.ts`: replacing `Number.isInteger(valuePerCard)` with `typeof ... === 'number'` (`V6: a value per card that is not a whole number`); removing duplicate URL check (`V17: a source URL listed twice`); checking `parsed.port` only (`V17: a source URL with a port`, catching `:443`); checking `parsed.username`/`parsed.password` only (`V17: a source URL with a username or password`, catching `@host`). | N/A (all fixed). |
| 8 (Complexity & duplication) | Accepted in part | **Yes, fixed** (`src/game/asking.ts`) | 2 breaks failed across `asking.test.ts`, `customerView.test.ts`, and `reducer.test.ts`: dropping `hasAnswer` from `canAsk` (`asking.ts:36`) and changing `questionsLeft` to allow 4 (`asking.ts:22`). | **Holds up.** The four skipped items (`debrief.ts` 3 passes over 6 items, `validate.ts` `show()` / second `Set`, `draw.ts` last Fisher–Yates self-swap, `format.ts` `"1 Visa gift cards"`) are trivial micro-cleanups with no user-facing effect on the 10-customer pool. |

---

## Part 3 summary: `src/data/customers.ts` since Review 03 (on `5e8a37f`)

Zero lines in `src/data/` changed after PR #16 (`159f9de`). All 10 explanations are 2 sentences (AC-6.4, 163–262 characters), non-blaming (NFR-11), and free of real personal/scammer details (SEC-21). `src/data/data.test.ts` passes 3/3 tests.

| Review 03 # | Customer / area | Current status on `5e8a37f` | Notes |
|---|---|---|---|
| 1 | `c04` Stephen (`origin`, `next`) | **Fixed** | `origin` (`L128`) and `next` (`L130`) keep the kitchen/contractor cover while slipping the fraud call and QR-code machine cleanly. |
| 2 | `c02` Darius (`behaviour`, `urgency`, `next`) | **Fixed** | PR #13 (`f7046aa`) changed `"tonight"` to `"right away"` (`L60`), resolving the `"in the next hour"` clash cleanly with no new issues. |
| 3 | Pool-wide `next` shortcut | **Partially fixed; accepted limitation** | `purpose+origin+next` on cash is broken; fixed 2-to-3 question routines remain for all three types (verified programmatically above) and are documented in `README.md:172`. |
| 4 | `c09` Joel (`purpose` → `verified`) | **Fixed as triaged** | `"A message came in the night with the bank details"` (`L257`) makes `purpose` alarming and points to `verified`; keeping the hospital name leaves only a mild label mismatch with RF-5 (`"a stranger gets paid"`). |
| 5 | `c05` Ana (`$900`, `origin`) | **Fixed (minor trade-off)** | `$2,600` and PR #13's `"not to use my card"` (`L163`, `17b61e4`) remove the frozen-account contradiction, with a minor trade-off of softening the RF-7 alarm in `origin` and leaving a small realism gap with `accountNote` (`L157`) / `next` (`L165`) (Finding 7). |
| 6 | `c03` Carol (`recipient`, `met`, plus PR #16 `explanation`) | **Fixed & strengthened** | `recipient` (`L95`) keeps the cover, `met` (`L96`) establishes RF-13, and PR #16's `explanation` (`L101`, `159f9de`) explains the `verified` phone-number trap cleanly in 2 sentences (262 chars; minor UX & visual-check notes in Finding 7). |
| 7 | `c01` Lorraine (zero-question tell) | **Intentionally skipped** | Left as the deliberate easy customer per Review 03 triage. |
| 8 | `c08` Frank (`behaviour` phone line) | **Mostly fixed** | `"I'm at the counter now, stay on"` (`L230`) mirrors RF-1; `"Business account: payroll, fuel, suppliers."` (`L227`) remains unique in the pool (skipped in Review 04 triage). |
| 9 | Cash cover stories and amounts | **Fixed as triaged** | Curtis raised to `$11,500` (above Lorraine's `$8,500`); duplicate `"better price / discount for cash"` wording removed (`L21`). |
| 10 | `c02`/`c07` gift cards | **Fixed** | Denise buys `3 × $500 = $1,500` (`L200-202`); Darius's `$2,000` is pooled `"from me and my brothers"` (`L57`). |
| 11 | `c07` Denise (`told` cue) | **Fixed** | `"her"` and `"the whole floor"` (`L212`) point clearly to `recipient`. |
| 12 | `QUESTION_TEXT.verified` wording | **Fixed** | `"by calling a number you already had or found on your own"` (`src/data/questions.ts:13`) fits all three wire customers. |

---

## What I did not check

- **Live site and browser rendering (`https://jeff-meendering.github.io/hold-the-line/`):** I did not open the live site or run `npm run preview` in a browser, so Carol's 262-character explanation (`159f9de`), Firefox/Safari behavior, real phones, touch, screen readers, focus rings, measured contrast, and live CSP enforcement were not checked here.
- **External URLs (MT-25 and GitHub PR links):** I did not fetch the live GitHub Pages URL, `PR #14`/`#15`/`#16`, or any of the 16 external FTC/FinCEN/IC3/CFTC/CFPB/FBI/OCC/SEC source URLs over the network.
- **Most PNG screenshots in `screenshots/` (SEC-20 / MT-27):** I visually inspected 8 specific PNGs directly (`01-planning/08-p1`, `05-testing/07-p2`, `06-documentation/03-p1`, `06-documentation/10-p1`, and the 4 embedded images in `07-final-app/`). I did not inspect the other 112 PNGs for privacy or completeness.
- **`npm audit` and GitHub repository settings (MT-26 / MT-27 / SEC-3 / SEC-19):** I did not run `npm audit` or query GitHub repository settings via `gh api`.
- **README section 5:** Left unjudged as Jeff's own reflection, per the prompt.
- **Running `mt.mjs` or `final-app.mjs`:** I read `docs/reviews/05-browser-run/final-app.mjs` in full and `docs/reviews/05-planning-chat-browser-run.md` in full, but did not execute either script or audit the 590 lines of `mt.mjs`.

---

## Triage

Added Sat Nov 28, 2026. The decisions reached the repo as Jeff's prompt for the fix round, which is quoted in full in [ai-log.md](../ai-log.md), entry 24. Claude Opus 5.5, in the repo, applied them and wrote this table from that prompt. Where the prompt gives a reason, it is quoted.

| # | Finding | Outcome | What was done | Why |
|---|---|---|---|---|
| 1 | README sections 3 and 6 leave out review 06, PR #18, PR #19, and entry 22 | Accepted | Section 3: Gemini's row adds reviews 06 and 07. The planning chat's row says it triaged Gemini's reviews 03, 04, 06, and 07, that it ran `npm audit`, read the repository settings with `gh api`, and played one day on the live site (test-plan.md section 8), and adds entries 19 and 22 to the entries where Opus copied its files in. Section 6: rows for reviews 06 and 07 in the documents table, and `final-app.mjs` in the `05-browser-run/` row. Testing has review 07, entry 23, and PR #20. Documentation has entries 22 and 24, PRs #18 and #19, and PR #21, for entry 24 | Fixed in this round |
| 2 | README section 4: "1 to 21", the same-model note, "not into the text", and "each with its reason" | Accepted | The dates sentence covers every entry before the Dec 4 checks. The same-model note says PRs #18 and #19 were written by Opus and checked only by the planning chat, also on Opus, until this review. The two prompting bullets were reworded from entries 3, 5, 6, and 13 | Fixed in this round |
| 3 | Stale claims in security.md, plan.md, review 01, review 06, and the AI log | Accepted | security.md version 5: the version line, the Dec 4 and Dec 5 sentences removed, and D27 says what test-plan.md section 8 records. plan.md version 14: "at most steps". Dated notes in review 01, review 06's triage, and entry 9. Entries 20 and 23 no longer have "TODO: my own view", and entries 22 and 23 link their screenshots | Fixed in this round |
| 4 | README section 4 leaves out failures and successes | Accepted in part | Two lines under the planning chat's own failures: the review 02 miscount, and the screenshots that end while its reply was still being written, naming the three files this finding lists. The other failures and the successes were not added | From the prompt: "section 4 is long enough (same reason as review 06)" |
| 5 | Precision notes in README sections 1 to 3 | Not changed | Nothing | From the prompt: "It's low and the docs are frozen" |
| 6 | Testing and triage caveats on the review 04 fixes | Nothing to fix | Nothing | From the prompt: "Carol's explanation gets checked in the browser on Dec 4" |
| 7 | Wording notes on Carol, Darius, and Ana | Nothing to fix | Nothing | From the prompt: "Carol's explanation gets checked in the browser on Dec 4" |

The fixes in this round have not been back to Gemini.
