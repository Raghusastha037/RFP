# Task 2 Research Notes: Session Persistence Between Requests

> **Question:** How does the backend remember a logged-in user between requests?

## Comparison of 3 Options

| Option | How it works | Pros | Cons | Decision |
| --- | --- | --- | --- | --- |
| **1. Signed `HttpOnly` cookie** | Backend signs the user ID with HMAC (`itsdangerous`) and sets it in an `HttpOnly; SameSite=Lax` cookie. Every browser request sends the cookie automatically. | Survives page refresh; inaccessible to JS (protects against XSS); no extra session table needed; `POST /auth/logout` clears the cookie cleanly. | Individual tokens cannot be revoked server-side before expiry without changing `SESSION_SECRET` or adding a blocklist. | **Picked** |
| **2. Server-side session table + `HttpOnly` cookie** | Backend generates a random session ID, stores `(session_id, user_id, expires_at)` in Postgres, and sends the ID in an `HttpOnly` cookie. | Immediate server-side session revocation on logout or password change. | Requires an extra `sessions` table and a DB write/lookup on login/logout/every request. | Rejected |
| **3. JWT in `localStorage` + `Authorization: Bearer` header** | Backend returns a JWT in JSON; React saves it in `localStorage` and attaches it in JS `fetch` headers. | Easy to inspect/debug across different domains. | Vulnerable to XSS (`localStorage` is readable by any script); requires custom header handling on every API call. | Rejected |

## Why Signed `HttpOnly` Cookie
- Meets every Task 2 requirement cleanly: survives browser refresh, cannot be read by JavaScript, clears on `POST /auth/logout`, and keeps the database schema strictly limited to `roles` and `users` as specified in Rule 4.
- Note: When horizontal scaling or immediate token revocation is needed later, a `sessions` table can be introduced in a new migration without changing any frontend code.
