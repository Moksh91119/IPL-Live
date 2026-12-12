# Real-Time Notification and Score System

## 1. Overview

IPL Live uses MongoDB Change Streams and Socket.IO to deliver real-time updates without requiring users to refresh the page.

Two independent workers monitor MongoDB collections:

- Team Change Stream worker
- Match Change Stream worker

## 2. Team Notification Flow

```text
Admin API / Direct MongoDB Update
                |
                v
          Teams Collection
                |
                v
       MongoDB Change Stream
                |
                v
       Team Change Stream Worker
                |
                v
       Notification Service
                |
        +-------+-------+
        |               |
  Load Subscribers   Filter Fields
        |               |
        +-------+-------+
                |
                v
       Create Notification
                |
                v
          MongoDB Save
                |
                v
       Socket.IO User Room
                |
                v
        Connected User
```

## 3. Field-Level Filtering

The notification service compares changed fields against each subscription's preferences.

Example:

A team update changes:

```json
{
  "captain": "New Captain",
  "wins": 10,
  "points": 20
}
```

A subscriber following all fields receives all three changes in one grouped notification.

A subscriber following only `captain` receives only the captain change.

A subscriber following only `homeGround` receives no notification for this event.

## 4. Persistent Notifications

Notifications are stored in MongoDB before being emitted through Socket.IO.

This allows offline users to retrieve notifications later through:

```http
GET /api/notifications
```

Notifications are unread by default.

Users can mark all their notifications as read through:

```http
PATCH /api/notifications/read-all
```

## 5. Duplicate Protection and Recovery

The team worker stores its Change Stream resume token in the `ChangeStreamState` collection.

The notification service generates a deterministic event ID from the Change Stream event token.

Database uniqueness constraints prevent the same event from creating duplicate notifications for the same user during retry processing.

The worker uses the saved resume token to continue processing after supported restarts.

## 6. Socket.IO Authentication

Socket.IO connections require a valid JWT.

The frontend sends the token during the connection handshake.

The backend verifies the token and joins the socket to a user-specific room:

```text
user:<userId>
```

This allows team notifications to be sent to the intended user.

## 7. Socket.IO Events

### Server to Client

| Event              | Purpose                               |
| ------------------ | ------------------------------------- |
| `connection:ready` | Confirms successful socket connection |
| `notification:new` | Sends a new saved team notification   |
| `match:score`      | Sends an updated match scorecard      |

### Client to Server

The current application uses the authenticated Socket.IO connection; it does not require a custom client event to subscribe to team updates.

## 8. Live Match Score Flow

```text
Match Simulator
       |
       v
 MongoDB Match Document
       |
       v
 Match Change Stream Worker
       |
       v
 Retrieve Updated Match
       |
       v
 Socket.IO: match:score
       |
       v
 Connected Frontend Clients
       |
       v
 Update Scorecard
```

The score payload includes:

- Match ID and match name
- Batting and bowling teams
- Runs and wickets
- Overs and total overs
- Batter information
- Current bowler information
- Balls in the current over
- Match status
- Last updated timestamp

## 9. Important Infrastructure Requirement

MongoDB Change Streams require a MongoDB deployment supporting change streams, such as a replica set or sharded cluster.

A standalone MongoDB server without the required deployment configuration will not support this architecture.
