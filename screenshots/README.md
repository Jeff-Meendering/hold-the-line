# Screenshots

Screenshots of the prompts and replies, one folder per phase, and of the finished app. Each prompt screenshot is linked from the [AI log](../docs/ai-log.md) entry it belongs to, with a line saying what it shows.

| Folder | Phase | Captures | Files |
|---|---|---|---|
| [01-planning](01-planning) | Project planning | 01 to 12 | 23 |
| [02-requirements](02-requirements) | Requirements engineering | 01 to 06 | 8 |
| [03-design](03-design) | System design and UI design | 01 to 09 | 13 |
| [04-implementation](04-implementation) | Implementation | 01 to 21 | 35 |
| [05-testing](05-testing) | Testing | 01 to 10 | 18 |
| [06-documentation](06-documentation) | Documentation | 01 to 12, then 15 to 19. There is no 13 or 14 (below) | 27 |
| [07-final-app](07-final-app) | The finished app, not a prompt | 01 to 12 | 12 |

## Names

[plan.md section 6](../docs/plan.md#6-how-each-step-runs) sets the pattern `NN-tool-short-description.png`. The files follow it, with a page number added at the end: `NN-tool-what-pN.png`. `NN` is its number in the folder, in the order the steps happened. `tool` is the model or chat that is shown: `fable`, `opus`, `gemini`, or `planning-chat`. Only `06-documentation/02-readme-prompt*` leaves it out. `what` is a few words on the step, sometimes ending in `promptN` when one step took more than one prompt. `pN` is the page, for a capture too long for one image.

The screenshots in `07-final-app` are named by what they show, with no tool or page.

## The missing 13 and 14 in 06-documentation

There is no `06-documentation/13-*` or `14-*`. The numbers go from 12 ([AI log entry 22](../docs/ai-log.md#22-last-cleanup-before-submission)) to 15 ([entry 24](../docs/ai-log.md#24-fix-round-on-the-gemini-final-check)). `git log --all` shows that no file with either number was ever committed in this folder, and no AI log entry or the README names one. Why the two numbers were skipped is not recorded.

Files 15 to 19 were not renumbered, because the AI log and the README link to them by name.
