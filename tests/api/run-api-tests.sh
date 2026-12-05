#!/usr/bin/env bash
# Stack Five – Study Group Planner: API and security regression tests.
#
# Usage:
#   bash tests/api/run-api-tests.sh                                   # deployed site (default)
#   bash tests/api/run-api-tests.sh http://localhost:5000             # local backend
#
# Each run creates throw-away accounts (qa.a.<time>@example.com, qa.b.<time>@example.com,
# qa.role.<time>@example.com) with random passwords and test groups. At the end the accounts are
# deleted with DELETE /api/auth/me, which also deletes their groups.
# Passwords and tokens are never printed. Requires: bash, curl, node.

BASE="${1:-https://stack-five-study-group-planner.onrender.com}"
API="$BASE/api"
RUN="$(date +%s)"
EMAIL_A="qa.a.$RUN@example.com"
EMAIL_B="qa.b.$RUN@example.com"
randpass() { node -e "console.log(require('crypto').randomBytes(9).toString('base64url'))"; }
PASS_A="$(randpass)"; PASS_A2="$(randpass)"; PASS_B="$(randpass)"
TMP="$(mktemp)"
PASSED=0; FAILED=0
NOBODY="000000000000000000000000" # valid ObjectId that does not exist

# call METHOD PATH [TOKEN] [JSON_BODY] -> sets $STATUS and $BODY
call() {
  local args=(-s -o "$TMP" -w '%{http_code}' --max-time 90 -X "$1" "$API$2" -H 'Content-Type: application/json')
  [ -n "$3" ] && args+=(-H "Authorization: Bearer $3")
  [ -n "$4" ] && args+=(-d "$4")
  STATUS="$(curl "${args[@]}")"
  BODY="$(cat "$TMP")"
}

# json EXPRESSION -> evaluates against the last response body, e.g. json '.token'
json() {
  printf '%s' "$BODY" | node -e "let s='';process.stdin.on('data',d=>s+=d).on('end',()=>{try{const o=JSON.parse(s);const v=(function(){return eval('o'+process.argv[1])})();console.log(v===undefined||v===null?'':(typeof v==='object'?JSON.stringify(v):v))}catch(e){console.log('')}})" "$1"
}

# short, safe summary of the response (tokens removed, member lists shortened)
summary() {
  printf '%s' "$BODY" | node -e "let s='';process.stdin.on('data',d=>s+=d).on('end',()=>{let t=s;try{const o=JSON.parse(s);if(Array.isArray(o))t='['+o.length+' items]';else{if(o.token)o.token='<hidden>';if(Array.isArray(o.members))o.members='['+o.members.length+' members]';t=JSON.stringify(o)}}catch(e){t=s.replace(/\s+/g,' ')}console.log(t.slice(0,110))})"
}

# check ID "description" EXPECTED_STATUS [extra-condition-result yes/no] ["extra-condition text"]
check() {
  local ok="no"
  [ "$STATUS" = "$3" ] && ok="yes"
  if [ -n "$4" ] && [ "$4" != "yes" ]; then ok="no"; fi
  local result="FAIL"; [ "$ok" = "yes" ] && result="PASS"
  [ "$ok" = "yes" ] && PASSED=$((PASSED+1)) || FAILED=$((FAILED+1))
  printf '| %s | %s | %s%s | %s %s | **%s** |\n' "$1" "$2" "$3" "${5:+ + $5}" "$STATUS" "$(summary)" "$result"
}

has()   { case "$BODY" in *"$1"*) echo yes;; *) echo no;; esac; }
lacks() { case "$BODY" in *"$1"*) echo no;; *) echo yes;; esac; }
eq()    { [ "$1" = "$2" ] && echo yes || echo no; }
set_()  { [ -n "$1" ] && echo yes || echo no; }

section() {
  echo
  echo "### $1"
  echo
  echo "| ID | Test | Expected | Actual (status + response) | Result |"
  echo "| --- | --- | --- | --- | --- |"
}

echo "Waking up $BASE ..." >&2
curl -s -o /dev/null --max-time 120 "$BASE/" || true

