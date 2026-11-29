# Hold the Line: test plan

Version 11, Sun Nov 29, 2026. Built on [requirements.md](requirements.md) version 6, [architecture.md](architecture.md) version 5, [design.md](design.md) version 5, and [security.md](security.md) version 2. Version 2 uses the new scoring numbers (D1), gives every manual case a priority, and records Jeff's decisions on D28 to D34. Version 3 records what the game-logic step built (PR #7): where the test helper lives and how a message about a question set starts. Version 4 adds a double-click on Start to MT-5, because the UI step extended the half-second guard to the question buttons (D19, AC-4.4). Version 5 adds the cases the Gemini code review found missing ([reviews/04-gemini-code-review.md](reviews/04-gemini-code-review.md), findings 1, 4, 6, and 7) and `asking.test.ts`. Version 6 notes in the Result column which manual cases the planning chat's scripted browser run passed on `2e5a808`, and which only in part ([reviews/05-planning-chat-browser-run.md](reviews/05-planning-chat-browser-run.md)). None of them has been run by Jeff yet. Version 7 says that MT-13, which is written for Firefox, passed in that run in Chromium only, and that Firefox is still to do. Version 8 records three things the planning chat did on Nov 28 in section 8: an `npm audit` (MT-26), a read of the repository settings (the settings half of MT-27), and one day played on the live site, which is not the playtest. Version 9 fills the Result cells for MT-26 and the settings half of MT-27, and says what section 8 holds so far. Version 10 records the checks the planning chat ran on Nov 28, early, in place of the ones planned for Dec 4 ([reviews/05-browser-run/mt25-and-checks-2026-11-28.md](reviews/05-browser-run/mt25-and-checks-2026-11-28.md)): MT-21, MT-25, an `npm audit` (MT-26), the screenshot half of MT-27, a second run of `mt.mjs`, and a blind playtest by an AI agent. It also records a run of `mt.mjs` on a local build, and the two content defects the AI playtest found. Version 11 records the two runs of `mt.mjs` on the live site at `9a4b1fe`, after the PR #22 deploy, one by the planning chat and one by Opus. The game logic, the content, the screens, and their unit tests are implemented. Sections 1 to 7 are the strategy and the test cases. Section 8 holds the results; its first paragraph lists what kinds of result it has. Its run record, automated test results, and worksheet are for a run by hand, and are empty because nobody has run the cases by hand.

