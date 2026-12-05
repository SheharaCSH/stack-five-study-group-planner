# User CRUD and Backend Verification (Deployed Site)

**Team:** Stack Five · **Project:** Study Group Planner · **Course:** COMP229
**Tested by:** Chamudi Shehara Hennayaka (Back-End Developer)
**Date:** December 5, 2026
**Site:** https://stack-five-study-group-planner.onrender.com
**Version tested:** `main` after merging PR #6 (`qa/jihyun-release3`)

Purpose: confirm full CRUD on the **user** object and the Release 3 backend fixes (BUG-01, BUG-02, BUG-03) on the live site. API endpoints are listed in [api-endpoints.md](api-endpoints.md).

## Summary

| # | Test | Expected | Result |
|---|---|---|---|
| 1 | Sign up with a 5-character password | Error, typed password not shown (BUG-01) | ✅ Pass |
| 2 | Sign up with an email without `@` | Rejected (BUG-03) | ✅ Pass |
| 3 | Sign up with valid details (**Create**) | Account created | ✅ Pass |
| 4 | Sign in: navigation bar | Home, Users, My Profile, Sign Out | ✅ Pass |
| 5 | My Profile (**Read**) | Name, email, joined date shown | ✅ Pass |
| 6 | Users page | List of users, names and join dates only (no emails) | ✅ Pass |
| 7 | Edit name (**Update**) | Profile updated successfully | ✅ Pass |
| 8 | Create group with max members 0 | Rejected (BUG-02) | ✅ Pass |
| 9 | Create group with valid details | Group created, shown under My Groups | ✅ Pass |
| 10 | Change password (**Update**) | Password updated successfully | ✅ Pass |
| 11 | Delete account (**Delete**) | Warning shown, account deleted, user signed out | ✅ Pass |
| 12 | Sign in with deleted account | Invalid email or password | ✅ Pass |

**Result: 12 / 12 passed.** Full CRUD on the user object works on the deployed site.

**Note (minor, cosmetic):** the invalid-email error shows the raw server text `User validation failed: email: Please fill a valid email address`. It works correctly; the wording could be shortened to `Please enter a valid email address`.

---

## Evidence

### 1. Short password — password is not echoed back (BUG-01)
![Short password](screenshots/crud-01.png)

### 2. Email without @ is rejected (BUG-03)
![Invalid email](screenshots/crud-02.png)

### 3. Create — new account
![Account created](screenshots/crud-03.png)

### 4. Signed-in navigation bar
![Navigation](screenshots/crud-04.png)

### 5. Read — My Profile
![Profile](screenshots/crud-05.png)

### 6. Users page
![Users](screenshots/crud-06.png)

### 7. Update — edit name
![Edit profile](screenshots/crud-07.png)
![Profile updated](screenshots/crud-08.png)

### 8. Max members 0 is rejected (BUG-02)
![Max members 0](screenshots/crud-09.png)

### 9. Valid group created
![Group created](screenshots/crud-10.png)

### 10. Update — change password
![Password updated](screenshots/crud-11.png)

### 11. Delete — account deletion
![Delete warning](screenshots/crud-12.png)
![Signed out after delete](screenshots/crud-13.png)

### 12. Deleted account can no longer sign in
![Sign in fails](screenshots/crud-14.png)
