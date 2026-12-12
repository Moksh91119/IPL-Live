# Database Design

IPL Live uses MongoDB with Mongoose models.

## 1. Collections

| Collection           | Purpose                                          |
| -------------------- | ------------------------------------------------ |
| `users`              | User accounts and roles                          |
| `teams`              | IPL franchise information                        |
| `subscriptions`      | User-to-team subscriptions and field preferences |
| `notifications`      | Persisted user notifications                     |
| `matches`            | Live match and scorecard data                    |
| `changestreamstates` | Saved team Change Stream resume state            |

## 2. User

Stores account and authentication information.

Main fields:

- `username`
- `passwordHash`
- `role`

Roles:

- `user`
- `admin`

Passwords are stored as Argon2id hashes, not plaintext.

## 3. Team

Stores the ten IPL franchises.

Main fields:

- `name`
- `short`
- `captain`
- `headCoach`
- `homeGround`
- `titles`
- `wins`
- `losses`
- `points`

The `short` field is unique.

Supported notification fields are:

- `captain`
- `headCoach`
- `homeGround`
- `titles`
- `wins`
- `losses`
- `points`

## 4. Subscription

Connects a user to a team.

Main fields:

- `userId`
- `teamId`
- `fields`

The `fields` array stores either:

```json
["*"]
```

or selected fields:

```json
["captain", "headCoach"]
```

The wildcard represents all supported fields.

A user can maintain separate subscriptions for multiple teams.

## 5. Notification

Stores notifications for individual users.

Main fields include:

- `userId`
- `teamId`
- `teamName`
- `type`
- `title`
- `changes`
- `isRead`
- `eventId`

The `changes` array stores the changed fields and their new values.

Notifications are stored per subscriber so each user's read state is independent.

## 6. Match

Stores live match information.

Main fields:

- `matchName`
- `battingTeam`
- `bowlingTeam`
- `runs`
- `wickets`
- `overs`
- `totalOvers`
- `batters`
- `bowler`
- `currentOverBalls`
- `status`

The match status can be:

- `live`
- `completed`

The batter objects contain the batter's name, runs, balls, strike status, and dismissal status.

The bowler object contains the bowler's name, overs, runs conceded, and wickets.

## 7. ChangeStreamState

Stores the team worker's resume information.

Main fields:

- `name`
- `resumeToken`
- `createdAt`
- `updatedAt`

The worker uses the saved resume token to resume processing from its previous position when possible.

## 8. Relationships

```text
User
 |
 +----< Subscription >---- Team
 |
 +----< Notification

Match

ChangeStreamState
```

- A user can have multiple subscriptions.
- A team can have multiple subscribers.
- A user can have multiple notifications.
- Notifications belong to individual users.
- Match documents are monitored independently of team subscriptions.
