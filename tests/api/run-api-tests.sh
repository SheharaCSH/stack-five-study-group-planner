#!/usr/bin/env bash
# Stack Five – Study Group Planner: API and security regression tests.
#
# Usage:
#   bash tests/api/run-api-tests.sh                                   # deployed site (default)
#   bash tests/api/run-api-tests.sh http://localhost:5000             # local backend
#
# Each run creates two throw-away accounts (qa.a.<time>@example.com, qa.b.<time>@example.com)
# with random passwords, creates test groups, and deletes those groups at the end.
# Passwords and tokens are never printed. Requires: bash, curl, node.

BASE="${1:-https://stack-five-study-group-planner.onrender.com}"
API="$BASE/api"
RUN="$(date +%s)"
EMAIL_A="qa.a.$RUN@example.com"
EMAIL_B="qa.b.$RUN@example.com"
PASS_A="$(node -e "console.log(require('crypto').randomBytes(9).toString('base64url'))")"
PASS_B="$(node -e "console.log(require('crypto').randomBytes(9).toString('base64url'))")"
TMP="$(mktemp)"
PASSED=0; FAILED=0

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

# short, safe summary of the response (tokens removed)
summary() {
  printf '%s' "$BODY" | node -e "let s='';process.stdin.on('data',d=>s+=d).on('end',()=>{let t=s;try{const o=JSON.parse(s);if(Array.isArray(o))t='['+o.length+' items]';else{if(o.token)o.token='<hidden>';t=JSON.stringify(o)}}catch(e){t=s.replace(/\s+/g,' ')}console.log(t.slice(0,110))})"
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

has() { case "$BODY" in *"$1"*) echo yes;; *) echo no;; esac; }
eq()  { [ "$1" = "$2" ] && echo yes || echo no; }

echo "Waking up $BASE ..." >&2
curl -s -o /dev/null --max-time 120 "$BASE/" || true

echo "Run: $(date '+%Y-%m-%d %H:%M %Z') · Base: $BASE"
echo
echo "| ID | Test | Expected | Actual (status + response) | Result |"
echo "| --- | --- | --- | --- | --- |"

# --- Authentication -------------------------------------------------------
call POST /auth/register "" "{\"name\":\"QA Tester A\",\"email\":\"$EMAIL_A\",\"password\":\"$PASS_A\"}"
TOKEN_A="$(json .token)"; ID_A="$(json ._id)"
check AUTH-01 "Register new user A" 201 "$([ -n "$TOKEN_A" ] && echo yes || echo no)" "token returned"

call POST /auth/register "" "{\"name\":\"QA Tester A\",\"email\":\"$EMAIL_A\",\"password\":\"$PASS_A\"}"
check SEC-01 "Register the same email again" 400 "$(has 'Email already registered')" "'Email already registered'"

UPPER_A="$(printf '%s' "$EMAIL_A" | tr '[:lower:]' '[:upper:]')"
call POST /auth/register "" "{\"name\":\"QA Tester A\",\"email\":\"$UPPER_A\",\"password\":\"$PASS_A\"}"
check SEC-09 "Register same email in UPPER case" 400 "$(has 'Email already registered')" "same friendly message, no DB error text"

call POST /auth/login "" "{\"email\":\"$EMAIL_A\",\"password\":\"$PASS_A\"}"
check AUTH-02 "Sign in with correct password" 200 "$([ -n "$(json .token)" ] && echo yes || echo no)" "token returned"

call POST /auth/login "" "{\"email\":\"$UPPER_A\",\"password\":\"$PASS_A\"}"
check AUTH-04 "Sign in with email in UPPER case" 200 "" ""

call POST /auth/login "" "{\"email\":\"$EMAIL_A\",\"password\":\"wrong-password\"}"
check SEC-03 "Sign in with wrong password" 401 "$(has 'Invalid email or password')" "'Invalid email or password'"

call GET /auth/me "$TOKEN_A"
check AUTH-03 "GET /auth/me with valid token" 200 "$(eq "$(json .email)" "$EMAIL_A")" "own account returned"
check SEC-10 "GET /auth/me hides password hash" 200 "$([ -z "$(json .password)" ] && echo yes || echo no)" "no password field"

call GET /auth/me ""
check SEC-07 "GET /auth/me without token" 401 "" ""

call GET /auth/me "not-a-real-token"
check SEC-08 "GET /auth/me with invalid token" 401 "" ""

call POST /auth/register "" "{\"name\":\"QA Role\",\"email\":\"qa.role.$RUN@example.com\",\"password\":\"$PASS_B\",\"role\":\"admin\"}"
check SEC-11 "Sign-up cannot set role=admin" 201 "$(eq "$(json .role)" "user")" "role stays 'user'"

call POST /auth/register "" "{\"name\":\"QA Short\",\"email\":\"qa.short.$RUN@example.com\",\"password\":\"abc12\"}"
check SEC-12 "Too-short password rejected without echoing it" 400 "$(has 'abc12' | sed 's/yes/x/;s/no/yes/;s/x/no/')" "password not echoed back"

# --- Study group CRUD ------------------------------------------------------
GROUP_JSON='{"name":"QA Test Group","course":"COMP229","description":"Created by API test","location":"Library","meetingTime":"2026-12-10T17:00:00.000Z","maxMembers":5}'
call POST /groups "" "$GROUP_JSON"
check SEC-02 "Create group without token" 401 "" ""

call POST /groups "$TOKEN_A" "$GROUP_JSON"
GID="$(json ._id)"
check GROUP-01 "Create group as user A" 201 "$([ -n "$GID" ] && echo yes || echo no)" "group _id returned"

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
TOKEN_B="$(json .token)"
check SEC-04 "Register second regular user B" 201 "$([ -n "$TOKEN_B" ] && echo yes || echo no)" "token returned"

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

# --- Clean up anything left behind ----------------------------------------
[ -n "$NEG_ID" ] && call DELETE "/groups/$NEG_ID" "$TOKEN_A"

echo
echo "Total: $PASSED passed, $FAILED failed."
echo "Test accounts created (no delete-account API yet): $EMAIL_A, $EMAIL_B, qa.role.$RUN@example.com"
rm -f "$TMP"
