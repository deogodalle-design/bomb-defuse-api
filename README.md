# Bomb Defuse API

Backend API for **Bomb defuse**, a tournament game for the SorSU Bulan Campus library.
CS 313 Software Engineering 1, A.Y. 2026-2027.

- Developer: Emmanuel Godalle Polo (deogodalle), BSCS 3-1
- Group and game concept: group 9 Bomb defuse

This is my own build of my group's game concept. Every commit in this repository was made by me, with Git, on my own computer or in my own Codespace.

Live API: https://bomb-defuse-api.onrender.com/api/v1

API documentation: https://bomb-defuse-api.onrender.com/api/v1/docs/

## Deploying to Render

The service uses the Render Blueprint in `render.yaml`. Render runs migrations and creates the initial admin account at startup with `npm run start:render`. Set `HUB_API_KEY`, `CORS_ORIGINS`, `ADMIN_SCHOOL_ID`, and `ADMIN_PASSWORD` in the Render environment. The free database is not permanent, and uploaded files are not persistent.

## Tech stack

| Layer | Tool |
|---|---|
| Runtime | Node.js 22 LTS or newer |
| Web framework | Express 5 |
| Database | PostgreSQL 16 or newer |
| ORM and migrations | Sequelize 6 with sequelize-cli |

## Setup

```
git clone [repository-url]
cd [folder-name]
npm install
```

Copy `.env.example` to `.env`, then put your own PostgreSQL password in `DB_PASSWORD`.

```
npm run db:create     (first time only)
npm run db:migrate
npm run db:seed
npm run db:check
npm run dev
```

## Environment variables

| Key | Example | Purpose |
|---|---|---|
| NODE_ENV | development | Which config block to use |
| PORT | 3001 | Port the API listens on (the library assigns the final port at deployment) |
| DB_HOST | 127.0.0.1 | PostgreSQL host |
| DB_PORT | 5432 | PostgreSQL port |
| DB_NAME | your_game_slug | Database name: your game slug, with underscores |
| DB_USER | postgres | Database user |
| DB_PASSWORD | (your own) | Database password. Never commit this. |
| HUB_API_KEY | 64-character hex | Key the Library Game Hub sends to read results. Generate it locally and set the same value in Render. |
| JWT_SECRET | 64-character random hex | Signs login tokens. Never commit the real value. |
| JWT_EXPIRES_IN | 1h | Login token lifetime. |
| CORS_ORIGINS | http://localhost:5173 | Comma-separated browser origins allowed to call the API. |
| DATABASE_URL | (Render-provided) | Optional production PostgreSQL connection URL. |
| DB_SSL | false | Set true to require SSL for DATABASE_URL connections. |

## Demo accounts

| School ID | Role | Password |
|---|---|---|
| 2099-0001 | HOST | BombPass123! |
| 2099-0002 | ADMIN | BombPass123! |
| 2099-1001 | PLAYER | BombPass123! |
| 2099-1002 | PLAYER | BombPass123! |
| 2099-1003 | PLAYER | BombPass123! |
| 2099-1004 | PLAYER | BombPass123! |
| 2099-1005 | PLAYER | BombPass123! |

## Endpoints (Hub Contract v1.2)

Base URL: `http://localhost:3001/api/v1`

| Method | Path | Purpose | Success |
|---|---|---|---|
| GET | /health | Is the API up and can it reach the database? | 200 (503 when the database is down) |
| GET | /game-info | Slug, name, group, developer, description, player limits, version | 200 |
| GET | /results | Finished games, every player, and the top 3. Needs the `X-Hub-Key` header. Optional `?since=` | 200 (401 without the key) |

### Question sets (Week 11)

These endpoints require a JWT bearer token. A host may manage only question
sets they own.

| Method | Path | Who may call it | Success |
|---|---|---|---|
| POST | /question-sets | HOST | 201 |
| GET | /question-sets | HOST | 200 |
| GET | /question-sets/{id} | Owning HOST | 200 |
| PATCH | /question-sets/{id} | Owning HOST | 200 |
| DELETE | /question-sets/{id} | Owning HOST | 204 (409 if used by a game) |

Seeded Week 11 test accounts: `2099-0001` (HOST), `2099-0002` (HOST),
`2099-1001` (PLAYER).

## What "completed" means in my game

A player completed the game when `defuse_progress` reached 5 by answering all five questions correctly. Wrong answers do not advance progress.

## Question bank and gameplay

Question sets support offset pagination and search, nested questions, ownership checks, frozen sets, and PNG/JPEG cover uploads.

| Method | Path | Purpose |
|---|---|---|
| GET | `/question-sets?page=1&limit=10&q=web&sort=title&order=asc` | Paginated, searchable owned question sets |
| GET | `/question-sets/{id}?include=questions` | Read a set with nested questions |
| GET/POST | `/question-sets/{id}/questions` | List or create questions |
| PATCH/DELETE | `/question-sets/{id}/questions/{questionId}` | Edit or delete a question |
| PUT | `/question-sets/{id}/cover` | Upload a PNG or JPEG cover |
| POST | `/sessions` | Host creates a game |
| POST | `/sessions/{code}/join` | Player joins a game |
| PATCH | `/sessions/{code}` | Start, advance, or close a game |
| GET | `/sessions/{code}/question` | Read the current question without correct answers |
| POST | `/sessions/{code}/answers` | Submit one timed answer |
| GET | `/sessions/{code}/leaderboard?limit=10` | Read tied ranks and scores |

Scoring uses `points = round(1000 × (1 − elapsed / (2 × limit)))`. A wrong or late answer earns 0.

## How to run the tests

```bash
npm test
npm run test:coverage
npm run check
```

Jest tests use the isolated `<DB_NAME>_test` PostgreSQL database. HTTP tests run through Supertest and never use the development database.

## SE1 portfolio

- [Technical specification](docs/technical-spec.md)
- [Data dictionary](docs/data-dictionary.md)
- [API reference](docs/api-reference.md)
- [User guide](docs/user-guide.md)
- [SE2 handoff](docs/se2-handoff.md)
- [Development journey](docs/development-journey.md)

## Tables

[List your tables, one line each, in the order of your migrations.]

## Database scripts

| Command | What it does |
|---|---|
| npm run db:migrate | Runs migrations that have not run yet |
| npm run db:migrate:status | Lists every migration as up or down |
| npm run db:seed | Loads the seed data |
| npm run db:check | Counts the rows in every table |
| npm run db:reset | Empties the database, rebuilds every table and reloads the seed data |
| npm run check | Runs the same automatic check that GitHub runs after every push |
