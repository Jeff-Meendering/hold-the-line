# Review 06: Gemini final review

- **Date:** Sat Nov 28, 2026
- **Commit reviewed:** `6824997` (`main`, after PR #16)
- **Reviewer:** Gemini 4 Neon (independent review; Claude Opus 5.5 wrote the README, the code-review fixes, the final docs pass, and Carol's explanation change; the planning chat on Claude Opus 5.5 reviewed PR #15)
- **Scope reviewed:**
  1. `README.md` (intro and sections 1–4 and 6; section 5 was left unjudged as Jeff's own opinion), checking every claim and relative link/anchor against the repository and cross-checking section 4 against `docs/ai-log.md` and `docs/reviews/01`–`05`.
  2. `docs/reviews/04-gemini-code-review.md` triage: inspecting every fix on `main`, deliberately breaking each fixed rule and running `npm test` to confirm the new test fails (then undoing every break), and evaluating every skipped/deferred triage reason.
  3. `src/data/customers.ts` (and `src/data/questions.ts`): re-checking all rewrites since `docs/reviews/03-gemini-content-review.md`, including PR #13's edits to Darius (`c02`) and Ana (`c05`) and PR #16's change to Carol's (`c03`) explanation.

Overall, the **code, tests, and customer content** are in very good shape: every code/test fix from Review 04 holds up under deliberate mutation testing (26 breaks run, all 26 failed `npm test`, then undone; `npm test` passes 11 files / 165 tests and `npm run build` passes cleanly at 80.73 kB gzipped), and Carol's new explanation is a genuine improvement. The real problems are in **`README.md` and its cross-references to other docs**, where a few flat factual errors, stale claims from before PR #16, overstated verification claims, and misclassified PR/entry numbers crept in without an independent model check. Findings are ordered worst first.

---

## Findings

### 1. `README.md` falsely states that the rewritten customers never went back to Gemini
- **Severity:** high
- **Files and lines:** `README.md:144`, `docs/reviews/03-gemini-content-review.md:133` vs `docs/reviews/04-gemini-code-review.md:96-114`, `docs/ai-log.md:1503`
- **Why it matters:** Under *"The same model reviewing itself"*, `README.md:144` claims: `"Gemini brought independence, but neither the rewritten customers nor the code fixes went back to it (review 03, review 04)."` That is directly contradicted by `review 04`—which the same sentence links. In `docs/ai-log.md:1503` (entry 15), Jeff explicitly asked Gemini to re-read the rewritten `src/data/customers.ts`, and `docs/reviews/04-gemini-code-review.md:96-114` contains a 12-item re-check table plus two new customer findings (Darius and Ana) that were then fixed in PR #13. Only PR #13's fixes and PR #16's Carol edit had not been back to Gemini before this review. The mistake appears to have been copied from the stale closing line of `docs/reviews/03-gemini-content-review.md:133` (`"The rewritten text has not been back to Gemini."`), which was never updated after Review 04. Misstating the independent-review record in the graded AI Engineering Analysis section directly undercuts a key grading criterion (`docs/assignment.md` section 4).

### 2. `README.md` section 3 contradicts itself on who wrote the tests/fix rounds and overclaims ChatGPT quote verification
- **Severity:** high
- **Files and lines:**
  - `README.md:86` vs `README.md:84`, `docs/plan.md:79`, `docs/ai-log.md:1041, 1133, 1194-1196`
  - `README.md:88` vs `docs/reviews/01-gift-card-check.md:21-25`, `docs/reviews/02-chatgpt-scam-fact-check.md:172`, `docs/ai-log.md:246-248`
- **Why it matters:** Two cells in the Section 3 tools table are contradicted by the repo:
  1. **Opus row (`README.md:86`):** Claims Claude Opus 5.5 `"Wrote all the code and tests, the workflow, and the fix rounds"`. Two rows earlier (`README.md:84`), the same table accurately states that Claude Fable 5.2 wrote `"the data test"` (`src/data/data.test.ts`, commit `f274247`, entry 12). Fable—not Opus—also wrote the entire customer fix round in entry 13 (PR #10), including the `www.cftc.gov` code edit in `src/game/types.ts` (`12ee3f1`, `docs/ai-log.md:1196`) and the comment update in `src/game/types.ts` (`docs/ai-log.md:1330`).
  2. **ChatGPT row (`README.md:88`):** Claims `"Every quote was then checked against its page by the planning chat."` Both linked reviews contradict this: `docs/reviews/01-gift-card-check.md:21-25` explicitly marks five cited sources as **`Not verified yet`** (FBI Albuquerque, the IC3 image, Together CU, Priority First FCU, and the FinCEN case study page), and `docs/reviews/02-chatgpt-scam-fact-check.md:172` explicitly notes that `"Scammers will tell you how to pay"` **`was not checked`**. Overclaiming 100% verification in a project graded on rigor and honesty is a high-visibility error.

### 3. `README.md` section 4 is still marked an unchecked AI draft and carries three out-of-date claims after PR #16
- **Severity:** medium
- **Files and lines:**
  - `README.md:96` vs `docs/plan.md:93`
  - `README.md:143` vs `docs/ai-log.md:1760-1952`
  - `README.md:173` vs `docs/reviews/02-chatgpt-scam-fact-check.md:175, 190`, `docs/ai-log.md:1196, 1263`
  - `README.md:174` vs `docs/test-plan.md:272-278`
- **Why it matters:**
  1. **Unchecked draft (`README.md:96`):** Section 4 still opens with `"This section is a draft by Claude Opus 5.5... It stays a draft until I have checked it, and I will edit it into my own words in a later pull request"`. Before submitting on Dec 6, Jeff needs to review and own it (`docs/assignment.md` section 4).
  2. **Stale entry count (`README.md:143`):** Says `"Entries 1 to 17 are all dated Nov 27 and 28, while the plan spread the same work over Nov 27 to Dec 4"`. There are now **19** entries on `main` (and soon 20), with entries 18–19 also dated Nov 28 covering work scheduled for Dec 4–6.
  3. **Out-of-date bank-impersonation claim (`README.md:173`):** Says `"Bank impersonation is put together from three sources (entry 12, review 02)."` That was true in entry 12, but `review 02`—which the sentence links—explicitly superseded it (`docs/reviews/02-chatgpt-scam-fact-check.md:175, 190`): `"Add the CFTC advisory, which is the one page that names a bank caller, a cash withdrawal, a crypto ATM, and a QR code together."` Commit `12ee3f1` added that CFTC page to `c04`, which now cites six sources.
  4. **Out-of-date open-test list (`README.md:174`):** Says `"MT-21 and MT-25 to MT-27 are still open (test-plan.md, review 05)."` PR #16 (`6e174c8`) recorded two `npm audit` runs for MT-26 (Nov 27 and Nov 28, 0 vulnerabilities) and the settings half of MT-27 (Nov 28, matching SEC-19) in `docs/test-plan.md:272-278`; only the Dec 4 audit and the screenshot half of MT-27 remain open. (Separately, `docs/test-plan.md:3, 199-200, 223` still have blank Result cells for MT-26/MT-27 and still say section 8 `"is empty until the tests are run"`.)

### 4. `README.md` section 6 SDLC table misclassifies testing and documentation PRs/entries as Implementation and omits screenshot 21 from Testing
- **Severity:** medium
- **Files and lines:** `README.md:225-226` vs git merge history (`PR #3`–`#16`), `docs/ai-log.md:1481-1553`
- **Why it matters:** An evaluator using the SDLC mapping table to grade process completeness (`docs/assignment.md` section 1C) gets pointed to the wrong PRs and entries:
  - **Implementation row (`README.md:225`):** Lists `"AI log entries 9, 10, and 12 to 16, and PRs #3 to #13"`. Entry 15 (`review/gemini-code-review`, PR #12) is a read-only Testing review that changed zero code files. Likewise, 6 of the 11 PRs in `#3 to #13` are **not** Implementation: PRs `#4` (`test/mt-24-failing-test`), `#5` (`test/mt-24-revert`), and `#6` (`docs/mt-24-results`) are MT-24 testing/docs; PRs `#8` (`docs/screenshots`) and `#9` (`docs/screenshot-fixes`) are Documentation (entry 11); and PR `#12` is Testing (entry 15). Conversely, PR `#16` (entry 19) modified `src/data/customers.ts` (`159f9de`) and is omitted here.
  - **Testing row (`README.md:226`):** Lists `"numbers 13 and 16 to 20"` in `04-implementation`, omitting `04-implementation/21-planning-chat-screens-review-p1.png` and `-p2.png` (which hold the Gemini code-review prompt and the planning chat's triage, linked in entries 15 and 16). It also lists only `"AI log entries 15 to 17"`, leaving out entry 8 (wrote `test-plan.md`), entry 9 (ran MT-24), and entry 13 (applied reviews 02 and 03).

### 5. Several overstated or mislinked claims in `README.md` section 4
- **Severity:** medium
- **Files and lines:**
  - `README.md:162` vs `docs/ai-log.md:283, 392, 583, 593`
  - `README.md:163` vs `docs/ai-log.md:83, 385-388`
  - `README.md:138` vs `docs/ai-log.md:218-227`, `screenshots/02-requirements/02-fable-save-fact-check-p1.png`
  - `README.md:113` vs `docs/reviews/02-chatgpt-scam-fact-check.md:164-181`
  - `README.md:132` vs `docs/ai-log.md:1644-1649`, `screenshots/05-testing/02-opus-code-review-fixes-prompt1-p2.png`
  - `README.md:102` vs `docs/ai-log.md:706, 718`
  - `README.md:152, 156` vs `docs/ai-log.md:520, 614, 1172-1180, 1277`
- **Why it matters:** Every link in `README.md` resolves to a real file and heading, but several linked targets do not support the exact wording of the claim:
  1. **Length limits (`README.md:162`):** Claims `"'I should be able to read it in 10 minutes' was missed every time (entry 5, entry 6, entry 8)."` Only entry 5's prompt (`docs/ai-log.md:283`) asked for a 10-minute read. Entry 6 had no length limit (`392`), and entry 8's only concrete length limit—`CLAUDE.md` `"under about 80 lines"` (`583`)—actually **worked** (67 lines, `593`).
  2. **Wrong entry link (`README.md:163`):** Attributes `"don't write files yet"` to `entry 6`. That phrase is from **entry 2** (`docs/ai-log.md:83`); entry 6 (`385-388`) explicitly asked Fable to write `architecture.md` and start `design.md` (and only said `"Don't write the real customers yet"`).
  3. **Imprecise prompt name (`README.md:138`):** Says `"I sent the first fact-check prompt with its placeholders still in it (entry 5)."` The prompt sent to ChatGPT for the first fact-check (`docs/ai-log.md:218-227`) had no placeholders. The placeholders (`[model name]`, `[paste ChatGPT's full answer here]`) were in the follow-up prompt telling **Fable** to save ChatGPT's answer (`screenshots/02-requirements/02-fable-save-fact-check-p1.png`).
  4. **Propagated quote-count error (`README.md:113`):** Repeats `"2 of 19 quotes were not real"` from `docs/reviews/02-chatgpt-scam-fact-check.md:164`. Counting the rows of that file's own table (`lines 166-181`) gives **27** checked quotes (25 exact, 2 not found) plus 1 unchecked quote (`line 172`), because the "19" summary only counted the scenario quotes and skipped the 8 bank-side quotes.
  5. **Darius disagreement missing from entry 16's Disagreements list (`README.md:132`):** The claim itself is true—`docs/reviews/04-gemini-code-review.md:166` and `screenshots/05-testing/02-opus-code-review-fixes-prompt1-p2.png` show Opus disagreed on Darius—but the linked `entry 16` forgot to include Darius under `"Disagreements and questions for Jeff"` (`docs/ai-log.md:1644-1649`), mentioning it only in Jeff's follow-up (`1667`).
  6. **Node copy count and SHA lookup (`README.md:102`):** Says Opus avoided installing `"a second copy"` of Node (`entry 9`); `docs/ai-log.md:718` shows there were already two copies of v26.13.1 (`~/.local/opt` and `~/.nvm`), so Opus avoided a **third** copy. Putting `"looked up every action version and SHA"` under *"Checking before trusting the prompt"* also overstates it, since the prompt explicitly told Opus to look them up (`docs/ai-log.md:706`).
  7. **Minor overstatements (`README.md:152, 156`):** `"not into the text"` (`L152`) is overstated because D19/D20 were drawn into wireframes (`docs/ai-log.md:520`) and D22–D34 were written into requirement tables as Proposed (`docs/ai-log.md:614`). `"Numbered fix lists, each with its reason (entry 3, entry 13)"` (`L156`) fits entry 3, not entry 13, which used bullets referencing Gemini's finding numbers and omitted reasons for findings 4 and 9 (`docs/ai-log.md:1172-1180, 1277`).

### 6. Cross-file contradictions between `README.md` and `plan.md` / `review 05` / screenshots
- **Severity:** medium
- **Files and lines:**
  - `README.md:7, 92` vs `docs/plan.md:84, 98`
  - `README.md:85` vs `docs/plan.md:80`, `screenshots/06-documentation/03-planning-chat-final-app-and-readme-prompt-p1.png`, `docs/ai-log.md:1918`, `docs/test-plan.md:273-282`
  - `docs/reviews/05-planning-chat-browser-run.md:7` vs `docs/reviews/05-planning-chat-browser-run.md:47`
  - `docs/plan.md:19` vs `docs/reviews/01-gift-card-check.md:21-22`
- **Why it matters:** An evaluator comparing the README with the supporting docs will hit several contradictions:
  - `README.md:7, 92` was carefully toned down in PR #15 to reflect reality (`"I chose to send every prompt, and sometimes changed it first"`, `"For many smaller choices I told it to decide"`), while `docs/plan.md:84, 98` still states that Jeff `"edits and approves every prompt before it is sent, makes every decision, triages every review finding"`.
  - `README.md:85` says the planning chat `"reads the repo and does not write to it"`, while `docs/plan.md:80` still says it `"saves them into screenshots/"` (it saved them outside the repo to `~/Desktop/hold-the-line-screenshots/`, and Opus copied them in).
  - `README.md:85` credits the planning chat only with prompt screenshots and `mt.mjs`, omitting that it also captured the 12 finished-app screenshots in `screenshots/07-final-app/` (shown in `screenshots/06-documentation/03-planning-chat-final-app-and-readme-prompt-p1.png`, flagged as left un-updated in `docs/ai-log.md:1918`), played a live day, ran `npm audit`, and read the repo settings via `gh api` (`docs/test-plan.md:273-282`). Also, `"reviewed what every other tool produced"` (`README.md:85`) does not cover PR #16 (entry 19), which Opus merged directly without a planning-chat review recorded.
  - `docs/reviews/05-planning-chat-browser-run.md:7` was updated in PR #16 to say `"Six of those are covered only in part"`, leaving its own dated note at `line 47` contradicting it (`"not the five the summary at the top counts"`, noted in `docs/ai-log.md:1942`).
  - `docs/plan.md:19` (and `docs/reviews/01-gift-card-check.md:31`) still cites `"the FTC and FBI"` for store gift cards/gold/crypto ATMs as cash-withdrawal reasons, even though the two FBI/IC3 items in Review 01 remain `"Not verified yet"` (`docs/reviews/01-gift-card-check.md:21-22`, flagged by Fable in `screenshots/02-requirements/02-fable-save-fact-check-p1.png`).

### 7. `README.md` section 4 leaves out several important failures and successes documented in the AI log and reviews
- **Severity:** low
- **Files and lines:** `README.md:98-140` vs `docs/ai-log.md`, `docs/reviews/01-gift-card-check.md`, `docs/reviews/02-chatgpt-scam-fact-check.md`, `docs/reviews/04-gemini-code-review.md`
- **Why it matters:** Section 4 is otherwise thoughtful, but omits several concrete, instructive episodes already recorded in the repo:
  - **Omitted failures:**
    1. *ChatGPT's non-quote mistakes in Reviews 01 and 02:* misusing a FinCEN case study about a *defendant* buying cashier's checks as evidence *victims* pay scammers with them, citing a check statistic without disclosing it included counterfeit checks, making an unsupported FTC claim without a quote, and claiming no source existed for photographing gift-card backs when the game's own FTC page contained it (`docs/reviews/01-gift-card-check.md:18-20, 26`; `docs/reviews/02-chatgpt-scam-fact-check.md:183-187`).
    2. *Source-search and tooling blind spots:* Fable missed two March 7, 2024 FTC alerts on the exact coaching premise while finding a third alert from the same day (`docs/ai-log.md:308`), and in entry 12 `curl` got 404s from `consumer.ftc.gov` while the fetch tool capped quotes at 125 characters so Fable never read a full FTC page (`docs/ai-log.md:1072, 1121, 1125`).
    3. *Tooling and git errors during coding:* Opus tried to undo a deliberate D34 break in an untracked file (`bestScore.ts`) using `git checkout`, which silently did nothing and left the bug in place until noticed (`docs/ai-log.md:1411`); `pkill -f` killed Opus's own shell twice (`docs/ai-log.md:751, 1413`); and scaffold commit `530f62b` fails `npm test` on its own (`docs/ai-log.md:750`).
    4. *Delegated SEC-20 screenshot checks and leftover captures:* In entry 11, Opus delegated the privacy check of 56 of 58 screenshots to subagents and committed two duplicate captures and one wrong capture (`docs/ai-log.md:952, 961-962, 978`); two mid-reply captures (`04-implementation/09`, `05-testing/04`) were never replaced.
    5. *Self-contradictions and rewrite regressions:* Fable contradicted itself in plan v2 (4/6 vs 3/5 minimum pool; gift-card check scheduled after schema lock, `docs/ai-log.md:172-173`), and its Review 03 rewrite introduced two new frictions in Darius and Ana that only Gemini's Review 04 caught (`docs/reviews/04-gemini-code-review.md:44-45`).
  - **Omitted successes:**
    1. *Automated pre-commit verification scripts:* compiling `design.md` code blocks with `tsc --strict` plus negative cases (`docs/ai-log.md:408, 504`), rendering Mermaid diagrams with `mermaid-cli` to catch unreadable crossing arrows (`docs/ai-log.md:417`), width-checked wireframe generation (`docs/ai-log.md:505, 1276`), and automated link/anchor verification (`docs/ai-log.md:999, 1740, 1807, 1950`).
    2. *Constraint-respecting engineering in the scaffold:* using Vite's `import.meta.glob` in `rules.test.ts` to avoid adding `@types/node` as a 9th dependency, and testing the CSP in headless Chromium against an inline-script scratch page (`docs/ai-log.md:741-742`).
    3. *Self-audit catching overstatements before commit:* Opus's own check of its README draft against the log caught five overstated claims before PR #15's first commit (`docs/ai-log.md:1809, 1815`).

### 8. Minor testing and triage caveats on Review 04 fixes (all fixes hold up)
- **Severity:** low
- **Files and lines:** `src/ui/DebriefScreen.tsx:82-93`, `src/game/draw.test.ts:48-51`, `docs/reviews/04-gemini-code-review.md:165-169`, `docs/test-plan.md:180`
- **Why it matters:** Every fixed finding from Review 04 is genuinely fixed on `main` and fails `npm test` when broken (full verification table below). Two small caveats are worth keeping on the record:
  - **Finding 2 (`DebriefScreen.tsx:82-93`):** `saveBestScore` and `bestScoreLine` in `src/ui/bestScore.ts` are thoroughly unit-tested, but because D16 omits React component tests, breaking `DebriefScreen.tsx:89` (e.g., passing `true` instead of `saveBestScore(save)`) would not fail `npm test`. The planning chat verified the live browser behavior with `setItem` forced to throw (`docs/reviews/05-planning-chat-browser-run.md:57`).
  - **Finding 6 (`draw.test.ts:48-51`):** Triage stays marked *"Accepted in part"*; the one remaining loose check in `draw.test.ts` is `"draws every customer in the pool at least once"`, whereas scam counts, per-position scam share (285–385), unique days (>= 990), `rng() === 1`, and upper length mismatch in `scoring`/`debrief` are all strongly tested.
  - **Minor footnotes on skipped triage reasons:** For Finding 4, `docs/security.md:122` checks `index.html` only for `https?://` (not inline `<script>`, which CSP/MT-20 covers), and `MT-17` (`docs/test-plan.md:180`) checks only text fields (not `location`/`referrer`/`postMessage`, which Review 04 covered). For Finding 5, the real-world BEC rationale for Frank's business account holds for a first-time player, though being the sole business account in a 10-customer pool remains a slip tell on replay.

### 9. Minor wording notes on `src/data/customers.ts` after PR #13 and PR #16
- **Severity:** low
- **Files and lines:** `src/data/customers.ts:100-101` (`c03` Carol), `src/data/customers.ts:157, 163, 165, 169` (`c05` Ana)
- **Why it matters:** All three content edits since Review 04 (`17b61e4`, `f7046aa`, `159f9de`) improve the pool and introduce no rule violations (`data.test.ts` passes cleanly):
  - **Carol (`c03`, `src/data/customers.ts:100-101`, changed today in `159f9de`):** Adding `"and the only number she had for him was one he gave her"` stays within two sentences (AC-6.4), avoids victim-blaming (NFR-11), and closes the exact debrief gap for players who asked `purpose`, `verified`, and `told`. One minor UX note: because `verified` is not a flagged answer, the debrief card never prints Carol's `verified` Q&A, so a player who did *not* ask `verified` reads that clause without seeing the matching quote (it still makes sense in context). At 262 characters it is the longest explanation in the pool and has not been eyeballed in a browser yet.
  - **Ana (`c05`, `src/data/customers.ts:157, 163, 165, 169`, `17b61e4`):** Changing `"told not to use it"` to `"told not to use my card"` removes the direct contradiction of withdrawing cash from an account she was told not to use. The minor trade-off is that `"not to use my card"` slightly softens the RF-7 look-alike alarm in `origin` (moving slightly back toward Review 03 finding 5's routine card-replacement reading), and `next`/`explanation` still mention a new account / frozen online banking while `slip.accountNote` shows no freeze note.
  - **Darius (`c02`, `src/data/customers.ts:59-60`, `f7046aa`):** Changing `"tonight"` to `"right away"` cleanly fixes the `"in the next hour"` timing clash with no new issues.

---

## Part 1 summary: `README.md` link and claim verification

All relative file paths, directory links, image paths, and `#` heading anchors in `README.md` (checked by script across all 141 links) point to existing files and matching headings on `main` (`6824997`). Embedded screenshots (`01-start-screen.png`, `03-customer-three-answers.png`, `07-debrief-scam-card.png`, `08-debrief-legit-card.png`) were inspected visually and match the current app (none displays Carol's pre-PR-#16 explanation, nor does `06-debrief-whole-page.png` or `12-phone-debrief-top.png`).

| README section | Status | Issues found |
|---|---|---|
| Intro (`L1-8`) | Supported (cross-doc mismatch) | `08-planning-chat-full-revision-prompt-p1.png` confirms `"Just give me whatever"` / `"I made the open calls myself"`. Contradicts stale claims in `docs/plan.md:84, 98` (Finding 6). |
| Section 1 (`L9-56`) | Supported | All game rules, commands, Node `26.13.1`, and `11 test files and 165 tests` match `main`. Minor: `L13` says `"coached over the phone"` (Carol was coached via messages and phone calls over months); `L19` links section 6 for `"not told how many"` (actually AC-1.3 / FR-1). |
| Section 2 (`L57-79`) | Supported | Stack versions, 8 packages, strict TS, 3 layers, T3/T5/T6, D16/D28, and workflow match `package.json`, `tsconfig.json`, `vite.config.ts`, `src/`, and `.github/workflows/deploy.yml`. Minor: `L69` omits `main.tsx` and the `src/ui/` helper modules in the layer summary table. |
| Section 3 (`L80-93`) | **2 errors + 1 omission** | Opus row contradicts Fable row on `data.test.ts` and misattributes the customer fix round (`L86`, Finding 2); ChatGPT row falsely claims every quote was checked (`L88`, Finding 2); planning-chat row omits the 12 final-app screenshots, live day, `npm audit`, and repo settings read (`L85`, Finding 6). |
| Section 4 (`L94-176`) | **1 false claim + stale/overstated items + omissions** | False claim that rewritten customers never went back to Gemini (`L144`, Finding 1); still an unchecked draft (`L96`) with stale entry count `1 to 17` (`L143`), stale 3-source bank impersonation (`L173`), and stale open tests `MT-25 to MT-27` (`L174`, Finding 3); overstated/mislinked bullets at `L102, 113, 132, 138, 152, 156, 162, 163` (Finding 5); notable failures and successes omitted (Finding 7). |
| Section 5 (`L177-194`) | Not judged | User's own opinion, omitted from review as requested. |
| Section 6 (`L195-227`) | **SDLC table inaccuracies** | Document table (`L199-216`) is accurate. SDLC table (`L225-226`) misclassifies entry 15 and PRs `#4, #5, #6, #8, #9, #12` as Implementation, and omits screenshot `21` and entries 8, 9, 13 from Testing (Finding 4). |

---

## Part 2 summary: Review 04 triage and mutation-test verification

Every fixed code/test rule in `docs/reviews/04-gemini-code-review.md#triage` was broken on `main` (`6824997`), verified to fail `npm test`, and restored cleanly (`git status` clean, `npm test` back to 11 files / 165 passed).

| Review 04 # | Triage outcome | Verified on `main`? | Deliberate break(s) run & failing test(s) | Evaluation of non-fixed triage reason |
|---|---|---|---|---|
| 1 (`validate.test.ts` V2, V6, V11, V15) | Accepted | **Yes, fixed** | All 8 breaks failed `src/game/validate.test.ts`: V2 `!==` -> `<` (`V2: a set of 6`); V6 `cardCount >= 0`, drop `cardCount > 0`, `valuePerCard >= 0`, drop `valuePerCard > 0` (`V6: a gift card count or value per card of 0 or below`); V11 delete scam check (`V11: a transaction type with no scam customer`); V15 drop `shownIn === 'told'` (`RF-6 and RF-17 behind a question other than told do not count`) and drop `ADMISSION_FLAGS` (`flags other than RF-6 and RF-17 behind told do not count`). | N/A (all fixed). |
| 2 (`bestScore` silent `setItem` failure) | Accepted | **Yes, fixed** (unit-tested in `bestScore.ts`; see Finding 8 on `DebriefScreen.tsx`) | 2 breaks failed `src/ui/bestScore.test.ts`: `saveBestScore` returning `true` in `catch` (`says whether the save worked...`); `bestScoreLine` ignoring `saved` (`says "New best score" only once the new best is saved`, `shows no line when saving the new best fails`). | N/A (fixed). |
| 3 (`customers.ts`: shortcuts, Darius, Ana) | Accepted in part | **Yes** (Darius `f7046aa` and Ana `17b61e4` fixed in `src/data/customers.ts:60, 163`) | Content wording only (not a code rule; `data.test.ts` passes). | **Holds up.** With 1 scam each on gift cards and wires, 2–3 fixed questions always suffice. On cash (2 scams, 2 legit look-alikes, 5 questions), C2 recommends 2 flagged answers per scam (4 of 5 questions covered across the two scams), so by pigeonhole at least one scam flag overlaps a legit explanation and a 3-question routine always exists. Documenting it in `README.md:170` and watching the playtest is reasonable. |
| 4 (`rules.test.ts` empty list, timers, `index.html`, SEC-11) | Accepted in part | **Yes, fixed** | 6 breaks failed `src/rules.test.ts`: renaming `src/ui/Slip.tsx` (`CustomerScreen and Slip mention none of the hidden fields`); renaming `src/game/` (`src/game imports no React...` plus import failures); adding `setTimeout`, `Date.now()`, `performance.now()`, or `requestAnimationFrame` to `src/game/draw.ts` (`src/game imports no React...`). | **Mostly holds up.** `security.md` section 6 (`line 122`) does check `index.html` for `https?://` (though not inline `<script>`, which CSP/MT-20 covers), and SEC-11 is assigned to review + MT-17 (note MT-17 only checks text fields, not `location`/`referrer`/`postMessage`, which Review 04 checked). |
| 5 (Content tells: Frank, Lorraine, Ana) | Skipped | N/A | N/A | **Holds up for Lorraine, Ana, and first-time players on Frank.** Lorraine is the deliberate easy customer; Ana's `$2,600` on a low-cash account is genuinely unusual and C8 does not require every legit customer to look suspicious up front. Real-world BEC gift-card scams justify Frank's business account for a first-time player, though being the pool's only business account remains a tell on replay. |
| 6 (`draw.test.ts` distribution & `rng() === 1`, `scoring`/`debrief` upper length) | Accepted in part | **Yes, fixed** (only per-customer frequency remains "at least once") | 4 breaks failed: removing `Math.min` clamp in `draw.ts:13` (`gives a full day when the random source returns exactly 1`); skipping final shuffle 1 in 5 in `draw.ts:47` (`puts a scam in each of the 6 positions on between 285 and 385 of 1,000 days`); repeating a fixed day 90% in `draw.ts:45` (`gives at least 990 different days` + count/position tests); changing `!==` to `<` in `scoring.ts:13` (`throws when the results do not match the day one for one` in both `scoring.test.ts` and `debrief.test.ts`). | Only `"draws every customer in the pool at least once"` (`draw.test.ts:48-51`) was not tightened to a frequency band; all other parts of Finding 6 were fixed. |
| 7 (`validate.ts` integer `valuePerCard`, duplicate URLs, URL port/userinfo) | Accepted | **Yes, fixed** | 4 breaks failed `src/game/validate.test.ts`: replacing `Number.isInteger(valuePerCard)` with `typeof ... === 'number'` (`V6: a value per card that is not a whole number`); removing duplicate URL check (`V17: a source URL listed twice`); checking `parsed.port` only (`V17: a source URL with a port`, catching `:443`); checking `parsed.username`/`parsed.password` only (`V17: a source URL with a username or password`, catching `@host`). Also checked leading whitespace (`' https://consumer.ftc.gov:443/'`): the authority regex at `validate.ts:263` still catches it. | N/A (all fixed). |
| 8 (Complexity & duplication) | Accepted in part | **Yes, fixed** (`src/game/asking.ts` shared by `reducer.ts`, `customerView.ts`, `CustomerScreen.tsx`) | 2 breaks failed across `asking.test.ts`, `customerView.test.ts`, and `reducer.test.ts`: dropping `hasAnswer` from `canAsk` (`asking.ts:36`) and changing `questionsLeft` to allow 4 (`asking.ts:22`). | **Holds up.** The four skipped items (`debrief.ts` 3 passes over 6 items, `validate.ts` `show()` / second `Set`, `draw.ts` last Fisher–Yates self-swap, `format.ts` `"1 Visa gift cards"`) are trivial micro-cleanups with zero user-facing impact on the 10-customer pool. |

---

## Part 3 summary: `src/data/customers.ts` since Review 03

All 10 explanations are two sentences (AC-6.4), non-blaming (NFR-11), and free of real personal/scammer contact details (SEC-21). `src/data/data.test.ts` passes all 3 tests.

| Review 03 # | Customer / area | Current status on `main` (`6824997`) | Notes |
|---|---|---|---|
| 1 | `c04` Stephen (`origin`, `next`) | **Fixed** | `origin` (`L128`) and `next` (`L130`) maintain the kitchen/contractor cover while slipping the fraud call and QR-code machine cleanly. |
| 2 | `c02` Darius (`behaviour`, `urgency`, `next`) | **Fixed** | Review 04's `"in the next hour"` vs `"tonight"` clash is now resolved by `"right away"` (`L60`, `f7046aa`). No new issues. |
| 3 | Pool-wide `next` shortcut | **Partially fixed; accepted limitation** | `purpose + origin + next` on cash is broken; `purpose + urgency + next` (cash), `recipient + next` (gift cards), and `recipient + met + verified` (wires) remain, documented in `README.md:170` as an unavoidable 10-customer limitation. |
| 4 | `c09` Joel (`purpose` -> `verified`) | **Fixed as triaged** | `"A message came in the night with the bank details"` (`L257`) makes `purpose` alarming and points to `verified`; keeping the hospital name leaves only a mild label mismatch with RF-5 (`"a stranger gets paid"`). |
| 5 | `c05` Ana (`$900`, `origin`) | **Fixed (minor trade-off)** | `$2,600` and `"not to use my card"` (`L163`, `17b61e4`) remove the frozen-account contradiction; slightly softens the RF-7 alarm in `origin` and leaves a mild realism gap with `accountNote` (`L157`) / `next` (`L165`) (Finding 9). |
| 6 | `c03` Carol (`recipient`, `met`, plus today's `explanation` edit) | **Fixed & strengthened** | `recipient` (`L95`) keeps the cover, `met` (`L96`) establishes RF-13, and today's `explanation` edit (`L101`, `159f9de`) cleanly explains the `verified` phone-number trap within 2 sentences and without victim-blaming (minor UX note in Finding 9). |
| 7 | `c01` Lorraine (zero-question tell) | **Intentionally skipped** | Left as the deliberate easy customer per Review 03 triage. |
| 8 | `c08` Frank (`behaviour` phone line) | **Mostly fixed** | `"I'm at the counter now, stay on"` (`L230`) mirrors RF-1; `"Business account: payroll, fuel, suppliers."` (`L227`) remains unique in the pool (triaged as skipped in Review 04 finding 5). |
| 9 | Cash cover stories and amounts | **Fixed as triaged** | Curtis raised to `$11,500` (above Lorraine's `$8,500`); duplicate `"discount/better price for cash"` wording removed (`L21`). |
| 10 | `c02`/`c07` gift cards | **Fixed** | Denise buys `3 × $500 = $1,500` (`L200-202`); Darius's `$2,000` is pooled `"from me and my brothers"` (`L57`). |
| 11 | `c07` Denise (`told` cue) | **Fixed** | `"her"` and `"the whole floor"` (`L212`) point clearly to `recipient`. |
| 12 | `QUESTION_TEXT.verified` wording | **Fixed** | `"by calling a number you already had or found on your own"` (`src/data/questions.ts:13`) fits all three wire customers. |

---

## What I did not check

- **Browser rendering, interaction, and live site (`https://jeff-meendering.github.io/hold-the-line/`):** I did not open the live site or run `npm run preview` in a browser, so Carol's longer 262-character explanation (`159f9de`), Firefox/Safari behavior, real phones, screen readers, focus rings, contrast, and live CSP enforcement were not checked here.
- **External URLs (MT-25 and external PR links):** I did not fetch the live GitHub Pages URL, `PR #15` (`https://github.com/Jeff-Meendering/hold-the-line/pull/15`), or any of the external FTC/FinCEN/IC3/CFTC/CFPB/FBI/OCC/SEC source URLs over the network.
- **Most PNG screenshots in `screenshots/` (SEC-20 / MT-27):** I inspected 11 specific PNGs directly (`01-planning/08-p1`, `02-requirements/02-p1`, `05-testing/02-p2`, `06-documentation/03-p1`, and 7 of the 12 images in `07-final-app/`). I did not inspect the remaining prompt/app screenshots for privacy or completeness.
- **`npm audit` and GitHub repository settings (MT-26 / MT-27 / SEC-3 / SEC-19):** I did not run `npm audit` or query GitHub repository settings via `gh api`.
- **README section 5:** Left unjudged as Jeff's own reflection, per the prompt.
- **Re-running `docs/reviews/05-browser-run/mt.mjs`:** I read the first 40 lines of `mt.mjs` and `docs/reviews/05-planning-chat-browser-run.md`, but did not execute `mt.mjs` or audit its full 590 lines.

---

## Triage

Added Sat Nov 28, 2026. The decisions came from the planning-partner chat, which checked Gemini's claims against the repo and found that they hold. They reached the repo as Jeff's prompt for the fix round, which is quoted in full in [ai-log.md](../ai-log.md), entry 21. Claude Opus 5.5, in the repo, applied them and wrote this table from that prompt. Where the prompt gives a reason, it is quoted.

The planning chat accepted every finding except three parts: the per-customer "at least once" check in `draw.test.ts` (finding 8), Ana's softer `origin` answer (finding 9), and the extra successes for README section 4 (finding 7).

| # | Finding | Outcome | What was done | Why |
|---|---|---|---|---|
| 1 | README says the rewritten customers never went back to Gemini | Accepted | README section 4 says Gemini re-checked the rewritten customers in review 04 and the code fixes in review 06. A dated note under the last line of [review 03](03-gemini-content-review.md) says the same of the customers | Accepted as found |
| 2 | README section 3: the Opus row claims all the code and tests, and the ChatGPT row claims every quote was checked | Accepted | The Opus row says Fable wrote `customers.ts`, `labels.ts`, and `data.test.ts`, and its own fix round on the customers. The ChatGPT row says which sources the planning chat checked in review 01, that five are still marked not verified, and that one quote in review 02 was not checked | Accepted as found |
| 3 | README section 4: the draft note, and three claims out of date after PR #16 | Accepted | The note says Jeff read the section but did not rewrite it in his own words. The entry count covers every entry, 1 to 21. Bank impersonation is backed by the CFTC advisory (review 02). MT-26 has two runs with nothing found and the settings half of MT-27 is done. The blank Result cells for MT-26 and MT-27 in test-plan.md section 6, and "Empty until the tests are run" in its section 8, are unchanged: the prompt did not name them | Accepted as found |
| 4 | README section 6: the SDLC table puts testing and documentation PRs and entries under Implementation, and leaves out screenshot 21 | Accepted | Implementation: entries 9, 10, 12 to 14, and 16, PRs #3, #7, #10, #11, and #13, and Carol's explanation in PR #16. Testing: reviews 02 to 06, entries 8, 9, 13, 15 to 17, and 20, PRs #4 to #6, #12, and #17, and screenshots 13 and 16 to 21 in `04-implementation`. Documentation: entries 11, 17 to 19, and 21, and PRs #8, #9, and #14 to #16 | Accepted as found. Review 06, PR #17, entry 20, and entry 21 were added because they did not exist when Gemini reviewed |
| 5 | Overstated or mislinked claims in README section 4 | Accepted | 1: the 10-minute limit was set only in entry 5 and missed there. 2: "Don't write any files yet" is entry 2, and held. 3: the placeholders were in the prompt that saved the fact-check into the repo, not the ChatGPT prompt. 4: the quote count in review 02 and the README now says every quote checked was exact except the two Iowa Attorney General quotes, and one quote was not checked, with a dated note in review 02. Items 5 to 7 (Darius in entry 16's disagreements list, the Node copy count and the SHA lookup, and "not into the text" and "each with its reason") are unchanged: the prompt did not name them | From the prompt, on the quote count: "That was the planning chat's mistake." |
| 6 | README contradicts plan.md, review 05, and the screenshots | Accepted | plan.md version 12: the planning chat's row, Jeff's row, and step 1 of section 6 match the README. The README's planning chat row says it took the 12 final-app screenshots with a script in headless Chromium on the live site, and so does a dated note in ai-log.md entry 18. The clause "not the five the summary counts" is gone from the note in [review 05](05-planning-chat-browser-run.md). "Reviewed what every other tool produced" (the README's planning chat row, against PR #16) and the FTC and FBI citation in plan.md section 2 and review 01 are unchanged: the prompt did not name them | Accepted as found |
| 7 | README section 4 leaves out failures and successes | Accepted in part | Two failures added, with links: ChatGPT's misuse of the FinCEN case study (entry 4, review 01), and Opus leaving a deliberate test break in place after `git checkout` did not undo it (entry 14). The other failures Gemini lists were not added: the prompt names only these two. No successes were added | From the prompt, on the successes: "section 4 is long enough" |
| 8 | Testing and triage caveats on the review 04 fixes | Accepted in part | Nothing to change for the `DebriefScreen.tsx` caveat (D16 rules out component tests, and the planning chat checked the failing save in the browser) or the footnotes on the skipped triage reasons. The per-customer "draws every customer in the pool at least once" check in `draw.test.ts` was not tightened | The prompt gives no reason |
| 9 | Wording notes on Carol, Ana, and Darius | Accepted in part | No change to `customers.ts`. The notes on Carol and Darius needed none. Ana's softer `origin` answer was skipped | The prompt gives no reason for Ana |

The fixes have not been back to Gemini.

**Note, Sat Nov 28, 2026, from the fix round on review 07 ([ai-log.md](../ai-log.md), entry 24).** Most of the items that rows 3, 5, and 6 call unchanged were changed later, in PR #19 ([ai-log.md](../ai-log.md), entry 22). Each was checked on `main` before this note was written:

- Row 3: the Result cells for MT-26 and MT-27 in test-plan.md section 6 are filled in, and "Empty until the tests are run" is gone from the header and from section 8.
- Row 5: item 5, Darius, has a dated note under entry 16's list. Item 6: the README says Opus avoided a third copy of Node, and that it looked up the SHAs again because the prompt asked it to. Item 7, "not into the text" and "each with its reason", was not changed in PR #19. It was reworded in entry 24.
- Row 6: the README's planning chat row says it reviewed the other tools' work "at most steps", and plan.md section 2 says the FTC pages back the reasons behind cash withdrawals and the FBI sources are not verified. Review 01's Decision was not changed in PR #19. It has a dated note from entry 24.

The fixes went back to Gemini in [review 07](07-gemini-final-check.md).
