# REST API Reference

Base URL:

```text
http://localhost:5000/api
```

Protected endpoints require:

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

## 1. Health Check

### GET `/health`

Checks backend availability and MongoDB connection status.

Example:

```bash
curl http://localhost:5000/api/health
```

## 2. Authentication

### POST `/auth/register`

Registers a normal user.

Request:

```json
{
  "username": "rahul",
  "password": "YourPassword123!"
}
```

Returns a JWT and user details.

### POST `/auth/login`

Authenticates an existing user.

Request:

```json
{
  "username": "rahul",
  "password": "YourPassword123!"
}
```

Returns a JWT and user details.

### GET `/auth/me`

Requires authentication.

Returns the currently authenticated user's details.

## 3. Teams

### GET `/teams`

Returns all teams, sorted by name.

### GET `/teams/:id`

Returns a team by MongoDB ID.

### PATCH `/teams/:id`

Requires administrator authentication.

Updates one or more supported team fields.

Example:

```json
{
  "captain": "New Captain",
  "headCoach": "New Head Coach",
  "wins": 8,
  "points": 16
}
```

Supported fields:

- `captain`
- `headCoach`
- `homeGround`
- `titles`
- `wins`
- `losses`
- `points`

Only supplied fields are updated. Unknown fields are rejected.

A single multi-field update is processed as one MongoDB change event and produces one grouped notification per eligible subscriber.

## 4. Subscriptions

All subscription endpoints require authentication.

### GET `/subscriptions`

Returns the current user's subscriptions.

### PUT `/subscriptions/:teamId`

Creates or updates a subscription.

Request to receive all supported team updates:

```json
{
  "fields": ["*"]
}
```

Request to receive only captain and coach changes:

```json
{
  "fields": ["captain", "headCoach"]
}
```

Supported fields:

- `captain`
- `headCoach`
- `homeGround`
- `titles`
- `wins`
- `losses`
- `points`

The wildcard `*` cannot be combined with individual fields.

### DELETE `/subscriptions/:teamId`

Removes the current user's subscription to the specified team.

## 5. Notifications

All notification endpoints require authentication.

### GET `/notifications`

Returns saved notifications for the authenticated user.

Optional query parameters:

| Parameter | Default | Maximum |
| --------- | ------: | ------: |
| `page`    |       1 |       — |
| `limit`   |      20 |      50 |

Example:

```text
GET /api/notifications?page=1&limit=20
```

The response includes notifications, unread count, total count, page, and limit.

### PATCH `/notifications/read-all`

Marks all unread notifications belonging to the authenticated user as read.

## 6. Live Match

### GET `/matches/live`

Returns the most recently updated live match.

If no live match exists, `match` is returned as `null`.

Example:

```bash
curl http://localhost:5000/api/matches/live
```

## 7. Authentication and Authorization Summary

| Endpoint              | Access        |
| --------------------- | ------------- |
| `GET /health`         | Public        |
| `POST /auth/register` | Public        |
| `POST /auth/login`    | Public        |
| `GET /auth/me`        | Authenticated |
| `GET /teams`          | Public        |
| `GET /teams/:id`      | Public        |
| `PATCH /teams/:id`    | Admin         |
| `/subscriptions/*`    | Authenticated |
| `/notifications/*`    | Authenticated |
| `GET /matches/live`   | Public        |

## 8. Common HTTP Status Codes

| Status | Meaning                                        |
| ------ | ---------------------------------------------- |
| 200    | Request successful                             |
| 201    | Resource created                               |
| 400    | Invalid request or validation error            |
| 401    | Authentication required or invalid credentials |
| 403    | Authenticated user lacks permission            |
| 404    | Resource not found                             |
| 409    | Duplicate username                             |
| 500    | Internal server error                          |

Authentication login and registration endpoints are rate-limited.
