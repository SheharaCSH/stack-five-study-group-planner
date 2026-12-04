# Test Plan and Test Results

**Project:** Stack Five — Study Group Planner  
**Tester (QA / Security):** Jihyun Kim  
**Deployed site:** https://stack-five-study-group-planner.onrender.com

| Section | Content |
| --- | --- |
| 1 | Release 2 — API and security results on the deployed site |
| 2 | Defects found (bug list) |
| 3 | Release 2 — planned tests for features still in progress |
| 4 | Release 1 — local API and security test cases (Thunder Client) |
| 5 | Bug report template |

---

## 1. Release 2 — API and security results (deployed site)

**Run:** 2026-12-04 14:48 EST · **Base URL:** `https://stack-five-study-group-planner.onrender.com/api`  
**Tool:** `tests/api/run-api-tests.sh` (curl). Each run registers throw-away accounts (`qa.a.<time>@example.com`, `qa.b.<time>@example.com`) with random passwords and deletes its test groups at the end. Passwords and tokens are never printed.  
**Result:** 25 passed, 2 failed.

Re-run after every backend change (regression test):

```bash
bash tests/api/run-api-tests.sh                        # deployed site
bash tests/api/run-api-tests.sh http://localhost:5000  # local backend
```

### Authentication

| ID | Test | Expected | Actual | Status |
| --- | --- | --- | --- | --- |
| AUTH-01 | Register new user A | 201, token returned | 201, user + token | Pass |
| AUTH-02 | Sign in with correct password | 200, token returned | 200, user + token | Pass |
| AUTH-03 | GET `/auth/me` with valid token | 200, own account | 200, account A | Pass |
| AUTH-04 | Sign in with the email typed in UPPER case | 200 | 200 | Pass |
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

---

## 2. Defects found

| Bug | Found by | Severity | Description | Suggested fix | Owner |
| --- | --- | --- | --- | --- | --- |
| BUG-01 | SEC-12 | Medium (security) | Sign-up with a short password returns Mongoose's raw message, which repeats the typed password: ``Path `password` (`abc12`, length 5) is shorter…`` | Validate length in `authController.register` and return a fixed message such as `Password must be at least 6 characters` | Back-End |
| BUG-02 | GROUP-09 | Low | `maxMembers` accepts negative numbers (and 0) | Add `min: 1` to `maxMembers` in `StudyGroup.js`; add `min={1}` to the form input | Back-End / Front-End |
| UI-01 | Manual (Home) | Medium (accessibility) | The large "Study Group Planner" heading on Home is almost invisible (very light grey on white) | Use a dark text colour with enough contrast | Front-End |
| UI-02 | Manual (Home) | Low | A signed-out visitor sees "My Groups — You haven't joined any study groups yet." | Show "Sign in to see your groups" with a Sign In button when not signed in | Front-End |
| UI-03 | Manual (browser tab) | Low (SEO) | Browser tab title is `client` | Set `<title>Study Group Planner</title>` in `client/index.html` | Front-End |
| REQ-01 | Requirement check | High (rubric) | Home page has no team logo (required: site name **and** team logo) | Add the Stack Five logo to the Menu/Home | Front-End |
| REQ-02 | Requirement check | High (rubric) | No Sign Up link in the navigation bar | Add a Sign Up item for signed-out users | Front-End |
| REQ-03 | Requirement check | High (rubric) | Signed-in navigation shows "My Page" only; the brief asks for Users, My Profile and Sign Out | Rename/add navigation items | Front-End |
| REQ-04 | Requirement check | High (rubric) | No API to update or delete a user (full CRUD on the user object is required) | Add `PUT /api/users/:id` and `DELETE /api/users/:id` (owner or admin only) and connect them to the profile page | Back-End / Front-End |

Severity guide: **High** = a marking requirement is missing; **Medium** = security or accessibility problem; **Low** = minor validation or polish.

---

## 3. Release 2 — planned tests (run when the features are merged)

| ID | Area | Test | Expected | Status |
| --- | --- | --- | --- | --- |
| USER-01 | User CRUD | List users (Users page / API) | Signed-in user sees the list | Not run |
| USER-02 | User CRUD | Update own profile (name/email) | 200, change visible after refresh | Not run |
| USER-03 | User CRUD | User B updates user A's profile | 403 | Not run |
| USER-04 | User CRUD | Delete own account | 200, cannot sign in afterwards | Not run |
| USER-05 | User CRUD | Update/delete without token | 401 | Not run |
| JOIN-01 | Join/leave | Join another user's group | 200, user added to `members` | Not run |
| JOIN-02 | Join/leave | Join the same group twice | Rejected, no duplicate member | Not run |
| JOIN-03 | Join/leave | Join a full group (`members` = `maxMembers`) | Rejected with a clear message | Not run |
| JOIN-04 | Join/leave | Leave a joined group | 200, user removed from `members` | Not run |
| JOIN-05 | Join/leave | Join without token | 401 | Not run |
| NAV-01 | Navigation | Signed out: menu shows Home, Sign In, Sign Up | As listed | Not run |
| NAV-02 | Navigation | Signed in: menu shows Users, My Profile, Sign Out | As listed | Not run |
| NAV-03 | Navigation | Current page is highlighted in the menu | Active item highlighted on every page | Not run |
| UI-CRUD-01 | Frontend | Create, edit and delete a group through the UI | Each change appears without errors and survives a refresh | Not run |
| UI-CRUD-02 | Frontend | Edit/Delete buttons on another user's group | Hidden | Not run |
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
