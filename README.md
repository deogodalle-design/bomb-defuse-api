# Bomb Defuse API

Backend API for **Bomb defuse**, a tournament game for the SorSU Bulan Campus library.
CS 313 Software Engineering 1, A.Y. 2026-2027.

- Developer: Emmanuel Godalle Polo (deogodalle), BSCS 3-1
- Group and game concept: group 9 Bomb defuse

This is my own build of my group's game concept. Every commit in this repository was made by me, with Git, on my own computer or in my own Codespace.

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
| HUB_API_KEY | dev-hub-key | Key the Library Game Hub sends to read results. The library gives the real one at deployment. |
| JWT_SECRET | 64-character random hex | Signs login tokens. Never commit the real value. |
| JWT_EXPIRES_IN | 1h | Login token lifetime. |
| CORS_ORIGINS | http://localhost:5173 | Comma-separated browser origins allowed to call the API. |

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

[One or two sentences: when does a player count as having completed a game? For example: "A player completed the game when they answered every question, even if some answers were wrong or timed out."]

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
