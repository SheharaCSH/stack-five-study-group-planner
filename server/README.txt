Study Group Planner API

All routes use the /api base path. Routes marked "Bearer token" require the
Authorization header: Authorization: Bearer <token>.

Authentication and account
- POST /api/auth/register - Create an account.
- POST /api/auth/login - Sign in and receive a JWT.
- GET /api/auth/me - Get the signed-in account (Bearer token).
- PUT /api/auth/me - Update the signed-in account's name and/or email
  (Bearer token). JSON body fields: name, email. The response omits password.
- PUT /api/auth/me/password - Change the signed-in account's password
  (Bearer token). JSON body fields: currentPassword, newPassword. The current
  password must match and the new password must contain at least 6 characters.
- DELETE /api/auth/me - Delete the signed-in account (Bearer token). Groups
  created by the account are deleted; membership is removed from other groups.

Users
- GET /api/users - List all users for the Users page (Bearer token). Only name
  and join date (createdAt) are returned; email and password are not.

Study groups
- GET /api/groups - List groups.
- GET /api/groups/:id - Get one group.
- POST /api/groups - Create a group (Bearer token).
- PUT /api/groups/:id - Update a group (owner or admin; Bearer token).
- DELETE /api/groups/:id - Delete a group (owner or admin; Bearer token).
- POST /api/groups/:id/join - Join a group (Bearer token). Owners cannot join
  their own group; duplicate membership and full groups are rejected.
- DELETE /api/groups/:id/leave - Leave a group (Bearer token). Owners cannot
  leave their own group.