echo "Run: $(date '+%Y-%m-%d %H:%M %Z') · Base: $BASE"

# --- Authentication -------------------------------------------------------
section "Authentication"
call POST /auth/register "" "{\"name\":\"QA Tester A\",\"email\":\"$EMAIL_A\",\"password\":\"$PASS_A\"}"
TOKEN_A="$(json .token)"; ID_A="$(json ._id)"
check AUTH-01 "Register new user A" 201 "$(set_ "$TOKEN_A")" "token returned"

call POST /auth/register "" "{\"name\":\"QA Tester A\",\"email\":\"$EMAIL_A\",\"password\":\"$PASS_A\"}"
check SEC-01 "Register the same email again" 400 "$(has 'Email already registered')" "'Email already registered'"

UPPER_A="$(printf '%s' "$EMAIL_A" | tr '[:lower:]' '[:upper:]')"
call POST /auth/register "" "{\"name\":\"QA Tester A\",\"email\":\"$UPPER_A\",\"password\":\"$PASS_A\"}"
check SEC-09 "Register same email in UPPER case" 400 "$(has 'Email already registered')" "same friendly message, no DB error text"

call POST /auth/login "" "{\"email\":\"$EMAIL_A\",\"password\":\"$PASS_A\"}"
check AUTH-02 "Sign in with correct password" 200 "$(set_ "$(json .token)")" "token returned"

call POST /auth/login "" "{\"email\":\"$UPPER_A\",\"password\":\"$PASS_A\"}"
check AUTH-04 "Sign in with email in UPPER case" 200 "" ""

call POST /auth/login "" "{\"email\":\"$EMAIL_A\",\"password\":\"wrong-password\"}"
check SEC-03 "Sign in with wrong password" 401 "$(has 'Invalid email or password')" "'Invalid email or password'"

call GET /auth/me "$TOKEN_A"
check AUTH-03 "GET /auth/me with valid token" 200 "$(eq "$(json .email)" "$EMAIL_A")" "own account returned"
check SEC-10 "GET /auth/me hides password hash" 200 "$(set_ "$([ -z "$(json .password)" ] && echo y)")" "no password field"

call GET /auth/me ""
check SEC-07 "GET /auth/me without token" 401 "" ""

call GET /auth/me "not-a-real-token"
check SEC-08 "GET /auth/me with invalid token" 401 "" ""

call POST /auth/register "" "{\"name\":\"QA Role\",\"email\":\"qa.role.$RUN@example.com\",\"password\":\"$PASS_B\",\"role\":\"admin\"}"
TOKEN_ROLE="$(json .token)"
check SEC-11 "Sign-up cannot set role=admin" 201 "$(eq "$(json .role)" "user")" "role stays 'user'"

call POST /auth/register "" "{\"name\":\"QA Short\",\"email\":\"qa.short.$RUN@example.com\",\"password\":\"abc12\"}"
check SEC-12 "Too-short password rejected without echoing it" 400 "$(lacks 'abc12')" "password not echoed back"

call POST /auth/register "" "{\"name\":\"QA Bad Email\",\"email\":\"bad-signup-email-$RUN\",\"password\":\"$PASS_B\"}"
TOKEN_BAD="$(json .token)" # deleted at the end if the account was created
check AUTH-05 "Register with an invalid email (no @)" 400 "" ""

# --- Study group CRUD ------------------------------------------------------
section "Study group CRUD and authorization"
GROUP_JSON='{"name":"QA Test Group","course":"COMP229","description":"Created by API test","location":"Library","meetingTime":"2026-12-10T17:00:00.000Z","maxMembers":5}'
call POST /groups "" "$GROUP_JSON"
check SEC-02 "Create group without token" 401 "" ""

call POST /groups "$TOKEN_A" "$GROUP_JSON"
GID="$(json ._id)"
check GROUP-01 "Create group as user A" 201 "$(set_ "$GID")" "group _id returned"

call POST /groups "$TOKEN_A" '{"description":"missing name and course"}'
check GROUP-08 "Create group without required name/course" 400 "" ""

