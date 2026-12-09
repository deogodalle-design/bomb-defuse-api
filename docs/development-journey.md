# Development journey: [your game title] API

Student: Emmanuel Godalle Polo · Section: [3-1 or 3-2] · Group: 9 Bomb Defuse

One entry per milestone, written the week you did it. Newest at the bottom.

## M1 · Accounts, passwords and tokens
- Dates worked: Dec 9, 2026 · Time spent: in progress
- Goal: Replace the temporary demo-user header with real accounts, password authentication, JWT tokens and role guards.
- What I built: password migration and demo seeder, auth validator/service/controller/routes, `/auth/register`, `/auth/login`, `/auth/me`, and `/users` administration routes.
- Evidence: branch `feature/auth`; merge commit `e80044e`; setup commit `a51f6a4`; M1 commit `8038bf7`.
- Problem I hit: The Week 11 work existed on a branch with divergent history from local `main`, and the merge showed unrelated-history add/add conflicts.
- How I solved it: I explicitly merged the Week 11 branch with unrelated histories, kept the Week 11 feature versions for the add/add conflicts, and committed the merge before creating `feature/auth`.
- Decision I made and why: Registration always assigns `PLAYER`; account-sensitive password and duplicate-ID rules stay in the service and database, at the cost of extra account checks but with consistent 409 responses.
- Changes to my design set: none yet; the user table now gains `password_hash` and the role check includes `ADMIN`.
- What I would explain to a classmate: Authentication proves who is calling, authorization decides what that account may do, and JWT plus bcrypt keep identity verification separate from password storage.

## M2 · The question bank
- Dates worked: Dec 9, 2026 · Time spent: in progress
- Goal: Complete the paginated question bank with nested questions, ownership, transactions and safe cover uploads.
- What I built: question and answer models, question-set pagination/search/include, nested question routes and a cover upload route.
- Evidence: branch `feature/question-bank`; official check line I passes with 77 collection requests.
- Problem I hit: The M1 PostgreSQL schema and the merged history needed the newer Week 11 migrations kept without duplicate legacy migrations.
- How I solved it: I removed only the superseded duplicate migration set and added focused M2 migration fields and constraints.
- Decision I made and why: Questions use `choice_a` through `choice_d` with `correct_index`; this keeps four-choice validation explicit and avoids a separate choices table.
- Changes to my design set: added `cover_picture`, while retaining nested question content and four-choice questions.
- What I would explain to a classmate: Offset pagination limits and skips rows, allow-listed sorting prevents SQL injection, and transactions make question writes all-or-nothing.

## M3 · Gameplay
- Dates worked: Dec 9, 2026 · Time spent: in progress
- Goal: Run timed games, server-scored answers and leaderboards end to end.
- What I built: session create/join/start/advance/close routes, current-question route, answer transaction, leaderboard and the played-game Postman flow.
- Evidence: official check line J finds a closed game with two completed players; Newman reports 77 requests and 79 assertions, all passing.
- Problem I hit: Final-position advancement and an old array-only Postman assertion did not match the M2/M3 behavior.
- How I solved it: I added a final-position guard that returns `NO_MORE_QUESTIONS` and updated the collection to test the paginated list envelope.
- Decision I made and why: Completion means answering all five questions correctly, so `defuse_progress` increments only for correct answers.
- Changes to my design set: added `current_position` and `question_started_at` to game sessions, plus the unique `(player_id, question_id)` answer rule.
- What I would explain to a classmate: The server measures elapsed time and choice correctness; a client can send neither the correct answer nor the score.

## M4 · Automated tests and server preparation
- Dates worked: Dec 9, 2026 · Time spent: in progress
- Goal: Prepare the API for Render and prove the modules with unit and HTTP tests.
- What I built: Render URL/SSL database configuration, `start:render`, isolated `_test` database setup, Jest configuration, unit tests and Supertest HTTP tests.
- Evidence: 26 Jest tests pass; coverage reports 74.55% lines.
- Problem I hit: The test setup's demo password did not match the new password seeder.
- How I solved it: I changed the shared test helper to `BombPass123!` and configured Jest to rebuild the `_test` database for every run.
- Decision I made and why: Kept `sequelize-cli` in dependencies and Jest/Supertest as development dependencies, so Render can migrate while local builds retain test tooling.
- Changes to my design set: none; deployment and test configuration cover the existing architecture.
- What I would explain to a classmate: Unit tests isolate one rule quickly, HTTP tests pass through middleware/controllers/services, and coverage measures which lines ran rather than correctness.

## M5 · API documentation and deployment
- Dates worked: Dec 9, 2026 · Time spent: in progress
- Goal: Publish OpenAPI 3 documentation and prepare a live Render deployment.
- What I built: public `/openapi.json` and `/docs/` routes, a 24-operation Bomb Defuse OpenAPI document, Swagger UI and an HTTP documentation test.
- Evidence: official check line M passes; 29 Jest tests pass.
- Problem I hit: The kit documentation routes were not mounted, and the starter spec still contained placeholder title and game paths.
- How I solved it: I mounted docs before the JWT guard, replaced the starter document with real routes, and enabled `docs.api.test.js`.
- Decision I made and why: Swagger is public while protected endpoints keep bearerAuth and account roles documented, accepting minor exposure of route names while protecting execution behind JWTs.
- Changes to my design set: none; deployment and documentation expose the endpoints already implemented.
- What I would explain to a classmate: OpenAPI describes the API contract, while Swagger UI executes requests against the running server.

Deployment evidence: `https://bomb-defuse-api.onrender.com/api/v1` answers `/health` with `"database":"up"` and `/game-info` identifies `deogodalle-design`.

## M6 · The SE1 portfolio and the release
- Dates worked: Dec 9, 2026 · Time spent: in progress
- Goal: Produce system documentation, generated references and six diagrams that match the built API.
- What I built: technical specification, data dictionary, API reference, user guide, SE2 handoff and six SVG diagrams.
- Evidence: official check line O passes for all five documents, all six tables and all six diagrams.
- Problem I hit: The starter portfolio contained placeholders and only kit notes, and the data dictionary needed real migration output.
- How I solved it: I replaced every portfolio placeholder, ran `docs:dictionary` and `docs:api`, and generated diagrams from the implemented routes and data model.
- Decision I made and why: The diagrams use lightweight SVG files versioned with the repository, avoiding binary export dependencies while remaining viewable and updateable.
- Changes to my design set: none; the documentation records the implemented architecture and no design changes were made in M6.
- What I would explain to a classmate: A portfolio describes the system that was built, and generated documents should be rerun whenever migrations or OpenAPI routes change.

## M7 · The Test Report
