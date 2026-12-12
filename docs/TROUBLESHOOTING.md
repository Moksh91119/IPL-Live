# Troubleshooting

## 1. MongoDB Connection Failure

Possible causes:

- Incorrect `MONGODB_URI`.
- Incorrect username or password.
- MongoDB Atlas network access restrictions.
- DNS resolution issues.

Check:

- `server/.env`
- MongoDB Atlas network access configuration.
- Database credentials.
- Network connectivity.

The backend uses `MONGODB_DNS_SERVERS` through its DNS configuration script.

## 2. Change Streams Not Working

MongoDB Change Streams require a supported replica-set or sharded deployment.

A standalone MongoDB deployment without Change Stream support will not work.

Verify that both workers start after the database connection succeeds.

## 3. Frontend Cannot Reach Backend

Check:

- Backend is running on the configured port.
- `VITE_API_URL` is correct.
- `CLIENT_URL` matches the frontend origin.
- `VITE_SOCKET_URL` points to the backend Socket.IO server.

After changing Vite environment variables, restart the frontend development server.

## 4. JWT Authentication Errors

Check:

- `JWT_SECRET` is configured.
- The frontend is sending the token.
- The token has not expired.
- The correct `Authorization: Bearer <token>` header is being used.

JWT tokens expire after one day.

## 5. Admin Access Denied

Verify that:

- `ADMIN_USERNAME` is configured.
- `ADMIN_PASSWORD` is at least 12 characters.
- The admin seed script completed successfully.
- The user logged in again after being promoted.
- The current JWT contains the administrator role.

Run:

```bash
npm run seed:admin -w server
```

The script creates or promotes the configured administrator account.

## 6. No Live Match Appears

Run:

```bash
npm run seed:match -w server
```

Then verify:

```text
GET http://localhost:5000/api/matches/live
```

The endpoint returns `match: null` if no live match exists.

## 7. Match Simulator Does Not Start

Verify that:

- MongoDB is connected.
- A live match exists.
- The simulator is started from the project root using the server workspace command.

Run:

```bash
npm run simulate:match -w server
```

## 8. Simulator Is Too Fast or Too Slow

The default delay is 25 seconds.

Configure `SIMULATION_DELAY_MS` in `server/.env`:

```env
SIMULATION_DELAY_MS=25000
```

The value is measured in milliseconds.

Restart the simulator after changing the setting.

## 9. Port Already in Use

If port 5000 or 5173 is already occupied:

- Stop the process using the port.
- Or change the corresponding port configuration.
- Update frontend API and Socket.IO URLs if the backend port changes.

## 10. Dependency Installation Issues

From the project root:

```bash
npm install
```

Use the committed `package-lock.json` to keep dependency versions consistent.
