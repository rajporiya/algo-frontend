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
production builds. Authentication uses credentialed API requests, so the API
must configure its session cookie and CORS policy appropriately.

## Backend contracts

The frontend expects these initial contracts:

- `POST /api/v1/auth/login` — `{ email, password }` -> `{ user }`
- `GET /api/v1/auth/me` — current authenticated user
- `POST /api/v1/auth/logout`
- `POST /api/v1/auth/forgot-password`
- `POST /api/v1/auth/reset-password`
- `POST /api/v1/auth/change-password`
- `GET /api/v1/dashboard/summary` — role-scoped dashboard summary

The API must return the user role as `normal-user`, `sub-admin`, or
`super-admin`. Other trading, reporting, and administration endpoints are not
implemented in the supplied workspace; feature pages therefore use explicit
empty/error states until their backend contracts are agreed and connected.
Frontend route guards are for navigation only; the API must enforce RBAC.

## Verification

```sh
npm run type-check
npm run lint
npm run build
```
