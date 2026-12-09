# Technical specification: Bomb Defuse API

Version 1.0.0, SE1 final build. Developer: Emmanuel Godalle Polo (deogodalle), BSCS 3-1. Group: 9 Bomb Defuse.

## 1. Purpose and scope

Bomb Defuse is a multiplayer trivia game for the campus library. Hosts create question sets and run games; players join with a six-digit code, answer timed questions and see rankings. The Library Game Hub reads closed-game results through `GET /results`. SE1 implements the API, database, authentication and tests; SE2 will add the browser or mobile frontend.

## 2. Architecture

![Architecture](diagrams/architecture.svg)

For a gameplay request, Express applies helmet, CORS and JSON parsing, then routes the URL through `src/routes`. JWT middleware identifies the account. Validators reject malformed input, controllers shape HTTP responses, services enforce game rules and repositories/Sequelize access PostgreSQL.

| Layer | Folder | Responsibility | Never |
|---|---|---|---|
| Routes | `src/routes` | Maps HTTP methods and paths | Direct database access or business decisions |
| Validators | `src/validators` | Express-validator input rules | Business authorization |
| Controllers | `src/controllers` | Reads matched input and sends the HTTP envelope | Data-rule implementation |
| Services | `src/services` | Ownership, state, scoring and transaction rules | Raw SQL or HTTP formatting |
| Repositories | `src/repositories` | Focused ORM queries | Authorization or HTTP behavior |
| Models | `src/models` | Sequelize table and association metadata | Migration constraints |

## 3. Data

The database has six business tables: `users`, `question_sets`, `questions`, `game_sessions`, `players`, and `answers`. Column-level details are recorded in `data-dictionary.md`.

![ERD](diagrams/erd.svg)

Foreign keys protect parent/child relationships, UNIQUE constraints prevent duplicate seats and duplicate player answers, and CHECK constraints validate roles, statuses, scores and choice indexes. Sequelize/database errors are translated through `src/errors/constraint-map.js` into stable `409` codes.

## 4. Security

| Concern | Decision |
|---|---|
| Passwords | bcrypt cost 10 hashes; plaintext passwords and hashes are never returned |
| Login and tokens | HS256 JWT, signed by `JWT_SECRET`, with `/auth/me` reloading fresh account state |
| Roles | `requireUser()` implements PLAYER, HOST and ADMIN route authorization |
| Input | Express-validator allow-lists fields and constrains lengths, integers and enums |
| Trust boundary | The server stores `question_started_at`, measures elapsed time, checks the current question and calculates points |
| Browsers (CORS) | Helmet sets secure headers; CORS allows only origins from `CORS_ORIGINS` |
| The Hub | `/results` requires `X-Hub-Key`; no Hub key reveals nothing to callers |

## 5. Quality

The API has 29 Jest tests across unit and Supertest HTTP suites. Coverage is 76.37% lines. The Newman collection has 77 requests and 79 assertions with 0 failures. The repository check keeps milestones A through O measurable.

## 6. Deployment

Render hosts the Node service and PostgreSQL database. Production migrations and the initial admin run through `npm run start:render`. The live address is `https://bomb-defuse-api.onrender.com/api/v1`. Free services sleep, uploads have no persistent disk and the free PostgreSQL instance is temporary.

## 7. Decisions and their reasons

| Decision | Reason | Alternative not taken |
|---|---|---|
| Four fixed choice columns | Fast reads and simple validation | A normalized choice table |
| JWT bearer authentication | Stateless account identity | Server sessions |
| bcrypt cost 10 | Slows password guessing | Plain text or fast hashes |
| Server-side timed scoring | Prevents client manipulation | Trusting submitted points |
| Sequelize transactions | Answers and score increments commit together | Independent writes |
