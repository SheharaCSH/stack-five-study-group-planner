# Test Plan and Test Results

**Project:** Stack Five — Study Group Planner  
**Tester (QA / Security):** Jihyun Kim  
**Deployed site:** https://stack-five-study-group-planner.onrender.com

| Section | Content |
| --- | --- |
| 1 | Release 3 — API and security regression results on the deployed site |
| 2 | Defects found (bug list) and retest status |
| 3 | Remaining tests (UI, unit, E2E, performance, CI/CD) |
| 4 | Release 1 — local API and security test cases (Thunder Client) |
| 5 | Bug report template |

---

## 1. Release 3 — API and security results (deployed site)

**Run:** 2026-12-05 15:02 EST · **Base URL:** `https://stack-five-study-group-planner.onrender.com/api` · **Code:** `main` at `93aaf1c` (includes the bug fixes from PR #6)  
**Tool:** `tests/api/run-api-tests.sh` (curl). Each run registers throw-away accounts (`qa.a.<time>@example.com`, `qa.b.<time>@example.com`, `qa.role.<time>@example.com`) with random passwords, creates test groups, and at the end deletes the accounts with `DELETE /api/auth/me` (which also deletes their groups). Passwords and tokens are never printed.  
**Result:** 68 tests — **68 passed, 0 failed.** BUG-01, BUG-02 and BUG-03 are fixed and verified on the deployed site.

Re-run after every backend change (regression test):

```bash
bash tests/api/run-api-tests.sh                        # deployed site
bash tests/api/run-api-tests.sh http://localhost:5000  # local backend
```

| Area | Tests | Pass | Fail |
| --- | --- | --- | --- |
| Authentication | 13 | 13 | 0 |
| Study group CRUD and authorization | 15 | 15 | 0 |
| User profile and list users | 16 | 16 | 0 |
| Change password | 7 | 7 | 0 |
| Join and leave a group | 11 | 11 | 0 |
| Delete own account | 6 | 6 | 0 |
| **Total** | **68** | **68** | **0** |

**Run history**

| Date | Release | Tests | Pass | Fail | Notes |
| --- | --- | --- | --- | --- | --- |
| 2026-12-04 14:48 EST | Release 2 | 27 | 25 | 2 | BUG-01, BUG-02 found |
| 2026-12-05 09:53 EST | Release 3, first run | 65 | 60 | 5 | BUG-01, BUG-02, BUG-03, plus JOIN-04 and JOIN-08 got no response within 90 s. Repeated by hand twice (with and without the JSON header): 200 / 400 in under 1 s. Recorded as a temporary server delay, not a defect. |
| 2026-12-05 10:32 EST | Release 3 | 66 | 62 | 4 | Added AUTH-05. JOIN-04 / JOIN-08 pass. |
| 2026-12-05 10:54 EST | Bug-fix branch `qa/jihyun-release3`, local server + local MongoDB (not the team database) | 68 | 68 | 0 | BUG-01, BUG-02, BUG-03 fixed; new USER-01 / USER-01b (list users). Re-run on the deployed site after merge. |
| 2026-12-05 15:02 EST | Release 3 final, deployed site after PR #6 (`main` at `93aaf1c`) | 68 | 68 | 0 | All bugs fixed and verified. All test accounts and groups deleted at the end. |

Note: the 2026-12-04 runs could not delete their accounts (there was no delete API yet). Those accounts (`qa.a.*`, `qa.b.*`, `qa.role.*` `@example.com`) can be removed in MongoDB Atlas; their passwords were random and were not saved.

### Authentication

| ID | Test | Expected | Actual | Status |
| --- | --- | --- | --- | --- |
| AUTH-01 | Register new user A | 201, token returned | 201, user + token | Pass |
| AUTH-02 | Sign in with correct password | 200, token returned | 200, user + token | Pass |
| AUTH-03 | GET `/auth/me` with valid token | 200, own account | 200, account A | Pass |
| AUTH-04 | Sign in with the email typed in UPPER case | 200 | 200 | Pass |
| AUTH-05 | Register with an invalid email (no `@`) | 400 | 201, account created | **Fail** → BUG-03 |
| SEC-01 | Register the same email again | 400, `Email already registered` | 400, `Email already registered` | Pass |
| SEC-03 | Sign in with wrong password | 401, `Invalid email or password` | 401, `Invalid email or password` | Pass |
| SEC-07 | GET `/auth/me` without token | 401 | 401, `Not authorized, no token` | Pass |
| SEC-08 | GET `/auth/me` with invalid token | 401 | 401, `Not authorized, invalid token` | Pass |
| SEC-09 | Register the same email in UPPER case | 400, same friendly message | 400, `Email already registered` | Pass |
| SEC-10 | `/auth/me` does not return the password hash | no `password` field | no `password` field | Pass |
| SEC-11 | Sign-up request with `"role":"admin"` | 201, role stays `user` | 201, role `user` | Pass |
| SEC-12 | Too-short password (5 characters) | 400, password not echoed back | 400, error message contains the typed password | **Fail** → BUG-01 |

### Study group CRUD and authorization

| ID | Test | Expected | Actual | Status |
| --- | --- | --- | --- | --- |
| GROUP-01 | Create group as user A | 201, group `_id` | 201, group created | Pass |
| GROUP-02 | List groups | 200, new group in list | 200, group listed | Pass |
| GROUP-03 | Read one group | 200, correct group | 200, correct group | Pass |
| GROUP-04 | Update own group | 200, description changed | 200, `Updated description` | Pass |
| GROUP-05 | Delete own group | 200, `Group deleted` | 200, `Group deleted` | Pass |
| GROUP-06 | Read group after delete | 404, `Group not found` | 404, `Group not found` | Pass |
| GROUP-07 | Read group with invalid id | 400, `Invalid group id` | 400, `Invalid group id` | Pass |
| GROUP-08 | Create group without name/course | 400 | 400, validation message | Pass |
| GROUP-09 | Create group with `maxMembers: -5` | 400 | 201, group saved with -5 | **Fail** → BUG-02 |
| SEC-02 | Create group without token | 401 | 401, `Not authorized, no token` | Pass |
| SEC-04 | Register second regular user B | 201 | 201 | Pass |
| SEC-05 | User B edits A's group | 403 | 403, `Not allowed to edit this group` | Pass |
| SEC-06 | User B deletes A's group | 403 | 403, `Not allowed to delete this group` | Pass |
| SEC-06b | A's group unchanged after B's attempts | 200, data unchanged | 200, unchanged | Pass |
| SEC-13 | Update group without token | 401 | 401, `Not authorized, no token` | Pass |

### User profile — update own account (`PUT /api/auth/me`)

| ID | Test | Expected | Actual | Status |
| --- | --- | --- | --- | --- |
| USER-05a | Update profile without token | 401 | 401, `Not authorized, no token` | Pass |
| USER-05b | Change password without token | 401 | 401, `Not authorized, no token` | Pass |
| USER-05c | Delete account without token | 401 | 401, `Not authorized, no token` | Pass |
| USER-01b | List users (`GET /api/users`) without token | 401 | 401, `Not authorized, no token` (local) | Pass (local) |
| USER-01 | List users (signed in) | 200, names and join dates only, no email or password | 200, names and join dates only (local) | Pass (local) |
| USER-02 | Update own name | 200, new name returned | 200, `QA Tester A Renamed` | Pass |
| USER-02b | Read the account again | New name saved | New name returned | Pass |
| SEC-15 | Update response does not return the password hash | no `password` field | no `password` field | Pass |
| SEC-14 | Update request with `"role":"admin"` | 200, role stays `user` | 200, role `user` | Pass |
| USER-03 | User B sends A's `_id` in the update body | Only B's own account changes | 200, B's account (B's `_id`) changed | Pass |
| USER-03b | A's profile after B's request | Unchanged | Unchanged | Pass |
| USER-06 | Change email to one already used | 400, `Email already registered` | 400, `Email already registered` | Pass |
| USER-07 | Change name to blank spaces | 400, `Name cannot be empty` | 400, `Name cannot be empty` | Pass |
| USER-08 | Change email to an invalid address (no `@`) | 400 | 200, invalid address saved | **Fail** → BUG-03 |
| USER-09 | Change email typed in Mixed Case | 200, saved in lower case | 200, saved in lower case | Pass |
| USER-09b | Sign in with the new email | 200 | 200, token returned | Pass |

