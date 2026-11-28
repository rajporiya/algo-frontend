# Zippix Trading Frontend

Role-based React + TypeScript frontend for an algorithmic trading platform. The
Normal User, Sub-Admin, and Super Admin areas have separate routes and navigation
with shared layout and data-display components.

## Development

```sh
npm install
Copy-Item .env.example .env.local
npm run dev
```

Set `VITE_API_BASE_URL` to the FastAPI origin. Demo data and demo sign-in are
available only in development when `VITE_DEMO_MODE=true`; they are not used in
production builds. Set the base URL to the backend origin only (for example
`http://localhost:8000`); endpoint paths are appended directly without a global
`/api` or version prefix.

## Backend contracts

- `POST /auth/register` — `{ email, full_name, password }`; full name must be
  2–255 characters and password 12–128 characters.
- `POST /auth/login` — `{ email, password }`; returns an access/refresh token
  pair.
- `POST /auth/refresh` — `{ refresh_token }`; returns a rotated token pair.
- `POST /auth/logout` — `{ refresh_token }`; returns `204` with no body.
- `GET /auth/me` — authenticated public profile.
- `GET /health` and `GET /ready` — health and readiness checks.

The public profile contains `id`, `email`, `full_name`, `is_active`,
`is_blocked`, and `roles`. For the frontend's role routes, `roles` must contain
one of `normal-user`, `sub-admin`, or `super-admin`. The frontend sends bearer
access tokens through one shared API client, serializes concurrent refresh
requests, retries a failed protected request at most once, and clears the
session if refresh fails. Tokens stay in memory only, so a page reload requires
signing in again. Credentials and token values are never logged.

Registration and authentication errors are interpreted by HTTP status code;
raw server error details are not shown. Password recovery and password change
are marked unavailable because the backend does not implement those routes.
Dashboard summaries and other trading, administration, reporting, and settings
features also remain demo-only or unavailable; the frontend does not call
unimplemented endpoints. Frontend route guards are for navigation only; the
API must enforce authentication and RBAC.

## Verification

```sh
npm run type-check
npm run lint
npm run build
```
