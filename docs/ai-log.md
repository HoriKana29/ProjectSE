# AI usage log

Course rule (syllabus, section 10): AI tools are allowed for code, tests and editing. Every deliverable includes this log. You are responsible for everything you submit, so you must understand it and be able to explain it.

Rules for this log:

- One row for each use of an AI tool that changed a deliverable.
- "What was wrong or risky" lists real problems found in the AI output (wrong, outdated, invented or unsafe content).
- "How it was checked" lists what a team member actually did to verify the output (ran the test, compared it with the client answers, read the code). Do not write checks that were not done.
- Never paste client data, personal data, passwords or tokens into an AI tool or into this log.
- Text that shows your own reasoning (retrospectives, reflections, trade-off and ethics discussions) must be written by the team, not by AI.

## Log

| Date | Deliverable | Tool | Task | What was wrong or risky | How it was checked | Who |
|---|---|---|---|---|---|---|
| 20/12/2569 | Acceptance criteria of backlog items #011 to #021 | Claude | Drafted Given/When/Then criteria, one happy case and one failure case per item | First draft conflicted with the client answers of 18 Dec (case visibility between counselors, roles, case statuses, transfer, CSV export) | compared each criterion with the client Q&A and fixed the items; PO reviewed | Lawit Pinkaew |
| 27/12/2569 | `docs/test-plan.md` | Claude | Drafted the structure and the text of the test plan from the team checklist, `package.json`, README, DEPLOY.md and PRD | Some facts were guessed from file names (for example the login type). Tools, thresholds and dates are proposals, not team decisions. | compared with `package.json` and the code, removed or marked each guess, team agreed the thresholds | Lawit Pinkaew |
| 27/12/2569 | `docs/testing/traceability.md` | Claude | Generated one row per acceptance criterion and wrote review notes on the criteria wording | Levels and "Automated?" values are proposals. Review notes may be incomplete. | checked each row against the backlog issue; sent the review notes to the PO | Lawit Pinkaew |

## AI-generated tests

Tests written with AI help go here (the syllabus asks for evidence that they were reviewed).

| Date | Test file | Tool | What the test checks | Review: did it fail when the code was wrong? | Who |
|---|---|---|---|---|---|
| | | | | | |
