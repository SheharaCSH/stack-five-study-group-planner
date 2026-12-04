# Release 1 — API and Security Test Cases

**Project:** Stack Five — Study Group Planner  
**Tester:** Jihyun Kim  
**Tool:** Thunder Client (VS Code)  
**Environment:** Local Express API at `http://127.0.0.1:5000`; local MongoDB  
**Test status:** In progress

## Observed test results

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

## Test sequence and safeguards

1. Register user A, then send the same request again to verify duplicate-email rejection.
2. Sign in as A. Keep the returned JWT private; do not commit credentials or secrets.
3. Create one disposable test group using A's token. Save the group's `_id` for later requests.
4. Read the group, update its description, and verify that the change persists.
5. Test missing-token requests, invalid login, and access using another **regular** user B.
6. **Only after authorization tests**, delete the disposable group using A's token; verify that it cannot be retrieved afterward.
7. Replace `Not run` entries with the actual status and response observations; use `Pass`, `Fail`, or `Blocked` as appropriate. Record bugs without changing results to expected values.

## Evidence and security

- EDD Section 7.2 (API Testing): Figures 10–15.
- EDD Section 7.3 (Security Testing): Figures 16–20.
- Take screenshots showing method, URL, response status, and response body; for POST/PUT show the relevant request body where safe.
- **Redact passwords, JWT token values, and all `.env` secrets** before uploading screenshots or sharing the EDD.
- Screenshot references only count as the tester's evidence when they show the tester's own executed requests. Existing teammate screenshots can remain separately attributed.

## Bug report template (duplicate only for real observed issues)

**Test ID:**  
**Expected result:**  
**Actual result:**  
**Steps to reproduce:**  
**Evidence:**  
**Status / retest:**  
