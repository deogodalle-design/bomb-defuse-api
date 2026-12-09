# Development journey: [your game title] API

Student: Emmanuel Godalle Polo · Section: [3-1 or 3-2] · Group: 9 Bomb Defuse

One entry per milestone, written the week you did it. Newest at the bottom.

## M1 · Accounts, passwords and tokens
- Dates worked: Dec 9, 2026 · Time spent: in progress
- Goal: Replace the temporary demo-user header with real accounts, password authentication, JWT tokens and role guards.
- What I built: password migration and demo seeder, auth validator/service/controller/routes, `/auth/register`, `/auth/login`, `/auth/me`, and `/users` administration routes.
- Evidence: branch `feature/auth`; merge commit `e80044e`; commits for the setup and M1 implementation will follow.
- Problem I hit: The Week 11 work existed on a branch with divergent history from local `main`, and the merge showed unrelated-history add/add conflicts.
- How I solved it: I explicitly merged the Week 11 branch with unrelated histories, kept the Week 11 feature versions for the add/add conflicts, and committed the merge before creating `feature/auth`.
- Decision I made and why: Registration always assigns `PLAYER`; account-sensitive password and duplicate-ID rules stay in the service and database, at the cost of extra account checks but with consistent 409 responses.
- Changes to my design set: none yet; the user table now gains `password_hash` and the role check includes `ADMIN`.
- What I would explain to a classmate: Authentication proves who is calling, authorization decides what that account may do, and JWT plus bcrypt keep identity verification separate from password storage.

## M2 · The question bank

## M3 · Gameplay

## M4 · Automated tests and server preparation

## M5 · API documentation and deployment

## M6 · The SE1 portfolio and the release

## M7 · The Test Report
