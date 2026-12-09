# User guide: Bomb Defuse API

How each kind of user works with the API. Base URL: `https://bomb-defuse-api.onrender.com/api/v1`. Every endpoint can be tried in Swagger UI at `/docs/`.

## Players

1. Register with `POST /auth/register` using a school ID, full name, email and strong password.
2. Log in with `POST /auth/login`; send the returned token as `Authorization: Bearer <token>`.
3. Join a waiting game with `POST /sessions/{code}/join` and a unique nickname.
4. Read `GET /sessions/{code}/question`, then submit only `question_id` and `choice_id` to `POST /sessions/{code}/answers`.
5. Read progress and ranking with `GET /sessions/{code}/leaderboard`.

A player is completed when `defuse_progress` reaches 5 by answering all five questions correctly.

## Hosts

1. Create a question set with `POST /question-sets`, then add exactly four-choice questions.
2. Create `POST /sessions`, share the six-digit code and wait while players join.
3. Start with `PATCH /sessions/{code}` using `{ "status": "RUNNING" }`, advance one question at a time, and close with `{ "status": "CLOSED" }`.

## Admins

Administrators list accounts with `GET /users` and change roles with `PATCH /users/{id}/role`. An administrator cannot change their own role. A Render deployment creates the initial admin from `ADMIN_SCHOOL_ID` and `ADMIN_PASSWORD`.

## The Library Game Hub

The Hub sends `X-Hub-Key` to `GET /results`; `?since=<date-time>` returns only newer closed games. Each result contains session code, timestamps, player school IDs/nicknames/scores/completed status and the top three ranks.

## When something goes wrong

All client-visible errors use `{ "error": { "code", "message", "details?" } }`. Common codes include `AUTH_REQUIRED` (401), `FORBIDDEN` (403), `NOT_FOUND` (404), `ANSWER_ALREADY_SUBMITTED` (409), `NOT_NEXT_QUESTION` (409), `NO_MORE_QUESTIONS` (409), `INVALID_CREDENTIALS` (401), and `VALIDATION_FAILED` (400).
