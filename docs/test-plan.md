# Test Plan: Entaneer Mind System

| | |
|---|---|
| Course | 261361 Software Engineering, 2/2569 |
| Version | 0.5 (draft, Sprint 0) |
| Owners | QA Leads |
| Status | Draft. Items marked **[TBD]** wait for a team decision or for information from another role. |
| Related | Product Backlog board (GitHub Projects), `docs/prd.md`, `docs/DEPLOY.md`, README, client Q&A of 18 Dec 2026 |

## 1. Test Scope

### 1.1 Functions to test (from `docs/prd.md`)

| Epic | Functions tested | Release |
|---|---|---|
| Client Onboarding & Verification | Login (CMU Account; Google sign-in until CMU access exists), PDPA consent screen, counselor-generated random token (no expiry, linked to the student), student profile fields | 1 |
| Room & Schedule Management | Weekly schedule setup, 3 counseling rooms linked to counselors, double-booking lock, daily auto-clear of expired slots | 1 |
| Appointment Booking & Rescheduling | 1-hour slot booking by the student, rescheduling, booking status view, post-session satisfaction survey | 1 |
| Case Documentation & History | 1 user = 1 case (reopen if returning), post-session notes and topics, latest revision per session, manual open/close by the counselor | 1 |
| User & Role Administration | Faculty Counselor and Intern roles, token generator, mock data and staging setup | 1 |
| Case Transfer & Handover | Refer in (internal), Refer out (destination and reason required) | 2 |
| Automated Status Notifications | CMU email and web notifications for confirmation, rescheduling, cancellation and the 1-day reminder | 2 |
| Counseling Analytics & Reports | Dashboard filters and CSV export | 2 |

### 1.2 Out of scope for the product (from `docs/prd.md`)

In-app live video/chat counseling, emergency crisis intervention workflows, external calendar sync.

### 1.3 In scope for the product but not tested by the team **[TBD: team confirms]**

- The services of other parties (Google, CMU OAuth, mail servers, Docker Hub, GitHub, Neon). We test our integration with them, using stubs in automated tests. The real login and the real email delivery are checked manually.
- Load above 50 concurrent users, penetration testing by outside experts, native mobile apps and old browsers.
- Socket.IO features, if the team decides they are not in scope.
- Real client or personal data (never used, see section 3).

## 2. Test Strategy

### 2.1 Starting point

Sources: file tree of `main`, `README.md`, `docs/DEPLOY.md`, `docs/prd.md`, both `package.json` files and `.github/workflows/docker-publish.yml` (Dec 2026). Only files seen by the QA Leads are described.

