# SE2 handoff: building the Bomb Defuse frontend

## Connection

| Item | Value |
|---|---|
| Base URL (production) | https://bomb-defuse-api.onrender.com/api/v1 |
| Base URL (local) | http://localhost:3001/api/v1 |
| Contract | Hub Contract v1.3; Swagger UI at `/docs/`, `src/docs/openapi.yaml` |
| CORS | Add the deployed frontend origin to `CORS_ORIGINS`; never call `/results` from a browser unless the Hub key is secret |
| Login | Store the JWT securely, send `Authorization: Bearer <token>`, and clear/re-login on 401 |
| First request | Render free services may sleep and take up to about one minute to wake |

## Screens and the endpoints they use

| Screen | Endpoints |
|---|---|
| Login/register | POST `/auth/register`, POST `/auth/login` |
| Account menu | GET `/auth/me` |
| Host library | GET/POST/PATCH/DELETE `/question-sets`, nested questions and cover upload |
| Game lobby | POST `/sessions`, POST `/sessions/{code}/join`, GET `/sessions/{code}/leaderboard` |
| Gameplay | PATCH `/sessions/{code}`, GET `/sessions/{code}/question`, POST `/sessions/{code}/answers` |
| Results | GET `/results` through the Hub with `X-Hub-Key` |

## Known limits and the SE2 backlog

1. Add WebSocket or polling for live lobby and leaderboard updates
2. Add persistent uploaded-cover storage because Render's free disk is ephemeral
3. Add a game timer UI that reconciles with server time and handles 401/403/409 responses