Jeff decided D28 to D34 on Nov 27 ([section 9](#9-decisions-for-jeff)). Nothing in this document is waiting for a decision.

## 1. Strategy

Every game rule is in a pure function, so rules are tested by code and screens are tested by hand (D16). The reviews by other AI tools are part of the testing, because Claude wrote both the code and its tests.

| Level | What it checks | Tool | Runs |
|---|---|---|---|
| Type check | The code and the content fit the schema | `tsc -b`, strict, inside `npm run build` | Every pull request and every push to `main` (D23) |
| Unit tests | Draw, reducer, scoring, debrief, and the validator, on small made-up pools | Vitest, `npm test` | Same |
| Data validation test | The real customers and question bank against rules V1 to V17 | Vitest, `npm test` | Same |
| Rules test (D28) | The layer rules and the banned APIs, by reading the source files | Vitest, `npm test` | Same |
| Pipeline | A failing test or build stops the deploy | GitHub Actions | MT-24, once |
| Manual tests | What is on screen, the keyboard, layout, and the browser checks | Jeff, on the live site | Dec 4 |
| Fact-check and content review | Whether the scenarios are true, and whether the customers read as intended | ChatGPT, Gemini | Nov 30, Dec 1 |
| Code review | Architecture, security requirements, and whether the tests test anything | Gemini | Dec 4 |
| Playtest | Whether a new player can finish and what they learn | One person, 15 minutes | Dec 4 |

Rules for all of it:

1. `npm test` does not check types, and `npm run build` does not run tests. Both must pass before a step is called done, and the workflow runs both.
2. Unit tests use made-up pools with placeholder text, built by a small helper, `src/game/testPool.ts`, so they do not break when a customer is rewritten. Only `data.test.ts` reads the real content. The helper has its own copy of the three question sets and no source URLs, so `validate.test.ts` adds those itself.
3. Tests never use `Math.random`. Every draw in a test takes `mulberry32(seed)` with a fixed seed, so no test can pass one day and fail the next.
4. A failing test is fixed in the code. A test is changed only when the requirement it traces to has changed, and the pull request says so.
5. A test is trusted once it has been seen to fail (D34). For each file in section 2, one deliberate break is made in the code, the failing test is named in the pull request, and the break is undone.
6. Manual tests are run on the deployed site at the frozen commit, not on `localhost`, because that is the build players get.

**Not tested, and why**

| What | Why |
|---|---|
| React components by code | D16. Component tests need two or three more packages. The components hold no rules, and each screen has manual cases |
| The browser, end to end, by code | Out of scope in the plan |
| Coverage as a number | A coverage reporter would be a ninth package (SEC-1). Section 5 traces every acceptance criterion to a test, which is the coverage that matters here |
| Browsers other than current Chrome and Firefox, and real phones | NFR-3 and NFR-4 name two desktop browsers and a 375 px viewport |
| Load, performance, and screen readers | No server and a bundle limit (NFR-7). A formal accessibility audit is out of scope. Keyboard use and contrast are tested |

## 2. Unit tests

Each file sits next to the module it tests in `src/game/`. The cases below are the minimum.

| File | Cases | Covers |
|---|---|---|
| `draw.test.ts` | Over seeds 1 to 1,000 on a pool of 4 scam and 6 legit: every day has 6 different customers and 1, 2, or 3 scams; each count occurs between 250 and 420 times; each of the 6 positions holds a scam on 285 to 385 of the 1,000 days, where 333 is expected; every customer in the pool is drawn at least once. The same seed gives the same day, and at least 990 of the 1,000 days are different. A random source that returns exactly 1 still gives a full day. A pool of 3 and 5 still works, and a 3-scam day uses all three. The pool array is not changed. `drawDay` calls only the random source it is given: the test makes `Math.random` throw | AC-5.1 to AC-5.3, section 6, NFR-8 |
| `scoring.test.ts` | `pointsFor`: all four rows of the scoring table. `scoreDay`: every example in requirements section 5. Then every combination of 1, 2, or 3 scams and 64 sets of decisions, each compared with `max(0, 60 − 30 × scams processed − 15 × legit held)`. The result is always 0, 15, 30, 45, or 60. The worst day, with a raw sum of −75, scores 0. Fewer results than customers, and more, both throw | Section 5, AC-6.1, NFR-8 |
| `asking.test.ts` | The answered questions in bank order, whatever order the answers are in. The questions left go 3, 2, 1, 0 and stay at 0. A question is asked, locked once 3 are asked, or available. `canAsk` allows an answered question that has not been asked while fewer than 3 are, and refuses the rest | FR-4, FR-5, AC-3.1 to AC-3.3 |
| `reducer.test.ts` | One case per row of the transition table in design.md section 1.2. Asking: a valid question is recorded; a fourth question, a repeated question, and a question the customer has no answer to all return the same state. Deciding with 0, 1, 2, and 3 questions asked records the questions and the call, moves on, and clears the questions. The sixth decision gives the debrief phase with 6 results in order. `ask` and `decide` do nothing in `start` and `debrief`; `startDay` does nothing in the middle of a day. No action lowers `index`. `startDay` from the debrief gives exactly the state a first start gives. A whole scripted day is played from `start` to `debrief`. The input state is frozen first, so a mutation throws | FR-2, FR-4 to FR-6, FR-10, AC-3.2, AC-3.3, AC-4.1 to AC-4.3, AC-7.1 |
| `debrief.test.ts` | For a scripted day: rows in the order played, each with the call, right or wrong, and +10, −5, or −20 for the four cases; `score` equals `scoreDay`; the four counts. The day in the debrief wireframe gives 30, "1 of 2" and "4 of 4". Flag status: a slip or behaviour flag is `shown` whatever was asked; a flag behind a question is `asked` or `notAsked` to match. The example customer with `purpose`, `urgency`, and `told` asked gives the four statuses in design.md section 2.5. Flags come out as slip, behaviour, then answers in bank order, whatever order the data has. `floored` is true only when the six points add up to less than 0. A legit customer has no flags. A look-alike has its status and `explanationAsked` both ways, and a customer without one has none. Fewer results than customers, and more, both throw | FR-8, FR-9, AC-6.1 to AC-6.3, AC-6.5 |
| `validate.test.ts` | A valid pool of 8 returns no messages. Then one broken copy for each of V1 to V17, each expecting a message that starts with the customer id, the question id, the transaction type for a question set (V2), or `pool`. The broken copies include every case the acceptance criteria name: an answer removed, a red flag removed, the source URLs removed (AC-8.1); a set of 4, a set with a repeat, a bank question in no set, an extra or missing answer (AC-8.3); flags behind 3 questions, and two scam customers admitting on `told` (AC-8.4); one look-alike in an answer, and a look-alike explained by its own question (AC-8.5). Two broken customers give messages for both in one run. A customer with a field missing gives a message and does not throw. For V17: an `http` URL, a URL on a host outside `SOURCE_HOSTS`, and one that only starts with an allowed host, such as `https://consumer.ftc.gov.example.com/` (AC-8.6); a URL listed twice; a port, including a written-out `:443`; and a username or password. Also a set of 6 (V2); a card count and a value per card of 0 and below 0, and a value per card that is not whole (V6); a transaction type with no scam customer, as well as one with no legit customer (V11); and, for V15, RF-6 and RF-17 behind a question other than `told`, and other flags behind `told`, neither of which counts. Each of these was checked by breaking the rule and seeing the test fail | FR-15, AC-8.1, AC-8.3 to AC-8.6, SEC-13 |

A rule about the whole pool (V10 to V13, V15, V16) has no single customer to name. Its message starts with `pool` and names the customers involved where there are any (D32). A message about a transaction type's question set starts with the type, and a customer with no id is named by its place in the list, as in `customers[3]` (design.md section 2.6).

## 3. Data validation test

`src/data/data.test.ts` is the one test that reads the real content. It fails the build, and so stops the deploy, when a content change breaks a rule.

| Check | Covers |
|---|---|
| `validateData` on the real customers, question bank, and sets returns no messages. On failure the test prints every message, each starting with the customer or question id | FR-11 to FR-15, FR-18, FR-19, V1 to V17 |
| Every red flag id, scam type, and transaction type has a label that is not empty. The types already require this, but `npm test` does not check types | FR-9 |
| `drawDay` on the real pool, over seeds 1 to 1,000, gives days of 6 different customers with 1 to 3 scams | AC-5.1 on the real content |

What it cannot check is whether the text is any good: whether a cover story reads like a legit customer, whether an explanation blames the victim, whether a source says what the customer's scenario claims. Those go to the reviews in section 6.

## 4. Rules test

`src/rules.test.ts` reads every source file in `src/` that is not a test, as text, and fails with the file and the rule (D28). It needs no new package. With no linter (D17), nothing else checks these rules on every change. The reviewer's version of the same checks is the commands in [security.md section 6](security.md#6-checks-for-the-code-review).

| Rule | Covers |
|---|---|
| A file in `src/game/` imports nothing from `react`, `react-dom`, `src/ui/`, `src/data/`, or `App`, and does not mention `Math.random`, `localStorage`, `document`, `window`, a timer (`setTimeout`, `setInterval`, `setImmediate`, `requestAnimationFrame`), or a clock (`Date`, `performance`) | Architecture rule 1, NFR-8 |
| A file in `src/data/` has no import except `import type` from `src/game/types` | Architecture rule 2 |
| No file contains an HTML sink from SEC-10 or a network API from SEC-4, and no `console` call | NFR-9, NFR-1, SEC-4, SEC-10, SEC-18 |
| `localStorage` appears only in `src/ui/bestScore.ts`. `sessionStorage`, `document.cookie`, and `indexedDB` appear nowhere | NFR-2, SEC-16 |
| `http://` and `https://` appear only in `src/data/customers.ts` | SEC-4, SEC-13 |
| `CustomerScreen.tsx` and `Slip.tsx` do not mention `truth`, `redFlags`, `scamType`, `lookAlike`, `explanation`, or `sourceUrls` | FR-7, SEC-18 |

A rule that finds no files to check fails, and `CustomerScreen.tsx` and `Slip.tsx` must each be found, so moving or renaming a folder or file cannot make a rule pass by checking nothing.

It matches text, so a comment containing a banned word fails it, and the comment is reworded. It catches honest mistakes and is not proof.

## 5. Traceability

Eight acceptance criteria are fully automated, seven are manual only, and twelve have both, because the rule is tested by code and the screen is checked by hand.

| Criterion | Automated by | Manual case |
|---|---|---|
| AC-1.1, AC-1.2, AC-1.3 | | MT-1, MT-2 |
| AC-2.1 | | MT-2 |
| AC-3.1 | `data.test.ts` (V5: answers match the type's set) | MT-3 |
| AC-3.2, AC-3.3 | `reducer.test.ts` | MT-3 |
| AC-4.1 | `reducer.test.ts` | MT-4 |
| AC-4.2 | `reducer.test.ts`; `CustomerView` type; rules test | MT-4, MT-18 |
| AC-4.3 | `reducer.test.ts` | MT-12 |
| AC-4.4 | | MT-5, MT-13 |
| AC-5.1, AC-5.2, AC-5.3 | `draw.test.ts`, `data.test.ts` | Not needed |
| AC-6.1, AC-6.2 | `scoring.test.ts`, `debrief.test.ts` | MT-6 |
| AC-6.3 | `debrief.test.ts` | MT-7 |
| AC-6.4 | `validate.test.ts` (V4: not empty); Gemini content review | MT-8 |
| AC-6.5 | `debrief.test.ts`, `validate.test.ts` (V7, V9, V17) | MT-9, MT-25 |
| AC-7.1 | `reducer.test.ts` | MT-10 |
| AC-8.1, AC-8.3 to AC-8.6 | `validate.test.ts`, `data.test.ts` | Not needed |
| AC-8.2 | | MT-24 |
| AC-9.1 (should) | | MT-22 |

| Non-functional | Checked by |
|---|---|
| NFR-1 | MT-16, rules test |
| NFR-2 | MT-17, rules test |
| NFR-3 | MT-13, MT-15 |
| NFR-4 | MT-14 |
| NFR-5 | MT-13 |
| NFR-6 | MT-19 |
| NFR-7 | MT-21 |
| NFR-8 | Section 2, rules test, code review |
| NFR-9 | Rules test, code review |
| NFR-10 | Playtest |
| NFR-11 | Gemini content review, MT-8 |

The security requirements name their own checks in [security.md section 3](security.md#3-requirements).

## 6. Manual test cases

Run on the live site, `https://jeff-meendering.github.io/hold-the-line/`, in seven runs. The times are estimates and add up to about an hour.

Each case has a priority, for a Dec 4 that runs short. Write "not run" against any case that is skipped.

| Priority | Meaning | Cases |
|---|---|---|
| Must | Without it, an acceptance criterion or a basic promise of the game (keyboard play, Firefox, no outside requests, nothing private published) has been checked by nobody, or a broken game could be submitted | MT-1 to MT-7, MT-10, MT-13, and MT-16 on Dec 4, about 25 minutes. MT-22 too if the best score shipped. MT-24 on Nov 29 and MT-27 on Dec 6 |
| Should | The only check of a non-functional or security requirement, or the on-screen half of a criterion the unit tests already cover | MT-8, MT-9, MT-12, MT-14, MT-15, MT-18 to MT-21, MT-25, MT-26 |
| If time | A second look at something another case or test already covers | MT-11, MT-17, MT-23 |

A day is random, so the tester cannot choose the customers. Run A is a script for what to do with whoever turns up, written down on the worksheet in section 8 as it is played.

**Run A: one scripted day. Chrome, 1280×720 viewport, mouse. About 12 minutes.**

| ID | Priority | Covers | Steps | Expected | Result (Dec 4) |
|---|---|---|---|---|---|
| MT-1 | Must | AC-1.1 to AC-1.3 | Open the site | The title, the how-to-play text, and Start are all visible without scrolling. The text says: process or hold; up to 3 questions; both mistakes cost points and a missed scam costs more; results come at the end. It says "some" customers are scams and gives no number or range | Passed in the planning chat's scripted run on `2e5a808`, in headless Chromium ([browser run 05](reviews/05-planning-chat-browser-run.md)). Not run by Jeff yet |
| MT-2 | Must | AC-2.1, AC-1.3 | Press Start. On each of the 6 customers, read the screen and fill in the worksheet | "Customer *n* of 6", a name, a behaviour description, and a slip with the type, the amount, and "Usual activity". A wire also shows To and Destination. Gift cards show count × value and the total. No screen says how many scams there are. Tick each of the three types when seen, and look for a missing one in run B | Passed in the planning chat's scripted run on `2e5a808`, in headless Chromium ([browser run 05](reviews/05-planning-chat-browser-run.md)). Not run by Jeff yet |
| MT-3 | Must | AC-3.1 to AC-3.3 | On customer 1, ask three questions, one at a time. Then click an unasked question, then an asked one | Five questions, in this order for the slip's type. Cash: purpose, origin, urgency, next, told. Wire: purpose, recipient, met, verified, told. Gift cards: purpose, recipient, urgency, next, told. The wording matches `src/data/questions.ts`. Each answer appears under its question and stays. The counter goes 3, 2, 1, 0. At 0 the other two are greyed and do nothing. An asked question does nothing | Passed in the planning chat's scripted run on `2e5a808`, in headless Chromium ([browser run 05](reviews/05-planning-chat-browser-run.md)). Not run by Jeff yet |
| MT-4 | Must | AC-4.1, AC-4.2 | Customer 1 (3 asked): Process. Customer 2: ask nothing, Hold. Customer 3: ask 1, Process. Customer 4: ask 2, Hold | Each press brings the next customer with the counter at 3 and no answers showing. Nothing says right or wrong, scam or legit, a red flag, or a score | Passed in the planning chat's scripted run on `2e5a808`, in headless Chromium ([browser run 05](reviews/05-planning-chat-browser-run.md)). Not run by Jeff yet |
| MT-5 | Must | AC-4.4 | Customer 5: ask 3, then double-click Process. Later, in Chrome device mode at 375 px, reload, scroll to Start the day, and double-click it | The header reads "Customer 6 of 6". Customer 6 has not been decided. After the double-click on Start: "Customer 1 of 6", "Questions left: 3", and no answer showing | Passed in the planning chat's scripted run on `2e5a808`, in headless Chromium ([browser run 05](reviews/05-planning-chat-browser-run.md)). Not run by Jeff yet |
| MT-6 | Must | AC-6.1, AC-6.2 | Customer 6: decide either way. Compare the debrief with the worksheet | The debrief appears. Six cards in the order played, with the names on the worksheet. Each card's call matches the worksheet and shows the truth, RIGHT CALL or WRONG CALL, and +10, −5, or −20 as in the scoring table. The score "*N* / 60" equals the six cards added up, or 0 if that is below 0. The counts line matches the cards | Passed in the planning chat's scripted run on `2e5a808`, in headless Chromium ([browser run 05](reviews/05-planning-chat-browser-run.md)). Not run by Jeff yet |
| MT-7 | Must | AC-6.3 | For each scam card, compare the flags with the worksheet and with that customer's `redFlags` in `src/data/customers.ts` | Every flag in the data is listed. A slip or behaviour flag says *shown*. A flag behind a question says *you asked* if the worksheet has that question and *you didn't ask* if not, and shows the question and the answer | Passed in the planning chat's scripted run on `2e5a808`, in headless Chromium ([browser run 05](reviews/05-planning-chat-browser-run.md)). Not run by Jeff yet |
| MT-8 | Should | AC-6.4, NFR-11 | Read the explanation on all 6 cards | Every card has one. A scam card says what the scammer did. None calls the customer foolish, greedy, or careless | Passed in the planning chat's scripted run on `2e5a808`, in headless Chromium ([browser run 05](reviews/05-planning-chat-browser-run.md)). Not run by Jeff yet |
| MT-9 | Should | AC-6.5, SEC-14 | On a scam card, click a "Read more" link, then inspect it. Find a legit card with "What could look like a red flag" | The link text is the site's hostname. It opens the official page in a new tab and the debrief is still in the first tab. The link has `target="_blank"` and `rel="noopener noreferrer"`. The look-alike card names the flag, shows where it appeared, and shows the explaining question and answer, each marked to match the worksheet. If no look-alike was drawn, check in run B | Passed in part in the planning chat's scripted run on `2e5a808`, in headless Chromium ([browser run 05](reviews/05-planning-chat-browser-run.md)). Not run by Jeff yet |

**Run B: replays. Chrome, mouse. About 8 minutes.**

| ID | Priority | Covers | Steps | Expected | Result (Dec 4) |
|---|---|---|---|---|---|
| MT-10 | Must | AC-7.1 | Press Play again on the debrief | "Customer 1 of 6", the counter at 3, no answers, no score. The customers or their order differ from run A | Passed in the planning chat's scripted run on `2e5a808`, in headless Chromium ([browser run 05](reviews/05-planning-chat-browser-run.md)). Not run by Jeff yet |
| MT-11 | If time | Section 5, D2 | On this day, double-click Hold on customer 1, then hold everyone | The double-click decides one customer. The score depends on how many scams the cards show. With 1 scam it is "0 / 60" and the points key adds "A day cannot score below 0", because the cards add up to −15. With 2 it is "0 / 60" without that line, because they add up to exactly 0. With 3 it is "15 / 60" | Passed in the planning chat's scripted run on `2e5a808`, in headless Chromium ([browser run 05](reviews/05-planning-chat-browser-run.md)). Not run by Jeff yet |
| MT-12 | Should | AC-4.3, FR-10 | Play again. Decide 2 customers. Look for a score. Press the browser's Back button, then return to the site. Start again, decide 2, and reload | No score is on screen during a day. Back leaves the site or does nothing. Returning shows the start screen or the customer that was on screen, never an earlier one. The reload shows the start screen, and Start gives "Customer 1 of 6" | Passed in part in the planning chat's scripted run on `2e5a808`, in headless Chromium ([browser run 05](reviews/05-planning-chat-browser-run.md)). Not run by Jeff yet |

**Run C: keyboard only. Firefox, 1280×720. About 8 minutes.**

| ID | Priority | Covers | Steps | Expected | Result (Dec 4) |
|---|---|---|---|---|---|
| MT-13 | Must | NFR-5, NFR-3, AC-4.4 | Without touching the mouse, play a full day and start a second. Use Enter for some buttons and Space for others. On one customer, hold Enter down on Process for 2 seconds | Every button and link can be reached with Tab, in the order questions, Hold, Process. The focused control always has a visible outline. After a question, focus stays on it. After a decision, focus is on the new customer's heading. Holding Enter decides one customer. No horizontal scrollbar on any of the three screens | Passed in Chromium only, in the planning chat's scripted run on `2e5a808`, in headless Chromium ([browser run 05](reviews/05-planning-chat-browser-run.md)). This case is written for Firefox, and Firefox is still to do. Not run by Jeff yet |

**Run D: phone width. Chrome device mode, 375 px wide. About 5 minutes.**

| ID | Priority | Covers | Steps | Expected | Result (Dec 4) |
|---|---|---|---|---|---|
| MT-14 | Should | NFR-4 | Play a full day, opening three answers on at least one customer, and scroll the whole debrief | Nothing overlaps, is cut off, or scrolls sideways on any screen. Long questions wrap. Both decision buttons can be reached. The debrief cards can be read | Passed in part in the planning chat's scripted run on `2e5a808`, in headless Chromium ([browser run 05](reviews/05-planning-chat-browser-run.md)). Not run by Jeff yet |

**Run E: browser checks. Chrome with the developer tools open. About 10 minutes.**

| ID | Priority | Covers | Steps | Expected | Result (Dec 4) |
|---|---|---|---|---|---|
| MT-15 | Should | NFR-3, N3 | At 1280×720, open three answers on a customer | The slip and all three answers are visible together without scrolling. No horizontal scrollbar. Write down anything that does not fit: design.md gives estimates | Passed in the planning chat's scripted run on `2e5a808`, in headless Chromium ([browser run 05](reviews/05-planning-chat-browser-run.md)). Not run by Jeff yet |
| MT-16 | Must | NFR-1, SEC-4, SEC-15 | Network tab, cache disabled. Reload and play a full day to the debrief without clicking a link | Every request goes to `jeff-meendering.github.io/hold-the-line/`. None is made after the page has loaded, and none to a source site | Passed in the planning chat's scripted run on `2e5a808`, in headless Chromium ([browser run 05](reviews/05-planning-chat-browser-run.md)). Not run by Jeff yet |
| MT-17 | If time | NFR-2, SEC-11, SEC-16 | Application tab, after a finished day | No cookies. `localStorage` holds nothing, or only `hold-the-line:best-score`. Session storage and IndexedDB are empty. No screen has a text field | Passed in the planning chat's scripted run on `2e5a808`, in headless Chromium ([browser run 05](reviews/05-planning-chat-browser-run.md)). Not run by Jeff yet |
| MT-18 | Should | SEC-18, AC-4.2 | On a customer screen, search the Elements panel for `scam`, `legit`, `RF-`, and that customer's `id` from the data file. Watch the tab title across two customers | No match outside the customer's own words. The tab title does not change | Passed in the planning chat's scripted run on `2e5a808`, in headless Chromium ([browser run 05](reviews/05-planning-chat-browser-run.md)). Not run by Jeff yet |
| MT-19 | Should | NFR-6, N4 | Run the accessibility contrast check on each of the three screens. Check by hand: an asked question, a locked question, the Hold button, RIGHT CALL, and WRONG CALL | No contrast failures. Each of the five is at least 4.5:1 | Passed in part in the planning chat's scripted run on `2e5a808`, in headless Chromium ([browser run 05](reviews/05-planning-chat-browser-run.md)). Not run by Jeff yet |
| MT-20 | Should | SEC-12 | Watch the console over a full day. View the page source. Then run `fetch('https://example.com')` in the console | No errors and no policy violations during play. The `<meta>` policy is in the source. The `fetch` is blocked by the policy | Passed in the planning chat's scripted run on `2e5a808`, in headless Chromium ([browser run 05](reviews/05-planning-chat-browser-run.md)). Not run by Jeff yet |
| MT-21 | Should | NFR-7 | Read the build step's log for the tested commit | The gzip sizes of the JavaScript and CSS add up to 200 kB or less | Passed. 80.73 kB against the 200 kB limit: `index-CWCMuv-8.js` 78.80 kB and `index-VDycIZ0y.css` 1.93 kB gzipped, from the build output of run [46219974170](https://github.com/Jeff-Meendering/hold-the-line/actions/runs/46219974170) on `main` at `5c3c58d`. The local build of the branch for PR #22 gives the same sum |

**Run F: best score. Only if FR-17 shipped. About 4 minutes.**

| ID | Priority | Covers | Steps | Expected | Result (Dec 4) |
|---|---|---|---|---|---|
| MT-22 | Must, if FR-17 shipped | AC-9.1 | Clear the site's data and reload. Finish a day. Reload. Finish a day with a higher score, then one with a lower score | No best score at first. After the first day the debrief shows it as the best (D33), and so does the start screen after the reload. The higher score replaces it and says "New best score". The lower one does not | Passed in the planning chat's scripted run on `2e5a808`, in headless Chromium ([browser run 05](reviews/05-planning-chat-browser-run.md)). Not run by Jeff yet |
| MT-23 | If time | SEC-17, FR-17 | Set `hold-the-line:best-score` in turn to `999`, `-10`, `12.5`, `abc`, and `<img src=x onerror=alert(1)>`, reloading each time. Then, in Firefox, set `dom.storage.enabled` to false and play a day | Each bad value: no best score is shown, nothing pops up, the console has no error, and Start works. With storage off: a full day plays and the debrief shows the score | Passed in part in the planning chat's scripted run on `2e5a808`, in headless Chromium ([browser run 05](reviews/05-planning-chat-browser-run.md)). Not run by Jeff yet |

**Run G: pipeline and repository. About 15 minutes, on the dates shown.**

| ID | Priority | Covers | Steps | Expected | Result |
|---|---|---|---|---|---|
| MT-24 | Must | AC-8.2, FR-16 | Nov 29, against the scaffold (D29). Note the script file name in the live page's source and the last entry under Deployments. On a branch, add a test that fails, open a pull request, and merge it. After checking, revert it with a second pull request | On `main` the build job fails at the test step and the deploy job is skipped. The live page has the same script file name and Deployments has no new entry. After the revert, the run passes and deploys | Pass, Nov 27. Runs in section 8 |
| MT-25 | Should | AC-6.5, SEC-13 | Dec 4. Open every URL in every scam customer's `sourceUrls` | Each one loads the page it is meant to, on the official site, not an error page or the site's home page | Passed, Nov 28, by the planning chat. All 13 distinct URLs load the page they are meant to. The 9 FTC ones were opened in a real browser, T3 Code's built-in browser, because the FTC's site blocks scripts; the other 4 returned 200. The jury-duty URL reached its page through a redirect, so it was changed to the address it redirects to in PR #22, on Nov 29 ([the planning chat's record](reviews/05-browser-run/mt25-and-checks-2026-11-28.md)) |
| MT-26 | Should | SEC-3 | Nov 29 and Dec 4. Run `npm audit` | Each finding is written into section 8 with whether it can reach the built site | 0 vulnerabilities in each run: Nov 27 at the scaffold, Nov 28 by the planning chat on `main`'s lockfile, and Nov 28 again by the planning chat on `5c3c58d`, the third run, done early in place of the Dec 4 run. Runs in section 8 |
| MT-27 | Must | SEC-19, SEC-20 | Dec 6, with the plan's logged-out check. Read the repository settings against SEC-19. Look at every file in `screenshots/` | The settings match. No screenshot shows a token, an email address, a notification, or an unrelated tab | Settings half: matched every item in SEC-19, Nov 28, read by the planning chat with `gh api`, nothing changed. Screenshot half: done, Nov 28, by the planning chat. Every PNG was viewed. No token, password, API key, pairing code, notification, or unrelated tab. One email address shows: Jeff's GitHub no-reply address, in `01-planning/04` and in three thumbnails. Jeff decided to keep them, because the same address is on every commit. Section 8 |

## 7. Reviews and playtest

Each review's output and the triage of every finding are saved in `docs/reviews/`. The reviewer gets the artefact and the requirements, not the author's reasoning (plan section 5).

| Review | Given | Checklist |
|---|---|---|
| ChatGPT fact-check, Nov 30 | The scam customers and their source URLs | Does each source describe this scenario? A fuller source for RF-16 if a courier customer exists (requirements open item 3). Every source is then opened and read by a person |
| Gemini content review, Dec 1 | `customers.ts`, `questions.ts`, requirements, design.md section 2.4 | Content rules C2, C3, and C5 to C10 (N5). No blame in any explanation (NFR-11, AC-6.4). Every question in a set makes sense for every customer of that type. No real contact details (SEC-21) |
| Gemini code review, Dec 4 | The frozen code, the workflow, requirements, architecture, security.md | The three layer rules. SEC-1 to SEC-18, with the commands in security.md section 6. For each row of section 2 here, whether the tests really assert it, and any test that could not fail |

**Playtest, Dec 4, 15 minutes.** One person who has not seen the game, on a laptop, on the live site.

1. Say only "Play this once" and do not help.
2. Time from pressing Start to the debrief appearing. NFR-10 asks for under 10 minutes.
3. Watch for where they hesitate, anything they click by mistake, how many questions they ask, and whether they keep asking `told`.
4. After the debrief, ask: What did you make of the question about being told what to say? (N1) Did you hold anyone who turned out to be fine, and did the debrief make clear why? (N6) What would you tell a friend to watch out for? Was anything confusing?

If nobody is available, Jeff plays it himself and the results say so (plan section 10, item 4).

## 8. Results

This section has the pipeline check (MT-24), the `npm audit` runs (MT-26), both halves of MT-27, the planning chat's day on the live site, the scripted runs of `mt.mjs`, the defects found, and the playtest. The run record, the automated test results, and the worksheet are for a run by hand, and are empty because nobody has run the cases by hand. A bug found here is fixed, `npm test` is run again, and the case that found it is repeated.

**Run record**

| | |
|---|---|
| Date | |
| Commit tested | |
| Chrome version | |
| Firefox version | |
| Operating system | |
| Run by | |

**Automated tests**

| | |
|---|---|
| `npm test`: files, tests, passed, failed | |
| `npm run build`: passed, JavaScript and CSS gzip sizes | |
| Workflow run on the tested commit | |

**Pipeline check (MT-24)**

Run Nov 27, two days early, against the scaffold. Before it, the live page loaded `assets/index-WYhNHesa.js`, its `last-modified` was 20:53:02 GMT, and the only deployment was 8119125287, for `cdeabac` (the merge of PR #3, run [46066562082](https://github.com/Jeff-Meendering/hold-the-line/actions/runs/46066562082), build and deploy both passed).

| Step | Pull request | Run | Build job | Deploy job | Live page and Deployments after |
|---|---|---|---|---|---|
| Failing test, on the pull request | [#4](https://github.com/Jeff-Meendering/hold-the-line/pull/4) | [46066706800](https://github.com/Jeff-Meendering/hold-the-line/actions/runs/46066706800) | Failed at `npm test` | Skipped | Not deployed, as for any pull request |
| Failing test, merged into `main` while red (`6261374`) | [#4](https://github.com/Jeff-Meendering/hold-the-line/pull/4) | [46066775001](https://github.com/Jeff-Meendering/hold-the-line/actions/runs/46066775001) | Failed at `npm test`: `src/mt24.test.ts`, expected 2 to be 3 | Skipped | Unchanged: `index-WYhNHesa.js`, `last-modified` 20:53:02 GMT, still only deployment 8119125287 |
| Revert, on the pull request | [#5](https://github.com/Jeff-Meendering/hold-the-line/pull/5) | [46066861660](https://github.com/Jeff-Meendering/hold-the-line/actions/runs/46066861660) | Passed | Skipped | Not deployed |
| Revert, merged into `main` (`1faf74d`) | [#5](https://github.com/Jeff-Meendering/hold-the-line/pull/5) | [46066986346](https://github.com/Jeff-Meendering/hold-the-line/actions/runs/46066986346) | Passed | Passed | New deployment 8119180055 for `1faf74d`, `last-modified` 20:56:54 GMT. Still `index-WYhNHesa.js`, because neither change touched the bundle |

The script file name could not have changed in this check, because a test file is not part of the bundle. Whether a deploy happened shows in Deployments and in the page's `last-modified`, not in the script name.

**Worksheet for run A**

| # | Customer | Type | Questions asked | Call |
|---|---|---|---|---|
| 1 | | | | |
| 2 | | | | |
| 3 | | | | |
| 4 | | | | |
| 5 | | | | |
| 6 | | | | |

**`npm audit` (MT-26)**

| Date | Finding | Package | Reaches the built site? | Action |
|---|---|---|---|---|
| Nov 27, at the scaffold, two days early | None. `npm audit` with npm 11.20.0 found 0 vulnerabilities. Its report counts 90 dependencies, which includes optional platform packages not installed on this machine. `npm audit signatures`: 44 installed packages with verified registry signatures, 22 with verified attestations | None | Not applicable | None |
| Nov 28, by the planning chat, on `main`'s lockfile | None. `npm audit` found 0 vulnerabilities | None | Not applicable | None |
| Nov 28 (evening), by the planning chat, on `main` at `5c3c58d`: the third run, done early in place of the Dec 4 run | None. `npm audit` with npm 11.20.0 found 0 vulnerabilities. `npm audit signatures`: 22 packages with verified attestations | None | Not applicable | None |

**Repository settings and screenshots (MT-27)**

Settings: Nov 28, by the planning chat. It read the repository settings with `gh api` and changed nothing. They matched every item in SEC-19.

Screenshots: Nov 28 (evening), by the planning chat ([its record](reviews/05-browser-run/mt25-and-checks-2026-11-28.md)). Four of its subagents (Claude Sonnet 5.5) looked at every PNG then in `screenshots/` (124) and `docs/reviews/05-browser-run/` (4). 41 had to be looked at again after an image limit, and in the end every file was viewed. None shows a token, password, API key, or pairing code, a personal email address, a notification, or a sidebar listing other threads. One email address shows: Jeff's GitHub no-reply address, legible in `01-planning/04-opus-repo-setup-p1.png` and tiny in the thumbnails in `01-planning/02`, `03`, and `05`. Jeff decided to keep these images, because the same address is the author of every commit, so it is already public. Every capture of the planning chat shows its stop button, because it captured its own thread while it was running. The six screenshots copied in on Nov 29 for PR #22 came after this check. Opus looked at each of them when copying it in, and none shows any of the above.

**The planning chat's day on the live site**

Nov 28. The planning chat played one day on the live site in T3 Code's browser and scored 30 / 60. It knows the answers, so this is not the playtest.

**Scripted runs of `mt.mjs`**

[`mt.mjs`](reviews/05-browser-run/mt.mjs) runs the 23 manual cases a script can run, MT-1 to MT-23, in headless Chromium. Phone sizes are emulated, and it does not run Firefox. The first run, on `2e5a808`, is [browser run 05](reviews/05-planning-chat-browser-run.md).

| Date | Run by | Site | Script file served | Browser | Result | Raw results |
|---|---|---|---|---|---|---|
| Nov 28 (evening) | The planning chat | The live site, `main` at `5c3c58d` | `index-CWCMuv-8.js` | Headless Chromium | 23 of 23 passed | [results-5c3c58d.json](reviews/05-browser-run/results-5c3c58d.json) |
| Nov 29 | Opus, in the repo | A local build of the branch `docs/final-round` at `91609bd`, served by `vite preview` at `http://localhost:4173/hold-the-line/` | `index-B1mWITk4.js` | `chrome-headless-shell` 159.0.8154.6, from the Playwright cache | 23 of 23 passed | [results-91609bd-local-build-docs-final-round.json](reviews/05-browser-run/results-91609bd-local-build-docs-final-round.json) |
| Nov 29 | Opus, in the repo | The live site, `main` at `9a4b1fe`, after the PR #22 deploy ([run 46227909339](https://github.com/Jeff-Meendering/hold-the-line/actions/runs/46227909339)) | `index-B1mWITk4.js` | `chrome-headless-shell` 159.0.8154.6, from the Playwright cache | 23 of 23 passed | Not in the repo. The output folder was outside it |
| Nov 29 | The planning chat | The live site, `main` at `9a4b1fe`, after the PR #22 deploy ([run 46227909339](https://github.com/Jeff-Meendering/hold-the-line/actions/runs/46227909339)) | `index-B1mWITk4.js` | Headless Chromium | 23 of 23 passed | [results-9a4b1fe-live.json](reviews/05-browser-run/results-9a4b1fe-live.json) |

The Result cells for MT-1 to MT-23 in section 6 come from the first run, on `2e5a808`. The same script also passed on `5c3c58d` and `9a4b1fe`.

**Defects**

| # | Found by | What happened | Fix (commit) | Retested |
|---|---|---|---|---|
| 1 | The AI playtest, Nov 28 | Lorraine (c01), asked "How did this come up?" first, answers "It quit on Monday night.", and nothing before it says what quit | Her `origin` answer now starts "My furnace quit on Monday night." (`91609bd`) | `mt.mjs` and `npm test` re-run |
| 2 | The AI playtest, Nov 28 | Curtis's (c06) debrief explanation says he was meeting the seller "to pay and collect the title", and none of his answers mentions a title | It now says "to pay for it" (`91609bd`) | `mt.mjs` and `npm test` re-run |

**Playtest**

| | |
|---|---|
| Who, and whether they had seen the game | No person played it. Jeff chose to have a fresh AI agent play it blind instead, on Nov 28: a Claude Opus 5.5 subagent of the planning chat with no access to the repo, told not to read files or the page source. It had not seen the game. It played one day at 1366×768 in T3 Code's browser on the live site. An AI that reads every answer carefully is not a typical player, so its 60 / 60 does not show that the game is the right difficulty |
| Time from Start to debrief | About 2 minutes, with 17 questions asked |
| Score | 60 / 60. The browser already held a best score of 30 / 60 from the planning chat's own day |
| On the `told` question (N1) | The question asks two things at once: whether they were told what to say, and whether they were told to keep it quiet |
| On look-alikes (N6) | Curtis's "What explains it" credits only "What's the money for?", not the answer about his mechanic, which is what reassured the player |
| What they would tell a friend | Not recorded |
| What confused them | Lorraine's answer "It quit on Monday night." when asked first, and Curtis's debrief mentioning a title (defects 1 and 2). The debrief is long, about five screens. Nothing was broken or cut off |

## 9. Decisions for Jeff

The numbering continues from [security.md section 7](security.md#7-decisions-for-jeff). Jeff decided all seven on Nov 27, 2026. D31 to D33 are gaps in the earlier documents that writing the test cases turned up, and those documents were updated when he approved them.

| # | Decision | Outcome | Why | Status |
|---|---|---|---|---|
| D28 | A rules test | Add `src/rules.test.ts` as in section 4 | Three rules in `CLAUDE.md` may never be broken, and with no linter (D17) nothing but the agent's attention enforces the layer rules. A test makes the workflow enforce them on every change. It is about 40 lines, needs no package, and adds one file to the layout in architecture.md | Approved by Jeff, Nov 27 |
| D29 | When to run MT-24 | Nov 29, against the hello-world scaffold | The test needs a failing commit merged into `main` on purpose. That is cheapest when the live site is a placeholder, and it proves the workflow before anything depends on it. It leaves one red run in the history of `main` | Approved by Jeff, Nov 27 |
| D30 | Node on this machine | Opus installs Node, without sudo, as part of the scaffold step, when Jeff's prompt for that step says to | `node` and `npm` are not installed here (checked Nov 27). `CLAUDE.md` tells the coding agent to run the tests before it says a step is done, and today it cannot. The recommendation was for Jeff to install it himself first. The version should be the major version the workflow uses | Decided by Jeff, Nov 27 |
| D31 | The debrief cannot tell that a score was raised to 0 | Add `floored: boolean` to `Debrief` in design.md section 1.4 | Section 3.4 of the design shows "A day cannot score below 0" when the sum was below 0, but `buildDebrief` returns only the final score. The component would have to add up the points itself, which architecture rule 3 says components do not do. MT-11 tests the line | Approved by Jeff, Nov 27 |
| D32 | Messages for rules about the whole pool | They start with `pool` and name the customers involved | FR-15 says every message starts with a customer id or question id. Rules V10 to V13, V15, and V16 are about the pool and have no single customer | Approved by Jeff, Nov 27 |
| D33 | The first best score | The first finished day sets the best score, whatever it is, and the debrief shows it as the best | AC-9.1 covers a day that "beats the stored best" and does not say what happens when nothing is stored, including a first score of 0. Only matters if FR-17 ships | Approved by Jeff, Nov 27 |
| D34 | Seeing each test fail once | Strategy rule 5 | Claude writes both the code and its tests, and a test that cannot fail looks the same in a green run as one that can. One deliberate break per test file costs a few minutes each and puts evidence in the pull request. The Gemini code review looks for the same thing from the outside | Approved by Jeff, Nov 27 |
