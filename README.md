# Hold the Line

A browser game where you play a bank teller trying to spot customers who are being scammed.

**Play it:** https://jeff-meendering.github.io/hold-the-line/

This is my final project for a course on AI-assisted software engineering ([assignment](docs/assignment.md)). Several AI tools wrote the documents, the code, the content, and the reviews. A planning chat drafted the prompts and recommended the decisions, and I approved them or changed them. For many smaller choices I told it to decide, and it said what it had chosen (for example, my "Just give me whatever" in [this screenshot](screenshots/01-planning/08-planning-chat-full-revision-prompt-p1.png)). The record of every step is in [docs/ai-log.md](docs/ai-log.md).

## 1. Project Overview

### What the game is

Six customers come to your window, one at a time. Each wants to withdraw cash, send a wire, or buy bank-issued Visa gift cards. Some are doing ordinary banking. Some are being coached over the phone by a scammer and arrive with a cover story. For each customer you read the slip, notice how they act, ask up to 3 of 5 questions, and then process the transaction or hold it. You find out how you did only at the end of the day.

The point is to teach the red flags of coached-victim fraud. Each red flag is tied to an FTC or FinCEN source ([requirements.md section 7](docs/requirements.md#7-red-flags)).

### Main features

- A pool of 10 scripted customers, 4 scam and 6 legit. Each day draws 6 of them with 1 to 3 scams, and the player is not told how many ([requirements.md section 6](docs/requirements.md#6-day-draw-rules-d3)).
- Four scam types: family emergency, government imposter, romance, and bank impersonation. Each scam customer has a cover story, and each type of transaction has scam and legit customers.
- Legit look-alikes: legit customers who show something that looks like a red flag until another answer explains it.
- One shared bank of 8 questions. Every customer with the same kind of transaction is offered the same 5, so the questions on offer say nothing about the customer.
- Nothing about right or wrong is shown until the debrief: no score, no colour, no hint.
- A debrief that lists each customer, your call, the truth, each red flag marked *shown*, *you asked*, or *you didn't ask*, a short explanation, and links to the sources.
- Scoring that punishes both mistakes: +10 for a right call, −5 for holding a legit customer, −20 for letting a scam through ([requirements.md section 5](docs/requirements.md#5-scoring-rules-d1-d2)).
- A best score kept in `localStorage`, and a replay button.
- Made to work by keyboard and at phone width, and to make no network requests after the page loads. So far this has been checked in Chromium only (see the known limitations).

### Screenshots

| Start screen | A customer, three questions asked |
|---|---|
| ![Start screen](screenshots/07-final-app/01-start-screen.png) | ![Customer screen with three answers](screenshots/07-final-app/03-customer-three-answers.png) |

| Debrief: a scam customer | Debrief: a legit look-alike |
|---|---|
| ![Debrief card for a scam customer](screenshots/07-final-app/07-debrief-scam-card.png) | ![Debrief card for a legit look-alike](screenshots/07-final-app/08-debrief-legit-card.png) |

All 12 screenshots of the finished app, including the phone width, are in [screenshots/07-final-app/](screenshots/07-final-app).

### Run and test it locally

You need Node and npm. The workflow and my machine use Node 26.13.1.

```sh
npm ci           # install exactly what package-lock.json says
npm run dev      # dev server, at /hold-the-line/ on the address Vite prints
npm test         # the unit tests, the data validation test, and the rules test
npm run build    # type check, then build into dist/
npm run preview  # serve the built site, with the Content-Security-Policy on
```

`npm test` does not check types, and `npm run build` does not run the tests, so run both. On the current `main` the suite is 11 test files and 165 tests.

The manual test cases are in [test-plan.md section 6](docs/test-plan.md#6-manual-test-cases).

## 2. Architecture Summary

A static single-page app with no backend, served from GitHub Pages. The full design is in [architecture.md](docs/architecture.md) and [design.md](docs/design.md).

**Stack:** Vite 8.4.0, React 19.3.1, TypeScript 7.0.2 in strict mode, and Vitest 5.1.2. These and four supporting packages are the only eight dependencies ([architecture.md section 5](docs/architecture.md#5-dependencies)). One GitHub Actions workflow tests, builds, and deploys.

**Three layers**, with imports pointing one way:

| Layer | What it holds | Rule |
|---|---|---|
| `src/game/` | The draw, the reducer, scoring, the debrief, which questions can be asked, and the content validator | Pure TypeScript. No React, DOM, randomness, timers, or storage |
| `src/data/` | The 10 customers, the question bank, and the labels | Text and numbers only, typed by `src/game/types.ts` |
| `src/ui/` and `App.tsx` | The three screens and the slip | The only code that touches React, the DOM, `Math.random`, or `localStorage` |

**The decisions that mattered most:**

1. **Hidden information is hidden by the types.** The customer screen gets a `CustomerView` with no truth, flags, or explanation, and the score exists only once the debrief builds it. Reading `customer.truth` on the customer screen is a compile error (T6).
2. **Randomness comes in at the edge.** `drawDay(pool, rng)` takes its random source, so the app passes `Math.random` and the tests pass a seeded generator (T3).
3. **Content is checked by code.** `validateData` checks every customer against the content rules at runtime, because Vitest does not check types. A broken customer fails `npm test` and names itself (T5, [design.md section 2.6](docs/design.md#26-validation-rules)).
4. **The layer rules are a test.** With no linter, `src/rules.test.ts` reads the source files and fails on a banned import or API (D28).
5. **A failing test stops the deploy.** Deploy runs only after the tests and the build pass, and only on `main`. This was tested by merging a failing test on purpose ([test-plan.md section 8](docs/test-plan.md#8-results)). The actions are pinned to commit SHAs, and the deploy job alone can write ([security.md](docs/security.md), SEC-5 to SEC-9).
6. **No component tests.** Every rule is in a plain function with unit tests, and what appears on screen is covered by manual test cases (D16).

## 3. AI Models and Tools Used

| Model or tool | Role | Why it got that role |
|---|---|---|
| **Claude Fable 5.2**, in the repo, through T3 Code, until Nov 28 | Wrote the plan, requirements, design, architecture, security, and test plan documents, and the first `CLAUDE.md`. Wrote the 10 customers, the red flag labels, and the data test | Documents and customer content are writing and judgment tasks ([plan.md section 5](docs/plan.md#5-ai-tools-and-roles)). The customers moved from Opus to Fable in [entry 12](docs/ai-log.md#12-the-ten-customers) for that reason. Fable stopped being available to me on Nov 28, and Claude Opus 5.5 took over this role ([plan.md section 5](docs/plan.md#5-ai-tools-and-roles)) |
| **The planning chat**, a separate chat: Claude Fable 5.2, then Claude Opus 5.5 from Nov 28, starting with its review of the README's pull request ([PR #15](https://github.com/Jeff-Meendering/hold-the-line/pull/15)) | Drafted every prompt with me, and reviewed the other tools' work at most steps. It checked [PR #14](https://github.com/Jeff-Meendering/hold-the-line/pull/14) and [PR #16](https://github.com/Jeff-Meendering/hold-the-line/pull/16) only after they were merged ([screenshot](screenshots/06-documentation/03-planning-chat-final-app-and-readme-prompt-p1.png), [screenshot](screenshots/06-documentation/10-planning-chat-fable-unavailable-p1.png)). Triaged Gemini's reviews [03](docs/reviews/03-gemini-content-review.md), [04](docs/reviews/04-gemini-code-review.md), [06](docs/reviews/06-gemini-final-review.md), and [07](docs/reviews/07-gemini-final-check.md), and checked ChatGPT's sources. On Nov 28 it ran `npm audit`, read the repository settings with `gh api`, and played one day on the live site ([test-plan.md section 8](docs/test-plan.md#8-results)). Captured the prompt screenshots through T3 Code's built-in browser, and the 12 screenshots of the finished app with a script in headless Chromium on the live site ([final-app.mjs](docs/reviews/05-browser-run/final-app.mjs), [entry 18](docs/ai-log.md#18-the-readme)). Wrote and ran the scripted browser checks: [mt.mjs](docs/reviews/05-browser-run/mt.mjs) plays the live site in headless Chromium and compares it with the data ([review 05](docs/reviews/05-planning-chat-browser-run.md)). Ran the final checks on Nov 28, early: the source links, `npm audit`, and a second run of `mt.mjs`. Had subagents look at every screenshot, and had a separate agent play the game blind ([its record](docs/reviews/05-browser-run/mt25-and-checks-2026-11-28.md), [entry 25](docs/ai-log.md#25-final-checks-ai-playtest-and-last-fixes)) | A reviewer outside the thread that did the work. It reads the repo and does not write to it: Opus copied its screenshots and its browser run in ([entry 11](docs/ai-log.md#11-prompt-screenshots-into-the-repo), [entry 17](docs/ai-log.md#17-prompt-screenshots-and-the-planning-chats-browser-run-into-the-repo), [entry 18](docs/ai-log.md#18-the-readme), [entry 19](docs/ai-log.md#19-final-docs-pass), [entry 22](docs/ai-log.md#22-last-cleanup-before-submission)). While it ran on Fable, its review of Fable's documents was not independent. On Opus, the same holds for Opus's work |
| **Claude Opus 5.5**, in the repo, through T3 Code | Set up the repo. Wrote the code and tests, the workflow, and the fix round on the code review ([entry 16](docs/ai-log.md#16-fix-round-on-the-code-review)), guided by `CLAUDE.md`. The exceptions are `customers.ts`, `labels.ts`, and `data.test.ts`, which Fable wrote, and Fable's own fix round on the customers ([entry 12](docs/ai-log.md#12-the-ten-customers), [entry 13](docs/ai-log.md#13-fix-round-on-the-ten-customers)). Copied screenshots into the repo. Drafted this README. From Nov 28 it also has Fable's role for the documents and the content, starting with the final docs pass ([entry 19](docs/ai-log.md#19-final-docs-pass)) | Implementation, kept apart from writing the content it is tested against. It took over Fable's role because Fable was no longer available to me, so from Nov 28 the same model writes the code and the content it is tested against |
| **Gemini 4 Neon**, through T3 Code | The independent content review ([review 03](docs/reviews/03-gemini-content-review.md)) and code review ([review 04](docs/reviews/04-gemini-code-review.md)), and the two final checks of the README, the code review fixes, and the customers ([review 06](docs/reviews/06-gemini-final-review.md), [review 07](docs/reviews/07-gemini-final-check.md)). It also installed nvm on my machine ([entry 9](docs/ai-log.md#9-scaffold-the-app-and-the-workflow)) | A different model, so Claude is not the only thing checking Claude's work |
| **ChatGPT**, GPT 6.1 Terra, in the browser | Fact-checked whether gift cards make sense at a teller window ([review 01](docs/reviews/01-gift-card-check.md)), and the four scam scenarios against public sources ([review 02](docs/reviews/02-chatgpt-scam-fact-check.md)) | Web search with a quoted source for every claim. The planning chat then checked the quotes against their pages. In the gift-card check it checked the FTC, FinCEN, OCC, CFPB, and Educational Systems FCU sources, and five other sources are still marked not verified ([review 01](docs/reviews/01-gift-card-check.md)). In the scenario fact-check it checked every quote but one ([review 02](docs/reviews/02-chatgpt-scam-fact-check.md)) |
| **T3 Code** | The app every agent ran in. Its built-in browser (Chromium) was used for the prompt screenshots and by Opus to look at the screens ([entry 14](docs/ai-log.md#14-the-three-screens)) | One place to run the threads, and a browser the agents could drive |
| **GitHub Actions, GitHub Pages, and the `gh` CLI** | Test, build, and deploy. Opus changed the repository settings named in the scaffold prompt ([entry 9](docs/ai-log.md#9-scaffold-the-app-and-the-workflow)) | No server to run, and a pull request per step |

I chose to send every prompt, and sometimes changed it first ([entry 10](docs/ai-log.md#10-game-logic)).

## 4. AI Engineering Analysis

Claude Opus 5.5 wrote this section from the AI log, at my request. I read it, but I did not rewrite it in my own words. Every claim links to where it can be checked.

### What the AI did well

- **Finding gaps in my own thinking when asked for them.** Asked to list the assumptions it had made, the first plan surfaced decisions I had not made: the day size, the scoring weights, the number of questions ([entry 2](docs/ai-log.md#2-first-plan-draft)). With the assignment in hand, Fable found a requirement neither of us had listed, user personas, and asked whether a teller sells gift cards at all ([entry 3](docs/ai-log.md#3-plan-revision)). That question became the first fact-check.
- **Working out consequences.** Fable worked out that the first scoring numbers allowed only four scores, 0, 20, 40, and 60. That led to the scoring change ([entry 8](docs/ai-log.md#8-security-test-plan-and-claudemd)). It worked out the odds a cover-story rule gives a player who asks blind ([entry 7](docs/ai-log.md#7-design-review-fixes-and-design-part-2)).
- **Checking before trusting the prompt.** My scaffold prompt said Node was not installed. Opus checked, found it installed, and compared that install against the official checksum rather than installing a third copy: there were already two ([entry 9](docs/ai-log.md#9-scaffold-the-app-and-the-workflow)). As the same prompt asked, it also looked up every action version and SHA again instead of copying them from the documents.
- **Making tests prove they can fail.** For every test file, Opus broke the code once and showed the test that failed ([entry 10](docs/ai-log.md#10-game-logic), D34). It found two layout bugs by looking at the page that no test could find ([entry 14](docs/ai-log.md#14-the-three-screens)).
- **Asking instead of guessing.** Before writing the screens, Opus found that my prompt clashed with an earlier decision about where the slip titles go, and asked ([entry 14](docs/ai-log.md#14-the-three-screens)).
- **Independent review that found real problems.** Gemini's content review found that asking the same three questions of every customer of a transaction type caught every scam ([review 03](docs/reviews/03-gemini-content-review.md), finding 3). Fable's own list of its two weakest customers had not named it ([entry 12](docs/ai-log.md#12-the-ten-customers)). Gemini's code review found validation rules no test covered. The planning chat confirmed this by breaking seven of those rules: all 145 tests still passed ([review 04](docs/reviews/04-gemini-code-review.md), finding 1).
- **Playing the game like a user.** The planning chat played the UI branch with real mouse events and found that a double-click on Start at phone width asked a question on the first customer. Opus had noted the risk but not tried it at that width ([entry 14](docs/ai-log.md#14-the-three-screens)).

### Where the AI failed or misled

**Invented or wrong facts**

- ChatGPT changed a quote. It quoted a credit union as selling gift cards "from any lobby teller", which is not on the page, after being asked to quote the source ([review 01](docs/reviews/01-gift-card-check.md)).
- In the scenario fact-check, the two Iowa Attorney General quotes were not real: ChatGPT cited a page that does not exist. Every other quote that was checked was exact, and one quote was not checked ([review 02](docs/reviews/02-chatgpt-scam-fact-check.md)).
- ChatGPT used a FinCEN case study as evidence that victims pay scammers with cashier's checks, but the quote is about a defendant buying them. The source does not support the claim it was attached to ([entry 4](docs/ai-log.md#4-gift-card-fact-check), [review 01](docs/reviews/01-gift-card-check.md)).
- Fable guessed two FinCEN PDF addresses from memory, and both returned 404 ([entry 5](docs/ai-log.md#5-requirements)).
- Fable described the planning chat's role in the plan with details I never gave it ([entry 3](docs/ai-log.md#3-plan-revision)).

**Plausible but incomplete work**

- The first plan missed every AI-workflow part of the assignment ([entry 2](docs/ai-log.md#2-first-plan-draft)). The cause was a handoff: the planning chat had the assignment, and neither it nor I passed it on.
- The first example customer followed every rule and was still too easy to be worth playing ([entry 7](docs/ai-log.md#7-design-review-fixes-and-design-part-2)).
- Fable worked from a checkout 9 commits behind `origin/main` and noticed only because two files were missing ([entry 8](docs/ai-log.md#8-security-test-plan-and-claudemd)).
- Opus committed a change after running only two test files. On its own, that commit fails the rules test and the type check ([entry 16](docs/ai-log.md#16-fix-round-on-the-code-review)).
- To see a test fail, Opus broke `bestScore.ts` on purpose and then ran `git checkout` on it to undo the break. The file was new and not yet committed, so `git checkout` did nothing and the break stayed in place. Opus noticed from the file-changed notice and undid the break by hand before committing ([entry 14](docs/ai-log.md#14-the-three-screens)).

**Doing more than asked**

- Fable drafted all 8 questions when asked for one example customer ([entry 6](docs/ai-log.md#6-architecture-and-design-part-1)). It drew unapproved proposals into the wireframes as if they were settled ([entry 7](docs/ai-log.md#7-design-review-fixes-and-design-part-2)). It came back with 13 decisions, six of them about things nobody had asked for ([entry 8](docs/ai-log.md#8-security-test-plan-and-claudemd)).
- Fable downloaded about 1.7 GB of container images without asking ([entry 6](docs/ai-log.md#6-architecture-and-design-part-1)). Opus downloaded the Node tarball and the Vite template without asking, after `CLAUDE.md` said to ask first ([entry 9](docs/ai-log.md#9-scaffold-the-app-and-the-workflow)).

**The planning chat's own failures**

- It reviewed the requirements with the first scoring numbers and did not catch the problem. I approved them on its review ([entry 8](docs/ai-log.md#8-security-test-plan-and-claudemd)).
- Its triage of the code review skipped the friction in Darius's answers. Opus disagreed, and I accepted that Opus and Gemini were right. Its reason for skipping part of finding 4 was wrong, and it skipped Ana with no reason given ([entry 16](docs/ai-log.md#16-fix-round-on-the-code-review), [review 04 triage](docs/reviews/04-gemini-code-review.md#triage)).
- It captured a screenshot while a reply was still being written, which had to be replaced ([entry 10](docs/ai-log.md#10-game-logic)).
- Its scripted browser run reported MT-13 as passed. That case is written for Firefox, and the run used Chromium ([entry 17](docs/ai-log.md#17-prompt-screenshots-and-the-planning-chats-browser-run-into-the-repo)). The test plan now says Firefox is still to do.
- In review 02 it wrote that 19 quotes were checked and 17 were exact, when its own table had about 27. Gemini caught it in [review 06](docs/reviews/06-gemini-final-review.md), finding 5, and the line now has a dated note ([review 02](docs/reviews/02-chatgpt-scam-fact-check.md)).
- Some of its prompt screenshots end while its own reply was still being written: [`04-implementation/09-planning-chat-screenshot-capture-p1.png`](screenshots/04-implementation/09-planning-chat-screenshot-capture-p1.png), [`05-testing/04-planning-chat-fix-round-review-p1.png`](screenshots/05-testing/04-planning-chat-fix-round-review-p1.png), and [`05-testing/07-planning-chat-final-review-triage-p2.png`](screenshots/05-testing/07-planning-chat-final-review-triage-p2.png) ([review 07](docs/reviews/07-gemini-final-check.md), finding 4). Every capture of the planning chat shows its stop button, because it captured its own thread while it was running.

**My own mistakes, which the AI followed**

- I sent the prompt that saved the first fact-check into the repo with its placeholders still in it. The prompt I sent to ChatGPT had none. That is why Fable did not have ChatGPT's sources and marked coaching as undocumented ([entry 5](docs/ai-log.md#5-requirements)).
- My scaffold prompt said Node was not installed when it was ([entry 9](docs/ai-log.md#9-scaffold-the-app-and-the-workflow)).
- I did not screenshot the two ChatGPT conversations, the gift-card check and the scenario fact-check ([entry 4](docs/ai-log.md#4-gift-card-fact-check), [entry 13](docs/ai-log.md#13-fix-round-on-the-ten-customers)).

### Tradeoffs and challenges

- **Speed against my own checking.** Every entry in the log before the Dec 4 checks is dated Nov 27 or 28, while the plan spread the same work over Nov 27 to Dec 5 ([plan.md section 9](docs/plan.md#9-schedule-25-hours)). The review rounds caught real bugs. The manual tests a script can run were run by script on each final round's build: by the planning chat on the live site, and by Opus on a local build and, after the last deploy, on the live site too. I did not run them by hand. No person playtested the game: by my choice, an AI agent played it blind instead ([test-plan.md section 8](docs/test-plan.md#8-results)).
- **The same model reviewing itself.** The planning chat and the in-repo writer were both Fable, and the review missed the scoring problem in Fable's numbers ([entry 8](docs/ai-log.md#8-security-test-plan-and-claudemd)). This README was also reviewed by the same model that drafted it: Opus drafted it, and the planning chat, by then on Opus, reviewed it ([PR #15](https://github.com/Jeff-Meendering/hold-the-line/pull/15)). Gemini brought independence. It re-checked the rewritten customers in [review 04](docs/reviews/04-gemini-code-review.md), and the code fixes in [review 06](docs/reviews/06-gemini-final-review.md). PRs #18 and #19 were written by Opus. PR #18 was checked only by the planning chat, also on Opus, until Gemini's [review 07](docs/reviews/07-gemini-final-check.md). For PR #19, the planning chat wrote the prompt from Opus's report on PR #18, and nobody checked PR #19 until review 07 ([screenshot](screenshots/06-documentation/16-planning-chat-pr-21-review-p1.png)).
- **A record written by the AI.** Most AI log entries were written by the AI that did the step. Their "What worked" sections say so. I did not write a view for each step, and my overall view is in section 5 ([ai-log.md](docs/ai-log.md)).
- **Thoroughness against length.** The documents are long. requirements.md was about 3,500 words against my 10-minute target ([entry 5](docs/ai-log.md#5-requirements)), and design.md is now just over 1,000 lines. Unasked proposals were handled by marking them Proposed. `CLAUDE.md`, which Fable wrote, tells the coding agent not to build anything marked that way ([entry 8](docs/ai-log.md#8-security-test-plan-and-claudemd)).
- **No component tests.** Leaving out component tests kept the dependencies at eight (D16). The cost was that a double-click bug in the UI was found by an agent playing the game, not by a test ([entry 14](docs/ai-log.md#14-the-three-screens)).

### Prompting that worked

- **Asking for unstated assumptions and a cut order as separate lists** ([entry 2](docs/ai-log.md#2-first-plan-draft)). The gaps came out as a list I could decide on.
- **A "Decisions for Jeff" list.** Decisions I had not made were tagged in the text where they came up, [D1] to [D10] in the requirements, and collected in a list at the end, each with a recommendation and a reason ([entry 5](docs/ai-log.md#5-requirements), [entry 6](docs/ai-log.md#6-architecture-and-design-part-1)). The numbering carried on to D34.
- **"Tell me if you disagree", after doing the work.** The pushback on the plan was useful ([entry 3](docs/ai-log.md#3-plan-revision)). Opus's disagreement over Darius changed my decision ([entry 16](docs/ai-log.md#16-fix-round-on-the-code-review)).
- **Requiring a quoted sentence for every source.** It is what made ChatGPT's changed quote and invented page detectable ([entry 4](docs/ai-log.md#4-gift-card-fact-check), [review 02](docs/reviews/02-chatgpt-scam-fact-check.md)).
- **"Break the code once and show me the test that fails"** ([entry 10](docs/ai-log.md#10-game-logic)). Breaking each test file once was still not enough, because Gemini later found rules no test covered. The fix round broke each new test's rule instead ([entry 16](docs/ai-log.md#16-fix-round-on-the-code-review)).
- **Fix lists the AI could work through item by item.** The plan revision was a numbered list of seven changes, most with a reason, and all seven were applied ([entry 3](docs/ai-log.md#3-plan-revision)). The customer fix round was a list keyed to Gemini's finding numbers, mostly without reasons. The reasons for findings 4 and 9 came in the follow-up, and every changed answer came back with its old and new text, as the prompt asked ([entry 13](docs/ai-log.md#13-fix-round-on-the-ten-customers)).
- **Giving reviewers the work and the rules, not the author's reasoning** ([plan.md section 5](docs/plan.md#5-ai-tools-and-roles)). Gemini found the question shortcut that the author's own self-assessment had missed ([review 03](docs/reviews/03-gemini-content-review.md)).

### Prompting that did not work

- **Summarising context instead of passing it on.** "The assignment grades the whole SDLC" produced a plan with none of the AI-workflow parts ([entry 2](docs/ai-log.md#2-first-plan-draft)).
- **Length limits.** "I should be able to read it in 10 minutes" was set once, for the requirements, and it was missed there ([entry 5](docs/ai-log.md#5-requirements)).
- **Scope words alone.** "Don't write any files yet" held ([entry 2](docs/ai-log.md#2-first-plan-draft)). "One example customer" did not: Fable treated anything it saw as needed for the asked-for work as in scope ([entry 6](docs/ai-log.md#6-architecture-and-design-part-1)).
- **A rule in a context file instead of in the prompt.** `CLAUDE.md` says to ask before downloading, and both Claude models still downloaded things without asking ([entry 8](docs/ai-log.md#8-security-test-plan-and-claudemd), [entry 9](docs/ai-log.md#9-scaffold-the-app-and-the-workflow)).
- **A constraint that fought a rule.** My UI prompt said not to change `src/game/`. That pushed a game rule into the UI layer, against `CLAUDE.md`, until the code review fix moved it back ([entry 14](docs/ai-log.md#14-the-three-screens), [entry 16](docs/ai-log.md#16-fix-round-on-the-code-review)).
- **Facts in the prompt I had not checked**, and placeholders left in ([entry 5](docs/ai-log.md#5-requirements), [entry 9](docs/ai-log.md#9-scaffold-the-app-and-the-workflow)).

### Known limitations

- **A fixed set of questions solves each transaction type.** Asking the same few questions of every customer of a type catches every scam of that type and clears every legit customer. For cash it is purpose, urgency, and next; for gift cards, recipient and next; for wires, recipient, met, and verified ([review 04](docs/reviews/04-gemini-code-review.md), finding 3). With ten customers and one or two scams per type, some fixed set always works. The triage left it for this README and the playtest.
- **The answers are readable** in the JavaScript and in the public repository. This is an accepted risk, since there is no prize and no server ([security.md section 4](docs/security.md#4-accepted-risks)).
- **One short day from a pool of 10.** Customers repeat across replays, and the `told` question nearly always gets "no", which I accepted as realistic ([entry 7](docs/ai-log.md#7-design-review-fixes-and-design-part-2)).
- **The cover stories, amounts, and some details are invented.** The scam methods are sourced. Bank impersonation is backed by the CFTC advisory, the one page that names a bank caller, a cash withdrawal, a crypto ATM, and a QR code together ([review 02](docs/reviews/02-chatgpt-scam-fact-check.md), [entry 13](docs/ai-log.md#13-fix-round-on-the-ten-customers)).
- **Not yet checked:** Firefox, Safari, a real phone, touch, and a screen reader. The manual tests were run only by script, in headless Chromium: twice by the planning chat on the live site and once by Opus on a local build. I did not run them by hand. Still open are the parts a script could not do: following a "Read more" link (MT-9), the Back button (MT-12), the keyboard day in Firefox (MT-13), the contrast check with an accessibility tool (MT-19), and a day in Firefox with storage switched off (MT-23). No person playtested the game. By my choice an AI agent played it blind instead, and an AI that reads every answer carefully is not a typical player, so its 60 / 60 does not show the game is the right difficulty. MT-21, MT-25, MT-26 (`npm audit`, nothing found), and both halves of MT-27 are done ([test-plan.md section 8](docs/test-plan.md#8-results), [review 05](docs/reviews/05-planning-chat-browser-run.md)).
- **The ChatGPT conversations were not captured** as screenshots, and the gift-card check's answer was never pasted into its file ([review 01](docs/reviews/01-gift-card-check.md)).

## 5. Engineering Reflection

### How you would have approached the project without AI

Without AI, I would not have made it nearly as far in such a short time span.

### What AI helped you accomplish more effectively

It made brainstorming and building way faster for me.

### What AI made more difficult or potentially worse

AI made it hard to control and to truly understand what the code is doing. For example, hand coding is a deterministic process, so you know exactly what the computer is going to do and when. Now it's all just a statistical anomaly and you have no idea what is truly working and what is broken. I don't trust this at all, but because it "works", that is good enough for a website like this. Also, most companies do not care how something works, as long as it works, so I guess it just doesn't matter at all.

### What you learned about engineering software with AI

It surprised me how good AI models have gotten, especially with things like troubleshooting and debugging.

## 6. Supporting Documentation and Context Files

### The documents

| File | What it is for |
|---|---|
| [CLAUDE.md](CLAUDE.md) | Instructions for the coding agents: the commands, the layer rules, what never to do, how a step runs, and what to do when the documents and the code disagree |
| [docs/assignment.md](docs/assignment.md) | The assignment text, saved so every tool could read it |
| [docs/plan.md](docs/plan.md) | Purpose, scope, constraints, assumptions, the AI tools and their roles, how each step runs, risks, schedule, and cut order |
| [docs/requirements.md](docs/requirements.md) | Personas, user stories, acceptance criteria, functional and non-functional requirements, scoring, the day draw, and the sourced red flags |
| [docs/design.md](docs/design.md) | Game flow and state, the data schema, content and validation rules, the UI plan, wireframes, and design decisions |
| [docs/architecture.md](docs/architecture.md) | The layers, build and delivery, folder layout, module responsibilities, dependencies, and technical decisions |
| [docs/security.md](docs/security.md) | Risks for a static site, SEC-1 to SEC-21, accepted risks, what is out of scope, and the review commands |
| [docs/test-plan.md](docs/test-plan.md) | Test strategy, what each unit test covers, the data and rules tests, traceability, the manual test cases, and the results |
| [docs/ai-log.md](docs/ai-log.md) | One entry per AI step: the prompt, the result, what worked, what went wrong, and what I changed |
| [docs/reviews/01-gift-card-check.md](docs/reviews/01-gift-card-check.md) | ChatGPT's gift-card check and my triage |
| [docs/reviews/02-chatgpt-scam-fact-check.md](docs/reviews/02-chatgpt-scam-fact-check.md) | ChatGPT's scenario fact-check and the planning chat's check of each quote |
| [docs/reviews/03-gemini-content-review.md](docs/reviews/03-gemini-content-review.md) | Gemini's review of the customers, with the triage |
| [docs/reviews/04-gemini-code-review.md](docs/reviews/04-gemini-code-review.md) | Gemini's code review, with the triage |
| [docs/reviews/05-planning-chat-browser-run.md](docs/reviews/05-planning-chat-browser-run.md) | The planning chat's scripted run of the manual test cases on the live site |
| [docs/reviews/05-browser-run/](docs/reviews/05-browser-run) | That run's script, raw results, and screenshots, the results files of the later runs of the script, the planning chat's [record of its final checks](docs/reviews/05-browser-run/mt25-and-checks-2026-11-28.md), and [final-app.mjs](docs/reviews/05-browser-run/final-app.mjs), the script for the 12 final-app screenshots |
| [docs/reviews/06-gemini-final-review.md](docs/reviews/06-gemini-final-review.md) | Gemini's final review of the README, the code review fixes, and the customers, with the triage |
| [docs/reviews/07-gemini-final-check.md](docs/reviews/07-gemini-final-check.md) | Gemini's check of the fixes for review 06, with the triage |
| [screenshots/](screenshots) | Screenshots of the prompts and replies, by phase, and of the finished app |

### Where each SDLC area is shown

| SDLC area | Documents | Screenshots |
|---|---|---|
| 1. Project planning | [plan.md](docs/plan.md), [assignment.md](docs/assignment.md), AI log entries 1 to 3 | [01-planning](screenshots/01-planning) |
| 2. Requirements engineering | [requirements.md](docs/requirements.md), [review 01](docs/reviews/01-gift-card-check.md), AI log entries 4 and 5 | [02-requirements](screenshots/02-requirements) |
| 3. System design and UI design | [architecture.md](docs/architecture.md), [design.md](docs/design.md), [security.md](docs/security.md), [CLAUDE.md](CLAUDE.md), AI log entries 6 to 8 | [03-design](screenshots/03-design) |
| 4. Implementation | `src/`, `.github/workflows/deploy.yml`, AI log entries 9, 10, 12 to 14, and 16, and PRs #3, #7, #10, #11, and #13. Carol's explanation was also changed in PR #16 (entry 19) | [04-implementation](screenshots/04-implementation) |
| 5. Testing | [test-plan.md](docs/test-plan.md), the `*.test.ts` files, reviews [02](docs/reviews/02-chatgpt-scam-fact-check.md) to [07](docs/reviews/07-gemini-final-check.md), AI log entries 8, 9, 13, 15 to 17, 20, 23, and 25, and PRs #4 to #6 (MT-24), #12, #17, #20, and #22 | [05-testing](screenshots/05-testing). The content review, the fact-check rounds, and the start of the code review are in [04-implementation](screenshots/04-implementation), numbers 13 and 16 to 21 |
| 6. Documentation | This README, [ai-log.md](docs/ai-log.md), AI log entries 11, 17 to 19, 21, 22, 24, and 26 to 28, and PRs #8, #9, #14 to #16, #18, #19, #21, and #23 to #25 | [06-documentation](screenshots/06-documentation). The finished app is in [07-final-app](screenshots/07-final-app) |
