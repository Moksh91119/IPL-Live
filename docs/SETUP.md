# Installation and Setup Guide

## 1. Prerequisites

Install:

- Node.js (LTS recommended)
- npm
- MongoDB Atlas account or another MongoDB replica-set deployment
- Git

Verify installation:

```bash
node --version
npm --version
git --version
```

## 2. Clone the Repository

Replace the repository URL with the actual Git repository URL.

```bash
git clone https://github.com/Moksh91119/IPL-Live.git
cd IPL-Live
```

## 3. Install Dependencies

Run this command from the project root:

```bash
npm install
```

The project uses npm workspaces, so this installs dependencies for the root, client, and server.

## 4. Configure Environment Variables

There are separate environment files for the backend and frontend.

Create the backend environment file:

```bash
cp server/.env.example server/.env
```

Create the frontend environment file:

```bash
cp client/.env.example client/.env
```

On Windows Command Prompt, use:

```cmd
copy server\.env.example server\.env
copy client\.env.example client\.env
```

### 4.1 Backend Environment Variables

File: `server/.env`

```env
PORT=5000
CLIENT_URL=http://localhost:5173
SIMULATION_DELAY_MS=25000

MONGODB_URI=mongodb+srv://<username>:<password>@<cluster-url>/<database-name>?retryWrites=true&w=majority

MONGODB_DNS_SERVERS=1.1.1.1,8.8.8.8

JWT_SECRET=<your-long-random-secret>

ADMIN_USERNAME=admin
ADMIN_PASSWORD=<password-of-at-least-12-characters>
```

Variable descriptions:

| Variable              | Description                                              |
| --------------------- | -------------------------------------------------------- |
| `PORT`                | Backend HTTP port                                        |
| `CLIENT_URL`          | Allowed frontend origin for CORS and Socket.IO           |
| `SIMULATION_DELAY_MS` | Delay between simulated deliveries in milliseconds       |
| `MONGODB_URI`         | MongoDB connection string                                |
| `MONGODB_DNS_SERVERS` | DNS servers used by the MongoDB DNS configuration script |
| `JWT_SECRET`          | Secret used to sign and verify JWTs                      |
| `ADMIN_USERNAME`      | Username used by the administrator seed script           |
| `ADMIN_PASSWORD`      | Administrator password; minimum 12 characters            |

Use a long, randomly generated JWT secret. Do not use the example values in production.

`MONGODB_URI` must point to a MongoDB deployment that supports Change Streams. MongoDB Atlas is supported.

### 4.2 Frontend Environment Variables

File: `client/.env`

```env
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

| Variable          | Description                  |
| ----------------- | ---------------------------- |
| `VITE_API_URL`    | Backend REST API base URL    |
| `VITE_SOCKET_URL` | Backend Socket.IO server URL |

Frontend environment variables are exposed to the browser. Never put passwords, database credentials, or JWT signing secrets in the client environment file.

## 5. Initialize the Database

Run the following commands from the project root.

### 5.1 Seed the Ten IPL Teams

```bash
npm run seed:teams -w server
```

This inserts the ten IPL teams if they do not already exist.

The script uses upsert operations and does not overwrite existing team records.

### 5.2 Initialize Team Information and Statistics

```bash
npm run seed:team-data -w server
```

This initializes available captain, coach, title, wins, losses, and points data.

Existing configured administrator changes are preserved by the seed logic.

### 5.3 Create the Administrator Account

First configure `ADMIN_USERNAME` and `ADMIN_PASSWORD` in `server/.env`.

Then run:

```bash
npm run seed:admin -w server
```

This script:

- Creates an administrator account if it does not exist.
- Promotes an existing account with the configured username to administrator.
- Hashes the password using Argon2id.
- Requires a password of at least 12 characters.

There is no public admin-registration API. Administrator creation is intentionally handled by this seed script.

### 5.4 Create the Demo Match

```bash
npm run seed:match -w server
```

This creates a new live demo match.

Existing live matches are marked completed before the new demo match is created.

### 5.5 Recommended Initialization Order

For a fresh database, run:

```bash
npm run seed:teams -w server
npm run seed:team-data -w server
npm run seed:admin -w server
npm run seed:match -w server
```

## 6. Start the Application

From the project root:

```bash
npm run dev
```

This starts the frontend and backend concurrently.

Default local URLs:

| Service      | URL                              |
| ------------ | -------------------------------- |
| Frontend     | http://localhost:5173            |
| Backend      | http://localhost:5000            |
| Health check | http://localhost:5000/api/health |

## 7. Run Services Individually

Frontend:

```bash
npm run dev -w client
```

Backend:

```bash
npm run dev -w server
```

## 8. Run the Match Simulator

Make sure a live match exists.

Start the simulator:

```bash
npm run simulate:match -w server
```

The default delay is 25,000 milliseconds (25 seconds) between deliveries.

To temporarily change the speed on macOS/Linux:

```bash
SIMULATION_DELAY_MS=3000 npm run simulate:match -w server
```

On Windows PowerShell:

```powershell
$env:SIMULATION_DELAY_MS="3000"
npm run simulate:match -w server
```

To restore normal speed, remove the temporary environment variable or open a new terminal.

The simulator updates MongoDB. The match Change Stream worker detects these changes and broadcasts score updates through Socket.IO.

## 9. Production Build

Build both applications:

```bash
npm run build
```

Start the compiled backend:

```bash
npm run start -w server
```

The frontend production build is generated by Vite in `client/dist`. Deploy this directory to a static hosting provider and configure the production API and Socket.IO URLs.

## 10. Important Notes

- Run seed commands from the project root using the workspace commands shown above.
- Configure `server/.env` and `client/.env` before starting the application.
- Never commit real `.env` files.
- MongoDB Change Streams require a supported replica-set or sharded deployment.
- The match simulator requires an existing live match.
- Running `seed:match` creates a fresh demo match and completes any previous live match.
- The simulator runs until the innings is completed or the process is stopped.
