# Application Features

## 1. Authentication and User Management

- User registration.
- User login and logout.
- JWT-based authentication.
- Argon2id password hashing.
- Protected API routes.
- Administrator and normal-user roles.
- Authenticated Socket.IO connections.

## 2. IPL Teams

The application stores ten IPL franchises:

- Chennai Super Kings (CSK)
- Delhi Capitals (DC)
- Gujarat Titans (GT)
- Kolkata Knight Riders (KKR)
- Lucknow Super Giants (LSG)
- Mumbai Indians (MI)
- Punjab Kings (PBKS)
- Rajasthan Royals (RR)
- Royal Challengers Bengaluru (RCB)
- Sunrisers Hyderabad (SRH)

Each team document includes:

- Name
- Short code
- Captain
- Head coach
- Home ground
- Championship titles
- Wins
- Losses
- Points

## 3. Team Subscriptions

Users can:

- Follow multiple teams.
- Unfollow teams.
- View followed teams.
- Save subscription preferences.
- Retain subscriptions across server restarts.

## 4. Field-Level Notification Preferences

Users can subscribe to all supported team fields or select individual fields:

- Captain
- Head coach
- Home ground
- Titles
- Wins
- Losses
- Points

Changes to fields outside a user's selected preferences do not generate notifications for that user.

## 5. Real-Time Team Notifications

- MongoDB Change Streams detect team document changes.
- Notifications are generated for matching subscribers.
- Connected users receive notifications through Socket.IO.
- Multiple changed fields are grouped into one notification per subscriber and database event.
- Notifications are persisted in MongoDB.
- Change Stream resume tokens support recovery after worker restarts.
- Duplicate processing is guarded through deterministic event IDs and database uniqueness constraints.

## 6. Saved Notifications

- Notifications are stored per user.
- Notifications are unread by default.
- Users can retrieve notifications using the API.
- Users can mark all notifications as read.
- Notifications created while users are offline remain available after login.
- Notification retrieval supports pagination.

## 7. Administrator Features

Administrators can:

- Update supported team fields through a protected API.
- Update multiple fields in a single request.
- Trigger the same database-driven notification workflow used by direct MongoDB changes.

Normal users cannot access administrator-only team updates.

## 8. Live Match Scorecard

The dashboard displays:

- Batting team
- Bowling team
- Runs and wickets
- Current overs
- Total overs
- Current batters
- Batter runs and balls faced
- Striker indicator
- Current bowler
- Bowler overs, runs conceded, and wickets
- Balls in the current over
- Run rate
- Score progress

## 9. Live Score Updates

- Match documents are monitored through MongoDB Change Streams.
- Score updates are broadcast using Socket.IO.
- The frontend updates the scorecard without requiring a page refresh.

## 10. Match Simulator

A database-driven simulator is included for demonstration.

- Updates the match document one delivery at a time.
- Uses configurable delivery intervals.
- Updates runs, wickets, batter statistics, bowler statistics, and overs.
- Completes the innings at the configured over limit or ten wickets.

The simulator is a scripted demonstration tool, not a complete cricket rules engine.

## 11. Dashboard and Statistics

The dashboard includes:

- Followed teams
- Team discovery
- Notification panel
- Field-level preferences
- IPL title statistics
- Season-record statistics
- Live match scorecard
