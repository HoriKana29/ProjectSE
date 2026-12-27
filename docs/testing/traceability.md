# Traceability matrix

Test plan section 2.3. One row for each acceptance criterion (AC) of the backlog items and for the NFR items.

Test case ID format: `TC-<GitHub issue number>-<AC number>`. The backlog number (#001) and the GitHub issue number (#8) are different, so both are shown.

Rules: every AC has at least one test case, and every item has at least one failure or edge-case test.

Summary: 58 AC in 22 items. Happy: 32, Failure: 21, Edge: 5. Every item has at least one failure or edge-case test.

Status values: Not written, Written, Passing, Failing, Blocked. Update the status each sprint. **Automated?** is Yes, Partly (a manual step remains) or No.

## Acceptance criteria of backlog items

| Test case | Backlog item | AC (short) | Kind | Level | Automated? | Status |
|---|---|---|---|---|---|---|
| TC-8-01 | #001 Students log in with CMU Account (issue #8) | Successful login redirects to the dashboard (CMU real login checked by hand; stub in CI) | Happy | E2E | Partly | Not written |
| TC-8-02 | #001 Students log in with CMU Account (issue #8) | Cancelled or failed login shows 'Login failed, please try again' and no session is created | Failure | Integration | Yes | Not written |
| TC-8-03 | #001 Students log in with CMU Account (issue #8) | Log out ends the session and returns to the login page | Happy | Integration | Yes | Not written |
| TC-9-01 | #002 PDPA consent terms acception panel (issue #9) | First login shows the PDPA terms and blocks every other page until accepted | Happy | E2E | Yes | Not written |
| TC-9-02 | #002 PDPA consent terms acception panel (issue #9) | Continue without ticking accept shows 'You must accept the terms to continue' | Failure | E2E | Yes | Not written |
| TC-10-01 | #003 Counselor-generated random token (issue #10) | Counselor creates a case; the token is random, has no expiry and is linked to that student | Happy | Integration | Yes | Not written |
| TC-10-02 | #003 Counselor-generated random token (issue #10) | Student enters their own valid token and becomes Verified | Happy | Integration | Yes | Not written |
| TC-10-03 | #003 Counselor-generated random token (issue #10) | Invalid token, or a token of another student, is rejected and the status stays unverified | Failure | Integration | Yes | Not written |
| TC-11-01 | #004 Student profile fields (issue #11) | Verified student saves name, year, major, advisor and phone and can proceed to booking | Happy | Integration | Yes | Not written |
| TC-11-02 | #004 Student profile fields (issue #11) | A blank required field blocks saving and highlights the field | Failure | Integration + E2E | Yes | Not written |
| TC-11-03 | #004 Student profile fields (issue #11) | The booking form has no mandatory counseling-topic field | Edge | E2E | Yes | Not written |
| TC-12-01 | #005 Counseling schedule calendar (issue #12) | Counselor saves available days and hours and the slots appear in the calendar | Happy | Integration + E2E | Yes | Not written |
| TC-12-02 | #005 Counseling schedule calendar (issue #12) | An end time earlier than the start time is rejected and nothing is saved | Failure | Unit + Integration | Yes | Not written |
| TC-13-01 | #006 3 counseling rooms linked to counselors (issue #13) | Faculty counselor changes the counselor of a room and students see the change immediately | Happy | Integration | Yes | Not written |
| TC-13-02 | #006 3 counseling rooms linked to counselors (issue #13) | A student sees the room number and the counselor name when selecting a slot | Happy | E2E | Yes | Not written |
| TC-13-03 | #006 3 counseling rooms linked to counselors (issue #13) | An intern cannot edit room assignments (403, controls blocked) | Failure | Integration + E2E | Yes | Not written |
| TC-14-01 | #007 System to prevent double-booking (issue #14) | Booking an already booked slot is rejected ('This slot is no longer available') and no second booking is created | Failure | Integration | Yes | Not written |
| TC-14-02 | #007 System to prevent double-booking (issue #14) | Two simultaneous bookings of the same free slot: exactly one is saved (start from `tests/database/test-concurrent.ts`) | Edge | Database (concurrency) | Yes | Not written |
| TC-15-01 | #008 One-hour appointment booking (issue #15) | Verified student books a one-hour slot; it is saved with date, time and status Confirmed | Happy | Integration + E2E | Yes | Not written |
| TC-15-02 | #008 One-hour appointment booking (issue #15) | An unverified student sees 'Please verify your token first' and no appointment is created | Failure | Integration | Yes | Not written |
| TC-16-01 | #009 Schedule cancellation and reschedule (issue #16) | Student reschedules or cancels; the status updates and the old slot is freed | Happy | Integration | Yes | Not written |
| TC-16-02 | #009 Schedule cancellation and reschedule (issue #16) | Counselor reschedules or cancels; the change is recorded and the student is notified (notification part waits for #018 and #019) | Happy | Integration | Partly | Not written |
| TC-16-03 | #009 Schedule cancellation and reschedule (issue #16) | Reschedule to a slot just taken by someone else is rejected and the student picks another | Failure | Database (concurrency) + Integration | Yes | Not written |
| TC-17-01 | #010 Appointment status view (issue #17) | 'My appointments' lists each appointment with date, time and status | Happy | E2E | Yes | Not written |
| TC-17-02 | #010 Appointment status view (issue #17) | With no appointments the page shows 'No appointments yet' | Edge | E2E | Yes | Not written |
| TC-18-01 | #011 Post-session notes, topics, latest revision (issue #18) | Saving topic, attendance status and case status works and details can be added later | Happy | Integration | Yes | Not written |
| TC-18-02 | #011 Post-session notes, topics, latest revision (issue #18) | Editing overwrites the session content and updates `updated_by` and `updated_at` | Happy | Integration + Database | Yes | Not written |
| TC-18-03 | #011 Post-session notes, topics, latest revision (issue #18) | Another faculty counselor or intern sees the latest saved record of every session | Happy | Integration | Yes | Not written |
| TC-18-04 | #011 Post-session notes, topics, latest revision (issue #18) | Saving without an attendance status shows 'Select attendance status' and nothing is saved | Failure | Integration | Yes | Not written |
| TC-19-01 | #012 Client's case history (issue #19) | A case with 3 sessions shows them newest first with date, status and notes | Happy | Integration | Yes | Not written |
| TC-19-02 | #012 Client's case history (issue #19) | A student opening a case history gets 'Access denied' (403) and sees no session or note | Failure | Integration | Yes | Not written |
| TC-20-01 | #013 Case status and manual open/close (issue #20) | Close Case sets the status to Closed and a case does not close automatically after saving notes | Happy | Integration | Yes | Not written |
| TC-20-02 | #013 Case status and manual open/close (issue #20) | For a returning student the counselor reopens the existing case and no new case is created | Happy | Integration | Yes | Not written |
| TC-20-03 | #013 Case status and manual open/close (issue #20) | A new student gets exactly one case | Happy | Integration + Database (unique) | Yes | Not written |
| TC-20-04 | #013 Case status and manual open/close (issue #20) | Creating a second case for the same student is blocked and the existing case opens | Failure | Integration + Database (constraint) | Yes | Not written |
| TC-21-01 | #014 Manage roles (role-based access control) (issue #21) | Faculty Counselor can view/edit shared cases, manage rooms, generate tokens and open/close cases | Happy | Integration (role matrix) | Yes | Not written |
| TC-21-02 | #014 Manage roles (role-based access control) (issue #21) | Intern can only view and record case data and gets 403 on rooms, tokens and roles | Failure | Integration (role matrix) | Yes | Not written |
| TC-21-03 | #014 Manage roles (role-based access control) (issue #21) | A student without a valid linked token is denied on the booking pages | Failure | Integration | Yes | Not written |
| TC-22-01 | #015 Mock seed data and staging access (issue #22) | The seed command creates mock students, counselors, slots and cases, all marked as test data | Happy | Integration (script) | Yes | Not written |
| TC-22-02 | #015 Mock seed data and staging access (issue #22) | The seed command refuses to run in production and changes no data | Failure | Unit | Yes | Not written |
| TC-23-01 | #016 Refer in and Refer out (issue #23) | Refer in assigns the case to another counselor, the transfer is logged and the history stays visible | Happy | Integration | Yes | Not written |
| TC-23-02 | #016 Refer in and Refer out (issue #23) | Refer out requires a destination and a reason | Happy | Integration + E2E | Yes | Not written |
| TC-23-03 | #016 Refer in and Refer out (issue #23) | Refer out with an empty destination or reason is blocked with a validation error | Failure | Integration + E2E | Yes | Not written |
| TC-24-01 | #017 Previous information after transfer (issue #24) | The receiving counselor sees all sessions, notes and the referral record (who and when) | Happy | Integration | Yes | Not written |
| TC-24-02 | #017 Previous information after transfer (issue #24) | A student opening a transferred case history gets 'Access denied' and sees no data | Failure | Integration | Yes | Not written |
| TC-25-01 | #018 Appointment confirmed or cancelled notification (issue #25) | Confirmation sends a web notification and a CMU email with date, time and room (real email checked by hand) | Happy | Integration (mail stub) + Manual | Partly | Not written |
| TC-25-02 | #018 Appointment confirmed or cancelled notification (issue #25) | A student does not see notifications about another student's appointment | Failure | Integration | Yes | Not written |
| TC-26-01 | #019 CMU Email / Web notifications and 1-day reminder (issue #26) | Confirm, reschedule or cancel sends a notification within 1 minute | Happy | Integration (timed) | Yes | Not written |
| TC-26-02 | #019 CMU Email / Web notifications and 1-day reminder (issue #26) | A reminder is sent 24 hours before the appointment with a prompt to confirm attendance | Happy | Integration (job with controlled time) | Yes | Not written |
| TC-26-03 | #019 CMU Email / Web notifications and 1-day reminder (issue #26) | A mail failure is logged and the appointment update is not rolled back | Failure | Integration (mail stub fails) | Yes | Not written |
| TC-27-01 | #020 Active and completed cases dashboard (issue #27) | 4 Ongoing and 2 Closed cases show Ongoing: 4 and Closed: 2 | Happy | Integration | Yes | Not written |
| TC-27-02 | #020 Active and completed cases dashboard (issue #27) | A student opening the dashboard gets 'Access denied' and no case data | Failure | Integration | Yes | Not written |
| TC-28-01 | #021 Dashboard filters and CSV export (issue #28) | Filters (new vs returning, year, major, counselor, topic) update the counts and the client list | Happy | Integration + E2E | Yes | Not written |
| TC-28-02 | #021 Dashboard filters and CSV export (issue #28) | Export CSV downloads a file that matches the filtered records | Happy | Integration + Manual (open the file) | Partly | Not written |
| TC-28-03 | #021 Dashboard filters and CSV export (issue #28) | When no record matches, the dashboard shows 0 results and an empty-state message | Edge | E2E | Yes | Not written |
| TC-34-01 | #022 Post-session satisfaction survey (issue #34) | After the appointment ends, the survey link or form is shown | Happy | Integration + E2E | Yes | Not written |
| TC-34-02 | #022 Post-session satisfaction survey (issue #34) | Before the appointment ends, the survey is not available | Failure | Integration | Yes | Not written |
| TC-34-03 | #022 Post-session satisfaction survey (issue #34) | Submitting saves the response and a second submission for the same session is blocked | Edge | Integration + Database (unique) | Yes | Not written |

## NFR items

| Test case | Item | Check | Level | Automated? | Status |
|---|---|---|---|---|---|
| TC-35-01 | #104 Page response time (issue #35) | Load test with 50 virtual users on the main flows. 95% of pages load in under 2 s on staging. | Performance | Yes (script run before each tag) | Not written |
| TC-36-01 | #105 PDPA and data protection (issue #36) | Every protected route returns 403 for each role that is not allowed (permission matrix) | Integration | Yes | Not written |
| TC-36-02 | #105 PDPA and data protection (issue #36) | A request without a session is rejected | Integration | Yes | Not written |
| TC-37-01 | #106 System availability (issue #37) | Health check log on staging shows at least 99% availability in the testing period | Monitoring | Yes (script) | Not written |

## Discovery and spike items

No test cases. When an item is answered, write the answer in the issue, then add AC or test rows here if the answer changes a story.

| Item | Question | Status |
|---|---|---|
| #107 Appointment cancellation policy (issue #38) | What are the exact cancellation and rescheduling rules? | Open |
| #108 Case access permissions (issue #39) | Which counselors can view or update a student's counseling history? | Open |
| #109 CMU Account authentication feasibility (issue #40) | Can CMU Account authentication be integrated, or is an alternative needed? | Open |

## Review notes on the AC wording

Found while writing the matrix. The PO and the authors of the items decide the fix; QA cannot write the test without guessing until they do.

| # | Item | Note | Suggested fix |
|---|---|---|---|
| 1 | #012 AC 1 | Says "my case", but the PRD, #011 AC 3 and #016 AC 1 say all counselors share cases | Write "a case" |
| 2 | #009 AC 2 | Triggers a notification, but notifications are Release 2 (#018, #019) and #009 is Release 1 | Move the notification part to #019, or move the AC |
| 3 | #001 AC 1 | Requires CMU Account login, but only Google login exists (spike #109) | Test with Google or the stub now. PO updates the wording if CMU is not possible. |
| 4 | #011 AC 1 and #013 AC 1, #014 AC 2 | #011 lets a counselor (faculty or intern) save the case status "closed", but only a faculty counselor can close a case (#013, #014) | Say in #011 that an intern cannot set the status to closed, or remove the case status from #011 |
| 5 | #003 AC 3, #008 AC 2, #014 AC 3 | Three AC describe the same rule (an unverified student is blocked from booking) | Keep one test and trace it to all three rows |
| 6 | #018 AC 1 and #019 AC 1 | Both cover the notification on confirmation. #018 requires web and CMU email, #019 says "CMU Email or Web notification". | Decide the channels once and write them in both |
| 7 | #021 AC 1 | "update accurately" is not measurable | Give example data, for example 3 new and 2 returning clients in November show 3 and 2 |
| 8 | #015 and #103 | Both seed mock data | Merge them or split the scope |
| 9 | #107 and #108 | Still open on the board, but #009 AC 1 and the PRD say reschedule and cancel anytime, and #011, #012, #016 treat cases as shared | Close them with the answer and a link to the client Q&A of 18 Dec |
