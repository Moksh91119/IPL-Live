# Testing and Verification

## 1. Build and Lint

Run from the project root:

```bash
npm run lint
npm run build
```

The root lint script runs the client ESLint checks. The root build script builds the client and server.

## 2. Health Check

With the backend running:

```bash
curl http://localhost:5000/api/health
```

Expected:

- `success: true`
- `database: connected`

## 3. Authentication Tests

- Register a new user.
- Register an existing username and verify duplicate rejection.
- Log in with valid credentials.
- Log in with an incorrect password.
- Access `/api/auth/me` without a token.
- Access `/api/auth/me` with a valid token.

## 4. Team Tests

- Retrieve all ten teams.
- Retrieve one team by ID.
- Request an invalid team ID.
- Update a team as an administrator.
- Attempt an update as a normal user.
- Attempt an update without authentication.
- Verify invalid fields are rejected.

## 5. Subscription Tests

- Follow a team.
- Update its notification preferences.
- Retrieve subscriptions.
- Refresh the application and verify preferences persist.
- Unfollow a team.
- Verify the subscription is removed.
- Restart the backend and verify subscriptions remain.

## 6. Notification Tests

- Update a subscribed team.
- Verify a notification is created.
- Verify a connected user receives `notification:new`.
- Verify notifications remain available when the user is offline.
- Log back in and retrieve saved notifications.
- Mark all notifications as read.
- Verify unread count and read state.
- Update multiple team fields in one operation and verify one grouped notification per eligible subscriber.
- Verify field-level filtering.

## 7. Change Stream Tests

- Update a team using the administrator API.
- Update a team directly in MongoDB.
- Verify both update paths generate notifications.
- Restart the backend and verify the team worker resumes.
- Verify retry processing does not create duplicate notifications.

## 8. Match Tests

- Seed a demo match.
- Run the match simulator.
- Verify runs, wickets, overs, batters, and bowler statistics.
- Verify the innings completes at its configured limit.
- Verify `match:score` events are received.
- Verify the dashboard updates without refreshing.
- Refresh the dashboard and verify the latest score is loaded through the API.

## 9. Frontend Tests

- Register and log in.
- Refresh the dashboard.
- Follow and unfollow teams.
- Change notification preferences.
- Receive a real-time notification.
- Mark notifications as read.
- Verify administrator controls are unavailable to normal users.
- Verify the scoreboard displays the current match.
- Verify the dashboard handles the absence of a live match.

## 10. Final Verification

Before submission:

- [ ] `npm run lint` passes.
- [ ] `npm run build` passes.
- [ ] Environment files are not included in the submission.
- [ ] MongoDB connection works.
- [ ] Both Change Stream workers start.
- [ ] Authentication and authorization work.
- [ ] Notifications persist and filter correctly.
- [ ] Live score updates work.
- [ ] README and documentation links work.
