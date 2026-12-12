# System Architecture

## 1. Overview

IPL Live is a full-stack application consisting of a React frontend, an Express and Node.js backend, and a MongoDB database.

The backend exposes REST APIs for authentication, teams, subscriptions, notifications, and live matches. Socket.IO provides real-time updates to connected users. MongoDB Change Streams monitor database changes and trigger the notification and score broadcasting workflows.

## 2. High-Level Architecture

```text
                  React Frontend
                  (Vite + TypeScript)
                         |
             REST API + Socket.IO
                         |
                  Express Backend
                         |
        +----------------+----------------+
        |                |                |
    Auth Module      Team Module     Match Module
        |                |                |
        +----------------+----------------+
                         |
                  MongoDB Database
                         |
             +-----------+-----------+
             |                       |
      Team Change Stream       Match Change Stream
             |                       |
      Notification Service      Score Broadcast
             |                       |
      Saved Notifications       Socket.IO
             |                       |
      User-specific Rooms       Connected Clients
```

## 3. Frontend

The frontend is implemented using React, TypeScript, and Vite.

Responsibilities:

- User registration and login.
- Managing authentication state.
- Displaying followed and discoverable teams.
- Managing team subscriptions and field preferences.
- Displaying saved notifications.
- Receiving real-time notifications through Socket.IO.
- Displaying the live match scorecard.
- Providing administrator team-editing controls.

Important directories:

- `client/src/components/` — reusable UI components.
- `client/src/pages/` — application pages.
- `client/src/context/` — authentication context.
- `client/src/services/` — API and Socket.IO clients.
- `client/src/types/` — TypeScript types.
- `client/src/utils/` — shared frontend utilities.

## 4. Backend

The backend uses Express 5, Node.js, TypeScript, and Mongoose.

Responsibilities:

- Authentication and authorization.
- Team and subscription management.
- Notification retrieval and read-state management.
- Live match retrieval.
- MongoDB Change Stream processing.
- Real-time Socket.IO event broadcasting.

Important directories:

- `server/src/auth/` — registration, login, and authentication middleware.
- `server/src/teams/` — team APIs.
- `server/src/subscriptions/` — subscription APIs.
- `server/src/notifications/` — notification APIs.
- `server/src/matches/` — live match API.
- `server/src/models/` — Mongoose schemas.
- `server/src/services/` — notification processing.
- `server/src/sockets/` — Socket.IO initialization.
- `server/src/workers/` — database Change Stream workers.
- `server/src/seeds/` — database initialization and match simulation.

## 5. Database

MongoDB stores:

- Users
- Teams
- Subscriptions
- Notifications
- Matches
- Change Stream resume state

Mongoose provides schema definitions, validation, and database access.

## 6. Authentication

Users register and log in through REST endpoints.

Passwords are hashed using Argon2id. Successful authentication returns a JWT with a one-day expiration.

Protected API routes validate the JWT. Administrator routes additionally verify the user's role.

Socket.IO connections also authenticate using the JWT supplied during the handshake.

## 7. Real-Time Architecture

Two independent MongoDB Change Stream workers monitor database changes:

1. Team worker — processes team updates and creates notifications for eligible subscribers.
2. Match worker — retrieves updated match documents and broadcasts score updates.

Socket.IO delivers events to connected clients. Team notifications are sent to user-specific rooms. Match score updates are broadcast to connected clients.

See [REALTIME_SYSTEM.md](REALTIME_SYSTEM.md) for the complete event flow.

## 8. Deployment Considerations

- Use a MongoDB replica set or Atlas deployment supporting Change Streams.
- Configure production environment variables securely.
- Set the correct frontend origin in `CLIENT_URL`.
- Use HTTPS in production.
- Keep JWT secrets and administrator credentials out of source control.
- Run the compiled backend using `npm run start -w server`.
- Deploy the frontend as a static Vite build.
