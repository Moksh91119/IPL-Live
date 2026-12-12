# IPL Live

A full-stack IPL application featuring real-time team updates, customizable subscriptions, persistent notifications, and a live cricket scorecard.

## Documentation

| Document                                    | Description                                                   |
| ------------------------------------------- | ------------------------------------------------------------- |
| [Architecture](docs/ARCHITECTURE.md)        | System architecture, components, and data flow                |
| [Features](docs/FEATURES.md)                | Complete application feature list                             |
| [Setup Guide](docs/SETUP.md)                | Installation, environment configuration, seeding, and startup |
| [API Reference](docs/API_REFERENCE.md)      | REST API endpoints and request examples                       |
| [Real-time System](docs/REALTIME_SYSTEM.md) | MongoDB Change Streams and Socket.IO                          |
| [Database](docs/DATABASE.md)                | MongoDB collections and relationships                         |
| [Testing](docs/TESTING.md)                  | Build, lint, and manual acceptance tests                      |
| [Troubleshooting](docs/TROUBLESHOOTING.md)  | Common setup and runtime issues                               |

## Quick Start

**Requirements:** Node.js, npm, and a MongoDB deployment that supports Change Streams (such as MongoDB Atlas).

```bash
git clone <YOUR_GIT_REPOSITORY_URL>
cd IPL-Live

npm install
```

Configure environment variables using the examples:

- `server/.env.example` → `server/.env`
- `client/.env.example` → `client/.env`

Initialize the database:

```bash
npm run seed:teams -w server
npm run seed:team-data -w server
npm run seed:admin -w server
npm run seed:match -w server
```

Start the application:

```bash
npm run dev
```

Frontend: http://localhost:5173

Backend: http://localhost:5000

Health check: http://localhost:5000/api/health

See the [complete setup guide](docs/SETUP.md) for environment variables, administrator creation, database initialization, and match simulation.

## Technology Stack

- Frontend: React, TypeScript, Vite
- Backend: Node.js, Express, TypeScript
- Database: MongoDB with Mongoose
- Real-time communication: Socket.IO
- Database event monitoring: MongoDB Change Streams
- Authentication: JWT and Argon2 password hashing

## Project Structure

```text
IPL-Live/
├── client/                 # React frontend
├── server/                 # Express backend
├── docs/                   # Project documentation
├── package.json            # npm workspace scripts
└── package-lock.json       # Dependency lockfile
```

## Main Capabilities

- User registration and login
- Ten IPL franchises stored in MongoDB
- Team follow/unfollow functionality
- Field-level notification preferences
- Persistent and real-time notifications
- Administrator-controlled team updates
- MongoDB Change Stream monitoring
- Live match scorecard and Socket.IO updates
- Configurable match simulator
