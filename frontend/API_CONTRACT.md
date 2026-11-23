# CivicMaps frontend API contract

Set `VITE_API_BASE_URL` in the frontend environment. The current default is `http://localhost:5000`.

## Existing backend routes

### `POST /api/auth/login`

Request: `{ "email": "person@example.com", "password": "..." }`

Expected response: `{ "success": true, "token": "...", "user": { "firstName": "...", "lastName": "...", "email": "...", "location": "...", "role": "..." } }`

### `POST /api/auth/signup`

Request: `{ "firstName": "...", "lastName": "...", "email": "...", "location": "...", "password": "...", "latitude": null, "longitude": null }`

Registration returns the existing backend response, but the frontend clears no session and sends the user to Sign In afterward.

## Frontend-ready routes that still need backend implementation

### `POST /api/auth/forgot-password`

Request: `{ "email": "person@example.com" }`. Send an expiring one-time code by email. Respond with a generic message so account existence is not disclosed.

### `POST /api/auth/verify-reset-code`

Request: `{ "email": "person@example.com", "code": "123456" }`. Validate the one-time code and return a short-lived `{ "resetToken": "..." }`.

### `POST /api/auth/reset-password`

Request: `{ "resetToken": "...", "password": "..." }`. Invalidate the reset token after use and return a success message.

The UI does not fake success for these routes. Until the backend implements them, the user sees the API error and can retry later.

### `GET /api/issues`

The dashboard summary expects an array of issue records, or `{ "issues": [...] }`. Each record should include a `status`; the UI derives total, in-progress, and resolved counts. This route is not present in the current backend, so the dashboard displays no made-up totals.