### Change password (`PUT /api/auth/me/password`)

| ID | Test | Expected | Actual | Status |
| --- | --- | --- | --- | --- |
| PWD-01 | Wrong current password | 401 | 401, `Current password is incorrect` | Pass |
| PWD-02 | New password too short (5 characters) | 400, password not echoed back | 400, `Password must be at least 6 characters` | Pass |
| PWD-03 | New password same as the current one | 400 | 400, `New password must be different from current password` | Pass |
| PWD-04 | Missing fields | 400 | 400, `Current password and new password are required` | Pass |
| PWD-05 | Change with the correct current password | 200 | 200, `Password updated successfully` | Pass |
| PWD-06 | Sign in with the old password | 401 | 401, `Invalid email or password` | Pass |
| PWD-07 | Sign in with the new password | 200 | 200, token returned | Pass |

### Join and leave a study group (`POST /api/groups/:id/join`, `DELETE /api/groups/:id/leave`)

| ID | Test | Expected | Actual | Status |
| --- | --- | --- | --- | --- |
| JOIN-05 | Join without token | 401 | 401, `Not authorized, no token` | Pass |
| JOIN-01 | User B joins A's group | 200, B in `members` | 200, B added | Pass |
| JOIN-02 | B joins the same group again | 400 | 400, `Already a member of this group` | Pass |
| JOIN-02b | Member count after the second join | 2 (A + B), no duplicate | 2 | Pass |
| JOIN-06 | Owner joins own group | 403 | 403, `Group owners cannot join their own group` | Pass |
| JOIN-03 | Join a full group (`maxMembers: 1`, owner already in it) | 400 | 400, `This group is full` | Pass |
| JOIN-07 | Join with invalid group id | 400 | 400, `Invalid group id` | Pass |
| JOIN-10 | Join a group that does not exist | 404 | 404, `Group not found` | Pass |
| JOIN-04 | B leaves the group | 200, B removed from `members` | 200, B removed | Pass |
| JOIN-08 | B leaves a group B is not in | 400 | 400, `You are not a member of this group` | Pass |
| JOIN-09 | Owner leaves own group | 403 | 403, `Group owners cannot leave their own group` | Pass |

