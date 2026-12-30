# Database API

The backend uses the existing Express project and follows MVC-style separation: Drizzle models and Zod validation (`backend/models`), database access (`backend/database`), HTTP controllers (`backend/controllers`), authorization and error middleware (`backend/middleware`), JSON response views (`backend/views`), and Express route definitions (`backend/routes`). The server uses the existing `DATABASE_URL`. Database migrations have not been applied to Neon.

Run the API from the backend package with `npm run dev --prefix backend`; it listens on port 4000 by default. `GET /health` checks that the server is running. The Next.js frontend remains on its own port; it is not yet wired to call these endpoints.

## Resources

| Resource | Collection | Record | Public access |
| --- | --- | --- | --- |
| Categories | `/api/categories` | `/api/categories/:id` | GET only |
| Users | `/api/users` | `/api/users/:id` | Admin token required |
| Specialists | `/api/specialists` | `/api/specialists/:id` | GET active records only |
| Chats | `/api/chats` | `/api/chats/:id` | Admin token required |
| Messages | `/api/messages` | `/api/messages/:id` | Admin token required |
| Memories | `/api/memories` | `/api/memories/:id` | Admin token required |
| Files | `/api/files` | `/api/files/:id` | Admin token required |
| File chunks | `/api/file-chunks` | `/api/file-chunks/:id` | Admin token required |
| Tools | `/api/tools` | `/api/tools/:id` | Admin token required |
| Plugins | `/api/plugins` | `/api/plugins/:id` | Admin token required |

The Express API is served at `http://localhost:4000/api`. Collection routes support `GET` and `POST`. Record routes support `GET`, `PATCH`, and `DELETE`. Collection GET accepts `limit` (default 50, maximum 100) and `offset` (default 0). Responses use `{ "data": ... }`; invalid requests return a 4xx JSON error.

## Authentication

| Method | Endpoint | Purpose |
| --- | --- | --- |
| POST | `/api/auth/signup` | Validate fields, create an account, and set a session cookie |
| POST | `/api/auth/signin` | Verify email and password, then set a session cookie |
| POST | `/api/auth/verify-otp` | Verify the emailed six-digit code and set a session cookie |
| GET | `/api/auth/me` | Return the signed-in account from a valid session |
| POST | `/api/auth/signout` | Clear the session cookie |

Signup accepts `firstName`, `lastName`, `email`, `password`, `confirmPassword`, and `accountType` (`Individual` or `Organization`). Signin accepts `email` and `password`. Both send a six-digit email code through Resend; `/api/auth/verify-otp` accepts `{ email, code, purpose }`, where purpose is `signup` or `signin`. Codes expire after 10 minutes, are stored as keyed hashes, and have a five-attempt limit. A successful verification sets the session cookie and returns `otpVerified: true`.

Passwords are stored as salted scrypt hashes. After OTP verification, the API sets a 12-hour HS256 JWT in an HttpOnly, SameSite=Lax cookie; it is never returned in JSON or exposed to browser JavaScript. `/api/auth/me` verifies the cookie. Configure `JWT_SECRET`, `RESEND_API_KEY`, and `RESEND_FROM` in the backend environment. Resend must be able to send from the configured sender. Set `FRONTEND_ORIGIN` to the exact frontend origin (comma-separated if needed) and `NEXT_PUBLIC_API_BASE_URL` when the frontend/backend URLs differ from their localhost defaults.

Auth request schemas reject HTML markup in names, email, and OTP input and reject unknown fields. Passwords are never rendered or reflected and are only used for hashing or verification; React escapes displayed text. This is complementary to output encoding, not a substitute for it. Cookie sessions use SameSite=Lax; add CSRF protection before adding cross-site state-changing user endpoints.

All non-public operations require `Authorization: Bearer <API_ADMIN_TOKEN>`. Set `API_ADMIN_TOKEN` in the server environment before using these routes. If it is missing, protected operations return 503. This token is an application API secret, not a Neon API key. These are admin-scoped endpoints; per-user session authentication and row ownership enforcement are not implemented yet. Do not expose the token in browser code.

User create/update requests accept `password`, hash it with Node scrypt, and never return the stored `password_hash`. User list/get responses also omit the hash. This API is not a sign-in/session implementation.

## Schema notes

- The diagram's `last_ame` and mixed-case timestamp/hash names are normalized to `last_name`, `created_at`, `updated_at`, and `password_hash`.
- `default_model_id` and `model_id` are text values because the diagram does not define an AI models table.
- Tool/plugin mapping tables are not in the raw diagram, so no associations are invented.
- Vector columns use pgvector without a fixed dimension because the diagram does not specify one. Pick and enforce an embedding dimension before adding vector indexes.
- `is_active`, token counts, timestamps, and status defaults are represented with common PostgreSQL types. Status and role columns remain text because the diagram does not specify enum values.
- The sign-up UI's Organization/Individual choice was not in the original database diagram; auth adds `account_type` to `users` through the migration below.

The auth implementation adds `account_type` and OTP state fields to `users`. Run migrations `0001_initial.sql`, `0002_auth_account_type.sql`, and `0003_email_otp.sql` in order before using the auth endpoints. No migration was run against Neon.

## Dashboard

`/dashboard` is a black placeholder page. It calls `/api/auth/me` in the browser and redirects unauthenticated visitors to `/signin`.

## Migration

Review `db/migrations/0001_initial.sql` before applying it. It includes `CREATE EXTENSION IF NOT EXISTS vector`. Apply schema migrations to a Neon development branch with a direct/unpooled connection (`DATABASE_URL_UNPOOLED`), not the app's pooled connection. No live database schema changes were run as part of this implementation.