call POST /groups "$TOKEN_A" '{"name":"QA Negative","course":"COMP229","maxMembers":-5}'
NEG_ID="$(json ._id)"
check GROUP-09 "Create group with maxMembers = -5" 400 "" ""

call GET /groups
check GROUP-02 "List groups" 200 "$(has "$GID")" "new group in list"

call GET "/groups/$GID"
check GROUP-03 "Read one group" 200 "$(eq "$(json .name)" "QA Test Group")" "correct group"

call GET /groups/not-an-id
check GROUP-07 "Read group with invalid id" 400 "$(has 'Invalid group id')" "'Invalid group id'"

call PUT "/groups/$GID" "$TOKEN_A" '{"description":"Updated description"}'
check GROUP-04 "Update own group (A)" 200 "$(eq "$(json .description)" "Updated description")" "description changed"

call PUT "/groups/$GID" "" '{"description":"no token"}'
check SEC-13 "Update group without token" 401 "" ""

call POST /auth/register "" "{\"name\":\"QA Tester B\",\"email\":\"$EMAIL_B\",\"password\":\"$PASS_B\"}"
TOKEN_B="$(json .token)"; ID_B="$(json ._id)"
check SEC-04 "Register second regular user B" 201 "$(set_ "$TOKEN_B")" "token returned"

call PUT "/groups/$GID" "$TOKEN_B" '{"description":"Hacked by B"}'
check SEC-05 "User B edits A's group" 403 "" ""

call DELETE "/groups/$GID" "$TOKEN_B"
check SEC-06 "User B deletes A's group" 403 "" ""

call GET "/groups/$GID"
check SEC-06b "A's group unchanged after B's attempts" 200 "$(eq "$(json .description)" "Updated description")" "still 'Updated description'"

call DELETE "/groups/$GID" "$TOKEN_A"
check GROUP-05 "Delete own group (A)" 200 "$(has 'Group deleted')" "'Group deleted'"

call GET "/groups/$GID"
check GROUP-06 "Read group after delete" 404 "$(has 'Group not found')" "'Group not found'"

# --- User profile: update (Release 3) -------------------------------------
section "User profile (update own account)"
call PUT /auth/me "" '{"name":"no token"}'
check USER-05a "Update profile without token" 401 "" ""

call PUT /auth/me/password "" '{"currentPassword":"x","newPassword":"yyyyyy"}'
check USER-05b "Change password without token" 401 "" ""

call DELETE /auth/me ""
check USER-05c "Delete account without token" 401 "" ""

call GET /users ""
check USER-01b "List users without token" 401 "" ""

call GET /users "$TOKEN_A"
check USER-01 "List users (signed in)" 200 "$(set_ "$([ "$(has 'QA Tester A')$(lacks '"email"')$(lacks '"password"')" = "yesyesyes" ] && echo y)")" "names only, no email or password"

call PUT /auth/me "$TOKEN_A" '{"name":"QA Tester A Renamed"}'
check USER-02 "Update own name (A)" 200 "$(eq "$(json .name)" "QA Tester A Renamed")" "new name returned"
check SEC-15 "Profile update response hides password hash" 200 "$(set_ "$([ -z "$(json .password)" ] && echo y)")" "no password field"

call GET /auth/me "$TOKEN_A"
check USER-02b "New name saved (GET /auth/me again)" 200 "$(eq "$(json .name)" "QA Tester A Renamed")" "name persisted"

call PUT /auth/me "$TOKEN_A" '{"name":"QA Tester A Renamed","role":"admin"}'
check SEC-14 "Profile update cannot set role=admin" 200 "$(eq "$(json .role)" "user")" "role stays 'user'"

call PUT /auth/me "$TOKEN_B" "{\"_id\":\"$ID_A\",\"name\":\"Hacked by B\"}"
check USER-03 "User B sends A's _id in the update body" 200 "$(eq "$(json ._id)" "$ID_B")" "only B's own account changed"
call GET /auth/me "$TOKEN_A"
check USER-03b "A's profile unchanged after B's request" 200 "$(eq "$(json .name)" "QA Tester A Renamed")" "still 'QA Tester A Renamed'"