### Delete own account (`DELETE /api/auth/me`)

| ID | Test | Expected | Actual | Status |
| --- | --- | --- | --- | --- |
| USER-04 | User B deletes own account | 200 | 200, `Account deleted` | Pass |
| USER-04b | Sign in as the deleted user | 401 | 401, `Invalid email or password` | Pass |
| USER-10 | Use the deleted user's old token | 401 | 401, `User not found` | Pass |
| USER-04c | Deleted user's membership in other groups | Removed | B no longer in A's group | Pass |
| USER-11 | User A (a group owner) deletes own account | 200 | 200, `Account deleted` | Pass |
| USER-11b | Groups created by A | Deleted with the account (404) | 404, `Group not found` | Pass |

---

## 2. Defects found

Retested on 2026-12-05 against `main` (`8d8c3e7`), API tests plus a check of the live site (signed out) and the code. The open items were then fixed in branch `qa/jihyun-release3` by the Tester and checked on a local server (68/68 API tests, plus the pages in the browser). The Back-End developer reviewed and merged the fixes (PR #6), and the deployed site passed 68/68 on 2026-12-05 15:02 EST.

| Bug | Found by | Severity | Description | Suggested fix | Owner | Status (2026-12-05) |
| --- | --- | --- | --- | --- | --- | --- |
| BUG-01 | SEC-12 | Medium (security) | Sign-up with a short password returns Mongoose's raw message, which repeats the typed password: ``Path `password` (`abc12`, length 5) is shorter…`` | Check the length in `authController.register` and return a fixed message, the same way the new change-password API already does (PWD-02 passes) | Back-End | **Fixed** (PR #6) — verified on the deployed site, 2026-12-05 |
| BUG-02 | GROUP-09 | Low | `maxMembers` accepts negative numbers (and 0); such a group counts as full, so nobody can join it | Add `min: 1` to `maxMembers` in `StudyGroup.js`; add `min={1}` to the form input | Back-End / Front-End | **Fixed** (PR #6) — verified on the deployed site, 2026-12-05 |
| BUG-03 | AUTH-05, USER-08 | Low | The API accepts an email without `@` on sign-up and on profile update. The forms use `type="email"`, but a direct API request is not checked | Add `match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email']` to `email` in `server/models/User.js` (covers both, because register and update both run model validation) | Back-End | **Fixed** (PR #6) — verified on the deployed site, 2026-12-05 |
| UI-01 | Manual (Home) | Medium (accessibility) | The large "Study Group Planner" heading on Home is almost invisible (very light grey on white) | Use a dark text colour with enough contrast | Front-End | **Fixed** — heading is `#3f4771` (checked on the live site) |
| UI-02 | Manual (Home) | Low | A signed-out visitor sees "My Groups — You haven't joined any study groups yet." | Show "Sign in to see your groups" with a Sign In button when not signed in | Front-End | **Fixed** (PR #6) — verified on the deployed site; signed-out visitors see "Please sign in to see your study groups." |
| UI-03 | Manual (browser tab) | Low (SEO) | Browser tab title is `client` | Set `<title>Study Group Planner</title>` in `client/index.html` | Front-End | **Fixed** — title is "Study Group Planner" |
| REQ-01 | Requirement check | High (rubric) | Home page has no team logo (required: site name **and** team logo) | Add the Stack Five logo to the Menu/Home | Front-End | **Fixed** — logo in the menu bar |
| REQ-02 | Requirement check | Low | No Sign Up link in the navigation bar | Add a Sign Up item for signed-out users | Front-End | **Closed — team decision.** The Sign In page links to Sign Up (`/signup`), which the Front-End developer finds more natural. The brief asks for pages that allow Sign Up and Sign In, and both exist. |
| REQ-03 | Requirement check | High (rubric) | Signed-in navigation shows "My Page" only; the brief says: "When the user is logged in, the navigation bar should show the users, Myprofile and signout Navigation Item." | Rename "My Page" to "My Profile"; add a Users item (this also needs a Users page and a list-users API) | Front-End / Back-End | **Fixed** (PR #6) — signed-in menu: Home, Users, My Profile, Sign Out; new Users page (`client/user/Users.jsx`) and `GET /api/users` |
| REQ-04 | Requirement check | High (rubric) | No API to update or delete a user (full CRUD on the user object is required) | Add update and delete for the user (owner only) and connect them to the profile page | Back-End / Front-End | **Fixed** — `PUT /api/auth/me`, `PUT /api/auth/me/password`, `DELETE /api/auth/me`; all account tests pass on the deployed site (2026-12-05) |

Severity guide: **High** = a marking requirement is missing; **Medium** = security or accessibility problem; **Low** = minor validation or polish.

---

## 3. Remaining tests

| ID | Area | Test | Expected | Status |
| --- | --- | --- | --- | --- |
| USER-01 | User CRUD | List users (Users page / API) | Signed-in user sees the list | Pass (deployed, 2026-12-05) — USER-01, USER-01b; Users page checked locally |
| USER-02 – 05 | User CRUD | Update, protect and delete own account (API) | See Section 1 | Pass (2026-12-05) |
| JOIN-01 – 05 | Join/leave | Join, duplicate, full group, leave, no token (API) | See Section 1 | Pass (2026-12-05) |
| NAV-01 | Navigation | Signed out: Sign In and Sign Up can be reached | Sign In in the menu; Sign Up from the Sign In page | Pass (2026-12-05) — Sign Up is linked from the Sign In page (team decision, REQ-02) |
| NAV-02 | Navigation | Signed in: menu shows Users, My Profile, Sign Out | As listed | Pass (local, 2026-12-05) — Home, Users, My Profile, Sign Out |
| NAV-03 | Navigation | Current page is highlighted in the menu | Active item highlighted on every page | Partly checked — Home is highlighted when signed out |
| UI-CRUD-01 | Frontend | Create, edit and delete a group through the UI | Each change appears without errors and survives a refresh | Not run |
| UI-CRUD-02 | Frontend | Edit/Delete buttons on another user's group | Hidden | Not run |
| UI-JOIN-01 | Frontend | Join Group / Leave Group button in the group window | Member count changes; owner sees no Join button | Not run |
| UI-PROFILE-01 | Frontend | Profile page: edit name/email, change password, delete account | Each action works and shows a message | Not run |
| UI-VAL-01 | Frontend | Submit Sign Up / group forms with empty or invalid fields | Clear error messages, nothing saved | Not run |
| DEP-01 | Deployment | Refresh on `/signin`, `/user/:id` | Page loads (no "Cannot GET") | Pass (2026-12-04) |
| DEP-02 | Deployment | Browser console on each page | No red errors | Not run |
| PERF-01 | Performance | Lighthouse (Desktop) on Home — before and after improvements | Scores recorded and improved | Not run |
| UNIT-01 | Unit test | Component/function unit tests | All tests pass (screenshot) | Not run |
| E2E-01 | E2E (Cypress) | Recorded flow: sign up → sign in → create/edit/delete group → sign out | Generated `.cy.js` runs and passes | Not run |
| CICD-01 | CI/CD | Change visible text on a branch → merge to `main` → Render redeploys | Before/after screenshots show the change | Not run |

---

## 4. Release 1 — local API and security test cases (2026-11-14)

**Tool:** Thunder Client (VS Code)  
**Environment:** Local Express API at `http://127.0.0.1:5000`; local MongoDB  
**Note:** Superseded by the deployed-site results in Section 1; kept as the Release 1 record.

### Observed test results

Only results that were visible in the tester's Thunder Client screenshots are marked **Pass**. Other cases are pending and must be updated after actual execution. Status codes are not sufficient by themselves: verify the response content and any required data changes.

| ID | Method and endpoint | Test / expected result | Actual result | Status | EDD evidence |
| --- | --- | --- | --- | --- | --- |
| AUTH-01 | POST `/api/auth/register` | Register a new user; 201 Created, user and token returned | 201 Created; user details and token returned | Pass | Figure 10 (replace image if using tester's evidence) |
| SEC-01 | POST `/api/auth/register` | Re-register the same email; 400 and `Email already registered` | 400 Bad Request; `Email already registered` | Pass | Figure 20 |
| AUTH-02 | POST `/api/auth/login` | Sign in with correct credentials; 200 OK and token | 200 OK; user details and token returned | Pass | Figure 11 (replace image if using tester's evidence) |
| AUTH-03 | GET `/api/auth/me` | Valid Bearer token; 200 and account details | Not yet verified | Not run | Additional test |
| GROUP-01 | POST `/api/groups` | Valid Bearer token and group JSON; 201 and new group ID | 201 Created; group information and ID returned | Pass | Figure 12 (replace image if using tester's evidence) |
| GROUP-02 | GET `/api/groups` | 200 OK; list includes created group | Not yet verified | Not run | Figure 13 |
| GROUP-03 | GET `/api/groups/:id` | 200 OK; return the specified group | Not yet verified | Not run | Additional test |
| GROUP-04 | PUT `/api/groups/:id` | Creator token; 200 OK and description changed to `Updated description` | Not yet verified | Not run | Figure 14 |
| SEC-02 | POST `/api/groups` | No token; 401 and `Not authorized, no token` | Not yet verified | Not run | Figure 16 |
| SEC-03 | POST `/api/auth/login` | Incorrect password; 401 and `Invalid email or password` | Not yet verified | Not run | Figure 17 |
| SEC-04 | POST `/api/auth/register` | Register separate regular user B; 201 Created | Not yet verified | Not run | Figure 18 |
| SEC-05 | PUT `/api/groups/:id` | User B attempts to edit user A's group; 403 and denial message | Not yet verified | Not run | Figure 19 |
| SEC-06 | DELETE `/api/groups/:id` | User B attempts to delete user A's group; 403 and group remains | Not yet verified | Not run | Additional test |
| GROUP-05 | DELETE `/api/groups/:id` | Creator token; 200 OK and `Group deleted` | Not yet verified | Not run | Figure 15 |
| GROUP-06 | GET `/api/groups/:id` | After deletion, 404 and `Group not found` | Not yet verified | Not run | Additional test |

### Test sequence and safeguards

1. Register user A, then send the same request again to verify duplicate-email rejection.
2. Sign in as A. Keep the returned JWT private; do not commit credentials or secrets.
3. Create one disposable test group using A's token. Save the group's `_id` for later requests.
4. Read the group, update its description, and verify that the change persists.
5. Test missing-token requests, invalid login, and access using another **regular** user B.
6. **Only after authorization tests**, delete the disposable group using A's token; verify that it cannot be retrieved afterward.
7. Replace `Not run` entries with the actual status and response observations; use `Pass`, `Fail`, or `Blocked` as appropriate. Record bugs without changing results to expected values.

### Evidence and security

- EDD Section 7.2 (API Testing): Figures 10–15.
- EDD Section 7.3 (Security Testing): Figures 16–20.
- Take screenshots showing method, URL, response status, and response body; for POST/PUT show the relevant request body where safe.
- **Redact passwords, JWT token values, and all `.env` secrets** before uploading screenshots or sharing the EDD.
- Screenshot references only count as the tester's evidence when they show the tester's own executed requests. Existing teammate screenshots can remain separately attributed.

---

## 5. Bug report template (duplicate only for real observed issues)

**Test ID:**  
**Expected result:**  
**Actual result:**  
**Steps to reproduce:**  
**Evidence:**  
**Status / retest:**  