- **Backend:** Node.js, Express, TypeScript. `app.ts` (the Express app) is separate from `index.ts` (server start). Layers: routes, controllers, services, repositories, Prisma. Middlewares for authentication, origin check, errors and not-found.
- **README commands and scripts (`backend/package.json`):** `npm ci`, `npx prisma generate`, `npx prisma validate`, `npx prisma migrate status`, `npm run dev`. `npm run check` runs `tsc --noEmit` (type check only; the backend has no linter). `npm test` is still the npm placeholder and fails with "no test specified"; the real tests have their own scripts (see Existing tests). `npm run db:migrate` runs `prisma migrate deploy`.
- **Health endpoints (DEPLOY.md):** `GET /api/health` returns `{"status":"ok"}`; `GET /api/health/ready` returns `{"ready":true,"database":"connected"}`.
- **Login:** Google OAuth with PKCE and state validation is implemented. CMU Account is planned (spike #109).
- **Frontend (`frontend/package.json`):** React, Vite, TypeScript, React Router, ESLint. Scripts: `dev`, `build` (`tsc -b && vite build`), `lint` (`eslint .`), `preview`. There is no test script and no test framework (no Vitest, Jest or Playwright). Pages: `LoginPage`, `DashboardPage`.
- **Deployment and workflow:** three Docker containers (`frontend` with nginx on port 3001, `backend`, `db`). The only workflow is `.github/workflows/docker-publish.yml`. It runs on a push to `main`, on tags matching `v*.*.*`, and manually. It builds the backend and frontend images and pushes them to Docker Hub (tags `latest` and the semver tag). **It has no lint or test step, no `pull_request` trigger, and the image jobs do not wait for any check** (item #102). The images have no commit-SHA tag.
- **Existing tests:** `backend/tests/api/health.test.ts` and `auth.test.ts` run with Node's built-in test runner (`node --import tsx --test`, scripts `test:api` and `test:auth`); Supertest is installed. The four database scripts (`test:db`, `test:crud`, `test:constraints`, `test:concurrent`) run directly with `tsx`, outside the test runner. **[TBD: check that each script exits with a failure code when a check fails. If not, convert them to `node:test`.]**
- **Libraries that affect testing:** `helmet` (security headers), `connect-pg-simple` and `express-session` (sessions stored in PostgreSQL), `zod` (validation), `google-auth-library` (Google login).

### 2.2 Test levels and types

Tools are **proposed** and must be confirmed with the Tech Lead and DevOps Lead.

| Level or type | What it checks | Who writes it | Proposed tool | Runs |
|---|---|---|---|---|
| Unit | Services and utilities, with the repository layer replaced by a fake | The developer of the code | `node:test` (built-in) with `tsx` | Every pull request (CI) |
| Integration | HTTP requests to the app exported by `app.ts`, with a real test database (API, database and authentication together) | Developers, reviewed by QA | `node:test` with Supertest (already installed), in the style of `tests/api` | Every pull request (CI) |
| Database | Constraints, CRUD, concurrent writes (for example no double-booking) | Developers and QA | Run the existing `tests/database` scripts in CI; convert to `node:test` where useful | Every pull request (CI) |
| Functional, system (end to end) | A complete user flow in a browser, for example login, dashboard, booking | QA Leads | Playwright (not installed yet) **[TBD: team decides]** | CI on `main` and before each release |
| Functional, acceptance | Each Given/When/Then of a story, traced to the story | QA Leads with the PO | Automated where possible, otherwise a manual checklist | Each sprint, and with the client before each release |
| Security | Role permissions (403), authentication bypass, input validation, dependency and secret scans, pre-release checks (2.4) | QA Leads with DevOps | Automated permission tests, Dependabot, secret scanning, static analysis **[TBD]** | Every pull request (automated part) and before each release |
| Usability | Can a counselor or a student finish the main tasks (book, reschedule, record a session, find case history) without help, and how long it takes | QA Leads with the PO | Task-based test with counselors and 3 to 5 students, stopwatch, observation notes, short feedback form **[TBD number of users]** | UAT in Sprint 2 (Release 1) and Sprint 4 (Release 2) |
| Performance | Response time and error rate under load | QA Leads with DevOps | Load tool such as k6 or Artillery **[TBD]** | Before each release tag |
| Responsive and compatibility | Main pages work on desktop and on a phone-size screen, in the supported browsers (3.6) | QA Leads | Manual check, Playwright viewports **[TBD]** | Before each release tag |
| Regression | Previously passing tests still pass after a change | Automatic | The automated suite | Every pull request and before each release |

**Smoke test** after each deployment: `GET /api/health` returns status ok, `GET /api/health/ready` reports the database connected, the login page loads, and login works.

### 2.3 Traceability: story, acceptance criterion, test case

Rule: every AC has at least one test case, and every item has at least one failure or edge-case test. Test case ID format: `TC-<GitHub issue number>-<AC number>`.

| Backlog item (GitHub issue) | AC | Test case | Type | Automated? | Status |
|---|---|---|---|---|---|
| #016 Refer out (issue #23) | Destination or reason left empty is blocked | TC-23-03: submit Refer out with an empty destination, expect a validation error and no record saved | Integration + E2E | Yes | Not written |
| #013 Case status (issue #20) | A new student gets exactly one case | TC-20-03: create a record for a new student, expect exactly one case | Integration | Yes | Not written |
| ... | ... | ... | ... | ... | ... |

The full matrix (all 58 AC of items #001 to #022, plus the NFR checks and review notes on the AC wording) is in `docs/testing/traceability.md`. The two rows above are examples taken from it. Test cases are written in sprint order, Sprint 1 items first.

### 2.4 Pre-release security and deployment checks

From the open items in `docs/DEPLOY.md` section 6. Each check is done before the Release 1 and Release 2 tags.

| Check | Expected result |
|---|---|
| Runtime mode | `NODE_ENV=production` over HTTPS, with `trust proxy` set, and login works (the session cookie is set with the Secure flag) |
| Debug route `POST /api/health/session` | Not available in production (expect 404) |
| Error responses | No internal details or stack traces sent to the client in production |
| Open ports on the VM | Only the frontend port is reachable from outside. Ports 5001 (backend) and 6001 (database) are closed. Check with a port scan from another network. |
| Secrets | `.env` is not in the repository, secret scanning shows no alerts |
| WebSocket origin check (only if Socket.IO is in scope) | A request with a wrong `Origin` is rejected with HTTP 400, a correct one upgrades (101) |
| Environment validation | A malformed `PUBLIC_ORIGIN` makes the backend exit with a clear message instead of running |
| Container user | Backend runs as root (known item DEPLOY.md 6.5). Record as an accepted risk or fix. |

## 3. Test Environment

### 3.1 Environments

| Environment | Used for | Notes |
|---|---|---|
| Local development | Development, unit and integration tests | Frontend and backend run in two terminals (README). Needs `.env` for the backend. |
| Local Docker Compose | Checking the full stack on one machine | `docker compose up -d --force-recreate`, open http://localhost:3001 (README) |
| CI (GitHub Actions) | Build, lint, tests on every pull request | Does not exist yet (item #102). Proposed pipeline in 3.7. |
| Staging | System, acceptance, performance tests, demos | **[TBD: confirm that the university VM running the Docker Compose stack is staging.]** Today it is updated by hand (`docker compose pull`, `docker compose up -d`), so automatic deployment from `main` is not in place. |

### 3.2 Database for tests

Automated tests must never run against the Neon database used by teammates, nor against the `db` container of the VM, because several tests write, delete and run concurrent writes. CI should use a PostgreSQL service container of the same major version as the Compose `db` service, with `prisma migrate deploy` run before the tests. **[TBD: DevOps confirms.]** Connection strings stay in GitHub Actions Secrets, never in the repository.

### 3.3 Test data

Synthetic mock data only, created by the seed script (`prisma/seed.ts`, items #103 and #015). The seed script must refuse to run in production (AC of #015). No real client or personal data in the repository, in CI or in staging (PDPA). No secrets in the repository.

### 3.4 Login in tests

The login is replaced by a stub in automated tests (real Google or CMU sign-in cannot run in CI). On the VM the Google credentials in `.env.example` are placeholders, so a real Google login does not work there until real credentials and a redirect URI are configured (DEPLOY.md 6.3). The real login is tested manually. **[TBD]**

### 3.5 Tools and technology

| Purpose | Tool | Status |
|---|---|---|
| Version control, code review, CI | GitHub, GitHub Actions | In use (only `docker-publish.yml`) |
| Backend runtime | Node.js, version from the README (v26.14.0). Pin the same version in CI. | In use |
| Database | PostgreSQL (Neon for development, container in Compose), Prisma ORM and Prisma Migrate | In use |
| Containers | Docker, Docker Compose | In use |
| Unit and integration tests | `node:test` (built-in) with `tsx`, Supertest | In use |
| End-to-end tests | Playwright | Proposed |
| API checks | Supertest (installed). Postman is optional. | In use |
| Load tests | k6 or Artillery | Proposed |
| Lint and static analysis | ESLint (frontend, `npm run lint`). Backend: `tsc --noEmit` only, no linter. SonarQube Cloud or SonarLint | ESLint in the frontend only. Backend linter and Sonar **[TBD]** |
| Security scans | Dependabot alerts, GitHub secret scanning. In CI: `npm audit` for dependencies and, if secret scanning is not available, a secret scanner such as gitleaks. | Status on the repository Security overview (Dec 2026): Dependabot alerts enabled, code scanning needs setup, security policy disabled. Secret scanning is not shown on this page. **[TBD: check secret scanning in the repository settings. If it is not available, use gitleaks in CI.]** |
| Tasks and bugs | GitHub Projects and Issues | In use |
| Documents | Markdown in `docs/` | In use |

### 3.6 Browsers and devices **[TBD]**

Proposed: latest Chrome on desktop, one phone-size screen (375 px wide), and one more browser such as Edge or Safari.

### 3.7 Proposed CI pipeline (item #102)

Based on the scripts in both `package.json` files. Names are proposals. **[TBD: DevOps Lead confirms.]**

| Job | Steps | Runs on |
|---|---|---|
| backend-check | Node.js v26.14.0 (README), `npm ci`, `npx prisma generate`, `npx prisma validate`, `npm run check` | Pull request and push to `main` |
| backend-test | PostgreSQL service container, `npm run db:migrate`, then `npm run test:api`, `test:auth`, `test:db`, `test:crud`, `test:constraints`, `test:concurrent` | Pull request and push to `main` |
| frontend | `npm ci`, `npm run lint`, `npm run build` | Pull request and push to `main` |
| publish images | The existing `docker-publish.yml` jobs, with `needs:` the three jobs above | Push to `main` and release tags |

Changes to make together with it:

- Add a `security` job: `npm audit --audit-level=high` in `backend` and `frontend`, and a gitleaks scan if GitHub secret scanning is not available.
- Replace the `npm test` placeholder in `backend/package.json` with a script that runs all tests, so CI and developers use one command.
- Add a backend linter (ESLint) so both parts are linted.
- Add a commit-SHA tag to the images (`type=sha` in `docker/metadata-action`), so a published image can be traced to the commit that was tested.
- Tag releases `v1.0.0` and `v2.0.0`. The workflow only triggers on `v*.*.*`, so a tag such as `v1.0` would not publish an image.
- Coverage: Node's test runner can report coverage with a flag (the flag name depends on the Node version). **[TBD]**

## 4. Test Criteria

### 4.1 Entry criteria (start testing an item)

Taken from the Definition of Ready in the Product Backlog: the story names a user and a benefit, it has at least 2 AC (one a failure or edge case), a Size, and Epic, Release, MoSCoW priority and Refinement set on the board. In addition: the pull request is merged to `main`, staging is deployed, and test data is seeded.

### 4.2 Exit criteria (an item is done)

Taken from the Definition of Done: AC are met and checked, code is reviewed and approved in a pull request, CI passes, new or changed behavior has automated tests, the item is deployed to staging and smoke-tested, documentation is updated, and no secrets or real personal data are committed.

### 4.3 Exit criteria (a release)

All AC tests of the release pass, no open Critical or High bug, CI green on the release commit, smoke test on staging passes, section 2.4 checks done, quality evidence collected (CI, coverage, scans, load test), and the client has seen the tagged version.

### 4.4 Suspension and resumption

Testing of a build stops when the smoke test fails, staging is down, or a Critical bug blocks the main flow. It resumes after the fix is deployed and the smoke test passes.

## 5. Defect Management

### 5.1 Recording test results

- **Automated tests:** the result is the CI run of the pull request. The run link is in the pull request, and coverage and lint reports are CI outputs linked from the project website.
- **Manual tests:** each run is a row in `docs/testing/test-execution-log.md`.

| Date | Tester | Build (commit or tag) | Environment | Test case ID | Result (Pass, Fail, Blocked) | Evidence (screenshot or log link) | Bug issue |
|---|---|---|---|---|---|---|---|
| ... | ... | ... | ... | ... | ... | ... | ... |

- A failed test always gets a bug issue, and the bug issue number goes into the log or the pull request.
- The test report (due Sun 14 Mar) summarizes counts of tests run, passed, failed and blocked per release.

### 5.2 Bug report

Every bug is a GitHub issue with the label `bug`, an owner, and a link to the failing test or story. Required fields: steps to reproduce, expected result, actual result, environment and commit, severity, evidence. **[TBD: add a bug issue template.]**

### 5.3 Severity and priority

- **Critical:** data exposure, access-control break, system down.
- **High:** a core flow is blocked.
- **Medium:** wrong behavior with a workaround.
- **Low:** cosmetic.

QA Leads set the severity. The PO sets the priority (this sprint, next sprint, backlog). **[TBD]** target fix times.

### 5.4 Life cycle

New, Triaged (QA sets severity and an owner), In progress, Fixed (a pull request linked to the bug is merged), Verified (QA reruns the failing test on staging), Closed. If the test fails again the bug is reopened. The state is the Status field on the board.

### 5.5 Bug log

The bug log is the filtered issue list (label `bug`). It is exported into the test report with counts by severity and status, and the known open issues of each release.

## 6. Quality Metrics

### 6.1 Product quality (what the system must achieve)

| Metric | Target | Source | How measured |
|---|---|---|---|
| Booking time | At most 3 minutes per booking (baseline 10 minutes) **[TBD: `docs/prd.md` says 3 minutes, the A2 document says 5 minutes; PO confirms]** | PRD | Timed task test with counselors and test users, Release 2 demo |
| Case history search | At most 30 seconds to view a full case history (baseline about 5 minutes) | PRD | Timed test in UAT, Sprint 4 |
| Double-booking | 0 overlapping bookings | PRD, #007 | Automated concurrency test plus manual edge cases |
| Transfer and notifications | 100% of case history shared after a transfer; alerts sent within 1 minute | PRD | Audit logs and end-to-end UAT, Sprint 3 and Release 2 review |
| Reporting | At most 30 seconds to filter cases and export CSV (baseline 20 to 30 minutes) | PRD | Timed test with mock data, Sprint 4 |
| Access control and PDPA | Unauthorized access to case records returns HTTP 403 | #105 | Automated role-permission tests |
| Page response time (performance) | 95% of pages load in under 2 s on staging with 50 test users | #104 | Load test: 50 concurrent virtual users on the main flows (login, view slots, book, case history, dashboard), record the 95th percentile time **[TBD tool and duration]** |
| Error rate under load | At most 1% failed requests in the same load test | Proposed **[TBD]** | Load test report |
| Availability | At least 99% during the testing period | #106 | Health-check log on staging **[TBD how measured]** |

For timed tests, record the time of each user and report the average and the slowest. **[TBD number of users per test.]**

### 6.2 Test process metrics (how well we test)

| Metric | Target | Source of data |
|---|---|---|
| AC with a test case | 100% of AC of the Ready items in the release | Traceability table (2.3) |
| Items with a failure or edge-case test | 100% | Traceability table |
| Automated tests passing on `main` | 100% | CI |
| Planned manual tests executed per release | 100%, and all Critical and High tests pass | Test execution log |
| Open Critical or High bugs at release | 0 | Bug log |
| Lint errors | 0 | CI lint report |
| Open high or critical dependency alerts | 0 | Dependabot alerts page, checked before each release tag, and `npm audit` in CI |
| Code coverage | Reported from Sprint 1. The target is agreed after Sprint 1 **[TBD]** | CI coverage report |
| New and closed bugs per sprint | Reported in each progress report | Bug log |

## 7. Roles

| Role | Testing responsibility |
|---|---|
| QA Leads | This plan, test cases, acceptance and system tests, usability and performance tests, bug triage, test report |
| Developers | Unit and integration tests for their own code, fix bugs |
| DevOps | CI pipeline, staging deployment, scan results |
| Tech Lead | Test tool choice, review of test design |
| Product Owner | Acceptance with the client, priority of bugs |
| Scrum Master | Checks the Definition of Done at each review |

**[TBD]** names and who leads which test level.

## 8. Schedule

| Sprint | Dates | Testing work |
|---|---|---|
| 0 | 21 to 27 Dec | Choose tools, add the CI test job (#102), first smoke test, this plan |
| 1 | 28 Dec to 10 Jan | Tests for the Sprint 1 items, mini demo (Thu 7 Jan), test plan v1.0 due Sun 10 Jan |
| 2 | 25 Jan to 7 Feb | Release 1 regression, acceptance and usability tests with the client, performance and security checks (2.4), tag v1.0 (Sun 7 Feb) |
| 3 | 8 to 21 Feb | Tests for client feedback, notifications and transfer items |
| 4 | 22 Feb to 7 Mar | Dashboard and export tests, full regression, security scan, usability and performance tests, tag v2.0 (Sun 7 Mar) |
| After | to Sun 14 Mar | Test report |

Note: 11 to 24 Jan is the reading and midterm period, with no sprint.

## 9. AI-assisted testing

AI tools may help write tests. The author must read and understand every generated test, run it, and check that it fails when the behavior is broken. Each use is recorded in `docs/ai-log.md` (tool, task, what was wrong or risky, how it was checked).

## 10. Risks to testing and open items

| Risk or open item | Effect | Action |
|---|---|---|
| No workflow runs lint or tests yet, and images are published on every push to `main` | Bugs reach `main` and the published images | Add the CI jobs of 3.7 (#102) and make publishing depend on them (`needs:`) |
| Development database is Neon, deployed database is a PostgreSQL container | Bugs that appear on only one database | Run CI against the same PostgreSQL major version as the Compose `db` service and run migrations in CI |
| Tests write to a shared database | Test or demo data is overwritten or polluted | Separate test database in CI and locally (3.2) |
| Login uses Google, CMU login not integrated (spike #109), placeholder Google credentials on the VM | Login cannot be tested end to end on staging | Stub in automated tests, manual test of the real login when configured |
| Server runs in development mode with ports 5001 and 6001 open (DEPLOY.md 6.1, 6.2) | Security risk, debug route exposed | Section 2.4 checks before each release tag |
| Discovery #107 (cancellation rules) and #108 (case access) are still open on the board, but the AC of #009 and the PRD say reschedule and cancel anytime, and the AC of #012 and #014 treat cases as shared | Tests follow those AC and must change if the client says otherwise | Confirm with the client and close #107 and #108 |
| Client has limited time for acceptance and usability tests | Tests may slip | Book sessions early (PO) |
| Secret scanning is not shown on the Security overview | A secret committed by mistake may not be detected | Check the repository settings. If secret scanning is not available, add gitleaks to CI (3.7) and keep `.env` out of the repository (2.4). |
| Release tag format: the workflow triggers on `v*.*.*`, the course text says v1.0 and v2.0 | No image is published for the release tag | Use `v1.0.0` and `v2.0.0` |
| AC of #001 requires CMU Account login, but only Google login exists (spike #109) | #001 tests cannot pass as written | Test the same flow with Google login now, rerun with CMU when integrated |
| Item #009 (Release 1) triggers a notification in AC 2, but notifications are Release 2 (#018, #019) | AC 2 of #009 cannot be fully tested in Release 1 | Test that the change is recorded in Release 1 and the notification with #019, or move the AC to Release 2 |
| Several AC are not measurable or are inconsistent (review notes in `docs/testing/traceability.md`) | Tests cannot be written without guessing | Fix the wording with the PO before the sprint starts |

## 11. Deliverables

This plan, test cases and traceability (`docs/testing/`), the test execution log, automated tests in the repository, CI results, coverage and lint reports, scan results, the bug log, and the test report (due Sun 14 Mar).
