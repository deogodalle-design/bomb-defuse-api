# API reference: Bomb Defuse API 1.0.0

Generated from `src/docs/openapi.yaml` by `npm run docs:api`. Base URL: `/api/v1`. Try every endpoint in Swagger UI at `/api/v1/docs/`.

Every error answers `{ "error": { "code": "...", "message": "..." } }`. "Login" means the header `Authorization: Bearer <token>`.

## Hub Contract

| Method | Path | What it does | Needs | Answers |
|---|---|---|---|---|
| GET | `/health` | Check API and database health | nothing | 200, 503 |
| GET | `/game-info` | Read the Bomb Defuse game card | nothing | 200 |
| GET | `/results` | Read finished games for the Library Game Hub | X-Hub-Key | 200, 400, 401 |

## Accounts

| Method | Path | What it does | Needs | Answers |
|---|---|---|---|---|
| POST | `/auth/register` | Register a PLAYER account | nothing | 201, 400, 409 |
| POST | `/auth/login` | Exchange school ID and password for a JWT | nothing | 200, 400, 401 |
| GET | `/auth/me` | Read the current account | login | 200, 401 |

## Users

| Method | Path | What it does | Needs | Answers |
|---|---|---|---|---|
| GET | `/users` | List accounts as an administrator | login | 200, 401, 403 |
| PATCH | `/users/{id}/role` | Change an account role | login | 200, 400, 401, 409 |

## Question Sets

| Method | Path | What it does | Needs | Answers |
|---|---|---|---|---|
| GET | `/question-sets` | List owned question sets with pagination | login | 200, 401 |
| POST | `/question-sets` | Create a question set | login | 201, 400, 401, 403 |
| GET | `/question-sets/{id}` | Read one question set | login | 200, 401, 403, 404 |
| PATCH | `/question-sets/{id}` | Update an owned question set | login | 200, 400, 403, 409 |
| DELETE | `/question-sets/{id}` | Delete an owned question set | login | 204, 403, 409 |
| PUT | `/question-sets/{id}/cover` | Upload a PNG or JPEG cover | login | 200, 400, 413 |

## Questions

| Method | Path | What it does | Needs | Answers |
|---|---|---|---|---|
| GET | `/question-sets/{id}/questions` | List questions in an owned set | login | 200, 403 |
| POST | `/question-sets/{id}/questions` | Create a question with exactly one correct choice | login | 201, 400, 409 |
| PATCH | `/question-sets/{id}/questions/{questionId}` | Update a question | login | 200, 400, 409 |
| DELETE | `/question-sets/{id}/questions/{questionId}` | Delete a question | login | 204, 404, 409 |

## Gameplay

| Method | Path | What it does | Needs | Answers |
|---|---|---|---|---|
| POST | `/sessions` | Create a game session | login | 201, 403, 404 |
| POST | `/sessions/{code}/join` | Join a waiting game | login | 201, 409 |
| PATCH | `/sessions/{code}` | Start, advance or close a game | login | 200, 403, 409 |
| GET | `/sessions/{code}/question` | Read the current question without is_correct | login | 200, 409 |
| POST | `/sessions/{code}/answers` | Submit a timed answer | login | 201, 400, 403, 409 |
| GET | `/sessions/{code}/leaderboard` | Read the leaderboard | login | 200, 404 |