call PUT /auth/me "$TOKEN_A" "{\"email\":\"$EMAIL_B\"}"
check USER-06 "Change email to one already used (B's)" 400 "$(has 'Email already registered')" "'Email already registered'"

call PUT /auth/me "$TOKEN_A" '{"name":"   "}'
check USER-07 "Change name to blank spaces" 400 "$(has 'Name cannot be empty')" "'Name cannot be empty'"

call PUT /auth/me "$TOKEN_A" "{\"email\":\"not-an-email-$RUN\"}"
check USER-08 "Change email to an invalid address (no @)" 400 "$(lacks 'already registered')" "invalid email rejected"
# If the invalid address was accepted, put A's real address back so the next tests still work.
[ "$STATUS" = "200" ] && call PUT /auth/me "$TOKEN_A" "{\"email\":\"$EMAIL_A\"}"

NEW_EMAIL_A="qa.a2.$RUN@example.com"
MIXED_EMAIL_A="QA.A2.$RUN@Example.com"
call PUT /auth/me "$TOKEN_A" "{\"email\":\"$MIXED_EMAIL_A\"}"
check USER-09 "Change email (typed in Mixed Case)" 200 "$(eq "$(json .email)" "$NEW_EMAIL_A")" "saved in lower case"
[ "$STATUS" = "200" ] && EMAIL_A="$NEW_EMAIL_A"

call POST /auth/login "" "{\"email\":\"$EMAIL_A\",\"password\":\"$PASS_A\"}"
check USER-09b "Sign in with the new email" 200 "$(set_ "$(json .token)")" "token returned"

# --- User profile: password ------------------------------------------------
section "Change password"
call PUT /auth/me/password "$TOKEN_A" "{\"currentPassword\":\"wrong-password\",\"newPassword\":\"$PASS_A2\"}"
check PWD-01 "Wrong current password" 401 "$(has 'Current password is incorrect')" "'Current password is incorrect'"

call PUT /auth/me/password "$TOKEN_A" "{\"currentPassword\":\"$PASS_A\",\"newPassword\":\"abc12\"}"
check PWD-02 "New password too short (5 characters)" 400 "$(lacks 'abc12')" "fixed message, password not echoed"

call PUT /auth/me/password "$TOKEN_A" "{\"currentPassword\":\"$PASS_A\",\"newPassword\":\"$PASS_A\"}"
check PWD-03 "New password same as current" 400 "$(has 'must be different')" "'must be different'"

call PUT /auth/me/password "$TOKEN_A" '{}'
check PWD-04 "Missing current/new password" 400 "$(has 'required')" "'... are required'"

call PUT /auth/me/password "$TOKEN_A" "{\"currentPassword\":\"$PASS_A\",\"newPassword\":\"$PASS_A2\"}"
check PWD-05 "Change password with correct current password" 200 "$(has 'Password updated successfully')" "'Password updated successfully'"

call POST /auth/login "" "{\"email\":\"$EMAIL_A\",\"password\":\"$PASS_A\"}"
check PWD-06 "Sign in with the OLD password" 401 "" ""

call POST /auth/login "" "{\"email\":\"$EMAIL_A\",\"password\":\"$PASS_A2\"}"
check PWD-07 "Sign in with the NEW password" 200 "$(set_ "$(json .token)")" "token returned"

# --- Join / leave a group ---------------------------------------------------
section "Join and leave a study group"
call POST /groups "$TOKEN_A" '{"name":"QA Join Group","course":"COMP229","maxMembers":3}'
GID2="$(json ._id)"
call POST /groups "$TOKEN_A" '{"name":"QA Full Group","course":"COMP229","maxMembers":1}'
GID3="$(json ._id)" # the owner is the first member, so this group is already full

call POST "/groups/$GID2/join" ""
check JOIN-05 "Join without token" 401 "" ""

call POST "/groups/$GID2/join" "$TOKEN_B"
check JOIN-01 "User B joins A's group" 200 "$(has "$ID_B")" "B added to members"

