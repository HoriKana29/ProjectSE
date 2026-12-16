# Product Requirements: Entaneer Mind Friend

Last updated: 16 Dec 2026 · Owner: Product Owner · Client: Entaneer Mind Unit (CMU)

## Product Goal

> By the end of Release 2 (March 2027), engineering students and Entaneer Mind counselors at Chiang Mai University can manage onboarding, self-booking, case transfers, and booking conflicts.

## Success metrics

| Metric | Baseline (today) | Target (by Release 2) | How and when measured |
| :--- | :--- | :--- | :--- |
| End-to-End Booking Completion Time | 10-15 minutes (manual booking on chat/Facebook) | *≤ 5 minutes* | Time test by having the counselors and test users during Release 2 demo |
| Double-Booking & Invalid Cancellation | Occasional slot overlaps and late cancellations in legacy v1 | Zero overlapping bookings and zero invalid cancellations | Automated system tests & manual edge-case test results |
| Case Transfer & Notification Reliability | Manual handoff with no automated schedule alert. | 100% case history with update permissions, and alerts trigger within 1 minute | System audit logs and end-to-end UAT verification during Sprint 3 & Release 2 review. |
| Reporting & Case Closure Efficiency | Manual spreadsheet compilation (20-30 minutes per report) | *≤ 30 seconds to generate and export a printable counseling summary report* | Timed user test with Entaneer Mind counselors using sample data in Sprint 4. |

## Epics

* **Client Onboarding & Verification:** CMU Account login, PDPA consent screen, single-use token verification, and intake form.
* **Room & Schedule Management:** Weekly schedule setup, room/slot publishing, and double-booking lock.
* **Appointment Booking & Rescheduling:** 1-hour slot booking, rescheduling, policy-based cancellation, and booking status view.
* **Case Documentation & History:** Post-session notes, centralized case history, and status updates (Active/Follow-up).
* **User & Role Administration:** Student vs. Counselor roles, token generator, mock seed data & staging setup, and CI pipeline.
* **Case Transfer & Handover:** Cross-counselor case transfer workflow, history handover, and automatic permission transfer.
* **Automated Status Notifications:** Email/LINE alerts for confirmation, rescheduling, cancellation, and reminders.
* **Counseling Analytics & Reports:** Active/completed case counts on dashboard and monthly counseling statistics.

## Out of scope

In-app live video/chat counseling, emergency crisis intervention workflows, and external calendar sync.

## Links

* [Product Backlog board](https://github.com/users/HoriKana29/projects/1)
