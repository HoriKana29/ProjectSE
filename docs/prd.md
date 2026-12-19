# Product Requirements: Entaneer Mind Friend

Last updated: 19 Dec 2026 · Owner: Product Owner · Client: Entaneer Mind Unit (CMU)

## Product Goal

> By the end of Release 2 (March 2027), engineering students and Entaneer Mind counselors at Chiang Mai University can manage onboarding, self-booking, case transfers, and booking conflicts.

## Success metrics

| Metric | Baseline (today) | Target (by Release 2) | How and when measured |
| :--- | :--- | :--- | :--- |
| End-to-End Booking Completion Time | 10 minutes to check slots and book manually (excluding student reply time) | ≤ 3 minutes per booking | Timed test with counselors and test users during Release 2 demo |
| Case History Search Time | ~5 minutes to search a student's past record | ≤ 30 seconds to view full case history | Timed test during UAT in Sprint 4 |
| Double-Booking Prevention | 0 overlaps today (manual tracking) | 0 overlapping bookings after moving online | Automated system tests & manual edge-case test results |
| Case Transfer & Notification Reliability | Manual handoff with no automated alerts | 100% shared case history and alerts sent within 1 minute | System audit logs and end-to-end UAT verification during Sprint 3 & Release 2 review |
| Reporting & Dashboard Export | Manual compilation (20–30 minutes per report) | ≤ 30 seconds to filter cases and export CSV | Timed user test with counselors using mock data in Sprint 4 |

## Epics

* **Client Onboarding & Verification:** CMU Account login, PDPA consent screen, counselor-generated random token (no expiry, linked to student), and student profile fields (name, year, major, advisor, phone).
* **Room & Schedule Management:** Weekly schedule setup, 3 counseling rooms linked to counselors (editable), double-booking lock, and auto-clear expired slots daily.
* **Appointment Booking & Rescheduling:** 1-hour slot booking (student books directly), flexible rescheduling (anytime), booking status view, and post-session satisfaction survey.
* **Case Documentation & History:** 1 user = 1 case (reopen if returning), post-session notes & topics, latest revision per session, and manual open/close by counselor.
* **User & Role Administration:** Role separation: Faculty Counselor (full access) vs. Intern (view & record only), random token generator, developer mock data & staging setup.
* **Case Transfer & Handover:** Internal transfer (Refer in) and external referral (Refer out to hospital/Sookjai Center with location & reason).
* **Automated Status Notifications:** CMU Email / Web notifications for confirmation, rescheduling, cancellation, and 1-day-before reminder.
* **Counseling Analytics & Reports:** Dashboard with filters (new/returning cases, year, major, counselor, topic) and CSV export.

## Out of scope

In-app live video/chat counseling, emergency crisis intervention workflows, and external calendar sync.

## Links

* [Product Backlog board](https://github.com/users/HoriKana29/projects/1)