call POST "/groups/$GID2/join" "$TOKEN_B"
check JOIN-02 "User B joins the same group again" 400 "$(has 'Already a member')" "'Already a member of this group'"

call GET "/groups/$GID2"
check JOIN-02b "No duplicate member after the second join" 200 "$(eq "$(json .members.length)" "2")" "members = A + B (2)"

call POST "/groups/$GID2/join" "$TOKEN_A"
check JOIN-06 "Owner joins own group" 403 "$(has 'cannot join')" "'Group owners cannot join their own group'"

call POST "/groups/$GID3/join" "$TOKEN_B"
check JOIN-03 "Join a full group (maxMembers 1)" 400 "$(has 'This group is full')" "'This group is full'"

call POST /groups/not-an-id/join "$TOKEN_B"
check JOIN-07 "Join with invalid group id" 400 "$(has 'Invalid group id')" "'Invalid group id'"

call POST "/groups/$NOBODY/join" "$TOKEN_B"
check JOIN-10 "Join a group that does not exist" 404 "$(has 'Group not found')" "'Group not found'"

call DELETE "/groups/$GID2/leave" "$TOKEN_B"
check JOIN-04 "User B leaves the group" 200 "$(lacks "$ID_B")" "B removed from members"

call DELETE "/groups/$GID2/leave" "$TOKEN_B"
check JOIN-08 "Leave a group B is not in" 400 "$(has 'not a member')" "'You are not a member of this group'"

call DELETE "/groups/$GID2/leave" "$TOKEN_A"
check JOIN-09 "Owner leaves own group" 403 "$(has 'cannot leave')" "'Group owners cannot leave their own group'"

# --- Delete account ---------------------------------------------------------
section "Delete own account"
call POST "/groups/$GID2/join" "$TOKEN_B" # B joins again, to check the membership is removed below

call DELETE /auth/me "$TOKEN_B"
check USER-04 "User B deletes own account" 200 "$(has 'Account deleted')" "'Account deleted'"
B_DELETED="$STATUS"

call POST /auth/login "" "{\"email\":\"$EMAIL_B\",\"password\":\"$PASS_B\"}"
check USER-04b "Sign in as the deleted user B" 401 "" ""

call GET /auth/me "$TOKEN_B"
check USER-10 "Deleted user's old token" 401 "" ""

call GET "/groups/$GID2"
check USER-04c "Deleted user removed from other groups' members" 200 "$(lacks "$ID_B")" "B no longer in A's group"

call DELETE /auth/me "$TOKEN_A"
check USER-11 "User A (group owner) deletes own account" 200 "$(has 'Account deleted')" "'Account deleted'"
A_DELETED="$STATUS"

call GET "/groups/$GID2"
check USER-11b "Groups created by A are deleted with the account" 404 "$(has 'Group not found')" "'Group not found'"

# --- Clean up anything left behind ----------------------------------------
if [ "$A_DELETED" != "200" ]; then
  for g in "$GID2" "$GID3" "$NEG_ID"; do [ -n "$g" ] && call DELETE "/groups/$g" "$TOKEN_A"; done
fi
LEFT=""
[ "$A_DELETED" != "200" ] && LEFT="$LEFT $EMAIL_A"
[ "$B_DELETED" != "200" ] && LEFT="$LEFT $EMAIL_B"
if [ -n "$TOKEN_ROLE" ]; then
  call DELETE /auth/me "$TOKEN_ROLE"
  [ "$STATUS" != "200" ] && LEFT="$LEFT qa.role.$RUN@example.com"
fi
if [ -n "$TOKEN_BAD" ]; then
  call DELETE /auth/me "$TOKEN_BAD"
  [ "$STATUS" != "200" ] && LEFT="$LEFT bad-signup-email-$RUN"
fi

echo
echo "Total: $PASSED passed, $FAILED failed."
if [ -z "$LEFT" ]; then
  echo "Clean-up: all test accounts and test groups were deleted."
else
  echo "Clean-up: these test accounts could not be deleted:$LEFT"
fi
rm -f "$TMP"
