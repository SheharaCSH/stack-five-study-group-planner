# API Endpoints — Study Group Planner

**Team:** Stack Five · **Course:** COMP229 · **Back-End Developer:** Chamudi Shehara Hennayaka
**Base URL (deployed):** `https://stack-five-study-group-planner.onrender.com/api`
**Base URL (local):** `http://localhost:5000/api`

Routes marked 🔒 need a signed-in user. Send the token from sign-up or sign-in in this header:

```
Authorization: Bearer <token>
```

Errors are returned as JSON: `{ "message": "..." }`.

---

## 1. Authentication and account (`/api/auth`)

| Method | Endpoint | Auth | Body (JSON) | Success | Common errors |
|---|---|---|---|---|---|
| POST | `/auth/register` | — | `name`, `email`, `password` (min 6) | 201 — user + `token` | 400 email already registered, invalid email, password too short |
| POST | `/auth/login` | — | `email`, `password` | 200 — user + `token` | 401 invalid email or password |
| GET | `/auth/me` | 🔒 | — | 200 — signed-in user (no password) | 401 no / invalid token |
| PUT | `/auth/me` | 🔒 | `name` and/or `email` | 200 — updated user | 400 empty name, invalid or taken email |
| PUT | `/auth/me/password` | 🔒 | `currentPassword`, `newPassword` (min 6) | 200 — `Password updated successfully` | 400 too short / same as old · 401 current password wrong |
| DELETE | `/auth/me` | 🔒 | — | 200 — `Account deleted` (also deletes the user's groups and removes them from other groups) | 401 |

**Sign out:** the frontend removes the token from `localStorage`; no API call is needed (JWT is stateless).

## 2. Users (`/api/users`)

| Method | Endpoint | Auth | Body | Success | Common errors |
|---|---|---|---|---|---|
| GET | `/users` | 🔒 | — | 200 — list of users (`name`, `createdAt` only; no emails or passwords) | 401 |

## 3. Study groups (`/api/groups`)

| Method | Endpoint | Auth | Body (JSON) | Success | Common errors |
|---|---|---|---|---|---|
| GET | `/groups` | — | — | 200 — all groups, newest first (landing page) | — |
| GET | `/groups/:id` | — | — | 200 — one group with creator and members | 404 not found · 400 invalid id |
| POST | `/groups` | 🔒 | `name`, `course` (required); `description`, `location`, `meetingTime`, `maxMembers` (min 1) | 201 — new group (creator added as member) | 400 missing fields, `maxMembers` below 1 |
| PUT | `/groups/:id` | 🔒 owner or admin | any of the fields above | 200 — updated group | 403 not the owner · 404 |
| DELETE | `/groups/:id` | 🔒 owner or admin | — | 200 — `Group deleted` | 403 not the owner · 404 |
| POST | `/groups/:id/join` | 🔒 | — | 200 — updated group | 403 owner can't join own group · 400 already a member / group full · 404 |
| DELETE | `/groups/:id/leave` | 🔒 | — | 200 — updated group | 403 owner can't leave own group · 400 not a member · 404 |

---

## 4. Security summary

- Passwords are hashed with **bcrypt** before saving; they are never returned by the API.
- Sign-in returns a **JWT** (valid 7 days). The `protect` middleware checks it on every 🔒 route.
- Only a group's **owner** (or an **admin**) can edit or delete it.
- Input is validated on the server: password length (min 6), email format, `maxMembers` at least 1.

## 5. Example (sign in, then create a group)

```bash
curl -X POST https://stack-five-study-group-planner.onrender.com/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"secret123"}'

curl -X POST https://stack-five-study-group-planner.onrender.com/api/groups \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -d '{"name":"COMP229 Review","course":"COMP229","maxMembers":5}'
```

Full test results: [test-cases.md](test-cases.md)
